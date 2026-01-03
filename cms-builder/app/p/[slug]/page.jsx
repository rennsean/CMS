import { getPageBySlug } from "@/lib/pages";
import PublicRenderer from "@/components/PublicRenderer";

export default async function PublicPage({ params }) {
  const page = await getPageBySlug(params.slug);
  if (!page) {
    return (
      <div className="container">
        <div className="card" style={{ padding: 18 }}>
          <h1 style={{ marginTop: 0 }}>Not found</h1>
          <p style={{ color: "var(--muted)" }}>This page does not exist or is not published.</p>
          <a className="btn secondary" href="/">Back</a>
        </div>
      </div>
    );
  }

  return <PublicRenderer page={page} />;
}
