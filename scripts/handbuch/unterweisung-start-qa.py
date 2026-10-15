"""Structural checks, full PNG render, and contact sheets for the launch PDFs."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json, subprocess
from pypdf import PdfReader
from PIL import Image, ImageDraw

ROOT=Path('output/unterweisung-start').resolve()
OUT=Path('tmp/pdfs/unterweisung-start/render').resolve()
OUT.mkdir(parents=True,exist_ok=True)
data=json.loads((ROOT/'inhalt.json').read_text(encoding='utf8'))
files=[]
for m in data['modules']:
    for lang in ('de','tr'):
        path=Path('output/pdf/unterweisung-start')/f'{lang}-tag-{m["day"]:02}.pdf'
        reader=PdfReader(path)
        assert len(reader.pages)==len(m['steps'])+3, path
        for i,page in enumerate(reader.pages):
            text=page.extract_text()
            assert len(text)>100, (path,i,'empty page')
            assert '\ufffd' not in text, (path,i,'replacement glyph')
        for i,step in enumerate(m['steps']):
            text=reader.pages[i+1].extract_text()
            title=step[lang]['title']
            assert ' '.join(title.split()) in ' '.join(text.split()), (path,i,title)
        files.append(path.resolve())

def render(path):
    folder=OUT/path.stem
    folder.mkdir(exist_ok=True)
    subprocess.run(['pdftoppm','-png','-scale-to','1100',str(path),str(folder/'page')],check=True,capture_output=True)
    pages=sorted(folder.glob('page-*.png'))
    for start in range(0,len(pages),12):
        sheet=Image.new('RGB',(1200,1320),'#e7ebee')
        draw=ImageDraw.Draw(sheet)
        for j,p in enumerate(pages[start:start+12]):
            im=Image.open(p).convert('RGB');im.thumbnail((285,406))
            col=j%4;row=j//4
            x=col*300+(300-im.width)//2;y=row*440+25
            sheet.paste(im,(x,y))
            draw.text((col*300+10,row*440+5),f'{path.stem}  /  {start+j+1}',fill='#172b40')
        sheet.save(OUT/f'{path.stem}-sheet-{start//12+1}.jpg',quality=91)
    return {'file':str(path),'renderedPages':len(pages),'sheets':(len(pages)+11)//12}

with ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(render,files))
(ROOT/'render-qa.json').write_text(json.dumps(results,indent=2),encoding='utf8')
print(json.dumps({'files':len(results),'pages':sum(r['renderedPages'] for r in results),'checks':'page count, nonempty text, all lesson titles, glyphs, full PNG render'},indent=2))
