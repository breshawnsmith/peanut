"""Turn motion-capture skeletons into short looping clips for our own bodies.
usage: bake_moves.py <folder of .glb> <out dir>   -> moves.json + moves.bin
Per frame: [forward, side, turn, hip height, pelvis q4, chest q4 (in pelvis), head q4 (in chest), then for x- side and x+ side:
arm q4 (in chest), elbow, thigh q4 (in heading), knee, ankle]. Limbs are stored as directions plus a bend, so any body length works."""
import sys,os,json,numpy as np
from glb import world
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import gaussian_filter1d as G
D,OUT=sys.argv[1:3];FPS=30
# joint names in the two libraries: 100STYLE (Ian Mason, CC BY 4.0) and CMU (mocap.cs.cmu.edu)
A=dict(hip='Hips',ch='Chest4',hd='Head',**{s+k:n+v for s,n in(('l','Left'),('r','Right')) for k,v in dict(sh='Shoulder',el='Elbow',wr='Wrist',th='Hip',kn='Knee',an='Ankle',to='Toe').items()})
C=dict(hip='root',ch='thorax',hd='head',**{s+k:s+v for s in'lr' for k,v in dict(sh='humerus',el='radius',wr='wrist',th='femur',kn='tibia',an='foot',to='toes').items()})
nm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def raw(f):
    W,t=world(f,FPS);M=C if 'root' in W and 'lfemur' in W else A;P={k:W[v][0] for k,v in M.items()};Q={k:W[M[k]][1] for k in('hip','ch','hd')}
    lat=P['lth']-P['rth'];fw=np.cross(lat,[0,1,0]);yaw=np.unwrap(np.arctan2(fw[:,0],fw[:,2]));return P,Q,yaw,M is C
def calib(f): # what "standing straight" looks like for this library
    P,Q,yaw,_=raw(f);k=slice(20,-20);Hd=R.from_euler('y',yaw[:,None]);return {j:(Q[j].inv()*Hd)[20:-20].mean() for j in Q}
CAL={}
def quat(up,z): z=nm(z-up*(z*up).sum(-1,keepdims=True));x=np.cross(up,z);return R.from_matrix(np.stack([x,up,z],-1))
def limb(a,b,c,F,sgn): # upper a->b, lower b->c, in frame F; sgn +1 bends forward (elbow), -1 backward (knee)
    u=F.inv().apply(nm(b-a));w=F.inv().apply(nm(c-b));ang=np.arccos(np.clip((u*w).sum(-1),-1,1));z=sgn*(w-u*(u*w).sum(-1,keepdims=True));m=np.clip((np.sin(ang)-.08)/.3,0,1)[:,None];m=m*m*(3-2*m)
    fb=np.tile([0.,0,1],(len(u),1));fb=np.where(np.abs(u[:,2:3])>.8,np.array([0,1.,0])*np.sign(u[:,2:3]),fb);z=nm(z)*m+nm(fb-u*(fb*u).sum(-1,keepdims=True))*(1-m);return quat(-u,z).as_quat(),ang
def bake(f,kind,lo,hi):
    P,Q,yaw,cmu=raw(f);O=CAL['c' if cmu else 's'];ys=G(yaw,FPS*.35);H=R.from_euler('y',ys[:,None]);B={j:Q[j]*O[j] for j in Q}
    leg=np.median(np.linalg.norm(P['lkn']-P['lth'],axis=1)+np.linalg.norm(P['lan']-P['lkn'],axis=1));sole=np.minimum(P['lan'][:,1],P['ran'][:,1]);sole=np.percentile(sole,5)
    loc=H.inv().apply(np.gradient(G(P['hip'],2,axis=0),axis=0));hip=(P['lth'][:,1]+P['rth'][:,1])/2
    cols=[loc[:,2:3]/leg,loc[:,0:1]/leg,np.gradient(ys)[:,None],((hip-sole)/leg)[:,None],(H.inv()*B['hip']).as_quat(),(B['hip'].inv()*B['ch']).as_quat(),(B['ch'].inv()*B['hd']).as_quat()]
    for s in'rl': # our x- side is the body's right
        q,e=limb(P[s+'sh'],P[s+'el'],P[s+'wr'],B['ch'],1);t,k=limb(P[s+'th'],P[s+'kn'],P[s+'an'],H,-1);shin=H.inv().apply(nm(P[s+'an']-P[s+'kn']));foot=H.inv().apply(nm(P[s+'to']-P[s+'an']));pit=np.arctan2(-foot[:,1],np.hypot(foot[:,0],foot[:,2]))
        cols+=[q,e[:,None],t,k[:,None],pit[:,None]]
    X=np.concatenate(cols,1);qi=[4,8,12,16,21,27,32]
    for i in qi:
        for k in range(1,len(X)):
            if X[k,i:i+4]@X[k-1,i:i+4]<0: X[k,i:i+4]*=-1
    X[:,4:]=G(X[:,4:],.7,axis=0);n=len(X);a0,b0=int(lo*FPS),min(int(hi*FPS),n-12)
    # best loop: the two moments that look most alike, on a stretch that is straight (walks) or stays put (idles)
    F=X[:,4:].copy();V=np.gradient(F,axis=0)*4;c=np.concatenate([F,V],1);best=(1e9,);cy=np.cumsum(X[:,2]);cd=np.cumsum(X[:,0]);bl=10
    for i in range(6,n-a0-bl-6,3):
        j=np.arange(i+a0,min(i+b0,n-bl-6),2)
        if not len(j): continue
        d=((c[j]-c[i])**2).sum(1);
        if kind=='walk': rng=np.array([np.ptp(cy[i:q]) for q in j[::max(1,len(j)//6)]]);d=d+np.interp(j,j[::max(1,len(j)//6)],rng)*2.0-.0*(cd[j]-cd[i])+np.where((cd[j]-cd[i])/(j-i)<.006,3,0)
        elif kind=='idle': d=d+2*(np.abs(cy[j]-cy[i]))+3*np.abs(cd[j]-cd[i])
        k=d.argmin()
        if d[k]<best[0]: best=(d[k],i,j[k])
    e,i,j=best;Y=X[i:j].copy()
    for k in range(bl): # the end melts into the start
        w=(k+1)/(bl+1);a=X[j+k].copy();b=Y[k].copy()
        for q in qi:
            if a[q:q+4]@b[q:q+4]<0: a[q:q+4]*=-1
        Y[k]=a*(1-w)+b*w
    for q in qi: Y[:,q:q+4]=nm(Y[:,q:q+4])
    pit=Y[:,[26,37]];Y[:,[26,37]]=pit-np.percentile(pit,50) if kind!='walk' else pit-np.percentile(pit,45)
    return Y,round(float(e),2)
L=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/moves_list.json'));CAL={'s':calib(D+'/Neutral_ID.glb'),'c':calib(D+'/c111_28.glb')}
J={};B=[];o=0
for name,(f,kind,lo,hi) in L.items():
    Y,e=bake(f'{D}/{f}.glb',kind,lo,hi);sp=Y[:,0].sum()/len(Y)*FPS;J[name]={'o':o,'n':len(Y),'s':round(float(sp),3)};B.append(Y.astype('<f4'));o+=Y.size;print(f'{name:12s} {len(Y)/FPS:5.1f}s loop error {e:6.2f} speed {sp:5.2f} leg/s turn {np.degrees(Y[:,2].sum()):6.1f} hip {Y[:,3].min():.2f}-{Y[:,3].max():.2f}',flush=True)
b=np.concatenate([y.ravel() for y in B]);(np.clip(b/4,-1,1)*32767).round().astype('<i2').tofile(OUT+'/moves.bin');json.dump({'w':38,'fps':FPS,'c':J},open(OUT+'/moves.json','w'));print(os.path.getsize(OUT+'/moves.bin')//1024,'KB')
