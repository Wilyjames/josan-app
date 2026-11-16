# Interrupteur `diagnose:fehlerlog_maske` (T44, reprise du lot 42 B9)

Le dernier filet des rapports d'erreur — `fehlerBereinigen` (`src/modules/diagnose/errorLog.js`) — nettoie un texte AVANT qu'il quitte l'appareil. Les trois champs envoyés au serveur (`kategorie`, `quelle`, `message`, dans `anServer`) passent tous par lui.

- Où : `app_config.read_from["diagnose:fehlerlog_maske"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucune écriture serveur, aucun droit.

## AUS (défaut, livré ainsi)
`fehlerBereinigen` rend mot pour mot ce qu'il rendait avant B9 : la query d'une URL **absolue** est coupée, les UUID, les e-mails et les nombres de quatre chiffres et plus sont masqués. Une URL **relative** garde ses paramètres et un JWT sort entier — c'est le trou que B9 ferme.

Si le lecteur de la carte jette, on reste AUS : le filet ne tombe jamais à cause de l'interrupteur.

## AN
Deux passes de plus, dans cet ordre, entre la coupe des URL absolues et le masque des UUID :
1. `REL_PARAM_RE` coupe la query **et** le fragment d'un chemin relatif (`/rest/v1/…?apikey=…`, `/app/profil#token=…`), y compris collé à `=`, `:`, `[`, `,` ou à un accent grave. Le chemin reste lisible — un rapport sans l'adresse appelée ne sert plus à rien. Une phrase ordinaire n'est pas mordue : il faut un `/` collé à la frontière (« Urlaub und/oder Krankheit? » ne bouge pas).
2. `JWT_RE` remplace un jeton de forme `eyJ…` (en-tête JSON encodé, puis au moins deux parties base64url) par `{jwt}`. Un mot allemand qui commence par « eyJ » reste lisible. Le jeton est traité AVANT `UUID_RE` et `ZAHL_RE` pour qu'aucune ne le morde en chemin.

Un `refresh_token` opaque n'est PAS un JWT : il ne sort que grâce à la passe ①.

## Allumage
`read_from["diagnose:fehlerlog_maske"] = "an"` — staging d'abord. Rien d'autre à faire, aucun ordre à respecter.

## Retour arrière
Immédiat : retirer la clé de `read_from`. Les rapports déjà écrits restent tels quels.

## Banc
`src/__tests__/t42d-b9-fehlerlog/b9-relative-urls-und-jwt.test.js` — il tient les deux positions : le comportement ALLUMÉ, et sous ÉTEINT l'égalité mot pour mot avec la version de prod `8b2c35a640`.
