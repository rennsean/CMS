"use client";

import { useEffect, useState } from "react";

const fields = [
  ["bg", "Background"],
  ["card", "Card"],
  ["text", "Text"],
  ["muted", "Muted text"],
  ["primary", "Primary"],
  ["secondary", "Secondary"],
  ["radius", "Radius (px)"],
  ["font", "Font family"]
];

export default function ThemePage() {
  const [theme, setTheme] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/theme");
    const json = await res.json();
    if (res.ok) setTheme(json.theme);
    else setError(json.error || "Failed to load theme.");
  }

  useEffect(() => { load(); }, []);

  function update(k, v) {
    setTheme(t => ({ ...t, [k]: v }));
  }

  async function save() {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/theme", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ theme })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed.");
      // Reload page to apply CSS vars server-side too
      window.location.reload();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!theme) {
    return (
      <div className="container">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Theme</h1>
          <p style={{ color: "var(--muted)" }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="stack">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Theme</h1>
          <p style={{ marginTop: 6, color: "var(--muted)" }}>
            Global theme settings applied to public pages and admin UI.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save theme"}</button>
            <a className="btn secondary" href="/">View public</a>
          </div>
          {error ? <small style={{ color: "#b91c1c" }}>{error}</small> : null}
        </div>

        <div className="card" style={{ padding: 18 }}>
          <div className="row" style={{ flexWrap: "wrap" }}>
            <div className="col" style={{ minWidth: 280 }}>
              <h2 style={{ marginTop: 0 }}>Colors</h2>
              <div className="stack">
                {["bg","card","text","muted","primary","secondary"].map(k => (
                  <div key={k} className="row" style={{ alignItems: "center" }}>
                    <div className="col">
                      <label><small className="muted">{k}</small></label>
                      <input className="input" value={theme[k] || ""} onChange={e => update(k, e.target.value)} />
                    </div>
                    <div style={{ width: 52, height: 44, borderRadius: 12, border: "1px solid var(--border)", background: theme[k] || "#fff" }} />
                  </div>
                ))}
              </div>
            </div>

            <div className="col" style={{ minWidth: 280 }}>
              <h2 style={{ marginTop: 0 }}>Layout</h2>
              <div className="stack">
                <div>
                  <label><small className="muted">radius (px or css)</small></label>
                  <input className="input" value={theme.radius || ""} onChange={e => update("radius", e.target.value)} />
                </div>
                <div>
                  <label><small className="muted">font</small></label>
                  <textarea className="input" rows={4} value={theme.font || ""} onChange={e => update("font", e.target.value)} />
                  <small className="muted">Example: ui-sans-serif, system-ui, ...</small>
                </div>

                <div className="card" style={{ padding: 14 }}>
                  <h3 style={{ marginTop: 0 }}>Preview</h3>
                  <p style={{ marginTop: 6, color: "var(--muted)" }}>
                    This card reflects your current theme variables.
                  </p>
                  <button className="btn">Primary button</button>{" "}
                  <button className="btn secondary">Secondary</button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
