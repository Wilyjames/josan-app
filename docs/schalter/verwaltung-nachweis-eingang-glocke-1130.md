# Runbook · Schalter `verwaltung:nachweis_eingang_glocke_1130` — der eingereichte Nachweis läutet bei der Verwaltung

30.11.2026, M9 (Los L5, Kreis C40 « Personal-Dokumente », Schritt 2). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.

Befund : Der Mitarbeiter hinterlegt im Profil einen Nachweis (« Meine Nachweise », `addQuali` in `src/modules/ma-profil/ProfilMaquette.jsx`). Die Zeile landet in `state:qualis` ; die Verwaltung übernimmt sie in der Personalakte (« Eingereichte Nachweise », `src/modules/verwaltung/BefaehigungFelder.jsx`, `nachweisUebernehmen`). Dazwischen läutete NICHTS : keine Glocke im Client, keine Tür auf dem Server (`dokument_ma_setzen`, 20261105060000, schreibt keine Benachrichtigung). Die Verwaltung sah den Nachweis nur, wenn sie zufällig die richtige Akte öffnete.

Code : `src/modules/ma-profil/nachweisEingangGlocke.js` (`NACHWEIS_EINGANG_GLOCKE`, `nachweisEingangGlockeAn`, `nachweisEingangMeldung`, `nachweisEingangMelden`) ; in `ProfilMaquette.jsx` ein Aufruf am Ende bestehender Zeilen von `addQuali` und `dateiNachreichen` und ein Import (Zeilenzahl unverändert).
Bank : `src/__tests__/l5/nachweis-eingang-glocke.test.js` (beide Stellungen, abgelehnte Schreibung, reines Modul).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte — keine Glocke.
- EIN (`"an"`) : nach der GELUNGENEN Schreibung des Nachweises läutet `dispo:verwaltung` (typ `nachweis_eingereicht`, Priorität info, Ziel Ansicht `dokumente`, id `nachweis-eingereicht:<Nachweis-id>`). Eine nachgereichte Datei ersetzt dieselbe Glocke (« Nachweis: Datei nachgereicht »), sie verdoppelt sie nicht. Im Hintergrund : das Speichern wartet nie auf die Glocken-Tür.
- Der Text nennt die Person, NIE die Bezeichnung des Nachweises (ein freier Nachweis kann medizinisch sein : « Sehtest », « Tauglichkeit »).
- Kein neues Recht : ein Mitarbeiter darf heute schon an `dispo:*` läuten (`glocke_senden`, wie « AU eingegangen »).

## Warum nicht in ETAT-CIBLE.json
`docs/schalter/ETAT-CIBLE.json` deckt GENAU die Wächter, die eine Migration liest (Bank t12 `src/__tests__/m2-t12/t12-etat-cible-pglite.test.js`, « couvre exactement »). Dieser Schalter wird nur im Client gelesen ; ein Eintrag dort würde t12 rot machen. Wie `verwaltung:anforderung_erledigt_1121` : eine Fiche hier.

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:nachweis_eingang_glocke_1130": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion.

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Schon gesendete Glocken bleiben stehen ; sie zeigen auf einen Nachweis, der wirklich eingereicht ist.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
