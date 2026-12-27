// PROTOTYPE - NOT FOR PRODUCTION
// Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
// Date: 2026-12-27
const fs=require('fs'),vm=require('vm');const G=process.argv[2];
const c=vm.createContext({console,window:{},addEventListener(){}});
const src=['fichas','voces','dialogos'].map(f=>fs.readFileSync(G+'/js/'+f+'.js','utf8')).join('\n').replace(/'use strict';/g,'');
vm.runInContext(src+';globalThis.V=VOCES;globalThis.D=DIALOGOS;globalThis.F=FICHAS',c);
const H=['sword','archer','heavy','mage'],r={};
for(const h of H){const s=new Set([c.F[h].frase,...c.V.frases[h],'¡'+c.V.definitiva[h][0]+'!']);
 for(const q in c.D)if(Array.isArray(c.D[q]))for(const e of c.D[q])for(const [w,t] of e.dice||[]){const x=w==='yo'?(typeof t==='string'?t:t[h]):w===h?t:null;if(x)s.add(x);}
 if(h==='heavy')s.add('¡OH SÍ, HERMANO!'); r[h]=[...s];}
fs.writeFileSync('lineas.json',JSON.stringify(r,null,1));console.log(H.map(h=>r[h].length));
