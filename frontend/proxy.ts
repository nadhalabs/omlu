import { type NextRequest, NextResponse } from "next/server";
import { backendUrl } from "@/lib/backendUrl";

const loginPath = "/platform/login";
const headers = { "Cache-Control": "private, no-store" };

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === loginPath) {
    return NextResponse.next();
  }

  const loginUrl = new URL(loginPath, request.url);
  const token = request.cookies.get("platform_token")?.value;
  if (!token) {
    return NextResponse.redirect(loginUrl, { headers });
  }

  try {
    const response = await fetch(backendUrl("/api/v1/platform/auth/me"), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401 || response.status === 403) {
      return NextResponse.redirect(loginUrl, { headers });
    }
    if (response.status === 200) {
      const session = await response.json();
      if (typeof session?.user?.id === "number") {
        return NextResponse.next({ headers });
      }
    }
  } catch {
    // An unavailable verifier cannot authorize console access.
  }

  return new NextResponse("Platform sign-in verification is temporarily unavailable. Try again shortly.", {
    status: 503,
    headers,
  });
}

export const config = {
  matcher: "/platform/:path*",
};
