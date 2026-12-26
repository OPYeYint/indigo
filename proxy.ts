import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = new Set(["en", "my"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  const segment = pathname.split("/")[1] ?? "";

  if (!segment) {
    const url = request.nextUrl.clone();
    url.pathname = "/en";
    return NextResponse.redirect(url);
  }

  if (!locales.has(segment)) {
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname}`;
    return NextResponse.redirect(url);
  }

  if (pathname === `/${segment}/contact`) {
    const url = request.nextUrl.clone();
    url.pathname = `/${segment}`;
    url.hash = "contact";
    return NextResponse.redirect(url);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", segment);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
