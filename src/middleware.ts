import { NextResponse, type NextRequest } from "next/server";

/**
 * Optional site lock. If SITE_PASSWORD is set, the browser asks for a password
 * (any username) before showing the app—so strangers who find the URL can't use
 * your AI credits. Leave it unset for local development.
 */
export function middleware(req: NextRequest) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.next();

  const header = req.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
    } catch {}
  }
  return new NextResponse("Password required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Bible EQ", charset="UTF-8"' },
  });
}

export const config = {
  // Icons and the web manifest stay public so iOS can fetch them when the site is locked.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|apple-touch-icon|apple-icon|icon|manifest.webmanifest).*)",
  ],
};
