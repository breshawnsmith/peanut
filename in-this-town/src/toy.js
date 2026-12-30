// The toy look: wide rounded heads, blocky limbs, drawn faces, soft plastic light. Matches the reference the series is styled on.
import * as E from './engine.js';
const {THREE,Stage,V,mat,box,mesh,grp,glow,rb,rng,hash,PI,TAU,sin,cos,abs,max,min,floor,pow,lerp,clamp,ease,out,back,ramp}=E;
export const pm=(c,o={})=>typeof c==='object'?c:mat(c,{raw:1,...o});
export const sph=(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,o)=>{const m=mesh(sphG,pm(c,o),x,y,z);m.scale.set(r*sx,r*sy,r*sz);return m};
const sphG=new THREE.SphereGeometry(1,24,18),caps=new Map();
export const cap=(r,l,c,x=0,y=0,z=0,o)=>{const k=r+','+l;if(!caps.has(k))caps.set(k,new THREE.CapsuleGeometry(r,l,8,20));return mesh(caps.get(k),pm(c,o),x,y,z)};
export const B=(w,h,d,c,x,y,z,r=.05,o)=>box(w,h,d,pm(c,o),x,y,z,r);
// spring from 0 to 1 with overshoot: the snap every pose lands with
export const spring=(t,t0=0,f=2.6,k=7)=>t<=t0?0:1-Math.exp(-k*(t-t0))*cos(TAU*f*(t-t0));
export const wob=(t,t0,a=1,f=3,k=5)=>t<=t0?0:a*Math.exp(-k*(t-t0))*sin(TAU*f*(t-t0));

// ---------------------------------------------------------------- faces
const FW=.62,FH=.52,HW=.68,HH=.57,HD=.57,HR=.15;
const faceGeo=(dz=0,y0=0,y1=1,ex=0)=>{const n=26,g=new THREE.PlaneGeometry(FW,FH*(y1-y0),n,n),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+FH*((y0+y1)/2-.5),a=max(0,abs(x)-(HW/2+ex-HR)),b=max(0,abs(y)-(HH/2-HR));p.setXYZ(i,x,y,HD/2-HR+Math.sqrt(max(0,HR*HR-a*a-b*b))+.004+dz);uv.setY(i,y0+uv.getY(i)*(y1-y0))}g.computeVertexNormals();return g};
const INK='#1b1310';
export function drawFace(g,W,H,f,o){const u=W/FW,X=x=>W/2+x*u,Y=y=>H/2-y*u;g.clearRect(0,0,W,H);g.lineCap=g.lineJoin='round';
 const line=(w,c,pts)=>{g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()};
 const arc=(x,y,rx,ry,a,b,w=.011,c=INK)=>{g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();g.ellipse(X(x),Y(y),rx*u,ry*u,0,a,b);g.stroke()};
 const el=(x,y,rx,ry,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(X(x),Y(y),rx*u,ry*u,r,0,TAU);g.fill()};
 const bl=f.blush??o.blush??.45;for(const s of[-1,1]){const x=X(s*.185),y=Y(-.055),r=.055*u,q=g.createRadialGradient(x,y,0,x,y,r);const c=o.blushC||'236,92,82';q.addColorStop(0,`rgba(${c},${bl})`);q.addColorStop(.6,`rgba(${c},${bl*.75})`);q.addColorStop(1,`rgba(${c},0)`);g.save();g.translate(0,y*.38);g.scale(1,.62);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
 if(o.scar){line(.011,o.scar,[[.168,.115],[.15,.075]]);line(.011,o.scar,[[.135,-.02],[.115,-.075]])}
 const[lx,ly]=f.look||[0,0],ex=.115,ey=.02,rx=.029,ry=.044;
 for(const s of[-1,1]){const x=s*ex,e=f.eyes||'open',k=e==='big'?1.25:1;
  if(e==='open'||e==='big'||e==='wet'||e==='tired'){const px=x+lx*.014,py=ey+ly*.014;el(px,py,rx*k,ry*k,INK);
   if(o.iris){g.save();g.beginPath();g.ellipse(X(px),Y(py),rx*k*.86*u,ry*k*.88*u,0,0,TAU);g.clip();const q=g.createLinearGradient(0,Y(py+ry),0,Y(py-ry));q.addColorStop(.5,INK);q.addColorStop(.74,o.iris[0]);q.addColorStop(1,o.iris[1]);g.fillStyle=q;g.fillRect(X(px-.05),Y(py+.08),.1*u,.16*u);g.restore();arc(px,py,rx*k*.95,ry*k*.95,.15*PI,.85*PI,.0055,o.iris[2]);el(px,py+.004,rx*.42,ry*.42,INK)}
   if(e==='wet'){g.save();g.beginPath();g.ellipse(X(px),Y(py),rx*.86*u,ry*.88*u,0,0,TAU);g.clip();el(px,py-ry*.9,rx*1.1,ry*.55,'#8fd4f2');g.restore()}
   el(px+rx*.3,py+ry*.42,rx*.36*k,ry*.27*k,'#fff');el(px-rx*.32,py-ry*.3,rx*.18*k,ry*.13*k,'#fff');
   if(e==='tired'){g.globalCompositeOperation='destination-out';g.fillRect(X(x-.06),Y(ey+.07),.12*u,.055*u);g.globalCompositeOperation='source-over';line(.011,INK,[[x-.036,ey+.017],[x+.036,ey+.017]])}
   if(o.lash)for(let i=0;i<3;i++){const a=PI/2-s*(.45+i*.32);line(.007,INK,[[px+cos(a)*rx,py+sin(a)*ry],[px+cos(a)*(rx+.018),py+sin(a)*(ry+.02)]])}
  }else if(e==='wide'){el(x,ey,.05,.056,INK);el(x,ey,.044,.05,'#fff');el(x+lx*.012,ey+ly*.012,.02,.023,INK);el(x+lx*.012+.007,ey+ly*.012+.008,.007,.008,'#fff')}
  else if(e==='happy')arc(x,ey-.014,.034,.034,PI*1.08,PI*1.92,.012);
  else if(e==='closed')arc(x,ey+.012,.034,.022,PI*.1,PI*.9,.011);
  else if(e==='squeeze')line(.012,INK,[[x+s*.028,ey+.024],[x-s*.024,ey],[x+s*.028,ey-.024]]);
  else if(e==='x'){line(.012,INK,[[x-.026,ey-.026],[x+.026,ey+.026]]);line(.012,INK,[[x-.026,ey+.026],[x+.026,ey-.026]])}
  // brows
  const b=f.brow||o.brow||'soft',by=ey+.088+(b==='up'?.022:0)+(f.eyes==='wide'?.012:0),w=o.browW||.011,c=o.browC||INK,I=s*(ex-.034),O=s*(ex+.034);
  if(b==='soft'||b==='up'){g.strokeStyle=c;g.lineWidth=w*u;g.beginPath();g.moveTo(X(I),Y(by));g.quadraticCurveTo(X(s*ex),Y(by+.017),X(O),Y(by-.006));g.stroke()}
  else if(b==='sad')line(w,c,[[I,by+.016],[s*ex,by+.008],[O,by-.014]]);
  else if(b==='angry')line(w*1.15,c,[[I,by-.022],[O,by+.014]]);
  else if(b==='flat')line(w,c,[[I,by-.008],[O,by-.008]]);
  else if(b==='one')line(w,c,s>0?[[I,by+.012],[s*ex,by+.028],[O,by+.014]]:[[I,by-.012],[O,by-.006]]);}
 const my=o.my??-.108,m=f.mouth||'smile',MC=o.mouthC||INK;
 const D=(w,h,teeth,t2=1)=>{g.save();g.beginPath();g.moveTo(X(-w),Y(my+h*.42));g.quadraticCurveTo(X(0),Y(my+h*.28),X(w),Y(my+h*.42));g.bezierCurveTo(X(w*.98),Y(my-h*.75),X(-w*.98),Y(my-h*.75),X(-w),Y(my+h*.42));g.closePath();g.fillStyle='#4a1210';g.fill();g.clip();if(t2){g.fillStyle='#ee6a5e';g.beginPath();g.ellipse(X(0),Y(my-h*.5),w*.62*u,h*.34*u,0,0,TAU);g.fill()}if(teeth){g.fillStyle='#fff';g.fillRect(X(-w),Y(my+h*.5),2*w*u,h*.3*u)}g.restore();g.strokeStyle=INK;g.lineWidth=.006*u;g.beginPath();g.moveTo(X(-w),Y(my+h*.42));g.quadraticCurveTo(X(0),Y(my+h*.28),X(w),Y(my+h*.42));g.bezierCurveTo(X(w*.98),Y(my-h*.75),X(-w*.98),Y(my-h*.75),X(-w),Y(my+h*.42));g.stroke()};
 if(m==='smile')arc(0,my+.018,.038,.026,PI*.12,PI*.88,.011,MC);else if(m==='smirk'){g.strokeStyle=MC;g.lineWidth=.011*u;g.beginPath();g.moveTo(X(-.034),Y(my));g.quadraticCurveTo(X(.012),Y(my-.02),X(.044),Y(my+.016));g.stroke()}
 else if(m==='open')D(.046,.062);else if(m==='grin')D(.064,.074,1);else if(m==='talk')D(.036,.046);else if(m==='yell')D(.06,.105,1);
 else if(m==='o'){el(0,my,.021,.027,INK);el(0,my-.009,.011,.01,'#d9584e')}else if(m==='oo'){el(0,my,.014,.017,INK)}
 else if(m==='flat')line(.011,MC,[[-.026,my],[.026,my]]);else if(m==='sad')arc(0,my-.026,.032,.026,PI*1.15,PI*1.85,.011,MC);
 else if(m==='wavy')line(.01,MC,[...Array(9)].map((_,i)=>[-.044+i*.011,my+(i%2?.008:-.008)]));
 else if(m==='grit'){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=.008*u;g.beginPath();g.roundRect(X(-.044),Y(my+.02),.088*u,.04*u,.016*u);g.fill();g.stroke();for(let i=-1;i<=1;i++)line(.004,INK,[[i*.021,my+.018],[i*.021,my-.018]]);line(.004,INK,[[-.04,my],[.04,my]])}
 else if(m==='cry'){g.fillStyle='#4a1210';g.beginPath();g.moveTo(X(-.046),Y(my-.026));g.bezierCurveTo(X(-.036),Y(my+.046),X(.036),Y(my+.046),X(.046),Y(my-.026));g.quadraticCurveTo(X(0),Y(my-.006),X(-.046),Y(my-.026));g.fill();el(0,my-.006,.022,.009,'#ee6a5e')}}

// ---------------------------------------------------------------- people
const tm=(c,o)=>pm(c,o);
export function toy(o={}){
 o={skin:'#f0bd94',shirt:'#3f78c0',trim:'#e8dcc0',pants:'#2c3350',shoe:'#4a3324',hair:'#4a2d1c',h:1,bulk:1,fat:1,style:'swoop',...o};
 const g=grp(),P={g,o},W=.76*o.bulk,Th=.72,D=.42*o.fat,sk=tm(o.skin,{r:.55}),st=tm(o.shirt),tr=tm(o.trim),hr=tm(o.hair,{r:.5});
 const leg=s=>{const l=grp(s*W*.245,.72,0,B(W*.47,.62,.38*min(1.12,o.fat),o.pants,0,-.3,0,.045),B(W*.485,.2,.43,o.shoe,0,-.62,.02,.06));g.add(l);return l};P.lL=leg(-1);P.lR=leg(1);
 const T=P.T=grp(0,.72,0);g.add(T);T.add(B(W,Th,D,st,0,Th/2,0,.075));const fz=D/2;
 if(o.belt)T.add(B(W+.025,.095,D+.025,o.belt,0,.1,0,.03),B(.13,.12,.04,o.buckle||'#e0ac3f',0,.1,fz+.018,.025));
 if(o.tunic)T.add(B(W+.03,.24,D+.05,st,0,-.05,0,.06));
 if(o.vneck)T.add(B(.2,.13,.02,sk,0,Th-.055,fz-.002,.02),B(.045,.17,.025,tr,-.115,Th-.07,fz+.004,.015),B(.045,.17,.025,tr,.115,Th-.07,fz+.004,.015));
 if(o.strings)for(const s of[-1,1])T.add(cap(.013,.17,o.strings,s*.1,.47,fz+.012));
 if(o.open)T.add(B(W*.42,Th-.03,.03,o.open,0,Th/2,fz,.015));
 if(o.buttons)for(let i=0;i<3;i++)T.add(sph(.03,o.buttons,0,.24+i*.17,fz+.012));
 if(o.stripes)for(let i=0;i<4;i++)T.add(B(W+.012,.055,D+.012,o.stripes,0,.14+i*.155,0,.02));
 if(o.strips)for(const s of[-1,1])T.add(B(.05,Th-.06,.02,tr,s*.13,Th/2,fz+.004,.01));
 if(o.apron)T.add(B(W*.62,.56,.025,o.apron,0,.27,fz+.012,.02));
 if(o.badge)T.add(mesh(new THREE.OctahedronGeometry(.075),tm('#ffd24a',{e:'#d89a18',i:.35,r:.3}),-.24*o.bulk,.52,fz+.03));
 if(o.fur)T.add(B(W+.07,.17,D+.1,o.fur,0,Th-.04,0,.08));if(o.collar)T.add(B(W*.72,.1,D+.03,tr,0,Th-.02,0,.045));
 if(o.dress){const d=new THREE.CylinderGeometry(.5,.66,.62,4,1);d.rotateY(PI/4);const m=new THREE.Mesh(skirt(W,D),tm(o.dress));m.castShadow=m.receiveShadow=true;T.add(m);if(o.apron)T.add(B(W*.62,.52,.03,o.apron,0,-.16,fz+.07,.02));if(o.hem)T.add(B(W*1.29,.06,D*1.42,o.hem,0,-.5,0,.028))}
 if(o.cape){P.cape=grp(0,Th-.02,-fz-.02,B(W*1.06,1.2,.055,o.cape,0,-.6,-.02,.025),B(W*1.08,.06,.06,tr,0,-1.18,-.02,.025));T.add(P.cape)}
 const ax=W/2+.165*o.bulk,arm=s=>{const w=.315*(.4+.6*o.bulk),a=grp(s*ax,Th-.1,0,B(w,.52,.36,st,0,-.16,0,.065),B(w+.018,.06,.378,tr,0,-.395,0,.026),B(w-.012,.23,.345,o.glove?tm(o.glove):sk,0,-.52,0,.06));if(o.stripes)for(let i=0;i<2;i++)a.add(B(w+.01,.055,.37,o.stripes,0,-.06-i*.155,0,.02));T.add(a);const h=grp(0,-.6,0);a.add(h);return[a,h]};[P.aL,P.hL]=arm(-1);[P.aR,P.hR]=arm(1);
 if(o.pauldron){P.aR.add(B(.42*o.bulk,.24,.46,o.pauldron,.015,.06,0,.1,{r:.35}),B(.44*o.bulk,.055,.48,tr,.015,-.05,0,.025));}
 if(o.bandage)P.aL.add(B(.335*o.bulk,.27,.385,'#f6efe2',0,-.18,0,.05),tilt(B(.34*o.bulk,.035,.392,'#dccdb4',0,-.15,0,.015),0,0,.16),tilt(B(.34*o.bulk,.035,.392,'#dccdb4',0,-.22,0,.015),0,0,-.12));
 // head
 const H=P.H=grp(0,Th,0);T.add(H);H.add(B(HW,HH,HD,sk,0,HH/2,0,HR));const cv=document.createElement('canvas');cv.width=620;cv.height=520;const cx=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;tx.generateMipmaps=true;
 const fm=new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});const split=o.beard?.42:0;const f1=new THREE.Mesh(faceGeo(0,split,1),fm);f1.position.y=HH/2;f1.receiveShadow=true;f1.renderOrder=2;H.add(f1);if(o.beard){const f2=new THREE.Mesh(faceGeo(.062,0,split),fm);f2.position.y=HH/2;f2.renderOrder=3;H.add(f2)}
 let fk='';P.face=f=>{const k=JSON.stringify(f);if(k!==fk){fk=k;drawFace(cx,620,520,f,o);tx.needsUpdate=true}P.f=f;return P};P.face({});
 // features
 const Y0=HH;
 if(o.beard)H.add(B(HW+.03,.2,.44,o.beard,0,.1,.11,.1),B(.1,.3,.4,o.beard,-.33,.24,.02,.045),B(.1,.3,.4,o.beard,.33,.24,.02,.045));
 if(o.beard||o.mous){const c=o.mous||o.beard,z=HD/2+(o.beard?.07:.035);for(const s of[-1,1]){const q=sph(.1,c,s*.085,.225,z,1.05,.42,.42);q.rotation.z=-s*.3;H.add(q);if(o.mous){const e=sph(.05,c,s*.185,.205,z-.005,.9,.6,.6);H.add(e)}}}
 const cr=(...k)=>H.add(...k),capT=()=>cr(B(HW+.07,.25,HD+.07,hr,0,Y0-.035,-.02,.12),B(HW+.07,.46,.2,hr,0,.36,-HD/2+.04,.09));const side=(l=.24,y=.36)=>{for(const s of[-1,1])cr(B(.085,l,.36,hr,s*(HW/2+.012),y,-.08,.04))};
 const S=o.style;
 if(S==='swoop'){capT();side();cr(tilt(sph(.24,hr,.08,Y0+.02,.2,1.45,.5,.62),0,0,.12),tilt(sph(.18,hr,-.2,Y0+.0,.2,1.1,.6,.62),0,0,.35))}
 if(S==='crop'){capT();side(.2,.38);cr(B(HW+.03,.11,.12,hr,0,Y0-.03,HD/2-.03,.05))}
 if(S==='long'){capT();for(const s of[-1,1])cr(B(.12,.66,.4,hr,s*(HW/2+.02),.2,-.08,.055));cr(B(HW+.09,.92,.22,hr,0,.14,-HD/2+.02,.09),tilt(sph(.24,hr,.14,Y0-.02,.21,1.2,.48,.5),0,0,-.2),tilt(sph(.2,hr,-.19,Y0-.03,.21,1.15,.52,.5),0,0,.4))}
 if(S==='bun'){capT();side(.3,.36);cr(sph(.19,hr,0,Y0+.22,-.1),tilt(sph(.24,hr,0,Y0-.015,.2,1.45,.42,.5),0,0,0))}
 if(S==='puffs'){capT();side(.2,.4);for(const s of[-1,1])cr(sph(.15,hr,s*(HW/2+.1),.46,-.08),sph(.11,hr,s*(HW/2+.12),.27,-.08));cr(tilt(sph(.24,hr,.06,Y0-.01,.2,1.4,.46,.5),0,0,.15))}
 if(S==='curly'){capT();const r=rng(4);for(let i=0;i<26;i++){const a=i*2.4,q=Math.sqrt(i/26);cr(sph(.1+.03*r(),hr,cos(a)*q*.36,Y0+.1-q*q*.12,sin(a)*q*.3-.02))}side(.16,.44)}
 if(S==='bald')for(const s of[-1,1])cr(B(.09,.2,.34,hr,s*(HW/2+.01),.3,-.1,.04));
 if(S==='helm'){cr(sph(1,o.helm||'#8d97a8',0,Y0-.1,-.01,.41,.33,.37,{r:.35}),B(HW+.13,.09,HD+.13,o.helmT||'#e0ac3f',0,Y0-.1,0,.04,{r:.35}),sph(.06,o.helmT||'#e0ac3f',0,Y0+.24,0));side(.18,.36)}
 if(S==='locs'){// thick locs swept straight back from the hairline, tied high, falling past both shoulders
  const c1=tm('#231815',{r:.5}),c2=tm('#3d2b21',{r:.5}),R0=.056;cr(B(HW+.03,.16,HD-.02,c1,0,Y0-.03,-.05,.075),B(HW+.05,.44,.18,c1,0,.35,-HD/2+.035,.08));
  for(let i=0;i<8;i++){const x=(i-3.5)*.094,d=x*x*.62,q=cap(R0,.4,i%2?c1:c2,x,Y0+.045-d,.0);q.rotation.set(PI/2-.07,0,-x*.12);const f=cap(R0*.99,.07,i%2?c1:c2,x*1.0,Y0-.012-d,.262);f.rotation.set(.5,0,0);cr(q,f)}
  for(const s of[-1,1])for(let j=0;j<4;j++){const q=cap(R0*.92,.3-.02*j,j%2?c2:c1,s*(HW/2+.018),Y0-.07-j*.085,-.05-j*.03);q.rotation.x=PI/2+.12+.1*j;cr(q)}
  P.locs=grp(0,Y0+.05,-.27);P.locs.add(sph(.16,c1,0,.05,-.02,1.25,.9,.8));const tie=mesh(new THREE.TorusGeometry(.125,.045,12,28),tm(o.tie||'#d08a2c'),0,.13,-.03);tie.rotation.x=PI/2-.15;P.locs.add(tie);
  for(let i=0;i<9;i++){const a=(i-4)*.36,q=cap(.05,.17,i%2?c1:c2,sin(a)*.15,.24+cos(a)*.06,-.05-(i%3)*.05);q.rotation.z=-a*.75;P.locs.add(q)}
  for(let i=0;i<14;i++){const u=(i%7-3)/3,bk=i>6,l=.52+hash(i)*.2-(bk?.08:0),q=cap(.052,l,i%2?c1:c2,u*(bk?.22:.42),-l*.42-abs(u)*.05,-.08-(bk?.1:0));q.rotation.z=u*.34;P.locs.add(q)}cr(P.locs)}
 if(o.hat==='merchant'){const c=tm(o.hatC||'#5a2f78');cr(sph(1,c,0,Y0+.02,0,.62,.055,.56),sph(1,c,0,Y0+.06,-.01,.4,.3,.36),mesh(new THREE.TorusGeometry(.385,.045,10,30).rotateX(PI/2).scale(1,1,.92),tm('#f0bd3e'),0,Y0+.08,-.01));const f=tilt(sph(1,'#fff4dc',.33,Y0+.32,-.08,.055,.26,.11),-.25,0,-.5);cr(f)}
 if(o.hat==='cap'){cr(sph(1,o.hatC,0,Y0-.03,-.02,.43,.27,.39),B(HW+.13,.1,HD+.12,o.hatC,0,Y0-.07,0,.045))}
 if(o.hat==='hood')cr(B(HW+.13,.5,HD+.05,o.hatC,0,Y0-.14,-.07,.2));
 P.tr=[];const tc=tm('#7cc8ee',{r:.18});for(const s of[-1,1])for(let i=0;i<6;i++){const m=sph(.034,tc,s*.118,.245-i*.043,HD/2+.012,1,.95,.75);m.visible=false;m.i=i;H.add(m);P.tr.push(m)}P.tears=k=>{P.tr.forEach(m=>m.visible=k*6>m.i);return P};
 P.st=B(.44,.44,.02,'#a8c83a',0,0,0,.01);
 g.scale.setScalar(o.h);
 // ---- motion
 P.at=(x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.set(0,ry,0);return P};
 P.rest=()=>{T.position.set(0,.72,0);for(const j of[T,H,P.aL,P.aR,P.lL,P.lR])j.rotation.set(0,0,0);g.scale.setScalar(o.h);H.position.y=Th;return P};
 P.base={};P.set=f=>{P.base=f;return P};
 P.idle=(t,s=0,f=P.base)=>{P.rest();T.position.y=.72+.01*sin(t*3+s);P.aL.rotation.z=-.07-.03*sin(t*3+s);P.aR.rotation.z=.07+.03*sin(t*3+s);H.rotation.z=.025*sin(t*1.7+s*2);H.rotation.y=.05*sin(t*1.1+s);if(P.cape)P.cape.rotation.x=.08+.04*sin(t*2+s);if(P.locs)P.locs.rotation.set(.06+.04*sin(t*2+s),0,.05*sin(t*1.5+s));const b=(LOOKt()+s*1.37)%3.1;P.face(b<.11&&(!f.eyes||f.eyes==='open'||f.eyes==='wet')?{...f,eyes:'closed'}:f);return P};
 P.walk=(t,s=0,q=9,a=.7,f=P.base)=>{P.idle(t,s,f);const k=sin(t*q+s);P.lL.rotation.x=k*a;P.lR.rotation.x=-k*a;P.aL.rotation.x=-k*a*.9;P.aR.rotation.x=k*a*.9;const h=abs(cos(t*q+s));T.position.y=.72;g.position.y+=.05*h;T.rotation.z=.04*sin(t*q+s);if(P.locs)P.locs.rotation.set(.2+.12*sin(t*q*2),0,.14*sin(t*q));if(P.cape)P.cape.rotation.x=.3+.1*sin(t*q*2);return P};
 // lip sync: swaps drawn mouths while a word is being spoken
 P.say=(t,on,set=['open','talk','o','talk'])=>{if(on){const k=floor(LOOKt()*10);P.face({...P.f,mouth:set[floor(hash(k*1.7)*set.length)]});H.rotation.x-=.035*sin(t*13);H.position.y=Th+.012*abs(sin(t*13))}return P};
 P.up=(t,k=1,w=.25,q=11)=>{P.aL.rotation.z=-2.55*k-w*k*sin(t*q);P.aR.rotation.z=2.55*k+w*k*sin(t*q);return P};
 P.fwd=(k,l=k,z=0)=>{P.aL.rotation.set(-l,0,z);P.aR.rotation.set(-k,0,-z);return P};
 P.sq=k=>{g.scale.set(o.h*(1+k*.5),o.h*(1-k),o.h*(1+k*.5));return P};
 return P}
const LOOKt=()=>E.LOOK.ft;
export const tilt=(m,x=0,y=0,z=0)=>{m.rotation.set(x,y,z);return m};
const skirt=(W,D)=>{const s=new THREE.Shape(),a=W/2+.01,b=W/2+.13,r=.05;s.moveTo(-a,.1);s.lineTo(a,.1);s.lineTo(b,-.44+r);s.quadraticCurveTo(b+.01,-.46,b-r,-.46);s.lineTo(-b+r,-.46);s.quadraticCurveTo(-b-.01,-.46,-b,-.44+r);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:D+.02,bevelEnabled:true,bevelSize:.04,bevelThickness:.05,bevelSegments:4,steps:1});g.translate(0,0,-D/2-.01);return g};

// ---- the cast
const SK=['#f2c39c','#9a6340','#e3a87c','#80502f','#fad3b4','#b87c50'],HK=['#6b4630','#2a1c17','#4a2d1c','#241a17','#d8702e','#3a241a'];
export const kael=(o={})=>toy({skin:'#8d5a3b',blushC:'214,84,60',blush:.38,style:'locs',iris:['#a8620f','#f0a92e','#c03a2c'],shirt:'#a9a7a2',trim:'#7f7c76',tunic:1,vneck:1,belt:'#7a4d2c',pants:'#574a40',shoe:'#3d2a1f',bulk:1.12,h:1.14,browW:.013,browC:'#120c0a',mouthC:'#1a0c0a',...o});
export const darius=(o={})=>toy({skin:'#7d4c33',blushC:'214,84,60',blush:.3,style:'crop',hair:'#2a2220',beard:'#2f2624',scar:'#a8705a',shirt:'#8a5230',trim:'#d8b070',tunic:1,belt:'#4a2f20',buckle:'#c8ccd4',pants:'#3a3230',shoe:'#2c201a',pauldron:'#9aa6b8',bandage:1,bulk:1.22,h:1.14,my:-.13,browW:.02,browC:'#1a1412',brow:'flat',mouthC:'#e8b8a0',...o});
export const amara=(o={})=>toy({skin:'#99633f',blushC:'230,92,70',blush:.42,style:'bun',hair:'#241814',lash:1,shirt:'#d8644a',trim:'#f4d9a8',dress:'#b84a38',apron:'#fbeccb',pants:'#99633f',shoe:'#6a3a28',h:1.02,...o});
export const halden=(o={})=>toy({skin:'#f4c29a',blush:.6,style:'bald',hair:'#a86a34',mous:'#a86a34',shirt:'#7a3aa0',trim:'#f0bd3e',buttons:'#f6cc50',fur:'#fff3dc',belt:'#f0bd3e',buckle:'#fff3dc',tunic:1,pants:'#40284f',shoe:'#2c1c30',hat:'merchant',hatC:'#5d2c80',bulk:1.2,fat:1.45,h:1.0,my:-.13,browC:'#7a4a22',browW:.015,...o});
export const elara=(o={})=>toy({skin:'#f3c8a4',style:'long',hair:'#f0c860',lash:1,shirt:'#2b2844',trim:'#dfe5f2',strips:1,collar:1,badge:1,dress:'#2b2844',hem:'#dfe5f2',belt:'#dfe5f2',cape:'#3a3560',pants:'#2b2844',shoe:'#1c1a2c',h:1.06,browC:'#8a6420',brow:'flat',...o});
const PAL=[['#e8a13c','#7a4a2c'],['#4fa36a','#2f5c48'],['#d8584a','#6a3434'],['#5a8fd8','#33476e'],['#b06ac0','#54386a'],['#e6c95a','#6b5a34'],['#48b0ac','#2c5a66'],['#ef8a72','#7a4438']],ST=['swoop','long','curly','bun','crop','puffs','bald','swoop'];
export const villager=(i,o={})=>{const sk=(i*5+1)%6,st=ST[i%8],w=['long','bun','puffs'].includes(st),c=PAL[i%8];return toy({skin:SK[sk],hair:i%8===1&&sk===0?'#e0b050':HK[sk],style:st,shirt:c[0],trim:'#f4e6c8',pants:c[1],dress:w?c[1]:null,lash:w?1:0,belt:w?null:'#6b4630',tunic:!w,vneck:!w,shoe:'#54382a',h:.94+.04*(i%3),mous:i%8===6?'#e8e2d6':null,...o})};
export const hunter=(i,o={})=>toy({skin:SK[(i*3+2)%6],hair:HK[(i*3+2)%6],style:['crop','swoop','bald','long'][i%4],beard:i%3===1?HK[(i*3+2)%6]:null,shirt:['#6f7f4a','#9a6a3c','#5c7488'][i%3],trim:'#d8c090',tunic:1,belt:'#4a2f20',pants:'#4a3c34',shoe:'#2f221b',pauldron:'#9aa6b8',bulk:1.08,h:1.03+.03*(i%2),...o});
export const guard=(i,o={})=>toy({skin:SK[(i*3)%6],hair:'#3a2a20',style:'helm',shirt:'#39406a',trim:'#e0ac3f',pants:'#272b48',shoe:'#1d1f30',belt:'#e0ac3f',pauldron:'#aeb8c8',collar:1,h:1.05,brow:'flat',...o});

// ---------------------------------------------------------------- the monster
export function boar(o={}){const c=tm(o.body||'#a8714c'),d=tm(o.dark||'#7a4c34'),s=o.s||1,g=grp(),b=grp(0,1.15,0);g.add(b);b.add(B(2.3,1.9,3.4,c,0,.15,-.3,.62),B(2.0,1.6,1.3,c,0,0,-1.7,.55));
 const H=grp(0,.12,1.75);b.add(H);H.add(B(1.7,1.45,1.35,c,0,0,0,.42),B(1.0,.74,.55,'#f0a08a',0,-.24,.72,.2));for(const q of[-1,1])H.add(sph(.115,'#7a3a34',q*.2,-.22,.985,.75,1.15,.4),tilt(sph(1,d,q*.68,.72,-.05,.24,.36,.12),-.15,0,-q*.45),tilt(sph(1,'#f0a08a',q*.68,.7,.03,.14,.24,.08),-.15,0,-q*.45));
 // tusks: right one whole, left one snapped
 const iv='#fff6de';H.add(tilt(cap(.13,.34,iv,.62,-.22,.74),.35,0,-.6),tilt(cap(.1,.32,iv,.82,.12,.86),.1,0,-.05),sph(.08,iv,.83,.34,.87));H.add(tilt(cap(.13,.2,iv,-.6,-.26,.74),.35,0,.6));for(let i=0;i<3;i++)H.add(tilt(mesh(new THREE.ConeGeometry(.055,.14,5),tm(iv),-.72+i*.045,-.06+(i%2)*.03,.8+(i-1)*.05),0,0,.4-i*.3));
 if(o.iron!==0){const m=tm('#a7b4c6',{r:.32});for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)b.add(tilt(B(.86,.2,.92,m,j*.76,1.08-abs(j)*.22,.95-i*.86,.09),.16,0,-j*.42));H.add(tilt(B(1.05,.17,.72,m,0,.76,-.05,.08),.12))}else for(let i=0;i<6;i++)b.add(tilt(sph(1,d,0,1.12,1-i*.55,.16,.26,.34),-.4));
 b.add(tilt(cap(.06,.4,d,0,.5,-2.42),.9));const L=[];for(const q of[-1,1])for(const z of[.85,-1.55]){const l=grp(q*.78,-.55,z,B(.56,.85,.6,c,0,-.3,0,.16),B(.58,.2,.62,d,0,-.68,.02,.08));b.add(l);L.push(l)}
 const cv=document.createElement('canvas');cv.width=620;cv.height=300;const cx=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const f=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.6),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.5,depthWrite:false}));f.position.set(0,.22,.69);H.add(f);
 const P={g,b,H,L};P.face=k=>{if(P.k===k)return P;P.k=k;cx.clearRect(0,0,620,300);cx.lineCap='round';cx.strokeStyle='#1b1310';cx.lineWidth=17;for(const s of[-1,1]){const x=310+s*170,y=150;if(k==='dead'){cx.beginPath();cx.moveTo(x-34,y-34);cx.lineTo(x+34,y+34);cx.moveTo(x-34,y+34);cx.lineTo(x+34,y-34);cx.stroke()}else if(k==='sleep'){cx.beginPath();cx.arc(x,y-10,40,.12*PI,.88*PI);cx.stroke()}else{cx.fillStyle='#1b1310';cx.beginPath();cx.ellipse(x,y,30,44,0,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.ellipse(x+9,y-18,11,13,0,0,TAU);cx.fill();cx.beginPath();cx.moveTo(x-s*44,y-40);cx.lineTo(x+s*36,y-72);cx.stroke()}}tx.needsUpdate=true;return P};P.face('dead');
 P.at=(x,z,ry=0,y=0)=>{g.position.set(x,y,z);g.rotation.set(0,ry,0);return P};
 // lying on its belly, legs out to the sides
 P.lie=()=>{b.position.y=.82;b.rotation.z=.03;H.rotation.set(.12,.08,.1);H.position.y=-.02;L.forEach((l,i)=>{l.rotation.set(0,0,(i<2?-1:1)*1.15);l.position.y=-.42});return P};P.lie();g.scale.setScalar(s);return P}
export function pony(c='#7a4a30',mane='#3a2418',cloth){const g=grp(),b=grp(0,1.02,0);g.add(b);b.add(B(.78,.76,1.6,c,0,.1,0,.24));if(cloth)b.add(B(.84,.5,.8,cloth,0,.2,-.05,.14),B(.86,.07,.82,'#f0bd3e',0,-.02,-.05,.03));const H=grp(0,.4,.72);b.add(H);H.add(tilt(B(.42,.9,.44,c,0,.2,0,.16),.35),B(.46,.44,.72,c,0,.68,.32,.17),B(.4,.3,.24,'#e8c0a0',0,.6,.66,.11));for(let i=0;i<5;i++)H.add(sph(.14,mane,0,.92-i*.2,.02-i*.12,.7,1,1));for(const s of[-1,1])H.add(sph(1,c,s*.15,.96,.12,.07,.14,.06),sph(.05,INK,s*.235,.75,.42,.4,1.3,.9),sph(.017,'#fff',s*.252,.78,.44),sph(.025,'#7a4a3a',s*.1,.62,.78));b.add(tilt(cap(.1,.5,mane,0,.05,-.95),.5));const L=[];for(const s of[-1,1])for(const z of[.55,-.55]){const l=grp(s*.24,-.2,z,B(.27,.62,.3,c,0,-.26,0,.08),B(.29,.18,.33,mane,0,-.62,.01,.06));b.add(l);L.push(l)}
 const P={g,b,H};P.at=(x,z,ry=0)=>{g.position.set(x,0,z);g.rotation.y=ry;return P};P.trot=(t,s=0,q=11,a=.6)=>{L.forEach((l,i)=>l.rotation.x=a*sin(t*q+s+(i===0||i===3?0:PI)));b.position.y=1.02+.05*abs(sin(t*q+s));H.rotation.x=.08*sin(t*q+s);return P};return P}

// ---------------------------------------------------------------- world
export const SKY={day:{top:'#2f86dc',mid:'#7cc0f2',bot:'#dff0fb',fog:'#cfe8f6',near:40,far:170,hemi:['#e4f2ff','#9aa860',1.0],sun:['#fff0d2',3.1,[-8,13,10]]},
 gold:{top:'#4a86d0',mid:'#f0c08a',bot:'#ffd9a0',fog:'#f6cfa0',near:36,far:150,hemi:['#ffe6cc','#9a8050',.95],sun:['#ffc27a',3.3,[9,7,10]]},
 dusk:{top:'#3a3f8c',mid:'#c8709a',bot:'#ffae7a',fog:'#d890a0',near:34,far:140,hemi:['#d8c4f0','#7a5a60',.95],sun:['#ffa878',2.5,[9,6,10]]},
 night:{top:'#101a48',mid:'#2c3f86',bot:'#6a6ab0',fog:'#3a4684',near:24,far:110,hemi:['#a8b8f4','#4a4468',.95],sun:['#b8c8ff',1.7,[-7,12,9]],stars:220}};
export class Set extends Stage{
 constructor(k='day',o={}){super({...SKY[k],span:13,...o});const s=this.sun;s.shadow.mapSize.set(2048,2048);s.shadow.bias=-.0004;s.shadow.normalBias=.03;s.shadow.radius=2;this.scene.environment=E.LOOK.env;this.scene.environmentIntensity=o.env??.42;const r=this.rim=new THREE.DirectionalLight(o.rim||'#cfe4ff',o.rimI??.9);r.position.set(-s.position.x*.8,7,-12);this.scene.add(r,r.target);this.sky.geometry.computeBoundingSphere();if(k!=='night'&&!o.noCloud)this.clouds()}
 clouds(n=8){const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#dfeaff',emissiveIntensity:.35,fog:false}),L=[];for(let i=0;i<n;i++){const x=(hash(i*3)-.5)*150,y=17+hash(i*5)*26,z=-78-hash(i*7)*20,s=2.6+hash(i*11)*2.6;for(let j=0;j<6;j++)L.push([x+(j-2.5)*s*.95,y+(hash(i*9+j)*.5)*s,z,s*(1.05-abs(j-2.5)*.16)*1.25,s*(.62-abs(j-2.5)*.08),s*.7])}const q=this.inst(sphG,m,L,false);if(q)q.castShadow=false}
 ground(a='#7ec24c',b,o={}){const g=new THREE.Mesh(new THREE.PlaneGeometry(420,420),pm(o.floor||'#86c653',{r:.95}));g.rotation.x=-PI/2;g.receiveShadow=true;this.add(g);return g}
 path(w=5.4,c='#e6c690',len=70,z=-20){const p=B(w,.12,len,c,0,-.02,z,.05,{r:.95});p.castShadow=false;this.add(p);const L=[];for(let i=0;i<60;i++)for(const s of[-1,1])L.push([s*(w/2+.05),.05,z+len/2-i*1.15-hash(i)*.3,.34+hash(i+s)*.16,.18,.5,hash(i*3+s)*.5]);this.inst(rb(1,1,1,.22),pm('#cfc3b2'),L)}
 trees(list,c='#5cb544',c2='#7acb52',t='#8a5a38'){const A=[],B2=[],T=[];list.forEach(([x,z,s],i)=>{T.push([x,s*.8,z,.2*s,1.7*s,.2*s]);const L=i%3?A:B2;L.push([x,s*2.5,z,1.05*s,1.0*s,1.05*s],[x-.72*s,s*2.0,z+.1,.72*s,.68*s,.72*s],[x+.72*s,s*2.05,z-.05,.74*s,.7*s,.74*s],[x+.1*s,s*1.95,z+.6*s,.7*s,.62*s,.66*s],[x+.15*s,s*3.2,z,.68*s,.62*s,.68*s])});this.inst(new THREE.CylinderGeometry(.8,1.1,1,12),pm(t),T);this.inst(sphG,pm('#58ad42',{r:.8}),A);if(B2.length)this.inst(sphG,pm('#76c850',{r:.8}),B2)}
 bushes(L,c='#4fa644'){this.inst(sphG,pm(c,{r:.8}),L.flatMap(([x,z,s])=>[[x,s*.35,z,s*.55,s*.5,s*.5],[x+s*.42,s*.26,z+.05,s*.4,s*.36,s*.4],[x-s*.4,s*.28,z,s*.42,s*.38,s*.4]]))}
 // little sphere puffs that swell and vanish
 poof(t0,p,{n:N=9,s=.4,c='#fff',life=.7,up=.6,r=1.2,seed=1}={}){const m=[...Array(N)].map((_,i)=>{const q=sph(1,c,0,0,0,1,1,1,{r:.95});q.castShadow=false;this.add(q);return q}),R=rng(seed),D=m.map(()=>[(R()-.5)*2,R(),(R()-.5)*2,.5+R()*.6]);this.fx.push(t=>{const k=(t-t0)/life;m.forEach((q,i)=>{const on=k>=0&&k<1;q.visible=on;if(!on)return;const[a,b,c2,z]=D[i],e=out(k);q.position.set(p.x+a*r*e,p.y+(b*up+.1)*e,p.z+c2*r*e);q.scale.setScalar(max(.001,s*z*sin(PI*pow(k,.55))))})})}
 confetti(t0,p,{n=50,c=['#ffd24a','#ff7a5a','#6ac8ff','#8ae07a','#ff9ad8'],s=.09,v=4}={}){const m=[...Array(n)].map((_,i)=>this.add(B(s,s*1.4,.015,c[i%c.length],0,0,0,.005)));this.fx.push(t=>{const u=t-t0;m.forEach((q,i)=>{q.visible=u>0;if(u<=0)return;const a=hash(i)*TAU,w=v*(.4+.6*hash(i*3)),k=1-Math.exp(-1.8*u);q.position.set(p.x+cos(a)*w*.55*k,max(.03,p.y+w*k*.75-1.1*u*u*.8),p.z+sin(a)*w*.4*k);q.rotation.set(u*7+i,u*5+i*2,i)})})}
 drift(n=26,c='#ff9ec4',area=[12,6,14]){const m=[...Array(n)].map(()=>{const q=this.add(B(.1,.13,.015,c,0,0,0,.006));q.castShadow=false;return q});this.fx.push(t=>m.forEach((q,i)=>{q.position.set(((hash(i)*area[0]+t*.7)%area[0])-area[0]/2,((hash(i*3)*area[1]-t*.55+area[1]*9)%area[1]),(hash(i*7)-.7)*area[2]);q.rotation.set(t*2+i,t*1.4+i*2,i)}))}
}
// a timber cottage with real toy detail
export function cottage(S,x,z,ry,i,{lit=0,s=1}={}){const g=S?S.add(grp(x,0,z)):grp();g.rotation.y=ry;g.scale.setScalar(s);const wall=['#fbeac8','#f6d9b0','#ffe6cf','#e8f0d8','#dfeaf4'][i%5],roof=['#d8553c','#3f8f9c','#c8803a','#6a9a48','#a8506a'][i%5],W=3.9,wood='#8a5534';
 g.add(B(W+.2,.7,3.7,'#b8b0a8',0,.32,0,.12),B(W,2.1,3.5,wall,0,1.6,0,.07));for(const q of[-1,1])g.add(B(.2,2.1,.16,wood,q*(W/2-.08),1.6,1.74,.04));g.add(B(W+.06,.18,.18,wood,0,.7,1.76,.04),B(W+.06,.18,.18,wood,0,2.62,1.76,.04));
 const sh=new THREE.Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(0,1.75);sh.closePath();const gb=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:3.4,bevelEnabled:false}),pm(wall));gb.position.set(0,2.6,-1.7);gb.castShadow=gb.receiveShadow=true;g.add(gb);
 for(const q of[-1,1]){const r=grp(q*W*.27,3.42,0);r.rotation.z=-q*.735;for(let k=0;k<5;k++)r.add(B(.66,.15,4.3,roof,q*(-1.2+k*.6),.05-(k%2)*.0+.02*(5-k),0,.06));g.add(r)}g.add(B(.3,.22,4.36,roof,0,4.42,0,.09),B(.2,.5,.12,wood,0,3.35,1.74,.03));
 g.add(B(1.05,1.7,.14,wood,-.8,1.2,1.76,.05),B(.84,1.52,.12,['#b8402e','#2f7f86','#5a8a3a','#c88a2e','#6a4a9a'][i%5],-.8,1.14,1.8,.05),sph(.05,'#f6cc50',-.5,1.15,1.89),B(1.3,.16,.6,'#c0b8ae',-.8,.12,2.05,.05));
 const gl=lit?pm('#ffe08a',{e:'#ffb83a',i:.9}):pm('#a8dcf6',{r:.2});g.add(B(1.02,1.02,.12,'#fffaf0',.9,1.72,1.76,.04),B(.82,.82,.08,gl,.9,1.72,1.81,.02),B(.06,.84,.1,'#fffaf0',.9,1.72,1.84,.02),B(.84,.06,.1,'#fffaf0',.9,1.72,1.84,.02),B(1.14,.22,.3,wood,.9,1.1,1.92,.05));for(let k=0;k<5;k++)g.add(sph(.105,['#ff6a7a','#ffd24a','#ff9ad0'][(k+i)%3],.48+k*.21,1.26,1.94));for(const q of[-1,1])g.add(B(.26,1.0,.08,['#3f8f9c','#d8553c','#3f8f9c','#c8803a','#3f8f9c'][i%5],.9+q*.68,1.72,1.79,.03));
 if(lit){const q=glow('#ffb84a',2.4,.3);q.position.set(.9,1.72,2);g.add(q)}g.add(B(.62,1.6,.62,'#c88a70',1.05,4.0,-.7,.06),B(.76,.18,.76,'#b0a8a0',1.05,4.8,-.7,.05));return g}
export function gate(S,z=-17){const L=[],C=[];for(let x=-34;x<=34;x+=.72){if(abs(x)<3.5)continue;const h=3.3+hash(x*3)*.45;L.push([x,h/2,z,.36,h,.36]);C.push([x,h+.24,z,.36,.62,.36])}S.inst(new THREE.CylinderGeometry(1,1,1,12),pm('#a8703f'),L);S.inst(new THREE.ConeGeometry(1,1,12),pm('#c0884e'),C);for(const s of[-1,1]){S.add(B(1.3,5.6,1.3,'#8f5a34',s*3.7,2.8,z,.14),B(1.8,.4,1.8,'#7a4a2a',s*3.7,5.7,z,.12),mesh(new THREE.ConeGeometry(1.35,1.3,4).rotateY(PI/4),pm('#d8553c'),s*3.7,6.5,z));const f=B(.95,1.6,.06,'#3f6fc0',s*3.7,3.6,z+.7,.02);S.add(f,sph(.22,'#ffd24a',s*3.7,3.8,z+.74,1,1,.2))}S.add(B(8.4,.7,.9,'#7a4a2a',0,5.0,z,.12),B(3,.9,.16,'#f0d8a0',0,5.05,z+.5,.08))}
export function village(S,{lit=0,z=-17,rows=3,x=6.6}={}){S.ground();S.path();for(let i=0;i<rows;i++){cottage(S,-x,1.5-i*6,PI/2-.12,i,{lit});cottage(S,x,-.8-i*6,-PI/2+.12,i+3,{lit})}gate(S,z);const F=[];for(let i=0;i<12;i++)F.push(i);F.forEach(i=>{const p=B(60,.16,2.6,['#f0c94a','#8ccc56','#e0b040'][i%3],0,0,z-6-i*3,.05,{r:.95});p.castShadow=false;S.add(p)});for(const[a,b,k,h,c]of[[-34,-80,34,13,'#7cc264'],[14,-92,40,17,'#6cb85e'],[52,-80,30,12,'#8acb68'],[-78,-86,34,15,'#6cb85e'],[92,-88,34,16,'#7cc264']])S.add(sph(1,c,a,-3,b,k,h,14,{r:.95}));
 const T=[];const r=rng(5);for(let i=0;i<34;i++){const s=r()>.5?1:-1,a=s*(12+r()*22),b=z+15-r()*34;T.push([a,b,.9+r()*.5])}S.trees(T);S.bushes([[-4.2,4.6,.8],[4.3,2.6,.9],[-4.3,-3.6,.8],[4.2,-6.4,.8],[-4.2,-9.8,.9],[4.4,-12.4,.8]]);for(const[a,b,k]of[[-3.7,-1.2,0],[3.8,-3.6,1],[3.7,5.2,0]]){if(k)S.add(barrel(a,b),barrel(a+.1,b-.95));else S.add(crate(a,b,.8),crate(a+.1,b-.05,.6,.82))}}
export const crate=(x,z,s=.8,y=0)=>{const g=grp(x,y+s/2,z,B(s,s,s,'#c8904e',0,0,0,.06));for(const q of[-1,1])g.add(B(s+.04,.12*s,s+.04,'#a06a34',0,q*s*.42,0,.03),B(.12*s,s,s+.05,'#a06a34',q*s*.42,0,0,.03));g.rotation.y=hash(x*z)*.4;return g};
export const barrel=(x,z)=>grp(x,0,z,sph(1,'#b87a42',0,.5,0,.44,.6,.44),mesh(new THREE.CylinderGeometry(.36,.36,.06,20),pm('#d8a060'),0,1.0,0),...[.25,.75].map(y=>{const m=mesh(new THREE.TorusGeometry(.415,.035,8,24),pm('#6a6e78',{r:.35}),0,y,0);m.rotation.x=PI/2;return m}));
const wheel=(r=.62,c='#8a5534')=>{const g=grp(0,0,0);const t=mesh(new THREE.TorusGeometry(r,.1,10,28),pm(c));g.add(t,sph(.14,'#e0ac3f',0,0,0));for(let i=0;i<4;i++)g.add(tilt(B(.09,r*2,.09,'#c08a50',0,0,0,.03),0,0,i*PI/4));const w=grp(0,0,0,g);g.rotation.y=PI/2;w.spin=a=>{g.children.forEach(()=>0);t.rotation.z=a;g.rotation.set(0,PI/2,0);g.rotateZ(-a)};return w};
export function sledge(){const g=grp(0,0,0,B(3.6,.28,6,'#b87a42',0,.72,0,.08));for(let i=0;i<7;i++)g.add(B(3.7,.07,.12,'#94602f',0,.88,-2.6+i*.87,.02));g.w=[];for(const s of[-1,1]){g.add(B(.16,.4,6,'#94602f',s*1.76,1.0,0,.06));for(const z of[-1.9,1.9]){const w=wheel(.58);w.position.set(s*1.98,.6,z);g.add(w);g.w.push(w)}}g.roll=a=>g.w.forEach(w=>w.spin(a));return g}
export function merchantWagon({open=0}={}){const g=grp(0,0,0,B(2.7,.32,4.2,'#4f2f6a',0,.92,0,.1),B(2.6,2.1,4,'#8440ac',0,2.1,0,.16),B(2.9,.24,4.3,'#f0bd3e',0,3.2,0,.1),B(2.72,.14,4.12,'#f0bd3e',0,1.16,0,.05));for(let i=0;i<5;i++)g.add(B(.58,.1,1.1,i%2?'#fff3dc':'#b05ad8',(i-2)*.56,2.98,2.45,.04));g.w=[];for(const s of[-1,1])for(const z of[-1.35,1.35]){const w=wheel(.62,'#f0bd3e');w.position.set(s*1.46,.7,z);g.add(w);g.w.push(w)}g.roll=a=>g.w.forEach(w=>w.spin(a));
 g.add(B(2.1,1.6,.12,open?'#0f3a5c':'#5d2c80',0,2.05,1.98,.05));if(open){for(const a of[-.55,0,.55])g.add(steak(a,1.95,2.12,.8));for(const[a,b]of[[-.8,2.68],[-.4,2.72],[0,2.68],[.4,2.72],[.8,2.68]])g.add(mesh(new THREE.ConeGeometry(.07,.32,8).rotateX(PI),pm('#d8f6ff',{e:'#6ad0ff',i:.5,r:.15}),a,b-.12,2.1));g.add(B(2.0,.1,.3,'#d8f6ff',0,1.32,2.12,.04,{e:'#6ad0ff',i:.4}))}else g.add(sph(.09,'#f0bd3e',.7,2.05,2.08));return g}
export const steak=(x,y,z,s=1)=>{const g=grp(x,y,z,sph(1,'#d8483e',0,0,0,.24,.3,.1),sph(1,'#ffe3d4',0,.02,-.015,.275,.335,.09),B(.1,.24,.08,'#fff3dc',0,.36,0,.04));g.scale.setScalar(s);return g};
export function royalCoach(){const g=grp(),gd=pm('#f0bd3e',{r:.3});g.add(B(2.3,2.1,2.9,'#2f2b52',0,2.05,0,.3),B(2.5,.2,3.1,gd,0,3.1,0,.09),sph(1,'#2f2b52',0,3.1,0,1.05,.5,1.3),sph(.2,gd,0,3.72,0),B(2.42,.14,3.02,gd,0,1.05,0,.05),B(1.1,1.0,.1,'#ffeebc',0,2.3,1.42,.05,{e:'#ffd070',i:.4}),B(1.24,.1,.12,gd,0,1.75,1.45,.04),B(1.7,.7,.8,'#2f2b52',0,1.2,1.8,.14));for(const s of[-1,1])g.add(B(.1,.9,1.1,'#ffeebc',s*1.14,2.3,0,.04,{e:'#ffd070',i:.4}));g.w=[];for(const s of[-1,1])for(const z of[-1,1.05]){const w=wheel(.7,'#f0bd3e');w.position.set(s*1.36,.78,z);g.add(w);g.w.push(w)}g.roll=a=>g.w.forEach(w=>w.spin(a));g.p=[-.6,.6].map(x=>{const p=pony('#5a3a2c','#241a18','#c8364a');p.at(x,3.7);g.add(p.g);return p});return g}
export function crystal(S,x=0,z=0,y=0){const g=S.add(grp(x,y,z,B(1.0,.26,1.0,'#8f8ab8',0,.12,0,.08),B(.66,.62,.66,'#a8a4cc',0,.5,0,.09),B(.86,.13,.86,'#f0bd3e',0,.84,0,.05,{r:.3})));const m=new THREE.MeshStandardMaterial({color:'#dff2ff',roughness:.12,emissive:'#8ac8ff',emissiveIntensity:.25,flatShading:true});const c=mesh(new THREE.OctahedronGeometry(.36),m,0,1.34,0);c.scale.set(.85,1.35,.85);const q=glow('#9ad0ff',1.5,.2);q.position.y=1.34;g.add(c,q);Object.assign(g,{c,m,q});S.fx.push(t=>{c.rotation.y=t*.8;c.position.y=1.34+.03*sin(t*2.4)});return g}
export function hall(S){S.ground('',0,{floor:'#c08a52'});const L=[];for(let i=0;i<16;i++)for(let j=0;j<7;j++)L.push([(j-3)*2.1,.01,7-i*1.15,2.06,.1,1.1]);const f=S.inst(rb(1,1,1,.03),pm('#d8a066',{r:.7}),L);S.add(B(16,8,.4,'#fbe6c0',0,4,-8,.05));for(const s of[-1,1])S.add(B(.4,8,18,'#f6dcae',s*7.4,4,0,.05));for(const x of[-7,-3.5,3.5,7])S.add(B(.5,8,.5,'#9a5f38',x,4,-7.7,.1));S.add(B(16,.5,.6,'#9a5f38',0,6.3,-7.6,.1),B(16,.9,.5,'#b87848',0,.45,-7.7,.08));for(const x of[-5.2,5.2]){S.add(B(1.7,2.7,.2,'#fffaf0',x,3.4,-7.72,.1),B(1.4,2.4,.12,'#bfe6fb',x,3.4,-7.62,.05,{e:'#a8dcff',i:.45}),B(.1,2.4,.16,'#fffaf0',x,3.4,-7.56,.03),B(1.4,.1,.16,'#fffaf0',x,3.4,-7.56,.03))}for(const x of[-1,1]){S.add(B(1.5,3.4,.08,'#3f6fc0',x*1.75,3.7,-7.66,.03),B(1.5,.14,.1,'#f0bd3e',x*1.75,2.05,-7.63,.03),sph(.36,'#ffd24a',x*1.75,4.0,-7.6,1,1,.15))}
 for(let i=0;i<4;i++)S.add(B(15,.45,.45,'#9a5f38',0,7.1,5-i*3.6,.1));for(const s of[-1,1])for(let i=0;i<3;i++)S.add(B(2.2,.16,.6,'#b87848',s*5.2,.62,1-i*2.4,.06),B(.18,.6,.5,'#9a5f38',s*5.2-.8,.3,1-i*2.4,.04),B(.18,.6,.5,'#9a5f38',s*5.2+.8,.3,1-i*2.4,.04))}
export function room(S,{night=1,wall='#8fb8d8'}={}){S.ground('',0,{floor:'#b87a48'});for(let i=0;i<11;i++)S.add(B(9,.1,.92,i%2?'#d09a62':'#c48c54',0,.0,4.6-i*.94,.03));S.add(B(9.4,6.4,.3,wall,0,3.2,-3.3,.05),B(.3,6.4,10,wall,-4.5,3.2,0,.05),B(.3,6.4,10,wall,4.5,3.2,0,.05),B(9.2,.4,.14,'#fff6e4',0,.22,-3.1,.04));
 S.add(B(1.9,1.9,.16,'#fffaf0',-2.2,2.75,-3.1,.06),B(1.6,1.6,.1,night?'#26397c':'#a8dcf6',-2.2,2.75,-3.02,.03,night?{e:'#24377e',i:.5}:{e:'#9ad8ff',i:.3}),B(.1,1.6,.14,'#fffaf0',-2.2,2.75,-2.98,.02),B(1.6,.1,.14,'#fffaf0',-2.2,2.75,-2.98,.02),B(2.1,.14,.34,'#c48c54',-2.2,1.74,-3.0,.04));if(night)S.add(sph(.17,'#fff3c0',-1.85,3.1,-2.96,1,1,.2,{e:'#ffe9a0',i:.8}));for(const s of[-1,1])for(let i=0;i<3;i++)S.add(B(.2,2.3,.16,'#e86a5a',-2.2+s*(1.02+i*.17),2.75,-2.94+(i%2)*.04,.07));
 for(const y of[2.2,3.05]){S.add(B(2.2,.12,.5,'#b87848',2.3,y,-2.95,.04));for(let i=0;i<5;i++)S.add(i%2?sph(.15,['#f0bd3e','#e86a5a','#6ab88a'][(i+(y>3))%3],1.5+i*.4,y+.2,-2.95,1,1.15,1):B(.24,.36,.24,['#6a9ad8','#e86a5a','#8a6ac0'][(i+(y>3))%3],1.5+i*.4,y+.24,-2.95,.06))}}
export function table(S,{x=0,z=0,w=2.8,c='#c88a50'}={}){S.add(B(w,.16,1.3,c,x,.98,z,.06));for(const a of[-1,1])for(const b of[-1,1])S.add(B(.2,.92,.2,'#a06a38',x+a*(w/2-.2),.46,z+b*.45,.05))}
const coinG=new THREE.CylinderGeometry(.085,.085,.032,22);
export const coin=(x=0,y=0,z=0,s=1)=>{const m=mesh(coinG,pm('#ffcf3f',{r:.28,e:'#b87a08',i:.18}),x,y,z);m.scale.setScalar(s);return m};
export const stack=(n,x,y,z,s=1)=>{const g=grp(x,y,z);for(let i=0;i<n;i++)g.add(coin((hash(i+x*9)-.5)*.016,(.017+i*.034)*s,(hash(i*3)-.5)*.016,s));return g};
export function lantern(x,y,z){const g=grp(x,y,z,B(.22,.05,.22,'#4a3a34',0,.17,0,.02),B(.17,.27,.17,'#ffe09a',0,0,0,.05,{e:'#ffb63a',i:1.1}),B(.22,.05,.22,'#4a3a34',0,-.16,0,.02));const q=glow('#ffb84a',1.6,.35);g.add(q);return g}
export function hourglass(){const gl=pm('#e6f6ff',{r:.1,op:.45}),g=grp(0,0,0,B(.34,.05,.34,'#c88a3a',0,.27,0,.02),B(.34,.05,.34,'#c88a3a',0,-.27,0,.02),sph(.13,gl,0,.13,0,1,1.05,1),sph(.13,gl,0,-.13,0,1,1.05,1));for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])g.add(cap(.014,.48,'#f0bd3e',a*.13,0,b*.13));const u=sph(.1,'#ffb84a',0,.1,0,1,.7,1),d=sph(.1,'#ffb84a',0,-.17,0,1,.6,1),j=cap(.01,.14,'#ffb84a',0,-.04,0);g.add(u,d,j);g.set=k=>{u.scale.set(.1*(1-k*.7),.07*(1-k)+.001,.1*(1-k*.7));d.scale.set(.1,.09*k+.02,.1)};g.set(.6);return g}
export function plate(){const tx=E.canvasTex(1024,640,(g,W,H)=>{const a=g.createLinearGradient(0,0,W,H);a.addColorStop(0,'#ffe07a');a.addColorStop(.5,'#ffc93a');a.addColorStop(1,'#ffdf80');g.fillStyle=a;g.fillRect(0,0,W,H);g.strokeStyle='#b8780c';g.lineWidth=16;g.beginPath();g.roundRect(44,44,W-88,H-88,46);g.stroke();g.fillStyle='#8a5406';g.textAlign='center';g.textBaseline='middle';g.font='124px Rd';g.fillText('KAEL DRAVEN',W/2,250);g.font='72px Rd';g.fillText('LESSER NOBLE',W/2,390);g.font='48px Rd';g.fillText('initial apprentice',W/2,495)});const g=grp(0,0,0,B(1,.64,.08,'#f0b428',0,0,0,.04,{r:.3}));const m=new THREE.Mesh(new THREE.PlaneGeometry(.93,.57),new THREE.MeshStandardMaterial({map:tx,roughness:.35}));m.position.z=.042;g.add(m);return g}
export const flies=(S,x,y,z,n=14,r=1.3)=>{const F=[...Array(n)].map(()=>{const f=grp(0,0,0,sph(.045,'#2a2430'),sph(.04,'#e8f2ff',-.04,.035,0,1,.4,.7),sph(.04,'#e8f2ff',.04,.035,0,1,.4,.7));S.add(f);return f});S.fx.push(t=>F.forEach((f,i)=>{const a=t*(2.4+hash(i)*3)+i*2;f.position.set(x+sin(a)*r*(.5+hash(i*3)*.6),y+sin(a*1.7+i)*.45+hash(i)*.6,z+cos(a*.9)*r*.7)}));return F};
// wobbly green stink lines, drawn as fat toy squiggles
export const stink=(S,x,y,z,n=4,w=1.4,h=1.2)=>{const c=pm('#a8d838',{r:.6}),L=[...Array(n)].map((_,i)=>[...Array(9)].map((_,j)=>S.add(sph(.05,c,0,0,0))));S.fx.push(t=>L.forEach((l,i)=>l.forEach((m,j)=>{const u=j/8,p=(t*.5+i*.31)%1;m.position.set(x+(i/(max(1,n-1))-.5)*w+.1*sin(u*7+t*5+i),y+u*h*.55+p*h*.5,z);m.scale.setScalar(.055*sin(PI*clamp(u*.9+.08))*sin(PI*p)+.0005)})));return L.flat()};
export function shroud(x,z,ry=0,c='#efe6d6'){const g=grp(x,0,z,B(1.05,.14,2.3,'#a8703f',0,.16,0,.05),B(.8,.3,1.1,c,0,.36,.0,.14),sph(.23,c,0,.38,-.82,1,.85,1),B(.62,.24,.9,c,0,.33,.6,.11),B(.84,.07,.12,'#c8364a',0,.5,-.15,.03));g.rotation.y=ry;for(const s of[-1,1])g.add(sph(.075,['#ffd24a','#ff9ad0'][s>0?1:0],s*.12,.56,.1),sph(.06,'#fff',0,.55,.2));return g}
