import { ConfigManager, PrinterConfig, PrinterProfile } from './config';
import { PrintJobCoordinator } from './coordinator';
import { TcpPrinterTransport } from './transports/tcp_transport';
import { PrinterTransport } from './transports/transport';
import { KitchenTicketPayload, PrintJobPayload } from './contract';

export class KitchenPrintConsumer {
  private timer: NodeJS.Timeout | null = null;
  private busy = false;

  constructor(
    private configManager: ConfigManager,
    private coordinator: PrintJobCoordinator,
    private getProfileTransport: (profile: PrinterProfile, config: PrinterConfig) => PrinterTransport,
  ) {}

  public start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.tick(), 5000);
    void this.tick();
  }

  public stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private headers(config: PrinterConfig): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'X-Bridge-Installation': config.installationId,
      'X-Bridge-Credential': config.credentialSecret,
    };
  }

  private ready(config: PrinterConfig): boolean {
    return Boolean(config.backendUrl && config.credentialSecret && config.tenantId && config.installationId);
  }

  private async request(url: string, options: RequestInit): Promise<Response> {
    return fetch(url, { ...options, signal: AbortSignal.timeout(8000) });
  }

  public async tick(): Promise<void> {
    if (this.busy) return;
    const config = this.configManager.getConfig();
    if (!this.ready(config)) return;
    this.busy = true;
    const base = config.backendUrl.replace(/\/$/, '');
    try {
      const billingProfile = config.printers.find((profile) => profile.purpose === 'billing' && profile.enabled && profile.is_default);
      const kitchenProfile = config.printers.find((profile) => profile.purpose === 'kitchen' && profile.enabled && profile.is_default);
      await this.request(`${base}/api/admin/print-bridge/consumer/heartbeat`, {
        method: 'POST', headers: this.headers(config),
        body: JSON.stringify({
          kitchen_printer_configured: Boolean(kitchenProfile || (config.kitchenPrinterEnabled && config.kitchenPrinterHost)),
          kitchen_printer_label: kitchenProfile?.name || config.kitchenPrinterName || null,
          billing_printer_configured: Boolean(billingProfile || (config.billingPrinterEnabled && config.billingPrinterHost)),
          billing_printer_label: billingProfile?.name || config.billingPrinterName || null,
          kitchen_printer_last_success_at: kitchenProfile?.lastSuccessfulTestAt || null,
          billing_printer_last_success_at: billingProfile?.lastSuccessfulTestAt || null,
        }),
      });
      if (!kitchenProfile && !(config.kitchenPrinterEnabled && config.kitchenPrinterHost && config.kitchenPrinterPort)) return;
      const claimResponse = await this.request(`${base}/api/admin/print-bridge/consumer/claim`, {
        method: 'POST', headers: this.headers(config), body: '{}',
      });
      if (!claimResponse.ok) return;
      const claimed = await claimResponse.json() as { job: null | { id: number; retry_count: number; payload: KitchenTicketPayload } };
      if (!claimed.job) return;
      const connectTimeoutMs = Math.min(config.connectTimeoutMs, 5000);
      const writeTimeoutMs = Math.min(config.writeTimeoutMs, 5000);
      const transport = kitchenProfile
        ? this.getProfileTransport(kitchenProfile, { ...config, connectTimeoutMs, writeTimeoutMs })
        : new TcpPrinterTransport(
            config.kitchenPrinterHost, config.kitchenPrinterPort,
            connectTimeoutMs, writeTimeoutMs,
            config.chunkSize, config.interChunkDelayMs,
          );
      const printJob: PrintJobPayload = {
        schema_version: '1.0', job_id: `kitchen_${claimed.job.id}`,
        idempotency_key: `kitchen_job:${claimed.job.id}`, installation_id: config.installationId,
        tenant_id: config.tenantId, receipt_type: 'kitchen', kitchen_data: claimed.job.payload,
        copy_count: 1, created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 60000).toISOString(), retry_count: claimed.job.retry_count,
        signed_token: '',
      };
      const result = await this.coordinator.executePrintJob(printJob, config, transport);
      await this.request(`${base}/api/admin/print-bridge/consumer/jobs/${claimed.job.id}/result`, {
        method: 'POST', headers: this.headers(config),
        body: JSON.stringify({ status: result.state === 'completed' ? 'printed' : 'failed', failure_message: result.error || null }),
      });
    } catch {
      // Offline backend/printer is expected operational failure. The next bounded tick retries safely.
    } finally {
      this.busy = false;
    }
  }
}
