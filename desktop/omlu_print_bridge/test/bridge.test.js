const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { PrintBridgeServer } = require('../dist/server');
const { PrintJobCoordinator } = require('../dist/coordinator');
const { verifySignedToken, sanitizeErrorMessage, setPublicKeyPem } = require('../dist/security');
const { getBleCapability } = require('../dist/capabilities/ble_capability');
const { defaultConfig, isPersistedPairingComplete } = require('../dist/config');
const { classifyConnection, parseMacPrinters, parseWindowsPrinters, isSafePrivatePrinterHost, DISCOVERY_TIMEOUT_MS } = require('../dist/printer_discovery');

// Generate test Ed25519 key pair for unit tests
const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' });
setPublicKeyPem(publicKeyPem);

function makeEd25519Token(action, billId = null, expInSeconds = 300, overrideClaims = {}) {
  const header = Buffer.from(JSON.stringify({ alg: 'EdDSA', typ: 'JWT', kid: 'omlu-print-bridge-key-v1' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const payloadData = {
    iss: 'omlu-backend',
    aud: 'omlu-print-bridge',
    sub: 'user-1',
    tenant_id: 'tenant-1',
    installation_id: 'inst-1',
    action,
    credential_version: 1,
    jti: `jti_${Math.random()}`,
    iat: now,
    nbf: now,
    exp: now + expInSeconds,
    ...overrideClaims,
  };
  if (billId) payloadData.bill_id = billId;

  const payload = Buffer.from(JSON.stringify(payloadData)).toString('base64url');
  const sigInput = Buffer.from(`${header}.${payload}`, 'utf-8');
  const sig = crypto.sign(null, sigInput, privateKey).toString('base64url');
  return `${header}.${payload}.${sig}`;
}

test('Ed25519 signed token verification and action scoping', () => {
  const token = makeEd25519Token('bill:print', 'BILL-100');
  const res = verifySignedToken(token, 'bill:print', publicKeyPem);
  assert.equal(res.valid, true);
  assert.equal(res.payload.action, 'bill:print');
  assert.equal(res.payload.bill_id, 'BILL-100');

  // Mismatched action rejection
  const mismatch = verifySignedToken(token, 'printer:configure', publicKeyPem);
  assert.equal(mismatch.valid, false);
  assert.match(mismatch.reason, /ACTION_MISMATCH/);
});

test('Expired signed token is rejected', () => {
  const expiredToken = makeEd25519Token('printer:test', null, -10);
  const res = verifySignedToken(expiredToken, 'printer:test', publicKeyPem);
  assert.equal(res.valid, false);
  assert.equal(res.reason, 'TOKEN_EXPIRED');
});

test('Replayed token JTI is rejected', () => {
  const token = makeEd25519Token('printer:test', null, 300, { jti: 'static_jti_replay_test' });
  const res1 = verifySignedToken(token, 'printer:test', publicKeyPem);
  assert.equal(res1.valid, true);

  const res2 = verifySignedToken(token, 'printer:test', publicKeyPem);
  assert.equal(res2.valid, false);
  assert.equal(res2.reason, 'NONCE_REPLAY_REJECTED');
});

test('BLE capability explicitly reports unsupported status', () => {
  const report = getBleCapability();
  assert.equal(report.transport, 'bluetoothLowEnergy');
  assert.equal(report.supported, false);
  assert.equal(report.reasonCode, 'WINDOWS_BLE_NOT_SUPPORTED_IN_THIS_RELEASE');
});

test('Sanitizes error messages cleanly without exposing stack traces', () => {
  assert.equal(sanitizeErrorMessage('ECONNREFUSED 192.168.1.100:9100'), 'Printer connection refused. Ensure network printer is powered on.');
  assert.equal(sanitizeErrorMessage('ETIMEDOUT write'), 'Printer communication timed out.');
  assert.equal(sanitizeErrorMessage(new Error('ENOENT COM1')), 'Printer device or COM port not found.');
});

test('Persisted pairing health requires the complete security configuration', () => {
  assert.equal(isPersistedPairingComplete(defaultConfig), false);
  assert.equal(isPersistedPairingComplete({ ...defaultConfig,
    installationId: 'inst-1', tenantId: 'tenant-1', pairedAt: new Date().toISOString(), backendUrl: 'https://omlu.in',
    backendPublicKeyPem: publicKeyPem, credentialSecret: 'secret', kitchenPrinterEnabled: false,
  }), true);
  assert.equal(isPersistedPairingComplete({ ...defaultConfig,
    installationId: 'inst-1', kitchenPrinterEnabled: true, kitchenPrinterHost: '192.168.1.20',
  }), false);
});

test('queued kitchen tickets use the configured profile transport and keep the legacy TCP fallback', async (t) => {
  const kitchenProfile = {
    id: 'kitchen-1', name: 'Kitchen Printer', purpose: 'kitchen', paperWidth: '80',
    enabled: true, is_default: true,
  };
  const cases = [
    {
      name: 'Windows spooler profile',
      profiles: [{ ...kitchenProfile, transport: 'windows_raw_spooler', queueName: 'Kitchen Queue' }],
      expected: { transportName: 'windows_raw_spooler', queueName: 'Kitchen Queue' },
    },
    {
      name: 'TCP profile takes precedence over legacy host and port',
      profiles: [{ ...kitchenProfile, transport: 'tcp_lan', host: '192.168.1.21', port: 9200 }],
      expected: { transportName: 'tcp_lan', host: '192.168.1.21', port: 9200, connectTimeoutMs: 5000, writeTimeoutMs: 5000 },
    },
    {
      name: 'legacy TCP without a kitchen profile',
      profiles: [{ ...kitchenProfile, id: 'billing-1', purpose: 'billing' }],
      expected: { transportName: 'tcp_lan', host: '192.168.1.20', port: 9100, connectTimeoutMs: 5000, writeTimeoutMs: 5000 },
    },
  ];

  for (const { name, profiles, expected } of cases) {
    await t.test(name, async (scenario) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omlu-kitchen-routing-'));
      scenario.after(() => fs.rmSync(dir, { recursive: true, force: true }));
      const configPath = path.join(dir, 'config.json');
      fs.writeFileSync(configPath, JSON.stringify({
        installationId: 'test-installation', tenantId: 'test-tenant', credentialSecret: 'test-credential',
        backendUrl: 'https://backend.invalid', printers: profiles,
        kitchenPrinterEnabled: true, kitchenPrinterHost: '192.168.1.20', kitchenPrinterPort: 9100,
        connectTimeoutMs: 9000, writeTimeoutMs: 8000,
      }));

      const bridge = new PrintBridgeServer(configPath);
      const request = scenario.mock.method(bridge.kitchenConsumer, 'request', async (url) => {
        if (url.endsWith('/claim')) {
          return Response.json({ job: { id: 7, retry_count: 0, payload: { order_number: 'TEST-7' } } });
        }
        return Response.json({});
      });
      const execute = scenario.mock.method(bridge.coordinator, 'executePrintJob', async () => ({ state: 'completed' }));

      await bridge.kitchenConsumer.tick();

      assert.equal(execute.mock.callCount(), 1);
      const [job, , transport] = execute.mock.calls[0].arguments;
      assert.equal(job.job_id, 'kitchen_7');
      for (const [property, value] of Object.entries(expected)) {
        assert.equal(transport[property], value);
      }
      assert.equal(request.mock.callCount(), 3);
      const [resultUrl, resultOptions] = request.mock.calls[2].arguments;
      assert.match(resultUrl, /\/jobs\/7\/result$/);
      assert.deepEqual(JSON.parse(resultOptions.body), { status: 'printed', failure_message: null });
    });
  }
});

test('withdrawing the default kitchen profile clears its mirrored legacy route', async (t) => {
  const cases = [
    ['disable', 'PUT', { enabled: false }],
    ['clear default', 'PUT', { is_default: false }],
    ['delete', 'DELETE', {}],
  ];
  for (const [name, method, body] of cases) {
    await t.test(name, async (scenario) => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omlu-withdraw-kitchen-profile-'));
      scenario.after(() => fs.rmSync(dir, { recursive: true, force: true }));
      const configPath = path.join(dir, 'config.json');
      fs.writeFileSync(configPath, JSON.stringify({
        installationId: 'test-installation', tenantId: 'test-tenant', credentialSecret: 'test-credential',
        backendUrl: 'https://backend.invalid',
        printers: [{
          id: 'profile-1', name: 'Kitchen Printer', purpose: 'kitchen', transport: 'tcp_lan',
          host: '192.168.1.20', port: 9100, is_default: true, enabled: true,
        }],
        kitchenPrinterEnabled: true, kitchenPrinterHost: '192.168.1.20', kitchenPrinterPort: 9100,
      }));

      const bridge = new PrintBridgeServer(configPath);
      scenario.mock.method(bridge, 'authorizeLocalAction', () => ({ valid: true }));
      scenario.mock.method(bridge, 'readJson', async () => body);
      const respond = scenario.mock.method(bridge, 'json', () => {});
      await bridge.handleRequest({ headers: {}, method, url: '/v1/printer-profiles/profile-1' }, { setHeader() {} });
      assert.equal(respond.mock.calls[0].arguments[1], 200);

      const restartedBridge = new PrintBridgeServer(configPath);
      const request = scenario.mock.method(restartedBridge.kitchenConsumer, 'request', async () => Response.json({}));
      await restartedBridge.kitchenConsumer.tick();
      assert.equal(request.mock.callCount(), 1);
      const [heartbeatUrl, heartbeatOptions] = request.mock.calls[0].arguments;
      assert.match(heartbeatUrl, /\/heartbeat$/);
      assert.equal(JSON.parse(heartbeatOptions.body).kitchen_printer_configured, false);
    });
  }
});

test('concurrent duplicate print jobs reuse a successful write and can retry a failed write', async (t) => {
  for (const firstWriteFails of [false, true]) {
    await t.test(firstWriteFails ? 'failed write permits retry' : 'successful write returns the same job result', async () => {
      const coordinator = new PrintJobCoordinator();
      let writes = 0;
      const transport = {
        async connect() {},
        async write() {
          writes += 1;
          if (firstWriteFails && writes === 1) throw new Error('printer disconnected');
        },
        async flush() {},
        async disconnect() {},
      };
      const job = {
        schema_version: '1.0', job_id: 'kitchen-fixture', installation_id: 'test-installation',
        tenant_id: 'test-tenant', receipt_type: 'kitchen', copy_count: 1,
        kitchen_data: { document_type: 'initial_kot', service_type: 'dine_in', order_number: 'TEST-7', items: [] },
      };
      const [first, retry] = await Promise.all([
        coordinator.executePrintJob(job, defaultConfig, transport),
        coordinator.executePrintJob(job, defaultConfig, transport),
      ]);

      assert.equal(first.state, firstWriteFails ? 'failed' : 'completed');
      assert.equal(retry.state, 'completed');
      assert.equal(writes, firstWriteFails ? 2 : 1);
      if (!firstWriteFails) assert.equal(first, retry);
    });
  }
});

test('discovery classification is bounded and uses OS evidence', () => {
  assert.equal(DISCOVERY_TIMEOUT_MS, 5000);
  assert.equal(classifyConnection('USB001'), 'usb');
  assert.equal(classifyConnection('ipps://epson.local/ipp/print'), 'network');
  const windows = parseWindowsPrinters(JSON.stringify({ Name: 'EPSON TM-T82', PortName: 'USB001', PrinterStatus: 3, Default: true }));
  assert.equal(windows[0].name, 'EPSON TM-T82');
  assert.equal(windows[0].connectionType, 'usb');
  assert.equal(windows[0].confidence, 'confirmed');
  const mac = parseMacPrinters('printer XP_80C is idle. enabled since today', 'device for XP_80C: dnssd://XP._printer._tcp.local/', 'system default destination: XP_80C');
  assert.equal(mac[0].name, 'XP 80C');
  assert.equal(mac[0].connectionType, 'network');
  assert.equal(mac[0].isDefault, true);
});

test('manual network targets are restricted to private IPv4 addresses', () => {
  assert.equal(isSafePrivatePrinterHost('192.168.1.50'), true);
  assert.equal(isSafePrivatePrinterHost('10.0.0.20'), true);
  assert.equal(isSafePrivatePrinterHost('172.20.1.9'), true);
  assert.equal(isSafePrivatePrinterHost('127.0.0.1'), false);
  assert.equal(isSafePrivatePrinterHost('169.254.1.2'), false);
  assert.equal(isSafePrivatePrinterHost('8.8.8.8'), false);
  assert.equal(isSafePrivatePrinterHost('example.com'), false);
});

test('HTTP API Server health and capabilities endpoints', async () => {
  const tmpConfig = path.join(os.tmpdir(), `test_config_${Date.now()}.json`);
  const server = new PrintBridgeServer(tmpConfig);
  await server.listen(24299, '127.0.0.1');

  try {
    // GET /v1/health
    const healthRes = await fetch('http://127.0.0.1:24299/v1/health');
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.bridge_version, '1.0.0');
    assert.equal(health.readiness, 'ready');
    assert.equal(health.paired, false);
    assert.equal(health.tenant_id, null);
    assert.ok(Array.isArray(health.supported_transports));

    // Hosted OMLU origin receives explicit CORS/PNA authorization.
    for (const origin of ['https://omlu.in', 'https://www.omlu.in', 'https://omlu-staging.vercel.app']) {
      const corsHealthRes = await fetch('http://127.0.0.1:24299/v1/health', {
        headers: { Origin: origin },
      });
      assert.equal(corsHealthRes.status, 200);
      assert.equal(corsHealthRes.headers.get('access-control-allow-origin'), origin);
      assert.equal(corsHealthRes.headers.get('access-control-allow-private-network'), 'true');
      assert.match(corsHealthRes.headers.get('vary') || '', /Origin/);
    }

    const preflightRes = await fetch('http://127.0.0.1:24299/v1/health', {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://omlu-staging.vercel.app',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Private-Network': 'true',
      },
    });
    assert.equal(preflightRes.status, 204);
    assert.equal(preflightRes.headers.get('access-control-allow-origin'), 'https://omlu-staging.vercel.app');
    assert.equal(preflightRes.headers.get('access-control-allow-private-network'), 'true');
    assert.match(preflightRes.headers.get('access-control-allow-methods') || '', /GET/);
    assert.match(preflightRes.headers.get('access-control-allow-headers') || '', /Authorization/);
    assert.match(preflightRes.headers.get('vary') || '', /Origin/);

    const unknownOriginRes = await fetch('http://127.0.0.1:24299/v1/health', {
      headers: { Origin: 'https://example.invalid' },
    });
    assert.equal(unknownOriginRes.status, 200);
    assert.equal(unknownOriginRes.headers.get('access-control-allow-origin'), null);

    // GET /v1/capabilities
    const capRes = await fetch('http://127.0.0.1:24299/v1/capabilities');
    assert.equal(capRes.status, 200);
    const caps = await capRes.json();
    assert.ok(Array.isArray(caps.transports));
    const bleCap = caps.transports.find(t => t.transport === 'bluetoothLowEnergy');
    assert.equal(bleCap.supported, false);

    // POST /v1/pairing/code
    const codeRes = await fetch('http://127.0.0.1:24299/v1/pairing/code', { method: 'POST' });
    assert.equal(codeRes.status, 200);
    const codeData = await codeRes.json();
    assert.ok(codeData.pairing_code);

    const wrongConfirmRes = await fetch('http://127.0.0.1:24299/v1/pairing/confirm', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairing_code: '000000' }),
    });
    assert.equal(wrongConfirmRes.status, 400);
    assert.equal((await wrongConfirmRes.json()).message, 'Invalid or expired pairing code.');

    // POST /v1/pairing/confirm
    const confirmRes = await fetch('http://127.0.0.1:24299/v1/pairing/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairing_code: codeData.pairing_code, installation_id: 'inst_test_1', tenant_id: 'tenant-1',
        backend_url: 'https://omlu.in', backend_public_key_pem: publicKeyPem, credential_secret: 'device-only-secret' })
    });
    assert.equal(confirmRes.status, 200);
    const confirmData = await confirmRes.json();
    assert.equal(confirmData.status, 'paired');
    const pairedHealthRes = await fetch('http://127.0.0.1:24299/v1/health');
    const pairedHealth = await pairedHealthRes.json();
    assert.equal(pairedHealth.paired, true);
    assert.equal(pairedHealth.tenant_id, 'tenant-1');
    assert.equal(pairedHealth.billing_printer_configured, false);

    const unauthorizedDiscovery = await fetch('http://127.0.0.1:24299/v1/printers/discover', { method: 'POST' });
    assert.equal(unauthorizedDiscovery.status, 401);

    const discoveryToken = makeEd25519Token('printer:configure', null, 300, { installation_id: 'inst_test_1' });
    const discoveryRes = await fetch('http://127.0.0.1:24299/v1/printers/discover', {
      method: 'POST', headers: { Authorization: `Bearer ${discoveryToken}` },
    });
    assert.equal(discoveryRes.status, 200);
    assert.equal((await discoveryRes.json()).bounded, true);

    const crossTenantToken = makeEd25519Token('printer:configure', null, 300, { installation_id: 'inst_test_1', tenant_id: 'tenant-other' });
    const crossTenantProfile = await fetch('http://127.0.0.1:24299/v1/printer-profiles', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${crossTenantToken}` },
      body: JSON.stringify({ name: 'Forbidden', purpose: 'billing', transport: 'tcp_lan', host: '192.168.1.44', port: 9100 }),
    });
    assert.equal(crossTenantProfile.status, 401);

    const unsafeToken = makeEd25519Token('printer:configure', null, 300, { installation_id: 'inst_test_1' });
    const unsafeProfile = await fetch('http://127.0.0.1:24299/v1/printer-profiles', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${unsafeToken}` },
      body: JSON.stringify({ name: 'Public target', purpose: 'billing', transport: 'tcp_lan', host: '8.8.8.8', port: 9100 }),
    });
    assert.equal(unsafeProfile.status, 422);

    const assignmentToken = makeEd25519Token('printer:configure', null, 300, { installation_id: 'inst_test_1' });
    const assignmentRes = await fetch('http://127.0.0.1:24299/v1/printer-profiles', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${assignmentToken}` },
      body: JSON.stringify({ name: 'EPSON TM-T82', purpose: 'billing', transport: 'tcp_lan', host: '192.168.1.44', port: 9100, is_default: true }),
    });
    assert.equal(assignmentRes.status, 200);
    assert.equal((await assignmentRes.json()).profile.purpose, 'billing');

    // POST /v1/billing-printer/setup
    const token = makeEd25519Token('printer:configure');
    const billingSetupRes = await fetch('http://127.0.0.1:24299/v1/billing-printer/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ billingPrinterName: 'Front Billing Printer', billingPrinterHost: '192.168.1.101', billingPrinterPort: 9100 }),
    });
    assert.equal(billingSetupRes.status, 200);

    const postBillingHealthRes = await fetch('http://127.0.0.1:24299/v1/health');
    const postBillingHealth = await postBillingHealthRes.json();
    assert.equal(postBillingHealth.billing_printer_configured, true);
    // The profile assignment remains authoritative over legacy setup fields.
    assert.equal(postBillingHealth.billing_printer_name, 'EPSON TM-T82');
    assert.equal(postBillingHealth.billing_printer_host, '192.168.1.44');
    assert.equal(postBillingHealth.billing_printer_port, 9100);

    const persistedPairing = fs.readFileSync(tmpConfig, 'utf8');
    assert.doesNotMatch(persistedPairing, /PRIVATE KEY|exchange_token/i);
  } finally {
    await server.close();
    if (fs.existsSync(tmpConfig)) fs.unlinkSync(tmpConfig);
  }
});
