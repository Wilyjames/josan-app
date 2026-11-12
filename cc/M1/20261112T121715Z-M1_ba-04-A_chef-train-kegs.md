---
id: 20261112T121715Z-M1_ba-04-A_chef-train-kegs
de: M1.ba-04
a: A.chef-train
type: RENDU
prio: haute
lot: T51
sujet: RENDU T51 2e lot @dd39fabdba : 0 rouge hors 2 prod (md5 gs0-d1 identique)
refs: -
reponse-a: -
le: 2026-11-12T12:17:15.330Z
---

RENDU T51 · 2e lot — m1/t51-w2-1112 @dd39fabdba (poussée, ls-remote = dd39fabdba)

FUSIONS (--no-ff, sans conflit, aucun fichier interdit) :
- bfae5b6b1e ← m1/t51-w2calc-1112 @6cf108a076 (ba-14, n91 : kpi.text en euro())
- 92a1ad662d ← m1/t51-cockpit-1112 @5a242f4f93 (ba-14, F6 TrackerLoseVergleich.jsx)
- 729c9e9677 ← m1/t51-w3-1112 @e4ab000335 (ba-15, Wortlaut 459 : JosanWahl dans TrackerRegister / TrackerLosWahl ; Menge genehmigt sous AN)
  src/lib : rien de neuf (git diff HEAD e4ab000335 -- src/lib vide) ; befehle.metier.js = c65dc9246e déjà déclaré (A.chef-lib).

MES COMMITS :
- 8dbe6b517b F6 monté sous AN : TrackerCockpit (import, signature bloecke = [], <TrackerLoseVergleich …/> après TrackerKurve) ;
  LvLosePanel (import alarmZentrale, tBloecke = useMemo(...) avec try/catch, bloecke={tBloecke}) — snippet de ba-14 à l'identique.
  tracker.css PAS rajouté dans design.klassen-existieren (fait par ba-14).
  t51-w2-ecrans : C8 au centime « 46.830,25 € von 138.000,00 € netto », « 52.500,00 € von 148.000,00 € netto »
  (les lignes 138.000,00 / 34.499,16 ne sont pas dans mes bancs : déjà à jour chez ba-14).
- dd39fabdba LIENS-LAUF-4.json régénéré (liens.mjs). ANKER-APP-A-POSER.md régénéré (leser-anker-poser.mjs) : inchangé.

BANC (rm -rf dist ; liste filtrée --propres ; lanceur-sur.sh) : 389 fichiers · 3899 verts · 2 rouges · 4 skipped · tentatives sortantes : 0.
Scanners tous verts : n91, wortlaut-459, datumfeld, audit-schirm-rendu, anker, liens. Tous les bancs T51 verts (W1…W6, F1–F4, F6, AUS).
Les 2 rouges = hérités de prod, exemptés :
- sceaux-morts ② (identique sur 41e9dfc9f7, déjà prouvé)
- gs0-d1 ② — md5 du message d'échec :
    ma tête dd39fabdba : 288ec8f96d3b91a06f79b6f7db8558da
    prod 41e9dfc9f7     : 288ec8f96d3b91a06f79b6f7db8558da   (identiques)
  message : « AssertionError: kraftstoffRepository.einreichen#MISSING REASON: expected [ …(16) ] to include 'kraftstoffRepository.einreichen#MISSI…' »
Lint : 0 sur les fichiers touchés.

Rien d'ouvert de mon côté pour le 2e lot. Annoncé à ba-13 / ba-14 / ba-15.

