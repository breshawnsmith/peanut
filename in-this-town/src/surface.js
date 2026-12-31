// Surfaces with a texture you can feel: cloth, skin, brick, boards, asphalt. Every pattern is drawn by code into a tile
// (rgb = tint around mid grey, alpha = height) and wrapped over any shape from its own coordinates, so boxes that bend keep their weave.
import * as E from './engine.js';
const {THREE,PI,TAU,sin,cos,abs,max,min,floor,clamp,lerp,ease,rng,hash}=E,N=512;
// ---- noise that repeats at the edge of the tile
const vn=(s,p)=>{const r=rng(s),g=[...Array(p*p)].map(()=>r());return(x,y)=>{x=((x%1)+1)%1*p;y=((y%1)+1)%1*p;const i=floor(x),j=floor(y),u=ease(x-i),v=ease(y-j),G=(a,b)=>g[(a%p)+(b%p)*p];return lerp(lerp(G(i,j),G(i+1,j),u),lerp(G(i,j+1),G(i+1,j+1),u),v)}};
const fbm=(s,p,o=4)=>{const L=[...Array(o)].map((_,i)=>vn(s+i*7,p<<i));return(x,y)=>L.reduce((a,f,i)=>a+f(x,y)/(2<<i),0)*(1/(1-1/(1<<o)))};
const tri=x=>abs(((x%1)+1)%1*2-1),frac=x=>((x%1)+1)%1,step=(a,b,x)=>ease((x-a)/(b-a));
// each: (u,v) -> [height 0..1, tint r,g,b around 1]
const F={
 // quilted coat: soft rolls with a stitched seam and pulled creases
 quilt(){const n=fbm(3,6),m=fbm(9,24,3);return(u,v)=>{const y=v*4+.05*(n(u,.3)-.5),k=frac(y),d=min(k,1-k),r=Math.sqrt(clamp(d*2.1)),cr=(m(u*1,v*.4)-.5)*(1-step(.0,.30,d)),h=clamp(.16+.72*r+cr*1.1+.10*(n(u,v)-.5)),t=lerp(.52,1.04,step(.0,.17,d))*(.93+.14*n(v,u));return[h,t,t,t]}},
 // cable knit
 knit(){const n=fbm(5,8,3);return(u,v)=>{const c=u*4,i=floor(c),x=frac(c),s=i%2,row=frac(v*22),st=.5+.5*sin((row+tri(x*4)*.55)*TAU);let h=.38+.24*st;if(!s){const a=.5+.30*sin(v*TAU*3),b=1-a,da=abs(x-a),db=abs(x-b),top=cos(v*TAU*3)>0,A=max(0,1-da*da*34),Bk=max(0,1-db*db*34);h=max(h*.8,.42+.5*max(A*(top?1:.82),Bk*(top?.82:1))+.10*sin((v*30+x*3)*TAU))}else h+=.05*sin(x*TAU*4);const t=.70+.42*h+.10*(n(u,v)-.5);return[clamp(h),t,t,t]}},
 rib(){return(u,v)=>{const h=Math.pow(tri(u*14),.6),t=.62+.45*h;return[h,t,t,t]}},
 weave(){const n=fbm(11,10);return(u,v)=>{const a=sin(u*TAU*64),b=sin(v*TAU*64),h=.5+.22*(floor(u*64+floor(v*64))%2?a:b)+.35*(n(u,v)-.5),t=.88+.24*n(u*1,v)+.05*a*b;return[clamp(h),t,t,t]}},
 denim(){const n=fbm(13,7);return(u,v)=>{const a=sin((u+v)*TAU*56),q=n(u,v),t=.74+.52*q+.07*a;return[clamp(.5+.2*a+.4*(q-.5)),t,t,t]}},
 plaid(){const n=fbm(17,9);return(u,v)=>{const b=x=>{const f=frac(x*3);return f<.46?.62:f>.70&&f<.77?1.55:1.08},t=(b(u)+b(v))/2*(.92+.16*n(u,v)),w=.5+.2*sin(u*TAU*60)*sin(v*TAU*60);return[clamp(w+.3*(n(u,v)-.5)),t,t,t]}},
 // skin that has not slept: mottled, pores, faint blue under it
 skin(){const n=fbm(21,4,5),m=fbm(27,32,3);return(u,v)=>{const q=n(u,v),p=m(u,v),t=.93+.16*(q-.5)+.06*(p-.5),b=step(.55,.75,n(v+.3,u));return[clamp(.5+.55*(p-.5)+.3*(q-.5)),t*(1-.05*b),t*(1-.02*b),t*(1+.03*b)]}},
 // combed strands, running along v
 hair(){const a=vn(31,64),b=vn(32,24),c=vn(33,160);return(u,v)=>{const w=u+.02*sin(v*TAU),q=.5*a(w,v*.06)+.3*b(w,v*.08)+.2*c(w,v*.05),t=.55+.9*q;return[q,t,t,t]}},
 boards(){const n=vn(41,64),g=fbm(43,5);return(u,v)=>{const y=v*4,k=frac(y),i=floor(y),e=step(0,.10,k),s=.5*n(v*6+i*.37,u*.12+i*.3)+.5*g(u+i*.21,v),pe=step(.63,.72,g(u*2+.2,v*2)),t=lerp(.38,1,e)*(.84+.28*s)*(1-.20*pe);return[clamp(e*(.35+.45*k)+.12*s-.1*pe),t,t*.995,t*.98]}},
 planks(){const n=vn(45,96),g=fbm(47,5);return(u,v)=>{const x=u*4,k=frac(x),i=floor(x),b=frac(v+i*.37),e=step(0,.045,min(k,1-k))*step(0,.006,min(b,1-b)),j=hash(i*7+floor(v+i*.37)*3),s=n(u*3+i*.31,v*.13+i*.2),t=lerp(.30,1,e)*(.70+.34*j+.30*(s-.5)+.2*(g(u,v)-.5));return[clamp(e*.7+.25*s),t,t*.98,t*.95]}},
 shingle(){const g=fbm(51,8);return(u,v)=>{const y=v*6,i=floor(y),k=frac(y),x=u*6+(i%2)*.5,j=floor(x),q=frac(x),e=step(0,.07,min(q,1-q))*step(0,.12,k),r=hash(((j%6)+6)%6*5+i*11),t=lerp(.35,1,e)*(.68+.5*r)*(.85+.3*g(u,v));return[clamp(e*(.9-.5*k)+.15*g(u,v)),t,t,t]}},
 brick(){const g=fbm(55,8),m=fbm(57,40,2);return(u,v)=>{const y=v*10,i=floor(y),k=frac(y),x=u*4+(i%2)*.5,j=floor(x),q=frac(x),e=step(.02,.07,min(q,1-q))*step(.04,.17,min(k,1-k)),r=hash((((j%4)+4)%4)*5+i*11.3),t=lerp(.62,.66+.55*r,e)*(.8+.4*g(u,v)),c=lerp(.06,0,e);return[clamp(e*(.55+.25*r)+.35*(m(u,v)-.5)),t+c,t+c*1.6,t+c*2]}},
 slab(){const g=fbm(61,6,5),m=fbm(63,64,2);return(u,v)=>{const x=u*2,y=v*2,k=min(min(frac(x),1-frac(x)),min(frac(y),1-frac(y))),e=step(.0,.022,k),c=abs(g(u*1,v*1)-.5),cr=1-step(.0,.010,c)*1,r=hash(floor(x)*3+floor(y)*7),ck=r>.45?cr:0,t=lerp(.35,1,e)*(.78+.16*r+.34*(g(v,u)-.5)+.10*(m(u,v)-.5))*(1-.5*ck);return[clamp(e*.72+.22*(m(u,v)-.5)-.5*ck),t,t,t]}},
 asphalt(){const g=fbm(65,4,5),m=vn(67,128),m2=vn(68,256);return(u,v)=>{const q=.5*m(u,v)+.5*m2(u,v),c=abs(g(u,v)-.5),ck=(1-step(0,.007,c))*step(.45,.6,g(v+.5,u)),t=.72+.5*(q-.5)+.6*(g(u+.3,v+.2)-.5)-.35*ck;return[clamp(.45+.75*(q-.5)-.6*ck),t,t,t*1.02]}},
 concrete(){const pit=(u,v)=>{const x=u*46,y=v*46,i=floor(x),j=floor(y),q=hash((i%46)*7.7+(j%46)*13.3);if(q<.965)return 0;const d=Math.hypot(x-i-.5,(y-j-.5)*1.15),r=.16+.30*hash(q*991);return 1-step(r*.6,r,d)};const g=fbm(71,3,6),m=vn(73,170),r=vn(75,40);return(u,v)=>{const s=r(u,v*.05),q=g(u,v),st=step(.52,.8,s)*step(.35,.7,g(u*1,v*1+.5)),h=pit(u,v),t=.80+.5*(q-.5)+.09*(m(u,v)-.5)-.26*st-.22*h;return[clamp(.55+.35*(q-.5)+.18*(m(u,v)-.5)-.45*h),t,t*.99,t*.965]}},
 rust(){const g=fbm(77,5,5),r=vn(79,48),m=vn(81,140);return(u,v)=>{const q=g(u,v),k=step(.54,.70,q*.8+.25*r(u,v*.06)),t=.86+.22*(g(v,u)-.5)+.06*(m(u,v)-.5);return[clamp(.55+.3*k*(m(u,v)-.3)+.1*(q-.5)),t*lerp(1,.86,k),t*lerp(1,.50,k),t*lerp(1,.32,k)]}},
 stone(){const g=fbm(83,8,4);return(u,v)=>{const y=v*5,i=floor(y),k=frac(y),x=u*3+(i%2)*.5+.1*sin(i*3),j=floor(x),q=frac(x),e=step(.0,.05,min(q,1-q))*step(0,.08,min(k,1-k)),r=hash((((j%3)+3)%3)*5+i*17),t=lerp(.42,.74+.38*r,e)*(.75+.5*g(u,v));return[clamp(e*(.55+.2*r)+.4*(g(u*1,v)-.5)),t,t,t*1.02]}},
 // faded wallpaper: small sprigs on stripes, stains coming through
 paper(){const g=fbm(87,3,5);const S=[[.25,.25],[.75,.75]];return(u,v)=>{let d=0,p=0;for(const[a,b]of S)for(const[ox,oy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=(u-a+ox)*14,y=(v-b+oy)*14,r=Math.hypot(x,y-1.6),th=Math.atan2(y-1.6,x);if(r<1.15*(.72+.28*cos(th*5)))p=1;const s=abs(x-.35*sin(y*1.4));if(y<.9&&y>-3.2&&s<.16)d=1;for(const q of[-.7,-1.7]){const lx=(x-(q<-1?-.75:.75))*1.1,ly=(y-q)*2.2;if(lx*lx+ly*ly<.42)d=1}}const st=.5+.5*sin(u*TAU*8),w=.93+.05*st+.30*(g(u,v)-.5);return p?[.6,w*1.7,w*.80,w*.62]:d?[.55,w*.52,w*.66,w*.44]:[.5,w,w,w*.985]}},
 tile(){const g=fbm(89,5,4);return(u,v)=>{const x=u*2,y=v*2,i=floor(x)+floor(y),k=min(min(frac(x),1-frac(x)),min(frac(y),1-frac(y))),e=step(0,.025,k),t=(i%2?.50:1.0)*lerp(.4,1,e)*(.82+.36*g(u,v));return[e*.8,t,t*.99,t*.94]}},
 gingham(){return(u,v)=>{const a=frac(u*5)<.5?1:0,b=frac(v*5)<.5?1:0,t=[1.32,.80,.42][a+b],w=.5+.25*sin(u*TAU*60)*sin(v*TAU*60);return[w,t,t,t]}},
 bark(){const n=vn(91,40),g=fbm(93,6);return(u,v)=>{const q=n(u+.05*g(u,v),v*.12),t=.5+.8*q;return[q,t,t,t]}},
 turf(){const g=fbm(95,5,5),m=vn(97,120);return(u,v)=>{const q=g(u,v),t=.55+.9*(q-.2)*.9+.4*(m(u,v)-.5);return[clamp(.5+.7*(m(u,v)-.5)+.4*(q-.5)),t*lerp(1.12,.9,q),t,t*.85]}},
};
const tiles=new Map();
const tile=k=>{if(!tiles.has(k)){const f=F[k](),d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const[h,r,g,b]=f(i/N,j/N),o=(j*N+i)*4;d[o]=clamp(r/2)*255;d[o+1]=clamp(g/2)*255;d[o+2]=clamp(b/2)*255;d[o+3]=clamp(h)*255}const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;tiles.set(k,t)}return tiles.get(k)};
const mats=new Map();
// a material with a surface. s: tiles per metre, b: how deep it feels, k: how strong its colour shows, world: pinned to the ground, wet: puddles
// up: which way v runs on faces that look up (hair runs front to back)
// the clean toy look: smooth plastic in a brighter version of the same colour
const CLOTH={quilt:1,knit:1,weave:1,plaid:1,denim:1,rib:1,gingham:1},hs={};
export const vivid=(c,kind)=>{const q=new THREE.Color(c),S=THREE.SRGBColorSpace;q.getHSL(hs,S);const f=CLOTH[kind]?1.75:kind==='hair'?1.4:1.45;if(kind==='asphalt')return q.multiplyScalar(.50);if(hs.s>.5)return q;return q.setHSL(hs.h,hs.s<.05?hs.s:max(hs.s,min(.62,hs.s*f)),hs.l<.42?hs.l*(CLOTH[kind]?1.22:1.10):hs.l,S)};
export function surf(c,kind,{s=1,b=1,k=1,r=.85,world=0,wet=0,snow=0,e,i,op,ds,vc=0,env,off=0}={}){
 if(E.LOOK.clean){const key=['clean',c,kind,r,wet,e,i,op,ds,vc,env].join();if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color:vivid(c,kind),roughness:wet?.66:min(r,.62),metalness:0,vertexColors:!!vc,...(e?{emissive:e,emissiveIntensity:i??1}:{}),...(op?{transparent:true,opacity:op}:{}),...(ds?{side:THREE.DoubleSide}:{}),...(env!=null?{envMapIntensity:env}:{})}));return mats.get(key)}
 const key=[c,kind,s,b,k,r,world,wet,e,i,op,ds,vc,env,off].join();if(mats.has(key))return mats.get(key);
 const m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0,vertexColors:!!vc,...(e?{emissive:e,emissiveIntensity:i??1}:{}),...(op?{transparent:true,opacity:op}:{}),...(ds?{side:THREE.DoubleSide}:{}),...(env!=null?{envMapIntensity:env}:{})}),u={sT:{value:tile(kind)}};
 m.customProgramCacheKey=()=>'surf'+[world,wet>0,s,b,k,wet,off].join();
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSP;varying vec3 vSN;varying vec3 vSX;varying vec3 vSY;varying vec3 vSZ;').replace('#include <begin_vertex>',`#include <begin_vertex>
  {mat4 mm=modelMatrix;
  #ifdef USE_INSTANCING
   mm=modelMatrix*instanceMatrix;
  #endif
  ${world?'vSP=(mm*vec4(position,1.)).xyz;vSN=normalize(mat3(mm)*normal);vSX=(viewMatrix*vec4(1.,0.,0.,0.)).xyz;vSY=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;vSZ=(viewMatrix*vec4(0.,0.,1.,0.)).xyz;'
  :`vec3 sc=vec3(length(mm[0].xyz),length(mm[1].xyz),length(mm[2].xyz));vSP=position*sc;vSN=normal;
  #ifdef USE_INSTANCING
   vSP+=instanceMatrix[3].xyz*.37;
  #endif
  mat3 vm=mat3(viewMatrix*mm);vSX=normalize(vm[0]);vSY=normalize(vm[1]);vSZ=normalize(vm[2]);`}}`);
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vSP,vSN,vSX,vSY,vSZ;uniform sampler2D sT;vec4 sV;vec3 sG;float sW;`).replace('#include <map_fragment>',`
  {vec3 an=abs(vSN);vec2 uv;vec3 tu,tv;vec3 p=vSP*${s.toFixed(4)}+${off.toFixed(3)};
   if(an.x>an.y&&an.x>an.z){uv=p.zy;tu=vSZ;tv=vSY;}else if(an.y>an.z){uv=p.xz;tu=vSX;tv=vSZ;}else{uv=p.xy;tu=vSX;tv=vSY;}
   float dd=max(length(dFdx(p)),length(dFdy(p)))*.7;vec2 ddx=vec2(dd,0.),ddy=vec2(0.,dd);
   sV=textureGrad(sT,uv,ddx,ddy);float ep=max(.0025,dd);float hu=textureGrad(sT,uv+vec2(ep,0.),ddx,ddy).a-sV.a,hv=textureGrad(sT,uv+vec2(0.,ep),ddx,ddy).a-sV.a;
   sG=(tu*hu+tv*hv)/ep*${(b*s*.02).toFixed(5)};
   vec3 tc=mix(vec3(1.),sV.rgb*2.,${k.toFixed(3)});diffuseColor.rgb*=tc;sW=0.;
   ${wet?`float pd=textureGrad(sT,vSP.xz*.045+.37,vec2(.002,0.),vec2(0.,.002)).a;float lo=textureGrad(sT,vSP.xz*.11+.11,vec2(.006,0.),vec2(0.,.006)).g;sW=smoothstep(.47,.56,lo*.9+pd*.12)*${wet.toFixed(2)};sG*=1.-.94*sW;diffuseColor.rgb*=1.-.55*sW;`:''}}`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(roughness+(.5-sV.a)*.25,.05,1.);roughnessFactor=mix(roughnessFactor,.07,sW);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  normal=normalize(normal-(sG-normal*dot(sG,normal)));`)};
 mats.set(key,m);return m}
export const mix=(a,b,k)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
