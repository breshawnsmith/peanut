"""Seamless wet-concrete surface maps: <out>/con_a.jpg (colour, no light in it) and con_n.png (rgb = surface direction, a = gloss)."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as E,map_coordinates as M
n=1024;r=np.random.default_rng(3);W=lambda s,k=0:(lambda v:v/v.std())(G(np.random.default_rng(int(s*10)+k*97).standard_normal((n,n)),s,mode='wrap'))
big,mid,sm,fine,gr=W(90),W(26),W(8),W(2.6),W(.8);h=.22*mid+.16*sm+.10*fine+.05*gr
# air bubbles left by the casting
bub=np.zeros((n,n));yy,xx=np.mgrid[:n,:n]
for i in range(420):
    x,y=r.integers(0,n,2);R=2+r.gamma(1.6,2.6);R=min(R,20);k=int(R+3);ix=np.arange(-k,k+1);d=np.hypot(*np.meshgrid(ix,ix*(.8+.4*r.random())))/R;v=np.clip(1-d**2,0,1)**.5;I=np.ix_((y+ix)%n,(x+ix)%n);bub[I]=np.maximum(bub[I],v*min(1,R/7))
h-=1.5*bub
# hairline cracks: edges of warped cells
P=r.random((26,2))*n;Q=np.concatenate([P+[a,b] for a in(-n,0,n) for b in(-n,0,n)]);wx=xx+34*W(30,1)+9*W(7,1);wy=yy+34*W(30,2)+9*W(7,2)
from scipy.spatial import cKDTree
d,_=cKDTree(Q).query(np.stack([wx.ravel(),wy.ravel()],1),k=2);e=(d[:,1]-d[:,0]).reshape(n,n);wid=np.clip(1.4+1.1*W(60,5),0,4);cr=np.exp(-(e/(wid*2.2+.2))**2)*(wid>.35);h-=1.3*cr
spall=np.clip((W(20,8)-1.15)/.12,0,1);h-=.9*spall;h+=spall*(.35*W(4,9)+.25*W(1.6,9))
g=lambda a:(np.roll(h,-1,a)-np.roll(h,1,a))*2.1
nx,ny=-g(1),g(0);l=np.sqrt(nx**2+ny**2+1);N=np.stack([nx/l,ny/l,1/l],-1)
c=np.array([.315,.300,.278])[None,None]*(1+.20*big+.13*mid+.07*sm+.06*gr)[...,None]
st=np.clip(W(40,4)*.6+W(110,6)*.6,0,1.4)[...,None];c=c*(1-.42*np.clip(st,0,1))+np.array([.05,.045,.035])*.3*st
agg=np.clip((W(3.4,12)-1.3)/.2,0,1)*spall;c=c*(1-.5*bub[...,None])*(1-.72*cr[...,None]);c=c+(agg*.12)[...,None]*np.array([1,.95,.85]);c*=(1-.18*spall)[...,None]
rough=np.clip(.62+.10*sm+.05*gr-.34*np.clip(st[...,0],0,1)+.25*spall,.18,1)
s=lambda x:(np.clip(np.where(x<.0031308,x*12.92,1.055*np.maximum(x,1e-6)**(1/2.4)-.055),0,1)*255).round().astype('u1')
Image.fromarray(s(c)).save(sys.argv[1]+'/con_a.jpg',quality=90);Image.fromarray((np.concatenate([N*.5+.5,rough[...,None]],-1)*255).round().astype('u1')).save(sys.argv[1]+'/con_n.png')
