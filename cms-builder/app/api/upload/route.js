import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";
import { getCurrentUser, requireRole } from "@/lib/auth";

export const runtime = "nodejs";

function ensureUploadsDir() {
  const p = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
  return p;
}

export async function POST(req) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file) return NextResponse.json({ error: "No file uploaded." }, { status: 400 });

  const type = file.type || "";
  const allowed = ["image/jpeg", "image/png"];
  if (!allowed.includes(type)) {
    return NextResponse.json({ error: "Only JPG and PNG are allowed." }, { status: 400 });
  }

  const ext = type === "image/png" ? "png" : "jpg";
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const dir = ensureUploadsDir();
  const name = `${nanoid()}.${ext}`;
  fs.writeFileSync(path.join(dir, name), buffer);

  return NextResponse.json({ url: `/uploads/${name}` });
}
