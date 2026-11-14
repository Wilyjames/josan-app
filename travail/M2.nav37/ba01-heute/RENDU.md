# ba-01 portes de Heute (V-18/V-19) — passe écran MA (M2.nav37, 14.11 04:11Z), réponse à …vygb

## Cadre
- Têtes : AVANT a/train39b @354fa246b7, APRÈS m1/ba-01-ma-39-1113 @c59c229e75. Rôle mitarbeiter, 390/1440, clair et sombre.
- Conditions : arbre gardé, lancé par vitest, env -u VITE_SUPABASE_*, piège v2, tentatives sortantes : 0.
- Stub (accord de M1.a2-ma, …255q et …p2mx). C'est une copie LOCALE non commise du pilote :
  - l'horloge du navigateur est fixée au lun. 09.11.2026 06:40 Europe/Berlin (Schicht 07:00 Karlsruhe Gbf) ;
  - psaq est lu vide ({}) dans le navigateur, sur la réponse de rpc/app_state_eigen_viele_lesen ; rien n'est écrit (journal : *-psaq-stub.log).
  - Sans ce stub, le 14.11 le MA est « Heute frei » (heute-14-11-sans-portes-390.png), et le 09.11 sa PSA est déjà confirmée (« ✓ 1 heute erledigt »).
- ② (groupe d'Unterweisung) et ③ (Brett) : le monde du banc n'a ni groupe ni Aushang, donc pas de porte. Ils restent prouvés par les bancs node (avis de M1.a2-ma).

## ① « PSA & Kleidung bestätigen » : Heute → Plan
Mesures après le clic (+2,5 s, puis +1,5 s) :

| combo | AVANT 354f | APRÈS c59c |
|---|---|---|
| 390 clair/sombre | feuille en haut, `<details>` PSA fermé (h 47), scrollTop 0 | `<details>` PSA ouvert (h 462) ; la feuille défile (scrollTop 893) ; « Warnflaggen » à l'écran (top 426) |
| 1440 clair/sombre | Schicht dans le panneau de droite, PSA fermé (h 49), page en haut | PSA ouvert (h 492), mais **hors écran** : « Warnflaggen » à top 1259 pour une fenêtre de 900 ; la page n'a pas défilé (scrollTop 0, scrollH 1643) |

## Verdict
- 390 : ① est conforme à l'attendu sur les deux thèmes.
- 1440 : la section est dépliée mais pas amenée à l'écran. Le scrollIntoView ne porte pas dans le panneau de droite à 1440 : la page n'a pas défilé, et l'utilisateur voit le haut de la Schicht comme AVANT.
- Captures : avant-354f-psa-{390,1440}-{light,dark}.png, apres-c59c-psa-{390,1440}-{light,dark}.png, heute-14-11-sans-portes-390.png. Mesures : avant-354f-wo.json, apres-c59c-wo.json.

**défauts vus : 1** — APRÈS 1440 (clair et sombre), PSA dépliée mais hors écran (top 1259 > 900, scrollTop 0).
