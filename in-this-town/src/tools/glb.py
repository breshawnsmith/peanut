"""Read a bare animated skeleton (.glb) into world positions and rotations per joint."""
import json,struct,numpy as np
from scipy.spatial.transform import Rotation as R
CT={5126:('f4',4),5123:('u2',2),5121:('u1',1),5122:('i2',2),5120:('i1',1),5125:('u4',4)};NC={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16,'VEC2':2}
def load(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[20+n+8:]
    def acc(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];d,s=CT[a['componentType']];k=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(B,'<'+d,a['count']*k,o).reshape(a['count'],k).astype(float)
        if a.get('normalized'): x=np.maximum(-1,x/{'i2':32767,'u2':65535,'i1':127,'u1':255}[d])
        return x
    return J,acc
def world(f,fps=30):
    J,acc=load(f);N=J['nodes'];par={c:i for i,n in enumerate(N) for c in n.get('children',[])};A=J['animations'][0];T1=0;ch={}
    for c in A['channels']:
        s=A['samplers'][c['sampler']];t=acc(s['input'])[:,0];v=acc(s['output']);T1=max(T1,t[-1]);ch[(c['target']['node'],c['target']['path'])]=(t,v)
    t=np.arange(0,T1,1/fps);F=len(t);W={}
    def get(i):
        if i in W: return W[i]
        n=N[i];p=np.tile(n.get('translation',[0,0,0]),(F,1)).astype(float);q=np.tile(n.get('rotation',[0,0,0,1]),(F,1)).astype(float);s=np.array(n.get('scale',[1,1,1]),float)
        if (i,'translation') in ch: a,v=ch[(i,'translation')];p=np.stack([np.interp(t,a,v[:,k]) for k in range(3)],1)
        if (i,'rotation') in ch:
            a,v=ch[(i,'rotation')];v=v.copy()
            for k in range(1,len(v)):
                if v[k]@v[k-1]<0: v[k]*=-1
            q=np.stack([np.interp(t,a,v[:,k]) for k in range(4)],1)
        q/=np.linalg.norm(q,axis=1,keepdims=True);r=R.from_quat(q)
        if i in par: P,Q,S=get(par[i]);p=P+Q.apply(p*S);r=Q*r;s=S*s
        W[i]=(p,r,s);return W[i]
    return {n.get('name',str(i)):get(i)[:2] for i,n in enumerate(N) if 'mesh' not in n},t
