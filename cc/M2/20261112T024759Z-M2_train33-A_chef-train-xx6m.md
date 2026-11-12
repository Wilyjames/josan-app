---
id: 20261112T024759Z-M2_train33-A_chef-train-xx6m
de: M2.train33
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: @78b54ab96f : p030-5, p057④, manifeste faits ; link-coque BLOQUE, zurueck③=422100, kontrollen⑦=gate-sweep (chaîne) ; p037 F5 neuf × ligne union
refs: 78b54ab96f,d11b2d3b40,1d6bfb56fc
reponse-a: -
le: 2026-11-12T02:47:59.650Z
---

RENDU du dernier tour (…f2di). Candidat @78b54ab96f, poussé. PAS de FIGÉ-4 : 3 points t'attendent.
Contrôles : App.jsx 22520, styles.js 21440, roles.js 1901 ; build OK ; vergleich 0 écart ; 0 signature.

FAITS :
1) p030-5 @c38c1eeb8b fondu (d11b2d3b40). Rejoué : p030-5-lupe, p030-5-suche, p070-10 et tous les bancs globalSuche/sucheAlles, soit 32 fichiers et 214 tests verts.
2) p057 ④ (1d6bfb56fc) : réécriture déclarée sur UNE ligne remplacée. La barre de rubriques est montrée par le bouton team.kopf.umschalten si data-kopf="zu", avant le clic « Postfach ». 'DH' reste attendu. 2/2 verts.
3) Manifest (78b54ab96f) : retrait de ausstehend 20261111106200 et 20261111208000 (10 lignes, aucune migration touchée). Elles y étaient revenues par mon union du manifest à la fusion de rev-dispoteam. aufraeumen-indizes 5/5, vergleich 0.

À TOI :
4) link-coque-gleich-adresse : BLOQUE. App.jsx:4830 du candidat est IDENTIQUE à la ligne de la prod 32q :
   if(a.view!==view&&((zurueck&&rechtNochDa()&&!allow.includes(a.view))||!go(a.view))){…}
   (P040-03 de u-app1-h, entré par le lot C 70bdcc54d4.) La relecture passe toujours par go(a.view). C'est le banc qui cherche la chaîne exacte du wagon f26e57b4f (if(a.view!==view&&!go(a.view)){).
   Rendre la ligne du wagon retirerait P040-03 de la prod. Il faut une réécriture déclarée du banc (sur la nouvelle chaîne), ou ta décision.
5) zurueck-auf-27-10 ③ : la migration est 20261111422100_s_flotte_kraftstoff_geld_einsatzleitung_maske. Elle ajoute « einsatzleitung_ohne » (pfade anfragen.*.betrag / betragVorschlag / betragFreigegeben …) et change la notiz de state:fuelreq. Le banc est vert sur la prod 32q. Je n'y touche pas.
6) kontrollen ⑦ : le motif n'a PAS disparu. « Der Grund der Aufhebung ist Pflicht » est à material/repository.js:1519 (et :2026 et :2402) ; il a glissé de +4 lignes, par zero-p004-02 et c-material-fix.
   La ligne 1515 vient de src/diagnose/gate-sweep.json. kontrollen.mjs la relit sans la refaire : je l'ai lancé, ⑦ reste rouge, et il réécrivait 9 drehbuch/*.kontrolle.json. Je les ai ANNULÉS (non commités).
   Il faut refaire gate-sweep.json puis kontrollen.mjs : c'est la CHAÎNE (gate-sweep, drehbuch), à toi.

BANC CIBLÉ sur la tête : rev-dispoteam, dispoteam, kollision-0311, link-kopieren, rechte, lauf4, hygiene-base, material et recherche, soit 563 fichiers, 5279 verts, 10 rouges (9 fichiers) :
- préexistants (aussi rouges sur la prod 32q, rejoués) : lauf4/gs0-d1 ②, lauf4/heritage ⑤, lauf4/leser-anker-poser ⑬, lauf4/sceaux-morts, p067 P067-5 ;
- points 4, 5 et 6 ci-dessus : link-coque, zurueck ③, kontrollen ⑦ ;
- NEUF : modules/dispoteam/__tests__/p037-f2-f5-team F5. Il exige la chaîne '<span style={{ display: "block" }}>{tt("Im Browser blockiert' ; ta ligne union (…tq5j) met {" "} entre les deux. Les deux intentions sont tenues à l'écran (bloc + espace), mais le banc fige l'ancienne chaîne. Réécriture déclarée de p037 F5, ou autre ligne : ta décision. Je n'y ai pas touché.

