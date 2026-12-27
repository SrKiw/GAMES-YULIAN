# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
# Reads lineas.json, says every line with a synthetic voice, colours it for its hero, trims and levels it. Args: out dir, [class], [max lines]
import json,sys,re,os,glob,subprocess,unicodedata,warnings; warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf
out,solo,tope=sys.argv[1],(sys.argv[2] if len(sys.argv)>2 else ''),int(sys.argv[3]) if len(sys.argv)>3 else 999
L=json.load(open('lineas.json'))
R='rubberband=pitch={}:formant=shifted:pitchq=quality'
def st(n): return 2**(n/12)
REPARTO={ # motor, voice, pace, semitones, colour
 'sword': ('piper','es_ES-sharvard-medium',0,1.0,-1.5,'equalizer=f=170:t=q:w=1:g=3,equalizer=f=3000:t=q:w=1:g=2'),
 'archer':('kokoro','em_alex',None,1.09,+2.0,'highpass=f=130,equalizer=f=2600:t=q:w=1:g=3'),
 'heavy': ('piper','es_ES-sharvard-medium',0,1.06,-5.5,'equalizer=f=120:t=q:w=1:g=4,equalizer=f=2400:t=q:w=1:g=3'),
 'mage':  ('piper','es_ES-carlfm-x_low',0,0.90,0.0,'aecho=0.9:0.5:38|71:0.14|0.08,equalizer=f=3500:t=q:w=1:g=2')}
kok=None; pip={}
def dice(c,t):
    global kok
    m,v,sid,ritmo,_,_=REPARTO[c]
    if m=='kokoro':
        if kok is None:
            from kokoro_onnx import Kokoro; kok=Kokoro('dl/kokoro/kokoro-v1.0.onnx','dl/kokoro/voices-v1.0.bin')
        return kok.create(t,voice=v,speed=ritmo,lang='es-419')
    from piper import PiperVoice,SynthesisConfig
    if v not in pip: pip[v]=PiperVoice.load(glob.glob(f'dl/{v}/*/*.onnx')[0]); pip[v].config.espeak_voice='es-419'
    p=pip[v]; np.random.seed(7); sil=np.zeros(int(p.config.sample_rate*.16),'float32'); tr=[]
    for k in p.synthesize(t,SynthesisConfig(speaker_id=sid,length_scale=1/ritmo)): tr+=[k.audio_float_array,sil]
    return np.concatenate(tr),p.config.sample_rate
def habla(t): # what is read aloud: signs the voice would trip over
    t=t.replace('«','').replace('»','').replace('UASD','uás').replace('…',', ').replace('"','')
    if t.isupper() or t=='¡OH SÍ, HERMANO!': t=['¡Oh, sí, hermano!','¡Oh sí! ¡Hermano!','¡Oh, sí! ¡Hermano mío!'][0]
    return re.sub(r'\s+',' ',re.sub(r',\s*([!?.,])',r'\1',t)).strip().rstrip(',')
def nombre(i,t):
    s=unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode(); return f"{i:02d}"
import oye,difflib,tempfile
NUM={'0':'cero','1':'uno','2':'dos','3':'tres','4':'cuatro','5':'cinco','11':'once'}
def llano(t):
    t=re.sub(r'\d+',lambda m:NUM.get(m[0],m[0]),t.lower()); t=unicodedata.normalize('NFD',t).encode('ascii','ignore').decode(); return ''.join(re.findall('[a-z]+',t))
def entiende(f,t):
    x,s=sf.read(f,dtype='float32'); x=np.concatenate([np.zeros(s//3,'float32'),x,np.zeros(s,'float32')]); r=oye.r.create_stream(); r.accept_waveform(s,x); oye.r.decode_stream(r); o=r.result.text.strip(); return difflib.SequenceMatcher(None,llano(o),llano(t)).ratio(),o
notas=[]
res=json.load(open(out+'/indice.json')) if os.path.exists(out+'/indice.json') else {}
for c in ([solo] if solo else L):
    os.makedirs(f'{out}/{c}',exist_ok=True); res[c]={}
    for i,t in enumerate(L[c][:tope]):
        mejor=None
        for vez in range(6):
          a,s=dice(c,habla(t) if vez<3 or REPARTO[c][0]=='piper' else habla(t).replace(',','')); w=f'{out}/{c}.tmp.wav'; sf.write(w,a,s); n=nombre(i+1,t); f=f'{out}/{c}/{n}.mp3'; _,_,_,_,p,col=REPARTO[c]
          grito=t.startswith('¡'); col+=',acompressor=threshold=-20dB:ratio=5:attack=4:release=90:makeup=4' if grito else ',acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2'
          if t=='¡OH SÍ, HERMANO!': col+=',aecho=0.9:0.6:90|190:0.18|0.1'
          rec='silenceremove=start_periods=1:start_threshold=-52dB:start_silence=0.07'
          x=subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',f"aresample=44100,{R.format(round(st(p+(1.5 if grito else 0)),4))},{col},{rec},areverse,{rec},areverse,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=44100",'-ac','1','-b:a','64k','-map_metadata','-1',f],capture_output=True,text=True)
          if x.returncode: print(c,t,x.stderr[:300]); continue
          q,o=entiende(f,habla(t))
          if mejor is None or q>mejor[0]: mejor=(q,o,open(f,'rb').read())
          if q>0.93 or REPARTO[c][0]=='kokoro': break
        open(f,'wb').write(mejor[2]); res[c][t]=[n,round(sf.info(f).duration,2)]; notas.append((round(mejor[0],2),c,t,mejor[1]))
    os.path.exists(f'{out}/{c}.tmp.wav') and os.remove(f'{out}/{c}.tmp.wav')
json.dump(res if not solo else {c:res[c]},open(f'{out}/indice{"-"+solo if solo else ""}.json','w'),ensure_ascii=False,indent=1)

for n in sorted(notas): print(*n,sep=' | ')
