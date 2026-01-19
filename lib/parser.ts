import { ResumeBlock, BlockType } from "@/types/resume";
import { v4 as uuidv4 } from 'uuid';

/**
 * A heuristic parser for the specific LateX "Resume" template structure.
 * It looks for \section{...} to switch context, and then specific custom commands.
 */
export function parseResumeLatex(latex: string): ResumeBlock[] {
  const lines = latex.split('\n');
  const blocks: ResumeBlock[] = [];
  
  let currentSection = "Header";
  let buffer: string[] = [];
  
  // Helper to flush current buffer as a block
  const flushBuffer = (type: BlockType = 'custom') => {
    if (buffer.length === 0) return;
    const content = buffer.join('\n');
    if (content.trim().length === 0) return;

    // Detect likely type if 'custom' is passed based on content commands
    let finalType = type;
    if (finalType === 'custom') {
        if (content.includes('\\resumeSubheading')) finalType = 'experience';
        else if (content.includes('\\resumeProjectHeading')) finalType = 'project';
    }

    blocks.push({
      id: uuidv4(),
      type: finalType,
      section: currentSection,
      content: content,
      isDefault: true,
      variants: []
    });
    buffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Detect Section Headers
    const sectionMatch = trimmed.match(/^\\section\{([^}]+)\}/);
    if (sectionMatch) {
      flushBuffer('custom'); // Flush whatever was before this section
      currentSection = sectionMatch[1];
      
      // The section header itself is a block (immutable usually, but good to have)
      blocks.push({
        id: uuidv4(),
        type: 'section_header',
        section: currentSection,
        content: line,
        isDefault: true,
        variants: []
      });
      continue;
    }

    // 2. Detect Block Start Commands
    // These commands usually start a new significant geometric entry.
    // \resumeSubheading, \resumeProjectHeading
    const isBlockStart = trimmed.startsWith('\\resumeSubheading') || 
                         trimmed.startsWith('\\resumeProjectHeading') ||
                         trimmed.startsWith('\\begin{twocolentry}'); // Specific to user's Research section

    if (isBlockStart) {
       // If we were building a previous block, flush it.
       // However, we need to be careful: sometimes there are blank lines or comments.
       // We'll treat the *start* of these commands as a hard delimiter.
       flushBuffer('custom');
    }
    
    // 3. Special handling for end of lists? 
    // Usually we just accumulate lines. 
    // If we hit \end{itemize}, it might finish a block, but often the block *includes* the itemize.
    // The key is that `\resumeSubheading` usually *starts* the itemize logic in this template or precedes it.
    
    // For this specific template, `\resumeSubHeadingListStart` wraps the whole list of subheadings.
    // We might want to capture `\resumeSubHeadingListStart` as a structural block or ignoring it?
    // Better: Treat `\resumeSubHeadingListStart` and `\resumeSubHeadingListEnd` as part of the surrounding "structure" 
    // or attached to the nearest block? 
    // "Content Blocks" usually refer to the *items* inside the list.
    
    // Let's refine: 
    // If line is `\resumeSubHeadingListStart`, flush previous, identify as structural?
    // Actually, to make it draggable, we want the individual `\resumeSubheading` ... `\resumeItem` set to be one unit.
    
    // Challenge: `\resumeSubheading` is one line, followed by `\resumeItemListStart` ... items ... `\resumeItemListEnd`.
    // We want that WHOLE chunk as one block.
    
    // So: if we see `\resumeSubheading` or `\resumeProjectHeading`, we start buffering. 
    // We continue buffering until we see the NEXT `\resumeSubheading` or `\section` or `\resumeSubHeadingListEnd`.
    
    // But what about the stuff *between* sections? (e.g. \vspace)
    
    buffer.push(line);
  }

  flushBuffer();
  
  // Post-processing: remove blocks that are just empty space or delimiters if we want cleaner UI?
  // For safety, keeping everything allows full reconstruction.
  
  return blocks;
}
