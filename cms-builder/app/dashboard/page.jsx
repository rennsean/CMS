import { getCurrentUser } from "@/lib/auth";

export default async function DashboardHome() {
  const user = await getCurrentUser();
  return (
    <div className="container">
      <div className="stack">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Dashboard</h1>
          <p style={{ marginTop: 6, color: "var(--muted)" }}>
            Logged in as <b>{user?.username}</b> <span className="badge">{user?.role}</span>
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
            <a className="btn" href="/dashboard/pages">Manage Pages</a>
            <a className="btn secondary" href="/dashboard/theme">Theme</a>
            {user?.role === "superadmin" ? <a className="btn secondary" href="/dashboard/users">Users</a> : null}
          </div>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>Quick tips</h2>
          <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted)" }}>
            <li>Create pages in <b>Pages</b>, then edit via the block editor.</li>
            <li>Publish a page to make it visible at <span className="kbd">/p/slug</span>.</li>
            <li>Uploads are restricted to JPG/PNG.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
