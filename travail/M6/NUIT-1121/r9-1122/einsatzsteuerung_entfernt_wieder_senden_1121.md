# R9 · einsatzsteuerung:entfernt_wieder_senden_1121 — STAGING seul

**Verdict : OUI** — l'homme retiré puis remis est recompté UNE seule fois, envoyé une fois, et ses cloches « retiré » de cette case tombent.

Version servie : au début de la tâche `index-BLOZHjo2.js` (11:16Z) ; **redéployé par M6 avant cet essai** → tout l'essai a tourné sur `index-Cs82zpVv.js` (vu par le navigateur à chaque passage). Clé présente dans le paquet (morceau geteilt-*.js).
Clé avant : absente (= AUS). Clé après : `an` (laissée).

## Montage (données fictives)
- MA fictif r9 (identifiant ma:g1lkhu2), Kasten test « R9-C3 Schutztest », lundi KW48 (23.11-29.11.26), compte admin r9.
- Il avait été retiré de cette case par le vrai chemin UI le 19.11 (essai R9 cand4) : 3 cloches `schicht_entfernt` encore ouvertes pour CETTE case (block 21, tag 0), + 1 ouverte pour une autre case (block 23).
- Remis aujourd'hui à la main dans la case (champ « gemeldet als », écran admin 1280) : 1 `plan_woche_schreiben_zeile`.

## Résultats
| Étape | Ligne « Plan senden » | Dans la boîte d'envoi |
|---|---|---|
| Avant remise (AUS) | 1/16 non servi (sa sortie de case) | 1 fois |
| Remis, **AUS** | « Alle Eingeplanten haben den Plan erhalten » → **0** (le défaut d'hier, reproduit) | pas de bouton |
| Remis, **AN** | **1/16**, « 1 Änderung noch nicht gesendet » | son nom **1 fois** (malgré 3 cloches ouvertes pour la case) |
| Envoi sous AN | → « Alle Eingeplanten haben den Plan erhalten », 0 | — |

Après l'envoi (base staging) :
- `state:msgs` : **1** Mitteilung neuve, pour lui seul (aucune en double) ; `state:wa` : 1 clé mise à jour.
- Cloches `schicht_entfernt` de la case : **3/3 retirées** (zurueckgezogen_am posé, 1 appel `glocke_zurueckziehen`) ; celle de l'autre case (block 23) **reste ouverte** — correct, il n'y est pas.
- Relu ensuite : compteur 0, pas de bouton d'envoi.
- Console d'erreurs 0, HTTP ≥ 400 : 0, pageerror 0, à chaque passage.

## Limites
- Le retrait n'a pas été refait aujourd'hui : j'ai utilisé les cloches du vrai retrait du 19.11 (même case, postérieures au dernier envoi). La remise et l'envoi, eux, sont d'aujourd'hui.
- Seule la largeur 1280 (écran admin) a été utilisée ; côté MA, la réception n'a été vérifiée qu'en base (1 Mitteilung), pas à l'écran.
- Staging partagé : d'autres agents écrivaient en même temps (d'autres cloches neuves vues pour d'autres destinataires) ; mes comptes sont filtrés sur ma:g1lkhu2.

Scripts et sorties : r9-1122/k1/ (k1.cjs, aus0/aus1/an1/an-senden/an2.json, shots/).
