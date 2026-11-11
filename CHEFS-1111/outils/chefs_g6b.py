import time,re
p='groupe-6.md'; L=open(p).read().split('\n')
t=time.strftime('%H:%MZ',time.gmtime())
i_tab=next(i for i,l in enumerate(L) if l.startswith('| titre |'))
i_f=next(i for i,l in enumerate(L) if l.startswith('## Fautes'))
i_c=next(i for i,l in enumerate(L) if l.startswith('## Pour le coordinateur'))
head=f"""# Groupe 6 — Parcours 036 à 070 — passage 18 — {t} (chef de 2e relève)
EN TÊTE : (1) planMerge (P061-1 = P031-F1 = P091-1) REPRISE par le coordinateur (a/fix-planmerge-1111) ; Revue 50 lib prévenue 00:06Z (ne touche pas planMerge.js ; ordre : P010-1, 046-1, puis le reste). (2) Parcours 069 VÉRIFIÉ : a/parcours-069-1111 @0e0872b304 n'a modifié AUCUN fichier existant (12 fichiers, tous ajoutés : 11 bancs rouges + rapport) — « fixes committed » = prototypes joués puis retirés ; rien à défaire. (3) P062-2 / P062-3 CORRIGÉES : les deux bancs sont repris verts dans a/rev-zeitbefund-1111 (p062-ist-null-stunden.test.js, p062-korrektur-kategorie-tippen.test.js ; relevé du groupe 4 : @57b0ae46c0). (4) Lot C a/lot-c-sid-1111 @0d40fd1c94 : AUCUN commit pour 046-2, P061-2, P061-3, 050-F1/F2/F8 dans ses 150 derniers commits (il traite groupe 3, P005/P007/P008/P011/P071, lots D/E/G/K) → toujours ENVOYÉES.
Compte : 1 travaille (070) / 2 FINIES et ROUTÉES ce passage (067, 069) / 5 ARCHIVÉES par l'archiviste (046, 050, 061, 062, 066) / 0 en échec / 27 PENDING (EN ATTENTE DE MACHINE, relanceur unique ; aucun message de démarrage de ma part).
Rouges ouverts : 46 fautes (062 : 6 · 061 : 5 · 046 : 5 · 050 : 10 · 066 : 3 · 067 : 6 · 069 : 11) ; CORRIGÉES par hash ou banc repris : 046-3, 046-4, 046-6, 046-7 écran, P062-2, P062-3. Toutes ont un propriétaire vivant sauf P067-6 (lib/demoData : à donner à la Revue 50 par le coordinateur).
WAGON PRÊT : aucun (les parcours ne montent pas en wagon).
POUR WILFRID : (1) F1 « Bestandsschutz » (inchangé, voir plus bas : logic.js:159-163 + miroir SQL, migration neuve). (2) P069-02 : la Geschäftsführung n'a pas le droit sonder.fuehrerschein_pflegen → elle ne peut ni saisir un Führerschein, ni attribuer un véhicule, ni créer une Fahrt ; lui donner le droit (rechte_setzen, sans code) = changement de droit en prod ; en attendant la Revue 18 ferme la porte côté client comme le serveur, SANS retirer le ✎ (ou retrait derrière interrupteur AUS)."""
rows=[l for l in L[i_tab:i_f] if l.startswith('|')]
out=[]
for l in rows:
    if re.match(r'\| Parcours 0(46|61|62|50|66) ',l): l=re.sub(r'\| [^|]*\|$','| ARCHIVÉE par l\'archiviste (archives.md) ; fautes ouvertes suivies ci-dessous |',l.rstrip())
    if l.startswith('| Parcours 067'): l="| Parcours 067 | session_01UVC4SqYz4Wbo4xLZhHUNf8 | a/parcours-067-1111 @1bec4e06a6 | FINI ~00:03Z — rapport lu (docs/PARCOURS-1111/067.md) | 6 fautes (3 MAJEUR P067-1/2/3, 3 mineures), 8 rouges voulus ; aucun fichier existant modifié | ROUTÉ 00:07Z (Revue 12, Lot C, Revue 41) ; archiver quand tout est CORRIGÉ |"
    if l.startswith('| Parcours 069'): l="| Parcours 069 | session_01UVC4Subn6uya4hAuxiYH3M | a/parcours-069-1111 @0e0872b304 | FINI ~00:05Z — rapport lu (docs/PARCOURS-1111/069.md) | 11 fautes (5 MAJEUR P069-02/03/06/07/09, 6 mineures), 11 bancs rouges ; aucun fichier existant modifié (vérifié par git) | ROUTÉ 00:07Z (Revues 18, 46, 38, 17, 42, Correctifs verwaltung) ; archiver quand tout est CORRIGÉ |"
    out.append(l)
F=L[i_f:i_c]
F=[ (re.sub(r'\| RENVOYÉE 23:39Z.*$','| CORRIGÉE — bancs p062-ist-null-stunden et p062-korrektur-kategorie-tippen repris verts dans a/rev-zeitbefund-1111 (@57b0ae46c0, vérifié par git ls-tree 00:06Z) ; « Ist inversé » : à lire au rapport de la Revue 48 |',l) if l.startswith('| P062-2') else l) for l in F]
F=[ (l.replace('ENVOYÉE 23:47Z avec les deux bancs','P061-1 : REPRISE PAR LE COORDINATEUR (a/fix-planmerge-1111) ; part schichtVollstaendig : ENVOYÉE 23:47Z') if 'P061-1 BLOQUANT' in l else l) for l in F]
while F and F[-1]=='' : F.pop()
new="""| P067-1 MAJEUR (KommTeam.jsx:933, Schwarzes Brett inaccessible à la GF), P067-4 (logic.js:252), P067-5 (KommTeam.jsx:1119), parts KommTeam de P067-2 (l.444) et P067-3 (compteur postfachUngelesen) | 067 | dispoteam | Revue 12 (session_01UVC4SrQPRGsGXaD1eb8EEV, a/rev-dispoteam-1111, TRAVAILLE) | ENVOYÉE 00:07Z |
| P067-2 MAJEUR part App.jsx:6139/4758, P067-3 MAJEUR part App.jsx:4335 (TRANCHÉ selon la recommandation : ancien compte + Postfach non lu) | 067 | App.jsx | Lot C (session_01UVC4Sr5mVCrQ5vEbVtLXtJ) | ENVOYÉE 00:07Z (dépend de la Revue 12 pour les props) |
| P067-3 part src/lib/smart/startTag.js:134 (cible de la ligne « Nachrichten ») | 067 | smart | Revue 41 (session_01UVC4SsSFK7RjF8UkXF4jPP) | ENVOYÉE 00:07Z |
| P067-6 mineur (src/lib/demoData.js:240-241, démo : Tausch/Vorschuss dans le mauvais magasin ; banc demo-tausch-im-richtigen-speicher.rouge.test.js) | 067 | lib | Revue 50 lib | NON ENVOYÉE (consigne : rien d'autre à la Revue 50) — AU COORDINATEUR |
| P069-09 MAJEUR (fuhrpark/repository.js:266-268, deux onglets), P069-02 MAJEUR (repository.js:1078, porte Führerschein), P069-01 (effizienz.js:349) | 069 | fuhrpark | Revue 18 (session_01UVC4StovpjaCKzo1BYjFtY, a/rev-fuhrpark-1111, TRAVAILLE) | ENVOYÉE 00:07Z ; droit GF → POUR WILFRID |
| P069-03 MAJEUR (anlegenMitVertrag.js:107/:31 ; banc existant r34-u4b ③ à réécrire aussi strict), P069-10 (UnterkunftHaeuser.jsx:484), pastille « ? Adresse fehlt » | 069 | unterkunft | Revue 46 (session_01UVC4Su9PquLchgx4SGLJZa, a/rev-unterkunft-1111 @fa1c5e3c86, TRAVAILLE) | ENVOYÉE 00:07Z |
| P069-06 MAJEUR (projekte/repository.js:325/:345), P069-07 MAJEUR (repository.js:606-617) | 069 | projekte | Revue 38 (session_01UVC4SrEVM56coL4exmcsSE, a/rev-projekte-1111, TRAVAILLE) | ENVOYÉE 00:07Z |
| P069-05 (fahrgemeinschaft/logic.js:189), P069-04 (FahrgemeinschaftBereich.jsx:566) | 069 | fahrgemeinschaft | Revue 17 (session_01UVC4StH4CAvnR6VLp9Tjm7, IDLE, était FINIE @ed3652d85e et attendue par le wagon 2.2) | ENVOYÉE 00:07Z — groupe 2 : sa tête va bouger |
| P069-08 (stammdaten/baustellenAdressen.js:32, PLZ) | 069 | stammdaten | Revue 42 (session_01UVC4Ss2kwdvHnnjYjZikBG, IDLE, était FINIE @fb9cf899e1) | ENVOYÉE 00:07Z — sa tête va bouger |
| P069-11 (verwaltung/components/KundenStammdaten.jsx:124, :200-201) | 069 | verwaltung | Correctifs verwaltung (session_01UVC4SrAhu7CSRN6AKaWNLd, IDLE, était @d813a56b69) | ENVOYÉE 00:07Z — sa tête va bouger |""".split('\n')
C=L[i_c:]
C=[l for l in C if not l.startswith('- RELÈVE (00:05Z')]
C+=["- 2e RELÈVE (00:07Z) : 067 et 069 routés ; 069 n'a rien modifié d'existant ; P062-2/3 corrigées ; Lot C n'a encore aucun commit pour nos 6 fautes App.jsx (+2 de 067).",
"- Hors zone noté par 067 : côté Mitarbeiter, rpc/team_reaktionen_lesen répond 403 à l'ouverture d'un fil d'Abteilung (puis 200) — domaine chat / parcours 007 (groupe 1) ; recommandation : ne pas appeler le rpc pour ce fil plutôt qu'élargir le droit.",
"- Tranché par les parcours (information) : P067-3 « Nachrichten » = ancien compte + fils de Postfach non lus du profil ; P069-06 garde de période à l'anlegen seulement ; P069-09 fusion des seuls champs changés ; P069-03 banc r34-u4b ③ réécrit sur « mois clos ».",
"- Têtes qui vont bouger après correction (wagons à refondre) : a/rev-fahrgemeinschaft-1111 (wagon 2.2), a/rev-stammdaten-1111, a/corr-verwaltung-1111, a/rev-unterkunft-1111.",
"- Non joué par 067/069 (limites du banc) : temps réel à deux onglets, horloge simulée, géocodage, caméra/QR ; welt.mjs:103 semaines commençant le dimanche (déjà au Lot H)."]
open(p,'w').write('\n'.join([head,'']+out+['']+F+new+['']+C)+'\n'); print(t)
