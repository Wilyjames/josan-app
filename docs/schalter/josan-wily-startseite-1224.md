# josan:wily_startseite_1224 — « Start » de Wily est la page d'accueil du bureau (compte 4, MAQUETTE, 24.12.2026)

**Clé** : `read_from["josan:wily_startseite_1224"] = "an"`, avec `josan:wily_plattform_1224` = "an". Lue par `src/lib/roles.js` (`startAnsicht`) et `src/modules/wilyPlattform1224/schalter.js`.
**Profil** : les profils de bureau qui ont la vue « assistent » (les 15). L'app du Mitarbeiter garde son départ.
**Retour / Rückweg** : l'une des deux clés absente ou ≠ "an" → la page d'arrivée d'hier (la Lage), à l'octet près. SQL : `update public.app_config set value = value - 'josan:wily_startseite_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026 : « cette page de start sera l ecran d acceuil de l app ».

## Ce qu'elle change
- Après la connexion, et à chaque nouvelle ouverture de l'app, la première page est « Cockpit › Wily › Start » au lieu de « Cockpit › Lage ».
- Rien d'autre : le menu, l'entête, les pilules et les droits restent. La Lage est à un clic (« Cockpit › Lage »).
- Un choix personnel passe toujours avant : qui a coché « direkt auf den Plan » dans son profil arrive sur le Wochenplan.
- Un profil dont la vue « assistent » a été retirée (role_permissions) garde la Lage.

**Empfehlung: an**, avec `josan:wily_plattform_1224` (ordre du Chef, 24.12.2026).

Banc : `src/modules/wilyPlattform1224/__tests__/startseite-1224.test.js`.
