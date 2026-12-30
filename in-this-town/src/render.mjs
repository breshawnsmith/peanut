// node render.mjs <ep> <outdir> [workers] [fps] : renders every frame, resumable
import {open} from './server.mjs';import fs from 'fs';import path from 'path';
const [,,ep,outd,W='4',FPS='24']=process.argv;const root=path.dirname(path.dirname(new URL(import.meta.url).pathname));
const T=JSON.parse(fs.readFileSync(root+'/timeline.json'))[ep],N=Math.round(T.dur*FPS);fs.mkdirSync(outd,{recursive:true});
const name=i=>`${outd}/${String(i).padStart(5,'0')}.jpg`;let next=0,done=0;const B=24,t0=Date.now();
await Promise.all([...Array(+W)].map(async()=>{const o=await open(1,1);if(!fs.existsSync(outd+'/../'+ep+'.cues.json'))fs.writeFileSync(outd+'/../'+ep+'.cues.json',JSON.stringify(await o.p.evaluate(e=>cues(e),ep)));
 while(next<N){const a=next;next+=B;for(let i=a;i<Math.min(N,a+B);i++){if(!fs.existsSync(name(i))){const d=await o.p.evaluate(([e,t])=>frame(e,t),[ep,(i+.5)/FPS]);fs.writeFileSync(name(i),Buffer.from(d.split(',')[1],'base64'))}done++}console.log(done+'/'+N,((Date.now()-t0)/1000|0)+'s')}await o.close()}));
