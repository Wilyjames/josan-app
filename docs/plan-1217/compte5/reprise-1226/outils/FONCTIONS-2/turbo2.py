import sherpa_onnx,time,json,sys,os
from cmp import les
import numpy as np
d,txt,arten,sp,aus=sys.argv[1:6]
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder='turbo/turbo-encoder.int8.onnx',decoder='turbo/turbo-decoder.int8.onnx',tokens='turbo/turbo-tokens.txt',language='' if sp=='auto' else sp,num_threads=4)
out={}
for a in arten:
    for i,s in enumerate(l.strip() for l in open(txt) if l.strip()):
        x,r=les(f'{d}/{a}{i:03d}.wav'); st=R.create_stream(); st.accept_waveform(r,np.concatenate([x.astype(np.float32)/32768,np.zeros(8000,np.float32)])); R.decode_stream(st); out[f'{a}{i:03d}']={'satz':s,'text':st.result.text.strip(),'lang':getattr(st.result,'lang','')}
        json.dump(out,open(aus,'w'),ensure_ascii=False,indent=0)
