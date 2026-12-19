# I149 — paie-porte (I107 842f15494e) portée sur la tête `reprise/pose-1218-n-essai` 492ef8c0d9 (19.12.2026)

| écran (I107) | sur la tête | état sur la tête | porté ici |
|---|---|---|---|
| `ansicht/fristen/V2Fristen.jsx` | présent | sans paie (A61 a coupé QuellenBand) | rien |
| `ansicht/inverse/InverseEcht.jsx` | présent | sans paie | rien |
| `ansicht/pilotbranche/PilotBranche.jsx` | présent | sans paie | rien |
| `ansicht/fristen/fristenHost.jsx` | présent | **déjà** `appFaul` par `kern/appFaul.js` (A61, I143) | rien (même ligne que 842f15494e) |
| `ansicht/zwilling/ReelModi.jsx` | présent | **déjà** `appSupabase()` par `kern/appTor.js` (C2-INT, I136) | rien |

Les 5 écrans sont sur la tête : rien n'attend les lots c2-int.

Porté : la garde d'I107 sur le banc `zwilling-403-c2-1219` (un seul chargement du client par fichier, `import()` OU porte,
jamais les deux ni deux fois). La version de la tête (`Math.max`) ne voyait pas un second chargement placé avant la garde.
Mutation : `if (0) await import("…/supabase.js");` ajouté devant `appSupabase()` dans ReelModi → banc ROUGE (7/8), retirée → 8/8.

Le rapport d'origine `I107-ECRANS-PAIE.md` est repris tel quel (842f15494e). Aucun fichier de paie ouvert. Aucune garde de paie
affaiblie, aucune exclusion.
