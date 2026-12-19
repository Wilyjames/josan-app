# concept:v2_buero_listen_1219 — V2 · les quatre listes du bureau sur la lecture réelle (AUDIT-11 n°25, A52 (b), RACCORD, 19.12.2026)

**Profil** : kein Bildschirm — `bueroListen` liegt nur im gemeinsamen Lage-Ergebnis (`src/modules/v2/anschluss/lage.js`); gefüllt nur aus dem, was die Leitung schon liest (Vertretungsplan, Fristen der Woche).

**Clé** : `read_from["concept:v2_buero_listen_1219"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/anschluss/bueroListen.js`, et `src/modules/tagesbericht/v2BueroRelais.js` hors V2). N'agit qu'avec `concept:v2_echte_daten_1217`.

**Empfehlung: aus** jusqu'à la relecture du contenu réel en staging (ordre COORD) ; puis an.

**Rückweg** : clé absente ou ≠ "an" → le relais ne charge ni ne dépose rien (les portes rendent la même réponse, même référence) et `v2Lage` rend l'objet d'hier (banc : même JSON, champ ajouté retiré). Aucun serveur, aucune écriture, aucune migration, aucune paie.

**Ce que fait la clé AN** :
- `vertretungRepository.planLesen` (tagesbericht_vertretungsplan) et `fristenRepository.woche` (tagesbericht_fristen_woche), lus par la leitung, sont déposés tels quels dans `appStand` (`vertretungsplanServer`, `fristenWoche`) par `tagesbericht/v2BueroRelais.js` (lignes existantes complétées) ;
- `v2Lage` porte `bueroListen` = `resilienz/bueroEcht.js vierListenEcht` : les quatre listes de `resilienz/buero.js` (dues, reprises, capacité, sans destinataire + première échéance à risque) sur la semaine de la Lage. Le porteur du jour vient des cases du serveur (`tagesbericht_traeger_am`) : `traegerAm` (client, qui atteint la paie) n'est pas importé.
- Capacité : aucune plage de travail réelle n'est lue et aucune durée n'existe (R29) → « nicht gemessen », jamais un calcul.
- Semaine non lue par la leitung, ou réponse en erreur → `{ gelesen: false, grund }`, jamais une liste vide.

Bancs : `src/modules/v2/resilienz/__tests__/buero-listen-echt-1219-pglite.test.js`.
