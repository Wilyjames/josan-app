# PREPA — M1.allumage, couloir C4 (Smart et Josan)
Fenêtre M1.allumage (compte M5). Écrit le 14.11 11:16Z. **Aucun code écrit** : le gel définitif du 39 n'est pas donné.
Zone du couloir : `src/modules/smart/**`, `src/modules/assistent/**`, `src/lib/assistent/**`, `src/lib/audit/kennzahlen.js`.
Essais à sec faits sur le candidat de gel **origin/m4/train39-gel-1114 @e0744362ca** (le plus récent ; les candidats @e80fdb44ef et @0a05ed208b sont dépassés). Méthode : `git merge-tree` sur la base commune, puis comptage des marqueurs de conflit.
Branches à venir : `m5/t40-r2-1114`, `m5/t41-c4-1114`, `m5/t42-<item>-1114`.

## Train 40 — R2 (mon premier item)
| point | relevé |
|---|---|
| item | R2 · Globale Demo : la garde compte le défaut d'équipe du plan (tables) ; le plan de la démo reste au KV sous clé |
| source | `a/g13-demo-1112 @9a69fcc873` (1 commit, G13, décision M2 du 12.11 14:30Z) |
| conflit avec le gel @e0744362ca | **0** (2 fichiers « changed in both », fusionnés sans marqueur) |
| déjà en prod ? | non : `g13DemoImKv`, `g13PlanungKarte` et `planung:globale_demo_kv` sont absents du gel |
| fichiers | `src/data/repositories/planung.js` (1 l. remplacée l.92 + bloc de 20 l. en fin de fichier) ; `src/modules/demo/global.js` (1 l. remplacée l.1006 + bloc de 22 l. en fin de fichier) |
| banc | `src/__tests__/g13-1112/g13-globale-demo-plan.test.js` (90 l., 7/7 au rendu d'origine) |
| fiche | `docs/schalter/planung-globale-demo-kv.md` (17 l.) |
| jeton | **non** (ni App.jsx, ni styles.js, ni roles.js, ni backup.js) |
| migration | non |
| interrupteur | `planung:globale_demo_kv` **AUS** (partie KV). La partie garde d'activation est sans clé : elle refuse d'allumer la démo tant que le plan lit les tables — **c'est un changement de comportement visible sans interrupteur**, à confirmer par M5 au regard de la règle n°5 (tout nouveau comportement derrière un AUS). |
| écran à contrôler | Diagnose › Globale Demo (activation) |
| taille | P |

## Train 41 — couloir C4
| item | source | conflit sur @e0744362ca | fichiers | jeton | interrupteur |
|---|---|---|---|---|---|
| GF-13 — l'exemple du champ de l'Assistent n'est plus « Was fehlt für meine Schicht? » pour un profil sans Schicht | `m1/ba-07-gf-1111 @54d60e0245` | 0 | `assistent/platzhalter.js` (+11), `assistent/components/AssistentFrage.jsx` (3/1) ; **hors couloir** dans la branche : `statistik/components/KostenInventar.jsx` (+10) → je ne prends que la part assistent | non | — |
| SM-04 — les Vorwarnungen aussi dans la bande (Beifahrer), max 3, sans doublon | `m2/josan-ja7-rp-1112 @88f6c955cc` | 0 | `smart/vorwarnen.js` (+215, neuf), `assistent/josanSchalter.js` (+40, neuf), `smart/components/Lage.jsx` (21/1), fiche + banc 202 l. | non | `josan.vorwarnen` AUS |
| SM-11 — T-04 : kiFluss envoie le jour de Berlin, pas le jour UTC | `m2/fix-plan-1111 @93d48d7f6d` | 0 | `assistent/kiFluss.js` (2/1) ; **hors couloir** dans la branche : `ln/rechnungRepository.js`, `ln/rechnungInsPlan.js` → je ne prends que kiFluss | non | — |
| SM-12 — 477-7.3 : la réponse de l'assistant va au compte qui a demandé | `a/u-app3-g-1111 @41c9d8a499` | 0 | `AssistentFrage.jsx`, **`src/legacy/App.jsx` : 8 lignes remplacées, 0 insérée** | **JETON App.jsx** (file du PLAN-4 § 2, n°7) | — |
| SM-15 — bande Josan « chic » dans le bloc consolidé | `josan-band-chic @b28a616c8c` (« NON POSÉ, référence ») | 0 | `src/styles.js` seul | **styles.js : je n'y touche pas**, je dépose mes lignes dans `travail/M4/lignes/T41/SM-15.txt` | — |

**SM-15, deux points pour M5.** 1) La référence fait +63/−24 sur styles.js, c'est-à-dire des insertions, alors que la règle dure est « on remplace, on n'insère jamais » : il faut donc réécrire ces lignes en remplacements, dans le bloc consolidé, et non reprendre la branche. 2) Son seul hunk vise la ligne 17178 de l'ancien styles.js, qui n'est plus l'adresse du bloc consolidé : l'ancien endroit est explicitement écarté par le PLAN-4. Je fournirai donc des lignes neuves au format demandé (fichier · n° · ancienne ligne exacte · nouvelle ligne), établies sur le gel définitif, jamais sur la référence.

## Train 42
- **SM-09** — 3 clés `smart:*` de fiches sans code en prod (AUDIT-TRAIN1-37 §F, noms non listés) : les noms restent **à identifier**. Je les relèverai sur le gel définitif (fiches `docs/schalter/smart-*` sans code en face).
- **SM-14** — « Für dich » affiché deux fois dans Heute sans Schicht (`smart/components/LageMitarbeiter.jsx:165` et `:215`) : jamais corrigé, pas de branche source. Dépend d'une décision technique de la maquette qui fait foi (ORDRES-LOT-16) — **à trancher avant que je code**.

## Recalés (+39+) : déjà réglés
- **SM-03** (`a/kennzahlen-vorlauf-1112 @76bc1ee8f3`) et **SM-13** (`m2/l-audit-mix-39-1113 @5a4ef097dc`) sont **déjà ancêtres du gel @e0744362ca**. Rien à porter ; ils sortent de ma liste.
- Conséquence : la condition de SM-04 (« dépend de SM-03 ») est remplie.

## Points de garde
- **P84** : je ne touche pas la ligne de `src/lib/smart/dimensionen.js` ni celle de `src/lib/smart/quellenWorte.js` que M3.gf38 remplace (accord M5).
- `echtzeitKarte.js` n'entre dans aucun de mes lots. Aucun de mes items ne le touche.
- Refusés, jamais codés : vidéo, Urlaub au prorata, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4. `josan.arbzg_tor` reste AUS.
- Aucun de mes items ne demande de migration : rien à remettre à M1.a3-sql pour l'instant.
