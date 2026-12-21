# Interrupteur `lohn:abzug_verfuegbar_alles_1117` — D2, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:abzug_verfuegbar_alles_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `abzugAllesAn()` (src/modules/lohn/abzugVerfuegbar.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Le « verfügbar » d'une retenue (écran Lohn › Lohnabzüge : plafond d'un Vorschuss ou d'un Kraftstoff-Abzug) = Brutto du mois − Vorschüsse déjà coupés − Kraftstoff confirmé **rattaché par le nom**. Il ignore la retenue Fuhrpark confirmée (T07) et le Kraftstoff sans nom que la paie rattache par `maId` : le plafond est trop haut, l'Auszahlung peut devenir négative. | Le plafond soustrait tout ce que la paie retient (`logic.js#abzuegeJeMitarbeiter`) : aussi la retenue Fuhrpark confirmée du mois, et le Kraftstoff rattaché par `maId`. | plafond d'une écriture de paie | `src/__tests__/lohn-1117/d2-abzug-verfuegbar-alles.test.js` |

Le volet Fuhrpark n'existe que si `fuhrpark:bussgeld_abzug` est allumée (elle l'est en prod) ; sinon la liste est vide et rien ne change.
Ne change pas : le calcul de la paie elle-même ; les retenues déjà posées.
Retour en arrière : supprimer l'entrée. L'effet est immédiat.
