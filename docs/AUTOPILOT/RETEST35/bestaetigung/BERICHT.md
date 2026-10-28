# RETEST 3.5 · Teil B · Kreislauf 4 « Bestätigung » — Ziel-SHA 6553202c3

Staging : https://josan-app-staging.josan-cockpit.workers.dev (nur diese Adresse). Datum : 28.10.2026.

## Version
Staging liefert `index-DJD5nVPU.js`. Lokaler `vite build` von `6553202c3` ergibt denselben Einstiegs-Chunk `index-DJD5nVPU.js` → Staging = Ziel-SHA.
Die Worker-Version-ID `491b1039` ist von außen nicht lesbar (kein Header, kein Endpunkt) ; Gleichheit über den Chunk-Hash belegt.

## Vorbereitung (Testdaten, mit RETEST35 gekennzeichnet)
- KW 45, neue Baustelle **„RETEST35 Bestätigung“**, Di 03.11.2026, 07:00-15:30, Treffpunkt „RETEST35 Treffpunkt“, Ansprechpartner „RETEST35 Kontakt“, ohne Material/Fahrzeug.
- Konto `p-rolle-mitarbeiter` (Salim Hamdaoui) ist **nicht planbar**: alle Nachweise fehlen (`setup-el-salim-sperre.png`). Daher die Mitarbeiter-Konten der Kampagne: **`p-vt2609-m06` (Andrei Popescu)** und **`p-vt2609-m07` (Kamil Nowak)**, je 150 SA.
- Plan KW 45 gesendet (Empfänger nur diese zwei, `setup-el-plan-senden-klick.png`), beide haben bestätigt (`setup-m06-bestaetigt.png`, `setup-m07-bestaetigt.png`).
- Nebenbefund Vorbereitung: der Kunde-Eintrag „RETEST35“ wurde vom Server abgelehnt (Stammdaten, keine Berechtigung des EL), automatisch beiseitegelegt (`k4-el-verworfen.png`). Erwartetes Rechteverhalten, für den Test unerheblich.
- Hinweis: KW 45 enthält noch eine leere Baustelle „(ohne Namen)“ — Herkunft nicht eindeutig (evtl. von einem ersten Klick „Baustelle“ dieses Retests). Nicht gelöscht (Regel: keine Testdaten löschen).

## Kreislauf 4
Gerät A = ein persistentes Chromium-Profil, Telefon 390, hell. Gerät B = Desktop 1280.

| # | Rolle | Schritt | Erwartet | Gesehen | Beleg |
|---|---|---|---|---|---|
| 1 | einsatzleiter | Uhrzeit 07:00-15:30 → 07:00-16:00, Reload | gespeichert, Bestätigung bleibt | 07:00-16:00, „✓ 2/2“ | k4-el-01-vor-aenderung.png, k4-el-03-nach-reload.png |
| 2 | mitarbeiter (m06) | frischer Login (Gerät A, zuvor abgemeldet, kein uz-gesehen-Schlüssel) | „Uhrzeit geändert“ | „🕒 Uhrzeit geändert · 07:00-15:30 → 07:00-16:00 · Deine Bestätigung bleibt gültig · Verstanden“, Status ✓ bestätigt | k4-m06-01-frischer-login.png |
| 3 | mitarbeiter (m06) | Reload | Marke bleibt | Marke da | k4-m06-02-nach-reload.png |
| 4 | mitarbeiter (m06) | „Verstanden“, dann Reload | Marke weg | weg (sofort und nach Reload) | k4-m06-03-nach-verstanden.png, k4-m06-04-verstanden-nach-reload.png |
| 5 | mitarbeiter (m07) | Abmelden m06, Login m07 auf **Gerät A**, dann Reload | m07 behält seine Marke | Marke da (vor und nach Reload) ; Schlüssel von m06 liegt daneben | k4-m07-01-gleiches-geraet.png, k4-m07-02-nach-reload.png |
| 6 | mitarbeiter (m06) | erneuter Login auf Gerät A | Marke bleibt weg | weg | k4-m06-05-erneuter-login.png |
| 7 | mitarbeiter (m07) | Desktop 1280 (Gerät B) | Marke | Marke da | k4-m07-03-desktop-1280.png |

Ergebnis: **OK**.

Hinweise :
- Nach der Uhrzeitänderung zeigt „Plan senden“ „2 Änderungen noch nicht gesendet“. Die Marke erschien beim MA **ohne** erneutes Senden. Die geänderte Schicht wurde nicht neu gesendet.
- Andreis ECRAN-TEST-Karte trug schon vor diesem Retest eine fremde Marke (07:00-15:30 → 07:00-15:00). Nicht angetastet.

Skripte : `scripts/retest35/bestaetigung/` (Passwort nur über die Anmeldeporte der Maison, `JOSAN_V10_KAMPAGNE_PASSWORT`, nie ausgegeben).
