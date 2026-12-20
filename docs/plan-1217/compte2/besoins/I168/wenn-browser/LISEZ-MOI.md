# I168 · wenn-browser-1219 (planspiel1215, zone interdite, auteur REPRISE c9992ec3b3) — NON PROUVÉ

Sous wache, UTC et Berlin : `exit 124` (timeout de 600 s), `[wache] 301 lectures, 0 paie`. Le banc ouvre un serveur **vite dev**
(`createServer`) et charge `planspiel.html` dans Chromium. La page importe l'app, donc la paie. vite lit ces fichiers par `fs.readFile`,
et le surveillant refuse : `lohn.js` (9), `woche.js` (24), `lohnEntscheide1111.js` (7), `lohnGruppeQuelle.js` (7),
`lohnKontoProfile.js` (7), `nachweis.js` (2), `lohnEinstellungenWirkung.js` (1). La page n'atteint jamais
`[data-anker="mein-zwilling"]`. Je n'ai pas relevé le rouge « (1) » d'I146e : lancer le banc sans le surveillant ferait lire la paie par vite, et c'est interdit.
Je ne l'ai pas contourné.

## BESOIN C1 (zone PLANSPIEL)
Le banc doit couper la paie **dans vite**, avant toute lecture. Un `vi.mock` ne suffit pas, car la page est servie au navigateur.
Il faut un plugin `resolveId`/`load` qui remplace chaque fichier de PAIE_REGEL par une souche.
Modèle : `paieHorsScene()` dans `src/__tests__/c2-langsam-1219/_langsam.js` (I168, pour rolldown). Les noms d'export se relèvent chez
les importeurs par `git grep` avec les pathspecs PAIE_AUSSCHLUSS.
Attention : l'app entière consomme beaucoup de `woche.js` (emptyBlock, weekEinsaetze, packWeek…). Une souche minimale peut casser la
page. Il faudra peut-être monter une scène plus étroite (le panneau « Wenn? » seul), comme le fait langsam-daumen.
