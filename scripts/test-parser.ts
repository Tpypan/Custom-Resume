
import { parseResumeLatex } from "../lib/parser";
import fs from 'fs';
import path from 'path';

const sampleLatex = fs.readFileSync(path.join(__dirname, 'sample.tex'), 'utf-8');

const blocks = parseResumeLatex(sampleLatex);
console.log(JSON.stringify(blocks, null, 2));
console.log('Found ' + blocks.length + ' blocks');
