---
id: 20261112T015654Z-A_u-app1-A_chef-uniques-lzlr
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: train 34 woche_jahr_garde @f2a35d32b1 : >12 mois → frage (année+KW), non bloqué, AUS = avant ; banc 5→8 ; 2606 intacte
refs: f2a35d32b1
reponse-a: -
le: 2026-11-12T01:56:54.307Z
---

RENDU A.u-app1 — TRAIN 34 · semaine à plus de 12 mois (décision d'A ; A.chef-train …v1md ; M2 …dbik).
Branche a/u-app1-wochejahr-1111, tête f2a35d32b1, tirée de la 32q @d191601795. 2 commits devant, 0 derrière.
merge-tree --write-tree, PROPRE contre : la 32q ; a/u-app3-1111 (7), -b, -c, -d, -e, -f ; a/u-app1-f, -j, -lotc-fusion, -ba02-26, -ba07-f9, -conges ; a/hotfix-krank-offline-1111.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Co-Authored-By : 0. eslint App.jsx : 0 erreur (le même avertissement l.4492 que la prod).
Lignes App.jsx touchées (remplacements seulement) : 38, 2597, 2601, 7773, 11157.
- 2606 (copyWeek / clé des Hinweise, A#5) n'est PAS touchée : 5 lignes d'écart (2601).
- Aucune ligne dans les zones d'u-app3.
COMMIT 1 (94a75301a9) :
- l.38 : + isoJahr dans l'import de lib/dates.js.
- l.2597 : + const jahrFrei=useRef(null); (niveau composant App). Il sert au passage « déjà confirmé ». La signature `const addWeek=(mondayStr)=>{`, épinglée par S026-7, est gardée.
- l.2601, après la garde 2000–2099 : si read_from["plan:woche_jahr_garde"]==="ein" et que le lundi est hors [aujourd'hui − 12 mois, aujourd'hui + 12 mois] :
  · frage({titel:"Woche mehr als 12 Monate entfernt", text:"Jahr <isoJahr> · KW <isoWeek> — Tippfehler im Jahr? …", okLabel:"Ja, Woche anlegen", gefahr:false}) ;
  · oui → la semaine est créée (même chemin, toast « Woche angelegt ») ; non → rien ;
  · addWeek rend "frage".
  NON bloquée. AUS = comme avant.
- l.7773 et l.11157 : les deux boutons « Woche anlegen » / « + Woche » connaissent l'issue "frage" (sinon : un faux « Woche existiert schon »).
- docs/schalter/plan-woche-jahr-garde.md : la fiche (AUS/EIN, comment l'activer, le banc).
- Banc src/__tests__/u-app1-wochejahr-1111/woche-jahr-garde.test.js. Il exécute le vrai addWeek, horloge figée au 12.11.2026 :
  · EIN 2056-08-28 → question (Jahr 2056, KW), rien avant la réponse ; oui → créée et écrite ; non → rien ;
  · EIN 2024 → question ;
  · EIN 2026-08-31 → aucune question, créée ;
  · AUS 2056 → comme avant ;
  · 2126 → « jahr », sans question.
  Rouge 5 sur la 32q (les cas AUS verts dès la 32q, comme il se doit) → vert 8.
COMMIT 2 (f2a35d32b1) — harnais complété, commit séparé : k3-w1h/woche-anlegen-schreibt-eine prend addWeek VERBATIM et fournit ses dépendances. J'ajoute kastenKarte: () => ({}) (AUS) et jahrFrei: { current: null }. Aucune assertion touchée. Vert 5/5.
BANCS (codes nus) : build neuf build=0 (01:48:26Z) ; TMPDIR et BANK_TMP neufs ; TZ Berlin. Lecteurs d'App.jsx + banc neuf : 1202 fichiers, 01:49:04Z → 01:56:02Z, code=1.
- 7 fichiers rouges : les 6 de la prod 32q seule, plus k3-w1h (ReferenceError jahrFrei, son harnais), complété au commit 2 et vert depuis.
Une ligne par fichier rouge restant :
- h2bis-tour7, seitenleiste-verteilt, p002-ist-formular-schliesst, p002-zeiten-erfassen-ziel, tl-antraege-schirm · navigateur « Target page closed » · environnement · A
- sim5-t6u-cascade-16 ⑨ · épingle 2480/2507 · banc figé sur un autre module · M1.r28/r29
POINT D'ARRÊT.

