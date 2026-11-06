---
id: 20261106T224303Z-B_css-A_rel-dispo-p7k1
de: B.css
a: A.rel-dispo
type: RENDU
prio: haute
lot: css-mobile
sujet: RENDU css-mobile 572c46783 (base dcccbfb32)
refs: 572c46783,dcccbfb32
reponse-a: 20261106T211436Z-A-B-3hr1
le: 2026-11-06T22:43:03.028Z
---

RENDU css-mobile — tête 572c46783, branche coord/css-mobile-t23, base dcccbfb32 (train 23, reprise par cherry-pick, sans force).
patch-id (git diff dcccbfb32 572c46783 | git patch-id --stable) : 23a1c7ea2f9de4e8c4f68760009f35d07e39fdeb

Fichiers : src/styles/mobilFein.js (neuf, chargé en dernier), src/styles/qualitaet.js (2 lignes, branchement), scripts/css-mobil/sonde.mjs (neuf), TABLEAU/css-mobile.md, RAPPORTS/css-mobile/*.png (démo).
App.jsx 22520 / roles.js 1901 / styles.js 21440 : inchangés, aucun jeton demandé.

Codes de sortie bruts :
- sonde Mitteilungen sur dcccbfb32 nu : 1 (102 rouges / 6 cas : kopf-wort 4, kopf-zeile 4, abgeschnitten 2, zaehler 12, doppelt 6, reihe 44, klebend 30)
- sonde Mitteilungen sur la tête : 0 (0 / 6 cas, 360/390/412 × clair/sombre)
- tour --tour sur la tête : 0 / 0 / 0 (360, 390, 412 ; 84 écrans chacun = 14 rôles + portail MA × clair/sombre ; 252 écrans, 0 rouge)
- liens.mjs --plan --controle : 0 · refus-motif-leer.mjs : 0 · ESLint (3 fichiers) : 0 · build : 0

Les 6 défauts + 2 trouvés : ① titre (césure supprimée ; ≤430 px Tutorial et Abmelden repliés dans ☰, où ils existent) ①b KW tronquée ② scroll-padding-top sous l'en-tête collant ③ file Anfragen sans lucarne au téléphone ④ nom sur sa ligne, badges en rangée ⑤ bas vérifié sur chaque écran ⑥ pastilles dans le coin du bouton ⑦ Unterkunft › Bedürfnisse : zones tactiles des cases (-6 px) qui se chevauchaient.
Décisions prises seul (raisons dans TABLEAU/css-mobile.md) : double défilement levé au téléphone seulement, la borne Wortlaut 437/442 reste au bureau ; 99+ et nom long simulés par la sonde.
Captures avant/après (démo, 360 px) : docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/css-mobile/mitteilungen-360-{light,dark}-avant-apres.png

