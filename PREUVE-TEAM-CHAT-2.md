# PREUVE — team-chat, contre-relecture du delta MJ-T1 (RENDU B.dispo 20261107T080206Z)

La prod actuelle est coord/hotfix-accueil 50fb3c38f, qui contient le train 24 (39f14f7cc). Les patch-ids annoncés sont exacts : prod a5c14a109 `9be44e2d826c` et -t24 9954be8f7 `4f572757a4b5`.

## Tête -t24 9954be8f7 : **REJETÉ** (1 majeur)
Arbre jetable : 50fb3c38f + merge de 9954be8f7. Le merge passe sans conflit ; merge-tree contre 50fb3c38f est propre.

- **MJ-T1 est FERMÉ.** Il ne reste aucun « PushEinladung » dans modules/dispoteam hors tests, et le banc team-m1 n'a pas été touché.
- Bancs : dispoteam, dispoteam-*, rappels-push (dont team-m1), diagnose, chat, notifications, droits-fuites, glocke-zwei-masken et ln-navigation, soit 158 fichiers, **1648/1648**.
- ESLint (App.jsx, dispoteam, dispoTeam.js) : 0. Build : 0. Invariants : 22520 / 1901 / 21440.
- Montage : TeamChat est à App.jsx:6136, dans `function Dispo` (qui commence à la ligne 3983). Le Showroom n'est plus monté, et le menu passe de TEAM « Showroom » à KOMMUNIKATION « Team ».
- **Chaîne LAUF 4 complète** refaite sur l'arbre fusionné : point fixe en 2 passages, portes liens et refus à 0/0.
  - Avant la chaîne, lauf4 donnait 5 rouges (kontrollen, leser-anker-poser, liens, profile).
  - Après : 2 rouges.
    - kontrollen ⑦ (`planung.js:1004`, « unbekannter Pfad ») : **hérité de la prod**. Il est rouge aussi sur 50fb3c38f nu et vient du hotfix Plan senden, pas de ce lot.
    - **profile ② : MJ-T2, propriété du lot.**
- **MJ-T2** : `src/__tests__/lauf4/profile.test.js` ② refuse le relevé : « master: expected […] to deeply equal […] ».
  - `PROFILE-LAUF-4.json` (le relevé K10 des menus par profil) n'est fabriqué par **aucun** outil de la chaîne ; profil-tage.mjs, deckung-plan.mjs et bilan.mjs ne font que le lire.
  - C'est le lot qui change un menu qui le recale, à la main et dans le même lot (précédent : 511dba12a « Menü nach Zentralen geordnet »).
  - Le RENDU le classe parmi les « artefacts de chaîne à régénérer ». C'est faux : la chaîne refaite le laisse rouge.
  - À faire : dans PROFILE-LAUF-4.json, déplacer pour chaque profil concerné l'entrée `showroom` de TEAM vers KOMMUNIKATION (en tête, libellé « Team »). Puis profile ② doit passer vert après la chaîne, sans toucher au banc.
- Les 3 autres rouges annoncés (liens ⑦, leser-anker-poser ⑬, kontrollen ①) sont de vrais artefacts : la chaîne les remet au vert.

## Tête prod a5c14a109 : **sans objet**
Elle n'est plus déployable seule (A), car la prod est passée à 50fb3c38f. merge-tree contre 50fb3c38f donne 1 conflit d'artefact (ANKER-LECTEUR-KONTROLLE.json). Son code est identique à celui de la tête -t24, qui la remplace.

## Mineurs
Aucun nouveau. n-T6 (banc Échap) et n-T7 (§46) sont fermés.
