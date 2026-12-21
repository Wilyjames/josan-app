# projektierung:km_dreistellig

- **Carte** : `read_from` (app_config), valeur `"an"`. Absente = éteinte. Dépend de `projektierung:modul`.
- **Lecteur** : `kmDreistelligAn()` — `src/modules/projektierung/schalter.js`. Pas de lecteur serveur.
- **AN** : à l'écran « Ergebnis » (`ErgebnisSeite.jsx`) et dans « Planung aus dem Sicherungsplan » (`PlanungAusSipla.jsx`),
  la ligne « Ort, Gleis, Kilometer » écrit les kilomètres avec trois décimales : « km 71,020 – 72,463 ».
- **AUS** : l'affichage d'avant, « km 71,02 – 72,463 » (le zéro final du kilomètre manque).
- **Ce qui ne change pas** : affichage seul. Le texte rangé au Wochenplan (`wochenplan.js`, adresse du Kasten), le calcul,
  les PDF et les dossiers ne lisent pas cette clé.
- **Origine** : parcours réel du 19.11.2026 sur les plans du propriétaire (NW1-26-04027 : « km 71,02 »).
- **Banc** : `src/modules/projektierung/__tests__/kmDreistellig.test.js`.
- **Retour en arrière** : retirer la clé.
