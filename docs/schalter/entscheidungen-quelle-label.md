# Runbook · Schalter `entscheidungen:quelle_label` — die schweigende Quelle heißt wie ihr Menü

14.11.2026 (P24, Zug 40 ; Quelle m1/ba-02-f6-quelle-1111 @b50ebcd30f, BA07-F6). Client: `src/modules/koordination/quelleLabel.js`
(`quellenSchweigenText`, `quellenRohText`, `QUELLE_LABEL_SCHALTER`), Anzeige: `src/modules/koordination/components/Entscheidungsfeld.jsx`
(Hinweis „Unvollständig gezählt“). Keine Migration. Bank: `src/modules/koordination/__tests__/ba02-ba07-f6-quelle-schweigt-label.test.js`.

## Was der Schalter tut
Schweigt beim Zählen der Entscheidungen eine Quelle, zeigt das Entscheidungsfeld den Hinweis
„Unvollständig gezählt — mindestens eine Quelle schweigt: …“.

- AUS (Standard, kein Eintrag): wie bisher in Prod. Der Hinweis nennt den internen Schlüssel der Quelle
  (z. B. „dokumente“). Nichts ändert sich.
- EIN: der Hinweis nennt die Quelle mit der Beschriftung ihres Menüs (`ANSICHT_LABEL`, übersetzt),
  z. B. „Dokumente & Scheine“. Ein Schlüssel ohne Beschriftung behält wenigstens seinen Großbuchstaben.
  Nur Anzeige: nichts wird gezählt, geschrieben oder gelöscht.

## Einschalten
```sql
update public.app_config set value = value || '{"entscheidungen:quelle_label": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'entscheidungen:quelle_label' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
