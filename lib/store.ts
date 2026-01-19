import fs from 'fs';
import path from 'path';
import { ResumeBlock, ResumeInstance } from '@/types/resume';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const BLOCKS_FILE = path.join(DATA_DIR, 'blocks.json');
const INSTANCES_FILE = path.join(DATA_DIR, 'instances.json');

// --- Blocks ---

export async function getBlocks(): Promise<ResumeBlock[]> {
  if (!fs.existsSync(BLOCKS_FILE)) return [];
  const data = fs.readFileSync(BLOCKS_FILE, 'utf-8');
  try {
    return JSON.parse(data) as ResumeBlock[];
  } catch (e) {
    console.error("Error parsing blocks.json", e);
    return [];
  }
}

export async function saveBlocks(blocks: ResumeBlock[]): Promise<void> {
  fs.writeFileSync(BLOCKS_FILE, JSON.stringify(blocks, null, 2));
}

export async function updateBlock(block: ResumeBlock): Promise<void> {
  const blocks = await getBlocks();
  const index = blocks.findIndex(b => b.id === block.id);
  if (index !== -1) {
    blocks[index] = block;
  } else {
    blocks.push(block);
  }
  await saveBlocks(blocks);
}

// --- Instances ---

export async function getInstances(): Promise<ResumeInstance[]> {
    if (!fs.existsSync(INSTANCES_FILE)) return [];
    const data = fs.readFileSync(INSTANCES_FILE, 'utf-8');
    try {
      return JSON.parse(data) as ResumeInstance[];
    } catch (e) {
      return [];
    }
}

export async function saveInstance(instance: ResumeInstance): Promise<void> {
    const instances = await getInstances();
    const index = instances.findIndex(i => i.id === instance.id);
    if (index !== -1) {
        instances[index] = { ...instance, updatedAt: new Date() };
    } else {
        instances.push({ ...instance, createdAt: new Date(), updatedAt: new Date() });
    }
    fs.writeFileSync(INSTANCES_FILE, JSON.stringify(instances, null, 2));
}

export async function getInstance(id: string): Promise<ResumeInstance | undefined> {
    const instances = await getInstances();
    return instances.find(i => i.id === id);
}

export async function deleteInstance(id: string): Promise<void> {
    let instances = await getInstances();
    instances = instances.filter(i => i.id !== id);
    fs.writeFileSync(INSTANCES_FILE, JSON.stringify(instances, null, 2));
}
