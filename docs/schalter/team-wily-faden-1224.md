# team:wily_faden_1224 — « Frag Wily », un chat dans Team du Mitarbeiter (compte 4, MAQUETTE, 24.12.2026)

**Clé** : `read_from["team:wily_faden_1224"] = "an"`. Lue par `src/modules/wilyTeam1224/schalter.js`, nulle part ailleurs.
**Profil** : le Mitarbeiter et Sakra, dans leur onglet « Team ». Aucun onglet, aucun écran, aucun droit en plus.
**Retour / Rückweg** : clé absente ou ≠ "an" → Team d'hier, à l'octet près ; aucun code neuf n'est téléchargé. SQL : `update public.app_config set value = value - 'team:wily_faden_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026 : « cote mitarbeiter il doit etre directement integrer dans team..il ne faut pas un ecran supplementaire », « il doit avoir peut etre un chat extra qui represente wily,..qui s appellera par exemple fragt wily..( avec l explication qu il sagut de l assistant cockpit) ».

## Ce qu'elle change
- Team › Chats : une ligne de plus, la première sous la recherche : « Frag Wily », « Dein Assistent aus dem Cockpit », puis l'aperçu de sa dernière réponse.
- Le chat ouvert : la conversation de Wily (`AssistentFrage`, avec les mêmes portes et les mêmes données que le champ de « Heute »), dans la forme des fils de Team. Rien n'est recalculé, rien n'est gardé une deuxième fois.
- Un ordre qui attend le « Ja » de la personne se lit aussi dans « Für dich » et mène au chat.

**Empfehlung: an**, avec la mise en ligne du lot 2 (ordre du Chef, 24.12.2026).

Banc : `src/modules/wilyTeam1224/__tests__/`.
