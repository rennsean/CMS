import { readJson, writeJson } from "@/lib/storage";
import { bootstrap } from "@/lib/bootstrap";

export async function getTheme() {
  await bootstrap();
  const db = readJson("theme.json", null);
  return db?.theme || null;
}

export async function setTheme(theme) {
  await bootstrap();
  await writeJson("theme.json", { theme });
  return theme;
}
