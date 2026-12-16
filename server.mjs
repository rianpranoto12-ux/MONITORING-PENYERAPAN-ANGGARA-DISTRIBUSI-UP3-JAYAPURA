import http from 'node:http';
import {sheetResponse} from './sheet-source.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {timingSafeEqual} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url));
const user=process.env.ADMIN_USER,password=process.env.ADMIN_PASSWORD;
if(!user||!password||password.length<12){console.error('Set ADMIN_USER dan ADMIN_PASSWORD (minimal 12 karakter).');process.exit(1)}
const dir=path.resolve(process.env.DATA_DIR||path.join(root,'storage'));await fs.mkdir(dir,{recursive:true});
const stateFile=path.join(dir,'state.json');
globalThis.SEED=JSON.parse(await fs.readFile(path.join(root,'seed.json'),'utf8'));
globalThis.HTML=(await fs.readFile(path.join(root,'index.html'),'utf8')).replace('window.DASHBOARD_MODE="local"','window.DASHBOARD_MODE="online"');
globalThis.TEMPLATE=await fs.readFile(path.join(root,'template.b64'),'utf8');
const {default:api}=await import('./api.js');
let state;try{state=JSON.parse(await fs.readFile(stateFile,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;state=null}
const DB={prepare(sql){let args;return {bind(...a){args=a;return this},async first(){return state?{payload:state.payload,revision:state.revision}:null},async run(){let next;if(sql.startsWith('INSERT')){if(state)return {meta:{changes:0}};next={payload:args[1],revision:1}}else{if(!state||state.revision!==args[3])return {meta:{changes:0}};next={payload:args[0],revision:state.revision+1}}await fs.writeFile(stateFile+'.tmp',JSON.stringify(next));await fs.rename(stateFile+'.tmp',stateFile);state=next;return {meta:{changes:1}}}}}};
const expected=Buffer.from('Basic '+Buffer.from(user+':'+password).toString('base64'));
let queue=Promise.resolve();
async function handle(req,res){const got=Buffer.from(req.headers.authorization||'');if(got.length!==expected.length||!timingSafeEqual(got,expected)){res.writeHead(401,{'WWW-Authenticate':'Basic realm="Angdist Jayapura"'});res.end('Login diperlukan');return}
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/api/sheet-source'){try{if(req.method!=='GET'){res.writeHead(405);res.end();return}const link=new URL(req.url,'http://localhost').searchParams.get('url');const body=await sheetResponse(link);res.writeHead(200,{'Content-Type':'text/csv;charset=utf-8','Cache-Control':'no-store'});res.end(body)}catch(e){res.writeHead(400,{'Content-Type':'text/plain;charset=utf-8'});res.end(e.message)}return}
 if(pathname==='/assets/logo-jarkons.webp'||pathname==='/assets/logo-pln.png'||pathname==='/sync.js'||pathname==='/sheet-link.js'||pathname==='/app.js'||pathname==='/data.js'||/^\/templates\/[A-Za-z0-9_.-]+$/.test(pathname)){try{const file=path.join(root,pathname.slice(1));const b=await fs.readFile(file);res.writeHead(200,{'Content-Type':pathname.endsWith('.webp')?'image/webp':pathname.endsWith('.png')?'image/png':pathname.endsWith('.js')?'text/javascript;charset=utf-8':pathname.endsWith('.csv')?'text/csv;charset=utf-8':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(b)}catch{res.writeHead(404);res.end()}return}
 let parts=[],n=0;for await(const b of req){n+=b.length;if(n>6000000){res.writeHead(413);res.end();return}parts.push(b)}
 const protocol=req.headers['x-forwarded-proto']==='https'?'https':'http';
 const request=new Request(protocol+'://'+req.headers.host+req.url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(parts)}:{})});
 const response=await api.fetch(request,{DB});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
}
http.createServer((req,res)=>{queue=queue.then(()=>handle(req,res)).catch(e=>{console.error(e.message);if(!res.headersSent)res.writeHead(500);res.end('Layanan gagal')})}).listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Dashboard berjalan; penyimpanan: '+dir));
