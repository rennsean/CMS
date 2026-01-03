import "./globals.css";
import { getTheme } from "@/lib/theme";

export const metadata = {
  title: "CMS Builder",
  description: "Offline-first CMS with block page builder"
};

export default async function RootLayout({ children }) {
  const theme = await getTheme();

  const styleVars = theme ? {
    "--bg": theme.bg,
    "--card": theme.card,
    "--text": theme.text,
    "--muted": theme.muted,
    "--primary": theme.primary,
    "--secondary": theme.secondary,
    "--border": theme.border,
    "--ring": theme.ring,
    "--radius": theme.radius,
    "--font": theme.font
  } : {};

  return (
    <html lang="en">
      <body style={styleVars}>
        {children}
      </body>
    </html>
  );
}
