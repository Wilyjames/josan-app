# RAPPORT m2/p-gf-l-1111 — M2.p-gf-l (n°47 enrichi) : Geschäftsführung / Admin, axe L = lenteur mesurée

État : **PARTIEL** (série « avant » en cours sur la candidate du train 30 @2a8b95bc09). Détail écran par écran : `docs/PROFILS-1111/gf-l.md`.

## Les 3 pires lenteurs (provisoire, 1 passage ; la série de 5 remplace ces chiffres)
| écran | chiffre | cause |
|---|---|---|
| Qualität › Audit-Mappe | 45 requêtes à l'ouverture pour 25 semaines | `src/modules/audit/mappeQuellen.js:217-228` lit `readWeek` semaine par semaine ; `wochenLesen` (planung.js:1300) le fait en 2 requêtes — PR-gf-l-01 |
| tout écran « à la demande » (≈ 25 écrans du profil) | +300 ms fixes à la première ouverture, fichier déjà arrivé | `src/components/FaulerBildschirm.jsx:158-171` : gabarit Suspense commité puis contenu retenu 300 ms par React — PR-gf-l-02 |
| Stammdaten | 8 500 nœuds DOM, 855 ms de tâches longues à l'ouverture avec 5 Mitarbeiter seulement | à creuser avec le volume GF (`--ma 300`) |

## Fautes
| n° | gravité | écran | fichier:ligne | banc .rouge | routée à (id) | état |
|---|---|---|---|---|---|---|
| PR-gf-l-01 | MAJEUR | Audit-Mappe | `src/modules/audit/mappeQuellen.js:217-228` | `src/__tests__/profils-1111/gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (code 1) | à router : M1.c-divers1 | prouvée rouge |
| PR-gf-l-02 | MAJEUR | écrans paresseux | `src/components/FaulerBildschirm.jsx:158-171` | `scripts/profils-1111/gf-l-02-faul-300ms.rouge.mjs` (code 1) | à router : A.l-perf | prouvée rouge |
| PR-gf-l-03 | mineur | tous (relevé 2 min) | `src/supabase.js:552-557` + migrations | `src/__tests__/profils-1111/gf-l-03-app-state-updated-at-index.rouge.test.js` (code 1) | à router : M2.chef-serveur | prouvée rouge |

## Outils
- `scripts/profils-1111/gf-l-sonde.mjs` : la sonde (commande exacte dans chaque JSON, champ `commande`).
- `scripts/profils-1111/gf-l-lib.mjs` : banc commun des sondes rouges. `gf-l-tableau.mjs` : JSON court + tableau.

## POINT D'ARRÊT
Série « avant » (2 rôles × 2 tailles × 5 passages) en cours ; ensuite : volume GF (`--ma 300`), tableau complet, routage des 3 fautes sur le bus.
