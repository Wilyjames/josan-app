# Schalter `suche:rechnungen_nur_recht` — die Lupe zeigt Rechnungen nur dem Profil mit „Kosten & Erlöse“ oder „Leistungsnachweise“

11.11.2026 · P040-02 (PARCOURS 040, Disposition ; Regel des Inhabers 27.10 „kein sichtbarer Menüpunkt ohne Recht“).
Client `src/lib/globalSuche.js` (`RECHNUNGEN_NUR_RECHT_SCHALTER`, `sucheAlles`). Keine Migration.
Bänke: `src/__tests__/parcours-040-1111/p040-02-schalter-aus-an.test.js` (AUS / EIN),
`src/__tests__/parcours-040-1111/p040-02-lupe-zeigt-rechnungen-ohne-recht.test.js` (EIN, beide Lupen-Schalter).
Deckt auch 060-F3 (Betrag und „offen/bezahlt“ einer manuellen Rechnung ohne Recht): `src/__tests__/zero-p051-075/p060-f3-lupe-rechnung-betrag-ohne-recht.test.js` (EIN).

## Was der Schalter tut

Die Lupe durchsucht die Rechnungen an zwei Türen: den importierten Rechnungsausgang (`rechnreg`: Nr., Kunde, A-Nr.,
Baustelle) und die manuelle Erfassung (`fin.rechnungen`: Nr., A-Nr., Baustelle, Betrag, bezahlt/offen). Bisher für jedes
Profil: eine Einsatzleitung ohne `finanzen` und ohne `ln` sah den Treffer ausgegraut — mit Kunde, Baustelle und Betrag.

- Schalter AUS (Standard, kein Eintrag): wie bisher. Nichts ändert sich.
- Schalter EIN: Rechnungen werden nur gelesen, wenn `allow` die Ansicht `finanzen` oder `ln` enthält. Ein Profil ohne
  beide findet keine Rechnung mehr, über keine der zwei Türen.

Der Schalter verkleinert, was ein Profil sieht (PROTOCOLE §5) — darum AUS geliefert; A schaltet nach Beweis.
Kein Recht in der Matrix wird geändert. Die Anträge derselben Lupe hängen am Schalter `suche:antraege_nur_antr`.

## Einschalten

Reihenfolge: Code in Produktion → Schalter Staging → Beweis → Schalter Produktion.

```sql
update public.app_config set value = value || '{"suche:rechnungen_nur_recht": "an"}'::jsonb where key = 'read_from';
```

Wirkt ohne Deploy: der Client liest `read_from` alle 5 Minuten neu.

## Zurück

```sql
update public.app_config set value = value - 'suche:rechnungen_nur_recht' where key = 'read_from';
```

Nach höchstens 5 Minuten ist die Lupe wieder die von vorher. Keine Daten wurden geschrieben.

## Beweis

- Bank: `npx vitest run src/__tests__/parcours-040-1111/` — AUS = ausgegrauter Treffer wie bisher (n281 ④ unverändert);
  EIN = kein Treffer für ein Profil ohne `finanzen`/`ln`, Treffer mit Sprung für `finanzen` bzw. `ln`.
- Am Bildschirm (lokal): Profil Einsatzleitung, Lupe › „rechnung“ oder eine Rechnungsnummer →
  AUS: Zeile „🧾 Nr. … · Kunde · Baustelle“ ausgegraut; EIN: keine Rechnungszeile.
