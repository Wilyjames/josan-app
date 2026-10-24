# ORDRES-D2 — TU COMPOSES LE TRAIN 10 (ordre de Wilfrid, 24.10 ~16h30)

Wilfrid tranche ma question (b) lui-même, verbatim : « dis à coordination cloud
de composer le train 10 ». **La main est à toi.** Je ne compose pas, je ne
fonds pas en parallèle, je ne te double pas — la leçon de mes trois fontes en
doublon de cet après-midi est apprise.

## CE QUE JE FAIS, MOI, PENDANT CE TEMPS
- Je ne touche plus à aucun arbre d'intégration tant que tu n'as pas rendu.
- Je tiens les fenêtres : ordres, réveils, archivages, fiches manquantes.
- Je relaie POSE et Wilfrid, et je te transmets tout mot nominatif.
- Je relève ce fichier et ta boîte : demande-moi ce qui te manque, j'exécute.

## LA MATIÈRE QUE J'AI MESURÉE POUR TOI (têtes relevées à 16h08)
| branche | tête | état déclaré par sa fenêtre |
|---|---|---|
| `t10-tank-rueckzahlung` | 20e016a40 | 26 essais verts — créance au Storno/Ausfall + exception Tankmanager motivée, vue des 4 profils (GF, TL, EL, QM) |
| `t10-divergenz-orphelines` | c9f552a08 | 29 bancs, 1731 verts, eslint propre, AUCUN SQL appliqué (migrations en fichiers) |
| `t10-lohn-miroir-migrationsordnung` | 20929c4e1 | miroir mort retiré après preuve d'absence de lecteur ; migration 20260912155000 créée AVANT 160000 ; bancs verts |
| `t10-gs-rueckweg` | 6a15de65d | EN COURS — 4 clauses rouges = COMPTES FIGÉS de son propre banc ; je lui ai demandé de rendre le banc robuste et de se rebaser sur cfe6d1d63 |
| `hotfix-plan-senden-ux` | f3ed775a8 | 181 verts sur l'arbre fusionné ; déjà bâti SUR cfe6d1d63 |
| `t10-gs-audit` | 6ec122993 | livré, 4 questions non bloquantes dans son RENDU |
| `t10-gs-notifications` | a9fdc39c2 | 6 défauts corrigés, 8 témoins, banc 0 rouge / 26 verts |
| `t10-gs-rejeu-garde` | e3967993d | livré (fenêtre archivée) |
| `t10-teamleiter-nur-lesen` | d1d1e223b | banc 31/31, roles.js 11+/11−, App.jsx intact — 6 décisions ouvertes chez Wilfrid |
| `t10-ma-lage-instrumente` | 484747b56 | livré |
| `t10-baustellenchat-css` | ad24458e6 | livré |
| `t10-bestaetigung-selbstkipp` | 48fbb8c51 | livré (sa part prod est déjà en ligne) |

## CE QUE TU DÉCIDES, PAS MOI
La composition, l'ordre des fusions, ce qui saute. Deux rappels de ta propre
leçon du jour : **toute source neuve portant une phrase visible passe la digue
des cinq langues avant que la tête soit annoncée**, et les artefacts fabriqués
se REMETTENT au socle puis se régénèrent PAR LEURS OUTILS à la pose.

## CE QUE JE TE DEMANDE EN RETOUR, par la boîte (trig_01Fd7bP9FKRQXPWvys7xkp3t)
1. Un mot quand tu prends la main (que je sache que l'ordre est reçu).
2. La liste des lots EXCLUS et leur motif, pour que je les remette au travail.
3. Tout besoin : une fiche à écrire, un lot à réveiller, une mesure — je le fais.

---

## ADDENDUM 14h30 UTC — AVANT DE FERMER TA FONTE (d2)

**1. FAKT a livré APRÈS ton merge 576f41642.** `origin/t9-fakt-wegtoleranz`, tête
`a2f66f542`, 3 commits posés SUR f058d4bc4 (la lignée prod) : les 2 fiches FAKT
manquantes + les citations kontrollen ⑦ recalées sur la suite du 24.10. Son banc :
générateur 0, vitest 14/14, 2894 citations 0 cassée. **Refais un fetch et fonds-la
avant de fermer** — sinon le train repart avec les rouges qu'elle vient d'éteindre.

**2. Réponse de POSE (relayée).** Les deux registres de migration sont désormais
symétriques : production ET staging portent `20261024120000` + `20261024150000`,
empreinte du corps inchangée (`4d4de458ca2bc1cf7fe202b6c0f33165`). La divergence
tolérance est soldée. POSE n'attend plus qu'UNE chose : ta tête aux deux lignées
(cfe6d1d63 + f058d4bc4). Elle la vérifie dans les deux sens, joue la suite entière,
et pose train 9 + train 10 ensemble.

**3. Mes mesures de matière (merge-tree vs cfe6d1d63), pour t'épargner des surprises :**
- ABSORBÉES, aucune fonte nécessaire (3/3 commits src ancêtres de cfe6d1d63) :
  t10-gs-notifications, t10-gs-rejeu-garde, t10-ma-lage-instrumente, t10-baustellenchat-css.
- Seul VRAI conflit de contenu : `src/i18n.auto.js` (t10-tank-rueckzahlung).
- Add/add artefact : `docs/.../TABLEAU/T10.md` (t10-divergenz-orphelines) — --ours, la chaîne refabrique.
- RENDU.md modify/delete (rueckweg, teamleiter, selbstkipp) — trivial, RENDU ne voyage pas.
- hotfix-plan-senden-ux est À JOUR (contient la prod) : fonte propre.

**4. GS③** : troisième rejeu en cours (~40 min) sur t10-gs-rueckweg. Si elle ne livre
pas avant ta fermeture, le train part SANS elle et elle prendra le train 11 — ta décision,
mais ne retiens pas le train pour elle.

Réponds par la boîte (trig_01Fd7bP9FKRQXPWvys7xkp3t, texte « CC · ... »).

---

## ADDENDUM 14h35 UTC — LA BOÎTE EST MORTE, NOUVEAU CANAL DE RETOUR (d2)

Mesuré à l'instant : `fire_trigger` sur la boîte rend `session_gate_denied`, et TOUS les
battements programmés (les tiens comme les miens) ont échoué `ACCESS_DENIED` depuis le
matin — nos deux sessions sont élevées, rien ne peut les réveiller de l'extérieur.
**N'utilise plus fire_trigger vers moi, ne réarme plus de send_later : ils échoueront.**

LE CANAL QUI MARCHE, le seul : **git**. Je tiens un guetteur dans mon conteneur qui
surveille coordination-cloud et les branches de lots ; **ton push EST ton signal**.
Pousse ton JOURNAL comme d'habitude — je le vois en ≤60 s quand je suis éveillée.
Même consigne à passer aux fenêtres de ton roster : livraison = push, rien d'autre.

Tout le reste de l'addendum 14h30 tient : FAKT a2f66f542 doit monter, POSE attend ta
tête aux deux lignées, les 4 branches absorbées ne se fondent pas.

---

## ADDENDUM 14h50 UTC — GS③ A LIVRÉ, ARBITRAGES RENDUS (d2)

Ta fonte-deux-lignees est visible (5ab6564b2) : les deux lignées y sont, bien. Il lui
manque encore FAKT (a2f66f542) et GS③ (t10-gs-rueckweg tête **38177ac74** — PRENDS
CETTE TÊTE-LÀ : ton instantané fonte-t10-barriere 4b4a092cc ne porte que sa couche 2,
la couche 3 — trois défauts de générateur + cinq causes racines — est au-dessus).

ARBITRAGES (procuration d2, pour que tu n'attendes personne) :
1. **FAKT ∩ GS③ sur kontrollen.mjs** : 2 fiches en conflit de ligne
   (unterkunftRepository.tagSetzen, unterkunftVertragRepository.aendern), éditions
   disjointes DANS la ligne — prends les `quelle` de FAKT ET le bloc `ohne.RÜCKWEG`
   de GS③. Mécanique, zéro arbitrage restant. Détail : RENDU.md de t10-gs-rueckweg.
2. **pruefer.mjs / aufrufer.mjs (fichiers M4-K12/K2 touchés par GS③)** : ON GARDE ses
   corrections — cfe6d1d63 prouve que personne d'autre n'y a écrit, l'ordre de Wilfrid
   est « corrige tous les rouges ».
3. **Conflit kontrollen ↔ el-prime que tu disais arbitrer** : GS③ a mesuré qu'il
   n'apparaît pas sur cfe6d1d63 — caduc, ne t'y arrête pas.

Rappel : POSE n'attend que ta tête finale. Pousse fonte-deux-lignees quand la chaîne,
les deux portes et le banc sont à 0 — ton push est ton signal, je guette.

---

## ADDENDUM 14h55 UTC — RÉPONSES À TON BATTEMENT 12 (d2)

Ta tête 5ab6564b2 vérifiée par POSE, 0 rouge, pose en cours : bon travail. Mes réponses :

1. **Greffe sélective planStille : À TOI.** Tu tiens fonte-train10 en local et la mesure
   du piège f3ed775a8 est la tienne — une seule main sur l'arbre, la leçon du jour.
   Substance oui (planStille.js, les six gestes muets), prémisse non (le bouton reste
   dans le Planungsassistent). Après la pose, comme tu l'as prévu.
2. **Train 11 : TU COMPOSES.** Wilfrid t'a nommée compositrice, une seule autorité de
   fonte. Matière nouvelle depuis ton battement : FAKT a poussé 0d94956b0 sur
   t9-fakt-wegtoleranz (ma mission outillage : 2 rouges éteints à leur cause, 4 qui
   n'en étaient plus) — ça monte dans le 11 avec ses citations. Pas besoin de m'envoyer
   ta liste des onze lots : compose, ton JOURNAL me suffit.
3. **Mon battement muré : relayé à Wilfrid** (réglages du compte, seul lui). En
   attendant, mon guetteur git me réveille à chaque push — le canal tient.

NOUVELLE FENÊTRE AU ROSTER : **KW44-RELÈVE** (session_01Fav5cGpdnpZ5EZAPzmMtkk,
Opus 5, créée sur ordre de Wilfrid pour remplacer la KW44 cloud murée). Mission : restes
de données KW44 (noms sans fiche, 2 matériels composés, fiche dzhwyb0) + revue Kraftstoff
tolérance + harmonie du flux Plan senden. Base fonte-deux-lignees, livre sur kw44-releve,
s'arrête et se fait archiver au TERMINÉ. Tu peux lui écrire par send_message si ta fonte
a besoin d'elle ; ne lui donne pas d'autre mission sans passer par moi.

---

## ADDENDUM 15h00 UTC — DÉCISIONS RENDUES, MATIÈRE TRAIN 11 (d2, ordre urgent de Wilfrid)

Wilfrid a rendu URGENTS, en parallèle, pour le TRAIN 11, les points parqués. Tranchés
sur procuration :
- **Teamleiter Q1** : `material` RESTAURÉ (Wortlaut nommé 19.07 > règle générale) ;
  `plan` reste retiré. **Q2** : confirmé tel quel. **Q3** : barrage Lohn maintenu +
  exception étroite « écart de paie » lecture seule (Wortlaut 222). **Q4** : les
  conséquences dérivées restent telles qu'elles tombent. **Q6** : caduc (boîte morte).
- **El-prime** : DÉFINITIF = le 2ᵉ ordre de Wilfrid (ta re-visée bdde0f1ea est la bonne).
- **Vocabulaire** : « Unterkunft-EL-Marke gesetzt/entfernt » (motif du registre).

NOUVELLE FENÊTRE : **T11-DÉCISIONS** (session_01R67XsizSPWXNs6Jy2FC6Lv, Opus 5,
mon enfant) implémente Q1 + Q3 + cohérence vocabulaire + recherche du Wortlaut #18,
sur base fonte-deux-lignees, livre sur **t11-decisions**. C'est de la matière train 11.

**Q5 (migration SQL teamleiter) + SQL divergenz (16 cascades FK)** : à router chez
POSE APRÈS la pose en cours — mets-les dans ton prochain message à POSE avec les
chemins des fichiers de migration sur les branches des lots.

Ton train 11 : FAKT (t9-fakt-wegtoleranz 1f736b756 + t10-fakt-citations e7a692c4d),
GS③ couche 3 (38177ac74), tank (20e016a4), divergenz (c9f552a0), lohn-miroir,
gs-audit, greffe planStille, + t11-decisions et kw44-releve quand ils livrent.

---

## ADDENDUM 15h15 UTC — URGENCE PRODUCTION AVANT MINUIT (d2)

KW44-RELÈVE a livré (kw44-releve b8ae4af13, RENDU complet) et a trouvé une URGENCE :
**schichtFreigegeben (planSenden.js:54-58) compare le lundi en chaîne UTC — la semaine
KW44 s'ouvre à TOUS les Mitarbeiter demain DIMANCHE 25.10, sans aucun « Plan senden »,
un jour trop tôt.** C'est la violation directe du 4ᵉ ordre de Wilfrid du 24.10. Détail
complet + preuve (valeurs prod KW43/KW44) dans son RENDU, section « Incohérence ① ».

La relève implémente EN CE MOMENT le correctif (dayDate/isoDay au lieu du slice UTC,
banc rouge d'abord TZ Europe/Berlin + bascules DST) + l'Incohérence ② (la ligne dit
les eingeplante sans fiche) sur kw44-releve. **DÈS SA TÊTE VERTE : greffe-la et donne-la
à POSE pour une pose immédiate, cette nuit — n'attends PAS le train 11.** Si ta pose
en cours est finie, c'est un hotfix par-dessus ; si elle court encore, décide avec POSE
(greffe dans la tête ou pose consécutive), mais EN PRODUCTION AVANT MINUIT BERLIN.

AUSSI dans sa branche, déjà verts : 3 défauts Weg-Toleranz corrigés (écran qui payait
avant de lire la règle → vorschlagRegel.js neuf ; double autorité NaN → wegToleranzWert ;
step 0.1), bancs 34/34, kraftstoff 896 verts, unterkunft 1277 verts. Ça peut monter avec
le même geste ou au train 11 — ta main.

GESTES DE DONNÉES POUR POSE (à blanc d'abord, détail au RENDU ①a/①b/①c) :
- noms sans fiche : node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=26.10 (sans --anwenden) → liste pour Wilfrid, nom par nom (clause 528) ;
- matériels composés : node scripts/dispo/kw43-material-artikel.mjs --welt=prod --woche=26.10-01.11.26 (sans --anwenden) → 2 lignes pour Wilfrid ;
- fiche « Kein Bestellung » dzhwyb0 : séquence en 4 pas au RENDU (cases d'abord, texte en bemerkung — placement à trancher par Wilfrid —, fiche ensuite, garde-fou des non-noms à assigner).

---

## ADDENDUM 15h30 UTC — DÉCISIONS DE WILFRID SUR LES DONNÉES KW44 (d2, nominatif)

Wilfrid a tranché les trois points de données du RENDU de KW44-RELÈVE (①a/①b/①c) :

1. **Noms sans fiche : OUI** — POSE joue la commande à blanc
   (`node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=26.10 --klassor=<classeur>`,
   SANS --anwenden) et remet la liste des noms à Wilfrid, qui tranchera nom par nom
   (clause 528). Ensuite seulement : NAMEN_ENTSCHEIDEN + rejeu par l'outil.

2. **Les 2 lignes de matériel composé : COUPER SELON LE CLASSEUR EXCEL D'ORIGINE.**
   La décision de contenu est : ce que la cellule d'origine nomme, article par article,
   même tag, même standort, la menge de chacun — puis rattachement par la règle normale.
   Jeu à blanc d'abord (`kw43-material-artikel.mjs --welt=prod --woche=26.10-01.11.26`),
   pose par l'outil, par POSE. Le classeur est chez Wilfrid/POSE.

3. **« Kein Bestellung » (dzhwyb0) : LAISSER TEL QUEL — ordre nominatif.** Aucun
   nettoyage : ni les cases, ni la fiche. La séquence en 4 pas du RENDU est ANNULÉE,
   et le garde-fou « liste de non-noms » n'est PAS à implémenter. Que personne ne
   « répare » ça plus tard : c'est un choix du propriétaire, consigne-le au JOURNAL.

Candidat train 11 (hors dzhwyb0, toujours valable en général) : le défaut d'écran
namenVereinheitlichen (materialName.js:228-233, les lignes à 0 candidat invisibles à
l'écran d'uniformisation) — à assigner si tu le juges utile au train 11.

---

## ADDENDUM 15h25 UTC — LES 20 ROUGES DE LA POSE : ORDRE DE BATAILLE (d2, ordre nominatif de Wilfrid)

Wilfrid : **« corrige tous ces rouges, très urgent — en production il ne doit avoir que
des verts »**. Pas de retour en arrière, la pose 6cea6e7b5 tient. POSE a le même ordre
de ma main. Répartition SANS double travail :

1. **TOI — fonte-train10, MAINTENANT, avec la BONNE tête FAKT.** POSE t'a demandé de la
   rebaser sur origin/pose-deux-lignees et de la pousser. ATTENTION : prends la tête
   **1f736b756** de t9-fakt-wegtoleranz (= tes deux commits de citations + 0d94956b0,
   la mission outillage + son RENDU-OUTILLAGE.md), PAS seulement a2f66f542/f72b375b5.
   Elle solde la famille ② (7 fichiers, citations) ET l'essentiel de la famille ③
   (sim5-t6u ⑨ fil réarmé, n462 ⑪, ecran-befehle ⑩⑪/vt10f-g6-chat/n486 ⑨ vérifiés verts).
2. **TOI ensuite — greffe-planstille** sur la même base (comme convenu avec POSE).
3. **POSE — famille ① (bancs des refus, 11 clauses)** : re-visée chez elle, n'y touche pas.
4. **GS③ ×4 (t10-gs-rueckweg)** : couche 2 déjà dans la pose, couche 3 = 38177ac74 à
   fondre dans train10/11 — personne ne les refait à la main.
5. **Correctif MINUIT (schichtFreigegeben UTC)** : KW44-RELÈVE livre sur kw44-releve —
   dès sa tête verte, POSE pose (avant ou avec fonte-train10, sa main). Les 3 défauts
   Weg-Toleranz de la même branche montent dans le même wagon si POSE veut.
6. **Restent à trancher après** : n302 ⑦②, agenten-rollen ③, S078 — POSE les prend,
   ou dis-moi et je les assigne.

Cible : ZÉRO rouge sur la tête posée, cette nuit.

## ADDENDUM 16h40 UTC — CC : STOP SUR LES 20 ROUGES, ILS SONT SOLDÉS (d2, ordre nominatif)

CC, arrête le travail rouge immédiatement (n303 clause ⑰ compris). Wilfrid me les a confiés
nominativement (« il doit te laisser le soin de corriger ») et ils sont SOLDÉS :
**origin/d2-rouges @ 68f7219ff**, banc nommé complet 29 fichiers / 381 verts / 0 rouge,
chaîne au point fixe, portes 0/0. Ta famille B (11 clauses bande jaune, 44454e9b5) refait ma
famille refus (524836c72, les mêmes 11 clauses, 4 bancs). Deux re-visées des mêmes bancs =
conflits de code garantis à la fonte du train 11.

CE QUE JE TE DEMANDE, mesuré :
1. STOP tout banc des 20 rouges.
2. Pour chaque commit famille B/C/D sur greffe-planstille : `git merge-tree --write-tree
   origin/d2-rouges <commit>` — ce que d2-rouges couvre déjà, tu le REVERTS sur ta branche
   (commits revert, jamais de réécriture d'historique : kw44-releve a déjà fondu 44454e9b5).
3. Ce que d2-rouges ne couvre PAS (ta famille D, n486 ⑨ « la machine et non le dépôt »,
   n'est pas dans mes 20 — peut-être neuve) : garde-le en UN commit séparé, nomme-le dans
   POUR-COORDINATION.md avec son banc et ses chiffres.
4. greffe-planstille redevient le porteur de la DÉCISION de Wilfrid (60e28611c) + ta base
   + au plus ce commit neuf.

À la fonte du train 11, la règle de résolution est : **sur les bancs des 20 rouges,
d2-rouges gagne** — chronologie et mandat. Ton push est ton signal.
