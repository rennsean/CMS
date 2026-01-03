import { readJson, writeJson } from "@/lib/storage";
import { bootstrap } from "@/lib/bootstrap";
import { nanoid } from "nanoid";

export async function listPages() {
  await bootstrap();
  const db = readJson("pages.json", { pages: [] });
  return db.pages || [];
}

export async function getPageById(id) {
  await bootstrap();
  const db = readJson("pages.json", { pages: [] });
  return (db.pages || []).find(p => p.id === id) || null;
}

export async function getPageBySlug(slug) {
  await bootstrap();
  const db = readJson("pages.json", { pages: [] });
  return (db.pages || []).find(p => p.slug === slug && p.status === "published") || null;
}

export async function upsertPage(page) {
  await bootstrap();
  const db = readJson("pages.json", { pages: [] });
  const now = new Date().toISOString();

  if (!page.id) {
    page.id = nanoid();
    page.createdAt = now;
  }
  page.updatedAt = now;

  const idx = (db.pages || []).findIndex(p => p.id === page.id);
  if (idx >= 0) db.pages[idx] = page;
  else db.pages.push(page);

  await writeJson("pages.json", db);
  return page;
}

export async function deletePage(id) {
  await bootstrap();
  const db = readJson("pages.json", { pages: [] });
  db.pages = (db.pages || []).filter(p => p.id !== id);
  await writeJson("pages.json", db);
}
