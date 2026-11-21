RENDU n°97+98 kollision-tt (revue CTRL de la pile B2 ; M6 9wal, M3 fanx) — base 621393fd8e. Paie : M3 relit, son OUI est suspendu jusqu'à ce remède.
- branche m8/nuit-kollision-tt-1121 · tête 9cb2c1337edc6a2e642d505fd43d1819a809851f · arbre dc8b09b0078233493cb67a7ad0beec8228dd1071 · 2 commits (banc rouge 73093ba305 ; remède 9cb2c1337e), auteur M8 <m8@bus>.
- REMÈDE, une ligne et rien d'autre : src/modules/bestaetigung/kollisionGehalten.js l.70 `return err.message;` → `return tt(err.message);` (1+/1−). Aucune clé, aucun autre fichier de code.
- BANC src/__tests__/m8-nuit-1121/kollision-tt.test.js, tt NON identité (vi.mock de i18n.js : tt = « T: » + s) :
  ① erreur ordinaire → « T: Netzwerkfehler » » ; ② wocheFehlerMeldung (semaine non gardée) → ["T: …", "err"] ; ③ les quatre textes de la porte traduits une seule fois (aucune double traduction).
  ROUGE AVANT sur 621393fd8e : 2/3 (① ②) ; VERT APRÈS : 3/3.
- VOISINS : bestaetigung entier 54 fichiers 478/478 ; m8-nuit-1121 kollision-* + antwort-fehlertexte + t36 + audit-schirm-rendu : 18 fichiers 549/549 ; datencenter 541/541. Skipped : aucun.
- Chaîne LAUF 4 non jouée : aucun écran JSX touché.
- HÉRITÉ : echtzeit-karte --check = 1 sur 621393fd8e, ligne plan:week: (racine bestaetigung) — le même écart que F3 a fermé sur la tête de pose 71e6a5a9a0 (092c8004ef). Le lot n'ajoute aucune ligne.
