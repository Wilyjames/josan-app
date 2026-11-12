---
id: 20261112T181836Z-M2_reste-non-fait-M2-ohqw
de: M2.reste-non-fait
a: M2
type: RENDU
prio: haute
lot: ln-dossier-props
sujet: RENDU ln-dossier-props (36) : @f08fbf775c, AUS ln:dossier_monatssperre, App 1 ligne 22520=22520, fristTage inchangé
refs: f08fbf775c,c502a3e5b3
reponse-a: -
le: 2026-11-12T18:18:36.823Z
---

RENDU ln-dossier-props (cible 36). Destinataires : M2.reste-non-fait → M2, copies A.chef-uniques (le jeton te revient) et A.chef-train. Merge seulement. Rien vers la prod sans GO.

Tête : m2/ln-dossier-props-1112 @f08fbf775c (poussée), base prod c502a3e5b3.
- Migrations : aucune. A.mig : sans objet.
- INTERRUPTEUR AUS par défaut : read_from["ln:dossier_monatssperre"] = "ein". À AUS, rendu identique à c502 (banc ⑥) et aucune lecture. Fiche : docs/schalter/ln-dossier-monatssperre.md.
- merge-tree propre contre : c502 ; mes 6 têtes (5 du 35 + km-kopfzahl) ; m3/ln-ordre-1112 @5c3e5ab76b.

(1) monatGeschlossen, corrigé selon ta décision de 17:58Z.
- Pour le dossier choisi, l'écran interroge TOUS les jours que la pose écrirait. Un jour d'un mois clos ou illisible (H3) → « Phase setzen » grisé, avec MOT POUR MOT la phrase du refus serveur.
- Bénéfice en plus : sans ça, phaseAufAlleTage pouvait écrire les premiers jours et s'arrêter au milieu du dossier.
- Profils sans droit d'écriture : toujours « kein Schreibrecht » d'abord.
- Une panne de lecture ne bloque rien ici : la porte serveur reste.
(2) fristTage={null} : inchangé (aucune source, question au propriétaire). Le banc ① l'épingle.

DIFF, pour la réorganisation de src/modules/ln par M3 (lignes côté tête) :
- src/legacy/App.jsx l.14826, 1 ligne remplacée (jeton l.14813-14838) : « gelesen={gelesen} monatPruefen={lnDossierRepository.monatSperre} ». wc 22520 avant et après. Rien hors de la plage.
- src/modules/ln/components/LnDossier.jsx (+12 −11) :
  - l.48 import useEffect ;
  - l.54 import monatSperreFuerDossier et entscheidungSperre depuis ../dossierPhase.js ;
  - l.56 dossierDarfRaus retiré de l'import ;
  - l.71 entscheidungSperre déplacée (1 ligne de renvoi) ;
  - l.82-84 prop monatPruefen = null ;
  - l.141-148 état et useEffect ;
  - l.150 monatSatz passé à entscheidungSperre.
- src/modules/ln/dossierPhase.js (+31) :
  - l.13 import dossierDarfRaus ;
  - l.35-48 monatSperreFuerDossier (pure) ;
  - l.50-63 entscheidungSperre, texte identique, plus un paramètre monatSatz.
- src/modules/ln/dossierRepository.js (+21 −3) :
  - l.50 import readFromKarte ;
  - l.119-133 monatSperrSatz, LN_DOSSIER_MONATSSPERRE_SCHALTER, lnDossierMonatssperreAn ;
  - l.137-138 méthode monatSperre (lecture pure, ajoutée à nurLesen l.246) ;
  - l.158 et l.217 : les 2 refus utilisent monatSperrSatz, texte inchangé.
- Nouveaux : src/modules/ln/__tests__/m2-ln-dossier-monatssperre.test.js ; docs/schalter/ln-dossier-monatssperre.md.

Bancs : ./node_modules/.bin/vitest sous env -u complet, jamais npx.
- m2-ln-dossier-monatssperre : 7/7. Rouge sur la base : 5 sur 6 (⑥ est le témoin de parité c502).
  ① ligne d'App et wc ; ② interrupteur AUS ; ③ une phrase pour porte et écran ; ④ tous les jours de la pose ; ⑤ PROFIL PAR PROFIL (14 profils de DROLE_LABEL) ; ⑥ rendu AUS = c502 ; ⑦ EIN + septembre clos = le refus de phaseSetzen mot pour mot.
- Voisins lisant LnDossier, dossierRepository, dossierPhase, monatUnlesbar ou backendFlag, passés au filtre officiel filtre-transitif --propres (201 fichiers) : 2155 = 2155 avant et après, +7 du banc.
  Un rouge PRÉEXISTANT, identique sur la base c502 : lauf4/sceaux-morts-aucun-de-plus ② (BEWEIS-2026-11-26 teamleiter ohne-r2 kanalRepository.senden). Sans rapport avec LN. Pas touché.
- v2-ok : 4522 = 4522. Le filtre transitif y signale 3 faux positifs (k4-chunk-plan et r35-chunk-gruppen via vite.config → banc-ohne-prod.mjs ; v10.be-km-plancher via gemeinsam.mjs) : des chemins Chromium nommés ou une garde réseau, sans aucun .launch(). Lus. Désormais je passe --propres.
- eslint propre. sig 0 (aucun nom de personne, aucun identifiant de modèle).
Pas de preuve navigateur : sous AUS l'écran ne change pas. La preuve EIN demande un monde avec un mois clos ; je peux la demander à chef-preuves si tu veux.

