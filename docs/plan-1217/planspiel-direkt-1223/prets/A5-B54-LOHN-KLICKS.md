# B5.4 — Lohn : les vrais clics (A5-MITTEILUNGEN, 24.12.2026)

App montée, vrai menu, vraie base d'essai, personnes et montants inventés. Aucun push, aucun mail, aucune mise en ligne.
Chaque geste a été joué deux fois : les sept clés `lohn:…_1223` éteintes (« avant »), puis allumées (« après »), au banc seulement.

| Geste | Avant (clés éteintes) | Après (clés allumées) | Verdict |
|---|---|---|---|
| Vorschuss : demandé au téléphone, accordé par la Geschäftsführung, retiré par le Lohn. Décembre déjà validé, janvier ne porte que 144 € | 450 € retirés de janvier (paie négative) | 144 € retirés en janvier, 306 € repris en février, dit à l'écran | juste |
| Sammel-PDF | 25 pages | 25 pages, le total de chaque page est celui de l'écran | juste |
| Une personne part, deux jours de Krank dans son dernier mois | les deux jours ne sont plus payés (1.792 €) | ils restent payés (2.048 €) ; pas le Feiertag d'après la sortie | juste |
| DATEV, Krank à cheval sur les quatre premières semaines | 24 h pour 128 € | 8 h pour 128 € ; la somme du fichier est celle de l'écran | juste |
| Excel, CSV, Gesamt | — | mêmes lignes et même somme que l'écran | juste |

Refus vérifiés : DATEV ne sort pas tant qu'un numéro de personnel manque, et mène à l'écran où le saisir ; une personne sans pièce valable reste fermée.

## Deux défauts trouvés et réparés (sans clé), branche c4/lohn-rouges-1223
1. **« Lohn freigeben » partait trop tôt.** Pendant que les absences se lisaient encore, le bouton était actif et proposait 128 € au lieu de 640 €. Le montant libéré ne correspondait alors plus, et la personne recevait quand même sa cloche. Maintenant le geste attend et le dit. Même porte pour « Alle prüfbaren freigeben », PDF, Excel, CSV, DATEV et Gesamt.
2. **Le PDF du mois coupait les mots** (« Einsätz-e », « Aufstockun-g », des noms). Il sort maintenant en largeur.

## À savoir
- Une personne partie qui n'a jamais eu un seul Einsatz n'a plus de ligne, clés éteintes ou allumées : c'est écrit ainsi dans la fiche de la clé.
- La clé `lohn:nach_austritt_unbezahlt_1223` ne se joue pas au clic pour le chantier : l'écran n'a pas de champ « Austritt » pour lui, seulement « Entfernen ».
- La bibliothèque Excel du banc n'est pas celle de la production : le contenu est vérifié, pas l'aspect chez le Steuerberater.
- Quand une lecture tombe en panne, l'écran fermait l'export mais laissait la Freigabe ouverte. Décidé par COORD4 le 24.12 et fait (9844c5790fa) : la Freigabe se ferme aussi, un bandeau nomme la source, garde les montants connus avec leur heure et propose « Noch einmal laden » (`freigabe-zu-bei-panne.jpg`).

Captures : `docs/plan-1217/compte4/captures/a5-b54-lohn-1224/`.
