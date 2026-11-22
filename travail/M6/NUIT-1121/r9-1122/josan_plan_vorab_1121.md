# R9 · josan:plan_vorab_1121 — « le refus du plan est dit AVANT le Ja » — staging seul, 22.11.2026

**Verdict : OUI** pour le refus avant le Ja (2 refus différents, 0 écriture).
**Le chemin « ordre accepté puis écrit » : IMPOSSIBLE** au staging aujourd'hui (aucune fiche R9 n'est planbar à une date future, voir Limites).

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (`josan.handeln` = `"ein"`).
- Build servi : bc4cd2320d (staging). Compte : r9-el-1122 (Einsatzleitung), 1280 px, écran « Josan-Assistent ».
- Garde réseau : toute cloche (`glocke_*`) et toute écriture qui parle de notif/glocke/push passe seulement si elle ne vise qu'une fiche R9 ; sinon elle est coupée. Résultat : 0 cloche partie dans tout cet essai.

## Ce qui a été joué (fiches et Kästen R9 seulement)
| Ordre | Pourquoi |
|---|---|
| A. « Plane <fiche R9> am 02.12. bei TEST-COCKPIT K29 ein » | pas de Schicht ce jour-là → refus attendu |
| B. « Plane <fiche R9> am 23.11. bei R9-C3 Minijob ein » | ligne libre 100 SI, mais la fiche n'a pas son Pflichtnachweis → refus de la porte |
| C. « Plane <fiche R9> am 30.11. bei TEST-COCKPIT K29 ein » | cellule trouvable (ligne libre 200 HELFER) → le brouillon doit rester comme avant |

## AUS vs AN
| | AUS | AN |
|---|---|---|
| A (pas de Schicht) | « Entwurf — wartet auf dein Ja », bouton **Ja** présent, aucun contrôle du plan. Après le Ja : « Nicht vollständig ausgeführt … An diesem Tag gibt es auf dieser Baustelle keine Schicht ». | « **Entwurf — so nicht möglich** », la ligne « An diesem Tag gibt es auf dieser Baustelle keine Schicht; ein neuer Kasten wird nicht angelegt. » est montrée **avant**, contrôle `plan: verweigert`, **pas de bouton Ja** (seulement « Nein »). |
| B (Pflichtnachweis) | Ja présent ; après le Ja : « nicht durchgeführt — Pflichtnachweis ». | « Entwurf — so nicht möglich », « Pflichtnachweis » montré avant, `plan: verweigert`, **pas de Ja**. |
| C (cellule trouvable) | Ja présent, contrôles : Zwilling seulement. | **Identique** : Ja présent, aucune ligne « plan » ajoutée. |

## Écritures relues en base
- `plan:week:30.11-06.12.26` (K29) : version 10 avant, 10 après tous les essais (AUS et AN).
- `plan:week:23.11-29.11.26` (Minijob) : 349 avant ; la ligne Minijob du lundi est restée libre. La version a bougé à 350 puis 353 pendant l'essai : c'est un **autre agent** (changement de Funktion « 100 SI » → « 150 SA » sur une autre ligne du Kasten Kontingent ; la version a aussi bougé pendant mes essais de messages, qui n'écrivent pas de plan). Aucune requête `plan_woche_schreiben_zeile` n'est partie des essais A et B.
- Sous AN, refus A : 0 requête d'écriture avant le Ja. Refus B : seulement la lecture `planbar_medizinisch` (le contrôle, pas une écriture).
- Aucun DELETE, 0 erreur HTTP ≥ 400, 0 exception.

## Limites
- **Le chemin accepté ne va pas jusqu'à l'écriture** : les 8 fiches R9 sont gesperrt pour « 200 HELFER » (contrôle serveur) et n'ont pas le Pflichtnachweis pour « 100 SI » (contrôle client). Je n'ai pas créé de preuve médicale sur une fiche de test. Pour le refaire : une fiche R9 avec un Pflichtnachweis valide et une ligne libre de sa fonction.
- **Constat à part (pas cette clé, même chose en AUS et en AN)** : sur C, après le Ja, l'assistant affiche « **Ausgeführt … durchgeführt** » et propose « Rückgängig machen », alors que le serveur a refusé (toast « Mitarbeiter nicht planbar (Plansperre …) — nichts wurde gespeichert ») et que la base n'a pas bougé (version 10). L'assistant annonce donc un succès qui n'a pas eu lieu. À signaler.
- Le premier essai A sous AN a échoué à la connexion (lancé en parallèle, mot de passe de test renouvelé deux fois) ; rejoué seul, résultat ci-dessus.
- Fichiers : `vorab/assi.cjs`, `vorab/out-p-*.json`, captures `vorab/shots/p-*.png` (dans ce dossier).
