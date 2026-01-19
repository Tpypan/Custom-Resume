export type BlockType = 'experience' | 'project' | 'education' | 'skill' | 'section_header' | 'custom';

export interface ResumeBlock {
  id: string;
  type: BlockType;
  section: string; // e.g. "Experience", "Projects"
  content: string; // The raw LaTeX for this block
  isDefault: boolean; // Is this enabled by default? (Usually true for base resume items)
  variants: BlockVariant[];
}

export interface BlockVariant {
  id: string;
  label: string; // e.g., "Software Engineer Focus", "Manager Focus"
  content: string; // The modified LaTeX
}

export interface ResumeInstance {
  id: string;
  companyName: string;
  jobTitle: string;
  baseResumePath?: string; // Path or ref to original file
  selectedBlocks: Record<string, boolean>; // map blockId -> included?
  selectedVariants: Record<string, string>; // map blockId -> variantId (if not original)
  createdAt: Date;
  updatedAt: Date;
}
