# REMISE V2 (fenêtre C1-V2, 19.12.2026 12:20Z) — pour la fenêtre suivante

## Livré (poussé)
- reprise/v2-r2-fix-1219 @ b1eebe51f3 : V2 R2 + revue SELBST — EN PROD (COORD2 10:31Z).
- reprise/v2-r2-css-verdict-1219 @ 6a6fd767b4 : banc Chromium sans paie + verdict clé par clé (VERDICT-CSS-R2-1219.md).
- reprise/v2-r2-cibles-1219 @ 9e1b71ae4f : fix:v2_r2_cibles_1219 (AUS, fiche), base prod 96a863913d.
- reprise/v2-r2-datum-1219 @ (tête de cette branche) : fix:v2_r2_datum_1219 (AUS, fiche) sur cibles ; lage-null ré-épinglé.
  Chromium complet, carte prod + R2 + les deux correctifs : 720 scènes × UTC/Berlin, 0 relevé (id, code, montant, motif, 0 inventé,
  format, MA, chevauchement, coupe, débordement, cibles), wache 0. Contre-épreuves : cibles AUS → 5 relevés ; datum AUS → 248 dates ISO.

## Outils (scratchpad de la fenêtre, NON committés — à refaire si besoin)
- Banc vitest avec attrapes de paie par nom : worktree + src/__tests__/setup-paie-mocks-v2.mjs (3 mocks de la consigne + LohnAusgleichHinweis
  + woche.js + 9 modules lohn, noms tirés des importeurs). La table complète des noms est committée : src/modules/v2/recette/cssverdict/paieNamen.json.
- Chromium : src/modules/v2/recette/cssverdict/buendelnOhnePaie.mjs (committé) remplace la paie par nom dans l'assemblage.

## Ouvert
1. Visuel `scripts/visuel-v2-1219/visuel.mjs --paket` : NON lancé — incompatible avec la règle paie tel quel (welt.mjs lit TOUTES les
   migrations, dont celles de paie ; le script relit dist/ et ses morceaux *Lohn*). Le banc verdict ci-dessus couvre la carte prod (R0+R1,
   namen_verdict AN) + R2 sur les écrans V2 (profils chefin, einsatzleiter, teamleiter, verwaltung, fuhrpark, MA ; master non rendu).
2. Clés NON MESURÉES visuellement (pas de surface dans ces écrans) : assistent, signale, signal_zustaende, bedingungen_libell,
   zwilling_echt, audit_terrain, terrain_l1, bestaetigt_ungelesen, leitung_kennung (tri envoyé à COORD2 12:10Z).
3. Bancs préexistants refusés par la wache (lisent eux-mêmes la paie) : chiffres-einsatz/einsatz-ruhig/gewohnheit-ruhig/hotfix-wochenplan-1215,
   sicht-1218, namen-releve-1219, ergebnis-1218, warum-kachel-1218, reinheit ×4, zulaessigkeit → C.
4. gesamt-1218 : sous attrape woche.js neutre, 1 rouge non concluant (V1 Machbarkeit passe par woche.js).
