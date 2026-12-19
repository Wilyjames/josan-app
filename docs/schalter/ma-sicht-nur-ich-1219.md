# `ma:sicht_nur_ich_1219` — un Mitarbeiter ne voit que lui-même, aussi quand un collègue porte son nom

**Profil** : nur der Mitarbeiter (mitarbeiter) in seiner App — „Mein Zwilling“ (Band und Schublade), „Dein Stand“ — sieht nur seine eigenen Schichten, seine eigene Unterkunft und seine eigene Fahrgemeinschaft, auch wenn ein Kollege denselben Namen trägt.

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`. Lecteur : `src/modules/maHeute/nurIch1219.js#nurIchAn`
  (`schalterAn("ma:sicht_nur_ich_1219") === true` : « an » strict ; absente, « aus », « AN », `true` → AUS).
* **AUS par défaut** = le comportement d'aujourd'hui, à l'octet : chaque fonction de `nurIch1219.js` rend son entrée telle
  quelle (même référence).
* Lot I156 (C2-SICHT-MA-HORS-V2, compte 2, 19.12.2026). Rapport : `docs/plan-1217/compte2/audit/SICHT-MA-HORS-V2.md`.
  Famille voisine, sans recouvrement : `fix:ma_nur_id_1219` (I157 : assistant, Heute, MaPlan, Lage/ICS).

## Ce qui fuit (clé AUS)
Le banc Chromium `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` pose un HOMONYME : une autre fiche, même
nom que le compte. Quatre écrans du Mitarbeiter cherchent la personne PAR LE NOM et montrent ce qui appartient à l'homonyme :

| Écran | Ce que le compte voit | D'où |
|---|---|---|
| Bande et tiroir « Mein Zwilling » (`raccord7/MaZwilling.jsx`, clé `zwilling:raccord_7_1213`, **AN en prod**) | « Nächste Schicht · Do 17.12. · Baustelle Ost » (la Schicht de l'homonyme) | `nextShifts(…, name)` |
| idem, tiroir « Schicht bestätigen » | « 17.12.2026 · Baustelle Ost · Du bist dran · zu bestätigen » | `zwillingMa/quellen.js` : `best.faellige / geaenderte / abgelehnte` repris sans contrôle d'id |
| « Dein Stand » (`maHeute/components/DeinStand.jsx`, clé `ma:zwilling_einfach_1213`, AUS en prod) | la Schicht, l'Unterkunft (« Pension Erfurt Mitte ») et, une fois la Schicht juste, la Fahrgemeinschaft de l'homonyme (« Mit Bruno Fremd ») | `nextShifts` par le nom ; `maUnterkunftAm(…, name, …)` en repli ; `fgDerSchicht` (nom OU id) |
| Tank, Kraftstoff-Anfrage (`KraftstoffAnfrage.jsx` → `KraftstoffPlanHinweis`, clé `zwilling:modul_verhalten_1213`, **AN en prod**) | la Schicht de l'homonyme proposée dans le formulaire, et « Geplanter Weg: 45,36 € » (son trajet Erfurt, 150 km) au lieu de 1,06 € | `kraftstoff/hooks.js#useMeineSchichten` (nom seul) ; `kraftstoff/verbrauchSchaetzung.js#planFahrten` (id OU nom : le trajet de l'homonyme rattaché à la ligne du compte) |

Le véhicule n'est pas touché : `fuhrpark/logic.js#istDieserMa` juge déjà par l'id quand les deux en portent un.

## Ce que fait la clé AN
La règle est celle de M8 (`maHeute/logic.js#meineSchicht`, clé `maheute:homonym_maid_1121`) : quand la ligne ET le compte
portent un id, **l'id seul décide** ; sans id d'un côté, le nom, comme avant.

* `eigeneEinsaetze` : retire de `nextShifts` (bande Zwilling, Dein Stand) et des listes `faellige` / `geaenderte` /
  `abgelehnte` (quellen.js) les Einsätze d'une autre fiche.
* `eigeneUnterkuenfte` : retire, avant `maUnterkunftAm`, les Belegungen d'une autre fiche.
* `eigeneFahrgemeinschaften` : ne garde que les Fahrgemeinschaften où le compte est par son id (ou par son nom sur une place
  sans id).
* `fremderEinsatz` : `useMeineSchichten(name, sd, meId)` ne propose plus la Schicht d'une autre fiche (KraftstoffAnfrage passe
  `me.id`).
* `ficheDesEinsatzes` : `planFahrten` rattache un Einsatz qui porte un id à cette fiche seule (sinon le nom, comme avant) — vaut
  pour toute liste de Mitarbeiter, Leitstand compris : une case avec id n'est plus prêtée à un homonyme.

Une ligne sans id n'est jamais retirée. Sans id du compte, rien ne change. Aucune lecture de plus, aucune écriture. Limite :
l'en-tête de Heute (`ma-design/MaHeute.jsx`) n'est pas branché ici (I157 et M8 le couvrent).

**Valeurs par défaut** : aucune valeur à régler — la clé n'a pas de paramètre (source : `nurIch1219.js`, règle M8 de
`maHeute/logic.js#meineSchicht`).

**Empfehlung: an** : sans elle, un homonyme prête sa Schicht, son Unterkunft et sa Fahrgemeinschaft à l'autre ; avec elle, rien
d'autre ne change (une ligne sans id reste lue au nom).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La clé ne lit ni n'affiche aucune donnée de paie ni de projet.

**Rückweg** : remettre la clé à « aus » (ou la retirer) dans `app_config.read_from` : au prochain rendu, les quatre écrans sont
identiques à l'octet (banc Chromium, passe AUS : exactement les fuites figées d'avant). Rien n'est écrit en base, rien n'est à
défaire ; retrait complet : retirer `nurIch1219.js` et ses appels (MaZwilling, quellen, DeinStand, hooks, verbrauchSchaetzung, KraftstoffAnfrage).

## Bancs
* `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` : chaque réglage (PROD, C2, C2 + Tagesbericht, C2 + Dein
  Stand, C2 + Dein Stand « tout visible ») passe deux fois. Clé AUS, les fuites ci-dessus EXACTEMENT. Clé AN, aucune. 390/1280.
  ⑤ : le vrai KraftstoffPlanHinweis — son trajet 1,06 € ; la Schicht de l'homonyme : AUS 45,36 € (figé), AN plus rien.
* `scripts/c2-sicht-ma-hors-v2/nur-ich.test.mjs` : AUS = même référence ; règle de l'id.
* `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` : lecteur strict, fiche, index.
