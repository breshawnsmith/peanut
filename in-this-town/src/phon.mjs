import {phonemize} from 'phonemizer'; import fs from 'fs';
const eps=JSON.parse(fs.readFileSync(process.argv[2])); const out={};
const FIX=[[/\bKael\b/g,'Kale'],[/\bDraven\b/g,'Drayven'],[/\bElara\b/g,'Elahra'],[/\bHalric\b/g,'Hallrick'],[/\bGreyfang/g,'Grey fang'],[/\bEmberfang/g,'Ember fang'],[/\bIronmaw/g,'Iron maw'],[/\bGemscale\b/g,'Gem scale'],[/\bStonecrest\b/g,'Stone crest']];
for(const [k,e] of Object.entries(eps)) for(const [id,t] of e.lines){
  let s=t; for(const [a,b] of FIX) s=s.replace(a,b);
  let r=''; for(const part of s.split(/([.,?!;:]+)/)){ if(/^[.,?!;:]+$/.test(part)) r+=part; else if(part.trim()){ r+=(r?' ':'')+(await phonemize(part.trim(),'en')).join(' ').trim(); } }
  out[k+'/'+id]=r.replace(/ʲ/g,'j').replace(/r/g,'ɹ').replace(/x/g,'k').replace(/ɬ/g,'l');
}
fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));
