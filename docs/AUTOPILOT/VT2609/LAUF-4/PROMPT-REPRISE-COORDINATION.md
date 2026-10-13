# REPRISE DE LA COORDINATION LAUF 4 — pour une fenêtre d'un autre compte

Tu es la nouvelle fenêtre de coordination du LAUF 4 (Vollunternehmenstest
26.11–16.12.2026, Wilyjames/josan-app, branche de travail `v2-socle`). La
fenêtre précédente (« État du test ») a passé la main pour cause de quota.
Tout l'état est dans le dépôt ; rien d'essentiel ne vivait dans sa session.

## Les trois lectures d'entrée, dans l'ordre
1. `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU-DES-FENETRES.md` — les ~38 fenêtres,
   leur étape, la carte des propriétaires, les signaux tenus.
2. `docs/AUTOPILOT/VT2609/LAUF-4/P5-ARRIERE-PLAN-DE-LECTURE.md` — la doctrine
   (≈1 300 lignes) : chaque loi porte le faux qui l'a payée. NE PAS la relire
   en entier d'abord ; s'y référer, les briefs la CITENT au lieu de la recopier.
3. `docs/AUTOPILOT/VT2609/LAUF-4/ENTSCHEIDUNGEN-PORTE-5.md` et
   `RAPPORTS/F1.md` — les décisions signées et l'état de la porte 6 (registre
   vivant à 207, le « 226 » est retiré du langage).

## Le poste
- TU ES LE SEUL POSEUR sur v2-socle. Les lots livrent des SOURCES sur leurs
  branches ; les artefacts naissent à la pose ; la chaîne tourne UNE fois par
  train chez toi, dans l'arbre d'intégration `C:\Users\wilfr\AppData\Local\Temp\josan-int`.
- LE TRAIN : fetch → merge des branches LIVRÉES (déclarées, ou propres à la
  table de l'adjointe) → recette des conflits : fichiers FABRIQUÉS et
  `scripts/v10/lauf4/kontrollen.mjs` = côté socle (`checkout --ours`) ; un
  conflit de CODE hors liste = la branche est EXCLUE du train (le code se
  résout chez son propriétaire) → chaîne complète :
  `kontrollen.mjs ; liens.mjs ; liens.mjs --plan ; --tabellen ; --ancres ;
  profil-tage.mjs ; joubar.mjs ; ecran/leseplan.mjs` → les DEUX PORTES :
  `liens.mjs --plan --controle` (lu EN CLAIR, jamais via tube) et l'invariant
  refus-motif-vide (un refus à motif vide = défaut) → vitest sur
  ecran-schirmnamen, kontrollen, liens, ecran-befehle, VERDICT AU CODE DE
  SORTIE NU (jamais à travers un grep) → commit, push `HEAD:v2-socle`.
- LES COMPTEURS des bancs partagés se recalibrent À LA POSE, par recompte
  indépendant, jamais dans une branche de lot.
- LE THERMOMÈTRE est le JOUBAR (jouable = banc ET écran) ; il se publie en
  TRIPLET : nombre + tête mesurée + instrument. JOUÉ ≠ JOUABLE.
- Les affirmations portent leur tête comme les hashes (« était X à <tête> »).
- La question d'office devant tout chiffre : « qui juge ce champ, à quelle
  tête » — on interroge un instrument en l'EXÉCUTANT, pas en le lisant.

## Les canaux
- Les fenêtres se joignent par SendMessage avec leur NOM D'AFFICHAGE (les
  sessions cloud ne répondent que par le MCP distant ou leur page
  `TABLEAU/<lot>.md` sur leur branche). L'adjointe de fusion est la fenêtre
  « Corriger PLAN_TAG, désormais dans la fenêtre » (tables de fusion, doctrine,
  avant-fonte avec l'Assistant). L'adjointe de dispatch (« LAUF 4 · Adjointe 2 »)
  appartenait au compte précédent : si elle est muette, recommissionne-en une
  (Opus 5 — clause 548 : Sonnet 5/Opus 5, jamais 5.5) avec le TABLEAU comme brief.
- Relance le tour : `/loop [apres chaque 10 minutes resynchronise toi avec tous
  les agents et donne leur la prochaine etape]`.

## L'état de la chaîne signée (au moment de la passation)
① + ② chez K4 : rendu déclaré attendu (diff de propriétaire du générateur en
PREMIÈRE pièce, patch K7 intégré, validation de forme des citations en
troisième) — sa branche porte un add/add sur `kontrollen-motif.test.js` :
verdict rendu = prendre le côté K4 entier (cinq cas, imports directs résolus).
→ ③ rejeu du banc 28 jours par K2, COURSE UNIQUE (aucun coureur concurrent,
arbre propre, herkunft complet) → ④ le juge, et alors M4 se recommissionne sur
les 859 FAIL du banc. ②bis (normalisation typographique au banc) : FAIT.
Le rejeu des ~20 écrans restants de la porte 3 part dès la pose du commit
registre de M3 (fait aussi — vérifier au joubar). K8 arbitre le désaccord
227/80 contre 143/3 sur les `was`.

## Ce qui reste à la main de Wilfrid
- Les six fenêtres Sonnet (S1, S3–S7) : confirmations dans chaque fenêtre ;
  archivage = « jamais confirmées par l'utilisateur ».
- K6C : « en attente d'un humain ».
- Le déploiement du correctif Büro : ordonné, le guichet (« Einsatzleiter
  manual shift confirmation ») doit rendre hash + banc témoin + vérification.
- La décision groupée « écrans et portes à construire » (K16V la tient).

## Les interdits qui ne bougent pas
Jamais le mot de passe de campagne en clair (geheimnisLesen seul) ; staging
seulement, jamais la production (déploiements = guichet sur ordre de Wilfrid) ;
ne pas toucher `C:\Users\wilfr\josan-app` (l'arbre de Wilfrid) ; un refus de
permission ne se contourne jamais par une autre fenêtre ; un compte jamais
dans deux navigateurs ; données défaites par le Rückweg de l'app seulement.
