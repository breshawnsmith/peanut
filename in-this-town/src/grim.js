// The sleepless look. In this town nobody may rest their eyes, and it shows: bloodshot eyeballs, sunken sockets, grey skin, hair in real strands.
import * as E from './engine.js';
const {THREE,PI,TAU,sin,cos,abs,max,min,floor,clamp,lerp,ease,rng,hash}=E,INK='#120d10';
const sh=(c,k)=>new THREE.Color(c).multiplyScalar(k).getStyle();
// ---------------------------------------------------------------- eyes. A = {X,Y,u,line,arc,el}
export function wearyEyes(g,A,f,o){const{X,Y,u,line,el}=A,e=f.eyes||'open',[lx,ly]=f.look||[0,0],lidIn=f.lid||0,sk=o.skin,dk=o.dark??1,age=o.age||0,rd=rng(o.seed||7);
 const big=e==='wide'||e==='big',cl=e==='closed'||e==='happy'||e==='squeeze'||e==='x',ex=.126,ey=.022,RX=.067,RY=big?.064:.056;
 // how far the upper lid hangs, 0..1 of the eyeball, and the lower one
 let up=big?.02:e==='tired'?.56:e==='wet'?.24:.30+(o.heavy||0),lo=big?.0:.12;if(cl)up=1;up=lerp(up,1,lidIn);lo=lerp(lo,.12,lidIn);
 for(const s of[-1,1]){const cx=s*ex,cy=ey;
  // the socket: a soft bruise, deepest at the inner corner and under the eye
  const soft=(x,y,rx,ry,c,a)=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.62,`rgba(${c},${a*.72})`);q.addColorStop(1,`rgba(${c},0)`);g.save();g.translate(X(x),Y(y));g.scale(rx*u,ry*u);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore()};
  soft(cx,cy-.014,.118,.108,'36,18,32',.60*dk);soft(cx,cy-.050,.086,.054,'40,14,28',.55*dk);soft(s*(ex-.052),cy-.006,.040,.054,'28,12,24',.42*dk);
  // folds below, worn in by years of staring
  const fold=(dy,w,a,l=1)=>{g.strokeStyle=`rgba(30,14,22,${a*dk})`;g.lineWidth=w*u;g.beginPath();g.moveTo(X(cx-s*.052*l),Y(cy-dy+.008));g.quadraticCurveTo(X(cx+s*.004),Y(cy-dy-.026),X(cx+s*.058*l),Y(cy-dy+.012));g.stroke()};
  fold(.064,.0050,.66);fold(.080,.0038,.44,.84);if(age){fold(.090,.0036,.42,.8);for(let i=0;i<3;i++)line(.0034,`rgba(30,14,22,${.42*dk})`,[[cx+s*.070,cy+.012-i*.017],[cx+s*(.094+.006*i),cy+.026-i*.026]])}
  if(e==='squeeze'){for(const d of[-1,0,1])line(.0045,'rgba(24,10,18,.75)',[[s*(ex-.058),cy+d*.012],[s*(ex-.094),cy+d*.026+.004]]);for(const d of[-1,0,1])line(.0040,'rgba(24,10,18,.6)',[[s*(ex+.060),cy+d*.012],[s*(ex+.090),cy+d*.030]])}
  g.save();g.beginPath();g.ellipse(X(cx),Y(cy),RX*u,RY*u,0,0,TAU);g.clip();
  if(up<.97){
   const q=g.createRadialGradient(X(cx),Y(cy+.006),RX*.15*u,X(cx),Y(cy),RX*1.05*u);q.addColorStop(0,'#efe9da');q.addColorStop(.55,'#e2d6c6');q.addColorStop(.82,'#cfa39a');q.addColorStop(1,'#8e5450');g.fillStyle=q;g.fillRect(X(cx-.08),Y(cy+.08),.16*u,.16*u);
   // burst veins creeping in from the rim
   const r=rng((o.seed||7)*31+(s>0?5:0)),n=o.veins??17;for(let i=0;i<n;i++){let a=(r()-.5)*1.9+(i%2?0:PI),x=cx+cos(a)*RX*1.02,y=cy+sin(a)*RY*1.0;const L=.013+.021*r();g.strokeStyle=`rgba(${150+40*r()|0},${18+22*r()|0},24,${.50+.4*r()})`;for(let b=0;b<2;b++){let px=x,py=y,h=a+PI+(r()-.5)*.6;g.lineWidth=(.0024-.0009*b)*u;g.beginPath();g.moveTo(X(px),Y(py));for(let k=0;k<5;k++){h+=(r()-.5)*1.3;px+=cos(h)*L/4;py+=sin(h)*L/4;g.lineTo(X(px),Y(py))}g.stroke()}}
   // small iris, pin of a pupil
   const px=cx+lx*.021-s*.004*(big?0:1),py=cy+ly*.016-(big?0:.003),R=big?.0205:.0245;el(px,py,R,R,'#1a1216');const iq=g.createRadialGradient(X(px),Y(py),R*.3*u,X(px),Y(py),R*u);const ic=o.eye||'#5c6a5e';iq.addColorStop(0,sh(ic,.55));iq.addColorStop(.72,ic);iq.addColorStop(1,'#171014');g.fillStyle=iq;g.beginPath();g.arc(X(px),Y(py),R*.95*u,0,TAU);g.fill();el(px,py,big?.0078:.0118,big?.0078:.0118,'#060406');
   if(f.see){const sg=g.createRadialGradient(X(px),Y(py),0,X(px),Y(py),R*u);sg.addColorStop(0,'rgba(190,220,40,.9)');sg.addColorStop(1,'rgba(190,220,40,0)');g.fillStyle=sg;g.fillRect(X(px-R),Y(py+R),2*R*u,2*R*u)}
   el(px+.0088,py+.0098,.0050,.0050,'rgba(255,255,255,.95)');el(px-.0085,py-.0085,.0026,.0024,'rgba(255,255,255,.6)');
   if(e==='wet'||f.wet){const w=f.wet??.8;g.fillStyle=`rgba(214,232,240,${.55*w})`;g.beginPath();g.ellipse(X(cx),Y(cy-RY*1.02),RX*.95*u,RY*.40*u,0,0,TAU);g.fill();el(cx-s*.02,cy-RY*.72,.006,.0022,'rgba(255,255,255,.85)')}
   // the lid throws a shadow on the ball
   const y0=cy+RY-2*RY*up;const sg=g.createLinearGradient(0,Y(y0+.004),0,Y(y0-.026));sg.addColorStop(0,'rgba(34,10,16,.72)');sg.addColorStop(1,'rgba(34,10,16,0)');g.fillStyle=sg;g.fillRect(X(cx-.08),Y(y0+.004),.16*u,.034*u)}
  // lids
  const y0=cy+RY-2*RY*up,bow=.016*(1-2*up)+(e==='happy'?.0:0),fl=(y,b,top)=>{g.beginPath();g.moveTo(X(cx-RX*1.1),Y(y-b*.6));g.quadraticCurveTo(X(cx),Y(y+b*1.4),X(cx+RX*1.1),Y(y-b*.6));g.lineTo(X(cx+RX*1.1),Y(top));g.lineTo(X(cx-RX*1.1),Y(top));g.closePath()};
  if(up>.03){const lq=g.createLinearGradient(0,Y(cy+RY),0,Y(y0));lq.addColorStop(0,sh(sk,.42));lq.addColorStop(.5,sh(sk,.68));lq.addColorStop(1,sh(sk,.56));g.fillStyle=lq;fl(cl?cy-RY*.62:y0,cl?-.014:bow,cy+.1);g.fill();if(!cl){g.strokeStyle=INK;g.lineWidth=.0085*u;g.beginPath();g.moveTo(X(cx-RX*1.1),Y(y0-bow*.6));g.quadraticCurveTo(X(cx),Y(y0+bow*1.4),X(cx+RX*1.1),Y(y0-bow*.6));g.stroke()}}
  if(lo>.02||cl){g.fillStyle=sh(sk,.60);const yl=cl?cy-RY*.62:cy-RY+2*RY*lo;g.beginPath();g.moveTo(X(cx-RX*1.1),Y(yl+.012));g.quadraticCurveTo(X(cx),Y(yl-(cl?.020:.012)),X(cx+RX*1.1),Y(yl+.012));g.lineTo(X(cx+RX*1.1),Y(cy-.1));g.lineTo(X(cx-RX*1.1),Y(cy-.1));g.closePath();g.fill();if(!cl){g.strokeStyle='rgba(120,44,44,.75)';g.lineWidth=.004*u;g.stroke()}}
  g.restore();
  // rim of the eye
  if(cl){g.strokeStyle=INK;g.lineWidth=.0095*u;g.beginPath();const h=e==='happy'?.030:e==='squeeze'?.004:-.020,b=cy-RY*.55;g.moveTo(X(cx-.052),Y(b+(h<0?.012:-.006)));g.quadraticCurveTo(X(cx),Y(b+h),X(cx+.052),Y(b+(h<0?.012:-.006)));g.stroke();g.strokeStyle='rgba(24,10,16,.55)';g.lineWidth=.0035*u;g.beginPath();g.moveTo(X(cx-.050),Y(cy+.028));g.quadraticCurveTo(X(cx),Y(cy+.052),X(cx+.050),Y(cy+.026));g.stroke()}
  else{g.strokeStyle=INK;g.lineWidth=.0062*u;g.beginPath();g.ellipse(X(cx),Y(cy),RX*u,RY*u,0,0,TAU);g.stroke();g.lineWidth=.0115*u;g.beginPath();g.ellipse(X(cx),Y(cy),RX*u,RY*u,0,PI*1.10,PI*1.90);g.stroke();g.strokeStyle='rgba(24,10,16,.5)';g.lineWidth=.0036*u;g.beginPath();g.ellipse(X(cx),Y(cy+.010),RX*1.04*u,RY*1.10*u,0,PI*1.18,PI*1.84);g.stroke()}
  if(o.lash)for(let i=0;i<4;i++){const a=PI/2-s*(.35+i*.27),yb=cl?cy-RY*.62-.004:cy,kx=RX,ky=cl?-RY*.0:RY;const x=cx+cos(a)*kx,y=cl?yb-.004+.006*i*.5:cy+sin(a)*ky;line(.0052,INK,[[x,y],[x+cos(a)*.017,y+(cl?-.016:sin(a)*.017)]])}
  // brows sit low and heavy
  const b=f.brow||o.brow||'soft',by=ey+.100+(b==='up'?.018:0)+(big?.008:0)-(lidIn*.006),w=(o.browW||.010)*1.15,c=o.browC||INK,I=s*(ex-.046),O=s*(ex+.050),L=(w0,p)=>{for(let k=0;k<3;k++)line(w0*(.95-.2*k),c,p.map(([x,y],i)=>[x+.002*k*s,y+(k-1)*.0032*(1-i*.3)]))};
  if(b==='soft')L(w,[[I,by-.001],[s*ex,by+.007],[O,by-.010]]);else if(b==='up')L(w,[[I,by+.010],[s*ex,by+.012],[O,by-.008]]);else if(b==='sad')L(w,[[I,by+.020],[s*ex,by+.007],[O,by-.016]]);else if(b==='angry')L(w*1.1,[[I,by-.022],[O,by+.014]]);else if(b==='flat')L(w,[[I,by-.010],[O,by-.008]]);else L(w,s>0?[[I,by+.010],[s*ex,by+.022],[O,by+.010]]:[[I,by-.012],[O,by-.006]]);
  if(b==='sad'||b==='up')line(.0034,'rgba(30,14,22,.42)',[[s*.018,by+.024],[s*.030,by+.004]]);
  // hollow cheeks
  soft(s*.262,-.115,.075,.105,'34,18,30',.34*dk);
 }
 if(age)for(let i=0;i<2;i++){g.strokeStyle='rgba(30,14,22,.30)';g.lineWidth=.0036*u;g.beginPath();g.moveTo(X(-.10+.02*i),Y(.176+i*.022));g.quadraticCurveTo(X(0),Y(.184+i*.022),X(.10-.02*i),Y(.176+i*.022));g.stroke()}
 // lines from nose to mouth, a shade under the lip
 const my=o.my??-.108;for(const s of[-1,1]){g.strokeStyle=`rgba(30,14,22,${.24+.2*age})`;g.lineWidth=.0040*u;g.beginPath();g.moveTo(X(s*.052),Y(my+.052));g.quadraticCurveTo(X(s*.080),Y(my+.026),X(s*.080),Y(my-.008));g.stroke()}
 const q=g.createRadialGradient(X(0),Y(my-.040),0,X(0),Y(my-.040),.05*u);q.addColorStop(0,'rgba(34,16,28,.28)');q.addColorStop(1,'rgba(34,16,28,0)');g.fillStyle=q;g.fillRect(X(-.05),Y(my+.01),.1*u,.1*u);
 // a nose is only a shadow
 g.strokeStyle='rgba(34,16,24,.38)';g.lineWidth=.0055*u;g.beginPath();g.moveTo(X(-.016),Y(-.040));g.quadraticCurveTo(X(0),Y(-.052),X(.016),Y(-.040));g.stroke()}

// ---------------------------------------------------------------- hair in strands
const HX=.352,HYc=.325,HYr=.292,HZ=.302;
// a point just outside the skull in direction d
const skull=(x,y,z,e=0)=>{const l=Math.pow(Math.pow(abs(x)/(HX+e),5)+Math.pow(abs(y)/(HYr+e),5)+Math.pow(abs(z)/(HZ+e),5),-.2);return[x*l,HYc+y*l,z*l-.008]};
// tapered, slightly flat strands merged in one mesh. each: {p:[[x,y,z]..], w, t, c}
function strands(L){const S=9,R=7,P=[],C=[],I=[];for(const{p,w,t=w*.6,c=1}of L){const cv=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q)),false,'catmullrom',.5),b=P.length/3,out=new THREE.Vector3(),side=new THREE.Vector3();for(let i=0;i<=S;i++){const u=i/S,a=cv.getPoint(u),T=cv.getTangent(u);out.set(a.x*.9,(a.y-HYc)*.9,a.z).normalize();side.crossVectors(T,out).normalize();out.crossVectors(side,T).normalize();const k=(i===0?.55:1)*Math.pow(1-u*u*u,.75)+.04;for(let j=0;j<R;j++){const h=j/R*TAU,x=cos(h)*w*k,y=sin(h)*t*k*(1+.22*cos(h*3));P.push(a.x+side.x*x+out.x*y,a.y+side.y*x+out.y*y,a.z+side.z*x+out.z*y);const s=c*(.86+.2*sin(h));C.push(s,s,s)}}for(let i=0;i<S;i++)for(let j=0;j<R;j++){const q=b+i*R+j,r=b+i*R+(j+1)%R;I.push(q,r,q+R,r,r+R,q+R)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const cache=new Map();
export function hairGeo(st,seed=1){const k=st+seed;if(cache.has(k))return cache.get(k);const r=rng(seed*97+13),j=a=>(r()-.5)*a,L=[],add=(w,c,...p)=>L.push({p,w,t:w*.55,c:.8+.42*c});
 const back=(yb=.10,n=13)=>{for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*1.5;add(.052,r(),skull(x*.75,.75,-.35,.02),skull(x,.35,-1,.03),[...skull(x,-.1,-1,.03).slice(0,1),yb+.14,-.325+j(.01)],[x*.46+j(.03),yb+j(.05),-.315+j(.03)])}};
 const sides=(yb=.26,n=6)=>{for(const s of[-1,1])for(let i=0;i<n;i++){const z=.62-i*.27;add(.047,r(),skull(s*.55,.85,z*.8,.018),skull(s,.45,z,.022),[s*(.372+j(.012)),yb+j(.05)+(i>1?-.02:.03),z*.36+j(.03)])}};
 if(st==='long'){// centre-left parting, heavy lengths past the shoulders, a tired fringe
  const px=.05;for(let i=0;i<9;i++){const z=.80-i*.22;for(const s of[-1,1]){const l=i<1?.02:i<3?-.06:-.12;add(.062,r(),skull(px*1.6,1,z,.022),skull(s*.55+px,.95,z*1.02,.034),skull(s,.35,z*.95,.032),[s*(.398+j(.014)),.10+j(.02),z*.36],[s*(.392+j(.03)),l+j(.05),z*.36+.02+j(.03)])}}
  for(let i=0;i<14;i++){const x=(i/13-.5)*1.7;add(.060,r(),skull(x*.4,1,-.35,.02),skull(x*.9,.6,-1,.035),[x*.40,.18,-.352+j(.01)],[x*.42,-.06,-.350+j(.02)],[x*.40+j(.04),-.30+j(.08),-.335+j(.02)])}
  for(let i=0;i<5;i++){const u=i/4;add(.045,r(),skull(px*1.5,1,.72,.026),skull(-.18-.30*u,.80,1,.040),[-.10-.20*u,.485-.05*u,.318],[-.17-.185*u+j(.02),.405-.05*u+j(.02),.315-.02*u])}for(let i=0;i<4;i++){const u=i/3;add(.045,r(),skull(px*1.5,1,.72,.026),skull(.32+.30*u,.80,1,.040),[.185+.13*u,.485-.06*u,.316],[.235+.11*u+j(.02),.405-.07*u+j(.02),.312-.03*u])}
  add(.013,.3,skull(.02,1,.8,.04),[-.03,.52,.325],[-.055,.40,.330],[-.040,.33,.325]);}
 else if(st==='crop'||st==='swoop'){const sw=st==='swoop';back(.12);sides(sw?.24:.27);
  for(let row=0;row<4;row++)for(let i=0;i<8;i++){const x=(i-3.5)/3.6+j(.08),z=-.75+row*.42,q=sw?.30:.06;add(.056,r(),skull(x*.85,1,z,.012),skull(x*.95+q*.4,1,z+.35,.050+.02*r()),skull(x+q,.92-(row===3?.1:0),z+.72,.052+.022*r()))}
  for(let i=0;i<9;i++){const x=(i-4)/4.3;if(sw)add(.052,r(),skull(x*.8-.15,1,.55,.03),skull(x*.9+.02,.9,1,.052),[x*.30+.07+j(.02),.45-.03*abs(x+.5)+j(.025),.330],[x*.31+.13+j(.03),.392-.05*max(0,x)+j(.03),.318]);else add(.050,r(),skull(x*.8,1,.6,.03),skull(x*.9+.05,.92,1,.050),[x*.315+.03+j(.03),.468+j(.035),.330])}}
 else if(st==='bun'){sides(.33,3);for(let i=0;i<22;i++){const a=i/22*TAU,x=sin(a),z=cos(a),f=z>0?1:0;add(.050,r(),f?skull(x*.95,.62,z*1.0,.016):skull(x,-.55,z,.016),skull(x*.85,f?.95:.4,z*.95,.034),skull(x*.42,1,z*.42-.12,.045),[x*.05,.66,-.05])}
  for(let i=0;i<10;i++){const a=i/10*TAU,b=a+2.2;add(.052,r(),[cos(a)*.10,.63,-.05+sin(a)*.10],[cos(a+.7)*.165,.71,-.05+sin(a+.7)*.165],[cos(a+1.5)*.13,.81,-.05+sin(a+1.5)*.13],[cos(b)*.02,.84,-.05+sin(b)*.02])}
  for(const s of[-1,1])add(.017,.5,skull(s*.85,.75,.95,.03),[s*.352,.42,.272],[s*.366,.27,.262],[s*(.345+j(.02)),.13,.275])}
 else if(st==='puffs'){sides(.34,4);for(let i=0;i<20;i++){const u=(i%10)/9,s=i<10?-1:1,z=.95-u*1.8;add(.046,r(),skull(.0,1,z*.8,.014),skull(s*.55,1,z*.8,.034),skull(s*1,.45,z*.35-.12,.034),[s*.40,.42,-.08])}back(.2,9)}
 const g=strands(L);cache.set(k,g);return g}
