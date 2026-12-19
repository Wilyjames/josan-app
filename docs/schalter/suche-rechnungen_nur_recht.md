# Schalter `suche:rechnungen_nur_recht` — die Lupe zeigt Rechnungen nur dem Profil mit „Kosten & Erlöse“ oder „Leistungsnachweise“

11.11.2026 · P040-02 (PARCOURS 040, Disposition ; Regel des Inhabers 27.10 „kein sichtbarer Menüpunkt ohne Recht“).
Client `src/lib/globalSuche.js` (`RECHNUNGEN_NUR_RECHT_SCHALTER`, `sucheAlles`). Keine Migration.
Bänke: `src/__tests__/parcours-040-1111/p040-02-schalter-aus-an.test.js` (AUS / EIN),
`src/__tests__/parcours-040-1111/p040-02-lupe-zeigt-rechnungen-ohne-recht.test.js` (EIN, beide Lupen-Schalter).
Deckt auch 060-F3 (Betrag und „offen/bezahlt“ einer manuellen Rechnung ohne Recht): `src/__tests__/zero-p051-075/p060-f3-lupe-rechnung-betrag-ohne-recht.test.js` (EIN).
Client-Wege (Inventar + jede Tür AUS/EIN für jedes Profil): `src/__tests__/parcours-040-1111/p040-02-chemins-client.test.js`.

## Was der Schalter tut

Die Lupe durchsucht die Rechnungen an zwei Türen: den importierten Rechnungsausgang (`rechnreg`: Nr., Kunde, A-Nr.,
Baustelle) und die manuelle Erfassung (`fin.rechnungen`: Nr., A-Nr., Baustelle, Betrag, bezahlt/offen). Bisher für jedes
Profil: eine Einsatzleitung ohne `finanzen` und ohne `ln` sah den Treffer ausgegraut — mit Kunde, Baustelle und Betrag.

- Schalter AUS (Standard, kein Eintrag): wie bisher. Nichts ändert sich.
- Schalter EIN: Rechnungen werden nur gelesen, wenn `allow` die Ansicht `finanzen` oder `ln` enthält. Ein Profil ohne
  beide findet keine Rechnung mehr, über keine der zwei Türen.

Der Schalter verkleinert, was ein Profil sieht (PROTOCOLE §5) — darum AUS geliefert; A schaltet nach Beweis.
Kein Recht in der Matrix wird geändert. Die Anträge derselben Lupe hängen am Schalter `suche:antraege_nur_antr`.

## Client-Wege (alle Stellen, die Rechnungen über die Suche lesen)

Gemessen im Code, Stand 11.11.2026 (Bank `p040-02-chemins-client`, Teil ①, fällt bei einem neuen Weg):

| Weg | Stelle | Tür | Schalter |
|---|---|---|---|
| Lupe 🔎 / Ctrl+K (Büro) | `src/legacy/App.jsx` `<GlobalSearch … rechnreg fin allow={allow}>` (`allow = sitzung.menu`) → `src/components/GlobalSearch.jsx` → `sucheAlles` | Rechnungsausgang `rechnreg.rows` (Nr., Kunde, A-Nr., Baustelle) | `rechnungenLesbar` |
| dieselbe Lupe | dieselbe | manuelle Erfassung `fin.rechnungen` (Nr., A-Nr., Baustelle, **Betrag**, **bezahlt/offen**) | `rechnungenLesbar` |
| Lupe des Mitarbeiters | `src/components/MaSearch.jsx` | — liest keine Rechnungen | — |

`sucheAlles` hat genau ZWEI Stellen, die eine Zeile „Rechnung“ setzen. Sonst ruft niemand `sucheAlles` auf.
Bank Teil ②: für jedes Profil (`ansichtenVon`) und jede Tür: AUS = gefunden wie bisher (offen mit Recht, ausgegraut ohne);
EIN = gefunden genau dann, wenn das Menü `finanzen` oder `ln` trägt. Gegenprobe: Wächter einer Tür entfernt → 2 rot.

## Wer verliert was — LESEABFRAGE (nur lesen, vor dem Einschalten)

Kein Schreiben, keine Änderung. A führt sie aus, wo sie es für richtig hält (Staging zuerst). Ergebnis: Zählungen und Rollen, keine Namen.

```sql
-- LESEN. Pro Rolle: Anzahl Konten, ob das Menü finanzen / ln ÖFFNET (Ansicht + gekoppeltes Leserecht, wie der Client:
-- rechteSpeicher.ansichtOffen + ANSICHT_BRAUCHT : finanzen braucht rentabilitaet.select, ln braucht ln.select),
-- und ob die Rolle die manuellen Rechnungen (state:finanzen) überhaupt lesen kann, wenn die Tür e20 zu ist.
-- verliert = true : diese Rolle sieht heute (Schalter AUS) Rechnungen ausgegraut in der Lupe und danach keine mehr.
with konten as (
  select rolle, count(*) as konten from public.profiles where rolle is not null group by rolle
), rechte as (
  select rolle,
         bool_or(permission = 'ansicht.finanzen')     as ansicht_finanzen,
         bool_or(permission = 'rentabilitaet.select') as rentabilitaet_select,
         bool_or(permission = 'ansicht.ln')           as ansicht_ln,
         bool_or(permission = 'ln.select')            as ln_select
    from public.role_permissions group by rolle
), gesaet as (
  select bool_or(permission = 'ansicht.finanzen') as finanzen_gesaet, bool_or(permission = 'ansicht.ln') as ln_gesaet
    from public.role_permissions
)
select k.rolle, k.konten,
       coalesce(r.ansicht_finanzen and r.rentabilitaet_select, false) as menue_finanzen,
       coalesce(r.ansicht_ln and r.ln_select, false)                  as menue_ln,
       coalesce(r.rentabilitaet_select, false)                         as liest_state_finanzen_bei_e20_zu,
       not coalesce((r.ansicht_finanzen and r.rentabilitaet_select) or (r.ansicht_ln and r.ln_select), false) as verliert,
       g.finanzen_gesaet, g.ln_gesaet
  from konten k left join rechte r using (rolle) cross join gesaet g
 order by verliert desc, k.rolle;
```

Lesehilfe:
- `finanzen_gesaet` / `ln_gesaet` = false heißt: die Tabelle sagt nichts über die Ansicht, und der Client nimmt seine
  Code-Liste (`DISPO_ALLOW`). Dann gilt das Ergebnis dieser Spalte nicht, und die Code-Liste entscheidet.
- `verliert` sagt nur, dass die Zeile wegfällt. Ob sie heute überhaupt da ist, hängt davon ab, ob das Konto die
  Schlüssel liest: `state:rechnreg` (KV-Leseurteil) und `state:finanzen` (bei geschlossener Tür e20 nur mit
  `rentabilitaet.select`, Spalte `liest_state_finanzen_bei_e20_zu`).
  Ohne Lesen keine Rechnung, weder AUS noch EIN.
- Was verloren geht: nur die Zeilen „🧾 Rechnung“ in der Lupe (Nr., Kunde, Baustelle, A-Nr., bei manuellen Rechnungen
  Betrag und bezahlt/offen). Kein Recht, kein Bildschirm, keine Daten.

Vorab, aus der Baseline im Repo (`supabase/baseline/rollenrechte-produktion.json`, Stand 03.11.2026, nur Ansichten):
ohne `ansicht.finanzen` und ohne `ansicht.ln` sind einsatzleiter, fahrgemeinschaft, fuhrpark, kraftstoff, lohn,
materialwirtschaft, projektmanager, unterkunft, verwaltung. Davon tragen lohn und projektmanager `rentabilitaet.select`
und lesen also heute die manuellen Rechnungen samt Betrag in der Lupe. Die Abfrage oben ersetzt diese Vorab-Liste
durch den echten Stand.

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

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5602` (`GlobalSearch`).
