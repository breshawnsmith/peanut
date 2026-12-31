"""Sculpt our SCP-173: broken cast concrete around rusty bars. One solid per bone, carved as a distance field,
turned into a mesh, thinned, and written with baked occlusion / worn edges / rust in the vertex colours.
usage: sculpt173.py <out dir> [bone ...]   (bones are independent, so they can be made in parallel)"""
import sys,json,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from skimage.measure import marching_cubes
import fast_simplification as fs
RES=.0125
def nvol(seed,s): r=np.random.default_rng(seed).standard_normal((96,)*3);v=gaussian_filter(r,s,mode='wrap');return v/v.std()
VOL=[nvol(i,s) for i,s in enumerate((7,4,2.2,1.3))]
def noise(k,p,f,off=0): return map_coordinates(VOL[k],(p*f+off)%96,order=1,mode='grid-wrap')
def box(p,c,h,r=.03,rot=None):
    q=p-np.array(c)[:,None]
    if rot is not None: q=rot.T@q
    a=np.abs(q)-(np.array(h)[:,None]-r);return np.linalg.norm(np.maximum(a,0),axis=0)+np.minimum(a.max(0),0)-r
def ell(p,c,h): q=(p-np.array(c)[:,None])/np.array(h)[:,None];n=np.linalg.norm(q,axis=0);return (n-1)*min(h)
def seg(p,a,b,ra,rb=None):
    a,b=np.array(a,float),np.array(b,float);rb=ra if rb is None else rb;d=b-a;t=np.clip(((p-a[:,None])*d[:,None]).sum(0)/(d@d),0,1);return np.linalg.norm(p-a[:,None]-d[:,None]*t,axis=0)-(ra+(rb-ra)*t)
def rot(x=0,y=0,z=0):
    cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def smin(a,b,k=.05): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
cut=lambda a,b:np.maximum(a,-b)
def erode(d,p,seed,big=.022,mid=.009,crack=.02,chip=.05):
    o=seed*17.3;d=d+big*noise(0,p,42,o)*.6+mid*noise(1,p,70,o)+.0035*noise(2,p,90,o)
    # broken-away facets: planes of a coarse, stepped noise bite into the surface
    n=noise(0,p,34,o+31)+.25*noise(1,p,60,o);d=d+chip*np.clip((n-.95)/.16,0,1)+chip*.6*np.clip((noise(1,p,34,o+11)-1.25)/.12,0,1)
    if crack:
        w=noise(0,p,26,o+7)+.35*noise(1,p,40,o+3);d=d+crack*np.exp(-(w/.045)**2);w=noise(0,p,38,o+53)+.3*noise(2,p,40,o);d=d+crack*.55*np.exp(-(w/.035)**2)
    return d
def bar(a,b,r=.014,bend=0,seed=0,n=0,taper=1):
    """ribbed reinforcing bar from a to b as a tube mesh"""
    a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);n=n or max(8,int(L/.0085));t=np.linspace(0,1,n);rg=np.random.default_rng(seed);side=rg.standard_normal(3);side-=side@(b-a)*(b-a)/L**2;side/=np.linalg.norm(side)
    c=a+(b-a)*t[:,None]+side*bend*np.sin(np.pi*t)[:,None];T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);U=np.cross(T,[.31,.87,.38]);U/=np.linalg.norm(U,axis=1,keepdims=True);W=np.cross(T,U)
    m=9;an=np.arange(m)/m*2*np.pi;rr=r*(1-(1-taper)*t)[:,None]*(1+.2*(np.sin(t[:,None]*L/.021*2*np.pi/1.6+an)>.45));rr[0]*=.6;rr[-1]*=.35
    P=(c[:,None]+rr[...,None]*(np.cos(an)[None,:,None]*U[:,None]+np.sin(an)[None,:,None]*W[:,None])).reshape(-1,3);F=[]
    for i in range(n-1):
        for j in range(m): k=(j+1)%m;F+=[[i*m+j,i*m+k,(i+1)*m+j],[i*m+k,(i+1)*m+k,(i+1)*m+j]]
    e=len(P);P=np.vstack([P,c[0],c[-1]]);F+=[[e,(j+1)%m,j] for j in range(m)]+[[e+1,(n-1)*m+j,(n-1)*m+(j+1)%m] for j in range(m)];return P,np.array(F)
def curve(pts,r=.014,**k):
    out=[bar(a,b,r,**k) for a,b in zip(pts,pts[1:])];return out

# ---- the bones. each returns (field, lo, hi, bars, triangle budget); origin = the joint
def head():
    def f(p):
        d=box(p,(0,.40,0),(.34-.03,.385,.30),.05);d=np.maximum(d,p[0]*.13+p[1]*0+np.abs(p[0])*.95+p[1]*.16-.405) # narrower at the crown
        d=np.maximum(d,(p[0]*.72+p[1]*.70-.745+.03*noise(1,p,60,5)))   # a corner has broken off
        d=smin(d,box(p,(0,.60,.27),(.27,.045,.06),.03),.05)            # brow
        d=smin(d,box(p,(0,.47,.29),(.045,.10,.045),.03,rot(-.25)),.05) # what is left of a nose
        d=erode(d,p,1,.018,.009,.022,.04)
        for x,y,a,b in((-.142,.515,.092,.082),(.15,.53,.108,.098)): d=cut(d,ell(p,(x,y,.27),(a,b,.19))+.012*noise(1,p,80,9)) # sockets
        y0=.235+1.05*p[0]**2+.02*np.sin(p[0]*31);d=cut(d,np.maximum.reduce([np.abs(p[1]-y0+.03)-.035,-(p[2]-.02),np.abs(p[0])-.36])) # the mouth goes ear to ear
        d=np.maximum(d,-(p[1]-(y0-.045)))                              # everything under the mouth is the jaw
        th=.017+.012*noise(1,p,10,3);k=(p[0]/.052);tooth=np.maximum(np.abs(k-np.round(k))*.052-(.02-.35*np.maximum(0,y0+.02-p[1])),np.maximum(np.abs(p[2]-.245+.5*p[0]**2)-.022,np.maximum(y0-.052-.018*np.sin(np.round(k)*2.3)-p[1],p[1]-y0-.03)))
        d=np.minimum(d,np.maximum(tooth,np.abs(p[0])-.27)+.004*noise(2,p,90,1));return d
    B=[bar((.13,.72,.02),(.21,.98,-.03),.017,.03,1),bar((.22,.66,-.06),(.36,.86,-.10),.017,.02,2),bar((.05,.74,-.12),(.02,.93,-.2),.015,.02,3),bar((-.2,.75,-.08),(-.25,.88,-.02),.014,.0,4),bar((-.29,.36,.02),(-.41,.34,.09),.014,0,5)]
    return f,(-.45,.12,-.42),(.45,.86,.45),B,34000
def jaw():
    def f(p): # hinge at the ears, chin forward and down
        d=box(p,(0,-.10,.20),(.29,.115,.17),.05);d=smin(d,box(p,(0,-.17,.32),(.13,.055,.055),.04),.05)
        for s in(-1,1): d=smin(d,box(p,(s*.265,-.03,.06),(.045,.09,.14),.035),.05)
        d=erode(d,p,3,.016,.008,.018,.035);top=1.05*p[0]**2-.045+.01*np.sin(p[0]*40);d=np.maximum(d,p[1]-top);d=cut(d,ell(p,(0,.0,.16),(.2,.085,.17)))
        k=p[0]/.058+.5;t=np.maximum(np.maximum(np.abs(k-np.round(k))*.058-(.021-.33*np.maximum(0,p[1]-top)),np.abs(p[2]-.335+1.1*p[0]**2)-.02),np.maximum(p[1]-top-.05-.02*np.sin(np.round(k)*3.1),top-.03-p[1]));return np.minimum(d,np.maximum(t,np.abs(p[0])-.24)+.004*noise(2,p,90,1))
    return f,(-.42,-.32,-.18),(.42,.17,.5),[bar((-.06,-.16,.36),(-.09,-.30,.40),.012,.01,6),bar((.1,-.17,.3),(.13,-.27,.33),.012,.0,7)],16000
def chest():
    def f(p):
        w=.40-.20*np.clip((.44-p[1])/.5,0,1);d=np.maximum(box(p,(0,.30,0),(.41,.33,.215),.06),np.abs(p[0])-w);d=smin(d,box(p,(0,.60,-.02),(.24,.08,.16),.05),.08)
        for s in(-1,1): d=smin(d,box(p,(s*.41,.52,-.01),(.13,.125,.16),.05,rot(0,0,-s*.18)),.06)
        d=erode(d,p,5,.03,.012,.03,.075);d=cut(d,ell(p,(.03,.16,.2),(.235,.29,.24))+.03*noise(1,p,50,2));d=cut(d,ell(p,(-.36,.02,.0),(.12,.2,.3)));return d # hollow under the breastbone
    B=[]
    for i in range(5):
        y=.36-i*.085;w=.23-.018*i
        for s in(-1,1): B+=curve([(s*.05*(i<2),y+.015,.255 if i<2 else .2),(s*w*.72,y+.02,.20),(s*(w+.03),y+.05,.07)],.013,bend=.012,seed=10+i) if (i,s)!=(3,1) else [bar((s*(w+.03),y+.05,.07),(s*w*.8,y-.02,.24),.013,.01,9)]
    B+=curve([(.02,.46,.2),(.0,.2,.13),(.01,-.1,.02)],.02,bend=.01,seed=31)+[bar((-.3,.6,-.05),(-.38,.86,-.12),.017,.03,21),bar((-.2,.62,-.12),(-.22,.80,-.2),.015,.02,22),bar((.36,.6,-.1),(.45,.78,-.19),.017,.03,23),bar((-.36,.25,-.12),(-.5,.2,-.22),.014,.02,24)]
    for i,(x,z) in enumerate(((-.07,.05),(.07,.04),(0,-.07),(-.04,-.02),(.05,-.04))): B.append(bar((x*1.5,.6,z*1.4),(x,.93,z+.05),.016,.035,40+i))
    return f,(-.64,-.2,-.36),(.64,.76,.4),B,44000
def spine():
    f=lambda p:erode(np.minimum(box(p,(.01,.09,0),(.12,.05,.11),.03,rot(0,.3,.06)),box(p,(-.015,.24,.01),(.11,.045,.10),.03,rot(0,-.2,-.09))),p,7,.012,.008,.012,.03)
    return f,(-.2,-.02,-.2),(.2,.36,.2),[bar((x,-.05,z),(x*1.3+.02,.42,z),.016,.03,50+i) for i,(x,z) in enumerate(((-.07,.05),(.07,.05),(0,-.07),(.02,.02),(-.05,-.05)))],6000
def pelvis():
    def f(p): d=np.maximum(box(p,(0,.02,0),(.27,.15,.17),.05),np.abs(p[0])*.8-p[1]*.35-.25);return erode(cut(d,ell(p,(0,-.2,.05),(.09,.16,.4))),p,9,.022,.01,.022,.055)
    return f,(-.36,-.24,-.28),(.36,.24,.28),[bar((.2,.0,.1),(.31,-.09,.2),.014,.01,60),bar((-.18,.08,-.1),(-.27,.16,-.2),.014,.01,61)],12000
def limb(L,w0,w1,d0,d1,seed,gone,B,n):
    def F():
        def f(p):
            t=np.clip(-p[1]/L,0,1);w=w0+(w1-w0)*t;dd=d0+(d1-d0)*t;d=np.maximum.reduce([np.abs(p[0])-w,np.abs(p[2])-dd,(np.abs(p[0])/w+np.abs(p[2])/dd-1.62)*.07,np.abs(p[1]+L/2)-L/2+.035])
            d=erode(d,p,seed,.02,.01,.022,.06)
            for c,h in gone: d=cut(d,ell(p,c,h)+.02*noise(1,p,60,seed))
            return d
        m=max(w0,w1,d0,d1)+.07;return f,(-m,-L-.05,-m),(m,.06,m),[bar(*b) for b in B]+[bar((x,.05,z),(x*.8,-L-.05,z*.8),.015,.012,seed*3+i) for i,(x,z) in enumerate(((-.045,.04),(.05,.035),(0,-.05)))],n
    return F
uarm=limb(.68,.100,.078,.108,.084,11,[((.09,-.36,.06),(.062,.14,.08))],[((.06,-.28,.1),(.1,-.5,.17),.013,.02,70)],15000)
farm=limb(.74,.072,.090,.080,.072,13,[((-.075,-.24,.05),(.052,.17,.08)),((.075,-.56,-.05),(.05,.1,.06))],[((-.03,.03,-.05),(-.07,.17,-.15),.015,.01,72),((.05,-.45,-.06),(.12,-.60,-.12),.012,.01,73)],15000)
thigh=limb(.64,.118,.088,.128,.10,15,[((-.11,-.4,.08),(.07,.17,.08))],[((-.08,-.3,.1),(-.12,-.52,.15),.013,.02,74)],15000)
shin=limb(.62,.082,.092,.10,.096,17,[((.09,-.30,.06),(.06,.18,.09))],[((.06,-.18,.1),(.09,-.40,.14),.013,.01,76)],15000)
def foot():
    def f(p):
        d=np.maximum(box(p,(0,-.055,.09),(.115,.075,.23),.035),p[1]+.35*(p[2]-.02)-.03)
        for x in(-.05,.02,.075): d=cut(d,box(p,(x,-.09,.33),(.006,.1,.12),.003))
        return np.maximum(erode(d,p,19,.012,.008,.016,.04),-p[1]-.125)
    return f,(-.18,-.15,-.2),(.18,.1,.38),[bar((-.08,-.09,.28),(-.09,-.115,.42),.012,0,80),bar((0,-.09,.28),(.0,-.115,.44),.012,0,81),bar((.07,-.09,.26),(.09,-.115,.39),.012,0,82)],9000
def palm():
    f=lambda p:erode(np.maximum(box(p,(0,-.10,0),(.105,.115,.05),.03),np.abs(p[0])+p[1]*.18-.105),p,21,.010,.007,.012,.03)
    return f,(-.17,-.26,-.11),(.17,.06,.11),[bar((x,.05,0),(x*1.7,-.24,.0),.012,.005,84+i) for i,x in enumerate((-.045,-.015,.015,.045))],7000
def fing():
    f=lambda p:erode(np.minimum(seg(p,(0,-.02,0),(0,-.085,0),.027,.024),seg(p,(0,-.125,0),(0,-.17,0),.023,.02)),p,23,.006,.005,.007,.012)
    return f,(-.06,-.23,-.06),(.06,.04,.06),[bar((0,.02,0),(0,-.205,0),.0125,.004,90)],1800
def claw(): return None,None,None,[bar((0,.01,0),(0,-.15,.018),.0125,.006,91,taper=.75),bar((0,-.148,.018),(0,-.35,.085),.0092,-.006,92,taper=.12)],0
BONES=dict(head=head,jaw=jaw,chest=chest,spine=spine,pelvis=pelvis,uarm=uarm,farm=farm,thigh=thigh,shin=shin,foot=foot,palm=palm,fing=fing,claw=claw)
def make(name,out):
    f,lo,hi,bars,budget=BONES[name]();V=[];F=[];C=[];N=[];n=0
    if f:
        lo,hi=np.array(lo),np.array(hi);res=min(RES,(hi-lo).max()/40);ax=[np.arange(a,b+res,res) for a,b in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij')).reshape(3,-1);D=f(G).reshape([len(a) for a in ax]);D=gaussian_filter(D,.45)
        v,t,_,_=marching_cubes(D,0,spacing=(res,)*3);v,t=v.astype(np.float32),t.astype(np.int32)
        # drop crumbs that came loose
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
        k,l=connected_components(coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(len(v),)*2),False);cnt=np.bincount(l);keep=cnt[l]>120;t=t[keep[t].all(1)]
        if len(t)>budget: v,t=fs.simplify(v,t,target_count=budget)
        occ=(D<0).astype(np.float32);g=np.stack(np.gradient(gaussian_filter(D,.8)));idx=(v/res).T;s=lambda A:map_coordinates(A,idx,order=1,mode='nearest');nr=np.stack([s(q) for q in g],1);nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
        pad=lambda q:gaussian_filter(np.pad(occ,24),q)[24:-24,24:-24,24:-24];wide,near=pad(6.5),pad(1.7);o=((v+nr*res*2.5)/res).T;ao=1-np.clip((map_coordinates(wide,o,order=1,mode='nearest')-.16)/.62,0,1);edge=np.clip((.47-s(near))*4.2,0,1)
        p=v+lo;rust=np.zeros(len(p))
        for P,_ in bars:
            q=P[::9];rust=np.maximum(rust,np.exp(-np.min(np.linalg.norm(p[:,None]-q[None],axis=2),1)/.03)) if len(p)*len(q)<6e7 else rust
        # orientation: marching cubes winds towards the solid or away from it; make it face outwards
        fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);t=t if (fn*nr[t[:,0]]).sum()>0 else t[:,::-1]
        V.append(p);F.append(t);N.append(nr);C.append(np.stack([ao,edge,rust*.85,np.zeros(len(p))],1));n=len(p)
    for P,T in bars:
        nn=np.zeros_like(P);fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
        for k in range(3): np.add.at(nn,T[:,k],fn)
        nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;V.append(P);F.append(T+n);N.append(nn);C.append(np.tile([.8,.3,1,1],(len(P),1)));n+=len(P)
    V,F,N,C=map(np.concatenate,(V,F,N,C));V.astype('<f4').tofile(f'{out}/{name}.pos');F.astype('<u4').tofile(f'{out}/{name}.idx');np.pad((N*127).round().astype('i1'),((0,0),(0,1))).tofile(f'{out}/{name}.nrm');(np.clip(C,0,1)*255).astype('u1').tofile(f'{out}/{name}.col');print(name,len(V),'points',len(F),'triangles',flush=True)
if __name__=='__main__':
    for b in (sys.argv[2:] or BONES): make(b,sys.argv[1])
