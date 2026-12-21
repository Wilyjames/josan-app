# fix:quellen_widerspruch_1219

**Clé** : `read_from["fix:quellen_widerspruch_1219"]` = "an", lue dans la carte passée par l'hôte (option `readFrom` de `zeit/widerspruch.js#widersprueche`). Livrée AUS.
**Profil** : jedes Profil, dem Quellen des Zwillings gezeigt werden (Lage, Vergleich) — heute ruft noch kein Bildschirm den Detektor auf.
**Rückweg** : clé absente, illisible ou différente de "an" → `widersprueche` rend [] et `mitWiderspruch` rend les mêmes objets : rien n'est marqué, l'app est celle d'avant ; banc ①. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Pourquoi** : CORRECTIONS-AUDIT A20 (DOSSIER 13-22) — aucun détecteur de sources contradictoires : `zeitachse.quelleBewerten` savait dire « widerspruch », mais rien ne posait `widerspruch`.

**Ce que fait la clé** (nouveau `src/modules/v2/zeit/widerspruch.js`) :
- `widersprueche(lesungen)` : pour chaque fait lu par au moins deux sources, deux valeurs différentes (tolérance pour un nombre) → un constat avec **les deux sources, leur valeur et leur heure de lecture** (« Stand 09:00 » le jour même, sinon la date ; inconnue → « Stand nicht gemessen ») ; ni choix silencieux, ni moyenne ; la dernière lecture de chaque source compte ;
- `widerspruchText` : « Widerspruch · <Gegenstand>: 4 (Einsatztabelle, Stand 10:30) ≠ 6 (Wochenplan, Stand 09:00) · Abgleich nötig » ;
- `mitWiderspruch(quellen, befunde)` : les sources en cause reçoivent `widerspruch: true` → quelleBewerten « widerspruch » → la conclusion qui en dépend est « ausgesetzt » (13.3).
- Une lecture sans valeur n'est pas une contradiction (« nicht gelesen ») ; une source protégée (`erlaubt: false`) n'est jamais comparée ni nommée.

**Branché dans la Lage (A42, 19.12)** : `src/modules/v2/quellen/widerspruchLage.js` compare, pour aujourd'hui et les 13 jours suivants, « telle personne, tel jour » dans deux sources DÉJÀ CHARGÉES (appStand, aucune requête) : le Wochenplan (`weeks`, « eingeteilt ») et les Abwesenheiten (`antraege`, juge sans paie `abwesendAm` : « abwesend », jamais le motif), chacune avec son heure de lecture (`appStandZeiten`). Un désaccord → le bandeau `quellen/WiderspruchBand.jsx` sous le bandeau des sources : « Widerspruch · Anna Beispiel · 22.12.2026: abwesend (Abwesenheiten, Stand 09:15) ≠ eingeteilt (Wochenplan, Stand 07:30) · Abgleich nötig », puis « Schicht <Baustelle · Tag> besetzt · ausgesetzt (…) » (règle 13.3). Sans le droit `antraege` (sicht.js), les Abwesenheiten sont protégées : jamais comparées ni nommées. Sans `plan` : rien. Au plus 5 constats, puis « + n weitere Widersprüche ». Hôte : `ansicht/lage/V2LageVoll.jsx`, 3 lignes complétées (import ; la Lage réelle reçoit `widerspruch` ; le bandeau rendu) — clé AUS : `lageWidersprueche` rend null, la clé `widerspruch` n'est pas posée, le bandeau ne rend rien.

**Ce que la clé ne fait PAS** : aucune lecture nouvelle, aucune écriture, aucune horloge ; aucun motif d'absence, aucune paie ; aucun fichier épinglé touché.

**Bancs** : `src/modules/v2/zeit/__tests__/a16-a20-quellen-1219.test.js` (A20 ①–④) ; `src/modules/v2/quellen/__tests__/widerspruch-lage-a42-1219.test.jsx` (A42 ①–⑤) ; `…/widerspruch-lage-a42-1219-chromium.test.js` (390 et 1280, clair et sombre, AUS).

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Empfehlung: an** — marque deux sources déjà chargées qui se contredisent (« telle personne, tel jour ») ; aucune lecture neuve, aucun motif, jamais la paie.
**À allumer avec** : `concept:v2_echte_daten_1217` (la Lage réelle).
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/zeit/widerspruch.js`, `quellen/widerspruchLage.js`).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
