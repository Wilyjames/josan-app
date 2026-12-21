# Interrupteur `lohn:buero_arbeit_vor_urlaub_1117` — B1e, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:buero_arbeit_vor_urlaub_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `bueroArbeitVorUrlaubAn()` (src/lib/lohnSchalter1117b1e.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| La paie Büro ne reçoit aucun Einsatz : une personne du Büro en Urlaub accordé qui a fait une Schicht payée sur chantier ce jour-là touche la Schicht ET le jour d'Urlaub (Soll/Tag). | La décision A du 10.11 (« le travail l'emporte ») vaut aussi au Büro : l'écran Lohn › Büro (catégories, Ausgleich, Stundenkonto), la Statistik (coût Büro, `firmenkosten.js`) et la photo de clôture du mois Büro (`bueroKategorienGelesen`) reçoivent les Einsätze ; le jour travaillé n'est pas un jour d'Urlaub payé ni débité. | calcul de paie | `src/__tests__/lohn-1117/b1e-buero-arbeit-vor-urlaub.test.js` |

La photo de clôture lit elle-même le plan (`src/modules/lohn/bueroEinsaetze.js`) : la même liste que l'écran (`lohnEinsaetzeAus` + `lohnZaehltMarkiert`) et le pointage. Une lecture tombée jette : rien n'est clos.
Le pointage n'entre dans le jugement que si `lohn:urlaub_arbeit_mit_ist_1117` (B1) est aussi allumée.
Un mois Büro déjà clos garde sa photo : la clé ne recalcule rien de figé.

Retour en arrière : supprimer l'entrée (ou la mettre à autre chose que `"an"`). L'effet est immédiat, sans aucune donnée à reprendre.
