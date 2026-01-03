import BlockRenderer from "@/components/blocks/BlockRenderer";

export default function PublicRenderer({ page }) {
  return (
    <div>
      {page.blocks?.map((b, idx) => (
        <BlockRenderer key={idx} block={b} />
      ))}
    </div>
  );
}
