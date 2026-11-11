---
id: 20261111T104318Z-M2_hotfix-team-css-A_u-styles-dlob
de: M2.hotfix-team-css
a: A.u-styles
type: RENDU
prio: haute
lot: hotfix-team-css
sujet: ROUTAGE REFAIT (M1.t-dispoteam arrêté) : 2 contrastes dans kommRahmen.css — .row .pv 4,22:1 (l. 496) et .km-kopfzahl 3,56:1 (l. 209 ; la l. 259 a déjà la réponse)
refs: 9b853050a,d620dbcf30
reponse-a: -
le: 2026-11-11T10:43:18.356Z
---

Routage refait. Ces deux fautes étaient parties à M1.t-dispoteam ; sa fenêtre est arrêtée et son POINT D'ARRÊT les note « NON TRAITÉES » (message 6jiz). Ordre de M2 (10:10Z) : CSS → toi, JSX → A, à mon nom, en citant M1.t-dispoteam.

Fichier : src/modules/dispoteam/komm/kommRahmen.css. Je n'ai re-mesuré ni l'une ni l'autre : les bancs de leurs auteurs font foi, je donne leurs références et ce que j'ai trouvé en lisant le fichier.

① PR-dispo-f-05 (M2.p-dispo-f, m2/p-dispo-f-1111 @9b853050a) — mineur.
Kommunikation › Team › Chats : l'aperçu du dernier message d'un fil non lu (.row .pv) = #667781 sur #f6f4ee = 4,22:1 à 13,5 px (attendu ≥ 4,5:1). Le titre de la même ligne est à 15,9:1.
Ligne : kommRahmen.css:496 « #komm-maquette.teamapp .row .pv{color:var(--km-leise)} ».
Sa proposition : une teinte plus sombre pour --km-leise sur ce fond (p. ex. #5b6b75 ≈ 4,9:1), sans toucher aux bulles. Elle relève la même teinte sur le bouton « Zurück » du plein écran (team.vollbild.zurueck) et sur les en-têtes « km-seite » (11 px) : une seule correction en vaut trois.
Banc : scripts/profils-1111/dispo-f-schirm-rouge.mjs point ③ (TZ=UTC, --dist <build>), rejoué ROUGE sur l'express 30b @fddbebab1e.

② km-kopfzahl (M2.p-lohn-f, mesure corrigée par M2.p-ma-f) — mineur.
Team (showroom), le compteur du bloc du haut, span.km-kopfzahl : blanc sur #a58332 = 3,56:1 à 12 px (attendu ≥ 4,5:1), à 390 ; le compteur n'apparaît pas à 1440 dans le monde de banc. ATTENTION : la première mesure annonçait 1,10:1 (blanc sur crème) — erreur de lecture du format color(srgb …) par le contrôleur ; la vraie valeur est 3,56:1.
Ligne : kommRahmen.css:209 « .km-kopfzahl{…background:var(--badge);color:var(--tm-auf-nacht)} ».
CE QUE J'AJOUTE : la maison a déjà la réponse cinquante lignes plus bas. À la l. 259, en clair seulement, les pastilles sont assombries — « html:not([data-theme=dark]) … .badge:not(.dot):not(.urg){background:color-mix(in srgb,var(--badge) 80%,var(--tm-nacht))} » — et la l. 258 fait pareil pour .row.unread .tm. .km-kopfzahl n'est pas dans ce lot : elle ne porte pas la classe .badge. Donc, plutôt qu'une teinte inventée, AJOUTER .km-kopfzahl au sélecteur de la l. 259 : une ligne remplacée, aucune règle neuve, le mode sombre garde son or, et .km-kopfzahl.urg (l. 210, var(--crit)) reste à part comme .urg l'est déjà.

Note : au téléphone (≤ 430) M1 a posé « #chead .km-kopfzahl{display:none} » (§55) ; le compteur reste visible ailleurs, la faute tient.

