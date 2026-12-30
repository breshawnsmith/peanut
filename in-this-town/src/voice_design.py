"""Design a character voice from a description. voice_design.py <Qwen3-TTS VoiceDesign folder> <jobs.json: [{text,instruct,seed,out}]>"""
import sys,json,time,torch,soundfile as sf,os
os.environ['TOKENIZERS_PARALLELISM']='false'
from qwen_tts import Qwen3TTSModel
t=time.time(); m=Qwen3TTSModel.from_pretrained(sys.argv[1],device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa'); print('load',time.time()-t,flush=True)
for j in json.load(open(sys.argv[2])):
    if os.path.exists(j['out']): continue
    t=time.time(); torch.manual_seed(j.get('seed',0)); w,sr=m.generate_voice_design(text=j['text'],language='English',instruct=j['instruct'],max_new_tokens=j.get('max',1200),**j.get('kw',{})); sf.write(j['out'],w[0],sr); print(j['out'],round(len(w[0])/sr,1),'s in',round(time.time()-t,1),flush=True)
