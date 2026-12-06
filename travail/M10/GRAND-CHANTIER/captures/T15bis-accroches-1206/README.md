# Porte visuelle D9 — accroches S104–S108 (lot T15-bis, M40-P8, 06.12)

- **AVANT** = base `4673161e5a` (prod S80).
- **APRÈS** = `p8/s80-text-1206` @ec0ec82ce7.
- Les deux avec la clé `netz:signale_server_plan_1204` **AN**.
- Scène : `src/modules/tagesbericht/__tests__/browser/t15bis-accroches.html`. Elle monte les vrais écrans `NetzVorschlaege` (Leitung) et `NetzVerbindungen` (ouvert, groupe « Ein Fakt startet einen Ablauf » déplié), sous la vraie feuille. La même scène tourne sur les deux bases.
- Chromium, vite dev, réseau bloqué hors 127.0.0.1, deviceScaleFactor 2, 390 et 1280, clair et sombre.
- **Données inventées** : ids d'app `ne-…`, `sid-…`, `ma-…`, `fg-…` ; aucun nom, aucune donnée de paie.
- Script : `t15bis-captures.mjs`. Relevés : `releve-avant.json`, `releve-apres.json`.

## Fichiers (4 contextes × 2 écrans × AVANT/APRÈS = 16 PNG)
- `t15bis-<avant|apres>-<390|1280>-<hell|dunkel>-vorschlaege.png` : la carte « Vorschläge des Netzes » avec 5 propositions S104–S108.
- `t15bis-<avant|apres>-<390|1280>-<hell|dunkel>-verbindungen-fin.png` : la fin du groupe S de « Verbindungen (Stufe) ».

## Relevé (les 8 captures)
| | débordement page | éléments hors écran | débordement interne | pageerror / console | réseau extérieur | S104–S108 dans Verbindungen | « Bedingung » des propositions | texte S108 |
|---|---|---|---|---|---|---|---|---|
| AVANT ×4 | 0 | 0 | 0 | 0 / 0 | 0 | 0 (absents) | absente | — |
| APRÈS ×4 | 0 | 0 | 0 | 0 / 0 | 0 | 5, « neu », « Offen » | présente, « (vom Server gelesen) » | « … steht im Fakt, nicht im Objekt » ; l'ancien « stehen im Objekt » nulle part |

## Défaut → capture (chaque image regardée)
| # | défaut | capture | causé par le lot ? |
|---|---|---|---|
| 1 | Le titre du lien montre l'identifiant brut du fait (« Ereignis · plan:schicht problem → … »). C'est le rendu générique de `drahtQuelleText`, le même que pour les liens d'hier (« Meldung · unterkunft problem → startet unterkunft problem »). | `*-apres-*-verbindungen-fin.png` | non : mécanisme existant, appliqué tel quel |
| 2 | « Fahrt nach planaenderung » (sans umlaut, ni majuscule) : traduction mécanique de l'id du fait `plan:fahrt_nach_planaenderung`. | `*-vorschlaege.png` (AVANT et APRÈS), `*-apres-*-verbindungen-fin.png` | non : déjà visible sur AVANT |
| 3 | « Anlass: Baustelle » pour les 5 propositions, y compris Fahrzeug, Unterkunft, Material : libellé générique du préfixe `plan:`. | `*-vorschlaege.png` (AVANT et APRÈS) | non : déjà visible sur AVANT |
| — | aucun débordement, aucun texte coupé, boutons dans leur carte, sombre lisible | les 16 | — |

Les défauts 1 à 3 ne sont pas corrigés ici. Ce sont des textes partagés, et M3 décidera s'ils font un lot à part.
