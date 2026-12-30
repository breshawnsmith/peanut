import json,sys,re,numpy as np,onnxruntime as ort,soundfile as sf,os
from concurrent.futures import ThreadPoolExecutor
S,P,V,SP=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]); only=sys.argv[5:] 
vocab=json.load(open(S+'/x/kokoro_onnx/config.json'))['vocab']; ph=json.load(open(S+'/ph.json'))
v=np.fromfile(f'{S}/studio/node_modules/kokoro-js/voices/{V}.bin',np.float32).reshape(-1,1,256)
o=ort.SessionOptions();o.intra_op_num_threads=1
sess=ort.InferenceSession(S+'/kokoro.onnx',o); names=[i.name for i in sess.get_inputs()]
def go(k):
    miss=[c for c in ph[k] if c not in vocab]
    if miss: print('MISS',k,miss)
    t=[vocab[c] for c in ph[k] if c in vocab]
    a=sess.run(None,{names[0]:np.array([[0,*t,0]],np.int64),names[1]:v[len(t)],names[2]:np.array([SP],np.float32)})[0].squeeze()
    i=np.where(np.abs(a)>0.012)[0]; a=a[max(0,i[0]-900):i[-1]+2400]
    f=f'{P}/{k}.wav'; os.makedirs(os.path.dirname(f),exist_ok=True); sf.write(f,a,24000); return k,len(a)/24000
with ThreadPoolExecutor(4) as ex: r=list(ex.map(go,[k for k in ph if not only or k in only]))
for e in('ep15','ep16','ep17'): print(V,e,round(sum(d for k,d in r if k.startswith(e)),1))
