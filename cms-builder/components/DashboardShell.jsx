"use client";

import { useEffect, useState } from "react";

export default function DashboardShell({ user, children }) {
  const [me, setMe] = useState(user || null);

  useEffect(() => {
    if (me) return;
    fetch("/api/auth/me").then(r => r.json()).then(j => setMe(j.user || null)).catch(() => {});
  }, []);

  async function doLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div>
      <div className="topbar">
        <div className="nav container" style={{ paddingLeft: 0, paddingRight: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <a href="/dashboard" style={{ fontWeight: 800, letterSpacing: .2 }}>CMS Builder</a>
            <span className="badge">Admin</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <a className="btn secondary" href="/dashboard/pages">Pages</a>
            <a className="btn secondary" href="/dashboard/theme">Theme</a>
            {me?.role === "superadmin" ? <a className="btn secondary" href="/dashboard/users">Users</a> : null}
            <span className="badge">{me ? `${me.username} • ${me.role}` : "..."}</span>
            <button className="btn danger" onClick={doLogout}>Logout</button>
          </div>
        </div>
      </div>

      <main style={{ paddingTop: 10 }}>
        {children}
      </main>
    </div>
  );
}
