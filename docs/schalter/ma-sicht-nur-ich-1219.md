# `ma:sicht_nur_ich_1219` — un Mitarbeiter ne voit que lui-même, aussi quand un collègue porte son nom

**Profil** : nur der Mitarbeiter (mitarbeiter) in seiner App — „Mein Zwilling“ (Band und Schublade), „Dein Stand“, „Heute“, „Mein Plan“, „Deine Lage“, der Assistent, Tank — sieht nur seine eigenen Schichten, Anträge, seine eigene Unterkunft, sein Fahrzeug und seine eigene Fahrgemeinschaft, auch wenn ein Kollege denselben Namen trägt.

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`. Lecteur : `src/modules/maHeute/nurIch1219.js#nurIchAn`
  (`schalterAn("ma:sicht_nur_ich_1219") === true` : « an » strict ; absente, « aus », « AN », `true` → AUS).
* **AUS par défaut** = le comportement d'aujourd'hui, à l'octet : chaque fonction de `nurIch1219.js` rend son entrée telle
  quelle (même référence).
* Lot I156 (C2-SICHT-MA-HORS-V2, compte 2, 19.12.2026). Rapport : `docs/plan-1217/compte2/audit/SICHT-MA-HORS-V2.md`.
  Décision C1 (19.12, 05:18Z) : une seule clé. `fix:ma_nur_id_1219` (I157) est abandonnée ; son périmètre (assistant, Heute,
  MaPlan, Lage/ICS) est fondu ici par I157c, avec les mêmes fonctions de `nurIch1219.js`.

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
Décision C1 (19.12, 05:24Z) : une ligne n'est au compte que si elle porte un id **et** que c'est celui du compte. Une ligne
**sans id n'est jamais lue par le nom** : elle est exclue de la vue MA. Un compte sans id ne se voit rien attribuer.
Le bureau (chefin, Einsatzleitung, Teamleiter ; `quellen.js` sous `sicht: "buero"`) lit exactement la même chose que sous AUS.

* `meineId(ligne, compte)` : la règle ci-dessus ; `fremdeId` = son contraire.
* `eigeneEinsaetze` : ne garde que les lignes au compte — `nextShifts` (bande Zwilling, Dein Stand, Deine Lage/ICS via
  `homonymRestMaId.js`), listes `faellige` / `geaenderte` / `abgelehnte` (quellen.js).
* `quellen.js` (vue MA) : Anträge, Schichten bestätigt, Zeiten ohne Ist, Material-Verluste, Unterkunft, Kraftstoff-Abzüge
  passent par `meineId` au lieu de `istPerson` (repli au nom, kette.js).
* `eigeneUnterkuenfte` : avant `maUnterkunftAm`, seules les Belegungen à l'id du compte restent.
* `eigeneFahrgemeinschaften` et `maHeute/logic.js#fgDerSchicht` : la place du compte, par son id seul.
* `eigenesFahrzeug` (Dein Stand) : le véhicule attribué à l'id, ou repris par un protocole qui porte cet id ; un protocole sans id
  n'est plus reconnu au nom.
* Assistent (`gruppe-betrieb.js` : meine_schicht, meine_antraege, pour `drole` vide) : ses Schichten et Anträge par l'id seul ;
  sans id : « Ich weiß nicht, welche Mitarbeiter-Akte zu dir gehört. »
* Heute (`maHeute/logic.js` : `meineSchicht`, `ohneHomonymSchichten`) et Mein Plan (`MaPlan.jsx` l. 206 `eins`, l. 337
  `upcoming`) : la case est au compte par son id seul.
* `fremderEinsatz` : `useMeineSchichten(name, sd, meId)` (Tank) ne propose que les Schichten à l'id du compte.
* `ficheDesEinsatzes` : `planFahrten` (servi aussi au Leitstand) rattache une case avec id à cette fiche seule ; une case SANS id
  garde le nom (le bureau n'a pas d'autre indice) — côté MA, elle n'est plus proposée par `useMeineSchichten`.

Aucune lecture de plus, aucune écriture. Limites (zones interdites, non touchées) : Material au nom (`material/logic.js`, `ma-design/kopfLogik.js`) ; « Verbrauch meine Woche » (`zeileDesMitarbeiters`, id OU nom) reste à mesurer.

**R-MA1 (V2-MZ, 19.12, verdict MA de TERRAIN)** : sous la clé, une semaine dont une case au nom du MA n'a pas de maId (ou un compte
sans maId) n'est pas attribuable : l'écran Heute (`WocheKarte`, `start.ma.woche`) dit « nicht gelesen » et « – » au lieu de
« 0 Schichten » et « frei » (`maHeute/logic.js#wocheMoSo` pose `ohneId` sur chaque jour) ; Josan « Mit wem arbeite ich… » /
« Wann ist meine nächste Schicht? » répond « Deine Schichten: nicht gelesen. », jamais « keine Schicht ». AUS : à l'octet
(banc `src/__tests__/c2-ma-rma-1219/rma-1219.test.jsx`, gold relevé sur le code d'avant).

**I157d (V2-MZ, 19.12, patchs 01/02 de besoins/I157d, ordre COORD 07:58Z)** : sous la clé, `istMeineSchicht`
(`einsatzsteuerung/meineSchicht.js`) ne rattache plus une case par le nom ; `alleSchichtenVon` (`bestaetigung/logic.js`) porte le
maId de chaque case et ne garde, pour un appelant avec maId, que ses cases ; `eigeneSchichtenVon` filtre la cloche, la confirmation
de la semaine et le cache optimiste (`repository.js`). La procuration du bureau (stellvertretend) est inchangée. Aucun affichage
dans `src/modules/v2/**`. AUS : à l'octet (banc `src/__tests__/c2-ma-nur-id-1219/i157d-1219.test.js`, `aus-gold.json` relevé
sur le code d'avant ; les modules de paie de la chaîne y sont remplacés par vi.mock, jamais chargés).

**Valeurs par défaut** : aucune valeur à régler — la clé n'a pas de paramètre (source : `nurIch1219.js`, règle M8 de
`maHeute/logic.js#meineSchicht`).

**Empfehlung: an** : sans elle, un homonyme prête sa Schicht, ses Anträge, son Unterkunft, son véhicule et sa Fahrgemeinschaft à
l'autre ; avec elle, une ligne sans id n'est plus montrée au Mitarbeiter (le bureau la voit comme avant).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La clé ne lit ni n'affiche aucune donnée de paie ni de projet.

**Rückweg** : remettre la clé à « aus » (ou la retirer) dans `app_config.read_from` : au prochain rendu, les quatre écrans sont
identiques à l'octet (banc Chromium, passe AUS : exactement les fuites figées d'avant). Rien n'est écrit en base, rien n'est à
défaire ; retrait complet : retirer `nurIch1219.js` et ses appels (MaZwilling, quellen, DeinStand, hooks, verbrauchSchaetzung, KraftstoffAnfrage,
gruppe-betrieb, maHeute/logic, homonymRestMaId, MaPlan).

## Bancs
* `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` : chaque réglage (PROD, C2, C2 + Tagesbericht, C2 + Dein
  Stand, C2 + Dein Stand « tout visible ») passe deux fois. Clé AUS, les fuites ci-dessus EXACTEMENT. Clé AN, aucune. 390/1280.
  ⑤ : le vrai KraftstoffPlanHinweis — son trajet 1,06 € ; la Schicht de l'homonyme : AUS 45,36 € (figé), AN plus rien.
* `scripts/c2-sicht-ma-hors-v2/nur-ich.test.mjs` : AUS = même référence ; règle de l'id (ligne sans id exclue, véhicule).
* `src/__tests__/c2-ma-nur-id-1219/ma-nur-id-1219.test.js` (10) : assistant, Heute, Lage, FG ; bureau AN = AUS à l'octet.
* `src/__tests__/t36/e1-maplan-gleicher-text.test.js` : les 3 lignes de MaPlan déclarées (`_i157-maplan.js`).
* `src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` : lecteur strict, fiche, index.

## Règle §2bis du compte 2 (complément I154d, 19.12.2026)
**Profil** : nur der Mitarbeiter, in seiner eigenen Ansicht (Mein Zwilling, Dein Stand); er sieht nur sich selbst. Disponent, Geschäftsführung und Administrator sehen keinen Unterschied.

**Rückweg** : Schlüssel auf AUS setzen (oder aus `app_config.read_from` entfernen) — die App ist beim nächsten Rendern wieder identisch (unverändert, wie vorher). Rien n'est écrit : keine Daten, keine Tabelle, keine Migration.

**Empfehlung: an** — sans elle, un compte voit la Schicht, l'Unterkunft et la Fahrgemeinschaft d'un homonyme (voir le tableau ci-dessus) ; AN, un Mitarbeiter ne voit que lui-même (règle M8).

**Standardwerte** : aucune valeur à régler. Source : `src/modules/maHeute/nurIch1219.js` (lecteur, `schalterAn(NUR_ICH_SCHALTER) === true`) et la règle M8 de `src/modules/maHeute/logic.js#meineSchicht`.

Lohn/Projekte : manuell, auf Wunsch des Chefs — cette clé ne lit ni n'écrit rien de la paie ni des projets.
