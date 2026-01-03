"use client";
import BlockRenderer from "@/components/blocks/BlockRenderer";

export default function PublicRendererClient({ page }) {
  return (
    <div>
      {page.blocks?.map((b, idx) => (
        <BlockRenderer key={idx} block={b} />
      ))}
    </div>
  );
}
