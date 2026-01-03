"use client";

import { useEffect, useMemo, useState } from "react";

export default function PagesList() {
  const [pages, setPages] = useState([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function makeSlug(s) {
    return s.toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  useEffect(() => {
    setSlug(makeSlug(title));
  }, [title]);

  async function load() {
    const res = await fetch("/api/pages");
    const json = await res.json();
    if (res.ok) setPages(json.pages);
    else setError(json.error || "Failed to load pages.");
  }
  useEffect(() => { load(); }, []);

  async function createPage(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, slug })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Create failed.");
      window.location.href = `/dashboard/editor/${json.page.id}`;
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function removePage(id) {
    if (!confirm("Delete this page?")) return;
    const res = await fetch(`/api/pages?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) alert(json.error || "Delete failed.");
    await load();
  }

  return (
    <div className="container">
      <div className="stack">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Pages</h1>
          <p style={{ marginTop: 6, color: "var(--muted)" }}>
            Create pages, then design them with blocks.
          </p>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>Create new page</h2>
          <form onSubmit={createPage} className="stack">
            <div className="row">
              <div className="col">
                <label><small className="muted">Title</small></label>
                <input className="input" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              <div className="col">
                <label><small className="muted">Slug</small></label>
                <input className="input" value={slug} onChange={e => setSlug(e.target.value)} required />
                <small className="muted">Public URL: <span className="kbd">{`/p/${slug || "your-slug"}`}</span></small>
              </div>
            </div>
            <button className="btn" disabled={busy}>{busy ? "Creating..." : "Create & open editor"}</button>
            {error ? <small style={{ color: "#b91c1c" }}>{error}</small> : null}
          </form>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>All pages</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Updated</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pages.map(p => (
                <tr key={p.id}>
                  <td>{p.title}</td>
                  <td><a href={`/p/${p.slug}`} target="_blank">{p.slug}</a></td>
                  <td><span className="badge">{p.status}</span></td>
                  <td><small className="muted">{new Date(p.updatedAt || p.createdAt).toLocaleString()}</small></td>
                  <td style={{ textAlign: "right", display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <a className="btn secondary" href={`/dashboard/editor/${p.id}`}>Edit</a>
                    <button className="btn danger" onClick={() => removePage(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <small className="muted">Only published pages show up on the public list.</small>
        </div>
      </div>
    </div>
  );
}
