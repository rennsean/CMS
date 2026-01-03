"use client";

import { useMemo } from "react";
import { nanoid } from "nanoid";

const BLOCK_TYPES = [
  { type: "hero", label: "Hero" },
  { type: "text", label: "Text" },
  { type: "image", label: "Image" },
  { type: "gallery", label: "Gallery" },
  { type: "button", label: "Button" },
  { type: "spacer", label: "Spacer" }
];

function defaultBlock(type) {
  switch (type) {
    case "hero":
      return { type, data: { heading: "New Hero", subheading: "", align: "left" }, style: { bg: "#ffffff", text: "#1f2937", paddingY: 28 } };
    case "text":
      return { type, data: { text: "Write your text..." }, style: { bg: "#ffffff", text: "#1f2937", paddingY: 18 } };
    case "image":
      return { type, data: { src: "", alt: "", caption: "" }, style: { bg: "#ffffff", text: "#1f2937", paddingY: 18 } };
    case "gallery":
      return { type, data: { images: [] }, style: { bg: "#ffffff", text: "#1f2937", paddingY: 18 } };
    case "button":
      return { type, data: { label: "Click me", href: "#", variant: "primary" }, style: { bg: "transparent", text: "#1f2937", paddingY: 10 } };
    case "spacer":
      return { type, data: { height: 28 }, style: { bg: "transparent", text: "#1f2937", paddingY: 0 } };
    default:
      return { type, data: {}, style: { bg: "transparent", text: "#1f2937", paddingY: 18 } };
  }
}

export default function BlockEditor({ page, onChange, onSave }) {
  const blocks = page.blocks || [];

  function setPage(next) {
    onChange({ ...page, ...next });
  }

  function setBlocks(nextBlocks) {
    setPage({ blocks: nextBlocks, updatedAt: new Date().toISOString() });
  }

  function addBlock(type) {
    setBlocks([...blocks, defaultBlock(type)]);
  }

  function move(idx, dir) {
    const next = [...blocks];
    const to = idx + dir;
    if (to < 0 || to >= next.length) return;
    const temp = next[idx];
    next[idx] = next[to];
    next[to] = temp;
    setBlocks(next);
  }

  function remove(idx) {
    const next = blocks.filter((_, i) => i !== idx);
    setBlocks(next);
  }

  function updateBlock(idx, patch) {
    const next = [...blocks];
    next[idx] = { ...next[idx], ...patch };
    setBlocks(next);
  }

  function updateData(idx, patch) {
    const b = blocks[idx];
    updateBlock(idx, { data: { ...(b.data || {}), ...patch } });
  }

  function updateStyle(idx, patch) {
    const b = blocks[idx];
    updateBlock(idx, { style: { ...(b.style || {}), ...patch } });
  }

  async function uploadFile(file) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Upload failed.");
    return json.url;
  }

  async function addGalleryImage(idx, file) {
    const url = await uploadFile(file);
    const b = blocks[idx];
    const imgs = Array.isArray(b.data?.images) ? [...b.data.images] : [];
    imgs.push(url);
    updateData(idx, { images: imgs });
  }

  return (
    <div className="stack">
      <div className="card" style={{ padding: 14 }}>
        <h2 style={{ marginTop: 0 }}>Page settings</h2>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <div className="col" style={{ minWidth: 240 }}>
            <label><small className="muted">Title</small></label>
            <input className="input" value={page.title} onChange={e => setPage({ title: e.target.value })} />
          </div>
          <div className="col" style={{ minWidth: 240 }}>
            <label><small className="muted">Slug</small></label>
            <input className="input" value={page.slug} onChange={e => setPage({ slug: e.target.value })} />
          </div>
        </div>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <div className="col" style={{ minWidth: 240 }}>
            <label><small className="muted">Status</small></label>
            <select value={page.status} onChange={e => setPage({ status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="col" style={{ minWidth: 240, display: "flex", alignItems: "flex-end" }}>
            <button className="btn" onClick={() => onSave(page)}>Save</button>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 14 }}>
        <h2 style={{ marginTop: 0 }}>Add block</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {BLOCK_TYPES.map(b => (
            <button key={b.type} className="btn secondary" onClick={() => addBlock(b.type)}>
              + {b.label}
            </button>
          ))}
        </div>
        <small className="muted">Blocks can be reordered, styled, and edited below.</small>
      </div>

      <div className="card" style={{ padding: 14 }}>
        <h2 style={{ marginTop: 0 }}>Blocks</h2>

        {blocks.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>No blocks yet. Add one above.</p>
        ) : (
          <div className="stack">
            {blocks.map((b, idx) => (
              <div key={idx} className="card" style={{ padding: 12, borderStyle: "dashed" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="badge">{b.type}</span>
                    <small className="muted">#{idx + 1}</small>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="btn secondary" onClick={() => move(idx, -1)}>↑</button>
                    <button className="btn secondary" onClick={() => move(idx, 1)}>↓</button>
                    <button className="btn danger" onClick={() => remove(idx)}>Remove</button>
                  </div>
                </div>

                <hr className="sep" />

                {/* Content */}
                {b.type === "hero" ? (
                  <div className="stack">
                    <div>
                      <label><small className="muted">Heading</small></label>
                      <input className="input" value={b.data?.heading || ""} onChange={e => updateData(idx, { heading: e.target.value })} />
                    </div>
                    <div>
                      <label><small className="muted">Subheading</small></label>
                      <textarea className="input" rows={3} value={b.data?.subheading || ""} onChange={e => updateData(idx, { subheading: e.target.value })} />
                    </div>
                    <div className="row">
                      <div className="col">
                        <label><small className="muted">Align</small></label>
                        <select value={b.data?.align || "left"} onChange={e => updateData(idx, { align: e.target.value })}>
                          <option value="left">Left</option>
                          <option value="center">Center</option>
                          <option value="right">Right</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : null}

                {b.type === "text" ? (
                  <div className="stack">
                    <div>
                      <label><small className="muted">Text</small></label>
                      <textarea className="input" rows={6} value={b.data?.text || ""} onChange={e => updateData(idx, { text: e.target.value })} />
                    </div>
                  </div>
                ) : null}

                {b.type === "image" ? (
                  <div className="stack">
                    <div className="row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
                      <div className="col">
                        <label><small className="muted">Image URL</small></label>
                        <input className="input" value={b.data?.src || ""} onChange={e => updateData(idx, { src: e.target.value })} />
                      </div>
                      <div className="col" style={{ minWidth: 220 }}>
                        <label><small className="muted">Upload (JPG/PNG)</small></label>
                        <input
                          className="input"
                          type="file"
                          accept="image/png,image/jpeg"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadFile(file);
                            updateData(idx, { src: url });
                            e.target.value = "";
                          }}
                        />
                      </div>
                    </div>
                    <div className="row" style={{ flexWrap: "wrap" }}>
                      <div className="col">
                        <label><small className="muted">Alt</small></label>
                        <input className="input" value={b.data?.alt || ""} onChange={e => updateData(idx, { alt: e.target.value })} />
                      </div>
                      <div className="col">
                        <label><small className="muted">Caption</small></label>
                        <input className="input" value={b.data?.caption || ""} onChange={e => updateData(idx, { caption: e.target.value })} />
                      </div>
                    </div>
                  </div>
                ) : null}

                {b.type === "gallery" ? (
                  <div className="stack">
                    <div>
                      <label><small className="muted">Images</small></label>
                      <small className="muted">Add via upload or paste URLs.</small>
                    </div>
                    <div className="row" style={{ alignItems: "flex-end", flexWrap: "wrap" }}>
                      <div className="col" style={{ minWidth: 220 }}>
                        <label><small className="muted">Upload (JPG/PNG)</small></label>
                        <input
                          className="input"
                          type="file"
                          accept="image/png,image/jpeg"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await addGalleryImage(idx, file);
                            e.target.value = "";
                          }}
                        />
                      </div>
                      <div className="col">
                        <label><small className="muted">Add by URL</small></label>
                        <input
                          className="input"
                          placeholder="https://...jpg"
                          onKeyDown={(e) => {
                            if (e.key !== "Enter") return;
                            e.preventDefault();
                            const url = e.currentTarget.value.trim();
                            if (!url) return;
                            const imgs = Array.isArray(b.data?.images) ? [...b.data.images] : [];
                            imgs.push(url);
                            updateData(idx, { images: imgs });
                            e.currentTarget.value = "";
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
                      {(Array.isArray(b.data?.images) ? b.data.images : []).map((src, i) => (
                        <div key={i} className="card" style={{ padding: 8 }}>
                          <img src={src} alt="" style={{ width: "100%", height: 90, objectFit: "cover", borderRadius: 12, border: "1px solid rgba(0,0,0,.08)" }} />
                          <button className="btn danger" style={{ width: "100%", marginTop: 8 }} onClick={() => {
                            const imgs = [...b.data.images];
                            imgs.splice(i, 1);
                            updateData(idx, { images: imgs });
                          }}>Remove</button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {b.type === "button" ? (
                  <div className="stack">
                    <div className="row" style={{ flexWrap: "wrap" }}>
                      <div className="col">
                        <label><small className="muted">Label</small></label>
                        <input className="input" value={b.data?.label || ""} onChange={e => updateData(idx, { label: e.target.value })} />
                      </div>
                      <div className="col">
                        <label><small className="muted">Link</small></label>
                        <input className="input" value={b.data?.href || ""} onChange={e => updateData(idx, { href: e.target.value })} />
                      </div>
                    </div>
                    <div className="row">
                      <div className="col">
                        <label><small className="muted">Variant</small></label>
                        <select value={b.data?.variant || "primary"} onChange={e => updateData(idx, { variant: e.target.value })}>
                          <option value="primary">Primary</option>
                          <option value="secondary">Secondary</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : null}

                {b.type === "spacer" ? (
                  <div className="row">
                    <div className="col">
                      <label><small className="muted">Height (px)</small></label>
                      <input className="input" type="number" value={b.data?.height ?? 24} onChange={e => updateData(idx, { height: Number(e.target.value) })} />
                    </div>
                  </div>
                ) : null}

                <hr className="sep" />

                {/* Style */}
                <h3 style={{ marginTop: 0 }}>Style</h3>
                <div className="row" style={{ flexWrap: "wrap" }}>
                  <div className="col" style={{ minWidth: 160 }}>
                    <label><small className="muted">Background</small></label>
                    <input className="input" value={b.style?.bg || ""} onChange={e => updateStyle(idx, { bg: e.target.value })} />
                  </div>
                  <div className="col" style={{ minWidth: 160 }}>
                    <label><small className="muted">Text color</small></label>
                    <input className="input" value={b.style?.text || ""} onChange={e => updateStyle(idx, { text: e.target.value })} />
                  </div>
                  <div className="col" style={{ minWidth: 160 }}>
                    <label><small className="muted">Padding Y</small></label>
                    <input className="input" type="number" value={b.style?.paddingY ?? 18} onChange={e => updateStyle(idx, { paddingY: Number(e.target.value) })} />
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
