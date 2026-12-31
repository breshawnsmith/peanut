"""Narration read in long breaths -> one wav per line, cut only inside natural pauses. No trimming, no fades, one level per breath.
usage: takes.py <whisper model> <jobs.json> <outdir>   jobs: [{"lines":[[id,text],..],"takes":[wav,..],"f0":234}]"""
import os,sys,json,re,difflib,numpy as np,soundfile as sf,parselmouth
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
M=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=int(__import__('os').environ.get('THREADS',4)));out=sys.argv[3]
N=lambda s:[x for x in re.sub(r"[^a-z' ]",'',s.lower().replace('-',' ').replace('mrs.','mrs').replace('mr.','mr')).split()]
def env(a,r,n=.01):
    k=int(n*r);return np.array([np.sqrt((a[i:i+k]**2).mean())+1e-7 for i in range(0,len(a)-k,k)])
rep=[]
for j in json.load(open(sys.argv[2])):
    text=' '.join(t for _,t in j['lines']);want=N(text);best=None
    for f in j['takes']:
        try:a,r=sf.read(f)
        except Exception:continue
        W=[w for q in M.transcribe(resample_poly(a,2,3).astype(np.float32),language='en',word_timestamps=True,initial_prompt=text)[0] for w in q.words]
        got=[x for w in W for x in (N(w.word) or [''])];m=difflib.SequenceMatcher(a=want,b=got,autojunk=False);ok=m.ratio()
        s=parselmouth.Sound(a,r);p=s.to_pitch_ac(.01,75,voicing_threshold=.5,pitch_ceiling=500).selected_array['frequency'];p=p[p>0];f0=np.median(p);h=s.to_harmonicity_cc().values;h=h[h>-100].mean()
        e=20*np.log10(env(a,r));gaps=(e<e.max()-38).mean();pace=len(want)/(len(a)/r)
        ix={};[ix.update({b.a+k:b.b+k for k in range(b.size)}) for b in m.get_matching_blocks()];ow=[i for i,w in enumerate(W) for _ in (N(w.word) or [''])];c=0;bad=0
        for (_,t),hold in zip(j['lines'][:-1],j.get('hold',[0]*99)):
            c+=len(N(t))
            if c in ix and c-1 in ix:x,y=W[ow[ix[c-1]]].end,W[ow[ix[c]]].start;q=e[int(max(0,x-.12)*100):int((y+.12)*100)+2].min()-e.max();bad+=max(0,q+40)*(.35 if hold>.3 else .12)
            else:bad+=4
        score=-bad+ok*40-abs(12*np.log2(f0/j['f0']))*.9+h*.35-abs(pace-3.0)*2-gaps*6
        print(f"{f} match {ok:.2f} f0 {f0:.0f} hnr {h:.1f} pace {pace:.1f} gaps {gaps:.2f} cuts {bad:.1f} -> {score:.1f}",flush=True)
        if best is None or score>best[0]:best=(score,f,a,r,W,m,got)
    sc,f,a,r,W,m,got=best;e=env(a,r);cuts=[0];n=0
    # which word starts each line
    idx={};[idx.update({b.a+k:b.b+k for k in range(b.size)}) for b in m.get_matching_blocks()]
    own=[i for i,w in enumerate(W) for _ in (N(w.word) or [''])]
    for i,t in j['lines'][:-1]:
        n+=len(N(t));k=next(k for k in range(n,len(want)) if k in idx);w1=W[own[idx[k]]];pv=next(k for k in range(n-1,-1,-1) if k in idx);w0=W[own[idx[pv]]]
        lo,hi=int(max(w0.end-.12,w0.start+.05)*100),int((w1.start+.12)*100);seg=np.convolve(np.pad(e,(3,3),'edge'),np.ones(7)/7,'valid')[lo:max(hi,lo+2)];q=seg<seg.min()*2.2
        # stay in the last quiet stretch, a little before the next word
        z=[i for i,x in enumerate(q) if x];c=z[-1];
        while c-1 in z and z[-1]-c<8:c-=1
        cuts.append(int((lo+max(c,0)+.5)*r/100));print('  cut before',N(t)[-1],'|',w1.word,f'{cuts[-1]/r:.2f}s level {20*np.log10(e[min(len(e)-1,cuts[-1]*100//r)]/e.max()):.0f} dB')
    cuts.append(len(a));v=e[e>e.max()*.05];g=.085/np.sqrt((v**2).mean());g=min(g,.97/np.abs(a).max())
    for (i,t),x,y in zip(j['lines'],cuts,cuts[1:]):sf.write(f'{out}/{i}.wav',a[x:y]*g,r)
    rep.append([f,round(sc,1)])
print(rep)
