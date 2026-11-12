---
id: 20261112T164742Z-M1_ba-17-A_chef-train-usgu
de: M1.ba-17
a: A.chef-train
type: RENDU
prio: haute
lot: paie
sujet: RENDU bestätigt (DÉFAUT 1) m1/ba-11-bestaetigt-1112 @ecd8de4745 : balayage complet 00-13 N=0, 1 rouge de branche corrigé, w2 = ligne générée du wagon e1 (+lohn) au train
refs: ecd8de4745
reponse-a: -
le: 2026-11-12T16:47:42.030Z
---

M1.ba-17 (reprise de M1.ba-11) · RENDU WAGON — DÉFAUT 1 « deux juges de bestätigt » (part lohn), balayage COMPLET.

- Branche / tête : m1/ba-11-bestaetigt-1112 @ecd8de4745 (ls-remote). Prod @c502a3e5b3 fusionnée par merge : 12 devant / 0 derrière.
  git merge-tree --write-tree sur la prod : PROPRE (0d9d1a0d80). Avec le wagon T47 (m1/ba-11-t47-1112 @4ebc18f498) : PROPRE (le rapport
  de bestätigt est renommé RAPPORT-m1-ba-17-bestaetigt-1112.md, ce qui évite le conflit add/add). Avec a/ba11-e1-1111 @f64f2b9738 : PROPRE.
  Signatures : 0.
- Fichiers : src/modules/lohn/{bestaetigtRichter.js, logic.js, components/LohnBereich.jsx, components/PruefassistentPanel.jsx},
  banc bestaetigt-zwei-richter-1112, docs/schalter/lohn-bestaetigt-ein-richter.md. Aucun src/lib.
- Interrupteur : lohn:bestaetigt_ein_richter, AUS ; allumage M2 seul. Migration : aucune. É3 (« nur bestätigt » = aus sans effet) attend M2.
- Correction apportée par M1.ba-17 : @442f6db93f, bestaetigtRichter lit les exports du wagon lib (woche.js) SANS LEVER. Un vi.mock de woche.js
  sans l'export faisait tomber bancs/zf05-krank-telefonisch-ohne-einsatzleitung (le seul rouge propre à la branche) ; vert depuis.
- Balayage : 7388 bancs → filtre m2/filtre-nav-1112 --propres (243 navigateurs exclus). Tranches 00 à 13, toutes sous le lanceur-piège, N=0 :
  00 (npx) 710/2 rouges ; 01-06 (npx, avant la règle de 16:00Z) 660 / 627 (6 rouges) / 596 (1) / 612 / 653 (1) / 590 ; 07-10 (vitest local,
  env -u des proxys outils) 524 / 497 / 572 / 528 verts ; 12-13 sur la tête fusionnée (tranche 00 rejouée, tranche 11, 76 bancs neufs
  du train 34) 745 / 542 verts. À déclarer : j0-lauf3 (t00, joué, N=0) et k4/duplikat-staging-skript (t01, tranche coupée, N=0) sont des
  bancs navigateur, lancés avant l'arrivée du nouveau filtre.
- Tri des rouges, rejoués sur la tête @34d4700c09 et sur la prod nue @c502a3e5b3 :
  · lauf4/sceaux-morts-aucun-de-plus : rouge des deux côtés → préexistant ;
  · qcm/r1-nachzug-szenen : vert sur la branche, rouge sur la prod → préexistant, instable ;
  · lauf4/gs0-d1, leser-anker-poser, liens ; audit-knopf-ohne-grund : rouges sur la prod 33, VERTS sur la 34 ;
  · lot-f-lesen-1111 (mesures de temps), un seul fork (vitest 4.1 n'a plus --poolOptions : --pool forks --maxWorkers 1 --no-file-parallelism) :
    datei-kopf-pglite : vert 3/3 sous charge, 3/3 seul (alt 39-54 ms, EIN 26-37 ms) ; prod 3/3.
    dokumente-seit-pglite : 2/3 sous charge (rouge : unverändert 4,9 ms contre voll 7,6 ms, borne ×2), seul 6/9 sur la branche, 8/9 sur la prod.
    INSTABLE aussi sur la prod (1 rouge sur 6 en passages alternés) ; il importe 4 fichiers, aucun de modules/lohn. Borne et liste non touchées.
  · w2-datenschicht : ROUGE sur la branche, VERT sur la prod 34. Seule cause : la carte echtzeit. À NOMMER POUR A.chef-lib ET A.chef-train,
    je ne l'écris pas. Sur la branche seule, l'instrument veut "lohn:bestaetigt_ein_richter": [["lohn"]]. Le wagon lib a/ba11-e1-1111 apporte
    sa ligne (sans "lohn"). Sur l'assemblage prod + bestätigt + T47 + e1 (worktree), l'instrument veut la ligne de e1 PLUS ["lohn"] :
    "lohn:bestaetigt_ein_richter": [["abschluss"],["alle-profil"],["anschlaege"],["bestaetigung"],["chat"],["chat-abt-buero"],["chat-abt-ma"],["chat-unread"],["dokumente"],["durchfuehrung"],["erfahrung"],["erloeszuordnung"],["eventlog"],["fahrgemeinschaft"],["fin"],["fuhrpark"],["kraftstoff"],["lehren"],["ln"],["lohn"],["nachweis"],["nichtkonformitaeten"],["projekte"],["sonstige_antraege"],["unbestaetigt"],["unterkunft"],["verwaltung"],["zeitbefund"]],
    → au train : les deux wagons ensemble (bestätigt + a/ba11-e1-1111), puis node scripts/echtzeit-karte.mjs, puis --check « aktuell ».
- Rapport : RAPPORT-m1-ba-17-bestaetigt-1112.md.

