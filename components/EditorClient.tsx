'use client';

import { ResumeInstance, ResumeBlock } from "@/types/resume";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { updateInstance, saveVariant } from "@/app/actions";
import { BlockItem } from "@/components/BlockItem";
import { VariantEditorDialog } from "@/components/VariantEditorDialog";
import { BlockVariant } from "@/types/resume";

interface EditorClientProps {
  instance: ResumeInstance;
  allBlocks: ResumeBlock[];
}

export function EditorClient({ instance, allBlocks }: EditorClientProps) {
  const router = useRouter();
  const [currentInstance, setCurrentInstance] = useState(instance);
  const [isSaving, setIsSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(`/api/preview/${instance.id}`);
  
  // Variant Dialog State
  const [isVariantDialogOpen, setIsVariantDialogOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ResumeBlock | null>(null);
  const [editingVariant, setEditingVariant] = useState<BlockVariant | null>(null);

  // Determine effective blocks (local update optimism could be added, but relying on props or re-fetch)
  // Actually, we need to update 'allBlocks' when a variant is added.
  // We'll trust that 'saveVariant' revalidates data, but for instant UI we might need local state for blocks.
  const [blocksState, setBlocksState] = useState(allBlocks);

  // Group blocks by section
  const sections = Array.from(new Set(blocksState.map(b => b.section)));
  const blocksBySection = sections.reduce((acc, section) => {
    acc[section] = blocksState.filter(b => b.section === section);
    return acc;
  }, {} as Record<string, ResumeBlock[]>);

  // Toggle Block Selection
  function toggleBlock(blockId: string, checked: boolean) {
    const updated = { ...currentInstance };
    if (checked) {
        updated.selectedBlocks[blockId] = true;
    } else {
        delete updated.selectedBlocks[blockId];
    }
    setCurrentInstance(updated);
    // Auto-save debounced or explicit? Let's do explicit for now or simple auto-save effect
    // save(updated);
  }

  // Change Variant
  function changeVariant(blockId: string, variantId: string | 'original') {
      const updated = { ...currentInstance };
      if (variantId === 'original') {
          delete updated.selectedVariants[blockId];
      } else {
          updated.selectedVariants[blockId] = variantId;
      }
      setCurrentInstance(updated);
  }

  function openVariantEditor(block: ResumeBlock, variantId?: string) {
      setEditingBlock(block);
      if (variantId) {
          setEditingVariant(block.variants.find(v => v.id === variantId) || null);
      } else {
          setEditingVariant(null);
      }
      setIsVariantDialogOpen(true);
  }

  async function handleSave() {
    setIsSaving(true);
    await updateInstance(currentInstance);
    setIsSaving(false);
    setPreviewUrl(`/api/preview/${instance.id}?t=${Date.now()}`);
  }

  async function handleVariantSave(blockId: string, variant: BlockVariant) {
      // Optimistic update
      const updatedBlocks = blocksState.map(b => {
          if (b.id === blockId) {
              const existingVariantIndex = b.variants.findIndex(v => v.id === variant.id);
              const newVariants = [...b.variants];
              if (existingVariantIndex !== -1) {
                  newVariants[existingVariantIndex] = variant;
              } else {
                  newVariants.push(variant);
              }
              return { ...b, variants: newVariants };
          }
          return b;
      });
      setBlocksState(updatedBlocks);
      
      // Auto-select the new variant
      const updatedInstance = { ...currentInstance };
      updatedInstance.selectedVariants[blockId] = variant.id;
      setCurrentInstance(updatedInstance);

      await saveVariant(blockId, variant);
      await updateInstance(updatedInstance); // save selection too
  }

  return (
    <>
      {/* Header */}
      <header className="border-b h-14 flex items-center px-4 justify-between bg-card shrink-0 z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{currentInstance.companyName}</span>
            <span className="text-xs text-muted-foreground">{currentInstance.jobTitle}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="secondary" size="sm" onClick={handleSave} disabled={isSaving}>
            <RefreshCw className={`mr-2 h-3 w-3 ${isSaving ? 'animate-spin' : ''}`} />
            Refresh Preview
          </Button>
          <Button size="sm">
            <Download className="mr-2 h-3 w-3" />
            Export PDF
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Blocks */}
        <div className="w-[450px] border-r flex flex-col bg-slate-50/50 dark:bg-zinc-900/50">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-6">
                {sections.map(section => (
                    <div key={section}>
                        <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground sticky top-0 bg-background/95 backdrop-blur py-2 z-10">{section}</h3>
                        <div className="space-y-3 pl-1">
                            {blocksBySection[section].map(block => (
                                <BlockItem 
                                    key={block.id} 
                                    block={block} 
                                    isSelected={!!currentInstance.selectedBlocks[block.id]}
                                    selectedVariantId={currentInstance.selectedVariants[block.id]}
                                    onToggle={(checked) => toggleBlock(block.id, checked)}
                                    onVariantChange={(variantId) => changeVariant(block.id, variantId)}
                                    onEditVariant={(b, vid) => openVariantEditor(b, vid)}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel: Preview */}
        <div className="flex-1 bg-zinc-100 dark:bg-zinc-950 flex flex-col">
            <iframe 
                src={previewUrl}
                className="w-full h-full border-none"
                title="PDF Preview"
            />
        </div>
      </div>
      
      {editingBlock && (
        <VariantEditorDialog 
            open={isVariantDialogOpen} 
            onOpenChange={setIsVariantDialogOpen} 
            block={editingBlock} 
            variantToEdit={editingVariant}
            onSave={handleVariantSave}
        />
      )}
    </>
  );
}
