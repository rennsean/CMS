import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const COOKIE_NAME = "cms_session";
const PROTECTED_PREFIXES = ["/dashboard"];

function readSessions() {
  try {
    const p = path.join(process.cwd(), "data", "sessions.json");
    if (!fs.existsSync(p)) return [];
    const raw = fs.readFileSync(p, "utf-8");
    const json = JSON.parse(raw || "{}");
    return Array.isArray(json.sessions) ? json.sessions : [];
  } catch {
    return [];
  }
}

export function middleware(req) {
  const { pathname } = req.nextUrl;

  if (!PROTECTED_PREFIXES.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const sessionId = req.cookies.get(COOKIE_NAME)?.value;
  if (!sessionId) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const sessions = readSessions();
  const ok = sessions.some(s => s.id === sessionId);
  if (!ok) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"]
};
