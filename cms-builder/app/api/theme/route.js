import { NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { getTheme, setTheme } from "@/lib/theme";

export async function GET() {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const theme = await getTheme();
  return NextResponse.json({ theme });
}

export async function POST(req) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const theme = body?.theme;
  if (!theme) return NextResponse.json({ error: "Missing theme." }, { status: 400 });

  const saved = await setTheme(theme);
  return NextResponse.json({ theme: saved });
}
