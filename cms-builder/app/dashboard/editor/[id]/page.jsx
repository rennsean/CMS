"use client";

import { useEffect, useMemo, useState } from "react";
import BlockEditor from "@/components/BlockEditor";
import PublicRendererClient from "@/components/PublicRendererClient";

export default function EditorPage({ params }) {
  const [page, setPage] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch(`/api/pages?id=${encodeURIComponent(params.id)}`);
    const json = await res.json();
    if (res.ok) setPage(json.page);
    else setError(json.error || "Failed to load page.");
  }

  useEffect(() => { load(); }, [params.id]);

  async function save(nextPage) {
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/pages", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ page: nextPage })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed.");
      setPage(json.page);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!page) {
    return (
      <div className="container">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Editor</h1>
          <p style={{ color: "var(--muted)" }}>Loading...</p>
          {error ? <small style={{ color: "#b91c1c" }}>{error}</small> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="stack">
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h1 style={{ margin: 0 }}>Edit: {page.title}</h1>
              <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
                Public URL: <a className="kbd" href={`/p/${page.slug}`} target="_blank">{`/p/${page.slug}`}</a>
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a className="btn secondary" href="/dashboard/pages">Back</a>
              <button className="btn" onClick={() => save(page)} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            </div>
          </div>

          {error ? <small style={{ color: "#b91c1c" }}>{error}</small> : null}
        </div>

        <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap" }}>
          <div className="col" style={{ minWidth: 360 }}>
            <BlockEditor page={page} onChange={setPage} onSave={save} />
          </div>
          <div className="col" style={{ minWidth: 360 }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ margin: 0 }}>Live Preview</h2>
                <span className="badge">{page.status}</span>
              </div>
              <hr className="sep" />
              <PublicRendererClient page={page} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
