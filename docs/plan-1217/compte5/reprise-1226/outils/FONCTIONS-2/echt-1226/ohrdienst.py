# kleines Ohr : POST float32 16 kHz -> Text (Whisper turbo offline, aktuelle Hilfe). Port 8899
import json,numpy as np,hilfe3 as h
from http.server import BaseHTTPRequestHandler,HTTPServer
HI=json.load(open('hilfe-jetzt.json'))['jetzt']
class A(BaseHTTPRequestHandler):
    def do_POST(s):
        x=np.frombuffer(s.rfile.read(int(s.headers['content-length'])),np.float32).astype(float); ck,cv=h.E.run(None,{'mel':h.mel(x)}); t,g=h.dec(ck,cv,HI)
        b=json.dumps({'text':t,'guete':float(g)}).encode(); s.send_response(200); s.send_header('content-length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def log_message(s,*a): pass
HTTPServer(('127.0.0.1',8899),A).serve_forever()
