# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
import sherpa_onnx as so, soundfile as sf, sys, numpy as np, glob
r=so.OfflineRecognizer.from_whisper(encoder='dl/whisper/sherpa-onnx-whisper-base/base-encoder.onnx',decoder='dl/whisper/sherpa-onnx-whisper-base/base-decoder.onnx',tokens='dl/whisper/sherpa-onnx-whisper-base/base-tokens.txt',language='es',num_threads=1)
def f0(x,s):
    out=[]
    n=int(s*.04)
    for i in range(0,len(x)-n,n//2):
        w=x[i:i+n]; 
        if np.sqrt((w**2).mean())<.03: continue
        w=w-w.mean(); a=np.correlate(w,w,'full')[n-1:]; lo,hi=int(s/350),int(s/60); j=lo+a[lo:hi].argmax()
        if a[j]>.5*a[0]: out.append(s/j)
    return np.median(out) if out else 0
if __name__=='__main__':
  for f in sorted(sys.argv[1:]):
    x,s=sf.read(f,dtype='float32'); x=x if x.ndim==1 else x[:,0]
    st=r.create_stream(); st.accept_waveform(s,x); r.decode_stream(st)
    print(f"{f.split('/')[-1]:28} {len(x)/s:5.2f}s f0 {f0(x,s):4.0f}  {st.result.text.strip()}")
