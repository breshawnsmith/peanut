"""tts.py <root> <kokoro.onnx> <kokoro config.json> <voices dir> <ep> : one wav per line, one voice per character"""
import json,sys,os,numpy as np,onnxruntime as ort,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
root,model,cfg,vd,ep=sys.argv[1:6]
CAST={None:('bm_george',1.04),'kael':('am_onyx',.95),'darius':('am_fenrir',.92),'halden':('bm_lewis',1.0),'elara':('bf_emma',1.0),'amara':('af_kore',.95)}
vocab=json.load(open(cfg))['vocab'];ph=json.load(open(f'{root}/voice/{ep}.phonemes.json'));L=json.load(open(root+'/episodes.json'))[ep]['lines']
V={n:np.fromfile(f'{vd}/{n}.bin',np.float32).reshape(-1,1,256) for n,_ in CAST.values()}
o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession(model,o);N=[i.name for i in s.get_inputs()]
def go(l):
    v,sp=CAST[l[2] if len(l)>2 else None];t=[vocab[c] for c in ph[l[0]]]
    a=s.run(None,{N[0]:np.array([[0,*t,0]],np.int64),N[1]:V[v][len(t)],N[2]:np.array([sp],np.float32)})[0].squeeze()
    a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.11; i=np.where(np.abs(a)>.014)[0];a=a[max(0,i[0]-700):i[-1]+2000];os.makedirs(f'{root}/voice/{ep}',exist_ok=True);sf.write(f'{root}/voice/{ep}/{l[0]}.wav',a,24000);return len(a)/24000
with ThreadPoolExecutor(4) as ex: d=list(ex.map(go,L))
print(ep,round(sum(d),1),'s of speech,',len(d),'lines')
