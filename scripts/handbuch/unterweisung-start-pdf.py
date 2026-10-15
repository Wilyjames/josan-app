"""Print-quality German / Turkish employee training from the same lesson source as HTML."""
from pathlib import Path
from io import BytesIO
from html import escape
import json
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, Color, white
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF, renderSVG

ROOT = Path('output/unterweisung-start').resolve()
OUT = Path('output/pdf/unterweisung-start').resolve()
OUT.mkdir(parents=True, exist_ok=True)
DATA = json.loads((ROOT/'inhalt.json').read_text(encoding='utf-8'))
pdfmetrics.registerFont(TTFont('Josan', 'C:/Windows/Fonts/segoeui.ttf'))
pdfmetrics.registerFont(TTFont('JosanBold', 'C:/Windows/Fonts/segoeuib.ttf'))
W,H = A4
NAVY = HexColor('#142A40'); GOLD = HexColor('#B89553')
INK = HexColor('#1C2B39'); MUTED = HexColor('#536270')
LINE = HexColor('#DCE2E6'); GREEN = HexColor('#27734B')
AUDIT = []
IMAGE_CACHE = {}

def para(c, text, x, y, width, size=11.5, leading=None, color=INK, bold=False, min_y=None):
    style = ParagraphStyle('p',fontName='JosanBold' if bold else 'Josan',fontSize=size,
       leading=leading or size*1.42,textColor=color,splitLongWords=False)
    p = Paragraph(escape(str(text)).replace('\n','<br/>'), style)
    pw,ph = p.wrap(width, H)
    if min_y is not None and y-ph < min_y:
        raise ValueError(f'Text overflow: {text[:100]} ({(y-ph)/mm:.1f} mm)')
    p.drawOn(c,x,y-ph)
    return y-ph

def rule(c,x,y,w,color=LINE):
    c.setStrokeColor(color); c.setLineWidth(.65);c.line(x,y,x+w,y)

def label(c,text,x,y,color=GOLD):
    c.setFillColor(color);c.setFont('JosanBold',8.3);c.drawString(x,y,text)

def qr_drawing():
    qr=QrCodeWidget('https://josan-cockpit.de/')
    x1,y1,x2,y2=qr.getBounds();d=Drawing(100,100,transform=[100/(x2-x1),0,0,100/(y2-y1),0,0]);d.add(qr)
    return d

QR=qr_drawing()
renderSVG.drawToFile(QR,str(ROOT/'qr-app.svg'))

def frame(c,m,l,page,total):
    color=HexColor(m['color']);u=DATA['ui'][l]
    c.setFillColor(color);c.rect(0,H-4*mm,W,4*mm,fill=1,stroke=0)
    label(c,'JOSAN COCKPIT',15*mm,H-12*mm,NAVY)
    c.setFillColor(MUTED);c.setFont('Josan',8.2)
    c.drawRightString(W-15*mm,H-12*mm,f"{u['day']} {m['day']}/4 · {u['language']}")
    rule(c,15*mm,18*mm,W-30*mm)
    c.setFont('Josan',7.2);c.setFillColor(MUTED)
    c.drawString(15*mm,12*mm,'Josan-Bahnbetrieb · 12.10.2026')
    c.drawRightString(W-15*mm,12*mm,f'{page} / {total}')
    short='App-Bilder mit Beispieldaten.' if l=='de' else 'Örnek verilerle uygulama görselleri.'
    c.drawString(15*mm,7.5*mm,short)

def image_reader(path):
    if path not in IMAGE_CACHE:
        im=Image.open(path).convert('RGB')
        target=1450 if '__pc.' in path else 1000
        if im.width>target:im.resize((target,round(im.height*target/im.width)),Image.Resampling.LANCZOS)
        # PDF images are encoded as JPEG, avoiding uncompressed multimegabyte screenshots.
        if im.width>target:im.thumbnail((target,20000),Image.Resampling.LANCZOS)
        stream=BytesIO();im.save(stream,format='JPEG',quality=86,optimize=True)
        IMAGE_CACHE[path]=(ImageReader(BytesIO(stream.getvalue())),im.width,im.height)
    return IMAGE_CACHE[path]

def screenshot(c,p,x,top,max_w,max_h,number=None):
    image,iw,ih=image_reader(p['path']);s=min(max_w/iw,max_h/ih);w=iw*s;h=ih*s;y=top-h
    c.setFillColor(white);c.setStrokeColor(LINE);c.roundRect(x-1*mm,y-1*mm,w+2*mm,h+2*mm,3*mm,fill=1,stroke=1)
    c.drawImage(image,x,y,width=w,height=h)
    if p.get('focus') and number:
        fx,fy=p['focus'];tx=x+fx*w;ty=top-fy*h
        cx=max(x+5*mm,min(x+w-19*mm,tx-10*mm));cy=max(y+5*mm,min(top-5*mm,ty))
        orange=HexColor('#D9552D');c.setStrokeColor(orange);c.setLineWidth(1.6)
        c.line(cx+4.5*mm,cy,tx,ty)
        c.line(tx-2*mm,ty-1.5*mm,tx,ty);c.line(tx-2*mm,ty+1.5*mm,tx,ty)
        c.setFillColor(orange);c.setStrokeColor(white);c.setLineWidth(1.2);c.circle(cx,cy,4.5*mm,fill=1,stroke=1)
        c.setFillColor(white);c.setFont('JosanBold',8.5);c.drawCentredString(cx,cy-2.7,str(number))
    return w,h,y

def box(c,title,text,x,top,w,background,stroke,size=10.5):
    style=ParagraphStyle('measure',fontName='Josan',fontSize=size,leading=size*1.42)
    p=Paragraph(escape(text),style);_,h=p.wrap(w-9*mm,H)
    height=h+19*mm;bottom=top-height
    if bottom<27*mm:raise ValueError('Box overflow '+title+' '+str(round(bottom/mm,1)))
    c.setFillColor(HexColor(background));c.roundRect(x,bottom,w,height,3*mm,fill=1,stroke=0)
    c.setFillColor(stroke);c.rect(x,bottom,1.3*mm,height,fill=1,stroke=0)
    para(c,title,x+4.5*mm,top-4*mm,w-9*mm,8.2,color=stroke,bold=True)
    para(c,text,x+4.5*mm,top-11*mm,w-9*mm,size,min_y=bottom+3*mm)
    return bottom

def cover(c,m,l,page,total):
    u=DATA['ui'][l];t=m[l];color=HexColor(m['color']);frame(c,m,l,page,total)
    c.setFillColor(color);c.roundRect(15*mm,181*mm,W-30*mm,92*mm,5*mm,fill=1,stroke=0)
    label(c,u['training'].upper(),23*mm,263*mm,HexColor('#E9D8B7'))
    para(c,t['title'],23*mm,252*mm,134*mm,25,leading=29,color=white,bold=True)
    para(c,t['goal'],23*mm,219*mm,130*mm,11.3,color=white)
    c.setFont('JosanBold',9);c.setFillColor(white);c.drawString(23*mm,190*mm,u['launch'])
    c.setFillColor(white);c.roundRect(158*mm,225*mm,29*mm,29*mm,2*mm,fill=1,stroke=0)
    c.saveState();c.translate(160*mm,227*mm);c.scale(.7,.7);renderPDF.draw(QR,c,0,0);c.restoreState()
    label(c,u['qr'],159*mm,220*mm,white)
    y=para(c,t['benefit'],15*mm,171*mm,180*mm,12.3,color=GREEN,bold=True)
    y=para(c,u['minutes'],15*mm,y-3*mm,180*mm,9.5,color=MUTED)
    label(c,u['contents'].upper(),15*mm,146*mm,NAVY)
    col_w=87*mm;rows=(len(m['steps'])+1)//2
    for i,s in enumerate(m['steps']):
        col=i//rows;row=i%rows;x=15*mm+col*93*mm;y=137*mm-row*10.2*mm
        label(c,f'{i+1:02}',x,y,m['color'])
        para(c,s[l]['title'],x+8*mm,y+2*mm,col_w-8*mm,8.6,leading=11,min_y=29*mm)
    para(c,u['practice'],15*mm,36*mm,180*mm,8.2,leading=11,color=MUTED,min_y=21*mm)
    c.showPage()

def lesson(c,m,l,s,p,i,page,total):
    frame(c,m,l,page,total);u=DATA['ui'][l];t=s[l];color=HexColor(m['color'])
    label(c,f"{u['progress'].upper()} {m['day']} · {i+1:02} / {len(m['steps']):02}",15*mm,272*mm,color)
    title_bottom=para(c,t['title'],15*mm,266*mm,180*mm,19.5,leading=23,bold=True,min_y=244*mm)
    route_bottom=para(c,t['route'],15*mm,title_bottom-3*mm,180*mm,9.3,color=MUTED,min_y=232*mm)
    top=min(239*mm,route_bottom-7*mm)
    if p['device']=='pc':
        w,h,bottom=screenshot(c,p,15*mm,top,180*mm,98*mm,i+1)
        y=bottom-10*mm;x=15*mm;w=180*mm
    else:
        w,h,bottom=screenshot(c,p,15*mm,top,93*mm,195*mm,i+1)
        x=119*mm;y=top;w=76*mm
    label(c,u['steps'].upper(),x,y-3*mm,color);y-=11*mm
    for j,a in enumerate(t['actions']):
        label(c,str(j+1)+'.',x,y-2.8*mm,color)
        y=para(c,a,x+6*mm,y,w-6*mm,11.1,min_y=48*mm)-6*mm
    y=box(c,u['check'],t['check'],x,y-2*mm,w,'#E9F2ED',GREEN,10.4)
    if t['note']:y=box(c,u['note'],t['note'],x,y-6*mm,w,'#FFF4DC',GOLD,10.1)
    if p['device']!='pc':
        para(c,u['screen']+' · '+u['language']+' · '+u['phone'],15*mm,bottom-4*mm,93*mm,7.3,color=MUTED,min_y=22*mm)
    AUDIT.append({'file':f'{l}-tag-{m["day"]:02}.pdf','page':page,'step':i+1,'screenshot':p['key'],'textBottomMm':round(y/mm,1)})
    c.showPage()

def assessment(c,m,l,page,total):
    frame(c,m,l,page,total);u=DATA['ui'][l]
    label(c,u['exercise'].upper(),15*mm,272*mm,HexColor(m['color']))
    y=para(c,u['exercise'],15*mm,260*mm,180*mm,24,bold=True)
    y=box(c,u['exercise'],m['exercise'][l],15*mm,y-5*mm,180*mm,'#EDF1F4',NAVY,11.5)-12*mm
    y=para(c,u['quiz'],15*mm,y,180*mm,18,bold=True)-5*mm
    for i,(q,a) in enumerate(m['quiz'][l]):
        y=para(c,f'{i+1}. {q}',15*mm,y,180*mm,11.7,bold=True)-5*mm
        c.setStrokeColor(LINE);c.line(15*mm,y,195*mm,y);y-=10*mm
    y-=3*mm;y=para(c,u['answers'],15*mm,y,180*mm,13,color=GREEN,bold=True)-3*mm
    for i,(q,a) in enumerate(m['quiz'][l]):
        y=para(c,f'{i+1}. {a}',15*mm,y,180*mm,10.5,min_y=37*mm)-4*mm
    para(c,u['help'],15*mm,36*mm,180*mm,9.2,color=MUTED,min_y=21*mm)
    c.showPage()

def checklist(c,m,l,page,total):
    frame(c,m,l,page,total);u=DATA['ui'][l]
    label(c,u['checklist'].upper(),15*mm,272*mm,HexColor(m['color']))
    y=para(c,u['checklist'],15*mm,260*mm,180*mm,24,bold=True)-7*mm
    for t in m['checklist'][l]:
        c.setStrokeColor(HexColor(m['color']));c.setLineWidth(1.1);c.roundRect(15*mm,y-5*mm,4.3*mm,4.3*mm,.8*mm,fill=0,stroke=1)
        y=para(c,t,23*mm,y,172*mm,11.9,min_y=164*mm)-7*mm
    y-=3*mm;y=para(c,u['participation'],15*mm,y,180*mm,17,bold=True)-6*mm
    for key in ['name','date','trainer','question']:
        y=para(c,u[key],15*mm,y,180*mm,9.2,color=MUTED)-7*mm
        rule(c,15*mm,y,180*mm);y-=9*mm
    y=para(c,u['confirmation'],15*mm,y,180*mm,10.1,min_y=52*mm)-5*mm
    para(c,u['safety'],15*mm,45*mm,180*mm,8.8,color=MUTED,min_y=28*mm)
    c.showPage()

results=[]
for m in DATA['modules']:
    for l in ['de','tr']:
        f=OUT/f'{l}-tag-{m["day"]:02}.pdf';total=len(m['steps'])+3
        c=canvas.Canvas(str(f),pagesize=A4,pageCompression=1)
        c.setTitle(f'Josan Cockpit - {DATA["ui"][l]["day"]} {m["day"]}: {m[l]["title"]}')
        c.setAuthor('Josan-Bahnbetrieb');c.setSubject('Mitarbeiter App-Start · 12.10.2026 · '+DATA['ui'][l]['language'])
        cover(c,m,l,1,total)
        for i,(s,p) in enumerate(zip(m['steps'],m['pictures'][l])):lesson(c,m,l,s,p,i,i+2,total)
        assessment(c,m,l,total-1,total);checklist(c,m,l,total,total)
        c.save();results.append({'path':str(f),'pages':total,'bytes':f.stat().st_size})
        print(f'{f.name}: {total} pages, {f.stat().st_size/1024/1024:.2f} MiB')
(ROOT/'pdf-qa.json').write_text(json.dumps({'files':results,'layout':AUDIT},ensure_ascii=False,indent=2),encoding='utf-8')
print('Created 8 PDFs; all layout bounds passed.')
