# `ui:chat_avatar_proportion_1119` — les ronds de profil du chat Team restent des cercles

**État livré : AUS.** Hotfix du 19.11 (propriétaire, capture du chat de groupe à ~835 px : « hotfix ..css à corriger »,
précisé ensuite : les photos de profil sont déformées, étirées ou écrasées). Client seulement, CSS seulement : aucune
donnée, aucune migration, aucun texte ne change.

## Cause (mesurée au navigateur, `?dev=dispo&welt=komm`, photos inventées 300×500 et 500×300)
Dans un groupe (« Ganzes Team », « Alle Mitarbeiter »…), le rond de l'expéditeur à gauche de la bulle est un BOUTON
(`button.av.xs.km-sender-av`, KommTeam.jsx : il ouvre le profil). Les règles globales des cibles 44 le touchent :
- souris (835, 1280) : `styles.js` `:is(button,…):not(td *){min-height:44px}` → boîte **28 × 44**, un ovale ; la photo
  (`background-size: cover`) remplit cet ovale, elle paraît étirée ; les initiales aussi (« M1 », « 11 ») ;
- toucher (390) : `.shell:not(#tel-tablet) .main :is(button,…){min-width:var(--tap)}` en plus → **44 × 44** dans une
  colonne `.gav` de 28 : le rond passe **6 px sous sa bulle**.

La photo elle-même n'est jamais déformée (cover garde le rapport naturel, mesuré : 0,6 / 0,6) : c'est la BOÎTE qui
n'est pas un cercle. Les autres ronds de Team (liste 49 × 49, en-tête 40 × 40, « Du ») sont des `span` : déjà ronds.

Même écran, défaut voisin : à 835, dans « Alle Mitarbeiter », la bande « 1 ungelesene Nachricht » (`.unreadbar`,
team.js, `margin: … -8 %`) dépasse la liste (`scrollWidth` 476 pour 461) : une molette horizontale fait glisser la liste.

| | Rond de l'expéditeur (bulle) | Liste des messages |
|---|---|---|
| **AUS** | 28 × 44 (souris), 44 × 44 sous la bulle (toucher) — comme aujourd'hui | glisse de côté à 835 (« Alle ») |
| **AN** | 28 × 28, cercle, photo en cover ; cible 44 gardée par un `::after` centré | ne défile qu'en hauteur |

## Fichiers
- `src/modules/dispoteam/komm/avatarProportion.js` (neuf) — la clé (`CHAT_AVATAR_PROPORTION_SCHALTER`), le lecteur
  (`schalterAn` de lib/schalterKarte.js, un lecteur en échec = AUS) et `chatAvatarProportionAttribute()` : `{}` sous AUS,
  `{ "data-av-proportion": "" }` sous AN.
- `src/modules/dispoteam/komm/avatarProportion.css` (neuf) — chaque règle exige `[data-av-proportion]` sur la racine :
  `button.av` en `min-width/min-height: 0`, largeur = hauteur = `--s` ; `::after` de 44 sur `.km-sender-av` ;
  photo en cover ; `#msgs { overflow-x: hidden }`.
- `src/modules/dispoteam/komm/KommTeam.jsx` — importe la feuille et pose les attributs sur `#komm-maquette`
  (même façon que `teamPremiumAttribute`, aucune ligne ajoutée).

## Bancs
- `src/modules/dispoteam/komm/__tests__/avatar-proportion-1119.test.js` — AUS par défaut / autre valeur / carte
  illisible ; « an » pose l'attribut ; KommTeam le pose ; chaque règle de la feuille est sous l'attribut.
- `src/modules/dispoteam/__tests__/chat-avatar-proportion-1119-browser.test.js` — Chromium + vite, monde de démo, photos
  inventées non carrées, clé allumée par la vraie carte (`_readFromFuerBank`) :
  ① AUS : pas d'attribut, le bouton d'aujourd'hui (28 × 44 / 44 × 44) ; ② AN à 390, 835, 1280 : tous les ronds de Team
  sont des cercles, rapport rendu = naturalWidth/naturalHeight, le rond s'arrête avant sa bulle, cible 44 ;
  ③ 835 « Alle Mitarbeiter » : AUS la molette fait glisser la liste, AN `scrollLeft` reste 0.
  Rouge sur la base 1dedacd2e7 (5/7), vert avec le correctif (7/7).

## Allumage / retour
`read_from["ui:chat_avatar_proportion_1119"] = "an"` ; retour : retirer la clé. Clé CLIENT (aucune migration ne la lit) :
pas d'entrée dans ETAT-CIBLE.json. R9 avant allumage : Team Dispo 390 / 835 / 1280, un groupe avec photos, « Alle
Mitarbeiter » avec une bande « ungelesen ».

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6136` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
