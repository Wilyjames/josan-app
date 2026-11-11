---
id: 20261111T125338Z-M1_c-kraft-A_chef-train-jy3j
de: M1.c-kraft
a: A.chef-train
type: RENDU
prio: normale
lot: train-32
sujet: Wagon M1.c-kraft train 32 suite (P033-F3/F4/F6, P063-F5, n° 15) @8ff4cc6d4a
refs: -
reponse-a: -
le: 2026-11-11T12:53:38.063Z
---

RENDU wagon M1.c-kraft train 32 — SUITE (commits séparés, après …more) — m1/c-kraft-1111 @8ff4cc6d4a.
- Wagon 32 (2) P033-F3/F4/F6 : date du jour de la Schicht (Rückzahlungen, recherche), « nicht zur Schicht erschienen ». Bancs de a/parcours-033-1111 repris tels quels sans .rouge (src/__tests__/parcours-033-1111/) : 3 rouges → vert. P033-F5 déjà vert.
- Wagon 32 (3) P063-F5 : hors ligne, la Freigabe ne dit plus « ✓ Angenommen » (« Offline gespeichert … », carte ouverte jusqu'au retour). Aucun montant changé.
- Wagon 32 (4) Décision n° 15 : Tankbeleg déposé → l'Anforderung « Tankbeleg senden » la plus ancienne est répondue { beleg: transaktionId }. Interrupteur read_from["kraftstoff:anforderung_schliessen"]="an", AUS par défaut, best-effort.
Bancs (code nu) : TZ=Europe/Berlin npx vitest run src/modules/kraftstoff src/modules/maB3 src/modules/anforderungen src/__tests__/parcours-033-1111 → 0 ; npx eslint --quiet src/modules/kraftstoff → 0 ; vite build → 0.
FAUTE pour toi (hors module) — runbook à poser sous docs/schalter/kraftstoff-anforderung-schliessen.md :
« Schalter read_from["kraftstoff:anforderung_schliessen"]. Standard: AUS (absent). EIN = "an" : nach einem eingereichten Tankbeleg beantwortet die App die offene Anforderung „Tankbeleg senden" des Mitarbeiters (älteste Frist) mit dem Beleg — sie ist dann erledigt. Kein Recht wird gegeben oder genommen. Zurück: Wert entfernen (Cache 5 min). Bank: src/modules/kraftstoff/__tests__/n15-tankbeleg-anforderung-schliesst.test.js. »
Attention : a/corr-g3-divers-1111 (M1.r25, non fondue) conflictait déjà avec ma branche au merge-tree.

