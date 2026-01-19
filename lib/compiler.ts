import { ResumeInstance, ResumeBlock } from "@/types/resume";
import { getBlocks } from "@/lib/store";
import path from 'path';
import fs from 'fs';
import { exec } from 'child_process';
import util from 'util';
import sanitize from 'sanitize-filename';
import { v4 as uuidv4 } from 'uuid';

const execPromise = util.promisify(exec);

export async function compileResume(instance: ResumeInstance): Promise<Buffer> {
    const blocks = await getBlocks();
    
    // 1. Reconstruct LaTeX
    let latex = "";
    
    // We assume 'blocks' are in the correct order as parsed.
    // Ideally we might want a 'order' field, but for now array index is implicit order.
    for (const block of blocks) {
        // Is this block selected?
        if (!instance.selectedBlocks[block.id]) {
            continue;
        }
        
        // Which content?
        let content = block.content;
        const variantId = instance.selectedVariants[block.id];
        if (variantId) {
            const variant = block.variants.find(v => v.id === variantId);
            if (variant) {
                content = variant.content;
            }
        }
        
        latex += content + '\n';
    }
    
    // 2. Dynamic Replacements (FR-8)
    // Replace portfolio link: https://zanebeeai.com -> https://zanebeeai.com/c/{companyName}
    // We need to be careful not to break other links.
    // User requirement: "hyperlink dynamically to: zanebeeai.com/c/{CompanyName}"
    // We'll look for \href{https://zanebeeai.com} and append /c/company
    if (instance.companyName) {
        const safeCompany = sanitize(instance.companyName).replace(/\s+/g, '');
        // Regex to find \href{https://zanebeeai.com}{...} or similar
        // The base resume has: \href{https://zanebeeai.com}{\underline{https://zanebeeai.com}}
        // We want to change the URL part of the href.
        
         latex = latex.replace(
            /\\href\{https:\/\/zanebeeai\.com\}/g, 
            `\\href{https://zanebeeai.com/c/${safeCompany}}`
        );
    }

    // 3. Compilation
    const jobId = uuidv4();
    const tempDir = path.join(process.cwd(), 'temp', jobId);
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const texPath = path.join(tempDir, 'main.tex');
    fs.writeFileSync(texPath, latex);
    
    try {
        // Run pdflatex twice for cross-references if needed, but once is usually enough for simple resumes
        // Use -interaction=nonstopmode to avoid hanging on errors
        await execPromise(`pdflatex -interaction=nonstopmode -output-directory=${tempDir} ${texPath}`);
        
        const pdfPath = path.join(tempDir, 'main.pdf');
        if (fs.existsSync(pdfPath)) {
            const pdfBuffer = fs.readFileSync(pdfPath);
            return pdfBuffer;
        } else {
            throw new Error("PDF file not generated");
        }
    } catch (e: any) {
        console.error("LaTeX Compilation Error", e.stdout || e.message);
        throw new Error("Compilation Failed: " + (e.stdout ? e.stdout.slice(-500) : e.message));
    } finally {
        // Cleanup
        // fs.rmSync(tempDir, { recursive: true, force: true });
    }
}
