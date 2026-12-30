// Everything on screen is a pure function of time, so frames can be rendered in any order, in parallel.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
export const TAU=Math.PI*2, {sin,cos,abs,min,max,floor,PI,sqrt,pow}=Math;
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)}, out=t=>1-pow(1-clamp(t),3), inn=t=>pow(clamp(t),3);
export const ramp=(t,a,b)=>clamp((t-a)/(b-a));
export const back=t=>{t=clamp(t);const c=1.7;return 1+(c+1)*pow(t-1,3)+c*pow(t-1,2)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const hash=n=>{const x=sin(n*127.1)*43758.5453;return x-floor(x)};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const col=c=>new THREE.Color(c);

const grad=new THREE.DataTexture(new Uint8Array([70,135,205,255]),4,1,THREE.RedFormat);
grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const mats=new Map();
export function mat(c,o={}){const k=c+JSON.stringify(o);if(!mats.has(k)){const m=new THREE.MeshToonMaterial({color:c,gradientMap:grad,...(o.e?{emissive:o.e,emissiveIntensity:o.i??1}:{})});if(o.flat)m.flatShading=true;if(o.op){m.transparent=true;m.opacity=o.op}if(o.ds)m.side=THREE.DoubleSide;mats.set(k,m)}return mats.get(k)}
export const glowMat=(c,op=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const geos=new Map();
export function rb(w,h,d,r=.05){const k=[w,h,d,r].join();if(!geos.has(k))geos.set(k,new RoundedBoxGeometry(w,h,d,2,min(r,w/2.1,h/2.1,d/2.1)));return geos.get(k)}
export const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
export const box=(w,h,d,c,x,y,z,r,o)=>mesh(rb(w,h,d,r),typeof c==='object'?c:mat(c,o),x,y,z);
export const grp=(x=0,y=0,z=0,...k)=>{const g=new THREE.Group();g.position.set(x,y,z);k.length&&g.add(...k);return g};

const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const soft=tex(128,128,(g)=>{const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'rgba(255,255,255,1)');a.addColorStop(.25,'rgba(255,255,255,.55)');a.addColorStop(.6,'rgba(255,255,255,.12)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,128,128)});
const puffT=tex(128,128,(g)=>{const r=rng(4);for(let i=0;i<26;i++){const x=64+(r()-.5)*60,y=64+(r()-.5)*60,s=16+r()*20,a=g.createRadialGradient(x,y,0,x,y,s);a.addColorStop(0,'rgba(255,255,255,.35)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,128,128)}});
const circT=tex(512,512,(g)=>{g.translate(256,256);g.strokeStyle='#fff';g.lineWidth=7;const ring=r=>{g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()};ring(245);g.lineWidth=3;ring(228);ring(168);g.lineWidth=5;ring(86);
 g.lineWidth=4;for(let k=0;k<2;k++){g.beginPath();for(let i=0;i<5;i++){const a=i*TAU*2/4+k*TAU/8;g.lineTo(cos(a+(i>>1)*TAU/4)*168,sin(a+(i>>1)*TAU/4)*168)}g.closePath();g.stroke()}
 for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<3;i++)g.lineTo(cos(i*TAU/3+k*TAU/9)*168,sin(i*TAU/3+k*TAU/9)*168);g.closePath();g.stroke()}
 const r=rng(9);for(let i=0;i<28;i++){g.save();g.rotate(i*TAU/28);g.translate(0,-198);g.lineWidth=4;g.beginPath();for(let j=0;j<4;j++)g.lineTo((r()-.5)*24,(r()-.5)*34);g.stroke();g.restore()}});
export const canvasTex=tex;

export function glow(c,s=1,op=1){const m=new THREE.SpriteMaterial({map:soft,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});const o=new THREE.Sprite(m);o.scale.setScalar(s);return o}
export function circle(c,r=1,op=1){const o=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:circT,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));return o}

// ---------------------------------------------------------------- stage
export class Stage{
 constructor(o={}){
  o={top:'#0a1030',mid:'#27345f',bot:'#6a5a78',fog:'#27345f',near:18,far:75,hemi:['#8fa6e8','#2a2030',1.1],sun:['#ffd9a8',2.4,[-8,14,9]],span:16,...o};this.o=o;
  const s=this.scene=new THREE.Scene();s.fog=new THREE.Fog(o.fog,o.near,o.far);
  const g=new THREE.SphereGeometry(180,24,24),p=g.attributes.position,c=[],A=col(o.top),B=col(o.mid),C=col(o.bot);
  for(let i=0;i<p.count;i++){const y=p.getY(i)/180,q=y>.0?B.clone().lerp(A,clamp(y*1.7)):B.clone();if(y<.28)q.lerp(C,clamp(1-abs(y-.02)*3.8));c.push(q.r,q.g,q.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));this.sky=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));s.add(this.sky);
  this.hemi=new THREE.HemisphereLight(...o.hemi);s.add(this.hemi);
  const d=this.sun=new THREE.DirectionalLight(o.sun[0],o.sun[1]);d.position.set(...o.sun[2]);d.castShadow=true;d.shadow.mapSize.set(1536,1536);const k=o.span;Object.assign(d.shadow.camera,{left:-k,right:k,top:k,bottom:-k,near:.5,far:90});d.shadow.bias=-.0008;d.shadow.normalBias=.04;s.add(d,d.target);
  this.cam=new THREE.PerspectiveCamera(42,9/16,.1,400);this.fx=[];this.shakes=[];
  if(o.stars)this.stars(o.stars);
 }
 add(...x){this.scene.add(...x);return x[0]}
 focus(x,y,z){const b=this.o.sun[2];this.sun.position.set(x+b[0],y+b[1],z+b[2]);this.sun.target.position.set(x,y,z)}
 look(px,py,pz,tx,ty,tz,f=42,roll=0){const c=this.cam;c.position.set(px,py,pz);c.fov=f;c.up.set(sin(roll),cos(roll),0);c.lookAt(tx,ty,tz);c.updateProjectionMatrix();this.sky.position.copy(c.position)}
 shake(t,a,dur=.6){this.shakes.push([t,a,dur])}
 applyShake(t){let a=0;for(const[s,m,d]of this.shakes)if(t>=s&&t<s+d)a+=m*pow(1-(t-s)/d,2);const h=.0022*sin(t*1.9);const c=this.cam;c.rotateX(a*.03*sin(t*71)+h);c.rotateY(a*.03*sin(t*83+1)+.0025*sin(t*1.3));c.rotateZ(a*.02*sin(t*59+2))}
 stars(n){const r=rng(2),p=[];for(let i=0;i<n;i++){const a=r()*TAU,e=.12+r()*1.3;p.push(cos(a)*cos(e)*170,sin(e)*170,sin(a)*cos(e)*170)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));this.sky.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#dfe6ff',size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:.8})))}
 moon(x,y,z,c='#fff1d0',s=16){const g=glow(c,s*3.2,.5);g.position.set(x*1.1,y*1.1,z*1.1);const m=new THREE.Mesh(new THREE.CircleGeometry(s/2,40),new THREE.MeshBasicMaterial({color:c,fog:false}));m.position.set(x,y,z);m.lookAt(0,0,0);this.sky.add(g,m)}
 ground(c1,c2,{size=120,amp=.5,seed=1,flat=6,seg=70,f=null}={}){const g=new THREE.PlaneGeometry(size,size,seg,seg);g.rotateX(-PI/2);const p=g.attributes.position,r=rng(seed),A=col(c1),B=col(c2),c=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=ramp(abs(x),flat,flat+8);let y=(sin(x*.31+seed)*cos(z*.27)+sin(x*.13-z*.19))*amp*d+(r()-.5)*.09;if(f)y=f(x,z,y);p.setY(i,y);const q=A.clone().lerp(B,clamp(.5+.5*sin(x*.5+seed)*cos(z*.43)+(r()-.5)*.6));c.push(q.r,q.g,q.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const n=g.toNonIndexed();n.computeVertexNormals();const m=new THREE.Mesh(n,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad}));m.receiveShadow=true;return this.add(m)}
 inst(g,m,list,shadow=true){const o=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D();list.forEach((l,i)=>{const[x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0,rz=0]=l;d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.rotation.set(rx,ry,rz);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;return this.add(o)}
 trees(list,c='#1f4a45',c2='#2b5c4e',tr='#4a3040'){const r=rng(7),T=[],A=[],B=[];for(const[x,z,s=1]of list){const k=s*(.8+r()*.5),a=r()*TAU;T.push([x,k*.9,z,k,k,k,a]);A.push([x,k*2.4,z,k,k,k,a],[x,k*3.5,z,k*.78,k*.9,k*.78,a+.5]);B.push([x,k*4.5,z,k*.55,k*.85,k*.55,a+1])}
  const cone=new THREE.ConeGeometry(1.25,1.9,7);this.inst(new THREE.CylinderGeometry(.16,.26,1.9,6),mat(tr,{flat:1}),T);this.inst(cone,mat(c,{flat:1}),A);this.inst(cone,mat(c2,{flat:1}),B)}
 rocks(list,c='#5d5a78'){const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.3*hash(floor(p.getX(i)*9)+floor(p.getY(i)*9)*3+floor(p.getZ(i)*9)*7);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return this.inst(g,mat(c,{flat:1}),list)}
 // ambient drifting motes
 motes(n,c,{area=[16,8,16],at=[0,4,0],size=.12,vel=[.3,.25,0],op=.8}={}){const r=rng(n),b=[...Array(n)].map(()=>[r(),r(),r(),r()]);const g=new THREE.BufferGeometry(),a=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:soft,color:c,size,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;this.add(m);
  this.fx.push(t=>{b.forEach((q,i)=>{for(let k=0;k<3;k++){let v=q[k]+vel[k]*(.5+q[3])*t/area[k]+.03*sin(t*(1+q[3])+i+k);v-=floor(v);a[i*3+k]=at[k]+(v-.5)*area[k]}});g.attributes.position.needsUpdate=true})}
 // one-shot effects; each fires at t0
 burst(t0,pos,{n=26,c='#8a86a8',s=.22,v=7,up=6,grav=16,life=1.4,seed=1,e=null,floor:fl=0}={}){const r=rng(seed+n),q=[...Array(n)].map(()=>{const a=r()*TAU,k=.3+r()*.7;return[cos(a)*v*k,up*(.35+r()*.8),sin(a)*v*k,.4+r(),r()*9,r()*9]});const m=new THREE.InstancedMesh(rb(1,1,1,.12),e?new THREE.MeshBasicMaterial({color:e,fog:false}):mat(c,{flat:1}),n);m.castShadow=!e;m.frustumCulled=false;this.add(m);const d=new THREE.Object3D();
  this.fx.push(t=>{t-=t0;m.visible=t>=0&&t<life;if(!m.visible)return;q.forEach((k,i)=>{const y=pos.y+k[1]*t-grav*t*t/2,f=y<fl+.05;d.position.set(pos.x+k[0]*t,max(fl+.05,y),pos.z+k[2]*t);d.rotation.set(k[4]+t*6*!f,k[5]+t*5*!f,0);d.scale.setScalar(s*k[3]*(1-inn(t/life)));d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true})}
 puff(t0,pos,{n=10,c='#b9a9b8',s=2.2,v=2.4,life=1.8,op=.6,seed=3,up=1}={}){const r=rng(seed*31+n),q=[...Array(n)].map(()=>{const a=r()*TAU;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:c,transparent:true,depthWrite:false,rotation:r()*TAU}));this.add(m);return[m,cos(a)*(.3+r()),sin(a)*(.3+r()),.5+r()*.8,r()]});
  this.fx.push(t=>{t-=t0;const k=t/life;for(const[m,x,z,z2,u]of q){m.visible=t>=0&&k<1;if(!m.visible)continue;const e=out(k)*v;m.position.set(pos.x+x*e,pos.y+.3+u*up*e*.6,pos.z+z*e);m.scale.setScalar(s*z2*(.35+out(k)));m.material.opacity=op*(1-k)*min(1,k*12)}})}
 flash(t0,pos,c='#fff',s=6,life=.35){const g=this.add(glow(c,s)),w=this.add(glow('#ffffff',s*.5));g.position.copy(pos);w.position.copy(pos);this.fx.push(t=>{const k=(t-t0)/life;g.visible=w.visible=k>=0&&k<1;if(g.visible){g.scale.setScalar(s*(.5+out(k)));w.scale.setScalar(s*.5*(1-k)+.01);g.material.opacity=1-k;w.material.opacity=1-k}})}
 ring(t0,pos,c='#fff',r=6,life=.7){const m=this.add(new THREE.Mesh(new THREE.RingGeometry(.86,1,56),glowMat(c)));m.rotation.x=-PI/2;m.position.copy(pos);m.position.y+=.12;this.fx.push(t=>{const k=(t-t0)/life;m.visible=k>=0&&k<1;if(m.visible){m.scale.setScalar(.2+r*out(k));m.material.opacity=1-k}})}
 impact(t0,p,c,{s=5,debris='#6d6888',shake=.8,n=22}={}){this.flash(t0,p,c,s);this.ring(t0,V(p.x,.05,p.z),c,s*.8);this.burst(t0,p,{c:debris,n,v:s,up:s*1.1,s:s*.045,seed:floor(t0*10)});this.puff(t0,p,{s:s*.45,v:s*.35,seed:floor(t0*7)+1});this.shake(t0,shake)}
 beam(c,w=.12){const a=this.add(new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,10,1,true),glowMat(c,.55))),b=this.add(new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,8,1,true),glowMat('#ffffff'))),g=this.add(glow(c,1)),up=V(0,1,0);
  return(p,q,k=1)=>{a.visible=b.visible=g.visible=k>.01;if(!a.visible)return;const d=q.clone().sub(p),l=d.length();for(const[m,s]of[[a,w*2.2],[b,w*.8]]){m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(up,d.clone().normalize());m.scale.set(s*k,l,s*k)}g.position.copy(q);g.scale.setScalar(w*16*k)}}
 bolt(c,w=.07,n=9){const mk=(cc,op)=>{const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),glowMat(cc,op),n*2);m.frustumCulled=false;return this.add(m)},A=mk(c,.7),B=mk('#ffffff',1),d=new THREE.Object3D(),up=V(0,1,0),g=this.add(glow(c,1));
  return(t,p,q,k=1)=>{A.visible=B.visible=g.visible=k>.01;if(!A.visible)return;const s=floor(t*20),L=p.distanceTo(q),P=[p];for(let i=1;i<n;i++)P.push(p.clone().lerp(q,i/n).add(V(hash(s+i*3.1)-.5,hash(s+i*5.7)-.5,hash(s+i*7.3)-.5).multiplyScalar(L*.13)));P.push(q);
   for(let i=0;i<n*2;i++){let a,b;if(i<n){a=P[i];b=P[i+1]}else{a=P[1+(i*3)%(n-1)];b=a.clone().add(V(hash(s+i)-.5,hash(s+i*2)-.5,hash(s+i*4)-.5).multiplyScalar(L*.22))}const e=b.clone().sub(a),l=e.length();d.position.copy(a).addScaledVector(e,.5);d.quaternion.setFromUnitVectors(up,e.normalize());const f=(i<n?1:.45)*k;d.scale.set(w*2.6*f,l,w*2.6*f);d.updateMatrix();A.setMatrixAt(i,d.matrix);d.scale.set(w*f,l,w*f);d.updateMatrix();B.setMatrixAt(i,d.matrix)}A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true;g.position.copy(q);g.scale.setScalar(w*34*k)}}
 up(t){this.fx.forEach(f=>f(t))}
}

// ---------------------------------------------------------------- people
export function human(o={}){
 o={skin:'#e8b796',coat:'#2b2d3d',trim:'#c9ccd8',hair:'#17141f',pants:'#20202c',boot:'#15131c',eye:'#1a1522',h:1,...o};
 const g=grp(),P={g,o},sk=mat(o.skin),ct=mat(o.coat),tr=mat(o.trim,o.trimGlow?{e:o.trim,i:.7}:{}),hr=mat(o.hair,{flat:1});
 const leg=x=>{const l=grp(x,.66,0,box(.25,.5,.29,o.pants,0,-.22,0,.05),box(.28,.24,.36,o.boot,0,-.54,.03,.06));g.add(l);return l};P.lL=leg(-.16);P.lR=leg(.16);
 const T=P.T=grp(0,.64,0);g.add(T);const b=o.bulk||1;
 T.add(box(.64*b,.68,.38*b,ct,0,.33,0,.1));
 if(!o.noSkirt){T.add(box(.68*b,.3,.43*b,ct,0,-.06,0,.07))}
 T.add(box(.67*b,.09,.42*b,o.belt||'#5c4030',0,.08,0,.03),box(.12,.12,.05,tr,0,.08,.21*b,.02));
 T.add(box(.05,.5,.03,tr,-.1,.4,.19*b,.01),box(.05,.5,.03,tr,.1,.4,.19*b,.01),box(.5,.12,.44,tr,0,.67,0,.05));
 const arm=s=>{const a=grp(s*.42*b,.56,0,box(.22,.5,.26,ct,s*.02,-.2,0,.07),box(.235,.08,.275,tr,s*.02,-.4,0,.03),box(.18,.18,.2,o.glove?mat(o.glove):sk,s*.02,-.53,0,.06));if(o.pauldron)a.add(box(.34,.2,.38,o.pauldron,s*.04,.06,0,.08),box(.36,.05,.4,tr,s*.04,-.03,0,.02));T.add(a);const h=grp(s*.02,-.55,0);a.add(h);return[a,h]};
 [P.aL,P.hL]=arm(-1);[P.aR,P.hR]=arm(1);
 const H=P.H=grp(0,.74,0);T.add(H);H.add(box(.58,.54,.52,sk,0,.27,0,.13));
 const eye=s=>{const e=grp(s*.135,.27,.262,box(.1,.15,.02,'#f7f2ea',0,0,0,.02),box(.07,.115,.02,mat(o.eye,o.eyeGlow?{e:o.eye,i:1.2}:{}),s*-.008,-.008,.009,.02));H.add(e);return e};P.eL=eye(-1);P.eR=eye(1);
 const br=s=>{const e=box(.15,.035,.03,mat(o.brow||o.hair),s*.135,.385,.27,.01);e.rotation.z=s*(o.brow_a??.16);H.add(e);return e};P.bL=br(-1);P.bR=br(1);
 P.m=box(.12,.025,.02,'#7a3b3b',0,.11,.262,.01);H.add(P.m);
 if(o.helmet){H.add(box(.66,.34,.6,o.helmet,0,.46,-.01,.12),box(.68,.07,.64,tr,0,.36,0,.03),box(.1,.3,.05,o.helmet,0,.28,.29,.02),box(.08,.38,.56,o.helmet,-.31,.2,-.03,.03),box(.08,.38,.56,o.helmet,.31,.2,-.03,.03),box(.62,.44,.1,o.helmet,0,.2,-.26,.04));if(o.plume)H.add(box(.1,.24,.6,o.plume,0,.72,-.06,.05))}
 else{H.add(box(.64,.2,.58,hr,0,.52,-.02,.08),box(.62,.46,.16,hr,0,.32,-.24,.07));
  const sp=(x,y,z,w,h,rz,rx=0,m=hr)=>{const q=mesh(new THREE.ConeGeometry(w,h,4),m,x,y,z);q.rotation.set(rx,.6,rz);H.add(q)};
  if(o.style==='spiky'){const s2=mat(o.streak||o.hair,{flat:1});sp(-.2,.66,.08,.15,.34,.5);sp(.02,.7,.02,.17,.4,.1);sp(.22,.65,.04,.15,.34,-.55);sp(-.1,.64,-.2,.17,.36,.3,-.6);sp(.16,.62,-.22,.17,.36,-.3,-.7);sp(-.2,.43,.27,.09,.26,2.9,.25);sp(-.05,.44,.29,.09,.28,3.2,.2);sp(.1,.44,.29,.085,.27,3.1,.2,s2);sp(.23,.43,.26,.08,.24,3.4,.25);sp(.09,.72,.1,.1,.3,-.2,.2,s2)}
  if(o.style==='long'){H.add(box(.66,.95,.16,hr,0,.05,-.26,.07),box(.1,.6,.32,hr,-.31,.16,-.06,.04),box(.1,.6,.32,hr,.31,.16,-.06,.04),box(.5,.1,.08,hr,.03,.45,.25,.03))}
  if(o.style==='short'){sp(-.2,.62,.12,.16,.26,.7,.5);sp(0,.65,.12,.17,.28,.15,.6);sp(.2,.62,.12,.16,.26,-.6,.5);sp(-.12,.6,-.18,.18,.26,.4,-.5);sp(.14,.6,-.18,.18,.26,-.3,-.5);H.add(box(.06,.24,.4,hr,-.3,.3,-.04,.02),box(.06,.24,.4,hr,.3,.3,-.04,.02))}
  if(o.beard)H.add(box(.5,.2,.12,hr,0,.05,.22,.05),box(.3,.05,.06,hr,0,.15,.27,.02))}
 if(o.stars)for(let i=0;i<o.stars;i++){const s=mesh(new THREE.OctahedronGeometry(.055),mat('#ffd35a',{e:'#ffb52a',i:1}),-.24+i*.13,.52,.21*b);T.add(s)}
 if(o.cape){P.cape=grp(0,.64,-.22*b);P.cape.add(box(.72*b,1.05,.05,o.cape,0,-.5,0,.03),box(.74*b,.06,.06,tr,0,-1,0,.02));T.add(P.cape)}
 if(o.staff){const s=P.staff=grp(0,0,.06);s.add(mesh(new THREE.CylinderGeometry(.035,.045,2.2,7),mat('#3a2a3a'),0,.25,0),mesh(new THREE.OctahedronGeometry(.17),mat(o.staff,{e:o.staff,i:1.3}),0,1.5,0),box(.34,.06,.06,tr,0,1.3,0,.02));const q=P.sg=glow(o.staff,1.1,.7);q.position.y=1.5;s.add(q);P.hR.add(s)}
 if(o.sword){const s=P.sword=grp(0,0,0);s.add(box(.1,1.25,.035,mat('#dfe6f5',{e:'#5f78b0',i:.35}),0,.78,0,.015),box(.36,.07,.09,tr,0,.14,0,.02),box(.07,.26,.07,'#4a2f28',0,0,0,.02));s.rotation.x=PI/2;P.hR.add(s)}
 if(o.shield){const s=grp(-.08,.1,.12,box(.62,.86,.07,o.shield,0,0,0,.08),box(.5,.07,.09,tr,0,.32,.01,.02),box(.5,.07,.09,tr,0,-.32,.01,.02));const dm=box(.26,.26,.1,tr,0,0,.01,.02);dm.rotation.z=PI/4;s.add(dm);P.hL.add(s)}
 if(o.spear){const s=grp(0,0,.05,mesh(new THREE.CylinderGeometry(.028,.028,2.5,6),mat('#5a4035'),0,.3,0),mesh(new THREE.ConeGeometry(.09,.36,4),mat('#dfe6f5'),0,1.7,0));P.hR.add(s)}
 g.scale.setScalar(o.h);
 P.at=(x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.y=ry;return P};
 P.rest=()=>{for(const k of['lL','lR','aL','aR','T','H'])P[k].rotation.set(0,0,0);T.position.y=.64;g.rotation.x=g.rotation.z=0;return P};
 P.idle=(t,s=0)=>{P.rest();T.position.y=.64+.012*sin(t*2.4+s);P.aL.rotation.z=-.08-.02*sin(t*2.4+s);P.aR.rotation.z=.08+.02*sin(t*2.4+s);H.rotation.y=.06*sin(t*.8+s*2);H.rotation.x=.02*sin(t*1.7+s);const bl=((t*.31+hash(s+1))%1)>.965?.1:1;P.eL.scale.y=P.eR.scale.y=bl;if(P.cape)P.cape.rotation.x=.1+.05*sin(t*2+s);if(o.staff||o.spear)P.aR.rotation.z=.16;return P};
 P.walk=(t,s=0,f=7,a=.6)=>{P.idle(t,s);const q=sin(t*f+s);P.lL.rotation.x=q*a;P.lR.rotation.x=-q*a;P.aL.rotation.x=-q*a*.8;if(!o.staff&&!o.spear)P.aR.rotation.x=q*a*.8;T.position.y=.64+.05*abs(cos(t*f+s));T.rotation.x=.06;if(P.cape)P.cape.rotation.x=.3+.1*sin(t*f);return P};
 P.cast=(k,arm='R',e=1)=>{const a=P['a'+arm];a.rotation.x=lerp(a.rotation.x,-1.5*e,k);T.rotation.y=lerp(0,arm==='R'?-.3:.3,k);H.rotation.y=lerp(H.rotation.y,arm==='R'?.28:-.28,k);P.lL.rotation.x=lerp(P.lL.rotation.x,-.25,k);P.lR.rotation.x=lerp(P.lR.rotation.x,.3,k);return P};
 P.raise=k=>{P.aL.rotation.x=lerp(0,-2.7,k);P.aR.rotation.x=lerp(0,-2.7,k);P.aL.rotation.z=-.3*k;P.aR.rotation.z=.3*k;H.rotation.x=-.25*k;return P};
 P.fly=(t,k=1)=>{P.idle(t);P.lL.rotation.x=.35*k+.1*sin(t*5);P.lR.rotation.x=.7*k+.1*sin(t*5+1);P.aL.rotation.set(.5*k,0,-.6*k);T.rotation.x=.12*k;if(P.cape)P.cape.rotation.x=.8+.12*sin(t*11);return P};
 P.angry=k=>{P.bL.rotation.z=-.16-.35*k;P.bR.rotation.z=.16+.35*k;P.bL.position.y=P.bR.position.y=.385-.03*k;return P};P.angry(.3);
 P.awe=k=>{P.bL.rotation.z=.16*k;P.bR.rotation.z=-.16*k;P.bL.position.y=P.bR.position.y=.385+.06*k;P.eL.scale.set(1+.15*k,1+.2*k,1);P.eR.scale.set(1+.15*k,1+.2*k,1);P.m.scale.set(1-.4*k,1+2.4*k,1);return P};
 P.lie=()=>{P.rest();g.rotation.x=-PI/2;return P};
 return P}

export const kael=(o={})=>human({hair:'#14111d',streak:'#a3123f',style:'spiky',coat:'#262838',trim:'#b9bfd2',eye:'#c2184f',eyeGlow:1,belt:'#6d1030',glove:'#15131c',...o});
export const lysandra=()=>human({hair:'#dcefff',style:'long',coat:'#3f6a9c',trim:'#e4f4ff',eye:'#2f7fc4',skin:'#f3cdb6',brow:'#a9c9de',brow_a:.02,h:.96});
export const corvin=()=>human({hair:'#5b3a24',style:'short',coat:'#5a4a35',trim:'#c79a55',eye:'#4a3018',skin:'#c98d66',bulk:1.18,h:1.06});
export const halric=()=>human({hair:'#8d8d99',style:'short',beard:1,coat:'#14141c',trim:'#e0ac3f',trimGlow:1,eye:'#5a4210',pauldron:'#1c1c27',cape:'#14141c',stars:2,staff:'#ffbe4a',bulk:1.15,h:1.12});
export const elara=()=>human({hair:'#e9b85c',style:'long',coat:'#e9e0d2',trim:'#d79a2b',eye:'#a86a10',skin:'#d9a27f',cape:'#8c2f3a',brow_a:.02,h:1.02});
export const soret=()=>human({coat:'#59647c',trim:'#c0cbe0',helmet:'#77849f',plume:'#b3283c',pauldron:'#77849f',cape:'#7a2233',sword:1,bulk:1.12,h:1.08,brow:'#5a4030'});
export const othric=()=>human({hair:'#3c2e28',style:'short',beard:1,coat:'#7d5b8a',trim:'#e5cf9a',eye:'#3a2a1a',skin:'#a87450',h:.98});
const SK=['#e8b796','#c98d66','#8d5a3e','#f0c8a8'];
export const soldier=(i=0,kind='shield')=>human({coat:'#4a5268',trim:'#8d98b0',helmet:'#68738c',skin:SK[i%4],noSkirt:1,brow:'#40302a',...(kind==='spear'?{spear:1}:kind==='shield'?{shield:'#3f5f8f',spear:1}:{})});

// ---------------------------------------------------------------- beasts
export function beast(o){
 o={len:1.7,w:.6,h:1,bh:.62,leg:.17,legs:2,body:'#7d8398',belly:null,eye:'#ffe066',head:[.5,.46,.6],snout:[.28,.2,.4],tail:4,foot:1,...o};
 const g=grp(),B={g,o,L:[]},bm=mat(o.body,{flat:0}),dk=mat(o.dark||o.body);
 const U=B.U=grp(0,o.h,0);g.add(U);const n=o.segs||2;B.S=[];
 for(let i=0;i<n;i++){const z=lerp(o.len/2,-o.len/2,n===1?.5:i/(n-1))*.62,k=1-.13*i/(n-1||1);const s=grp(0,0,z);s.add(box(o.w*k,o.bh*k,o.len/n*1.45,bm,0,0,0,min(o.w,o.bh)*.28));U.add(s);B.S.push(s)}
 const lh=o.h;for(let i=0;i<o.legs;i++){const z=lerp(o.len*.36,-o.len*.36,o.legs===1?.5:i/(o.legs-1));for(const s of[-1,1]){const l=grp(s*(o.w*.5+(o.splay||0)),lh*.98,z,box(o.leg*1.35,lh*.55,o.leg*1.7,bm,0,-lh*.22,0,o.leg*.35),box(o.leg,lh*.5,o.leg*1.1,dk,0,-lh*.62,0,o.leg*.3),box(o.leg*1.35,o.leg*.7,o.leg*2,dk,0,-lh*.98+o.leg*.35,o.leg*.35,o.leg*.2));g.add(l);B.L.push([l,(i%2?PI:0)+(s>0?PI:0)+i*.35])}}
 const N=B.N=grp(0,o.nk?.[0]??o.bh*.3,o.len*.5+(o.nk?.[1]??.05));U.add(N);const[hw,hh,hd]=o.head,[sw,sh,sd]=o.snout;
 N.add(box(hw,hh,hd,bm,0,hh*.2,hd*.3,min(hw,hh)*.24),box(sw,sh,sd,dk,0,hh*.02,hd*.75+sd*.3,sh*.25));
 const J=B.J=grp(0,hh*-.1,hd*.45);J.add(box(sw*.92,sh*.5,sd*1.25,dk,0,-sh*.22,sd*.55,sh*.12));N.add(J);
 const tm=mat('#f4efe2');for(let i=0;i<4;i++)for(const s of[-1,1]){const c=mesh(new THREE.ConeGeometry(sw*.09,sh*.42,4),tm,s*sw*.38,hh*.02-sh*.5,hd*.75+sd*(.02+.2*i));c.rotation.x=PI;N.add(c);if(o.under){const d=mesh(new THREE.ConeGeometry(sw*.11,sh*.7,4),tm,s*sw*.42,sh*.2,sd*(.3+.25*i));J.add(d)}}
 B.eyes=[];const em=new THREE.MeshBasicMaterial({color:o.eye,fog:false});for(const s of[-1,1]){const e=mesh(rb(hw*.09,hh*.13,hd*.2,.01),em,s*hw*.5,hh*.36,hd*.42);e.rotation.z=s*.3;N.add(e);const e2=mesh(rb(hw*.16,hh*.1,hd*.05,.01),em,s*hw*.3,hh*.43,hd*.8);e2.rotation.z=s*.35;N.add(e2);const q=glow(o.eye,hw*1.1,.55);q.position.set(s*hw*.32,hh*.43,hd*.86);N.add(q);B.eyes.push(q)}
 if(o.ears)for(const s of[-1,1]){const e=mesh(new THREE.ConeGeometry(hw*.2,hh*.7,4),bm,s*hw*.32,hh*.85,hd*.12);e.rotation.z=-s*.15;N.add(e)}
 let p=U,tl=o.len*.5;B.tail=[];for(let i=0;i<o.tail;i++){const k=1-i/(o.tail+1),L=o.len*(o.tl||.2),q=grp(0,i?0:o.bh*.15,i?-L*.8:-tl);q.add(box(o.w*.36*k,o.bh*.38*k,L*1.15,i%2?dk:bm,0,0,-L*.45,.04));p.add(q);p=q;B.tail.push(q)}
 (o.extra||(()=>{}))(B);
 B.at=(x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.set(0,ry,0);return B};
 B.idle=(t,s=0)=>{U.position.y=o.h*(1+.012*sin(t*2+s));U.rotation.set(0,0,0);N.rotation.set(.05*sin(t*1.3+s),.14*sin(t*.7+s*2),0);J.rotation.x=.08+.04*sin(t*2+s);B.tail.forEach((q,i)=>q.rotation.set(-.08,.14*sin(t*1.8+s-i*.6),0));B.L.forEach(([l])=>l.rotation.x=0);g.rotation.z=g.rotation.x=0;return B};
 B.run=(t,s=0,f=9,a=.7)=>{B.idle(t,s);B.L.forEach(([l,p])=>l.rotation.x=sin(t*f+p+s)*a);U.position.y=o.h*(1+.07*abs(sin(t*f+s))*a);U.rotation.x=.05*sin(t*f+s)*a;B.S.forEach((q,i)=>q.rotation.y=.06*sin(t*f*.5-i));return B};
 B.roar=k=>{N.rotation.x=-.45*k;J.rotation.x=.08+.75*k;return B};
 B.fall=(k,s=1)=>{k=clamp(k);const e=k<1?inn(k*1.05):1;g.rotation.z=s*e*1.35;U.position.y=o.h*(1-.12*e);B.L.forEach(([l,p],i)=>l.rotation.x=.5*sin(p)*e);B.eyes.forEach(q=>q.visible=k<.7);if(k>.7)em.color.set('#2a2530');J.rotation.x=.3*e;return B};
 B.sink=k=>{k=clamp(k);const e=inn(k);U.position.y=o.h*(1-.55*e);U.rotation.x=.08*e;N.rotation.x=.35*e;B.L.forEach(([l],i)=>{l.rotation.x=(i<2?-1.1:1)*e;l.scale.y=1-.35*e});B.eyes.forEach(q=>q.visible=k<.8);if(k>.8)em.color.set('#2a2530');return B};
 if(o.scale)g.scale.setScalar(o.scale);return B}
const spikes=(B,n,c,sz,opt={})=>{const o=B.o,m=mat(c,opt.e?{e:opt.e,i:opt.i??.8,flat:1}:{flat:1}),r=rng(opt.seed||5);B.cr=B.cr||[];for(let i=0;i<n;i++){const z=lerp(o.len*.46,-o.len*.46,i/(n-1||1)),row=opt.rows||1;for(let j=0;j<row;j++){const s=sz*(.7+r()*.6),x=row>1?(j/(row-1)-.5)*o.w*.8:0;const k=mesh(opt.oct?new THREE.OctahedronGeometry(s*.45):new THREE.ConeGeometry(s*.34,s*1.3,opt.sides||4),m,x+(r()-.5)*.1*o.w,o.bh*.5+s*.3,z);if(opt.oct)k.scale.set(.8,2.1,.8);k.rotation.set(-.35+(r()-.5)*.4,r()*3,-x/o.w*1.1);B.U.add(k);B.cr.push(k)}}return m};
const plates=(B,n,c)=>{const o=B.o,m=mat(c,{flat:1}),r=rng(3);for(let i=0;i<n;i++){const z=lerp(o.len*.44,-o.len*.44,i/(n-1));for(const s of[-1,0,1]){const p=box(o.w*.5,o.bh*.16,o.len/n*1.25,m,s*o.w*.4,o.bh*(s?.38:.52),z,.05*o.bh);p.rotation.set(.14,0,-s*.65);B.U.add(p)}}};
export const greyfang=(o={})=>beast({body:'#a3abc2',dark:'#5b6180',eye:'#ffe27a',ears:1,tail:3,extra:B=>{spikes(B,6,'#4b5068',.24);for(const s of[-1,1])for(let i=0;i<3;i++)B.U.add(box(.02,.3,.07,'#3b3f55',s*.305,.02,.4-i*.35,.01))},...o});
export const emberfang=(o={})=>beast({body:'#7a2f2a',dark:'#351a20',eye:'#ffb347',ears:1,tail:3,extra:B=>{spikes(B,7,'#ff7a2a',.3,{e:'#ff4a10',i:1});for(const s of[-1,1])for(let i=0;i<3;i++)B.U.add(box(.02,.26,.05,mat('#ff8a3a',{e:'#ff5a1a',i:1}),s*.305,.02,.4-i*.35,.01));const q=glow('#ff6a20',2.4,.35);B.U.add(q)},...o});
export const ironmaw=(o={})=>beast({len:3,w:1.35,h:1.15,bh:1,leg:.36,splay:.1,body:'#8a5a45',dark:'#50342f',eye:'#ff5a3a',head:[1.15,.85,1],snout:[1,.55,.9],under:1,tail:4,tl:.24,nk:[.1,.1],extra:B=>{plates(B,5,'#6d727f');B.N.add(box(1.2,.22,.8,'#6d727f',0,.62,.3,.06));B.J.add(box(1.1,.34,.5,'#8b909e',0,-.18,.95,.08));spikes(B,5,'#9aa0ae',.34)},...o});
export const titan=(o={})=>beast({len:9,w:4.6,h:5.2,bh:3.6,leg:1.35,splay:.1,body:'#6f6a80',dark:'#45415a',eye:'#ffb52e',head:[2.9,2.3,2.7],snout:[2.2,1.1,1.8],under:1,tail:5,tl:.22,nk:[.4,.3],extra:B=>{plates(B,5,'#8d8798');B.N.add(box(3,.6,2.2,'#8d8798',0,1.7,.7,.2));for(const s of[-1,1]){const c=mesh(new THREE.ConeGeometry(.4,1.9,5),mat('#cfc6b4',{flat:1}),s*1.2,2.1,.3);c.rotation.set(-.5,0,-s*.4);B.N.add(c)}spikes(B,6,'#33204d',2.3,{oct:1,rows:2,e:'#5a1f9c',i:.55})},...o});
export const crawler=(o={})=>beast({len:3.2,w:1.3,h:.85,bh:.7,leg:.24,legs:3,splay:.22,body:'#5c7284',dark:'#33424f',eye:'#ff9a3a',head:[.85,.6,.8],snout:[.7,.34,.6],tail:4,tl:.2,nk:[0,.05],extra:B=>{B.crM=spikes(B,6,'#8fe4ff',.8,{oct:1,rows:3,e:'#39b8ee',i:.7})},...o});
export const burrower=(o={})=>beast({len:6.4,w:2,h:1.35,bh:1.7,leg:.4,legs:4,splay:.15,segs:4,body:'#57455e',dark:'#2d2436',eye:'#ff4a6a',head:[1.7,1.3,1.4],snout:[1.1,.6,.6],tail:3,tl:.16,nk:[0,.1],extra:B=>{plates(B,7,'#3b3048');B.crM=new THREE.MeshToonMaterial({color:'#7a4ad8',emissive:'#7a3cff',emissiveIntensity:.8,flatShading:true});const k=B.cr=[];spikes(B,8,'#7a4ad8',1.15,{oct:1,rows:3,e:'#7a3cff',i:.8});B.cr.forEach(c=>c.material=B.crM);B.md=[];for(const s of[-1,1]){const m=grp(s*.6,.1,1.3);const a=box(.26,.3,1.3,'#aeb6c8',s*.25,0,.5,.08);a.rotation.y=-s*.25;const b=box(.2,.22,.9,'#dfe5f2',s*.12,0,1.4,.06);b.rotation.y=s*-.75;m.add(a,b);B.N.add(m);B.md.push([m,s])}},...o});
