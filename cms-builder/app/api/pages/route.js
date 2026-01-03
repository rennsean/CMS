import { NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { listPages, getPageById, upsertPage, deletePage } from "@/lib/pages";
import { nanoid } from "nanoid";

export async function GET(req) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (id) {
    const page = await getPageById(id);
    if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ page });
  }

  const pages = await listPages();
  return NextResponse.json({ pages });
}

export async function POST(req) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const title = body?.title?.trim();
  const slug = body?.slug?.trim();
  if (!title || !slug) return NextResponse.json({ error: "Title and slug are required." }, { status: 400 });

  // basic slug validation
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Slug can only contain lowercase letters, numbers, and dashes." }, { status: 400 });
  }

  const page = await upsertPage({
    id: nanoid(),
    title,
    slug,
    status: "draft",
    blocks: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  return NextResponse.json({ page });
}

export async function PUT(req) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const page = body?.page;
  if (!page?.id) return NextResponse.json({ error: "Missing page id." }, { status: 400 });

  if (!page.title?.trim() || !page.slug?.trim()) {
    return NextResponse.json({ error: "Title and slug are required." }, { status: 400 });
  }
  if (!/^[a-z0-9-]+$/.test(page.slug)) {
    return NextResponse.json({ error: "Slug can only contain lowercase letters, numbers, and dashes." }, { status: 400 });
  }

  const saved = await upsertPage(page);
  return NextResponse.json({ page: saved });
}

export async function DELETE(req) {
  const user = await getCurrentUser();
  if (!requireRole(user, ["superadmin", "editor"])) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  await deletePage(id);
  return NextResponse.json({ ok: true });
}
