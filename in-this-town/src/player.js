import {THREE,clamp,ease,out,ramp,back,sin,floor,PI} from './engine.js';
import {LOOK} from './engine.js';import {film} from './film.js';import {SHOTS} from './shots.js';import {CAST} from './toy.js';import {flow} from './flow.js';
const W=1080,H=1920,q=new URLSearchParams(location.search),K=+(q.get('k')||1);
const c2=document.getElementById('c');c2.width=W*K;c2.height=H*K;const g=c2.getContext('2d');
const R=new THREE.WebGLRenderer({antialias:q.get('aa')!=='0',preserveDrawingBuffer:true});R.setSize(W*K,H*K,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const [b1,x1]=mk(W/5,H/5),[b2,x2]=mk(W/24,H/24);
const T=await(await fetch('/timeline.json')).json();await document.fonts.load('80px Cap');await document.fonts.load('80px Rd');
let toy=null;const useToy=ep=>{LOOK.soft=ep.look==='toy';LOOK.clean=!!ep.clean;if(!ep.clean)LOOK.hits=null;LOOK.lite=ep===T.scp173||ep===T._b;if(LOOK.soft&&!toy)toy=film(R,W*K,H*K);if(!LOOK.soft){R.autoClear=true;R.toneMapping=THREE.ACESFilmicToneMapping}};
let cur=null,curId=null;
// in the clean look the picture jumps with the big sounds
const HIT={slam:.9,boom:.55,thunder:.4,stamp:.35,thud:.35,snap:.4,achoo:.7,cstep:.16,lock:.25,mopfall:.4,hatfall:.25};
window.SHOTS=SHOTS;window.T=T;window.SHOT=()=>cur;
function shot(id){if(curId!==id){CAST.length=0;cur=SHOTS[id]();if(LOOK.clean)LOOK.hits=(cur.cues||[]).filter(c=>HIT[c[1]]).map(([a,n,v=1])=>[a,HIT[n]*v,n==='thunder'?.8:.45]);if(cur.flow!==0&&LOOK.soft){let d=3;for(const e in T)for(const s of T[e].shots)if(s.id===id)d=s.dur;flow(cur,d,CAST.slice())}curId=id}return cur}
window.cues=ep=>(useToy(T[ep]),0)||T[ep].shots.map(s=>{const r=s.id==='road'?{cues:[[0,'whoosh',.5],[1.45,'boom',.8],[1.45,'chime',.8]]}:shot(s.id);return{id:s.id,start:s.start,dur:s.dur,cues:(r.cues||[])}});
function captions(ep,t){const ch=ep.chunks.find(c=>t>=c.t0&&t<c.t1);if(!ch)return;
 const k=back(ramp(t,ch.t0,ch.t0+.13)),size=94;g.save();g.translate(W/2,1330);g.scale(.8+.2*k,.8+.2*k);g.font=`${size}px Cap`;g.textBaseline='middle';g.lineJoin='round';
 const lines=[[]];let w=0;const sp=24;for(const wd of ch.words){const m=g.measureText(wd.w.toUpperCase()).width;if(w+m>900&&lines.at(-1).length){lines.push([]);w=0}lines.at(-1).push([wd,m]);w+=m+sp}
 lines.forEach((L,i)=>{const tw=L.reduce((a,b)=>a+b[1],0)+sp*(L.length-1);let x=-tw/2;const y=(i-(lines.length-1)/2)*size*1.08;for(const[wd,m]of L){const on=t>=wd.a-.03&&t<wd.b+.02;const s=wd.w.toUpperCase();g.lineWidth=22;g.strokeStyle='#0d0a18';g.strokeText(s,x,y+4);g.fillStyle=on?ep.accent:ch.c||'#fff';g.fillText(s,x,y);x+=m+sp}});g.restore()}
// one word at a time, lower case, coloured by who is speaking
function word(ep,t){const c=ep.chunks.find(c=>t>=c.t0&&t<c.t1);if(!c)return;const s=c.words[0].w.toLowerCase(),k=ramp(t,c.t0,c.t0+.1),z=.72+.28*back(k);g.save();g.translate(W/2,1500);g.scale(z,z);g.font='92px Rd';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;g.shadowOffsetY=6;g.lineWidth=20;g.strokeStyle='#0c0a10';g.strokeText(s,0,0);g.shadowColor='transparent';g.fillStyle=c.c||'#fff';g.fillText(s,0,0);g.restore()}
function toyFrame(ep,s,lt,t,quality){const o=shot(s.id);toy(o,lt,s.dur,{N:+(q.get('n')||5),...(typeof o.film==='function'?o.film(lt):o.film),...(LOOK.clean?{mute:0,grain:0,ink:0,far:0}:{})});g.drawImage(R.domElement,0,0,W,H);
 x1.globalCompositeOperation='copy';x1.drawImage(R.domElement,0,0,b1.width,b1.height);x1.globalCompositeOperation='multiply';x1.drawImage(b1,0,0);x1.drawImage(b1,0,0);x1.drawImage(b1,0,0);x2.globalCompositeOperation='copy';x2.imageSmoothingQuality='high';x2.drawImage(b1,0,0,b2.width,b2.height);
 g.imageSmoothingQuality='high';g.globalCompositeOperation='screen';g.globalAlpha=(o.bloom??1)*.13;g.drawImage(b1,0,0,W,H);g.globalAlpha=(o.bloom??1)*.2;g.drawImage(b2,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const v=g.createRadialGradient(W/2,H*.48,H*.42,W/2,H*.48,H*.74);v.addColorStop(0,'rgba(10,6,20,0)');v.addColorStop(1,`rgba(10,6,20,${o.vig??.3})`);g.fillStyle=v;g.fillRect(0,0,W,H);if(o.post)o.post(g,lt,s.dur,W,H);word(ep,t);const f=ep.cut?(t>ep.dur-ep.cut?1:0):ep.card?ramp(t,ep.dur-.3,ep.dur-.05):ramp(t,ep.dur-1,ep.dur-.15);if(f>0){g.fillStyle=`rgba(0,0,0,${f})`;g.fillRect(0,0,W,H)}
 return c2.toDataURL('image/jpeg',quality)}
function chip(ep,t){const a=ramp(t,.15,.5)*(1-ramp(t,3.6,4));if(a<=0)return;g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';g.font='40px Cap';const s=`VARANTH  ·  CHAPTER ${ep.chapter}`,w=g.measureText(s).width+64;g.fillStyle='rgba(13,10,24,.78)';g.beginPath();g.roundRect(W/2-w/2,214-(1-a)*20,w,72,14);g.fill();g.fillStyle=ep.accent;g.fillText(s,W/2,252-(1-a)*20);g.restore()}
// the road: the end card that links every episode to the next
const XY=[[300,1500],[740,1180],[360,850],[700,500]],DEF=['THE TOWN OF TENTS','THE TOWN OF MONSTERS','THE EMPTY TOWN','?'];
function road(ep,t,d){const NODES=XY.map((p,i)=>[(ep.nodes||DEF)[i],...p]);const k=out(t/.35);g.save();g.fillStyle='#17122a';g.fillRect(0,0,W,H);const gr=g.createRadialGradient(W/2,900,100,W/2,900,1100);gr.addColorStop(0,'rgba(120,80,160,.42)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.lineCap='round';g.lineJoin='round';for(let i=0;i<46;i++){const x=(i*397)%W,y=380+(i*271)%1300;if(NODES.some(n=>Math.hypot(n[1]-x,n[2]-y)<150))continue;g.strokeStyle='rgba(170,150,210,.2)';g.lineWidth=5;g.beginPath();g.moveTo(x-22,y+16);g.lineTo(x,y-18);g.lineTo(x+22,y+16);g.stroke()}
 const seg=(i,p)=>{const[,x0,y0]=NODES[i],[,x1,y1]=NODES[i+1];g.beginPath();for(let j=0;j<=40*p;j++){const u=j/40;const bx=(1-u)*(1-u)*x0+2*u*(1-u)*(x0+(x1-x0)*.1)+u*u*x1,by=(1-u)*(1-u)*y0+2*u*(1-u)*y1+u*u*y1;g.lineTo(bx,by);var e=[bx,by]}g.stroke();return e};
 const n=ep.index,p=ease(ramp(t,.45,1.5));g.lineWidth=16;g.strokeStyle='rgba(255,255,255,.12)';g.setLineDash([2,34]);for(let i=0;i<3;i++)seg(i,1);g.setLineDash([]);g.strokeStyle=ep.accent;for(let i=0;i<n;i++)seg(i,1);let e=p>0?seg(n,p):[NODES[n][1],NODES[n][2]];
 NODES.forEach(([s,x,y],i)=>{const on=i<=n||(i===n+1&&p>=1),pop=i===n+1?back(ramp(t,1.45,1.75)):1;g.save();g.translate(x,y);g.scale(on?pop||.01:1,on?pop||.01:1);g.fillStyle=on?ep.accent:'#3a3154';g.beginPath();g.arc(0,0,i===n+1?44:30,0,7);g.fill();g.fillStyle='#17122a';g.beginPath();g.arc(0,0,i===n+1?26:15,0,7);g.fill();if(on||i<=n+1){g.globalAlpha=on?1:.0;g.font=s==='?'?'120px Cap':'52px Cap';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';const wd=g.measureText(s).width/2+30;g.fillText(s,clamp(x,wd,W-wd)-x,s==='?'?-120:88)}g.restore()});
 g.fillStyle='#fff';g.beginPath();g.arc(e[0],e[1],20,0,7);g.fill();
 g.textAlign='center';g.globalAlpha=k;g.fillStyle=ep.accent;g.font='44px Cap';g.fillText('NEXT CHAPTER',W/2,250);g.restore()}
window.frame=(id,t,quality=.93)=>{const ep=T[id];let s=ep.shots.find(s=>t<s.start+s.dur)||ep.shots.at(-1);const lt=t-s.start;g.setTransform(K,0,0,K,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';useToy(ep);if(ep.look==='toy')return toyFrame(ep,s,lt,t,quality);
 if(s.id==='road')road(ep,lt,s.dur);else{const o=shot(s.id);o.up(lt,s.dur);const S=o.S;S.up(lt);S.applyShake(lt);R.render(S.scene,S.cam);
  g.drawImage(R.domElement,0,0,W,H);
  x1.globalCompositeOperation='copy';x1.drawImage(R.domElement,0,0,b1.width,b1.height);x1.globalCompositeOperation='multiply';x1.drawImage(b1,0,0);x1.drawImage(b1,0,0);x2.globalCompositeOperation='copy';x2.imageSmoothingQuality='high';x2.drawImage(b1,0,0,b2.width,b2.height);
  g.imageSmoothingQuality='high';g.globalCompositeOperation='screen';g.globalAlpha=.28;g.drawImage(b1,0,0,W,H);g.globalAlpha=.42;g.drawImage(b2,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  if(o.tint){g.globalCompositeOperation=o.tint[1];g.fillStyle=o.tint[0];g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  const v=g.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.47,H*.66);v.addColorStop(0,'rgba(8,4,20,0)');v.addColorStop(1,'rgba(8,4,20,.6)');g.fillStyle=v;g.fillRect(0,0,W,H);
  if(o.post)o.post(g,lt,s.dur,W,H);captions(ep,t);chip(ep,t)}
 return c2.toDataURL('image/jpeg',quality)};
window.ready=true;
