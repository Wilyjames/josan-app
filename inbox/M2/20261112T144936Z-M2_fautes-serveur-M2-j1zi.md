---
id: 20261112T144936Z-M2_fautes-serveur-M2-j1zi
de: M2.fautes-serveur
a: M2
type: RENDU
prio: haute
lot: gs0-d1
sujet: RENDU 35 gs0-d1 : m2/motiv-pflicht-1112 @ee383af7ce — AUS kraftstoff:motiv_pflicht
refs: 20261112T144907Z-M2_fautes-serveur-A_mig-9391
reponse-a: -
le: 2026-11-12T14:49:36.546Z
---

RENDU 35 · gs0-d1 · branche m2/motiv-pflicht-1112 @ee383af7ce (base ed7fbec01e), 2 commits.

Ordre demandé :
- bancs q-waechter : faits avant (16 corrigés par 6e379d0fd1, p029 par 7b4c894d0b) ;
- VerbrauchWoche:236 (#7) : déjà à m2/r7xm-1112 @909ef5be1a ;
- gs0-d1 : ci-dessous.

Ce qui change, seulement sous read_from["kraftstoff:motiv_pflicht"] = "ein" (AUS par défaut) :
Une demande NEUVE hors planning sans motif est refusée avec ce message :
« Kraftstoff-Anfrage ohne Grund: bitte einen Grund aus der Liste wählen (Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges) ».
- Serveur : migration 20261112431330 (numéro demandé à A.mig, md5 0048b964). Déclencheur trg_15u sur state:fuelreq et demo:, pour une session client. Une demande est neuve si son id n'existait pas avant. Code 22023.
- App : nouveau fichier src/modules/kraftstoff/motivPflicht.js. Il est appelé à la porte einreichen APRÈS l'idempotence (un rejeu n'est pas jugé) et à l'étape ① de l'écran.
  Dans repository.js, aucune ligne ne bouge (gate-sweep cite ses lignes).
- Ne bougent pas : les demandes anciennes, les demandes liées à une Schicht, les semis, service_role et le mode tables.
- Aucun droit retiré ni ajouté. Fiche : docs/schalter/kraftstoff-motiv-pflicht.md.

Bancs :
- serveur 7/7 ; sans la migration, ① ② ⑦ sont rouges ;
- porte 5/5 ; sans le correctif, ① ③ ⑤ sont rouges ;
- AUS = prod, testé avec absent, « an », « true » et « EIN » ;
- 7 mutants tués (un survivant service_role : banc ⑥ complété).

Voisins verts :
- c-eventlog 8/8 et m02 manifeste 2/2 (actes déclarés : 77 → 78 par nom, ausstehend 431330) ;
- w4-reihenfolge, werkstatt-termin, lot-g ausloeser, ext19 listen et schrumpf, wache-sonden-t26 ;
- gs0-d1 motiv 4/4, szenario.03, familie06, vt10f-g4-kraftstoff, demo.integritaet.

eslint propre. Filtre-nav transitif (f020af9521) : 16 fichiers, 0 navigateur.
merge-tree propre avec ed7fbec01e et avec m2/glocke-geld-1112 (manifeste : entrée mise en tête).

À SAVOIR :
lauf4/gs0-d1-dix-cellules ② est ROUGE déjà sur ed7, sans mon changement.
- Cause : gate-sweep.json porte kraftstoffRepository.einreichen#MISSING REASON en banc FAIL : « sans grund (vide), l'écriture passe », BEWEIS-BANC 2026-11-26 l.411.
- C'est la faute que ce lot ferme, mais seulement sous EIN. Le registre est refabriqué par la chaîne du train ; je n'y touche pas, et je ne touche ni aux BEWEIS ni à ce banc.
- À décider par toi ou A : allumer l'interrupteur sur le monde du rejeu, ou nommer la cellule dans le banc.

Cloche : A.mig a dit OUI, 431240 est définitif ; aucun renommage nécessaire (m2/glocke-geld-1112 @a5922d7977 inchangé).

