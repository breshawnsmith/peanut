// phon.mjs <root> <ep> : narration text -> phonemes, written to voice/<ep>.phonemes.json
import {phonemize} from 'phonemizer';import fs from 'fs';
const [,,root,ep]=process.argv;const E=JSON.parse(fs.readFileSync(root+'/episodes.json'))[ep];const out={};
const FIX=[[/\bKael\b/g,'Kale'],[/\bDraven\b/g,'Drayven'],[/\bDarius\b/g,'Dariuss'],[/\bElara\b/g,'Elahra'],[/\bGreyfang/g,'Grey fang'],[/\bEmberfang/g,'Ember fang'],[/\bIronmaw/g,'Iron maw'],[/\bIronback\b/g,'Iron back'],[/\bMagi\b/g,'mayjai']];
for(const [id,t,sp] of E.lines){let s=t;for(const [a,b] of FIX)s=s.replace(a,b);const lang=['kael','darius','amara'].includes(sp)?'en-us':'en';
 let r='';for(const part of s.split(/([.,?!;:]+)/)){if(/^[.,?!;:]+$/.test(part))r+=part;else if(part.trim())r+=(r?' ':'')+(await phonemize(part.trim(),lang)).join(' ').trim()}
 out[id]=r.replace(/ʲ/g,'j').replace(/r/g,'ɹ').replace(/x/g,'k').replace(/ɬ/g,'l').replace(/̩/g,'')}
fs.writeFileSync(`${root}/voice/${ep}.phonemes.json`,JSON.stringify(out,null,1));
