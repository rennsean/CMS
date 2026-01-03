"use client";

import { useEffect, useState } from "react";

export default function UsersPage() {
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/users");
    const json = await res.json();
    if (res.ok) {
      setMe(json.me);
      setUsers(json.users);
    } else {
      setError(json.error || "Failed to load users.");
    }
  }

  useEffect(() => { load(); }, []);

  async function createUser(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password, role })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Create failed.");
      setUsername(""); setPassword(""); setRole("editor");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeUser(id) {
    if (!confirm("Delete this user?")) return;
    const res = await fetch(`/api/users?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) alert(json.error || "Delete failed.");
    await load();
  }

  if (me && me.role !== "superadmin") {
    return (
      <div className="container">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Users</h1>
          <p style={{ color: "var(--muted)" }}>Only Super Admin can access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="stack">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Users</h1>
          <p style={{ marginTop: 6, color: "var(--muted)" }}>
            Create and manage CMS users. Super Admin only.
          </p>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>Create user</h2>
          <form className="stack" onSubmit={createUser}>
            <div className="row">
              <div className="col">
                <label><small className="muted">Username</small></label>
                <input className="input" value={username} onChange={e => setUsername(e.target.value)} required />
              </div>
              <div className="col">
                <label><small className="muted">Password</small></label>
                <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
            </div>
            <div className="row">
              <div className="col">
                <label><small className="muted">Role</small></label>
                <select value={role} onChange={e => setRole(e.target.value)}>
                  <option value="editor">Editor</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>
              <div className="col" style={{ display: "flex", alignItems: "flex-end" }}>
                <button className="btn" disabled={busy}>{busy ? "Creating..." : "Create user"}</button>
              </div>
            </div>

            {error ? <small style={{ color: "#b91c1c" }}>{error}</small> : null}
          </form>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>All users</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Role</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td><span className="badge">{u.role}</span></td>
                  <td><small className="muted">{new Date(u.createdAt).toLocaleString()}</small></td>
                  <td style={{ textAlign: "right" }}>
                    {u.username === "superadmin123" ? (
                      <small className="muted">seeded</small>
                    ) : (
                      <button className="btn danger" onClick={() => removeUser(u.id)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <small className="muted">Tip: keep at least one Super Admin account.</small>
        </div>
      </div>
    </div>
  );
}
