# Ligne 202 — module par module (ch. 6) : la liste module / fait / vérifié, mise à jour (HF4, 13.12.2026, 14:16 UTC · 15:16 Berlin)

Contre-audit Mission Z1, ligne 202 (« 3 comportements codés, 57 geplant »). Demande de C (décision Z1 14:02) : mettre la liste à jour avec ce que F5b a livré aujourd'hui.

**Source et preuve exécutée.** Branche `z1/f5b-module-1213` @ `4b9b86aadb` (14:59 Berlin), lue dans un arbre de travail détaché, calcul par SON registre (pas à la main) :
`satzStand(view, { an: true })` de `src/modules/zwillingRegler/verhalten/register.js` sur chaque vue de `etape5/modulKarte.js` — le même calcul que `scripts/zwilling/module-liste.mjs`.

| | sur ma branche (avant F5b) | à la tête de F5b |
|---|---|---|
| phrases du ch. 6 « fait » (clé `zwilling:modul_verhalten_1213` allumée) | 6 | **57** |
| phrases « geplant » | 57 | **6** |
| comportements inscrits / codés | 4 / 4 | 62 / 59 |

La liste engendrée de F5b (`docs/zwilling/MODULE-ETAPE5-1213.md` sur sa branche) dit la même chose ligne à ligne ; elle n'est pas recopiée ici (fichier engendré : il arrivera avec la fusion de F5b, pas par une copie à la main).

## Ce qui reste vraiment « geplant » (6) — et pourquoi

| vue | module | cause |
|---|---|---|
| plan | Einsatzsteuerung · Wochenplan | « Wirkung vor dem Speichern » : le Wochenplan enregistre cellule par cellule, sans aperçu — le comportement `plan_wirkung_vor_speichern` est inscrit `codiert: false` (Abdeckung et Ersatz nach Wirkung, eux, sont faits) |
| abwesenheiten | Abwesenheit | garde de paie : l'écran Abwesenheiten est intouchable (même phrase faite sur `urlaubverw`) |
| dokumentation | Dokumentation | « Leitfäden » : l'app ne tient pas de Leitfäden — `dokumentation_leitfaeden` `codiert: false` (le rattachement des Nachweise à leur objet est fait) |
| notation | Notation | évaluation de personnes : laissée à dessein (aucun comportement inscrit) |
| speicher | Papierkorb | « rückgängig » : une Freigabe est définitive, aucune porte inverse sûre — `speicher_rueckgaengig` `codiert: false` (les Belege, eux, sont faits) |
| gfcockpit | Cockpit | rendu à HF3 (GfKette) : aucun comportement inscrit chez F5b |

## Statut de la ligne 202

**PARTIEL → presque FAIT, porté par F5b** : 57/63 phrases faites sous `zwilling:modul_verhalten_1213`, 6 restes nommés ci-dessus (3 sans porte dans l'app, 1 garde de paie, 1 choix sur l'évaluation de personnes, 1 rendu à HF3). Rien n'est codé par HF4 pour cette ligne : le code est celui de F5b ; « vérifié » = ses bancs `modul-verhalten-1213` et `modul-band-1213`, exécutés par HF4 sur `4b9b86aadb` : **37/37 UTC, 37/37 Berlin** (14:16 UTC · 15:16 Berlin).
