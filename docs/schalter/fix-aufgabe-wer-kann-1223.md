# `fix:aufgabe_wer_kann_1223`

Livrée éteinte. C2-ROLLEN16, 23.12.2026.

**Défaut.** « Rechnung fehlt » va à tout profil qui voit le Wochenplan. Fuhrpark, Kraftstoff, Unterkunft et Fahrgemeinschaft l'ont en tête de « Deine Aufgaben », sans pouvoir y répondre.

**Allumée.** La règle ne va qu'aux profils qui portent `schreiben.ln` (RE-Haken, Rechnungs-Nr.) ou `schreiben.erloes_zuordnung`. Avec les droits de la production : Administrator, Geschäftsführung, Einsatzleitung, LN-Management, Statistiker. Les droits viennent de « Rollen & Rechte » ; si la table n'est pas lue, cette même liste vaut.

**Éteinte (retour).** La file d'hier.

**Autres règles.** Ajouter `werKann` à la règle dans `src/lib/entscheidungen.js`.
