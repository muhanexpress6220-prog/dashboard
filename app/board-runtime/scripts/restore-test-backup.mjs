import { copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),backup=path.join(root,'test-backups','board-test-backup.sqlite'),restore=path.join(root,'data','board-test-restored.sqlite');
await copyFile(backup,restore);const db=new DatabaseSync(restore);const integrity=db.prepare('PRAGMA integrity_check').get().integrity_check;const foreigns=db.prepare('PRAGMA foreign_key_check').all();const counts=Object.fromEntries(['users','issues','posts','invitations','sessions','audit_logs'].map(t=>[t,db.prepare(`SELECT count(*) n FROM ${t}`).get().n]));db.close();if(integrity!=='ok'||foreigns.length)throw Error(`Restore validation failed: ${integrity}`);console.log(JSON.stringify({restore,integrity,foreign_key_violations:foreigns.length,counts}));
