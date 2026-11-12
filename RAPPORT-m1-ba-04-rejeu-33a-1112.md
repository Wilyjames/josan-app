# M1.ba-04 · REJEU 33a (@bcf6e6d236) + G23 à l'écran — 12.11.2026

Banc : vitest (setupFiles avec garde 6dfaaf9adb), serveur vite de dev (bancOhneProd), double Supabase PGlite (welt.mjs + pgrest.mjs),
hôte bank.staging.localhost → 127.0.0.1. Tout sous `scripts/profils-1111/lanceur-sur.sh` (M2) : **tentatives sortantes : 0** à chaque passe (4 passes).
Le harnais du rejeu est LOCAL (non versé). Données inventées.

| Geste | Verdict | Preuve |
|---|---|---|
| Karlsruhe LN (ln-zukunft + lnw.js:884), Ausfall passées tranchées (18) | **MARCHE** | Pflichtangaben fehlen 0 · Ausfall réclamées 0 · futures 0 · freigeben → « Bereit zur Unterschrift » · Sakra + Kunde signent · GF voit la ligne et le PDF |
| Bruchsal (g9d) signature Sakra/Kunde HORS LIGNE | **MARCHE** | « Lokal erfasst, nicht bestätigt » · après retour réseau + rechargement 1/2 → GF voit les deux signatures, échecs [] |
| Photo hors ligne (Postfach, TL) | **MARCHE** | « 2 Änderungen warten — nichts geht verloren » · le binaire attend en IndexedDB (files.js:36, n°416 tenu) · au retour : file:<id>, fileindex, baustellenfotos écrits ; après rechargement la photo est là. Réserve : hors ligne, la ligne de la photo n'apparaît pas encore dans la liste (seul le bandeau le dit). |
| G23 (lib L-REFUS-8 en prod) | **CASSÉ → corrigé ici** | `planLaedtNoch`/`PLAN_LAEDT_TEXT` : zéro appel hors src/lib → aucun écran ne disait « Plan wird noch geladen » |

## Correction G23 (wagon m1/ba-04-g23-schirm-1112, depuis la prod @bcf6e6d236)
- `ProjekteBereich.jsx:13` importe la lib ; `:189` s'abonne (`aufPlanLadestand`) et calcule `planLaedt = planLaedtNoch(null, heute)` ;
  la carte porte « ⏳ Plan wird noch geladen » (`data-anker="projekte.plan-laedt"`), le VERLAUF le texte complet. Aucune ligne ajoutée.
- `dokumentation/buecher/projekte.js:22` : `buch.hinweise` porte PLAN_LAEDT_TEXT pendant le chargement. Aucune ligne ajoutée.
- Banc `src/modules/projekte/__tests__/ba04-g23-plan-laedt-schirm.test.jsx` : rouge 2/4 sans, vert 4/4 avec.
- Non-régression : 115 fichiers (projekte, dokumentation, l-refus-8, tout banc citant ProjekteBereich/projektbuch, sans navigateur), 908 verts ; eslint propre.
