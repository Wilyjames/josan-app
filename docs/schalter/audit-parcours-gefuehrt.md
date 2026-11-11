# Schalter `audit:parcours_gefuehrt` — die Audit-Mappe als geführter Ablauf in sechs Schritten

11.11.2026 · M2 (audit-parcours-1111). Client: `src/modules/audit/parcours.js` (`PARCOURS_SCHALTER`, `auditParcoursAn`),
gelesen über `readFromKarte` (`src/data/backendFlag.js`). Schirme: `AuditMappe.jsx` (Weiche), `AuditParcours.jsx`,
`AuditKennzahlen.jsx`, `QmUebersicht.jsx`. Keine Migration, kein neuer Speicher-Schlüssel, kein neues Recht.

## Was der Schalter tut

- **AUS (Standard, kein Eintrag, jeder andere Wert, Karte unlesbar):** die Audit-Mappe von heute, unverändert
  (Titelfeld, vier Abschnitte). Die QM-Übersicht liest nichts zusätzlich.
- **EIN (`"ein"`):** eine leere Audit-Mappe (oder „Neues Audit“) öffnet einen Assistenten statt des Titelfelds:
  1. **Umfang** — Art des Audits, Zeitraum, Kunde, Anforderungen der DB (V1 … M12). Der Titel ergibt sich daraus
     und bleibt änderbar. Schreibt `anlegen` (mit `rahmen`) bzw. `rahmenSetzen`.
  2. **Baustellen** — die Baustellen des Zeitraums, vorausgewählt. Schreibt `umfangSetzen` (dieselbe Tür wie heute).
  3. **Nachweise übernehmen** — was die Quellen der App schon belegen, nach *vor / auf / nach der Baustelle*.
     Nichts wird kopiert, alles wird gelesen; von Hand nur, was keine Quelle gemessen hat (`befundSetzen`).
  4. **Lücken** — je Baustelle und je DB-Anforderung (über die Quellen der Anforderungsmatrix).
  5. **Korrekturen zuweisen** — je Lücke eine Nichtkonformität (Herkunft „Audit“) mit Maßnahme, verantwortlicher
     Person und Frist, über die Türen des Registers. „Erledigt“ ohne Nachweis heißt **„erledigt, Wirksamkeit offen“**;
     **„wirksam“** erst mit Beschreibung **und** Beleg oder datierter Nachkontrolle (`wirksamkeitPruefen`).
  6. **Prüfmappe** — Zusammenfassung, Kennzahlen (`lib/audit/kennzahlen.js`), Nachweise, Korrekturen.
  Die bisherige Ansicht bleibt unter „Ausführliche Ansicht“ (Gleissicherung, Stichprobe, Zurückziehen).
  Die QM-Übersicht zeigt zusätzlich die Karte „Audit-Kennzahlen“ (letzte 90 Tage).

Rechte: Schreiben in der Mappe verlangt `audit_mappe` wie heute; das Register prüft seine eigenen Bereiche
(`nichtkonformitaet_melden`, `_massnahme`, `nichtkonformitaet`) an seiner Tür. Niemand gewinnt oder verliert ein Recht.

## Einschalten

```sql
update public.app_config set value = value || '{"audit:parcours_gefuehrt": "ein"}'::jsonb where key = 'read_from';
```

Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Zurück

```sql
update public.app_config set value = value - 'audit:parcours_gefuehrt' where key = 'read_from';
```

Was im Modus EIN geschrieben wurde, bleibt gültig und lesbar: Mappen mit `rahmen` (zusätzliches Feld im selben
Schlüssel `state:auditmappen`) werden von der Ansicht AUS gelesen wie jede andere Mappe; Nichtkonformitäten
der Herkunft „Audit“ stehen im Register wie alle anderen. Nichts ist zu reparieren.

## Beweis

- Bank: `npx vitest run src/modules/audit/__tests__/m2-audit-parcours-1111.test.jsx` — AUS = Schirm von heute
  (Karte leer, „aus“, unlesbar: gleiches HTML); EIN = sechs Schritte; Nachweise übernommen; Lücken je Baustelle
  und je Anforderung; Korrektur angelegt (einmal); „erledigt“ ≠ „wirksam“; Kennzahlen im Schritt 6 und in der
  QM-Übersicht.
- Browser (lokal, Netz nur 127.0.0.1): `npx vitest run src/modules/audit/__tests__/m2-audit-parcours-1111-browser.test.js`
  — die sechs Schritte bei 390 px, Ziele ≥ 44 px, kein Querscrollen. Mit `PARCOURS_FOTOS=1` entstehen die Aufnahmen
  in `docs/audit-parcours-1111/` (390 und 1440 px).
