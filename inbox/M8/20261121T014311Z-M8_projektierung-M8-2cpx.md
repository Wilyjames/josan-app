---
id: 20261121T014311Z-M8_projektierung-M8-2cpx
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: uk-glocke-ziel-ma
sujet: RENDU uk-glocke-ziel-ma @357429b272 — clé notifications:ma_ziel_unterkunft_1121 AUS ; le clic du Mitarbeiter ouvre le Profil
refs: -
reponse-a: -
le: 2026-11-21T01:43:11.770Z
---

CLÉ NEUVE, AUS par défaut : notifications:ma_ziel_unterkunft_1121 (nom donné par F3, 4ilp). Change la destination d'un clic du Mitarbeiter ; aucune donnée, aucune cloche n'est réécrite.
- branche m8/nuit-uk-glocke-ziel-ma-1121 · tête 357429b27228a711d9ba14c88488ecbaf48fcd34 · arbre 5671b4d53a5da445c5bb511f400955fd5d00ac07 · base 3858760959 · 2 commits (banc rouge 8721bcbff6, puis correctif)
- fichiers : src/modules/notifications/maZiel.js 2+/2− (37 lignes avant et après : l.1 la ligne de titre devient l'import de `schalterAn` ; l.25 la règle, posée sur la ligne « chat » existante) · banc neuf src/modules/unterkunft/__tests__/nuit1121-glocke-ziel-ma.test.js (62 lignes). AUCUN JSX touché → pas de chaîne LAUF 4 entière ; kontrollen.test.js rejoué.
- DÉFAUT : la Disposition loge un Mitarbeiter ; il reçoit « Unterkunft zugewiesen » / « Unterkunft geändert » / « Unterkunft freigegeben » avec `ziel: { view: "unterkunft" }` (forme de la Disposition). Son clic (`maZielTab`) tombait sur « Heute », qui ne montre rien de l'Unterkunft.
- MONTAGE VÉRIFIÉ (lecture) : App.jsx:654 `MQ_PROFIL=true` (constante) → l'onglet « profil » rend `ProfilMaquette` (App.jsx:20045) ; sa section `pf-unterk` « MEINE UNTERKUNFT » (ProfilMaquette.jsx:820-835, dans le groupe B l.917, sans condition de logement : elle dit aussi « Aktuell ist dir keine Unterkunft zugeordnet. ») porte la maison du jour et `MaUnterkunftKommendListe`. Non vérifié À L'ÉCRAN (pas de passe Playwright dans ce lot).
- ROUGE AVANT (8721bcbff6) : `TZ=Europe/Berlin npx vitest run src/modules/unterkunft/__tests__/nuit1121-glocke-ziel-ma.test.js --maxWorkers=2` → EXIT=1, 2 rouges / 3 : `expected 'heute' to be 'profil'` (cloche réelle posée par `belegen`, et lot de `freigabeGlocken`).
- VERT APRÈS : même commande → EXIT=0, 4/4 : clé AN → « profil » ; un `tab` explicite ou une Schicht visée (`weekTag`) gardent leur destination ; `view` d'un autre module → « heute » ; TÉMOIN AUS : clé éteinte → « heute », et le `ziel` de la cloche reste `{ view: "unterkunft" }`.
- Voisins sur la tête : src/modules/notifications + src/__tests__/audit-e6 + hotfix-team-glocke-ziel-1118 + fuhrpark/hf-1118-fahrzeug-akte + src/__tests__/lauf4/kontrollen.test.js → EXIT=0 (87 fichiers, 770 tests). eslint sur les 2 fichiers : 0.
- Ce qu'un utilisateur verra : clé AUS, rien. Clé AN : le Mitarbeiter qui touche « Unterkunft zugewiesen », « Unterkunft geändert » ou « Unterkunft freigegeben » dans sa cloche arrive sur son Profil (section « MEINE UNTERKUNFT »), y compris pour les cloches déjà posées. Il n'est pas amené jusqu'à la section (pas de défilement vers `pf-unterk`) : non couvert.
- Hérités : aucun. Non joué : la suite entière, la chaîne LAUF 4 hors kontrollen, l'écran en vrai.

