"use client";

import { useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Login failed.");
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 520, margin: "0 auto", padding: 18 }}>
        <h1 style={{ marginTop: 0 }}>Admin Login</h1>
        <p style={{ marginTop: 6, color: "var(--muted)" }}>
          Default Super Admin: <span className="kbd">superadmin123</span> / <span className="kbd">isaiah53</span>
        </p>

        <form onSubmit={onSubmit} className="stack" style={{ marginTop: 14 }}>
          <div>
            <label><small className="muted">Username</small></label>
            <input className="input" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div>
            <label><small className="muted">Password</small></label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          {error ? (
            <div className="card" style={{ padding: 10, borderColor: "rgba(185,28,28,.35)", background: "rgba(185,28,28,.06)" }}>
              <small style={{ color: "#b91c1c" }}>{error}</small>
            </div>
          ) : null}

          <button className="btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <hr className="sep" />
        <small className="muted">
          Offline-first: data is stored in <span className="kbd">/data</span> as JSON. Uploads go to <span className="kbd">/public/uploads</span>.
        </small>
      </div>
    </div>
  );
}
