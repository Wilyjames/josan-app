# `planung:bester_plan_woche_1225` : le meilleur plan aussi pour une semaine à venir

**Clé** : `read_from["planung:bester_plan_woche_1225"] = "an"`. Livrée AUS (ZWILLING-SMART-2, 25.12.2026). Seulement avec `planung:bester_plan_vor_senden_1224`.
**Retour / Rückweg** : clé absente ou autre valeur → la carte et Wily ne calculent que la semaine en cours, comme avant.

- **Pourquoi** : on envoie surtout le plan de la semaine suivante ; la carte au-dessus de « Plan senden » n'y disait rien.
- **AN, Wochenplan** : chaque semaine à venir ouverte dans le Wochenplan a sa carte « Besserer Plan möglich », avec les mêmes gestes (Übernehmen, Ansehen, So senden). « Übernehmen » passe par la feuille existante : elle relit, demande « Ja », garde « Rückgängig ». Une semaine passée : rien.
- **AN, Wily** : « Was ist der beste Plan für nächste Woche? », « … für KW 1? » : le même nombre que la carte ; les boutons mènent à cette semaine. Semaine passée ou sans Wochenplan : dit, sans chiffre.
- **Le calcul** : le même moteur (`optimum/zwillingModell.js`, `vorschlagenFuer`), comme si l'on était le lundi de cette semaine à 0 h. Le dimanche d'avant et le lundi d'après comptent pour le repos ; leurs trous ne sont pas cherchés, « Plan senden » n'envoie que cette semaine.
- **Véhicule** : dans l'app un changement vaut tout de suite. Pour une semaine à venir, « Übernehmen » ne change donc aucun véhicule aujourd'hui : le Fuhrpark reçoit une Aufgabe avec le jour, et la carte le dit avant.
- **Téléphone** : le calcul se fait à côté de l'écran. S'il dure plus de 45 s, la carte se tait ; l'écran ne se fige pas.
- **Droits** : inchangés (`schreiben.plan`). Rien n'est écrit ni envoyé sans « Ja ».

**Essais** : `src/modules/einsatzsteuerung/besterPlan/__tests__/woche-1225.test.jsx`.
