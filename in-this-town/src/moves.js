// Real human movement for our own bodies. Clips come from src/tools/bake_moves.py (100STYLE by Ian Mason, CC BY 4.0; CMU mocap).
import * as THREE from 'three';
const J=await(await fetch('/models/moves.json')).json(),B=new Int16Array(await(await fetch('/models/moves.bin')).arrayBuffer()),W=J.w,K=4/32767;
export const CLIPS=J.c;
const QS=[4,8,12,16,21,27,32],cum={};
for(const k in CLIPS){const{o,n}=CLIPS[k],c=cum[k]=new Float32Array(n+1);for(let i=0;i<n;i++)c[i+1]=c[i]+Math.max(.0004,B[o+i*W]*K)}
const F=()=>new Float32Array(W);
// one pose of a clip at time t (seconds), looping
export function sample(name,t,out=F()){const{o,n}=CLIPS[name];let f=t*J.fps%n;if(f<0)f+=n;const i=Math.floor(f),u=f-i,a=o+i*W,b=o+(i+1)%n*W;for(let k=0;k<W;k++)out[k]=(B[a+k]*(1-u)+B[b+k]*u)*K;for(const q of QS){let d=0;for(let k=0;k<4;k++)d+=B[a+q+k]*B[b+q+k];if(d<0)for(let k=0;k<4;k++)out[q+k]=(B[a+q+k]*(1-u)-B[b+q+k]*u)*K}return norm(out)}
const norm=p=>{for(const q of QS){const l=Math.hypot(p[q],p[q+1],p[q+2],p[q+3])||1;for(let k=0;k<4;k++)p[q+k]/=l}return p};
export function mix(a,b,w,out=F()){for(let k=0;k<W;k++)out[k]=a[k]*(1-w)+b[k]*w;for(const q of QS){let d=0;for(let k=0;k<4;k++)d+=a[q+k]*b[q+k];if(d<0)for(let k=0;k<4;k++)out[q+k]=a[q+k]*(1-w)-b[q+k]*w}return norm(out)}
// clip time at which a walker has covered `dist` leg-lengths: feet stay where they were put down
export function atDist(name,dist){const c=cum[name],n=c.length-1,L=c[n];let k=Math.floor(dist/L),d=dist-k*L,a=0,b=n;while(b-a>1){const m=(a+b)>>1;c[m]<=d?a=m:b=m}return(k*n+a+(d-c[a])/(c[b]-c[a]))/J.fps}
const q4=(q,p,i)=>q.set(p[i],p[i+1],p[i+2],p[i+3]),v=new THREE.Vector3(),w=new THREE.Vector3(),q0=new THREE.Quaternion();
/* put a pose on a rig. rig = {pel,ch,hd,arm:[x-,x+],elb,leg,kne,ank, L (leg length), hipX, sole (ankle to ground), toe, heel, hipY}
   legs live in the heading frame, so bending the body never drags the feet; the lowest foot always rests on the ground */
export function wear(R,p,{arms=1,sway=1}={}){q4(R.pel.quaternion,p,4);q4(R.ch.quaternion,p,8);q4(R.hd.quaternion,p,12);if(sway!==1)for(const j of[R.pel,R.ch,R.hd])j.quaternion.slerp(q0.identity(),1-sway);let low=1e9;
 for(let s=0;s<2;s++){const o=16+s*11;if(arms){q4(R.arm[s].quaternion,p,o);R.elb[s].rotation.set(-p[o+4],0,0)}q4(R.leg[s].quaternion,p,o+5);R.kne[s].rotation.set(p[o+9],0,0);
  // foot: flat when standing, rolling when walking
  v.set((s?1:-1)*R.hipX,0,0).applyQuaternion(R.pel.quaternion);R.leg[s].position.copy(v);const f=p[o+10];w.set(0,-1,0).applyQuaternion(R.leg[s].quaternion).multiplyScalar(R.th);v.add(w);const sh=q0.copy(R.leg[s].quaternion).multiply(R.kne[s].quaternion);w.set(0,-1,0).applyQuaternion(sh).multiplyScalar(R.sh);v.add(w);
  const e=new THREE.Euler().setFromQuaternion(sh,'YXZ');R.ank[s].rotation.set(f-e.x,0,-e.z);const down=Math.max(R.toe*Math.sin(f),-R.heel*Math.sin(f),0)+R.sole*Math.cos(f);low=Math.min(low,v.y-down)}
 R.hip(-low);return R}
