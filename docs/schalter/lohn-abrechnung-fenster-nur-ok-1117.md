# Interrupteur `lohn:abrechnung_fenster_nur_ok_1117` — C1, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:abrechnung_fenster_nur_ok_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu dans `istEinsatz` (src/lib/lohn.js) par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Le décompte du Lohn-Manager porte des minutes ; les bornes qui servent aux Zuschläge (Nacht, Sonntag, Feiertag) sont prises de TOUT relevé Ist de la case, même « offen », jamais libéré. Poste de nuit 22:00–06:00 décompté 450 min, relevé non tranché 14:00–22:00 : les Zuschläge sont ceux de l'après-midi. | Seul un relevé **libéré** (marque « ok ») donne ses bornes ; sinon celles du plan — exactement la proposition montrée au Lohn-Manager (`vorschlagVon`, zeitbefund/abrechnung.js). Les minutes payées restent celles du décompte. | calcul de paie | `src/__tests__/lohn-1117/c1-abrechnung-fenster-nur-ok.test.js` |

Ne change pas : une Schicht sans décompte, un décompte avec un relevé libéré, un décompte sans relevé.
Retour en arrière : supprimer l'entrée. L'effet est immédiat ; un mois clos garde ses valeurs.
