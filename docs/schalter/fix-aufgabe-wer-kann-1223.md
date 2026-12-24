# `fix:aufgabe_wer_kann_1223`

Livrée éteinte. C2-ROLLEN16, 23.12.2026.

**Défaut.** « Rechnung fehlt » va à tout profil qui voit le Wochenplan. Fuhrpark, Kraftstoff, Unterkunft et Fahrgemeinschaft l'ont en tête de « Deine Aufgaben », sans pouvoir y répondre.

**Allumée.** La règle ne va qu'aux profils qui portent `schreiben.ln` (RE-Haken, Rechnungs-Nr.) ou `schreiben.erloes_zuordnung`. Avec les droits de la production : Administrator, Geschäftsführung, Einsatzleitung, LN-Management, Statistiker. Les droits viennent de « Rollen & Rechte » ; si la table n'est pas lue, cette même liste vaut.

**Éteinte (retour).** La file d'hier.

**Autres règles.** Ajouter `werKann` à la règle dans `src/lib/entscheidungen.js`.
**24.12 (A4) : les cas déjà ouverts aussi.** Le serveur additionne les porteurs d'un cas et n'en retire jamais : « Rechnung fehlt », ouvert avant l'allumage, restait chez les 15 profils. La liste lue suit maintenant le droit (`src/modules/zwillingZustand/werKann1224.js`). Vu dans l'app : Fuhrpark 81 → 8 cas, LN-Management inchangé (87).
