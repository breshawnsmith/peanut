"""Read whole scenes in a cast voice, one take per scene so the reading keeps its flow.
voice_clone.py <jobs.json: [{ids,text,seed,out}]> <Qwen3-TTS Base folder> <voice/cast> <character>"""
import sys,json,time,torch,soundfile as sf,os
from qwen_tts import Qwen3TTSModel
m=Qwen3TTSModel.from_pretrained(sys.argv[2],device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa')
RT=json.load(open(sys.argv[3]+'/cast.json'))[sys.argv[4]]['text']
p=m.create_voice_clone_prompt(ref_audio=f'{sys.argv[3]}/{sys.argv[4]}.wav',ref_text=RT,x_vector_only_mode=False)
for j in json.load(open(sys.argv[1])):
    if os.path.exists(j['out']): continue
    t=time.time(); torch.manual_seed(j['seed']); w,sr=m.generate_voice_clone(text=j['text'],language='English',voice_clone_prompt=p,max_new_tokens=500); sf.write(j['out'],w[0],sr); print(j['out'],round(len(w[0])/sr,1),'s in',round(time.time()-t,1),flush=True)
