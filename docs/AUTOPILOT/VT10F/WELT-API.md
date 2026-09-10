# VT10F — WELT-API (comment un autre banc importe le monde)

```js
import { weltBauen, DATENSATZ, KALENDER, PHASEN, phaseBis, AKTEURE, alsAkteur,
  baustelleName, baustelleVon, maVon, stammdatenLesenNorm, stammdatenBauen,
  rechnungenSchreiben, NACHWEIS_KEY, FINANZ_KEY } from "../welt/welt.js";
import { kalenderSpielen, kalenderEntfalten, torenNeuSetzen, IST_KEY } from "../welt/kalender.js";

vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });   // le temps est PILOTÉ
await weltBauen();                    // le SOL, idempotent (vide MEM, démo locale)
await kalenderSpielen("2026-10-11");  // le MOUVEMENT, par les portes, jour par jour
```

`weltBauen()` rend `{ ids, akteure, datensatz, kalender, phasen }` et pose le STOCK (Stammdaten,
dossiers Pflicht, congés, 3 Fahrzeuge, 2 Unterkünfte, inventaire Material, Kosten saisies,
Rechnungen B01–B03, Lohnkonfig, AZK Vormonat). `kalenderSpielen(bis)` pose le MOUVEMENT : plan,
Bestätigung, Durchführung, Ist, Krank/Urlaub/UP, Büro, matériel, carburant, parc, Abzüge, **et la
Rechnung de B04**.

## Les ids disponibles
- **Mitarbeiter** `t01 … t06` — `maVon("t01" | "T01" | "T01 Adrian Kessler")` rend la fiche.
  T01 DE/Sakra · T02 FR/Fahrer · T03 EN/Büro+Baustelle · T04 TR/Offline (Teilzeit) ·
  T05 PL/Material-Fahrzeug · T06 RO/Dokument-Abwesenheit.
- **Baustellen** `B01 … B04` — `baustelleName("B01")` → `"VT10F-B01 Frankfurt"` (nom complet et
  A-Nummer marchent aussi). Erlös 20 000 / 15 000 / 9 000 / 8 000.
- **Profile** (15) — `AKTEURE.master · gf · teamleiter · einsatzleiter · lohn · verwaltung ·
  material · fuhrpark · kraftstoff · unterkunft · fahrgemeinschaft · statistiker · lnb ·
  projektmanager · sakra`, plus `AKTEURE.ma.t01 … t06` (le Mitarbeiter sous son nom). Toute
  écriture : `alsAkteur(AKTEURE.x, () => repository.porte(...))`.
- **Fahrzeuge / Unterkünfte / Artikel** — `DATENSATZ.fahrzeuge`, `.unterkuenfte`,
  `.material.artikel` ; les ids réellement frappés sont dans `weltBauen().ids`.

## Avancer le temps par phase
`PHASEN` = P1 SETUP 21–24.09 · P2 MITARBEITER 25–29.09 · P3 CASCADES 30.09–03.10 · P4 WIRTSCHAFT
04–08.10 · P5 FINAL 09–11.10. `kalenderSpielen(phaseBis("P3"))` arrête le monde au 03.10 : B04 y
est encore **unvollständig** (`erloesFehlt: true`, `defizit: false`) ; sa Rechnung tombe le 09.10.
Rejouer une phase = `weltBauen()` puis `kalenderSpielen(...)`.

## Trois pièges
1. `abgeleiteteKosten({ … })` **exige `bisMonat: "2026-10"`** — sans lui `kostenAusUnterkunft` rend
   `[]`, et les 2 400 € d'Unterkunft manquent (Kosten 33 600 au lieu de 36 000).
2. Après un reset de MEM sans rejeu : `torenNeuSetzen()`, sinon toute Schicht est « nicht bestätigt ».
3. Écrire par les PORTES. Seules écritures directes, NOMMÉES : `FINANZ_KEY` (la GARDE
   `rechnungZeitraumSetzen` d'abord), `NACHWEIS_KEY`, `IST_KEY`. Oracle : `welt/orakel.json`.
