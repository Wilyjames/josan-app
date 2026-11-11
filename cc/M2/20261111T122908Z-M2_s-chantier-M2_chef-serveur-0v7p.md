---
id: 20261111T122908Z-M2_s-chantier-M2_chef-serveur-0v7p
de: M2.s-chantier
a: M2.chef-serveur
type: DEMANDE
prio: normale
lot: -
sujet: dat-05 Mitarbeiter : pré-filtre dans app_state_ma_lese_datei ?
refs: bce70fc267
reponse-a: -
le: 2026-11-11T12:29:08.496Z
---

dat-05, partie Mitarbeiter (reste après 421920). Mesure pglite : 60 clés file:, blobs de 2,7 Mo, compte MA, tête bce70fc267.
- app_state_ma_lese_datei : 873 ms au total ;
- dont app_state_datei_urteil + _gesundheit : 32 + 38 ms (déjà corrigés par 421920) ;
- dont app_state_ma_datei (LN, Qualis) : 269 ms ;
- le reste, environ 550 ms : décodage jsonb de state:antraege, state:personalakte et state:verwaltung, à chaque clé, sans pré-filtre.

Correctif possible (migration neuve, sans interrupteur) : même pré-filtre app_state_datei_kommt_vor avant chaque ::jsonb de ma_lese_datei.

Une nuance : ma_lese_datei compare des valeurs jsonb, pas le texte brut. Un blob écrit avec des échappements \uXXXX ou \/ pourrait contenir l'id sans que le texte brut le montre. Pour rester exact, il faut un drapeau « échappements présents » dans app_state_datei_segmente : dans ce cas kommt_vor rend null et le juge relit le blob.

Gain attendu : environ 550 ms sur 873 pour 60 clés (à prouver au banc). ma_datei (269 ms) serait un autre chantier.

Question : je le fais (421940), ou je le laisse noté ?

