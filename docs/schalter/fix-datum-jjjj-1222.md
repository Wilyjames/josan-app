# fix:datum_jjjj_1222 — Datum überall als TT.MM.JJJJ (vierstelliges Jahr) statt « 21.12.26 »

**Clé** : `read_from["fix:datum_jjjj_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture en base, aucun réseau. AFFICHAGE SEUL : `src/lib/dates.js` (`DATUM_JJJJ`, `datumJjjjAn`, `jahrStelle`), relue au
plus une fois par seconde (comme `fix:dates_berlin_cache_1220`). Lot C2-CSS-RESSOURCEN P4 (compte 2, 22.12.2026), demande de
COORD2 (« dates Mo 21.12.26 dans Material : année sur 4 chiffres, TT.MM.JJJJ, règle de la maison, dans tous les écrans »).

**Profil** : alle Profile, alle Seiten, die `dateLabel()` zeigen (Material « Baustellen-Tage » und Tageswahl,
Wochenplan, Kraftstoff, Fuhrpark, LN, Verwaltung …). Kein neues Recht, kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (nur die Schreibweise des Jahres)

| Vorher | AN |
|---|---|
| `dateLabel()` : « 21.12.26 » (Material : « Mo 21.12.26 · Di 22.12.26 ») | « 21.12.2026 » (« Mo 21.12.2026 · Di 22.12.2026 ») |

**Unverändert** : `weekLabel()` (« KW 52 · 21.12-27.12.26 », Bereich im Wochenwähler) — gemessen bei 390 : mit vierstelligem
Jahr wird er abgeschnitten (« 27.12.20… ») ; die KW nennt die Woche eindeutig. Ebenso `weekTagFor()` — die gespeicherte Wochenkennung (« 21.12-27.12.26 ») ist ein DATENschlüssel, keine Anzeige ;
sie bleibt Byte für Byte gleich (banc ③). Kein Datum wird anders gelesen oder gespeichert.

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : au plus une seconde après, chaque date reprend « 21.12.26 » ;
`dateLabel`, `weekLabel` et `jahrStelle` rendent exactement la chaîne d'hier (banc ①). Rien n'est écrit en base : aucune donnée,
aucun stockage, aucune migration à défaire.

Valeurs par défaut : aucune valeur à poser (source : `src/lib/dates.js`).

## À allumer avec
Seule. Indépendante des clés CSS `css:v2_*_1222`.

## Fichiers
- `src/lib/dates.js` — clé, `jahrStelle()`, `dateLabel()` (deux formateurs gardés : « dateLabel » et « dateLabelJJJJ »).
- Non touchés (signalé) : `src/modules/datencenter/components/{DokumentFiche,DatencenterView,DokumentWaehler}.jsx` et
  `src/modules/chat/components/DispoPosteingang.jsx` écrivent leur propre `year: "2-digit"` ; `DatencenterView.jsx` et
  `DispoPosteingang.jsx` sont figés par les gardes de `fix:dossier_audit_3_1219` (chaque ligne changée doit porter cette clé).
  `jahrStelle()` est exportée pour eux : un lot qui lève ces gardes peut les brancher en une ligne chacun.

## Bancs
- `src/lib/__tests__/datum-jjjj-1222.test.js` : ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) = hier, sur une
  série de dates, UTC et Berlin ; ② AN = TT.MM.JJJJ (dateLabel, Intl via jahrStelle ; weekLabel inchangé) ; ③ `weekTagFor` inchangé ;
  ④ `jahrStelle()` suit la clé.
- Vraie app (scripts/c2-css-ressourcen/releve.mjs, banc PGlite, données inventées) : Material, Kraftstoff, Unterkunft, Wochenplan
  à 390 / 1280 AN : 0 erreur, 0 défilement en largeur.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
