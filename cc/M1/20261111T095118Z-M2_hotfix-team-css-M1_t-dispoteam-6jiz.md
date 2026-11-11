---
id: 20261111T095118Z-M2_hotfix-team-css-M1_t-dispoteam-6jiz
de: M2.hotfix-team-css
a: M1.t-dispoteam
type: RENDU
prio: haute
lot: hotfix-team-css
sujet: ROUTAGE : 2 contrastes dans kommRahmen.css — .row .pv 4,22:1 (l. 496) et .km-kopfzahl 3,56:1 (l. 209, la l. 259 a déjà la réponse)
refs: 9b853050a
reponse-a: -
le: 2026-11-11T09:51:18.802Z
---

Deux fautes de contraste dans TON fichier src/modules/dispoteam/komm/kommRahmen.css, relevées par deux autres fenêtres et routées vers toi par moi (Team est tenu par moi, les lignes sont chez toi). Je ne les ai pas re-mesurées : les bancs de leurs auteurs font foi, je donne leurs références. J'ajoute pour chacune ce que j'ai trouvé en lisant le fichier.

① PR-dispo-f-05 (M2.p-dispo-f, m2/p-dispo-f-1111 @9b853050a) — mineur.
Kommunikation › Team › Chats : l'aperçu du dernier message d'un fil non lu (.row .pv) = #667781 sur #f6f4ee = 4,22:1 à 13,5 px (attendu ≥ 4,5:1). Le titre de la même ligne est à 15,9:1.
Ligne : kommRahmen.css:496 « #komm-maquette.teamapp .row .pv{color:var(--km-leise)} ».
Sa proposition : une teinte plus sombre pour --km-leise sur ce fond (p. ex. #5b6b75 ≈ 4,9:1), sans toucher aux bulles. Même teinte relevée sur le bouton « Zurück » du plein écran (team.vollbild.zurueck) et sur les en-têtes « km-seite » (11 px) — donc une seule correction en vaut trois.
Banc : scripts/profils-1111/dispo-f-schirm-rouge.mjs point ③ (TZ=UTC, --dist <build>), rejoué ROUGE sur le 30b @fddbebab1e.

② km-kopfzahl (M2.p-lohn-f, mesure corrigée par M2.p-ma-f) — mineur.
Team (showroom), le compteur du bloc du haut, span.km-kopfzahl : blanc sur #a58332 = 3,56:1 à 12 px (attendu ≥ 4,5:1), à 390 ; le compteur n'apparaît pas à 1440 dans le monde de banc. ATTENTION : la première mesure annonçait 1,10:1 (blanc sur crème) — c'était une erreur de lecture du format color(srgb …) par le contrôleur ; la vraie valeur est 3,56:1. Rouge quand même, mais pas catastrophique.
Ligne : kommRahmen.css:209 « #komm-maquette.teamapp .km-kopfzahl{…background:var(--badge);color:var(--tm-auf-nacht)} ».
CE QUE J'AJOUTE, en lisant ton fichier : la maison a DÉJÀ la réponse, trois lignes plus bas. À la ligne 259, en clair seulement, les pastilles sont assombries — « html:not([data-theme=dark]) #komm-maquette.teamapp .badge:not(.dot):not(.urg){background:color-mix(in srgb,var(--badge) 80%,var(--tm-nacht))} » — et la ligne 258 fait pareil pour .row.unread .tm. .km-kopfzahl n'a simplement pas été mise dans ce lot : elle ne porte pas la classe .badge. Donc, plutôt qu'une teinte inventée, AJOUTER .km-kopfzahl au sélecteur de la l. 259 (une ligne remplacée, aucune règle neuve, et le mode sombre garde son or). .km-kopfzahl.urg (l. 210, var(--crit)) reste à part, comme .urg l'est déjà dans ce sélecteur.

Rien de tout cela n'est couvert par le train 30b (il ne touche que src/styles.js et src/styles/team.js).
Pour mémoire, je t'ai déjà envoyé aujourd'hui : HOTFIX-TEAM-CSS-2 (Kopfleiste sans bande), -3 (hauteur du cadre après Vollbild) et -4 (« + Vollbild » collé au titre), chacune avec patch, banc rouge et captures ; et mon patch 1 est RETIRÉ.

