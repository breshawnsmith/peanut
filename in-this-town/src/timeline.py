"""Force-align each narration line, then lay lines, captions and shots on one clock -> timeline.json"""
import json,re,sys,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
from pocketsphinx import Decoder
P,A=sys.argv[1],sys.argv[2]
EP=json.load(open(P+'/episodes.json'))
ACC={'ep01':'#ffb52e','ep15':'#ffc23d','ep16':'#ff6b4a','ep17':'#5fe0ff'}
# extra seconds of picture after a line, where the image needs room to land
HOLD={'dark':.35,'kael':.25,'wolfkill':.3,'shake':.7,'titan':1.3,'pillars':.5,'still':.35,'sky':1.5,'over':.5,'measure':.3,'eyes':.6,'wait':.5,'charge':.8,'three':1.7,'wallfall':.6,'ironmaw':.8,'memory':.3,'fly':.7,'combo':.7,'mourn':.6,'thought':.2,'hiding':1.2,'deeper':.5,'rule':.3,'volcano':.3,'joints':.2,'onetwo':.5,'burrower':.4,'lil':.8,'sword':.7,'standing':.3,'notebook':.4,'wear':.8,'north':1.0}
OOV={'ironback':'AY ER N B AE K','darius':'D ER AY AH S','magi':'M EY JH AY','kael':'K EY L','draven':'D R EY V AH N','stonecrest':'S T OW N K R EH S T','titan':'T AY T AH N','halric':'HH AE L R IH K','venn':'V EH N','elara':'IH L AA R AH','greyfangs':'G R EY F AE NG Z','emberfangs':'EH M B ER F AE NG Z','ironmaws':'AY ER N M AO Z','ironmaw':'AY ER N M AO','armour':'AA R M ER','gemscale':'JH EH M S K EY L','burrower':'B ER OW ER','regalia':'R AH G EY L Y AH','primordial':'P R AY M AO R D IY AH L','baroness':'B EH R AH N AH S'}
CC={'kael':'#ffe14d','darius':'#ff9d7a','halden':'#e2a6ff','elara':'#a8f0dc','amara':'#ffb0dc'}
GAP={'ep01':.22}
# ep01: beats where the picture has to land before anyone speaks again
H1={'matter':0.24,'hug':0.07,'house':0.48,'bed':0.1,'wife':0.61,'im':0.17,'dad':0.24,'same':0.14,'seventy':0.07,'worth':0.17,'keep':0.31,'cant':0.14,'yes':0.48,'big':0.41,'six':1.0,'five':0.14,'count':1.0,'carriage':0.2,'never':0.41,'magic':0.14,'lady':0.34,'line':0.1,'fail':0.34,'turn':0.34,'eight':0.9,'out':0.54,'streams':0.48,'howmany':0.17,'none':0.61,'flame':1.8,'plate':0.2,'noble':0.34,'cried':0.27,'dust':0.61,'boar':0.27,'ask':0.14,'sell':0.14,'two':0.24,'gave':0.27,'cold':0.54,'got':0.27,'fair':0.2,'sundown':0.75,'leave':0.41,'oneday':0.2,'again':0.2,'sunset':0.54,'say':0.34,'no':3.4}
import os,threading
LK=threading.Lock(); WH=None
if os.environ.get('WHISPER'):
    from faster_whisper import WhisperModel; WH=WhisperModel(os.environ['WHISPER'],device='cpu',compute_type='int8',cpu_threads=2)
def align(k,text):
    a,sr=sf.read(f'{A}/{k}.wav'); dur=len(a)/sr; w=[x for x in re.split(r'[\s]+',text)]
    toks=[re.sub(r"[^a-z' ]",'',x.lower().replace('-',' ')).split() for x in w]
    d=Decoder(samprate=16000,loglevel='FATAL')
    for t in {t for g in toks for t in g}:
        if d.lookup_word(t) is None:
            assert t in OOV,t; d.add_word(t,OOV[t],True)
    r=resample_poly(a,2,3); raw=(r/np.abs(r).max()*28000).astype(np.int16).tobytes()
    d.set_align_text(' '.join(t for g in toks for t in g)); d.start_utt(); d.process_raw(raw,full_utt=True); d.end_utt()
    segs=[s for s in (d.seg() or []) if not s.word.startswith(('<','['))]; n=sum(map(len,toks)); out=[]
    if len(segs)==n:
        i=0
        for x,g in zip(w,toks): out.append([x,segs[i].start_frame/100,(segs[i+len(g)-1].end_frame+1)/100]); i+=len(g)
    else:
        W=[]
        if WH: # aligner gave up: take word times from Whisper instead
            with LK: W=[x for q in WH.transcribe(resample_poly(a,2,3).astype(np.float32),language='en',word_timestamps=True,initial_prompt=text)[0] for x in q.words]
        if len(W)==len(w): return k,[[x,y.start,y.end] for x,y in zip(w,W)],dur
        print('fallback',k,len(segs),n,len(W)); L=np.cumsum([0]+[len(x)+1.5 for x in w]); L=L/L[-1]*dur; out=[[x,L[i],L[i+1]] for i,x in enumerate(w)]
    return k,out,dur
jobs=[(f'{e}/{i}',t) for e,v in EP.items() for i,t in [l[:2] for l in v['lines']]]
with ThreadPoolExecutor(4) as ex: R={k:(o,d) for k,o,d in ex.map(lambda j:align(*j),jobs)}
T={}
for n,(e,v) in enumerate(EP.items()):
    t=.12; shots=[]; chunks=[]; vo=[]
    for li,(i,text,*sp) in enumerate(v['lines']):
        o,d=R[f'{e}/{i}']; vo.append([i,round(t,3)]); cur=[]
        def flush():
            global_=[{'w':re.sub(r'[.,?!]+$','',x) if not x.endswith('?') else x,'a':round(a+t,3),'b':round(b+t,3)} for x,a,b in cur]
            if global_: chunks.append({'t0':global_[0]['a']-.05,'words':global_,**({'c':CC[sp[0]],'sp':sp[0]} if sp else {})})
            cur.clear()
        for x in o:
            if cur and (len(cur)>=(1 if e=='ep01' else 4) or sum(len(c[0])+1 for c in cur)+len(x[0])>17): flush()
            cur.append(x)
            if x[0][-1] in '.,?!': flush()
        flush()
        end=t+d+GAP.get(e,.2)+(H1 if e=='ep01' else HOLD).get(i,0); s0=0 if li==0 else shots[-1]['start']+shots[-1]['dur']
        shots.append({'id':i,'start':round(s0,3),'dur':round(end-.06-s0,3)}); t=end
    for a,b in zip(chunks,chunks[1:]+[None]): a['t1']=min(b['t0'] if b else 1e9,a['words'][-1]['b']+.45)
    s0=shots[-1]['start']+shots[-1]['dur']; end=0 if v.get('look') else 3.0
    if end: shots.append({'id':'road','start':round(s0,3),'dur':end})
    T[e]={'index':0 if e=='ep01' else n-1,'chapter':v['chapter'],'title':v['title'],'nodes':v.get('nodes'),'accent':ACC[e],'look':v.get('look'),'dur':round(s0+end,3),'shots':shots,'chunks':chunks,'vo':vo}; print(e,T[e]['dur'],'s',len(chunks),'captions')
json.dump(T,open(P+'/timeline.json','w'),indent=0)
