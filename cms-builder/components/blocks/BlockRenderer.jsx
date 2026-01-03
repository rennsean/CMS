export default function BlockRenderer({ block }) {
  const style = block?.style || {};
  const sectionStyle = {
    background: style.bg || "transparent",
    color: style.text || "inherit",
    padding: `${style.paddingY ?? 18}px 18px`
  };

  const inner = { maxWidth: 1100, margin: "0 auto" };

  switch (block?.type) {
    case "hero": {
      const d = block.data || {};
      const align = d.align || "left";
      return (
        <section style={sectionStyle}>
          <div style={inner}>
            <h1 style={{ margin: 0, textAlign: align }}>{d.heading || "Heading"}</h1>
            {d.subheading ? <p style={{ marginTop: 10, color: "inherit", opacity: .85, textAlign: align }}>{d.subheading}</p> : null}
          </div>
        </section>
      );
    }
    case "text": {
      const d = block.data || {};
      return (
        <section style={sectionStyle}>
          <div style={inner}>
            <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{d.text || ""}</p>
          </div>
        </section>
      );
    }
    case "image": {
      const d = block.data || {};
      return (
        <section style={sectionStyle}>
          <div style={inner}>
            {d.src ? (
              <img src={d.src} alt={d.alt || ""} style={{ width: "100%", borderRadius: 14, border: "1px solid rgba(0,0,0,.08)" }} />
            ) : (
              <div style={{ padding: 18, borderRadius: 14, border: "1px dashed rgba(0,0,0,.2)" }}>No image</div>
            )}
            {d.caption ? <small style={{ display: "block", marginTop: 8, opacity: .75 }}>{d.caption}</small> : null}
          </div>
        </section>
      );
    }
    case "gallery": {
      const d = block.data || {};
      const images = Array.isArray(d.images) ? d.images : [];
      return (
        <section style={sectionStyle}>
          <div style={inner}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
              {images.length === 0 ? (
                <div style={{ padding: 18, borderRadius: 14, border: "1px dashed rgba(0,0,0,.2)" }}>No images</div>
              ) : images.map((src, i) => (
                <img key={i} src={src} alt="" style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 14, border: "1px solid rgba(0,0,0,.08)" }} />
              ))}
            </div>
          </div>
        </section>
      );
    }
    case "button": {
      const d = block.data || {};
      return (
        <section style={sectionStyle}>
          <div style={inner}>
            <a
              href={d.href || "#"}
              style={{
                display: "inline-block",
                background: d.variant === "secondary" ? "white" : "var(--primary)",
                color: d.variant === "secondary" ? "var(--text)" : "white",
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: "10px 14px",
                fontWeight: 700
              }}
            >
              {d.label || "Button"}
            </a>
          </div>
        </section>
      );
    }
    case "spacer": {
      const d = block.data || {};
      const h = Number(d.height ?? 24);
      return <div style={{ height: isFinite(h) ? h : 24 }} />;
    }
    default:
      return null;
  }
}
