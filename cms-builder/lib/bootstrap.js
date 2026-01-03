import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { readJson, writeJson } from "@/lib/storage";

export async function bootstrap() {
  // Users
  const usersDb = readJson("users.json", { users: [] });
  if (!Array.isArray(usersDb.users)) usersDb.users = [];

  const hasSuper = usersDb.users.some(u => u.role === "superadmin");
  if (!hasSuper) {
    const passwordHash = await bcrypt.hash("isaiah53", 10);
    usersDb.users.push({
      id: nanoid(),
      username: "superadmin123",
      passwordHash,
      role: "superadmin",
      createdAt: new Date().toISOString()
    });
    await writeJson("users.json", usersDb);
  }

  // Theme
  const themeDb = readJson("theme.json", null);
  if (!themeDb || !themeDb.theme) {
    await writeJson("theme.json", {
      theme: {
        bg: "#f7f5ef",
        card: "#ffffff",
        text: "#1f2937",
        muted: "#6b7280",
        primary: "#4b2e05",
        secondary: "#d9c4a3",
        border: "rgba(0,0,0,.10)",
        ring: "rgba(75,46,5,.25)",
        radius: "14px",
        font: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"'
      }
    });
  }

  // Pages
  const pagesDb = readJson("pages.json", { pages: [] });
  if (!Array.isArray(pagesDb.pages)) pagesDb.pages = [];
  if (pagesDb.pages.length === 0) {
    pagesDb.pages.push({
      id: nanoid(),
      title: "Welcome",
      slug: "welcome",
      status: "published",
      blocks: [
        { type: "hero", data: { heading: "Your CMS is ready.", subheading: "Login as Super Admin to create users and pages.", align: "left" }, style: { bg: "#ffffff", text: "#1f2937", paddingY: 36 } },
        { type: "text", data: { text: "Go to /login and use superadmin123 / isaiah53. Then open Dashboard → Pages to create and design new pages with blocks." }, style: { bg: "#ffffff", text: "#1f2937", paddingY: 18 } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    await writeJson("pages.json", pagesDb);
  }

  // Sessions
  const sessionsDb = readJson("sessions.json", { sessions: [] });
  if (!Array.isArray(sessionsDb.sessions)) sessionsDb.sessions = [];
  await writeJson("sessions.json", sessionsDb);
}
