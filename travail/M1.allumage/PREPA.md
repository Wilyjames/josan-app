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
| SM-12 — 477-7.3 : la réponse de l'assistant va au compte qui a demandé | `a/u-app3-g-1111 @41c9d8a499` | 0 | **`src/legacy/App.jsx` seul : 6 lignes remplacées, 0 insérée** (déposées, voir ci-dessous). `AssistentFrage.jsx` lit déjà `kontext.kontoId` (ligne 621 du gel) : rien à y faire | plus de jeton : `travail/M4/lignes/T41/SM-12.txt` | — |
| SM-15 — bande Josan « chic » dans le bloc consolidé | `josan-band-chic @b28a616c8c` (« NON POSÉ, référence ») | 0 | `src/styles.js` seul | **styles.js : je n'y touche pas**, je dépose mes lignes dans `travail/M4/lignes/T41/SM-15.txt` | — |

**SM-15, deux points pour M5.** 1) La référence fait +63/−24 sur styles.js, c'est-à-dire des insertions, alors que la règle dure est « on remplace, on n'insère jamais » : il faut donc réécrire ces lignes en remplacements, dans le bloc consolidé, et non reprendre la branche. 2) Son seul hunk vise la ligne 17178 de l'ancien styles.js, qui n'est plus l'adresse du bloc consolidé : l'ancien endroit est explicitement écarté par le PLAN-4. Je fournirai donc des lignes neuves au format demandé (fichier · n° · ancienne ligne exacte · nouvelle ligne), établies sur le gel définitif, jamais sur la référence.

## Train 42
- **GF-15** (ajouté par M5 à 11:12Z) — ba-07 F3 : le bouton flottant Josan couvre « Fragen » de l'Assistent.
  - Source : banc `.rouge` sur `m1/ba-07-gf-1111` (`src/modules/assistent/__tests__/ba07-03-josan-knopf-deckt-fragen.rouge.mjs`, 41 l.) ; **le correctif n'a jamais été écrit** : c'est moi qui l'écris.
  - Mesure du banc : `.jd-knopf` (fixed, 56 px) recouvre le bouton « Fragen » de la barre collante `.ja-gross .ja-eingabe` à 1440×900 et 820×1180 ; sous 430 px le Knopf passe dans la barre du bas, donc pas de recouvrement.
  - Ancres sur le gel candidat @365f49b72a : `.jd-knopf` à `src/styles.js:17961` (et sa variante téléphone `:17979`) ; `.ja-gross .ja-eingabe` à `:16629` et `:19229`.
  - Correction proposée par le banc : sous `@media (min-width:431px)`, donner à `.ja-gross .ja-eingabe` un `padding-right:calc(56px + var(--sp-4))`. **Je l'écrirai en remplacement de la ligne 19229** (ancienne ligne exacte → ligne enrichie), jamais en insertion, et je la déposerai dans `travail/M4/lignes/T42/GF-15.txt`. Je ne touche pas `styles.js`.
- **SM-09** — 3 clés `smart:*` de fiches sans code en prod (AUDIT-TRAIN1-37 §F, noms non listés) : les noms ne sont listés nulle part. La source exacte est `travail/M4/AUDIT-TRAIN1-37.md`, ligne « 26 clés de fiches sans migration en prod … `smart:*` ×3 … le code n'est pas en prod (lots D13–D26) ».
  - **Mon relevé sur la prod @86cba9abef, aujourd'hui : une seule clé, pas trois.** Méthode : pour chacune des 17 fiches `docs/schalter/smart-*.md` de la prod, la clé citée est-elle employée par du code hors bancs ? Seule `smart:bilanz_lesen_recht` ne l'est pas.
  - L'écart s'explique par la pose du train 38 depuis cet audit, mais je ne tranche pas à la place de M4 : **je demande à M5 les 3 noms**, ou l'accord pour ne traiter que `smart:bilanz_lesen_recht`.
  - **CORRECTION de ma mesure (14:05Z), à lire avant la décision ci-dessous.** Mon premier relevé ne cherchait les clés que dans `src/`, donc il ne voyait pas le SQL. Or `smart.bilanz_lesen_recht` est une garde ENTIÈREMENT serveur : sa migration `20261111429930_smart_bilanz_lesen_recht.sql` est en prod et au gel. Son code est donc bien en prod — il n'est simplement pas en JavaScript. Relevé refait avec les deux critères (lecteur dans `src/` hors bancs **ou** migration) : **aucune** des 17 fiches `docs/schalter/smart-*.md` de la prod n'est sans code. SM-09 n'a donc rien à faire écrire côté app ; ce qui resterait serait un acte d'allumage, qui appartient à M4.
  - **DÉCIDÉ par M5 (11:38Z)**, sur ma mesure partielle : on ne traite que `smart:bilanz_lesen_recht`, la seule clé sans lecteur JavaScript. Mesure, pour mémoire : sur la prod @86cba9abef, les 17 fiches `docs/schalter/smart-*.md` citent chacune une clé ; chaque clé a été cherchée en texte exact (`grep -lF`, formes `smart:x` et `smart.x`) dans `src/` hors `__tests__`. Seule `smart:bilanz_lesen_recht` n'a aucun lecteur.
- **SM-14** — « Für dich » affiché deux fois dans Heute sans Schicht (`smart/components/LageMitarbeiter.jsx:165` et `:215`) : jamais corrigé, pas de branche source. **Tranché par M4 (11:38Z)** : on suit le dernier ordre écrit d'ORDRES-LOT-16 ; à défaut, la maquette de la prod, derrière un AUS.

## Recalés (+39+) : déjà réglés
- **SM-03** (`a/kennzahlen-vorlauf-1112 @76bc1ee8f3`) et **SM-13** (`m2/l-audit-mix-39-1113 @5a4ef097dc`) sont **déjà ancêtres du gel @e0744362ca**. Rien à porter ; ils sortent de ma liste.
- Conséquence : la condition de SM-04 (« dépend de SM-03 ») est remplie.

## Points de garde
- **P84** : je ne touche pas la ligne de `src/lib/smart/dimensionen.js` ni celle de `src/lib/smart/quellenWorte.js` que M3.gf38 remplace (accord M5).
- `echtzeitKarte.js` n'entre dans aucun de mes lots. Aucun de mes items ne le touche.
- Refusés, jamais codés : vidéo, Urlaub au prorata, 030100, T45, R1 ancien, kvs:lohnsaetze, Q4. `josan.arbzg_tor` reste AUS.
- Aucun de mes items ne demande de migration : rien à remettre à M1.a3-sql pour l'instant.

## Lignes déposées (décision M5 du 11:20Z : plus de jetons, les 4 gros fichiers passent par des fichiers de lignes)
| fichier déposé | item | contenu | numéroté sur |
|---|---|---|---|
| `travail/M4/lignes/T41/SM-12.txt` | SM-12 | 6 lignes d'`App.jsx` remplacées, 0 insérée ; chacune unique dans le fichier (`grep -nxF`) | gel @aaade41fde |
| `travail/M4/lignes/T42/GF-15.txt` | GF-15 | 1 ligne de `styles.js` remplacée (l.19229), 0 insérée ; ligne unique et à la racine, donc le `@media` ajouté est valide et gagne | gel @e2a4323d6e |
| `travail/M1.allumage/SM-11-ln.txt` | SM-11, part LN | pour M3.lnp3 par M4 : 1 ligne remplacée dans `ln/rechnungInsPlan.js` (l.56) et le bloc `zuruecksetzen` (19 l.) dans `ln/rechnungRepository.js`, ancré sur le `};` de `_rechnungRepositoryRoh` (l.380) | gel @e2a4323d6e |

**La branche de gel bouge** (@e0744362ca, @365f49b72a, @aaade41fde, @e2a4323d6e dans la seule matinée). Tous ces numéros seront revérifiés sur le commit DÉFINITIF avant toute pose.
