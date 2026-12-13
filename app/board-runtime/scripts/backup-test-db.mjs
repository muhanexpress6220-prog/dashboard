import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.resolve(process.env.BOARD_DB_PATH||path.join(root,'data','board-test.sqlite'));
const dir=path.resolve(root,'test-backups'),target=path.join(dir,'board-test-backup.sqlite');
if(!source.startsWith(path.join(root,'data')+path.sep)||!target.startsWith(dir+path.sep))throw Error('Unexpected test database path');
await mkdir(dir,{recursive:true});await rm(target,{force:true});const db=new DatabaseSync(source);db.exec('PRAGMA wal_checkpoint(TRUNCATE);');const sql=target.replaceAll("'","''");db.exec(`VACUUM INTO '${sql}'`);db.close();console.log(target);
