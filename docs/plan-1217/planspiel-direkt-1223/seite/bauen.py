import re,base64,json,zlib,sys,os,glob,hashlib,datetime
from name import setzen,LESEN   # der Name auf dem Bildschirm steht an EINEM Ort: name.py
D=os.path.dirname(os.path.abspath(__file__))+'/'
r=lambda f:open(D+f,encoding='utf-8').read()
b=lambda f:base64.b64encode(open(D+f,'rb').read()).decode()
def pack(f):
    j=json.dumps(json.loads(r(f)),ensure_ascii=False,separators=(',',':')).encode()
    c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(j)+c.flush(); return base64.b64encode(z).decode(),len(j)
# Tag, Uhrzeit und Woche der Kopie stehen in den Daten (Minuten seit 1970, Uhr des Rechenkerns): nichts davon ist hier fest eingetragen
from zoneinfo import ZoneInfo
_J=datetime.datetime.fromtimestamp(json.loads(r('echt/bau/zusatz-kern.json'))['jetzt']*60,ZoneInfo('Europe/Berlin')); UM=_J.strftime('%H:%M'); DATUM=_J.strftime('%d.%m.%Y'); KWH=_J.isocalendar()[1]
REIHE=[z.strip() for z in r('reihenfolge.txt').split('\n') if z.strip() and not z.startswith('#') and os.path.exists(D+z.strip())]
KERNQ=[z.strip()[1:].strip() for z in r('reihenfolge.txt').split('\n') if z.startswith('!') and os.path.exists(D+z.strip()[1:].strip())]
REIHE=[f for f in REIHE if not f.startswith('!')]
# Die Seite baut sich unsichtbar auf, während die alte davor bedient wird: beide teilen sich einen Faden. Darum gibt der Aufbau ihn zwischen den großen Stücken frei (Klicks und Bilder gehen vor).
# Nach JEDER Datei eine Pause, und dort, wo eine Datei auf oberster Ebene /*LUFT*/ schreibt. Damit dabei kein Zeitgeber und kein Beobachter auf eine halb gebaute Seite trifft (eine spätere Datei wäre noch nicht da), hält BAU sie bis zum Ende des Aufbaus fest
# und lässt sie dann in ihrer Reihenfolge laufen. Ein Takt (setInterval) lässt seine Schläge bis dahin aus. Wer window.setTimeout schreibt, geht daran vorbei.
# HINTEN: Steht schon eine Stadt auf dem Bildschirm, kommt ihr Bild immer zuerst dran ; der Aufbau dahinter nimmt, was übrig bleibt (Vorrang „background“), spätestens nach 120 ms aber wieder ein Stück, damit er immer fertig wird.
ATME="const HINTEN=typeof BUEHNE!=='undefined'&&!!BUEHNE&&!!BUEHNE.erste&&!BUEHNE.erste(window)&&!!(window.scheduler&&window.scheduler.postTask);let ATEM=performance.now();const atme=()=>performance.now()-ATEM<8?null:new Promise(r=>{const da=()=>{ATEM=performance.now();r()};if(HINTEN){let n=0;const f=()=>{if(!n++)da()};window.scheduler.postTask(f,{priority:'background'}).catch(f);window.setTimeout(f,120);return}const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();da()};c.port2.postMessage(0)});"
ATME+="""
const BAU={da:false,l:[],weg:new Set()},spaet=f=>(...a)=>{if(BAU.da)return f(...a);BAU.l.push([0,()=>f(...a)])};
const setTimeout=(f,ms,...a)=>{const id=window.setTimeout(()=>{if(BAU.da)return f(...a);BAU.l.push([id,()=>f(...a)])},ms);return id},clearTimeout=id=>{if(!BAU.da)BAU.weg.add(id);window.clearTimeout(id)},setInterval=(f,ms,...a)=>window.setInterval(()=>{if(BAU.da)f(...a)},ms);
const requestAnimationFrame=f=>window.requestAnimationFrame(spaet(f)),[MutationObserver,ResizeObserver,IntersectionObserver]=['MutationObserver','ResizeObserver','IntersectionObserver'].map(n=>window[n]&&class extends window[n]{constructor(f,o){super(spaet(f),o)}});"""
LUFT='\nawait atme();\n'
FERTIG="BAU.da=true;for(const[id,f]of BAU.l.splice(0))if(!id||!BAU.weg.has(id))window.setTimeout(f,0);BAU.weg.clear();"
CSS=''.join(r(f[len(D):]) for f in sorted(glob.glob(D+'stil-*.css')) if not f.endswith('stil-neu.css'))
ZUS={os.path.basename(f)[7:-5]:json.loads(open(f,encoding='utf-8').read()) for f in sorted(glob.glob(D+'echt/bau/zusatz-*.json'))}
if 'vorab' in ZUS:
    hh=hashlib.sha256(open(D+'kern/kern.js','rb').read()+open(D+'rechner.js','rb').read()+open(D+'echt/bau/zusatz-kern.json','rb').read()).hexdigest()[:16]
    if ZUS['vorab'].get('#')!=hh: print('ACHTUNG: Der Ausgangsstand (zusatz-vorab.json) ist älter als der Rechner und bleibt draußen: Die Seite rechnet ihn selbst.'); del ZUS['vorab'] # alte Ergebnisse haben andere Felder: Sie zeigten „0 Std. offen“
open(D+'echt/bau/zusatz.json','w',encoding='utf-8').write(json.dumps(ZUS,ensure_ascii=False,separators=(',',':')))
d1,n1=pack('echt/bau/haeuser.json'); d2,n2=pack('echt/bau/rest.json'); d3,n3=pack('echt/bau/zusatz.json')
st=json.loads(r('maq/stadt.json'))
st={k:{q:v[q] for q in('x','y','aa','hh','f','art','name','links','reihe') if v.get(q) is not None} for k,v in st.items()}
GLOB='SMARTTAFEL DOSSIER MUSS NAECHSTE SELBST ANDERETAGE GELDWENN TAEGLICH JOSANHIER KETTEN AUFFAELLIG FADEN AUFBAU EINVORN SIEBEN WW HANDY GELERNTEINS FAHRTNOCH VORLIEB SPIEL SIGNALW EMPF PROBEN GELDENDE ZWEIWEGE PROJEKTVOR NURLESEN KLAR GESTEN ZEITNEU faelleVon hatFall BETR EINST EINAPP INAPP VONW STOPPAPP ANTWAPP WER abhaengig rangGrund ratKern preisO gleichO entscheidungsKarte NACHWEIS std stdM komma zahl uhrM szene ALT GERECHNET MZ ZIELE AN R PROT NEHMEN KOSTEN RECHNER KERN ZUSATZ RF KOMB ZIEL zielSchritte fallGleich NM FZN S PROFIL FALL FAKT HAUS OBJ BS MA O NAM TAGL DATEN REST SUCHL PRUEF MOTOR ALLE BHF BRK profil faelle fallSetzen malen oeffnen act modus ortOeffnen zumDing lage flug schritt stufe F hausZustand opts KOMB HALT WOLIEGT EIN unter kopf innen LOHNHAUS EINEANTWORT EMPFOHLEN RAUML QMLEIT'.split()
js='\n'.join(['(async()=>{',LESEN,
 # die Daten sind gepackt; der Browser packt sie selbst aus, ganz ohne Netz
 '''const auspacken=b=>{let aus=new Uint8Array(1<<22),n=0,pos=0,bit=0,voll=0;const hole=k=>{while(voll<k){bit|=b[pos++]<<voll;voll+=8}const v=bit&((1<<k)-1);bit>>>=k;voll-=k;return v},platz=k=>{if(n+k>aus.length){const g=new Uint8Array(aus.length*2);g.set(aus);aus=g}},baum=l=>{const z=new Uint16Array(16),o=new Uint16Array(16),s=new Uint16Array(l.length);for(const x of l)z[x]++;z[0]=0;for(let i=1;i<16;i++)o[i]=o[i-1]+z[i-1];for(let i=0;i<l.length;i++)if(l[i])s[o[l[i]]++]=i;return{z,s}},lies=t=>{let c=0,f=0,i=0;for(let k=1;k<16;k++){c|=hole(1);const z=t.z[k];if(c-z<f)return t.s[i+(c-f)];i+=z;f+=z;f<<=1;c<<=1}throw new Error('Daten')};
const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],RF=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
for(let ende=0;!ende;){ende=hole(1);const art=hole(2);if(!art){bit=0;voll=0;let k=b[pos]|b[pos+1]<<8;pos+=4;platz(k);while(k--)aus[n++]=b[pos++];continue}let L,D;if(art===1){const l=[];for(let i=0;i<288;i++)l.push(i<144?8:i<256?9:i<280?7:8);L=baum(l);D=baum(Array(30).fill(5))}else{const hl=hole(5)+257,hd=hole(5)+1,hc=hole(4)+4,c=Array(19).fill(0);for(let i=0;i<hc;i++)c[RF[i]]=hole(3);const C=baum(c),l=[];while(l.length<hl+hd){const s=lies(C);if(s<16)l.push(s);else{const v=s===16?l[l.length-1]:0;let k=s===16?3+hole(2):s===17?3+hole(3):11+hole(7);while(k--)l.push(v)}}L=baum(l.slice(0,hl));D=baum(l.slice(hl))}for(;;){const s=lies(L);if(s<256){platz(1);aus[n++]=s}else if(s===256)break;else{const k=LB[s-257]+hole(LE[s-257]),d=lies(D),w=DB[d]+hole(DE[d]);platz(k);for(let i=0;i<k;i++,n++)aus[n]=aus[n-w]}}}return new TextDecoder().decode(aus.subarray(0,n))};
const holen=async t=>{const b=Uint8Array.from(atob(t),c=>c.charCodeAt(0));let x='';try{x=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}catch(e){x=''}return JSON.parse(wortS(x||auspacken(b)))};''',
 "let DATEN,REST,ZUSATZ;try{[DATEN,REST,ZUSATZ]=await Promise.all(['d1','d2','d3'].map(i=>holen(document.getElementById(i).textContent.trim())))}catch(e){document.getElementById('laden').className='';document.getElementById('laden').textContent='Dieser Browser ist zu alt für den Entwurf. Bitte öffne die Datei in einem aktuellen Chrome, Edge, Firefox oder Safari.';return}",
 'const STADT='+json.dumps(st,ensure_ascii=False)+';','const MODULE='+r('module.json')+';',f"const UM='{UM}',DATUM='{DATUM}',KWH={KWH};",'const VERSION="@@VERSION@@";',f"const LOGO='data:image/png;base64,{b('logo-gold.png')}';",ATME,*[r(f).replace('/*LUFT*/',LUFT)+LUFT for f in REIHE],
 "leute();$('laden').remove();"+LUFT+"profil('gf');Object.assign(window,{RE,"+','.join(GLOB)+'});window.FERTIG=1;'+FERTIG,'})();'])
kq='\n'.join(r(f) for f in KERNQ)
js=js.replace('/*KERN-KENNT-VORLIEBEN*/true','true' if 'vorlieben' in kq else 'false') # kennt der Rechner sie nicht, zeigt die Seite sie nicht an: Ein Feld ohne Wirkung hilft niemandem
# Eine Schrift und ein Maß für App und Stadt (MAQUETTE, public/fonts/josan-1.css, Lizenz josan-OFL.txt): Die Schrift steckt in der Seite, darum fällt ihr @font-face hier weg
JO=re.sub(r'/\*.*?\*/|@font-face\{[^}]*\}','',r('josan-1.css'),flags=re.S).strip()+'\n'
h=f'''<!DOCTYPE html>
<html lang="de" data-jo="stadt"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>JOSAN Planspiel</title>
<style>@font-face{{font-family:Inter;font-weight:100 900;font-display:swap;size-adjust:102%;src:url(data:font/woff2;base64,{b('josan-1.woff2')}) format('woff2')}}
{JO}
#laden{{position:fixed;inset:0;display:grid;place-items:center;background:#07121d;color:#b4c8d8;z-index:99;font-size:15px;padding:30px;text-align:center}}#laden{{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-size:14px;color:#a9bccb}}#laden::before{{content:'JOSAN';color:#ffcf80;font-size:20px;font-weight:600;letter-spacing:.2em;text-indent:.2em}}#laden.baut::after{{content:'';width:180px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#61ebc5,transparent) 0 0/90px 2px no-repeat #ffffff14;animation:baut 1.4s ease-in-out infinite}}@keyframes baut{{from{{background-position:-90px 0}}to{{background-position:270px 0}}}}@media(prefers-reduced-motion:reduce){{#laden.baut::after{{animation:none;background-position:45px 0}}}}
{r('alt-beispiel/stil.css')}{r('stil-neu.css')}{CSS}</style></head><body><div id="laden" class="baut">Die Stadt wird aufgebaut …</div><div id="rahmen">
<div id="leiste" role="navigation" aria-label="Menü der App"></div>
<header><div class="marke"><b>JOSAN</b><div class="reiter"><span>Mein Überblick</span><span class="an">Planspiel</span></div></div><nav id="modi" aria-label="Vier Ansichten der Stadt"></nav><div class="rechts" id="rechts"></div></header>
<div id="flaeche"><main id="stadt"><div id="szene"><div id="welt"><img id="umland" alt="" draggable="false" src="data:image/webp;base64,{b('umland.webp')}"><img alt="Unsere Stadt" draggable="false" src="data:image/webp;base64,{b('stadt.webp')}"><svg viewBox="0 0 2600 1700" aria-hidden="true"><defs><filter id="licht" x="-60%" y="-70%" width="220%" height="240%"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="warm"><stop stop-color="#ffce72" stop-opacity=".9"/><stop offset="1" stop-color="#ffbd50" stop-opacity="0"/></radialGradient></defs><g id="boden"></g><g id="leute"></g><g id="kraene"></g><g id="akteure"></g></svg></div><div id="schilder"></div><div id="hinweis" hidden></div></div>
<div class="glas" id="werte"></div><button id="legL" data-do="legende" title="Legende öffnen"><span><i style="background:#61ebc5"></i>erledigt</span><span><i style="background:#ffcf80"></i>wartet</span><span><i style="background:#ff8974"></i>blockiert</span><span><i style="background:#83baff"></i>kommt noch</span><span><i style="background:#c7a6ff"></i>Probe</span></button><div class="glas" id="werkzeug"></div><div class="glas" id="ebenen" hidden></div><div id="meldung" role="status"></div>
<div class="glas" id="zeit"><button id="los" data-do="los"></button><div class="uhr"><small id="uhrT"></small><b id="uhrZ"></b></div><div class="schiene"><div class="gleis" id="gleis"><input type="range" id="zug" min="0" max="10" value="0" aria-label="Durch die Zeit gehen"><i id="jetztM" hidden></i></div><div class="marken" id="marken"></div></div><button class="tempo" id="tempo" data-do="tempo" title="Tempo"></button><button class="zurueck" data-do="vonvorn" title="Von vorn" aria-label="Von vorn"><svg class="ico" viewBox="0 0 24 24"><path d="M3 5V11H9M3 11A9 9 0 1 1 5 18"/></svg></button></div>
<div id="innen" hidden><div id="innenKopf"></div><div id="schnitt"></div><div class="raumtabs" id="raumtabs"></div></div><div class="glas" id="tourBar" hidden></div><div id="toast" hidden role="status"></div></main>
<aside id="seite" aria-label="Der Fall"><div id="tafelR"></div></aside></div></div><dialog id="fenster"></dialog>
<script type="text/plain" id="d1">{d1}</script><script type="text/plain" id="d2">{d2}</script><script type="text/plain" id="d3">{d3}</script>
<script id="kq">{kq}</script>
<script>
{js}
</script></body></html>'''
aus=sys.argv[1] if len(sys.argv)>1 else 'JOSAN-Planspiel-echt.html'
h=setzen(h)
ver='V2 · '+datetime.datetime.now().strftime('%d.%m.%Y %H:%M')+' · '+hashlib.sha256(h.encode()).hexdigest()[:8]
h=h.replace('@@VERSION@@',ver)
open(D+aus,'w',encoding='utf-8').write(h); print(ver); print(len(h.encode())//1024,'KB, Daten',(n1+n2+n3)//1024,'KB gepackt auf',(len(d1)+len(d2)+len(d3))//1024,'KB,',len(REIHE),'Dateien, Kern',len(kq)//1024,'KB')
