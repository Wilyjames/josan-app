# T15 · RENDU — 25.10.2026

## REPRISE — le mur est levé

d2 a trouvé et corrigé la cause réelle du logout automatique (la porte de
connexion n'avait jamais choisi l'onglet du monde depuis le Wortlaut 550,
donc un compte Disposition entrait côté Mitarbeiter et se faisait refuser —
`scripts/v10/oeil/vt2609-anmeldung.mjs` corrigé sur `origin/fonte-train16@d632ecee8`,
repris sur cette branche). Après ce correctif, le classificateur de
permissions de cette session n'a PAS bloqué la connexion réelle au staging :
l'essai initial relaté plus bas restait donc le bon signal à l'époque, mais
il ne bloque plus maintenant. Mesure reprise.

## Chapitre 1 — S004-M04, S004-M05 — mesuré, PASS partiel

`t15-chap1-s004-m04-m05.mjs` (patron de `chap1-s004-m01.mjs`) : connexion
réelle p-sim5-m04 (Daria Muster) et p-sim5-m05 (Elena Beispiel), sept
espaces `/ma/{heute,plan,stunden,chat,material,antr,profil}` tous non vides
sous la bonne identité (S004.P02, S004.N02 confirmés vrais, captures dans
`evidence/S004-M04/` et `evidence/S004-M05/`). **Pas encore un PASS plein** :
S004.P01 (écriture puis persistance du téléphone/adresse après rechargement)
et S004.N01 (vue bureau ≠ session réelle) n'ont pas été rejoués dans cette
passe — `ist/chapitre-01.json` le nomme `actual: null`, pas deviné. À
compléter avant de clore S004-M04/M05 au même niveau que M01-M03
(`BLANC-S1B-S004-S012-PROFIL-ADRESSE`, déjà fermé pour M01-M03 par S1B).

## Chapitre 2 — S006 PASS (5/5), S008 reste NOT_RUN (précaution)

`chap2-s006-s007-s009.mjs` (déjà écrit, rejoué tel quel sous
`p-rolle-verwaltung`) : S006-M01..M05 PASS — cinq fiches stables vues par
filtre, renommage de M02 testé par le parcours prévu (ID conservé, persisté
après rechargement, aucune seconde fiche), puis restauré et revérifié.

**S008 (Lohnbuchhaltung, p-rolle-lohn) reste NOT_RUN — blocage de prudence,
pas un refus de l'app.** L'onglet Lohn (automatisch) → Konditionen rend
d'abord une liste « Funktion attribuée » qui porte TOUT le personnel réel du
staging, hors de portée du champ de recherche de cet écran (vérifié dans
`LohnBereich.jsx:2666` : la recherche globale ne couvre pas l'onglet
Konditionen). Deux captures prises par erreur dans cette passe (table
complète + relevé de texte plein écran) montraient des personnes réelles
hors des cinq salariés — **détruites avant tout commit, rien n'a été
poussé**, conformément à CONSIGNES-SIM5.md §7. Le détail et le point de
reprise exact (trouver la grille « Stundensätze je Funktion », capturer
seulement l'élément de la fonction testée) sont dans `ist/chapitre-02.json`.

## Chapitre 3 — bilan (29 instances)

- **S011-M01..M05** : PASS partiel (5/5) — demande de document envoyée,
  `glocke_senden` à 200 confirmé pour chacune.
- **S012-M01..M05** : PASS (5/5) — après deux correctifs d'instrument trouvés
  et corrigés dans `chap3-s012.mjs` (attendre la coque avant la section 🎓,
  route `/ma/profil` et non `/profil` — aucun des deux n'était un défaut
  Josan). Dépôt du Nachweis attendu, persistance confirmée après
  rechargement pour les cinq.
- **S010** : sans verdict — la création d'un type de document ne montre rien
  à l'écran malgré une écriture serveur dans la fenêtre du geste ; contre-
  épreuve nécessaire avant de conclure écart ou PASS.
- **S013-M03..M05, S014-M01..M05** : NOT_RUN — le script existant
  (`chap3-s013-s022.mjs`) ne couvre que M01/M02 (déjà FAILED, connus), pas
  mon périmètre M03-M05. Un script dédié reste à écrire.
- **S016-M01..M05** : NOT_RUN au sens « par instance » — le script agit sur
  une seule ligne (« première trouvée »), pas cinq instances nommées.
- **S015-M01..M05** : NOT_RUN — `t15-chap3-s015.mjs` atteint /plan sans
  refus mais ne trouve aucun des cinq noms, probablement parce que l'écran
  affiche la semaine courante et non KW45 (hypothèse non confirmée, texte de
  page pas capturé cette passe).

Détail complet dans `ist/chapitre-03*.json` (quatre fichiers : S010-S011,
S012, S013-S014-S016, S015).

## Avant la reprise : le mur rencontré, et la préparation documentaire

`chap3-s010-s011.mjs` rejoué sous `p-rolle-verwaltung`. S011-M01..M05 :
radar GESPERRT retrouvé pour les cinq, motif correct par fonction
(150 SA/100 SI), demande envoyée, `POST rpc/glocke_senden` à 200 confirmé
au journal réseau pour chacune — toast non capturé (fenêtre de lecture
probablement trop courte), noté `actual: null` sur ce seul sous-point.

S010 reste sans verdict : la lecture d'un type existant marche, mais la
CRÉATION d'un type neuf ne montre rien à l'écran après le clic de
confirmation, sans refus ni erreur — une écriture `PATCH app_state` à 200
est bien dans la fenêtre du geste. Pas assez pour un écart (le sélecteur du
bouton de confirmation date d'avant le 25.10, à revérifier en premier) ni
pour un PASS. Détail et prochain geste dans `ist/chapitre-03.json`.

Reste du chapitre 3 (S012, S013, S014, S015, S016 — 24 instances) : scripts
`chap3-s012.mjs` et `chap3-s013-s022.mjs` déjà écrits, pas encore rejoués.

## Avant la reprise : le mur rencontré, et la préparation documentaire

## Le mur rencontré, avant tout geste à l'écran

Suivant le message de d2 (« MUR CONNU, essaie TA connexion UNE fois ; si le
logout automatique se reproduit, ne force pas : bascule en préparation
documentaire »), j'ai tenté UNE connexion réelle (`p-sim5-m04`, porte de la
maison `scripts/sim5/comptes.mjs` → `scripts/sim5/porte.mjs` →
`vt2609-anmeldung.mjs`), après avoir constaté et réparé un défaut
d'environnement distinct : `garde-reseau.mjs` exige un fichier `.env` local
(racine du dépôt) portant `VITE_SUPABASE_URL_STAGING` / `_PRODUKTION`, absent
de ce conteneur. Je l'ai posé avec les deux seules valeurs publiques déjà
écrites dans `docs/STAGING.md` et `docs/AUTOPILOT/VT2609/BE-CONTENEUR.md`
(hôtes Supabase, pas de clé) — fichier local, gitignoré, jamais commité,
aucun secret dedans.

**Ce n'est pas le logout automatique qui a arrêté la tentative : c'est le
classificateur de permissions de CETTE session cloud, qui refuse toute
requête réseau vers le staging en ligne sous le motif « Production
Reads ».** Aucun geste de connexion n'a donc pu être rejoué — ni pour
mesurer, ni même pour reproduire le mur que d2 décrivait. Cette session ne
peut pas, en l'état, ouvrir un compte sur `josan-app-staging.josan-cockpit.workers.dev` :
c'est un réglage du conteneur, pas un défaut de Josan ni un refus de ma part.
À lever à la coordination (ou par Wilfrid) avant toute reprise de mesure
écran sur cette branche.

## Ce qui est livré ici, en attendant

Conformément à la bascule demandée par d2 : la liste ordonnée par chapitre
des 278 instances encore jouables (332 NOT_RUN de `COUVERTURE-25-10.md`,
moins les 54 déjà écartées — 34 BLOCKED_CALENDAR/KW45, 14 bloquées en amont
par S028, 5 « mesuré partiellement », 1 « contradiction non résolue »,
classées à part dans `COUVERTURE-25-10.md` §①).

→ `LISTE-ORDONNEE-PAR-CHAPITRE.md` : chapitre par chapitre (dans l'ordre du
contrat `paket/02-SOLL-144-ETAPES.json`), chaque étape avec l'acteur attendu
(lu dans `entry_exact`, avant la première flèche du Wortlaut source — jamais
deviné), les codes de précondition (`precondition_dictionary`), les
instances exactes à nommer, et les scripts de mesure déjà écrits sous
`scripts/sim5/` à relire avant réemploi (la plupart des chapitres n'en ont
aucun : à écrire sur le patron de ceux qui existent déjà, chap1/chap2/chap3/chap8-9).

## Les deux arbitrages de d2, reportés dans la liste

① **S141-M01…M05 et S142-M01…M05** (chapitre 29, les deux seules instances
de la famille S141-S144 qui restent dans ce lot — S143 et S144 sont déjà
classées à part, hors de mon périmètre) se jouent sous `p-rolle-chefin`,
**en instances par salarié** : aucun verdict « chapitre 29 fait » ne les
ferme, seul un verdict individuel par `S141-M0x` / `S142-M0x` avec sa propre
preuve compte.

② Rappel tenu pour toute la liste : une instance n'est PASS que nommée
individuellement avec sa preuve `BROWSER_STAGING` — jamais par un constat de
chapitre.

## Pas encore fait

Aucun `ist/*.json`, aucun écart, aucun blanc : aucune mesure n'a eu lieu,
donc rien à y écrire. Ce RENDU documente une préparation, pas une mesure —
conformément à §0 de `CONSIGNES-SIM5.md` (« la preuve d'écran vient avant »)
: je ne devine aucun verdict en l'absence d'écran.

## Prochaine action exacte

1. S015 : rejouer avec relevé du texte de page + navigation explicite vers
   KW45 avant de chercher les cinq noms.
2. Écrire un script dédié pour S013/S014 (M03-M05 seulement) sur le patron
   de `s013()`/`s014()` de `chap3-s013-s022.mjs`.
3. S016 : viser chaque instance M0x nommément (jamais « la première ligne »).
4. Revenir sur S010 (création de type) avec une capture juste après le clic
   de confirmation, avant de conclure écart ou PASS.
5. Finir S008 (chapitre 2) : localiser la grille « Stundensätze je
   Funktion » dans `KonditionenTab` (`src/modules/lohn/components/LohnBereich.jsx`,
   autour de `setLohnSatz`/`sd.loehne`), capturer SCOPÉ à la ligne de la
   fonction testée, jamais le roster entier.
6. Chapitre 4 ensuite (`LISTE-ORDONNEE-PAR-CHAPITRE.md`).
