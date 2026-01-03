import { listPages } from "@/lib/pages";

export default async function Home() {
  const pages = (await listPages()).filter(p => p.status === "published");
  return (
    <div className="container">
      <div className="stack">
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div>
              <h1 style={{ margin: 0 }}>CMS Builder</h1>
              <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
                Published pages (public). Admin panel is at <span className="kbd">/login</span>.
              </p>
            </div>
            <a className="btn" href="/login">Admin Login</a>
          </div>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>Pages</h2>
          {pages.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>No published pages yet.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {pages.map(p => (
                <li key={p.id}>
                  <a href={`/p/${p.slug}`}>{p.title}</a>{" "}
                  <small className="muted">({`/p/${p.slug}`})</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
