// Turns posed scenes into flowing movement. The whole shot is performed once in advance; every joint then follows its target
// like a weighted spring (hips lead, chest, head and hands trail and settle), so nothing snaps, and every body has its own weight.
import * as THREE from 'three';import {LOOK,hash,clamp} from './engine.js';
const RATE=60,Q=new THREE.Quaternion(),v3=new THREE.Vector3();
//          speed Hz, damping: low damping = more follow-through
const TUNE={T:[4.2,.8],C:[3.4,.72],H:[3.0,.66],aL:[2.7,.6],aR:[2.55,.6],eL:[2.3,.52],eR:[2.2,.52]};
const SHUT={closed:1,happy:1,squeeze:1};
export function flow(o,d,cast){cast=cast.filter(P=>P.J&&P.J.T);if(!cast.length)return o;const n=Math.ceil((d+.12)*RATE)+2,rec=cast.map(P=>({P,q:Object.fromEntries(Object.keys(TUNE).map(k=>[k,new Float32Array(n*4)])),f:[],p:new Float32Array(n*3),seed:hash(P.g.id+3)})),cut=new Uint8Array(n);
 LOOK.hold=1;let pc=null;const keep=LOOK.ft;for(let i=0;i<n;i++){const t=i/RATE;LOOK.ft=t;o.up(t,d);const S=o.S,c=S.cam;v3.set(0,0,-1).applyQuaternion(c.quaternion);const now=[c.position.x,c.position.y,c.position.z,v3.x*4,v3.y*4,v3.z*4,S.o===pc?.S];if(pc&&(pc.o!==S||Math.hypot(...now.slice(0,6).map((a,k)=>a-pc.a[k]))>.75))cut[i]=1;pc={o:S,a:now};
  for(const r of rec){const P=r.P;if(P.o.grim&&P.g.visible&&!LOOK.noarm)P.clear();for(const k in r.q)P.J[k].quaternion.toArray(r.q[k],i*4);P.g.position.toArray(r.p,i*3);r.f.push(P.g.visible?P.f:null)}}
 LOOK.hold=0;LOOK.ft=keep;const dt=1/RATE;
 for(const r of rec){const w=r.P.o.weight||1;r.cut=cut.slice();for(let i=1;i<n;i++){if(Math.hypot(r.p[i*3]-r.p[i*3-3],r.p[i*3+1]-r.p[i*3-2],r.p[i*3+2]-r.p[i*3-1])>.3||!r.f[i]!==!r.f[i-1])r.cut[i]=1}
  for(const k in r.q){const x=r.q[k];for(let i=1;i<n;i++){let s=0;for(let j=0;j<4;j++)s+=x[i*4+j]*x[i*4-4+j];if(s<0)for(let j=0;j<4;j++)x[i*4+j]*=-1}
   const f=TUNE[k][0]/w,z=TUNE[k][1],k1=z/(Math.PI*f),k2=Math.max(1/(2*Math.PI*f)**2,dt*dt/2+dt*k1/2),k3=k1/2,y=new Float32Array(n*4),vel=[0,0,0,0],look=Math.round(k1*.55*RATE);
   const at=(i,j)=>{let e=i;for(let u=0;u<look&&e+1<n&&!r.cut[e+1];u++)e++;return x[e*4+j]}; // move a touch early, like a person who means to
   for(let i=0;i<n;i++)for(let j=0;j<4;j++){if(!i||r.cut[i]){y[i*4+j]=at(i,j);vel[j]=0;continue}const a=at(i,j),b=r.cut[i-1]&&i>1?a:at(i-1,j);y[i*4+j]=y[i*4-4+j]+dt*vel[j];vel[j]+=dt*(a+k3*(a-b)/dt-y[i*4+j]-k1*vel[j])/k2}r.q[k]=y}
  // eyelids and glances
  const lid=new Float32Array(n),lx=new Float32Array(n),ly=new Float32Array(n);let open='open',a=0,b=0;r.eye=[];for(let i=0;i<n;i++){const f=r.f[i]||{},c=SHUT[f.eyes]?1:0;let s=0,m=0;for(let u=-4;u<=4;u++){const e=i+u;if(e<0||e>=n||(u<0?r.cut.slice(e+1,i+1):r.cut.slice(i+1,e+1)).some(x=>x))continue;s+=SHUT[r.f[e]?.eyes]?1:0;m++}lid[i]=m?s/m:c;if(!c)open=f.eyes||'open';r.eye.push(open);const[tx,ty]=f.look||[0,0],g=!i||r.cut[i]?1:.3;a+=(tx-a)*g;b+=(ty-b)*g;lx[i]=a;ly[i]=b}
  // an eye that starts shut borrows the next open look
  for(let i=n-2;i>=0;i--)if(SHUT[r.f[i]?.eyes]&&r.eye[i]==='open'&&!r.cut[i+1])r.eye[i]=r.eye[i+1];Object.assign(r,{lid,lx,ly})}
 const up=o.up;o.up=(t,dd)=>{LOOK.hold=1;up(t,dd);LOOK.hold=0;const g=clamp(t*RATE,0,n-1.001),i=Math.floor(g),u=g-i;
  for(const r of rec){const P=r.P;if(!P.g.visible)continue;const e=r.cut[i+1]?0:u;for(const k in r.q){Q.fromArray(r.q[k],(i+(e>.5?1:0))*4);const x=r.q[k],J=P.J[k].quaternion;J.set(...[0,1,2,3].map(j=>x[i*4+j]*(1-e)+x[i*4+4+j]*e)).normalize()}
   const f=P.f||{},l=r.lid[i],s=Math.floor(t*(1.1+r.seed*.7)+r.seed*9),sac=P.o.still?0:.16,q=v=>Math.round(v*20)/20,look=[q(r.lx[i]+sac*(hash(s+r.seed)-.5)),q(r.ly[i]+sac*.6*(hash(s*1.7+r.seed)-.5))];P.draw(l>.01&&l<.8?{...f,eyes:r.eye[i],look,lid:Math.round(Math.min(1,l*1.35)*6)/6}:{...f,look})}
  if(o.late)o.late(t,dd);
  // last word: no arm goes through a body
  for(const r of rec)if(r.P.o.grim&&r.P.g.visible){if(LOOK.armlog)r.P.arm0=r.P.clear(0);if(!LOOK.noarm)r.P.clear();if(LOOK.armlog)r.P.arm1=r.P.clear(0)}};return o}
