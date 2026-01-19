import { ResumeBlock } from "@/types/resume";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BlockItemProps {
  block: ResumeBlock;
  isSelected: boolean;
  selectedVariantId?: string;
  onToggle: (checked: boolean) => void;
  onVariantChange: (variantId: string | 'original') => void;
  onEditVariant: (block: ResumeBlock, variantId?: string) => void;
}

export function BlockItem({ block, isSelected, selectedVariantId, onToggle, onVariantChange, onEditVariant }: BlockItemProps) {


  return (
    <Card className={cn("transition-all", !isSelected && "opacity-60 grayscale hover:opacity-80 hover:grayscale-0")}>
      <CardContent className="p-3 space-y-3">
        <div className="flex items-start gap-3">
          <Checkbox 
            checked={isSelected} 
            onCheckedChange={onToggle}
            id={`chk-${block.id}`}
            className="mt-1"
          />
          <div className="flex-1 space-y-1">
             <div className="flex justify-between items-center">
                 <label 
                    htmlFor={`chk-${block.id}`} 
                    className="text-xs font-semibold cursor-pointer truncate max-w-[200px]"
                    title={block.type}
                 >
                    {block.type === 'section_header' ? 'SECTION HEADER' : block.type.toUpperCase()}
                 </label>
                 {block.variants.length > 0 && (
                     <Badge variant="outline" className="text-[10px] px-1 py-0 h-4">
                         {block.variants.length} Variants
                     </Badge>
                 )}
             </div>
             <p className="text-xs text-muted-foreground line-clamp-2 font-mono bg-muted/30 p-1 rounded">
                {block.content}
             </p>
          </div>
        </div>

        {isSelected && (
            <div className="pl-7 pt-2 flex gap-2 items-center">
                {block.variants.length > 0 && (
                     <Select value={selectedVariantId || 'original'} onValueChange={onVariantChange}>
                        <SelectTrigger className="h-7 text-xs flex-1">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="original">Original</SelectItem>
                            {block.variants.map(v => (
                                <SelectItem key={v.id} value={v.id}>{v.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
                
                {selectedVariantId && selectedVariantId !== 'original' ? (
                     <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onEditVariant(block, selectedVariantId)}>
                        Edit
                     </Button>
                ) : (
                    <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => onEditVariant(block)}>
                        + Variant
                    </Button>
                )}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
