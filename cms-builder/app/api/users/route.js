import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { readJson, writeJson } from "@/lib/storage";
import { bootstrap } from "@/lib/bootstrap";

export async function GET() {
  await bootstrap();
  const me = await getCurrentUser();
  if (!requireRole(me, ["superadmin"])) {
    return NextResponse.json({ error: "Forbidden", me }, { status: 403 });
  }
  const db = readJson("users.json", { users: [] });
  const users = (db.users || []).map(u => ({ id: u.id, username: u.username, role: u.role, createdAt: u.createdAt }));
  return NextResponse.json({ me, users });
}

export async function POST(req) {
  await bootstrap();
  const me = await getCurrentUser();
  if (!requireRole(me, ["superadmin"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const username = body?.username?.trim();
  const password = body?.password;
  const role = body?.role === "superadmin" ? "superadmin" : "editor";

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
  }

  const db = readJson("users.json", { users: [] });
  if ((db.users || []).some(u => u.username === username)) {
    return NextResponse.json({ error: "Username already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  db.users.push({
    id: nanoid(),
    username,
    passwordHash,
    role,
    createdAt: new Date().toISOString()
  });
  await writeJson("users.json", db);

  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  await bootstrap();
  const me = await getCurrentUser();
  if (!requireRole(me, ["superadmin"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  const db = readJson("users.json", { users: [] });
  const target = (db.users || []).find(u => u.id === id);
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (target.username === "superadmin123") return NextResponse.json({ error: "Cannot delete seeded super admin." }, { status: 400 });

  db.users = (db.users || []).filter(u => u.id !== id);
  await writeJson("users.json", db);

  return NextResponse.json({ ok: true });
}
