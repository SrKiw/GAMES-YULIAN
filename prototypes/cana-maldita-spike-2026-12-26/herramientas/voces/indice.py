# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
# Copies the chosen recordings into the game and writes js/voces-indice.js. Args: the game folder
import json,shutil,os,sys
S='voces/'; G=sys.argv[1]+'/'; o={}
for c in ['sword','archer','heavy','mage']:
    d=json.load(open(S+f'indice-{c}.json'))[c]; o[c]=d; os.makedirs(G+f'voces/{c}',exist_ok=True)
    for n,_ in d.values(): shutil.copy(S+f'{c}/{n}.mp3',G+f'voces/{c}/{n}.mp3')
t="".join(open(G+'js/voz.js',encoding='utf-8').readlines()[:3])+"// The recordings of the four heroes: for each class, the exact line, its file in voces/<class>/ and how many seconds it lasts.\n'use strict';\n\nconst VOCES_INDICE = {\n"
for c in o: t+=f"  {c}: {{\n"+"".join(f"    {json.dumps(k,ensure_ascii=False)}: {json.dumps(v)},\n" for k,v in o[c].items())+"  },\n"
open(G+'js/voces-indice.js','w',encoding='utf-8').write(t+"};\n")
