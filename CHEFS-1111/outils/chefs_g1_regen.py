import re,subprocess,sys,json,os,datetime
D=os.path.dirname(os.path.abspath(__file__)); G=os.path.join(D,'..','groupe-1.md')
R='/home/user/josan-app'
def git(*a):
    return subprocess.run(['git','-C',R,*a],capture_output=True,text=True).stdout.strip()
st=json.load(open(os.path.join(D,'state.json')))
now=datetime.datetime.now(datetime.timezone.utc).strftime('%d.%m.%Y %H:%M:%S UTC')
git('fetch','-q','origin','a/lot-c-sid-1111')
chead=git('rev-parse','--short=10','origin/a/lot-c-sid-1111')
log=git('log','--format=%h %s','origin/coord/train-ecrans-5..origin/a/lot-c-sid-1111','--no-merges')
ch=[]
for l in log.splitlines():
    m=re.match(r'^([0-9a-f]+) Lot C WIP : (.*)$',l)
    if m: ch.append(m.group(2).split(' — ')[0][:60]+' → '+m.group(1))
prev=open(os.path.join(D,'groupe-1.prev-0037.md')).read().split('\n')
wag=[l for l in prev if l.startswith('WAGON PRÊT')][0]
wag=wag.split(' PAS ENCORE :')[0]
out=[]
out.append(f"# GROUPE 1 — Lots A…M + Vidéo — passage {st['passage']} — {now} — chef 1 (relève)")
out.append('')
out.append("ARRÊT SUR ORDRE DE WILFRID (01:22Z) — message « ARRÊTE, commit WIP, push » envoyé à C, H, K, L, J ; TOUTES ont poussé, chacune avec RAPPORT-<branche>.md à la RACINE de sa branche (vérifié par ls-remote + ls-tree à 01:24Z). Par fenêtre — tête poussée · WIP poussé · reste à faire : "
 "• Lot C a/lot-c-sid-1111 @13ea8ecf1a · OUI · RAPPORT-a-lot-c-sid-1111.md (file P025 ajoutée, bancs et codes) ; reste : sa file de fautes App.jsx, F1 (lot K, App.jsx:16438) derrière interrupteur AUS ; pas « FINI » → PAS encore wagon ; se fond en dernier. "
 "• Lot H a/lot-h-banc-rapide-1111 @e6b35ddcbc · OUI · RAPPORT-a-lot-h-banc-rapide-1111.md ; fait : base modèle PGlite, attente au silence, script de tranches, bancs datés, migration 20261111301000 (non posée) ; reste : banc complet « après », tranches 2–6 → PAS encore wagon. "
 "• Lot J a/lot-j-geld-sicht-1111 @9287a29b8c · OUI · RAPPORT-a-lot-j-geld-sicht-1111.md ; contient le train 30 @ca9c91d7b4 ; 390/392 fichiers verts à 323af1b30a (les 2 rouges = R5, R6 du train) ; reste : rien de connu → WAGON PRÊT (migrations 109000, 109100 ; 4 interrupteurs geld_sicht.* AUS). "
 "• Lot K a/lot-k-paie-reste-1111 @762f613780 · OUI · RAPPORT-a-lot-k-paie-reste-1111.md ; ATTENTION : au-dessus de 9d7684a035 (dernière tête jugée sans rouge) il y a du WIP : P059-2 et P059-5 faits (fautes confiées par un autre chef) ; restent P059-6, P053-5, P053-1 ; bancs de ce WIP non confirmés → fondre 9d7684a035, ou relire son rapport avant de prendre 762f613780. R4 : chercher la réponse dans son rapport. Aucune migration. "
 "• Lot L a/lot-l-sicherheit-1111 @99a730dd77 · OUI · RAPPORT-a-lot-l-sicherheit-1111.md ; fait : 17 migrations (non posées), lot F fusionné, banc des déclencheurs à 73, bancs verts ; reste : P082-3 côté client (globalSuche.js, = F17, chez la Revue 50 lib) → WAGON PRÊT après `git revert ca9c91d7b4` au train. "
 "• Lots D @ae368f2b0b, G @eb8976231b, M @e970f0207c : finis avant l'arrêt, tout poussé, têtes inchangées, pas de RAPPORT à la racine (non réveillés) → WAGON PRÊT. "
 "• Vidéo : RIEN poussé (refus, attend Wilfrid) ; non contactée. "
 "• Hors groupe : a/rev-koordination-1111 a avancé à 70719f19d1 après ma faute R6 (à relire) ; a/rev-ma-einreichen-1111 @3f130d7a51 et a/rev-mateam-1111 @fb1ba0aaf5 portent F18–F20 et F16 corrigées.")
out.append('')
out.append("ROUGE DU TRAIN : (R4) src/__tests__/vt-lns/lohn/vt-lns-lohn-klaerung-freigabe.test.js — 2 tests sur 21 rouges (bloc « ③ Freigabe » : « la Freigabe normale… » l.238 et/ou « un Pflichtdokument retiré BLOQUE la Freigabe — décision 13 » l.267 ; noms exacts demandés au lot K 00:40Z). Rouge DÉJÀ sur la base du lot K 62e78ecc7b (a/paie-1011), rejoué par K dans un arbre à part ; fichier IDENTIQUE entre 62e78ecc7b et coord/train-ecrans-5 (diff vide), dernier commit qui le touche : a90a09111f du 04.11 (LN-ABGLEICH). Cause NON instruite par K. À la lecture : horloge figée (useFakeTimers l.63, setSystemTime 2026-10-01 l.239) → PAS un banc daté évident ; piste : ORAKEL_LOHN.freigabe.* (sperre, dokument) ou dokumentSperre. À jouer au banc du train. " + st.get('r4',''))
out.append("ROUGE DU TRAIN (train 30 @ca9c91d7b4, trouvés par le lot J, commit 323af1b30a) : (R5) src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js:76 « même catalogue » — la migration 20261111101000 (lot A) redéfinit kvs_material_voll de la W4-3.2 20261027080000 ; correction exacte éprouvée par J (3/3 verts) : ajouter \"20261111101000\" à la liste NACH_32 de ce banc. (R6) src/__tests__/rechte/rollen-inventar-wache.test.js:44 — place neuve src/modules/koordination/logic.js:1575 (r !== \"qm\"), venue de a/rev-koordination-1111 ; ENVOYÉE à la Revue 21 00:57Z (passer par un droit, sinon inscrire dans scripts/rechte/rollen-inventar-bestand.json).")
out.append("ROUGE DU TRAIN (vu dans a/train-30-assemblage-1111, commit ca9c91d7b4) : lot L @5ef6cf1730 RETIRÉ du train 30 — il pose un 73e déclencheur sur app_state et le banc hygiene-base c-eventlog ⑤ (lot F : attend 72) devient rouge. ATTENTION : la tête du lot L est 5cfd300766 (pas 5ef6cf1730). Consigne envoyée au lot L 00:48Z (fusionner a/lot-f, banc à 73 en nommant son déclencheur, pousser) ; quand sa tête neuve est là : `git revert ca9c91d7b4` puis la fondre. "+st.get('l','')+"")
out.append('')
out.append("ÉTAT VU "+st['vu']+" : "+st['etat'])
out.append('')
out.append("Compte : vivantes 4 (C, H, J, Vidéo) · " + st['compte'])
out.append('')
out.append("Rouges ouverts : "+st['rouges'])
out.append('')
out.append(wag+" PAS ENCORE : C (App.jsx, travaille — se fond APRÈS K, G, E, D ; contient déjà les fusions de G, K, D, E, rev-erfahrung, corr-antraege, rev-navigation, mod-ln, mod-ketten), H (travaille). WAGON GROUPÉ 1.1 : ABANDONNÉ (consigne 00:40Z au lot J ; a/wagon-1-1-1111 n'a jamais été poussé). "+st.get('wagon',''))
out.append('')
out.append("LOT C — faute → hash (a/lot-c-sid-1111 @"+chead+", "+str(len(ch))+" corrections ; pour passer vos fautes App.jsx à CORRIGÉE) : "+' · '.join(ch)+" · NON FAITE : F1 (lot K, App.jsx:16438 ausgleichFuer) — renvoyée 00:41Z « derrière interrupteur AUS ».")
out.append('')
out.append(open(os.path.join(D,'corps.md')).read())
hn=open(os.path.join(D,'heads.new')).read().strip().replace('refs/heads/','').replace('\t',' ').split('\n')
out.append("## TÊTES SUR ORIGIN (git ls-remote, relevées au dernier passage) : "+' · '.join(hn))
out.append('')
out.append(open(os.path.join(D,'fin.md')).read())
open(G,'w').write('\n'.join(out)+'\n')
print(now,chead,len(ch))
