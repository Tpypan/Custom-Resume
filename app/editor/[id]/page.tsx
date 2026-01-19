import { fetchBlocks } from "@/app/actions";
import { getInstance } from "@/lib/store";
import { EditorClient } from "@/components/EditorClient";
import { notFound } from "next/navigation";

export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const instance = await getInstance(id);
  const allBlocks = await fetchBlocks();

  if (!instance) {
    notFound();
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      <EditorClient instance={instance} allBlocks={allBlocks} />
    </div>
  );
}
