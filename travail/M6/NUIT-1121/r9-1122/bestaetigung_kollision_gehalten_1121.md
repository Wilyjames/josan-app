# R9 · bestaetigung:kollision_gehalten_1121 — staging seul, 22.11.2026

**Verdict : OUI, avec une réserve d'affichage** (aucune perte, aucun double ; voir « Réserve »).

- Valeur avant : absente (AUS). Valeur après : `"an"` (laissée allumée).
- Version servie : début `index-BLOZHjo2.js` (11:17Z) ; fin `index-Cs82zpVv.js` (11:52Z). Redéploiement à un moment inconnu pendant l'essai.
- Compte : MA de test (390 px). `bestaetigung:plan_tor_1121` était déjà à « an » pendant les deux essais.
- Méthode : `context.setOffline(true)`, deux réponses sans recharger, puis `setOffline(false)` et attente de 15 s, puis relecture de la base.

## Essai
| | AUS (11:32Z) | AN (11:47Z) |
|---|---|---|
| Gestes hors ligne | « Bestätigen » vendredi puis samedi (2 Schichten) | « Noch unsicher » puis « Bestätigen » sur la même Schicht (mercredi) : il ne restait qu'une Schicht ouverte, voir limites |
| Toast | « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. » ×2 | même phrase ×2 |
| Carte après le 2e geste (hors ligne) | **2e Schicht revenue à « offen »** (défaut connu) ; la 1re reste « bestätigt » | **reste « bestätigt »** |
| Base pendant la coupure | inchangée (rien d'écrit) | inchangée |
| Après le retour du réseau : lignes conf2 du compte de test | 5 → 7 (+2, les deux réponses, bonnes clés) | 8 → 9 (+1, valeur finale « bestaetigt ») |
| Doublons | 0 (clés distinctes = lignes) | 0 |
| Lignes de table | 4 → 6 | 7 → 7 (ligne existante mise à jour, statut bestaetigt) |
| HTTP ≥ 400 / exceptions | 0 / 0 | 0 / 0 |
| Erreurs console | 6 (réseau coupé, attendues) | 6 (idem) |

Rien de perdu, pas de double, dans les deux positions. AN corrige l'affichage pendant la coupure.

## Réserve
- AN : dans l'onglet resté ouvert, 15 s après le retour du réseau, la carte affichait « offen ». Une connexion neuve juste après montre « bestätigt » et la base est juste. Le retour à « bestätigt » dans l'onglet ouvert n'a pas été attendu plus longtemps. Sous AUS, au même moment, les cartes étaient « bestätigt ». À regarder : c'est peut-être la relecture qui suit le retour du réseau.

## Limites
- L'essai AN s'est fait sur une seule Schicht (deux réponses de statut différent), pas sur deux Schichten comme l'essai AUS. Après l'essai AUS, il ne restait qu'une Schicht ouverte, et le retrait qui aurait rouvert la semaine n'était pas atteignable (voir le rapport de zuruecknehmen_refus_bleibt). La Schicht utilisée est un ancien Kasten de test « VT-R9 Testbaustelle » (confirmé le 19.11, puis modifié).
- « Ganze Woche bestätigen » n'a pas été joué.
- Fichiers : out-k3-AUS.json, out-k3-AN.json, out-k3-AN-relu.json.
