"""Split scene takes into lines, score every take of every line, keep the best -> voice/<ep>/<id>.wav
voice_split.py <jobs.json> <project root> <ep> <faster-whisper small folder>"""
import json,re,sys,difflib,numpy as np,soundfile as sf,parselmouth,os
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
P,EP=sys.argv[2]+'/',sys.argv[3]; X={l[0]:l[1] for l in json.load(open(P+'episodes.json'))[EP]['lines']}; X['_']='I counted it twice. Come here, my boy.'  # spoken only to set the tone, never used
m=WhisperModel(sys.argv[4],device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('T','4')))
NUM={'70':'seventy','200':'two hundred','32':'thirtytwo','43':'fortythree','28':'twentyeight','15':'fifteen','36':'thirtysix','12000':'twelve thousand','120':'hundred twenty','50000':'fifty thousand','180':'one eighty','240':'two forty','12':'twelve','16':'sixteen','6':'six','9':'nine','7':'seven','3':'three','2':'two','5':'five'}
def norm(w): w=re.sub(r"[^a-z0-9]",'',w.lower().replace(',','')); return NUM.get(w,w)
R={}
J=json.load(open(sys.argv[1]))
for j in J:
    if not os.path.exists(j['out']): continue
    a,r=sf.read(j['out']); W=[w for q in m.transcribe(resample_poly(a,2,3).astype(np.float32),language='en',word_timestamps=True,beam_size=5,initial_prompt=os.environ.get('PROMPT','Kael tells his story. The man said seventy crowns.'))[0] for w in q.words]
    T=[(i,norm(x)) for i in j['ids'] for x in X[i].split()]; HW=[(h,n) for n,w in enumerate(W) for h in norm(w.word).split()]; H=[h for h,_ in HW]
    sm=difflib.SequenceMatcher(None,[t for _,t in T],H,autojunk=False); mp={}
    for b in sm.get_matching_blocks():
        for k in range(b.size): mp[b.a+k]=HW[b.b+k][1]
    e=np.sqrt(np.convolve(a**2,np.ones(240)/240,'same')); q=lambda s,t:int(s*r)+int(np.argmin(e[int(s*r):max(int(s*r)+1,int(t*r))])) 
    idx={}; 
    for n,(i,_) in enumerate(T): idx.setdefault(i,[]).append(n)
    cut=[0]
    for i0,i1 in zip(j['ids'],j['ids'][1:]):
        A=[mp[n] for n in idx[i0] if n in mp]; B=[mp[n] for n in idx[i1] if n in mp]
        cut.append(q(W[A[-1]].end-.12,W[B[0]].start+.1) if A and B else None)
    cut.append(len(a))
    for k,i in enumerate(j['ids']):
        if cut[k] is None or cut[k+1] is None: R.setdefault(i,[]).append((-9,j['seed'],None,'unsplit',9,0,None)); continue
        x=a[cut[k]:cut[k+1]]; ee=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')); on=np.where(ee>.012*max(1e-6,np.abs(a).max()))[0]
        if not len(on): continue
        x=x[max(0,on[0]-900):on[-1]+2400].copy(); f=min(240,len(x)//4); x[:f]*=np.linspace(0,1,f); x[-1200:]*=np.linspace(1,0,1200)
        hit=[mp[n] for n in idx[i] if n in mp]; miss=len(idx[i])-len(hit); pr=np.mean([W[h].probability for h in hit]) if hit else 0
        s=parselmouth.Sound(x,r); f0=s.to_pitch_ac(.01,75,voicing_threshold=.5,pitch_ceiling=420).selected_array['frequency']; f0=f0[f0>0]; rg=12*np.log2(np.percentile(f0,95)/np.percentile(f0,5)) if len(f0)>5 else 0; med=np.median(f0) if len(f0) else 0
        d=len(x)/r; wps=len(idx[i])/d; sc=-3*miss+2*pr+min(rg,16)/16-.5*max(0,wps-5)-.5*max(0,1.6-wps)
        R.setdefault(i,[]).append((sc,j['seed'],x,f'miss{miss} p{pr:.2f} rg{rg:.0f} f0 {med:.0f} {d:.1f}s',miss,med,j.get('who')))
LIFT=float(os.environ.get('LIFT','1')) # >1 makes a voice a touch younger and quicker
for i,L in R.items():
    L.sort(key=lambda t:-t[0]); b=L[0]
    if i=='_': continue
    if b[2] is not None:
        x=resample_poly(b[2],1000,int(1000*(LIFT if b[6]=='kael' else 1))); sf.write(P+f'voice/{EP}/{i}.wav',x/np.sqrt((x**2).mean())*.09,24000)
    print(f'{i:9s} seed{b[1]} {b[3]}'+(' <<<' if b[4] else ''))
