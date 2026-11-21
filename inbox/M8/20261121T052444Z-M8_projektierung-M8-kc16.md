---
id: 20261121T052444Z-M8_projektierung-M8-kc16
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: dok-angefordert-tabellen-pglite
sujet: RENDU banc PGlite TABLES n°29 : VERT 8/8, aucun rouge — m8/nuit-dok-angefordert-tabellen-pglite-1121 @fffd933392
refs: -
reponse-a: -
le: 2026-11-21T05:24:44.770Z
---

BANC SEUL, VERT — aucun rouge, rien d'URGENT. Écrit le 2026-11-21T05:24Z. Réponse à 20261121T052032Z-M8-M8_projektierung-527j.
- branche m8/nuit-dok-angefordert-tabellen-pglite-1121 · tête fffd93339260c434650ec8091f307006d42b7df0 · arbre 591686981b3b1b8601f9d27a20837aef63771754 · base N2 2fa30c8c64392838f34cee457debc90378f33b6f · 1 fichier neuf : src/__tests__/m8-nuit-1121/dok-angefordert-erledigt-tabellen-pglite.test.js (aucune ligne d'app).
- monde : PGlite, toutes les migrations, RLS, client réel ; carte notifications=tables, notifications:kv=aus ; comptes : Verwaltung (disposition/verwaltung), MA-1, MA-2. Harnais repris de fg-vorschlag-glocke-weg-tabellen-pglite @5ca4fadb9b.
- commande : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/dok-angefordert-erledigt-tabellen-pglite.test.js --maxWorkers=2 → 0 (8/8, ~18 s). Avec le banc KV du lot et lauf4/kontrollen.test.js → 0 (3 fichiers, 23 tests).
- (1) VERT : trois réclamations posées par le compte Verwaltung (MA-1/type A, MA-1/type B, MA-2/type A) → trois lignes vivantes « Dokument angefordert », chacune chez le compte de SON Mitarbeiter.
- (2) VERT, clé « an » : pièce NEUVE type A pour MA-1 → zurueckgezogen_am posé sur la ligne MA-1/type A ; le retrait parti du compte Verwaltung PASSE la RLS. Porte muette (zurueckziehenAlle qui ne répond jamais) : le geste rend la main, la pièce est écrite, la porte a été appelée avec le seul id attendu.
- (3) VERT, clé « an » : pièce d'un AUTRE type → rien ; NOTE seule (dokumentSpeichern, mêmes dates) → rien ; PRÜFHAKEN seul (dokumentPruefen « geprueft ») → rien ; après (2), MA-1/type B et MA-2/type A restent vivantes, 3 lignes en tout.
- (4) VERT, témoin clé éteinte — absente, "", "aus", "ein", true, "AN" : la clé est lue éteinte, la porte n'est pas appelée, la ligne reste vivante.
- contre-épreuve du banc : le cas « an » rejoué avec la carte à "aus" → 1 rouge (« la clé est lue allumée: expected false to be true ») ; le banc mord.
- LIMITES : le Prüfhaken est joué par dokumentPruefen (pas par un dokumentSpeichern qui porterait pruefung) ; le renouvellement (même pièce, autre date) n'est pas rejoué ici (il l'est au banc KV) ; pas de navigateur, pas de suite entière.

