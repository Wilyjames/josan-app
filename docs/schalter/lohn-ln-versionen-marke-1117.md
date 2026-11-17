# Interrupteur `lohn:ln_versionen_marke_1117` — A2, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:ln_versionen_marke_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `mitLnMarkeNachLoeschen` (src/modules/lohn/lnVersionenMarke.js), appelé par la suppression d'une règle dans l'éditeur des Zuschläge (src/legacy/App.jsx, `ZuschlagConfig#del`). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Les versions LN-ABGLEICH des Zuschläge (NZ 20–06, FZ 150 %, ÜZ) sont réinjectées au chargement tant qu'aucune règle « ln-abgleich » n'est présente et qu'aucune marque n'est écrite. Personne n'écrivait la marque : si le Lohnmanager supprime la DERNIÈRE version, toutes reviennent au chargement suivant — sa suppression ne tient pas. | Supprimer une version LN-ABGLEICH écrit aussi la marque `lnAbgleichRegeln: "eingespielt"` dans les Stammdaten (partie générale) : les versions supprimées restent supprimées. Supprimer une règle de la maison n'écrit rien de plus. | écriture (Stammdaten) et, par elle, calcul de paie — seulement après une suppression faite clé allumée | `src/__tests__/lohn-1117/a2-ln-versionen-marke.test.js` |

La marque est un champ neuf de `app:stammdaten` : au R9, vérifier qu'elle est bien enregistrée et relue (supprimer les trois versions, recharger avec un second navigateur).
Retour en arrière : supprimer l'entrée. Une marque déjà écrite reste ; pour réinjecter les versions, retirer le champ par l'application (aucun écran ne le fait aujourd'hui — à demander à LOHN).
