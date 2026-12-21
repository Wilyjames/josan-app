# Interrupteur `lohn:sakra_abrechnung_knapp_1118` — la colonne « Abrechnung (Lohn-Manager) » vue par le Sakra (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:sakra_abrechnung_knapp_1118"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `abrechnungDetailsZeigen(sicht)` (src/modules/zeitbefund/zeiterfassung.js, drapeau `abrechnungKnapp` de `SICHT_REGEL.sakra`), passé à `AbrechnungZelle` (src/modules/zeitbefund/components/Zeiterfassung.jsx) par `ZeiterfassungZeile`, qui sert les deux tableaux de l'écran. Interrupteur client seulement, sans migration : le serveur ne change pas.
**Seul M6 allume.** Décision du propriétaire du 18.11.2026 (option 2, via M6) ; M5 informé.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Dans la Zeiterfassung « mein Team » (fiche du Sakra, MaPlan), la colonne « Abrechnung (Lohn-Manager) » montre le Vorschlag, les heures retenues, l'écart, puis le détail du décompte : catégorie, texte libre du Lohn-Manager, motif 8-h-Minimum, nom du décompteur, heure, version, nom du Beleg, motif du Nachtrag. | Le Sakra garde le Vorschlag, les minutes retenues et l'écart en heures. Le bloc du détail (`ze-abr-grund`) n'est pas rendu. Les vues durchfuehrung, ln et lohn sont identiques au caractère près. | affichage (vue Sakra) — aucun calcul, aucune écriture | `zeitbefund/__tests__/sakra-abrechnung-knapp-1118` |

Pastilles « gesehen » (bloc `ze-abr-blick`, décision M6 du 18.11 sur délégation du propriétaire) : clé allumée, la vue Sakra garde la pastille, mais son info-bulle dit seulement « gesehen » — ni le nom de qui a regardé, ni son commentaire. La lecture serveur de `state:zeitbefunde` reste la même.
Retour en arrière : supprimer l'entrée.
