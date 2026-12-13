// Local-only static server for STEP 03. No external dependencies.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||4173),host='127.0.0.1';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.csv':'text/csv; charset=utf-8','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8'};
http.createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,`http://${host}`).pathname);if(pathname==='/'||pathname==='/dashboard'||pathname==='/dashboard/')pathname='/dashboard/index.html';const file=path.resolve(root,`.${pathname}`);if(!file.startsWith(root+path.sep))throw new Error('forbidden');let target=file;try{if((await stat(target)).isDirectory())target=path.join(target,'index.html');}catch{}const body=await readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(body);}catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Not found');}}).listen(port,host,()=>console.log(`Dashboard: http://${host}:${port}/dashboard/`));
