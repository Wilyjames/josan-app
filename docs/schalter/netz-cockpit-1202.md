# Schalter `netz:cockpit_1202` (Client) — das Cockpit der Abläufe

02.12.2026, M9, Los „netz-cockpit-1202“ (Wunsch der Eigentümerin, über M3: „L'écran de contrôle des Abläufe est trop
technique … même pour un bébé de 2 ans“ + Nachtrag „le plus explicatif possible“). **Keine Migration**, keine neue RPC,
keine neue Server-Einstellung. **Standard AUS** (fehlt in `read_from`).

## Was der Schlüssel tut
- **Client `netz:cockpit_1202`** (`netzCockpitAn()` in `src/modules/tagesbericht/schalter.js`, über `schalterAn`: nur „an“
  schaltet ein). Nur der Client liest ihn → **keine Zeile in `ETAT-CIBLE.json`** (Banc t12), Eintrag in `ETAT-CIBLE.md`.
- **AUS** (fehlt, „aus“, Karte unlesbar): der Reiter „Abläufe“ von gestern, **Byte für Byte** (Banc gegen den Abdruck von
  `35c22e004f`, `src/modules/tagesbericht/__tests__/fixtures/netz-cockpit-1202-aus.json`, inklusive `useId`), kein neuer Aufruf.
- **AN** (nur Leitung — der Team-Bildschirm wird nur für sie montiert, `leitung === true`): oben das **Cockpit**; der ganze
  Bildschirm von gestern bleibt unverändert und liegt **zugeklappt** unter „Expertenansicht“ (zugeklappt = nicht montiert,
  also auch keine Lesung der Expertenblöcke).

## Was das Cockpit zeigt (einfaches Deutsch, kurze Sätze, große Zahlen, ein Symbol je Karte)
1. **„Was ist das hier?“** — 3–4 Zeilen, zuklappbar; beim ersten Mal offen, danach zu. Gemerkt im Browser
   (`localStorage` `josan:netz-cockpit-1202:was`, jedes Lesen/Schreiben in try/catch; ohne Speicher geht es trotzdem).
   Darunter der Link **„Wie funktioniert das?“**: die Hausbox `Bestaetigen` mit 5 Punkten (Was, Wer, Wann, Was automatisch
   geht, Was bei dir bleibt), je mit Symbol.
2. **Statuszeile**, ein Satz, eine Farbe (Theme-Token):
   - grün „Das Netz arbeitet automatisch“ — `netz_echt_status`: `echt` UND `automatisch`;
   - orange „Das Netz arbeitet – es fragt dich vorher“ — echt, aber nicht automatisch (z. B. Standard auf 1);
   - orange „Testbetrieb – es passiert nichts von allein“ — nicht echt und die Entscheidung vom 02.12 nie angewendet;
   - grau „Pausiert“ — nicht echt, aber die Entscheidung (Version `anwenden` mit `wer`) wurde schon angewendet;
   - grau „Der Stand des Netzes ist gerade nicht lesbar“ — keine Lesung.
   Ohne `netz:echt_anwenden_1202` dient `netz_leitung_lesen().testmodus` als Ersatz.
   Darunter: „Heute erledigt: N · Wartet auf dich: N · Probleme: N“ (große Zahlen).
3. **„Wartet auf dich“** — je offene Entscheidung eine Karte: ein Satz („„Urlaubsantrag“ starten“, „An „…“ erinnern“), der
   Anlass in Worten, die Stufe in Worten („Fragt dich vorher“ / „Nur Lohn: immer du“), je ein Satz für Ja und Nein
   („Dann bekommt Disposition eine Erinnerung.“ / „Dann passiert nichts.“), zwei große Knöpfe ✅ „Ja, machen“, ✋ „Nein“.
4. **„Läuft gerade“** — je laufender Ablauf: Name, Balken n/m, „Heute bei: ‹Funktion›“, „Details“ (öffnet die
   Expertenansicht und scrollt zum Ablauf).
5. **„Probleme“** — nur was blockiert, je mit EINEM Knopf: Schritt wartet auf Weitergabe → „An ‹Funktion› weitergeben“;
   Schritt überfällig → „Details ansehen“; Schließen abgelehnt → „Nicht mehr verfolgen“ (mit Bestätigung); Lesefehler →
   „Erneut laden“.
6. **Steuerknöpfe** (mit Unterzeile) und **„So entscheidet das Netz“** (Automatisch / Fragt dich vorher / Nur Lohn: immer du,
   je mit Beispiel), einmal klein: „Lohn entscheidest immer du.“
7. Leerer Zustand: „Alles erledigt 🎉“.
Kein Name einer Person, keine technische Kennung (uuid, `pt_…`, `starten:…`, `:S31`, darf_3, „Stufe“) im DOM des Cockpits
(`ohneTechnik`, Banc).

## Knopf → bestehende RPC (gleiche Rechte: Leitung; der Server bleibt die Garde)
| Knopf | Aufruf (bestehend) | wie heute in |
|---|---|---|
| ✅ Ja (Vorschlag „starten“) | `gesten.starten(...)` (der bestehende Start) dann `tagesbericht_netz_vorschlag_entscheiden(p_id, 'angenommen')` | „Vorschläge des Netzes“ → Annehmen |
| ✅ Ja (Vorschlag melden/beenden) | `tagesbericht_netz_vorschlag_entscheiden(p_id, 'angenommen')` | idem |
| ✋ Nein (Vorschlag) | `tagesbericht_netz_vorschlag_entscheiden(p_id, 'verworfen')` | Verwerfen |
| ✅ Ja (Motor) | `netz_leitung_entscheiden(p_ref, 'ja')` (im Testmodus gesperrt, wie heute) | „Entscheidungen des Motors“ → Ausführen |
| ✋ Nein (Motor) | `netz_leitung_entscheiden(p_ref, 'nein')` | Ablehnen |
| Problem „Nicht mehr verfolgen“ | `netz_leitung_entscheiden(p_ref, 'nicht_mehr_verfolgen')` nach Bestätigung | idem |
| Problem „An … weitergeben“ | `gesten.leitungWeitergeben({ ketteId, nr, ich })` | „Laufende Abläufe“ → An … weitergeben |
| ⏸ Automatik pausieren | Bestätigung → `netz_steuerung_zurueck(p_version = jüngste Version mit testmodus=true ≠ aktuelle, p_grund = 'Im Cockpit pausiert')` | „Steuerung des Netzes“ → Zurücksetzen (Fiche netz-echt-anwenden-1202, „Rückweg“) |
| ▶ Automatik fortsetzen | **kein RPC**: Bestätigung erklärt den Probelauf → öffnet die Expertenansicht mit offener „Steuerung des Netzes“ | — |
| 🔍 Alles prüfen | öffnet die Expertenansicht, „Steuerung des Netzes“ und „Einstufung“ offen | Einstufung |
| 🛠 Expertenansicht | klappt den Bildschirm von gestern auf/zu | — |

### Warum „fortsetzen“ keinen Ein-Klick-Aufruf hat
Mit den bestehenden RPC gibt es keinen sauberen Weg zurück in den automatischen Echtbetrieb:
- `netz_steuerung_zurueck` auf die Entscheidungs-Version **hebt** an (testmodus → false) und verlangt daher eine
  angemeldete Simulation (`netz_steuerung_simulation_melden`, ≤ 30 min, gleiche Person, gleicher Verlauf) — sonst 55000;
- und selbst mit Simulation setzt es den Standard auf **1** (R5 im Zurücksetzen, 20261201003700) → das Netz wäre „echt,
  fragt vorher“, nicht „automatisch“ (Fiche netz-echt-anwenden-1202, „Achtung“);
- `netz_echt_anwenden()` ist idempotent (schreibt nach dem ersten Mal nichts mehr) und nur `service_role`.
Das Cockpit erfindet nichts: der Knopf öffnet die Steuerung (Probelauf + Zurücksetzen, wie heute).
**Minimaler Vorschlag (nicht gebaut):** eine Leitungs-RPC `netz_echt_fortsetzen()` in einer eigenen Migration
`20261202000800_netz_cockpit.sql` (+ Inverse), die die Momentaufnahme der Entscheidungs-Version als NEUE Version wieder
anwendet — mit den Garden von `netz_echt_anwenden` (Schlüssel, Freigabe, Steuerung, Schutz-Schlüssel) und `netz_steuerung_leitung()`.
Erst nach Entscheidung von M3 / der Eigentümerin.

## Aufwand (Lesungen beim Öffnen, alle Schlüssel AN)
- Heute: Reiter 3 (Vorlagen `tagesbericht_ablaeufe`, Stamm, Dossiers+Aufgaben) + Netz **4 RPC**
  (`tagesbericht_netz_vorschlaege_lesen`, `tagesbericht_netz_stand`, `netz_echt_status`, `netz_leitstand`).
- Cockpit (Expertenansicht zu): dieselben 3 + **4 RPC** in EINEM `Promise.all` (`tagesbericht_netz_vorschlaege_lesen`,
  `netz_leitung_lesen`, `netz_echt_status`, `netz_steuerung_versionen`), jede nur hinter dem Schlüssel ihres heutigen Blocks;
  **keine Anfrage pro Karte** (Banc: 15 Karten, 4 Aufrufe). Dossiers, Vorlagen, Funktionen kommen vom Reiter (schon gelesen).
- Expertenansicht auf: zusätzlich die Lesungen des Bildschirms von gestern (wie heute).

## Gestaltung
Nur Theme-Token inline (`--flaeche`, `--tinte`, `--tx-muted`, `--linie`, `--st-ok/-warn/-neutral/-gefahr`, `--akzent`,
`--sp-*`, `--r2`, `--sh-1`, `--t-kopf`, `--t-titel`, `--fw-zahl`, `--tap`) und bestehende Klassen (`tb-knopf`,
`tb-knopf-prim`, `tb-hinweis`, `tb-fehler`, `kf-chip`); **keine neue Feuille**, keine geteilte CSS geändert. Knöpfe ≥ 44 px
(große 52 px). Gemessen in Chromium (320/375/768/1280 × hell/dunkel × Hilfe auf/zu): kein Überlauf, Ziele ≥ 44 px,
Kontrast min. 5,78:1 (hell) / 6,34:1 (dunkel).

## Bancs
`src/modules/tagesbericht/__tests__/netz-cockpit-1202-aus.test.jsx` (AUS Byte für Byte, AN, keine Kennung),
`netz-cockpit-1202.test.jsx` (Knopf → RPC mit Argumenten, eine Lesung, leer, Hilfe, Expertenansicht, Schlüssel),
`netz-cockpit-1202-browser.test.js` (Chromium). Daten erfunden (`_netz-cockpit-daten.js`).

## Rückweg
Schlüssel entfernen: `update public.app_config set value = value - 'netz:cockpit_1202' where key = 'read_from';` — der Reiter
von gestern, sofort. Nichts am Server zu tun.
