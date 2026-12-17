# C8 · lot K1 — les orphelins du catalogue en prod (reprise/c8-katalog-waisen-1217, depuis pose-1216-e 0753e5a453)

Migration **20261217201400_jumeau_katalog_waisen** (+ inverse), générée par `node scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs`
(`--check`). Écrite seulement. Retrait décidé par la coordination avec l'accord de la Chefin.

- État prod reconstruit sans lire la prod : relevé figé (ids moteur) ∪ 201000 − les 162 lignes retirées (copie de la sauvegarde
  `scripts/adapt-jumeau-1216/katalog-entfernt-1217.json`) = 1 442 lignes, 534 Abläufe (les chiffres relevés en prod).
- Orphelines = état prod − catalogue du code : 66 lignes. Les 8 Abläufe gardés + les 3 pas en trop de
  tagesbericht_steuerungrepository + **d4_verwaltung_einsatz_freigabe** (2 lignes, retiré du code à la pose : paie).
- ① signale_v2_plan : les 12 renvois, par égalité (typ, ancien pas) → mêmes pas que 201200 / signalPlan.js.
  tagesbericht_erinnerung reste sans pas (question de distribution, lot K2).
- ② retrait : liste explicite des 66 clés, chaque ligne seulement si plus rien ne la cite (plan, netz_motor_stufen,
  netz_schutz_klassen ; art ablauf seulement si l'Ablauf entier part). Une ligne citée reste (notice).
- Faux renvois : `glocke:ln_klaerung` (netz_schutz_klassen, art signal) est un nom de cloche ; `state:statistik_entscheidungen`
  (vernetzung_folgen.signal) un nom de table dans un texte. Non touchés.
- Remplaçants : ln_klaerung → d2_ln_klaerung ; ln_roh → d2_ln_dossier_phase ; notation_kv__3 → d2_notation_vorschlag_entscheiden ;
  projekte_projekterepositoryroh → projekte_ablauf_projekt_aufsetzen ; statistik_befunde → d4_statistik_befund ;
  statistik_entscheidungen → d4_statistik_entscheidung_vorschlag ; tagesbericht_tagesberichtrepository →
  d2_tagesbericht_tagesbericht_schreiben ; verwaltung_kv → d4_verwaltung_personalakte_dokument ; d4_verwaltung_einsatz_freigabe → aucun.
- Banc `src/lib/zwilling/__tests__/jumeau-katalog-waisen-1217-pglite.test.js` (part de l'état prod) : 5/5 UTC et Berlin.
- Liste NACH de vertretung : y ajouter 201400 (non touchée).
