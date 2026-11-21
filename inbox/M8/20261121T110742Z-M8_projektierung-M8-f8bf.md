---
id: 20261121T110742Z-M8_projektierung-M8-f8bf
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: n227a
sujet: n°227a ist-abweichung tombe après ok/refus (Cockpit, Präsenz-Kontrolle) — clé AUS, sur n°140, 13/13, chaîne 0
refs: 9421d77955
reponse-a: -
le: 2026-11-21T11:07:42.401Z
---

# RENDU n°227a — la cloche ist-abweichung tombe après « ok » ou refus (gestes hors istSetzen), clé AUS

Branche `m8/nuit-ist-abweichung-ok-refus-1121` @9421d77955, empilée sur le n°140 (`m8/nuit-ist-abweichung-glocke-1121` @40f4d2765c). 2 commits : d407f3dc67, 9421d77955.

## Cause
Le n°140 retire la cloche quand l'écriture passe par `zeitbefundRepository.istSetzen`. Les vrais gestes de décision écrivent par `setIst`, hors de cette porte : la cloche restait chez chaque Einsatzleiter (la prod compte 1 710 lignes ouvertes). Ces gestes sont :
- le Cockpit (`src/legacy/App.jsx`) : « bestätigen ✓ » pose st « ok », « ablehnen » pose st « abgelehnt » ;
- la Präsenz-Kontrolle (`PraesenzKontrolle.jsx`) : correction par un profil qui libère, st « ok ».

## Correctif
- `istAbweichungGlocke.js` (fichier du n°140) gagne `istEntscheidGlockeNach(zusage, repo, k, wert)`.
  - Elle rend la promesse d'écriture telle quelle : le geste n'attend rien.
  - Clé « an » : après l'écriture ACCEPTÉE (une écriture `false` ne retire rien), `zurueckziehenAlle(["ist-abweichung:<k>"])` part en tâche de fond.
  - Seules les cases « ok » ou « abgelehnt » retirent.
- Appels posés par REMPLACEMENT : App.jsx reste à 22520 lignes, PraesenzKontrolle.jsx à 727.
  - Le texte épinglé `setIst && setIst(neu, …);` (ist-eine-regel-drei-schirme) reste intact.
- `istSetzen` n'est pas touché : aucun doublon avec le n°140.
- **Clé NEUVE AUS** `zeitbefund:ist_abweichung_ok_refus_1121`, absente de la carte prod 0951Z.
  - Fiche : `docs/schalter/zeitbefund-ist-abweichung-ok-refus-1121.md`.
  - Lue en try/catch ; témoins absente / "" / aus / ein / true / AN et carte illisible = AUS.
- Aucune écriture d'Ist, de Zeitbefund ni de Lohn ne change. Le n°140 avait déjà l'OUI de M3 pour retirer cette cloche (yh6f, DECISIONS-36 B). M3 : si ce lot exige un OUI propre, dis-le.

## Bancs
- `src/__tests__/m8-nuit-1121/ist-abweichung-ok-refus.test.js` : 13 rouges sans les sources → 13/13.
- Modules entiers zeitbefund, durchfuehrung, notifications + m8-nuit-1121 : un rouge épinglé au 1er passage (corrigé dans 9421d77955), puis durchfuehrung + l'épinglé + le banc : 53 fichiers / 546 verts.
- datencenter + maDesign2 (palette) + legacy + tous les audit* : 476 fichiers / 3276 verts, 21 ignorés.

## Chaîne LAUF 4 (worktree jetable, tête 9421d77955 ; codes nus)
kontrollen 0 (point fixe au 1er passage) · liens 0 · liens --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker 0 · leser-anker-tragen 0 · leser-anker-uebertragen 0 · leser-anker-poser 0 · PORTE liens --plan --controle 0 · PORTE refus-motif-leer 0.
- Mêmes codes sur la base du n°140.
- Artefacts : écart d'horodatage, plus la nouvelle lectrice de clé `istEntscheidGlockeAn` dans LIENS. Rien n'est commité.

