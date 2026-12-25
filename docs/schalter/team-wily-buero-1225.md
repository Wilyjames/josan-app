# team:wily_buero_1225 — « Frag Wily » dans Team du bureau (MAQUETTE, 25.12.2026)

**Clé** : `read_from["team:wily_buero_1225"] = "an"`. Lue par `src/modules/wilyTeam1224/schalter.js`, nulle part ailleurs.
**Profil** : tous les profils du bureau qui ont déjà Wily (la vue « assistent », donc les 15). Aucun écran, aucun droit, aucune entrée de menu en plus.
**Retour / Rückweg** : clé absente ou ≠ "an" → Team d'hier ; le chat n'est jamais téléchargé. SQL : `update public.app_config set value = value - 'team:wily_buero_1225' where key = 'read_from';`

## L'ordre du Chef
- 25.12.2026 : « Tu dois également inclure Wily dans Team côté dispo », « comme tu l'as fait côté Mitarbeiter téléphone, un truc du genre Frag Wily, avec des liens également vers le Zwilling, pour tous les profils Dispo ».

## Ce qu'elle change
- Team › Chats (« Alle ») : une ligne de plus, la première : « Frag Wily », « Dein Assistent aus dem Cockpit », puis l'aperçu de sa dernière réponse. Dans aucun compteur ; la recherche la trouve.
- Le chat : le même Wily que la fenêtre du rond « W » (mêmes portes, mêmes données, mêmes droits), dans l'habit du chat du Mitarbeiter. Quatre questions du métier de la personne, que Wily connaît mot pour mot.
- Les liens vers le Digitaler Zwilling : « Im Digitalen Zwilling zeigen » toujours dans l'en-tête (après une réponse : la maison dont elle parle), et à l'accueil les maisons où quelque chose attend ce profil, avec le nombre de la liste commune. Pas lue : aucun nombre, la porte seule.
- Tant que le chat est ouvert, le rond « W » se tait.

**Empfehlung: an** (ordre du Chef, 25.12.2026).

Banc : `src/modules/wilyTeam1224/__tests__/wily-buero-1225.test.jsx`.
