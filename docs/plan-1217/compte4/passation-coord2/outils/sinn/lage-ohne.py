import re,sys
f='lage.js'; t=open(f,encoding='utf-8').read()
alt=[z for z in t.split('\n') if z.lstrip().startswith('const saetze = ')]
assert len(alt)==1
neu='''  const trennt = (v, n) => (/[a-zäöüßA-ZÄÖÜ)“”]{2}[.!?]$/.test(v) && /^[A-ZÄÖÜ„]/.test(n)) || (/[a-zäöüß)“”]{2}\\.$/.test(v) && !/(?:Std|Nr|ca)\\.$/.test(v) && /^\\d/.test(n)) || (/\\d\\.$/.test(v) && /^(?:Ohne|Dazu|Seit) /.test(n));   /* ohne Rückblick im Muster: Den kennt ein iPhone erst ab iOS 16.4 */
  const saetze = t => { const s = String(t || ''), aus = []; let ab = 0; for (let i = s.indexOf(' '); i >= 0; i = s.indexOf(' ', i + 1)) if (trennt(s.slice(Math.max(0, i - 4), i), s.slice(i + 1, i + 6))) { aus.push(s.slice(ab, i)); ab = i + 1; } aus.push(s.slice(ab)); return aus.map(q => q.trim()).filter(Boolean); };'''
open(f,'w',encoding='utf-8').write(t.replace(alt[0],neu))
open(sys.argv[1],'w',encoding='utf-8').write('export const alt = '+alt[0].split('=',1)[1].strip().rstrip(';')+';\n'+neu.replace('const trennt','const trennt',1).replace('  const saetze','export const saetze'))
