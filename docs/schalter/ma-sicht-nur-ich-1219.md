# `ma:sicht_nur_ich_1219` — un Mitarbeiter ne voit que lui-même, aussi quand un collègue porte son nom

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = le comportement d'aujourd'hui, à l'octet : chaque fonction de `src/modules/maHeute/nurIch1219.js`
  rend son entrée telle quelle (même référence).
* Lot I156 (C2-SICHT-MA-HORS-V2, compte 2, 19.12.2026). Rapport : `docs/plan-1217/compte2/audit/SICHT-MA-HORS-V2.md`.

## Ce qui fuit (clé AUS)
Le banc Chromium `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` pose un HOMONYME : une autre fiche, même
nom que le compte. Trois écrans du Mitarbeiter cherchent la personne PAR LE NOM et montrent ce qui appartient à l'homonyme :

| Écran | Ce que le compte voit | D'où |
|---|---|---|
| Bande et tiroir « Mein Zwilling » (`raccord7/MaZwilling.jsx`, clé `zwilling:raccord_7_1213`, **AN en prod**) | « Nächste Schicht · Do 17.12. · Baustelle Ost » (la Schicht de l'homonyme) | `nextShifts(…, name)` l. 161 |
| idem, tiroir « Schicht bestätigen » | « 17.12.2026 · Baustelle Ost · Du bist dran · zu bestätigen » | `zwillingMa/quellen.js` : les listes de la porte de confirmation reprises sans contrôle d'id |
| « Dein Stand » (`maHeute/components/DeinStand.jsx`, clé `ma:zwilling_einfach_1213`, AUS en prod) | la Schicht de l'homonyme, son Unterkunft (« Pension Erfurt Mitte ») et, une fois la Schicht juste, sa Fahrgemeinschaft | `nextShifts` par le nom ; `maUnterkunftAm(…, name, …)` en repli ; `fgDerSchicht` (nom OU id) |

## Ce que fait la clé AN
La règle est celle de M8 (`maHeute/logic.js#meineSchicht`, clé `maheute:homonym_maid_1121`) : quand la ligne ET le compte
portent un id, **l'id seul décide** ; sans id d'un côté, le nom, comme avant.

* `eigeneEinsaetze` : retire de `nextShifts` (bande Zwilling, Dein Stand) et des listes `faellige` / `geaenderte` /
  `abgelehnte` (quellen.js) les Einsätze d'une autre fiche.
* `eigeneUnterkuenfte` : retire, avant `maUnterkunftAm`, les Belegungen d'une autre fiche.
* `eigeneFahrgemeinschaften` : ne garde que les Fahrgemeinschaften où le compte est par son id (ou par son nom sur une place
  sans id).

Une ligne sans id n'est jamais retirée. Sans id du compte, rien ne change. Aucune lecture de plus, aucune écriture, aucune
paie. Limite : l'en-tête de Heute (`ma-design/MaHeute.jsx`, zone interdite au lot) n'est pas branché ; il suit déjà la règle
M8 sous `maheute:homonym_maid_1121` + `mae:client`.

## Retour (Rückweg)
Mettre la clé sur AUS (ou la retirer) dans `app_config.read_from` : au prochain rendu, les écrans d'avant. Rien n'est écrit.

## Bancs
* `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` : chaque réglage (PROD, C2, C2 + Tagesbericht, C2 + Dein
  Stand, C2 + Dein Stand « tout visible ») passe deux fois. Clé AUS, les fuites ci-dessus EXACTEMENT. Clé AN, aucune. 390/1280.
* `scripts/c2-sicht-ma-hors-v2/nur-ich.test.mjs` : AUS = même référence ; règle de l'id.

## Règle §2bis du compte 2 (complément I154d, 19.12.2026)
**Profil** : nur der Mitarbeiter, in seiner eigenen Ansicht (Mein Zwilling, Dein Stand); er sieht nur sich selbst. Disponent, Geschäftsführung und Administrator sehen keinen Unterschied.

**Rückweg** : Schlüssel auf AUS setzen (oder aus `app_config.read_from` entfernen) — die App ist beim nächsten Rendern wieder identisch (unverändert, wie vorher). Rien n'est écrit : keine Daten, keine Tabelle, keine Migration.

**Empfehlung: an** — sans elle, un compte voit la Schicht, l'Unterkunft et la Fahrgemeinschaft d'un homonyme (voir le tableau ci-dessus) ; AN, un Mitarbeiter ne voit que lui-même (règle M8).

**Standardwerte** : aucune valeur à régler. Source : `src/modules/maHeute/nurIch1219.js` (lecteur, `schalterAn(NUR_ICH_SCHALTER) === true`) et la règle M8 de `src/modules/maHeute/logic.js#meineSchicht`.

Lohn/Projekte : manuell, auf Wunsch des Chefs — cette clé ne lit ni n'écrit rien de la paie ni des projets.
