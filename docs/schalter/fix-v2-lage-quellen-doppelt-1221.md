# `fix:v2_lage_quellen_doppelt_1221` — Lage V2 : eine Quelle nicht mehr doppelt (« Fahrzeuge » und « fahrzeuge »)

**Clé** : `read_from["fix:v2_lage_quellen_doppelt_1221"] = "an"` — **livrée AUS** (absente). Client seulement : aucune migration,
aucune écriture, aucune lecture nouvelle. Lecteur pur : `src/modules/v2/ansicht/lage/quellenDoppelt1221.js`
(`quellenOhneDoppel`), appelé par `V2LageVoll.jsx` pour les sources du volet « Ausgewählte Entscheidung » et leur tampon.
K-LAGE-CSS, point à part (compte 3, 21.12.2026, base prod ffc286162c).

**Profil** : jedes Profil, das die vollständige Lage V2 sieht. Rechte unverändert.

**Empfehlung: an**

## Ursache

Die Ressourcen-Motoren hängen ihren INTERNEN Schlüssel klein geschrieben an die Quellen der App an, die sie schon bekommen :
`src/modules/v2/ressourcen/fahrzeug.js:94` `{ ...quellen, fahrzeuge }` erhält bereits « Fahrzeuge » (`anschluss/lesen.js:137`).
Gleiches Muster : `betten.js:80` (unterkuenfte ↔ « Unterkünfte »), `material.js:79` (artikel ↔ « Material »), `buero.js:47`
(vertretungsplan ↔ « Vertretungsplan »). Das Verdikt trägt so zwei Einträge für EINE Quelle ; die rechte Spalte zeigte
« Fahrzeuge: gelesen » und « fahrzeuge: gelesen ».

## Was die Clé AN ändert

- Der interne Schlüssel wird unter dem Namen der App-Quelle gezeigt ; gibt es beide, nur EIN Eintrag.
- « gelesen » nur, wenn BEIDE gelesen sind : eine nicht gelesene Quelle wird nie versteckt.
- Der Vertrag der Motoren und der Verdikte bleibt unverändert (nur die Anzeige der Lage).

**Rückweg** : Clé absent ou ≠ « an » → `quellenOhneDoppel` rend le même tableau (même objet) : l'écran à l'octet.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien de la paie n'est lu.

**Banc** : `src/modules/v2/ansicht/lage/__tests__/lage-seite-1221.test.jsx` ③ (et le banc Chromium : 11 sources, « Fahrzeuge » une fois).
