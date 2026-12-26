import re
F='/tmp/claude-0/s/227335531031/scratchpad/fs/'
PN='Alba|Arvid|Bruno|Cleo|Dario|Elif|Enno|Falk|Gesa|Hanno|Ida|Jaro|Joris|Kira|Lasse|Linus|Mila|Oda|Romy|Silas|Sverre|Piet|Statistiker'
ON='Testdorf|Probeheim|Musterstadt|Übungstal|Modellingen|Beispielhausen'
def typ(vor,s,w,g):
  if re.search(r'\{p',g): return 'person'
  if '{o}' in g: return 'ort'
  if re.search(r'\{[fxhk]',g): return 'ding'
  np=[n for n in re.findall(PN,g) if n not in s]; no=[n for n in re.findall(ON,g) if n not in s]
  pron=re.search(r'\b(ihn|ihm|ihr|ihnen|er|sie|den|dem|der|denen|das|die|es|davon|draus|daraus|da|dort|dafür|darum|beiden|welche[rs]?|einen)\b',w or '',re.I)
  if np and pron and not re.match(r'(da|dort)$',w): 
    return 'person'
  if no and pron: return 'ort'
  if pron: return 'ding'
  return 'thema'
if __name__=='__main__':
  i=0
  for f in ('teil1.tsv','suites-2.tsv','gardees.tsv'):
    for l in open(F+f):
      z=l.rstrip('\n').split('\t')
      if z[4]!='bezug': continue
      i+=1; print(f"{i}|{typ(z[2],z[3],z[5],z[6])}|{z[3]}|{z[6]}")
