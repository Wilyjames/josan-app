# Tagesbericht · E4 — Zielgespräch : ce qui reste hors du module (patch à poser par le porteur du jeton)

**Pourquoi un patch et pas une édition :** les fichiers touchés sont HORS du module tagesbericht (`src/modules/notifications/`, `src/modules/dispoteam/`). Rien n'est édité sur la branche `ersatz/tb-e4-zielgespraech`. Base lue : `5446cc2601`. **Aucune ligne de coque** (App.jsx, enteteModell.js, AuthGate.jsx, roles.js, styles.js) n'est nécessaire : les écrans E4 se montent dans « Mein Tagesbericht » et dans l'onglet « Ziele » de « Tagesberichte Team », déjà montés.

**Ce qui marche SANS ce patch** (clés `tagesbericht:modul`, `tagesbericht:ziele`, `tagesbericht:zielgespraech` = `"an"`) : tout le Zielgespräch (planen, préparation, protocole, confirmation, Stellungnahme, vue d'ensemble). Les cloches du type neuf `tagesbericht_zielgespraech` arrivent dans la rubrique Team « Mitteilungen » (adresse `konto:<id>`) avec un `ziel` portant `view` ; `aktionenFuer` leur donne déjà le geste générique « Öffnen ».

## Patch 1 — `src/modules/notifications/logic.js` : `AKTIONEN_REGISTRY` (remplacement d'UNE ligne, sans insertion)

À poser APRÈS le patch 1 de `docs/tagesbericht/B4-APP-PATCH.md`, sur la même ligne physique (fermeture de l'entrée qui précède `};`).

avant (la ligne posée par B4, se terminant par) :
```js
tagesbericht_weitergabe_entschieden: [{ key: "open", label: "Öffnen", kind: "nav", prim: true }],
```
après (même ligne, suffixe ajouté) :
```js
tagesbericht_weitergabe_entschieden: [{ key: "open", label: "Öffnen", kind: "nav", prim: true }], tagesbericht_zielgespraech: [{ key: "open", label: "Zielgespräch öffnen", kind: "nav", prim: true }],
```
Même réserve que B4 : si le geste `nav` du registre n'hérite pas de `n.ziel`, ne pas poser — le repli « Öffnen » fait déjà le travail.

## Patch 2 — le Termin du fil à deux (facultatif, aucune table neuve)

Le serveur E4 garde seulement une **référence** opaque `termin_ref` (`[A-Za-z0-9_:.-]{1,80}`), posée par `planen` ou `verschieben`. Le Termin lui-même reste celui de Team Dispo, `public.dispo_chat_termin_anlegen(p_faden, p_id, p_titel, p_beginn, p_ort)` sur le fil `dispo:dm:<a>:<b>` (ids triés), titre **neutre et fixe** « Zielgespräch », jamais un contenu — exactement le patch 3 de B4 (affichage des Termine du fil direct dans `KommTeam.jsx`). Quand ce patch B4 est posé, le porteur du jeton peut ajouter dans `ZielgespraecheTeam.jsx` (fichier du module, lot suivant) l'appel `dispo_chat_termin_anlegen` puis `verschieben { termin_ref }` ; E4 ne le fait pas tant que les Termine du fil direct ne s'affichent nulle part.

## Contrôle après pose
- Clés AUS : aucune cloche `tb:zg*` ne naît (les RPC refusent).
- Clés AN : planen → une ligne « Zielgespräch am JJ.MM.AAAA » chez la personne ; freigeben → « Zielgespräch: Vorbereitung freigegeben » chez la GF ; abschließen → « Zielgespräch: Protokoll zur Bestätigung » ; jamais l'Admin, jamais un texte du protocole.
- Banc serveur : `src/modules/tagesbericht/__tests__/zielgespraech-pglite.test.js` (② ⑤ ⑥).
