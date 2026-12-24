import json,re,time,glob,collections
S='/tmp/claude-0/s/431028195639/scratchpad/'; B=S+'bus/docs/plan-1217/'
L=json.load(open(S+'prod/inventar/lots-alle.json')); E=json.load(open('enthalten.json'))
A={};V={}
for z in open(B+'registre/ANCIENS-LOTS-1223.tsv',encoding='utf-8'):
    t=z.rstrip('\n').split('\t'); A[t[1]]=t[8] if len(t)>8 else ''
for z in open(B+'registre/VERDICTS.tsv',encoding='utf-8'):
    if z.startswith('#') or not z.strip(): continue
    t=z.rstrip('\n').split('\t'); V[t[1]]=(t[2],t[3] if len(t)>3 else '')
RE=[l for l in open(S+'passation/neu/outils-coord2/lots/reihe-complete.txt',encoding='utf-8') if '|' in l]
REIHE={l.lstrip('#').split('|')[0][:11]:l.split('|')[1].replace('-1224','') for l in RE}
FEST={
'81a9fba88fc':'EN COURS (A4) : quatre clés réparées, deux essais rouges à comparer à h176','99c936af9c2':'EN COURS (A6) : écrans de la paie, attend une relecture','5d2131c95bf':'EN COURS (A6) : Leitstand, jamais essayé, ne pas poser','458643840dc':'EN COURS (A1) : Disposition, à moitié','c2e043351c1':'NE PAS POSER (MA-1)','4c2b221f86c':'CONTENU dans 1589e9bfa6f (A5)','1589e9bfa6f':'EN COURS (A5) : hauteur du mois et dépôt du mois fermé, un conflit listenBox1224.js','e3b33ecf2f6':'CONTENU dans la paie, lot 3 (c8f1a8fa0f4)','f0e275c6208':'CONTENU dans la paie, lot 3 (c8f1a8fa0f4)','09ae299856b':'CONTENU dans 458643840dc (A1)','abf94e3cfdf':'REMPLACÉ par 3cbf5028f3e (h146)','189bc16bd22':'SANS OBJET tant que ressourcen:platz_1223 est éteinte','fca45b4af5b':'MIGRATIONS DÉJÀ EN BASE, fichiers à ramener (SRV2)','89c4c6b47db':'MIGRATION DÉJÀ EN BASE (001900), fichier à ramener (SRV2)','edef1252ab8':'MIGRATIONS DÉJÀ EN BASE (001100, 001200), fichiers à ramener (SRV2)','5bcc6f88bf5':'MIGRATION DÉJÀ EN BASE (001400), fichier à ramener (SRV2)','835f7297cc9':'MIGRATION DÉJÀ EN BASE (001500), fichier à ramener (SRV2)','2215d928926':'MIGRATION DÉJÀ EN BASE (001600), fichier à ramener (SRV2)','07ce2752562':'MIGRATION DÉJÀ EN BASE (20261223644000), fichier à ramener (SRV2)',
'08abcb18b83':'EN COURS (LOTS-VILLE) : la ville, migrations 003300 et 003400','92ea98bc854':'EN COURS (MA-3) : Tankbeleg gardé sur le téléphone','af9da22b783':'EN COURS (MA-1) : la phrase ne change pas à l’écran, ne pas poser','af8899afe1f':'EN COURS (MA-TELEFON) : code fini, deux fichiers rouges à comparer','b4806b14fc5':'EN COURS (CSS-TELEFON) : boutons finaux, aucun essai','eca8218e693':'EN COURS (P1) : « Wird gespeichert … », pas vu à l’écran','6a2d617c2dd':'EN COURS (MA-2) : aucun essai n’a tourné','b9e6c305d6d':'EN COURS (K7) : « Std. », trois rouges, ne pas poser','e71aaeb83e5':'EN COURS (Z0) : la ville d’abord au téléphone, un essai pas lancé','ebe26952c28':'EN COURS (Z1) : la ville plus vite, à moitié','0435e57e58a':'EN COURS (Z1) : la ville plus vite, ne pas poser','2da0253ddf4':'EN COURS (S2) : une source en panne à la fois','d7948e463eb':'EN COURS (S1) : recherche en panne, outils seulement','40f84e9d7cc':'PAIE, lot 1 (h199)','011c41a5d6b':'PAIE, lot 2 (h200), avant le 31.12.','c8f1a8fa0f4':'PAIE, lot 3 (h201)','2280ed5fffa':'PAIE, à réunir dans le lot 1','083a8cbc9ce':'PAIE, à réunir dans le lot 1','2caac606744':'À JOINDRE au bureau h195','74a5f1e45dc':'SOURCE de la page de la ville','576d29c5e80':'BROUILLON de COORD4, sauvegarde seulement','5a2db27fc63':'NE PAS POSER','308c2b829d3':'NE PAS POSER','e3a244494f6':'ATTEND LE MOT DU CHEF (migration 001700)','e2158bba1a0':'ATTEND LE MOT DU CHEF (migration 003200)','4db4ce33b8c':'ATTEND LE MOT DU CHEF (637000, 664000)','ef5bead0580':'ATTEND LE MOT DU CHEF (550000)','91dc750c0a2':'NE PAS POSER : « Deine Schritte nach Profil » (le Chef a voulu que ça parte)','bbe13972203':'NE PLUS POSER : la clé css:info_unten_1223 est éteinte','f3540e01d61':'NE PAS POSER','a2b0fcc6d09':'NE PAS POSER : repris dans ba2ca4afedf (h143)','488ada20abf':'RETENU (h163) : un sha neuf de CSS-TELEFON','8e4372f40db':'CONTENU dans ee42844390c (h116)','8ad0355d9d5':'CONTENU dans 7b4bff24135 (h162)','393647bfd12':'REMPLACÉ par 3cbf5028f3e (h146)','192dc9a1199':'REMPLACÉ par 3cbf5028f3e (h146)','b4fecbe4b56':'REMPLACÉ par 3cbf5028f3e (h146)','f2616ac9197':'REMPLACÉ par 3cbf5028f3e (h146)'}
FEST.update({'44058a2ead1':'NE PAS POSER : apporte h115 avec lui ; h132 part avec fe28966acf6','dc7258ff8f9':'NE PAS POSER : apporte h115 et h132 avec lui ; h171 part avec 09ff4f9e3d7','dd85f431bff':'REMPLACÉ : en ligne dans une forme plus récente (tête B, c4/next-tout-1223)','c2b27bca75d':'REMPLACÉ : en ligne, sept lignes récrites depuis (25dbdf9a145)','86dd6ce37d6':'RÉUNION D’ESSAI de COORD2, rien à poser','033e6029b6a':'CONTENU dans la ville 08abcb18b83 (LOTS-VILLE)','2ae079d0f8c':'CONTENU dans h118 (6a7b2a986a2) ; le reste est un essai','020280a3279':'REMPLACÉ par les migrations déjà en base (001100 à 001600)','fd042ff52de':'NE PAS POSER : migration 20261223684000','140ef68bf8d':'REMPLACÉ par 9844c5790fa, qui fait la même chose (A6-GESTES-1224.md)','8d12b2aede8':'NE PAS POSER : va avec la migration 20261223674000','07f79abd7ee':'REMPLACÉ : la pièce « Ausgesetzt » a été retirée exprès (règle inventée), le reste est récrit','9b95e052bd5':'REMPLACÉ : récrit dans les têtes suivantes du Mitarbeiter'})
ALT={'m2/ketten-einmal-1112','m2/zero-abschluss-journal-1111','fix/r355-k3-s03'}
def urteil(o):
    b,s=o['b'],o['s'][:11]
    if s in REIHE: return 'DANS LA FILE : '+REIHE[s]
    if s in FEST: return FEST[s]
    if o['st']=='DANACH': return 'PAIE : contenu dans les lots h199 à h201 ou repris par eux'
    if o['st']=='NÄCHSTE': return 'DANS LA FILE : contenu dans la réunion à blanc c0ccec986cb'
    if b in V: return f'{V[b][0]} : {V[b][1]}'
    if b in A and A[b]: return A[b]
    if b in ALT: return 'REMPLACÉ : ses migrations sont en base sous le même numéro'
    if b in E:
        n=E[b][3]
        return 'CONTENU : aucune ligne qui ne soit en production ou dans une tête ouverte' if n==0 else f'? {n}'
    return 'RIEN DE PROPRE : tout est en production' if o['eigNie']<3 else '?? sans verdict'
if __name__=='__main__':
    F=[o for o in L if o['st'] in('FEHLT','NÄCHSTE','DANACH')]
    U={o['b']:urteil(o) for o in F}
    print(collections.Counter(re.split(r' ?[:(]| par ',u)[0][:22] for u in U.values()).most_common(40))
    txt={}
    for f in glob.glob(B+'compte4/reprise-1224/*.md')+glob.glob(B+'planspiel-direkt-1223/prets/*.md')+glob.glob(B+'compte4/*.md')+glob.glob(B+'planspiel-direkt-1223/*.md'): txt[f.split('/')[-1]]=open(f,encoding='utf-8',errors='replace').read().split('\n')
    for o in sorted(F,key=lambda o:-o['t']):
        if U[o['b']].startswith('?'):
            z=next((f'{f}: {l.strip()[:170]}' for f in txt for l in txt[f] if o['s'][:10] in l or o['b'] in l),'')
            print(time.strftime('%d.%m. %H:%M',time.localtime(o['t']/1000)),o['b'],o['s'][:11],U[o['b']],E.get(o['b'],['']*6)[4],'|',o['u'][:80],'|',z)
