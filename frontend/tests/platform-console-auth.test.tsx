import assert from "node:assert/strict";
import test from "node:test";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { config, proxy } from "../proxy";

function consoleRequest(path: string, token?: string) {
  return new NextRequest(`https://www.omlu.in${path}`, {
    headers: token ? { Cookie: `platform_token=${token}` } : undefined,
  });
}

test("the proxy covers console pages and leaves public and API routes alone", () => {
  for (const url of ["/platform", "/platform/restaurants/1", "/platform/login"]) {
    assert.equal(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url }), true);
  }
  for (const url of ["/login", "/product", "/pricing", "/api/platform/auth/login"]) {
    assert.equal(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url }), false);
  }
});

test("the operator login is public and a signed-out console request redirects to it", async (t) => {
  const verifier = t.mock.method(globalThis, "fetch");
  const login = await proxy(consoleRequest("/platform/login"));
  assert.equal(login.headers.get("x-middleware-next"), "1");

  const consolePage = await proxy(consoleRequest("/platform/restaurants/1"));
  assert.equal(consolePage.status, 307);
  assert.equal(consolePage.headers.get("location"), "https://www.omlu.in/platform/login");
  assert.equal(verifier.mock.callCount(), 0);
});

test("an existing operator session is checked by the backend before entering the console", async (t) => {
  const verifier = t.mock.method(globalThis, "fetch", async () => Response.json({ user: { id: 1 } }));
  const response = await proxy(consoleRequest("/platform", "synthetic-operator-session"));
  assert.equal(response.headers.get("x-middleware-next"), "1");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  const [url, options] = verifier.mock.calls[0].arguments;
  assert.equal(new URL(String(url)).pathname, "/api/v1/platform/auth/me");
  assert.equal(new Headers(options?.headers).get("Authorization"), "Bearer synthetic-operator-session");
  assert.equal(options?.cache, "no-store");
  assert.equal(options?.redirect, "error");
});

test("a rejected or unavailable verifier never renders the console", async (t) => {
  const verifier = t.mock.method(globalThis, "fetch");
  const request = consoleRequest("/platform", "synthetic-operator-session");

  for (const status of [401, 403]) {
    verifier.mock.mockImplementation(async () => new Response(null, { status }));
    assert.equal((await proxy(request)).status, 307);
  }

  verifier.mock.mockImplementation(async () => { throw new Error("Backend unavailable"); });
  const offline = await proxy(request);
  assert.equal(offline.status, 503);
  assert.equal(offline.headers.get("cache-control"), "private, no-store");

  verifier.mock.mockImplementation(async () => Response.json({}));
  assert.equal((await proxy(request)).status, 503);
});
