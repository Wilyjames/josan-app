F=S['fautes']; N=S['notes']; R=S['rows']; H='ENVOYÉE 01:17Z'
def a(k,dom,dest,desc,e=H): F[k]=['parcours 098',dom,dest,e,desc]
a('P098-1','lohn stundenlohnTabelle.js:94-97','Lot K paie','MAJEUR : Stundensatz « -3 » accepté, Urlaub payé négatif')
a('P098-2','App.jsx:13854-13857 + lib files.js:16-19','Lot C','MAJEUR : « x.exe » rangé comme Lohnabrechnung, cloche envoyée')
a('P098-3','App.jsx:13926','Lot C','mineur : recherche par nom complet cache la Lohnabrechnung, en-tête = identifiant')
a('P098-4','statistik StatistikBereich.jsx:1495, 1653','Revue 43 statistik','mineur : Verteilung affichée « Direkt », enregistrée « Pauschal »')
a('P098-5','components FrageHost.jsx:67 + appelants (lib datevPersonalnr.js:121…)','Revue 49 components','mineur : questions DATEV en forme de suppression (TRANCHÉ : gefahr:false aux appelants, défaut inchangé)')
a('P098-6','lohn PruefassistentPanel.jsx:124','Lot K paie','mineur : « 1 schwere Punkte »')
a('P098-7','statistik StatistikBereich.jsx:1600','Revue 43 statistik','mineur : aide « Bezeichnung » sur le champ Freie Kategorie')
a('P098-8','statistik StatistikBereich.jsx:88, 1515, 1530','Revue 43 statistik','MAJEUR : « 1.234,50 » enregistré 1,23 €')
R['098'].update(etat='FINI',tete='4a7f94601f',res='8 fautes Lohn/Kostenmodell (3 majeures) ; question Mindestlohn laissée inchangée ; rapport docs/PARCOURS-1111/098.md',etape='routées 01:17Z ; ARCHIVÉE 01:17Z (avenant 12)')
R['090'].update(etat='RELANCÉE',res='aucun tour, PAS de branche sur origin ; relance 01:12Z + message de passation 01:17Z',etape='si toujours sans tour : un message « Reprends ta mission 090 » (avenant 14) ; à son arrêt lire docs/PARCOURS-1111/090.md, router, archiver')
C='REPRISE COORDINATEUR (a/fix-lib-1111, dit par rev-lib 26 @ee3311bb5d : Revue 50 n’y touche pas)'
for k in ('P082-3','P085-2','P085-6','P100-09','P100-10'): F[k][2]='COORDINATEUR (a/fix-lib-1111)'; F[k][3]=C
F['P091-2'][3]='ENVOYÉE — NON FAITE au relevé rev-lib 26 (voie juste écrite : effacer le spiegelstand, relire la version en fond)'
F['P084-05'][3]='CORRIGÉE (a/rev-lib-1111 @ee3311bb5d, rev-lib 25)'
F['P100-07'][3]='CORRIGÉE 50c7f2a8f7 (rev-lib 10, = P010-1) — banc du parcours 100 à reprendre par Revue 50'
F['P099-05'][3]='CORRIGÉE (rev-fuhrpark 18, a/rev-fuhrpark-1111 @b7a165134c)'
F['P099-02'][3]='CORRIGÉE (rev-fuhrpark 17, a/rev-fuhrpark-1111 @b7a165134c)'
F['P099-03'][3]='CORRIGÉE (rev-fuhrpark 17, a/rev-fuhrpark-1111 @b7a165134c)'
F['P099-08'][3]='ENVOYÉE 00:59Z — sans doute dans rev-fuhrpark 17 (à confirmer à son rapport)'
F['P099-06'][3]='CORRIGÉE (a/rev-unterkunft-1111 @a808de09f1)'
F['P092-2'][3]='CORRIGÉE (a/rev-zeitbefund-1111 @f18b5f769e : seuil 14 h, question sans blocage, décision n° 2)'
F['P083-F1'][3]='part App.jsx CORRIGÉE 07ed8e405a (lot C) — part auftragKatalog.js chez Correctifs lib-sous-dossiers (rouverte 00:48Z, rien poussé à 01:16Z), ouverte'
F['P083-F2'][2]='Correctifs lib-sous-dossiers (Revue 50 : NON FAITE)'; F['P083-F2'][3]='ENVOYÉE 00:48Z — rien poussé à 01:16Z'
N['tete'][1]='POUR WILFRID (gestes seulement) : (1) bascule en prod des interrupteurs AUS : P082-1 et P085-3 (Lot L), P087-F1 = P085-1 (komm:antraege_ansicht, Revue 12), P082-3 = P085-2 (quand a/fix-lib-1111 la portera) ; (2) pose en prod des migrations du Lot L ; (3) P095-Q1 — reprendre les anciens Tausch/Vorschuss dans state:sonstige_antraege = réécriture de données ; (4) rien d’autre : tout le reste est tranché (DECISIONS-1111)'
N['tete']=[x for x in N['tete'] if not x.startswith('BLOQUANTS')]+['BLOQUANTS : P100-07 corrigée (50c7f2a8f7, banc à reprendre) ; P100-06 (src/lib/hartNeuLaden.js:26-38, « Neu laden » vide les caches hors ligne) OUVERTE chez Revue 50 lib']
N['archiver']=['Rien à archiver : les 29 parcours finis sont archivés. Reste vivante : Parcours 090 (session_01UVC4SsEVdjZWE5JHE45fgL) — à archiver après son rapport et le routage de ses fautes.',
 '« Correctifs lib-sous-dossiers » (session_01UVC4SsxYTfbxtS63P2CBVB, rouverte par moi à 00:48Z) : à ré-archiver quand elle a poussé P083-F1/F2 ou dit qu’elle ne les fait pas.']
N['proprietaires']=['Lot C App.jsx session_01UVC4Sr5mVCrQ5vEbVtLXtJ (a/lot-c-sid-1111) · Lot K paie session_01UVC4SsAjuzAVjShApXkThY (a/lot-k-paie-reste-1111) · Lot L session_01UVC4SrrjBY8bJbe82maQbc (a/lot-l-sicherheit-1111)',
 'Revue 50 lib session_01UVC4SqjSNKFT3VguybshHB (a/rev-lib-1111) · Correctifs lib-sous-dossiers session_01UVC4SsxYTfbxtS63P2CBVB (a/corr-lib-sous-dossiers-1111) · Correctifs G3 session_01UVC4SuZrWi49Xav6vu83g5 (a/corr-g3-divers-1111) · Correctifs verwaltung session_01UVC4SrAhu7CSRN6AKaWNLd (a/corr-verwaltung-1111) · Correctifs antraege session_01UVC4Sr1LKzdJjm99ux8FUL (a/corr-antraege-1111)',
 'Revue 12 dispoteam session_01UVC4SrQPRGsGXaD1eb8EEV · Revue 13 dokumentation session_01UVC4SrBy3rFUNKE1Vbygma · Revue 17 fahrgemeinschaft session_01UVC4StH4CAvnR6VLp9Tjm7 · Revue 18 fuhrpark session_01UVC4StovpjaCKzo1BYjFtY · Revue 34 notifications session_01UVC4Ss4PRGgzkAqsC3VWZD · Revue 35 papierkorb session_01UVC4Stg7mze3MZCRoMbSum · Revue 36 pflichten session_01UVC4SuKtdBF5iTen2YXchB · Revue 37 phasec session_01UVC4Su4aP89h32kDGeowki · Revue 43 statistik session_01UVC4St4AYugxtJipDyEEoz · Revue 47 verlauf session_01UVC4Sso2iRGMRscNSWKfnH · Revue 49 components session_01UVC4SqVDM92Bwg1bMWeTHw (branches a/rev-<nom>-1111)',
 'Tous les ids Revue/Audit : groupe-7-routage.txt (même dossier).']
N['outils']=['État : groupe-7-state.json (rows = parcours, fautes = id → [trouvée par, domaine, envoyée à, état, description], notes). Le relevé groupe-7.md se régénère TOUJOURS par : python3 -I g7.py [arguments] — ne pas l’éditer à la main.',
 'g7.py, arguments : "NNN|état|résumé|prochaine étape|tête" (champ vide = inchangé) ; "F|id|trouvée par|domaine|envoyée à|état|description" (vide = inchangé) ; "divers|texte", "hors|texte", "decisions|texte" (ajoutent une note).',
 'g7up.py <fichier.py> : exécute un petit script Python sur l’état (variables S, F=S["fautes"], N=S["notes"], R=S["rows"]) — pour réécrire une note ou ajouter beaucoup de fautes ; puis relancer g7.py.',
 'g7pass.sh <secondes> : attend, puis liste les branches a/parcours-07x…100, a/rev-*, a/corr-*, a/lot-* dont la tête a bougé sur origin (git ls-remote, instantané g7-heads.old) et les commits neufs qui citent un id de faute. Il lance git dans /home/user/josan-app en lecture seule (ls-remote, fetch, log).',
 'Méthode d’un passage : g7pass.sh 270 ; pour chaque parcours vivant, get_session (une tête qui ne bouge plus ne dit pas qu’il s’est arrêté) ; à l’arrêt : lire le tableau de docs/PARCOURS-1111/NNN.md sur sa branche (git show <hash>:docs/PARCOURS-1111/NNN.md), un message par fenêtre propriétaire, archive_session, g7.py. États CORRIGÉE : git log --oneline --no-merges de la branche propriétaire, par son hash (ne pas se fier à FETCH_HEAD, partagé entre agents).',
 'Chaque message à une fenêtre finit par : « Ne réponds pas par message : écris dans ton rapport et pousse. »']
N['divers']=[x for x in N['divers'] if not x.startswith(('Relève du chef 7','CHARGE','Sans machine','Lot C :','01:09Z','Avenant 12'))]
N['divers']+=['Question 098 laissée INCHANGÉE (règle générale) : avertissement Mindestlohn à la saisie d’un Grundlohn de 5,5 €/h.',
 'Doublon à surveiller sur src/lib/assistent : P083-F1/F2 confiées à Correctifs lib-sous-dossiers ET connues de Revue 50 (consigne en miroir 01:09Z : la première branche poussée fait foi ; l’autre fusionne).',
 'Les branches a/parcours-NNN-1111 ne montent jamais dans un train (bancs rouges voulus) ; les bancs « link-kopieren » restent rouges par décision n° 31.']
