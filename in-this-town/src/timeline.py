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
OOV={'interesting':'IH N T R AH S T IH NG','miller':'M IH L ER','nell':'N EH L','mr':'M IH S T ER','mrs':'M IH S IH Z','cole':'K OW L','ironback':'AY ER N B AE K','darius':'D ER AY AH S','magi':'M EY JH AY','kael':'K EY L','draven':'D R EY V AH N','stonecrest':'S T OW N K R EH S T','titan':'T AY T AH N','halric':'HH AE L R IH K','venn':'V EH N','elara':'IH L AA R AH','greyfangs':'G R EY F AE NG Z','emberfangs':'EH M B ER F AE NG Z','ironmaws':'AY ER N M AO Z','ironmaw':'AY ER N M AO','armour':'AA R M ER','gemscale':'JH EH M S K EY L','burrower':'B ER OW ER','regalia':'R AH G EY L Y AH','primordial':'P R AY M AO R D IY AH L','baroness':'B EH R AH N AH S','voss':'V AO S','archmage':'AA R CH M EY JH','mage':'M EY JH','magus':'M EY G AH S','aura':'AO R AH'}
CC={'kael':'#ffe14d','darius':'#ff9d7a','halden':'#e2a6ff','elara':'#a8f0dc','amara':'#ffb0dc'}
CC|={'dad':'#ffb27a','mom':'#ffb0dc','priest':'#c9b8ff','both':'#ffb27a','man':'#bfe8d4'} # SCP series
CM={'elara':'#ffd35c','kael':'#ffeeb8'} # mind to mind
GAP={'ep01':.22}
# ep01: beats where the picture has to land before anyone speaks again
H1={'hook':.5,'cost':.5,'seventy':.05,'worth':.12,'keep':.25,'rot':.2,'yes':.55,'prep':.25,'each':.2,'loss':.9,'knight':.25,'aura':.35,'first':1.0,'magi':.6,'count12':.35,'spear':.9,'noble':.6,'ladder':.7,'years':.8,'arrive':.2,'bowed':.7,'voss':.25,'line':.15,'fail':.3,'turn':.5,'eight':.9,'out':.4,'hours':.3,'hear':.6,'comm':.35,'mind':.4,'letin':.5,'nine':.6,'law':.45,'threat':.7,'streams':.8,'duke':.5,'body':.5,'name':.8,'singular':.7,'bleed':.4,'ember':.5,'wind':.9,'plate':.3,'bottom':.6,'cheer':.8,'sell':.12,'two40':.25,'gave':.35,'cold':.6,'evil':.35,'vow':.9,'night':.4,'wake':.8,'what':.6,'silent':.9,'cut':.8,'hand':2.0}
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
ONLY=os.environ.get('ONLY') # rebuild one episode and keep the others as they are
jobs=[(f'{e}/{i}',t) for e,v in EP.items() if not ONLY or e==ONLY for i,t in [l[:2] for l in v['lines']]]
with ThreadPoolExecutor(4) as ex: R={k:(o,d) for k,o,d in ex.map(lambda j:align(*j),jobs)}
T=json.load(open(P+'/timeline.json')) if ONLY else {}
for n,(e,v) in enumerate(EP.items()):
    if ONLY and e!=ONLY: continue
    t=.12; shots=[]; chunks=[]; vo=[]
    for li,(i,text,*sp) in enumerate(v['lines']):
        o,d=R[f'{e}/{i}']; vo.append([i,round(t,3)]); cur=[]
        def flush():
            global_=[{'w':re.sub(r'[.,?!]+$','',x) if not x.endswith('?') else x,'a':round(a+t,3),'b':round(b+t,3)} for x,a,b in cur]
            if global_: chunks.append({'t0':global_[0]['a']-.05,'words':global_,**({'c':(CC if len(sp)<2 else CM)[sp[0]],'sp':sp[0],**({'m':1} if len(sp)>1 else {})} if sp else {})})
            cur.clear()
        for x in o:
            if cur and (len(cur)>=(1 if v.get('look')=='toy' else 4) or sum(len(c[0])+1 for c in cur)+len(x[0])>17): flush()
            cur.append(x)
            if x[0][-1] in '.,?!': flush()
        flush()
        end=t+d+v.get('gap',{}).get(i,GAP.get(e,.2))+(v.get('hold') or (H1 if e=='ep01' else HOLD)).get(i,0); s0=0 if li==0 else shots[-1]['start']+shots[-1]['dur']
        shots.append({'id':i,'start':round(s0,3),'dur':round(end-.06-s0,3)}); t=end
    for a,b in zip(chunks,chunks[1:]+[None]): a['t1']=min(b['t0'] if b else 1e9,a['words'][-1]['b']+.45)
    s0=shots[-1]['start']+shots[-1]['dur']; end=0 if v.get('look') else 3.0
    if end: shots.append({'id':'road','start':round(s0,3),'dur':end})
    if v.get('card'): shots.append({'id':e+'_card','start':round(s0,3),'dur':v['card']}); end=v['card'] # cut to black, then the number
    T[e]={'index':0 if e=='ep01' else n-1,'chapter':v.get('chapter'),'title':v['title'],'nodes':v.get('nodes'),'accent':v.get('accent') or ACC[e],'look':v.get('look'),**({'clean':1} if v.get('clean') else {}),'dur':round(s0+end,3),'shots':shots,'chunks':chunks,'vo':vo,'cut':v.get('cut'),'card':v.get('card'),'comm':[l[0] for l in v['lines'] if len(l)>3]}; print(e,T[e]['dur'],'s',len(chunks),'captions')
json.dump(T,open(P+'/timeline.json','w'),indent=0)
