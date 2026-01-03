import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { cookies } from "next/headers";
import { readJson, writeJson } from "@/lib/storage";
import { bootstrap } from "@/lib/bootstrap";

const COOKIE_NAME = "cms_session";

export async function login(username, password) {
  await bootstrap();
  const usersDb = readJson("users.json", { users: [] });
  const user = usersDb.users.find(u => u.username === username);
  if (!user) return { ok: false, error: "Invalid username or password." };

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { ok: false, error: "Invalid username or password." };

  const sessionId = nanoid();
  const sessionsDb = readJson("sessions.json", { sessions: [] });
  sessionsDb.sessions.push({
    id: sessionId,
    userId: user.id,
    createdAt: new Date().toISOString()
  });
  await writeJson("sessions.json", sessionsDb);

  cookies().set(COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: false // set true behind https in production
  });

  return { ok: true, user: safeUser(user) };
}

export async function logout() {
  await bootstrap();
  const c = cookies();
  const sessionId = c.get(COOKIE_NAME)?.value;
  if (sessionId) {
    const sessionsDb = readJson("sessions.json", { sessions: [] });
    sessionsDb.sessions = sessionsDb.sessions.filter(s => s.id !== sessionId);
    await writeJson("sessions.json", sessionsDb);
  }
  c.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function getCurrentUser() {
  await bootstrap();
  const sessionId = cookies().get(COOKIE_NAME)?.value;
  if (!sessionId) return null;

  const sessionsDb = readJson("sessions.json", { sessions: [] });
  const sess = sessionsDb.sessions.find(s => s.id === sessionId);
  if (!sess) return null;

  const usersDb = readJson("users.json", { users: [] });
  const user = usersDb.users.find(u => u.id === sess.userId);
  return user ? safeUser(user) : null;
}

export function safeUser(u) {
  return { id: u.id, username: u.username, role: u.role, createdAt: u.createdAt };
}

export function requireRole(user, roles = []) {
  if (!user) return false;
  if (roles.length === 0) return true;
  return roles.includes(user.role);
}
