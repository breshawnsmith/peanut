// static server + browser launcher shared by the renderer
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const here=path.dirname(new URL(import.meta.url).pathname),root=path.dirname(here),NM=process.env.NM||path.join(root,'node_modules');
const {chromium}=createRequire(import.meta.url)('playwright');
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2'};
export async function open(k=1,aa=1){
 const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0],f;if(u==='/')f=path.join(here,'index.html');else if(u==='/font.woff2')f=path.join(NM,'@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2');else if(u.startsWith('/three/'))f=path.join(NM,u);else f=path.join(root,u);
  fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'text/plain'});r.end(d)})});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:400,height:400}});
 p.on('pageerror',e=>console.error('PAGE',e.stack||e.message));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.goto(`http://127.0.0.1:${srv.address().port}/?k=${k}&aa=${aa}`);await p.waitForFunction('window.ready',null,{timeout:9000});
 return{p,close:async()=>{await b.close();srv.close()}}}
