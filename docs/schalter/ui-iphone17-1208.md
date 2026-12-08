# ui:iphone17_1208 — l'app sur l'iPhone 17 Pro Max (440 × 956) et 17 Pro (402 × 874)

Clé client seule (pas dans ETAT-CIBLE). Lue par `src/lib/iphone17.js` (`iphone17An()`), posée au démarrage par
`src/lib/iphone17Start.js` (importé par `src/main.jsx`, même motif que `styles/responsiveGesamtStart.js`). **Livrée pour être ALLUMÉE** (règle de la propriétaire du 08.12 : rien n'est livré éteint) ; la clé reste le bouton de retour (absente / « aus » = le rendu d'hier, au caractère près).
Indépendante de `ui:responsive_gesamt` (qui reste AUS). Demande : propriétaire, 08.12 (« optimiser l'app pour l'iPhone 17 Pro Max ») → M3-UI.

**Portée réelle de la clé AN** (pas seulement l'iPhone 17) :
- **431–440 px** (iPhone 16/17 Pro Max, tout écran de cette largeur) : le rendu « téléphone » des règles ≤ 430 px, la barre du bas à 2 entrées + Mehr + J ;
- **tous les téléphones ≤ 620 px** (donc aussi le 17 Pro, 402 px) : `.mainbar` + `safe-area-inset-top` (0 sans encoche ou dans Safari en onglet : rien ne bouge), carte « Neue Benachrichtigung » sous la barre ;
- **paysage d'un appareil à encoche / île** (env(safe-area-inset-left/right) > 0) : contenu et boutons flottants entre les zones sûres ; ailleurs ces valeurs valent 0 ;
- **thème sombre, tous les écrans, toutes largeurs** : la carte d'attente `.skel-karte` (« Wird geladen … ») prend `--flaeche` / `--tx-muted`.

| Mesuré à 440 × 956 (DPR 3, zones sûres 62/34) | AUS (base) | AN |
|---|---|---|
| Bureau · bouton J « Josan öffnen » | sous la barre du bas, le doigt ne l'atteint pas ; bas à 940 px (barre d'accueil) | dans la barre, à droite, atteint (comme ≤ 430 px) |
| Bureau · Lage | 64 px vides à droite (place du J flottant), carte 356 px | pleine largeur (420 px) |
| Bureau · barre du haut (app installée) | menu, cloche, recherche à 8 px du haut, sous la Dynamic Island | sous l'île (8 px + safe-area-inset-top) |
| Bureau · carte « Neue Benachrichtigung » (≤ 620 px, aussi le 17 Pro) | hors de l'écran (top −100 px) | sous la barre du haut |
| Bureau · barre du bas 431–440 px | 3 entrées + Mehr (110 px, une ligne), aucune place pour J | 2 entrées + Mehr + J (comme ≤ 430 px ; 3 entrées + J feraient 97 px, libellés coupés) — libellés sur une ligne |
| Bureau · Teamleiter › Lage (clair et sombre) | carte « Heute im Einsatz » 356 px, ~64 px vides à droite | pleine largeur (même cause : borne 431 px) |
| Thème sombre · carte « Wird geladen … » (Koordination, Josan-Assistent…) | carte blanche (C.card en dur), texte 2,9:1 | --flaeche / --tx-muted : 6,3:1 ; clair inchangé (5,8:1) |
| Paysage 956 × 440 (île à gauche ou à droite) | boutons à 26 px / 938 px du bord, sous l'île et les coins | contenu entre les zones sûres |

**Comment.** ① Chaque `@media (max-width:430px)` des feuilles de la maison (82 règles, plus 7 `min-width:431px`) dit `max-width: 440px`, et chaque
`min-width:431px` dit `min-width: 441px` — sur la règle même (CSSOM), à sa place dans la cascade, y compris les feuilles posées
plus tard (observateur de `<head>`). ②–③, ⑥ une feuille `#ui-iphone17-stil`, chaque règle sous `html[data-ui-iphone17]`.
**AUS** : rien n'est posé — ni attribut, ni feuille, ni borne déplacée (banc : md5 du texte de toutes les feuilles = page sans poseur).

Mesuré, sans défaut : la bulle verte de Team (MA, `.mx-team-fab`) reste 18 px au-dessus de la barre d'onglets, et en fin de liste la dernière ligne est entièrement dégagée (la bulle ne couvre une ligne qu'au défilement, comme tout bouton flottant) ; la bulle J du bureau est traitée par ① ; les boutons de l'app MA dessinés sous 44 px (Team, chat, « Schließen ») ont déjà leur zone de toucher 44 × 44 (::after) ; champs ≥ 16 px partout (Kraftstoff ①–⑤, profil, chat).

Mesuré, non corrigé : l'anniversaire du MA (`.bday-banner`) double la zone sûre du haut (62 px vides, app installée, un jour par an) —
`.mx-top` est collant et a besoin de sa zone sûre une fois la bannière défilée ; pas de correctif CSS sans état « collé ».

**Preuves sous AN** (règle du 08.12).
- Bancs AN, UTC puis Europe/Berlin : `src/__tests__/m3-iphone17-1208/` (navigateur + poseur), avec `hf-unten`, `r311-responsive-gesamt`, `p87-poseur-r311`.
- CSS sous AN, 440 et 1280 px, clair et sombre : captures relues (Lage, Wochenplan, Team, chat, Teamleiter › Lage) ; aucun défilement horizontal.
- WebKit (moteur de Safari, Playwright webkit 27.2, installé à part) : le pont 430 → 440 réécrit les règles (79 règles `max-width: 430px` → 0, toutes à 440), J atteint au doigt, Lage pleine largeur (430 px), « Wird geladen … » sombre sur `--flaeche`, aucun défilement ; app MA : rien ne bouge en portrait. WebKit ne sait pas simuler les zones sûres : ② et ③ ne sont vérifiés que sous Chromium (CDP).
- **Comptage à blanc : 0.** La clé ne touche aucune donnée — ni lecture ni écriture serveur, ni cloche, ni tâche, ni ligne : un attribut sur `<html>`, une feuille `<style>` et la condition de règles @media existantes, dans le navigateur. Aucune requête en prod n'a donc de sens (et aucune n'a été faite).
- **Paie : aucun montant ne change.** Fichiers de la branche : `src/lib/iphone17.js`, `src/lib/iphone17Start.js`, une ligne d'import dans `src/main.jsx`, la fiche, les bancs. Aucun calcul, aucune donnée, ni lohn.js ni roles.js.

**Allumer.**
`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ui:iphone17_1208":"an"}'::jsonb where key = 'read_from';`
**Contrôle.** iPhone 17 Pro Max, app installée : bureau, Lage — le J dans la barre du bas, la cloche sous l’île ; paysage — rien sous l’île.
**Zurück.** `update public.app_config set value = coalesce(value, '{}'::jsonb) - 'ui:iphone17_1208' where key = 'read_from';` (effet au rechargement).

**Banc.** `src/__tests__/m3-iphone17-1208/iphone17-browser.test.js` (Chromium, app de démo ; constat AUS rouge, AN vert ; AUS = base md5 ; 17 Pro).
