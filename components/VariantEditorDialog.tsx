import { ResumeBlock, BlockVariant } from "@/types/resume";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { v4 as uuidv4 } from 'uuid';

interface VariantEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  block: ResumeBlock;
  variantToEdit?: BlockVariant | null; // If null, creating new
  onSave: (blockId: string, variant: BlockVariant) => Promise<void>;
}

export function VariantEditorDialog({ open, onOpenChange, block, variantToEdit, onSave }: VariantEditorDialogProps) {
  const [label, setLabel] = useState("");
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
        if (variantToEdit) {
          setLabel(variantToEdit.label);
          setContent(variantToEdit.content);
        } else {
          setLabel("");
          setContent(block.content);
        }
    }
  }, [variantToEdit, block, open]);

  async function handleSave() {
    setIsSaving(true);
    const variant: BlockVariant = {
      id: variantToEdit?.id || uuidv4(),
      label,
      content
    };
    await onSave(block.id, variant);
    setIsSaving(false);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{variantToEdit ? 'Edit Variant' : 'Create Variant'}</DialogTitle>
          <DialogDescription>
            {variantToEdit ? 'Modify existing variant.' : `Create a new version of this ${block.type} block.`}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="label">Variant Label (Internal Name)</Label>
            <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. 'Software Engineer Focus'" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="content">LaTeX Content</Label>
            <Textarea 
                id="content" 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                className="font-mono min-h-[200px] text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSaving || !label}>
            {isSaving ? 'Saving...' : 'Save Variant'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
