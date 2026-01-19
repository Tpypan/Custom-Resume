'use server';

import { parseResumeLatex } from "@/lib/parser";
import { saveBlocks, getBlocks, saveInstance, getInstances, deleteInstance, getInstance } from "@/lib/store";
import { ResumeInstance, BlockVariant } from "@/types/resume";
import { v4 as uuidv4 } from 'uuid';
import { revalidatePath } from 'next/cache';

export async function importBaseResume(latexContent: string) {
  const blocks = parseResumeLatex(latexContent);
  await saveBlocks(blocks);
  revalidatePath('/');
  return { success: true, count: blocks.length };
}

export async function fetchBlocks() {
  return await getBlocks();
}

export async function fetchInstances() {
    return await getInstances();
}

export async function createInstance(companyName: string, jobTitle: string) {
    const blocks = await getBlocks();
    
    // Default selection: all default blocks are selected
    const selectedBlocks: Record<string, boolean> = {};
    blocks.forEach(b => {
        if (b.isDefault) selectedBlocks[b.id] = true;
    });

    const newInstance: ResumeInstance = {
        id: uuidv4(),
        companyName,
        jobTitle,
        selectedBlocks,
        selectedVariants: {},
        createdAt: new Date(),
        updatedAt: new Date()
    };

    await saveInstance(newInstance);
    revalidatePath('/');
    return newInstance;
}

export async function saveVariant(blockId: string, variant: BlockVariant) {
    const blocks = await getBlocks();
    const blockIndex = blocks.findIndex(b => b.id === blockId);
    if (blockIndex !== -1) {
        const block = blocks[blockIndex];
        const existingVariantIndex = block.variants.findIndex(v => v.id === variant.id);
        if (existingVariantIndex !== -1) {
            block.variants[existingVariantIndex] = variant;
        } else {
            block.variants.push(variant);
        }
        await saveBlocks(blocks);
        revalidatePath('/');
        revalidatePath('/editor/[id]'); // Revalidate all editors potentially
    }
}

export async function updateInstance(instance: ResumeInstance) {
    await saveInstance(instance);
    revalidatePath(`/editor/${instance.id}`);
}

export async function removeInstance(id: string) {
    await deleteInstance(id);
    revalidatePath('/');
}

export async function getInstanceAction(id: string) {
    return await getInstance(id);
}
