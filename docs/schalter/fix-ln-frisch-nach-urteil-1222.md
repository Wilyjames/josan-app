# `fix:ln_frisch_nach_urteil_1222` — Leistungsnachweise · nach einer Entscheidung liest der Schirm neu, statt seine alte Kopie zu schreiben

**Clé** : `read_from["fix:ln_frisch_nach_urteil_1222"] = "an"` — AUS par défaut (absente). Clé client seulement, sans migration.
**Empfehlung: an** — elle empêche une perte de données (audit du Chef § 10, AU-10.C8).

**Profil** : LN-Management, Geschäftsführung, Master. Kein Recht wird erweitert.

**Avant (AUS)** : après chaque décision (annehmen, ablehnen, zurücknehmen, neu zuordnen, RE setzen, hochladen), l'écran posait dans `state:ln` la carte entière lue AVANT les notifications de cette décision. Un LN déposé par un Mitarbeiter pendant ces secondes était effacé sans message : le téléphone disait « hochgeladen ✓ », la base gardait « abgelehnt ».

**AN** (`src/modules/ln/lnFrischNachUrteil.js`) : la décision est déjà écrite par son dépôt ; l'écran relit la carte d'aujourd'hui et l'affiche. Relecture impossible : rien n'est écrit, la relecture ordinaire rattrape l'affichage.

**Standardwerte** : clé absente = AUS = comme hier.

**Rückweg** : clé absente ou ≠ "an". Rien ne reste.
