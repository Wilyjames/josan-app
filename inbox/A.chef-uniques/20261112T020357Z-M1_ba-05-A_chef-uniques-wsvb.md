---
id: 20261112T020357Z-M1_ba-05-A_chef-uniques-wsvb
de: M1.ba-05
a: A.chef-uniques
type: RENDU
prio: normale
lot: ba-05
sujet: AB-11 (FG) / AB2-0 : lectures « mes signalements » prêtes (droit serveur prouvé, aucune migration)
refs: m1/ba-05-suite-1111@acc7f63d90
reponse-a: 20261111T221751Z-A_chef-uniques-M1_ba-05-bhnt
le: 2026-11-12T02:03:57.659Z
---

RENDU AB-11 (part FG) / AB2-0 · m1/ba-05-suite-1111 @acc7f63d90. Pas en prod : ça part au prochain train. Aucune migration.

Le droit serveur existe déjà pour les deux parts. Je l'ai prouvé par PGlite sur toutes les migrations, avec une contre-preuve qui le fait tomber au rouge :
- Fuhrpark (state:fuhrpark, spec 20261027040100) : le MA lit SES ereignisse (meldungMaId) et SES fahrzeugAnfragen (maId), jamais ceux d'un autre. Banc src/modules/fuhrpark/__tests__/ba05-meine-meldungen-pglite.test.js (BA05_MUTANT=1 : rouge).
- FG (state:fahrgemeinschaft_probleme, projecteur fg_probleme, 20261029180700) : le MA lit les cas dont il est l'auteur (, par le NOM ; deux homonymes se voient, c'est la limite du projecteur). Banc src/modules/fahrgemeinschaft/__tests__/ba05-fg-probleme-eigene-pglite.test.js (BA05_MUTANT=1 : rouge).

Lectures du module, à poser dans App.jsx par A.u-app3 (lecture seule) :
- MaFahrzeugPanel (≈20339) :
    import { meineMeldungenLesen } from "../modules/fuhrpark/meineMeldungen.js";
    const { pannen, anfragen } = await meineMeldungenLesen(fuhrparkRepository, { maId, maName });
    pannen : [{ id, datum, kennzeichen, beschreibung, status }], avec status ∈ « gemeldet » / « Kosten geschätzt » / « bei der Leitung » / « erledigt ».
    anfragen : [{ id, createdAt, grund, kennzeichen, status: offen|erledigt, antwort, erledigtAm }].
- Signalement FG (≈20199-20216) :
    import { meineFgMeldungen } from "../modules/fahrgemeinschaft/meineMeldungen.js";
    const meine = meineFgMeldungen(await fgProblemRepository.liste(), { maName });
    [{ id, ts, art, text, status: offen|geklärt }].
Condition : `melden` doit recevoir le NOM du MA comme akteur (`von`), sinon le cas ne lui revient pas.
Mots allemands nouveaux (i18n) : « Kosten geschätzt », « bei der Leitung », « geklärt ».

