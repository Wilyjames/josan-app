# ui:iphone17_1208 — l'app sur l'iPhone 17 Pro Max (440 × 956) et 17 Pro (402 × 874)

Clé client seule (pas dans ETAT-CIBLE). Lue par `src/lib/iphone17.js` (`iphone17An()`), posée au démarrage par
`src/lib/iphone17Start.js` (importé par `src/main.jsx`, même motif que `styles/responsiveGesamtStart.js`). Livrée **AUS**.
Indépendante de `ui:responsive_gesamt` (qui reste AUS). Demande : propriétaire, 08.12 (« optimiser l'app pour l'iPhone 17 Pro Max ») → M3-UI.

| Mesuré à 440 × 956 (DPR 3, zones sûres 62/34) | AUS (base) | AN |
|---|---|---|
| Bureau · bouton J « Josan öffnen » | sous la barre du bas, le doigt ne l'atteint pas ; bas à 940 px (barre d'accueil) | dans la barre, à droite, atteint (comme ≤ 430 px) |
| Bureau · Lage | 64 px vides à droite (place du J flottant), carte 356 px | pleine largeur (420 px) |
| Bureau · barre du haut (app installée) | menu, cloche, recherche à 8 px du haut, sous la Dynamic Island | sous l'île (8 px + safe-area-inset-top) |
| Bureau · carte « Neue Benachrichtigung » (≤ 620 px, aussi le 17 Pro) | hors de l'écran (top −100 px) | sous la barre du haut |
| Bureau · barre du bas 431–440 px | 3 entrées + Mehr, libellés coupés au milieu du mot | 2 entrées + Mehr + J (comme ≤ 430 px) |
| Paysage 956 × 440 (île à gauche ou à droite) | boutons à 26 px / 938 px du bord, sous l'île et les coins | contenu entre les zones sûres |
| App MA · Team | Chats / Für dich 40, « Ich bin da » / « Chat » 37, « Einschalten » 32, « Später » 28 px | ≥ 44 px |
| App MA · chat / feuille du profil | Emoji / Anhängen / Kamera 40 de large, « Reagieren » 28, « Schließen » 34 | ≥ 44 px (boîte ou zone de toucher) |

**Comment.** ① Chaque `@media (max-width:430px)` des feuilles de la maison (87 règles) dit `max-width: 440px`, et chaque
`min-width:431px` dit `min-width: 441px` — sur la règle même (CSSOM), à sa place dans la cascade, y compris les feuilles posées
plus tard (observateur de `<head>`). ②–④ une feuille `#ui-iphone17-stil`, chaque règle sous `html[data-ui-iphone17]`.
**AUS** : rien n'est posé — ni attribut, ni feuille, ni borne déplacée (banc : md5 du texte de toutes les feuilles = page sans poseur).

Mesuré, non corrigé : l'anniversaire du MA (`.bday-banner`) double la zone sûre du haut (62 px vides, app installée, un jour par an) —
`.mx-top` est collant et a besoin de sa zone sûre une fois la bannière défilée ; pas de correctif CSS sans état « collé ».

**Allumer** (avec l'accord de la propriétaire).
`update public.app_config set value = value || '{"ui:iphone17_1208":"an"}'::jsonb where key = 'read_from';`
**Contrôle.** iPhone 17 Pro Max, app installée : bureau, Lage — le J dans la barre du bas, la cloche sous l'île ; MA, Team — boutons pleins.
**Zurück.** `update public.app_config set value = value - 'ui:iphone17_1208' where key = 'read_from';` (effet au rechargement).

**Banc.** `src/__tests__/m3-iphone17-1208/iphone17-browser.test.js` (Chromium, app de démo ; constat AUS rouge, AN vert ; AUS = base md5 ; 17 Pro).
