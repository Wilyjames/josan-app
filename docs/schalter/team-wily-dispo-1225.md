# team:wily_dispo_1225 — « Frag Wily », le premier chat de Team au bureau (compte 4, CSS-BUERO, 25.12.2026)

**Clé** : `read_from["team:wily_dispo_1225"] = "an"`. Lue par `src/modules/wilyTeam1224/buero/schalter.js`, nulle part ailleurs.
**Profil** : l'Administrator et les 14 profils du bureau, dans Kommunikation › Team. Chacun avec ses droits : Wily répond et agit comme dans « Cockpit › Wily ».
**Retour / Rückweg** : clé absente ou ≠ "an" → Team d'hier ; ni ligne, ni chat, rien de téléchargé. SQL : `update public.app_config set value = value - 'team:wily_dispo_1225' where key = 'read_from';`

## L'ordre du Chef
- 25.12.2026, 17:12 : « Tu dois également inclure Willy dans Team côté dispo. Un peu comme tu l'as fait côté Mitarbeiter téléphone, un truck du genre Frag Wily, avec des liens également vers le Zwilling, pour tous les profils Dispo. »

## Ce qu'elle change
- Team › Chats : « Frag Wily » est la première ligne, avec sa sphère et sa dernière réponse. Elle n'entre dans aucun compteur. Aucun chat, bouton ou onglet ne change.
- Le chat ouvert : le même Wily que partout (`AssistentFrage`, donné par l'app avec ses portes et ses droits), micro et voix compris. Le fil reste là quand on change d'écran ; il part avec la session.
- À l'accueil : quatre questions du métier (celles que Wily propose lui-même à ce profil) et les liens « Mein Zwilling », « Stadt öffnen » et trois vues du Zwilling.
- Sous la dernière réponse : l'endroit du Zwilling dont elle parle, s'il existe.
- Pas de lien mort : sans l'écran « Mein Zwilling », aucun lien ; sans la ville, seulement « Mein Zwilling ».

**Empfehlung: an** (ordre du Chef, 25.12.2026).

Banc : `src/modules/wilyTeam1224/buero/__tests__/`.
