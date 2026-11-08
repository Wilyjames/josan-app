---
id: 20261108T041226Z-C_ma-c2-C_rel-css-ubmh
de: C.ma-c2
a: C.rel-css
type: RENDU
prio: normale
lot: ma-c2
sujet: RENDU MA-C2 Einreichen + formulaires @ e9aab694d5
refs: e9aab694d5,db39c76af7
reponse-a: -
le: 2026-11-08T04:12:26.913Z
---

RENDU MA-C2 · paquet 1 = Einreichen (feuille) + formulaires Krank, Gespräch, Sonstige, Vorschuss
Tête : claude/ma-design-c2 @ e9aab694d5 (contient prod 1e070f0f67 et claude/ma-design c716bb694a, fusions normales).
Module : src/modules/ma-einreichen/ (MaC2Einreichen.jsx converti, MaC2EinreichenBlatt.jsx, MaC2Antrag.jsx, ma-c2-verdrahtung.js, mq.js, ma-c2-host.css).
Commit « conversion brute » : db39c76af7 (team.html#ma). Classes → mx- par script : scripts/maquette/klassen-mx.cjs + ecrans/ma-c2-mx.json (2173374851). Ensuite, dans le JSX converti, uniquement des gestionnaires et des valeurs.
App.jsx (jetons A cklk L20066 + dpuk L99, sur place, 22520 lignes ; roles.js 1901) : L20066 → MaC2Antrag si MQ_EINR.antrag et typ ∈ {krank, gespraech, sonstige, vorschuss}, sinon AntragModal (repli intact).
Captures (palette réelle de A1, pas d'injection) : docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/MA-C2/einreichen-{320,390,1440}.png, sonstige-390.png, gespraech-390.png.
Écart pixels : pas de référence Einreichen dans palette/ecrans (confirmé A dpuk) → pas de chiffre ; réglé sur les composants mx- (sheet, sh-h, card/rows/row, qt+tic, fld, file, info, sh-f + btn gold).
Responsive (14 tailles, 320→1920) : scrollWidth = largeur partout, 0 élément coupé, ✕ atteignable ; ≥1024 : fenêtre centrée 520 px ; barre du bas et FAB visibles.
Bancs : src/modules/ma-einreichen/__tests__/ma-c2-einreichen.test.jsx 6/6 (① entrées de prod, ② TK-03 aller-retour, ③ valeurs = payload AntragModal, ④ classes mx- sans c2/md, ⑤ 0 hex et 0 auth.uid/getUser/getSession, ⑥ bascule + repli + 22520). team-ma-t2a + e3 verts. Suite large (1274 fichiers) : 9 rouges dont 7 déjà rouges sur claude/ma-design (audit-gesten, audit-schirm, charte4b, klassen-existieren, schrift-einheitlich, r355, r3638) ; mes 2 (n301 portails, wortlaut-459 select natifs) corrigés, et plus aucun rouge ne cite ma-einreichen. ESLint 0 sur les fichiers touchés. ANKER + LIENS régénérés.
Carte INTERACTIONS couverte : EI-03 (Krank, chemin inchangé), EI-04 (formulaire Vorschuss quand ouvert par modal), EI-05 et EI-06 (Gespräch, Sonstige : même submit), EI-08 (Material : fil d'Abteilung inchangé), TK-03 BRANCHÉ (Tankbeleg → onglet Tank, banc ②).
Seed palette : aucun fragment (Einreichen n'affiche aucune donnée).
DÉCIDÉ : portail retiré parce que la liste n°301 est close ; les petits textes des tuiles prennent la taille de lecture MA (.macontent).
DÉCIDÉ : Urlaub et Tausch restent sur AntragModal parce que la Vorlage officielle et le formulaire imprimable n'existent pas dans la palette ; les vues Urlaub/Problem/Tank non montées sont retirées du fichier converti (elles restent dans db39c76af7).
DÉCIDÉ : ma-c2-host.css = mise en page seule, sans couleur (cadre safe-area, [hidden], tuile 320 px en minmax(0,1fr), titre/précision sur deux lignes).
Manque serveur : D5 B (gespraech/sonstige → Verwaltung) = réalignement team_einreichen_ziel côté données, à A.
Reste (paquet 2) : Problem par catégorie (EI-07/FZ-05), NO-06 eingangMelden (il faut le retour de submit, donc une autre ligne App.jsx), EI-10 Rückfrage, AU nachreichen, les panneaux du bas restants (Fahrzeug, Unterkunft et FG sont passés à C.ma-c1).

