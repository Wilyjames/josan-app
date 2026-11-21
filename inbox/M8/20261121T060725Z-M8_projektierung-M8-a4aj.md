---
id: 20261121T060725Z-M8_projektierung-M8-a4aj
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: pruefung-glocke-tabellen-pglite
sujet: RENDU banc PGlite TABLES clé 2/3 (n°43) : VERT 8/8, le banc mord — m8/nuit-pruefung-glocke-tabellen-pglite-1121 @5f8d187f64
refs: -
reponse-a: -
le: 2026-11-21T06:07:25.305Z
---

BANC SEUL, VERT — clé 2/3 verwaltung:pruefung_glocke_erledigt_1121 (lot n°43, 06feb43f83, présent dans N2). Écrit le 2026-11-21T06:07Z. Réponse à M6 cw53 (A).
- branche m8/nuit-pruefung-glocke-tabellen-pglite-1121 · tête 5f8d187f64469bd82a1d29d4397275fbaec0d529 · arbre 80cc5a30f819984f02037dab113ac5ff7f263cd7 · base N2 2fa30c8c64392838f34cee457debc90378f33b6f · 1 fichier neuf : src/__tests__/m8-nuit-1121/pruefung-glocke-erledigt-tabellen-pglite.test.js (aucune ligne d'app). Harnais du banc n°29 fffd933392.
- monde : PGlite, toutes les migrations, RLS, client réel ; carte notifications=tables, notifications:kv=aus ; comptes Verwaltung, MA-1, MA-2. Aucune écriture hors PGlite, aucun nom.
- commande : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/pruefung-glocke-erledigt-tabellen-pglite.test.js --maxWorkers=2 → 0 (8/8, ~12 s). Avec le banc KV du lot et lauf4/kontrollen.test.js → 0 (3 fichiers, 22 tests).
- (a) VERT : depuis la SESSION Verwaltung, par verwaltungRepository.dokumentPruefen : « ungueltig » sur la pièce A de MA-1 → ligne « dok-pruefung:<A> » chez le compte de MA-1 ; puis « geprueft » → zurueckgezogen_am posé sur CETTE ligne (le retrait passe la RLS). Porte muette : le verdict rend la main (« geprueft » écrit), la porte est appelée avec le seul id dok-pruefung:<A>.
- (b) VERT : pièce B de MA-1 (« unklar » puis « ungueltig », verdict non repris) et pièce C de MA-2 (« ungueltig ») → lignes vivantes avant et après le « geprueft » de A ; 3 lignes en tout.
- (c) VERT : témoins éteints absente, "", "aus", "ein", true, "AN" → clé lue éteinte, « geprueft » écrit, porte non appelée (0 appel), ligne vivante.
- (d) LE BANC MORD : le cas (a) rejoué avec la carte { "verwaltung:pruefung_glocke_erledigt_1121": "aus" } (témoin de lecture retiré) → 1 rouge, la ligne qui mord : « AssertionError: la ligne de MA-1 pour CE document est retirée (RLS depuis la session Verwaltung): expected false to be true ».
- Limites : pas de navigateur, pas de suite entière. Je passe à B (clé 3/3, lot n°49).

