# Runbook · Schalter `komm:antraege_ansicht` — Team › Anträge nur mit der Ansicht « antr » (rev dispoteam, P085-1 / P087-F1)

11.11.2026. Nur Client, keine Migration. Code: `src/modules/dispoteam/komm/kommRubriken.js` (`antraegeSichtbar`,
`ANTR_SCHALTER`), `src/modules/dispoteam/komm/KommTeam.jsx` (Rail, Panel, Zähler, Faden « Eingänge »).
Bank: `src/__tests__/rev-dispoteam-1111/parcours/p085-komm-antraege-ohne-recht.test.jsx` (beide Stellungen).

## Was der Schalter tut

Heute zeigt Team die Rubrik « Anträge » (Namen, Typ, Daten, Begründung, « Zu entscheiden · n ») JEDEM Profil, auch
einem ohne die Ansicht `antr` (z. B. Materialwirtschaft, `DISPO_ALLOW.material`). Regel des Inhabers (27.10.2026,
roles.js ANSICHT_BRAUCHT) : « kein sichtbarer Menüpunkt ohne Recht ».

- Schalter AUS (Standard, kein Eintrag) : wie heute — jeder sieht die Rubrik.
- Schalter EIN (`"an"`) : ein Profil, dessen Ansichten `antr` NICHT enthalten, sieht weder die Rubrik noch ihren Zähler ;
  der Faden « Eingänge » öffnet sie nicht mehr. Profile mit `antr` : unverändert. Ohne Ansichtenliste (älterer Aufruf,
  DEV-Welt) : unverändert. Keine Daten werden gelöscht, kein Recht am Server ändert sich.

Das versteckt etwas vor einem Profil : **Entscheidung des Inhabers** (Proprietaire), deshalb AUS geliefert.

## Einschalten

```sql
update public.app_config set value = value || '{"komm:antraege_ansicht": "an"}'::jsonb where key = 'read_from';
```

Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung

```sql
update public.app_config set value = value - 'komm:antraege_ansicht' where key = 'read_from';
```

## Wert « eigene » (12.11.2026 — Entscheidung des Inhabers, A …bo4s)

Die acht Profile OHNE die Ansicht `antr` (unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, material,
lnb, projektmanager) BEHALTEN die Rubrik « Anträge », sehen dort aber nur ihre EIGENEN Anträge.
« Eigen » = dieselbe Regel wie am Server (Spec von `state:antraege`) : `maId` = die eigene Akte, sonst (ohne `maId`) derselbe Name.

| Wert | Bildschirm Team › Anträge | Server (`state:antraege`) |
|---|---|---|
| kein Eintrag | wie heute : alle sehen alles | wie heute |
| `"an"` | Regel vom 11.11 : Rubrik für die acht versteckt | wie heute (unverändert) |
| `"eigene"` | die acht : Rubrik da, nur eigene Anträge ; Profile mit `antr` unverändert | Migration `20261112431180` : sieben Profile ohne `ansicht.antr` und ohne Schreibbereich bekommen die eigenen Anträge ganz, die der anderen nur als Kurzliste (id, name, maId, typ, art, von, bis, status, deletedAt — für Plan und Abwesenheiten) ; `lnb` behält am Server die ganze Liste (Zeiterfassung, `schreiben.zeitbefund`, vgl. 428500), sieht am Bildschirm aber nur die eigenen |

Code : `kommRubriken.js` (`ANTR_EIGENE`, `antraegeNurEigene`, `antraegeEigene`), `KommTeam.jsx` (`antraegeHier`, Prop `ichAkte`),
`TeamChat.jsx` (`ichAkte` = `eigeneAkte(account.mitarbeiter_id, email)`). Kein App.jsx-Patch nötig.
Bänke : `src/__tests__/antraege-eigene-1112/antraege-eigene-team.test.jsx` (Bildschirm, 8 + 7 Profile, drei Werte),
`src/__tests__/antraege-eigene-1112/antraege-eigene-pglite.test.js` (Server, 15 Profile, echte Lesung über sGet).

Wer bekommt weniger : die acht sehen die Anträge der anderen nicht mehr (Bildschirm) ; sieben davon bekommen am Server
die Gründe, Details und AU der anderen nicht mehr. **Erst « eigene » setzen, wenn 431180 liegt.**

### Zählen vorher (NUR LESEN, für A)
```sql
begin read only;
-- aktueller Wert
select value ->> 'komm:antraege_ansicht' as wert from public.app_config where key = 'read_from';
-- Konten der acht Profile, und wie viele davon eine eigene Akte haben (sonst zählt nur der Name)
select drole, count(*) as konten, count(*) filter (where coalesce(mitarbeiter_id, '') <> '' or mitarbeiter_uuid is not null) as mit_akte
  from public.profiles
 where coalesce(aktiv, true) and drole in ('unterkunft','fahrgemeinschaft','statistiker','kraftstoff','fuhrpark','material','lnb','projektmanager')
 group by drole order by drole;
-- Anträge ohne maId (für sie gilt nur der Name)
select count(*) filter (where coalesce(a ->> 'maId', '') = '') as ohne_maid, count(*) as alle
  from public.app_state s, jsonb_array_elements(s.value::jsonb) a where s.key = 'state:antraege';
rollback;
```

### Einschalten / Rücksprung
```sql
update public.app_config set value = value || '{"komm:antraege_ansicht": "eigene"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'komm:antraege_ansicht' where key = 'read_from';
```

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6136` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
