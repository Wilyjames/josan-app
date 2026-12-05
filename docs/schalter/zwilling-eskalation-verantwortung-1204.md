# Schalter `zwilling:eskalation_verantwortung_1204` — Verantwortliche Funktion je Ablauf (Stufe « Leitung » der Eskalation), Los T17

04.12.2026, M10-A13 (Los T17, Branche `m10/a-t17-eskalation-1204`, Basis prod `ecb654f141` + Los G2 `m10/zw-eskalation-1204` @`70b43c430d`).
Migration `20261204201320_netz_verantwortung.sql` (Nummer 20261204201320, Ersatz für 20261204201400 — Entscheidung M10 Nr. 16, von M3 beim GO zu bestätigen), Inverse
`supabase/rollback/20261204201320_netz_verantwortung_inverse.sql` (nie automatisch). Standard AUS (Schlüssel fehlt).
Schlüssel **Server und Client** (`read_from`); nur der Wert « an » schaltet ein, und nur zusammen mit `zwilling:eskalation_1204`
(Los G2; der Zwilling bekommt die Verteilung nur über `verlauf.eskalation`) und `tagesbericht:netz`.

## Was der Schalter tut
Gestern läutet die Stufe 3 der Eskalation (« Leitung ») bei **einer** globalen Funktion (`leitung_funktion`, Standard
`einsatzleitung`) für **alle** Abläufe, Lohn und Geld eingeschlossen (Analyse Verteilung 04.12 §10, Entscheidung M10 Nr. 6).
Unter AN hat jeder Ablauf eine **verantwortliche Funktion** R (oder keine). Für einen Schritt des Ablaufs, den die Funktion F trägt:
- keine verantwortliche Funktion (oder archiviert): wie gestern (`leitung_funktion`);
- R ≠ F: der Träger des Tages von R;
- R = F (der verspätete Schritt gehört der verantwortlichen Funktion selbst): die Geschäftsführung.

Alles andere wie gestern: dieselbe Geste « erinnern » (sie **läutet**, verschiebt keinen Träger, führt nichts aus), dieselbe Stufe
des Netzes (`netz_motor_stufe`: Lohn / Geld / Schutz ≤ 1, ein Mensch entscheidet), dieselben Obergrenzen. Keine Lohntabelle wird gelesen.

## Weißliste (Server; keine Wörter)
`netz_verantwortung_erlaubt(ablauf, klasse)` mit klasse = `netz_eskalation_schutz(ablauf, 0)` (der geltende Richter
`netz_reglage_schutz`, gelesen, nie verändert):
- Ablauf auf ALLEN Schritten ausdrücklich « frei »: jede nicht archivierte Funktion;
- sonst (paie, geld, kunde, extra, neu, unbekannt, ohne_freigabe … auf EINEM Schritt): nur eine Funktion, die schon einen Schritt
  DIESES Ablaufs trägt (« was zum Lohn geht, bleibt beim Lohn »).
Abgelehnt: 22023 « Nicht freigegeben … ein Mensch entscheidet » — beim Übernehmen und beim Zurücksetzen. Die Karte bietet NUR die
Funktionen dieser Liste an (`netz_verantwortung_lesen().ablaeufe[].erlaubt`) und lehnt nur nach ihr ab, nie nach Wörtern.

## Motor — die drei Zeilen « -- lot T17 » (NICHT in dieser Migration)
`netz_motor_ticken` (Los A5) und `netz_motor_ausfuehren` (Los A14) werden von diesem Los **nicht** umdefiniert. Ihre Eigentümer bzw.
die Integration (A1) fügen diese drei Zeilen wörtlich ein (Text und Anker: `src/lib/zwilling/__tests__/_verantwortung-motor.js`,
`MOTOR_ZEILEN`; die Bänke setzen sie dort selbst auf den geltenden Körper):
1. `netz_motor_ticken`, NACH der Ankerzeile:

```sql
      v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);
```

   einzufügende Zeile (wörtlich):

```sql
      if v_palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, r.funktion_id, v_heute, v_vorab); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (clé AUS ou rien de réglé : v_vorab tel quel) (hier : —)
```

2. `netz_motor_ticken`, VOR der Ankerzeile:

```sql
          v_einheit := case when r.aktion = 'erinnern' and r.palier = 4 then least(1, cardinality(v_vorab)) else cardinality(v_vorab) end;
```

   einzufügende Zeile (wörtlich):

```sql
          if r.aktion = 'erinnern' and r.palier = 3 then v_vorab := public.netz_verantwortung_empfaenger(r.ablauf_id, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id), v_heute, v_vorab); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (hier : —)
```

3. `netz_motor_ausfuehren`, NACH der Ankerzeile:

```sql
      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);
```

   einzufügende Zeile (wörtlich):

```sql
      if a.palier = 3 then v_empf := public.netz_verantwortung_empfaenger(a.ablauf_id, v.funktion_id, v_heute, v_empf); end if;   -- lot T17 : la fonction responsable de l'Ablauf au palier Leitung (hier : —)
```

`netz_verantwortung_empfaenger` gibt die Empfänger von gestern unverändert zurück, solange der Schlüssel AUS ist oder der Ablauf keine
verantwortliche Funktion hat. **Solange die Zeilen fehlen** (`netz_verantwortung_motor()` = false): Übernehmen / Zurücksetzen 55000,
`lesen().motor` = false (die Karte sagt « Der Motor liest die verantwortliche Funktion noch nicht »), der Zwilling bekommt nichts —
Zwilling und Motor weichen nie voneinander ab.

## Server (20261204201320)
- Tabellen `netz_eskalation_verantwortung` (ablauf_id, funktion_id | null, version, geaendert_am) und
  `netz_eskalation_verantwortung_versionen` (version, art anwenden | zurueck, ablauf_id, alt, neu, zurueck_auf, ergebnis, grund
  3–300, geaendert_am, geaendert_von) — RLS an, keine Policy, nur `service_role`; Klasse « system ».
- Intern (`service_role`): `netz_verantwortung_schalter / _motor / _an / _wer / _erlaubt / _ziel / _empfaenger / _marken`.
- RPC (authenticated + service_role, nie anon): `netz_verantwortung_lesen()`, `netz_verantwortung_anwenden(jsonb, text, int, jsonb)`,
  `netz_verantwortung_zurueck(int, text)` — 55000 (Schlüssel AUS) zuerst, 42501 (nicht die Leitung), Grund 22023, 55000 (Motor ohne
  Zeilen), geschlossene Form `{ art: "eskalation_verantwortung", ablauf_id, funktion_id | null }` 22023, ohne Simulation 55000,
  Weißliste 22023, PT409 (inzwischen geändert), unverändert 22023.
- **Umdefiniert:** `netz_eskalation_ketten()` = Körper von **20261204100050** (Los G2) Byte für Byte + EINE Zeile « -- lot T17 »
  (`v := v || public.netz_verantwortung_marken();`). Marken: `"@verantwortung": { ablauf: funktion }` (liest der Zwilling) und
  `"<ablauf>#verantwortung": funktion` (für den Cache-Schlüssel des Rejeus je Ablauf). AUS / ohne Zeilen / nichts eingestellt: `'{}'` —
  die Antwort von gestern. Der Motor liest `v_ketten -> 'ablauf#nr'` (nr ganzzahlig): die Marken stören ihn nicht.
- `search_path ''`, SECURITY DEFINER, 0 DELETE.

## Zwilling
`reglerSimulation.js` (`verantwortungVon`, `leitungZiel`) und `reglerSimulationSchnell.js` (importiert, **ein** Code): Empfänger,
Rolle (`traeger:<R>` / `gf`), Zahl (GF: `gf_anzahl`, wie `cardinality` im Motor), Obergrenze je Empfänger und Tag; eine Stufe 3 an
die GF zählt in der Zusammenfassung als GF-Glocke. Ohne die Marke (Schlüssel AUS, jede Antwort von gestern): kein Code-Pfad ändert sich.

## Client — Karte « 🧭 Eskalation: Kette und verantwortliche Funktion »
Im Cockpit (`NetzCockpit.jsx`: 1 Import + 1 Montage, nach der Karte des Loses R), Leitung + Steuerung + Los R + diese Schlüssel.
Eingeklappt: nichts gelesen. Geöffnet: `netz_zwilling_verlauf(28)` + `netz_verantwortung_lesen()` (je 1 Aufruf). « Was ändern? »:
- **Verantwortliche Funktion (Stufe Leitung)**: Ablauf, Funktion (nur « Standard (wie bisher) » + Weißliste), « Gilt jetzt »,
  Simulieren (Worker, **0 Aufruf**: Gesten, Glocken der Stufe Leitung je Empfänger vorher → nachher), Grund, **Übernehmen** (1 Aufruf),
  Verwerfen (0), Versionen mit **Zurücksetzen** (1 Aufruf). Motor ohne Zeilen: kein Übernehmen, kein Zurücksetzen.
- **Eskalationskette** (Antwort M3 auf G2-Frage 1): die Kette eines Schritts oder Ablaufs von Hand — die Teil-Komponente des Loses G2
  (`EskalationKetteTeil.jsx`, unverändert; Richter des Servers je Schritt).
Dateien: `zwillingEskalationVerantwortung.js` (Schlüssel, Dépôt), `eskalationVerantwortung.js` (rein), `components/EskalationVerantwortungKarte.jsx`.

## AUS
Die drei RPC antworten 55000 vor jedem Lesen; nichts wird geschrieben; `netz_eskalation_ketten()` antwortet wie gestern; Motor und
Zwilling tun, was sie gestern taten; die Karte wird nicht montiert, nichts gelesen (md5 des Cockpits = Basis).

## AN — Kontrolle
1. G2-Schlüssel AN, drei Motorzeilen gesetzt (`select public.netz_verantwortung_motor()` = true), dann dieser Schlüssel AN.
2. Karte öffnen: geschützter Ablauf → nur Funktionen seines Kreises; Simulieren = 0 Schreiben.
3. Ein Übernehmen (Testablauf) → 1 Zeile in `netz_eskalation_verantwortung_versionen`; `netz_eskalation_ketten()` trägt die Marke;
   Zurücksetzen → neue Version. cmp Lohn vorher / nachher identisch (keine Lohnberechnung berührt).

## Zurück
Schlüssel AUS (sofort: alles wie gestern; die Tabellen wirken nicht). Inverse: verweigert 55000 unter dem Schlüssel und solange der
Motor `netz_verantwortung_empfaenger` noch aufruft (zuerst die drei Zeilen entfernen); setzt `netz_eskalation_ketten()` auf 100050
Byte für Byte zurück, entfernt die 11 Funktionen; die Tabellen bleiben (wer, wann, warum). 0 DELETE.

## Bänke
- `src/lib/zwilling/__tests__/zwilling-verantwortung-1204-gleich-pglite.test.js` — Motor (PGlite, mit den drei Zeilen) = alter = schneller Zwilling.
- `src/modules/tagesbericht/__tests__/netz-verantwortung-1204-pglite.test.js` — Server: AUS, Motor ohne Zeilen, Weißliste, Formen, PT409, Versionen, Inverse, Rechte.
- `src/modules/tagesbericht/__tests__/zwilling-verantwortung-1204-karte.test.jsx` — Karte und reine Regeln (Weißliste, keine Wörter).
- `src/modules/tagesbericht/__tests__/zwilling-verantwortung-1204-aus.test.jsx` — AUS Byte für Byte (SSR des Cockpits, md5 der Basis 4138fecc75).

## Abweichungen, offen
- Beim LESEN (Motor, Zwilling) wird die Weißliste nicht erneut geprüft (der Richter je Ablauf kostete in `netz_eskalation_ketten()`
  jede Tranche ~0,4 s; G2 liegt schon nahe 1 s). Ändert sich die Klasse eines Ablaufs nach dem Übernehmen, bleibt die Funktion bis zur
  nächsten Geste der Leitung — sie **erinnert** nur, ändert keine Stufe.
- Die Stufe 3, die an die GF geht, zählt im Motor `cardinality` Einheiten (die Zeile `v_einheit` behandelt nur die Stufe 4 als eine
  Einheit); der Zwilling zählt genauso.
- Vorschlag `audit_probe → qm` (Verteilung): `qm` trägt dort keinen Schritt — nur annehmbar, wenn der Richter `audit_probe` « frei » einstuft.
