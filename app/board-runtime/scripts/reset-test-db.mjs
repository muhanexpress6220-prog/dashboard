import { rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const target=path.resolve(here,'../data/board-test.sqlite');
if(!target.endsWith(path.join('data','board-test.sqlite'))) throw new Error('Unexpected database target');
await rm(target,{force:true});
console.log('Removed local test database:',target);
