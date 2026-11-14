# Schalter · read_from["zeit:ist_person_zuordnen"] — Stunden ohne Person zuordnen

D6 (M2.a2-droits, 14.11.2026). Migration `20261113433120_d6_ist_person_zuordnen.sql`. **Standard AUS** (Schlüssel fehlt). Nur die Koordination schaltet: erst Staging, dann Produktion.

## Warum
- Die Person einer Ist-Stunde (Spiegel `ist_zeiten.mitarbeiter_id`, liest die Lohnabrechnung) ist der `maId` des Ist-Eintrags, sonst der `maId` der Plan-Zelle (`kvs_ist_person`).
- Ein Eintrag ohne `maId`, dessen Zelle auch keinen hat: die Stunde gehört **niemandem**.
- Ein Eintrag ohne `maId`, dessen Zelle einen hat: heute richtig, aber die Person **wechselt still**, wenn der Plan später umbesetzt wird.
- Entscheidung des Eigentümers (14.11.2026): Korrektur **über die App**, nicht per SQL.

## Was AN bewirkt
- Die RPC `public.ist_person_zuordnen(p_version, p_eintraege)` nimmt Aufträge an. Bei AUS lehnt sie mit 42501 ab.
- Recht `sonder.ist_person_zuordnen` (Rechte-Editor, Gruppe Lohn). Standard: Administrator, Geschäftsführung, Lohn (Lohnmanager). Master kann es nicht verlieren.
- Pro Eintrag wird **nur** `maId` gesetzt. Nichts anderes ändert sich.
- Abgelehnt (alles oder nichts, 22023, nichts wird geschrieben):
  - Eintrag fehlt ;
  - Eintrag hat **schon** eine Person (eine vergebene Stunde wird nie umgehängt) ;
  - Person unbekannt ;
  - Datum unlesbar ;
  - Lohnmonat abgeschlossen.
- Gleichzeitige Änderung (Version) → 40001, nichts wird geschrieben.
- Jede Zuordnung: Verlauf `ist_person_zugeordnet` (key, maId, quelle hand/plan, von), in derselben Transaktion. Kein Name, keine Uhrzeit.
- Der Spiegel `ist_zeiten` folgt über den bestehenden Auslöser.

## Wer verliert was
Niemand. Additiv: ein neues Recht, eine neue RPC. Kein Recht wird entzogen, keine Policy geändert, keine Tabelle angelegt, nichts gelöscht.

## Schalten / zurück
```sql
update public.app_config set value = value || '{"zeit:ist_person_zuordnen":"an"}'::jsonb where key = 'read_from' returning value->>'zeit:ist_person_zuordnen' as v;
update public.app_config set value = value - 'zeit:ist_person_zuordnen' where key = 'read_from';
```
Zurück lässt die gesetzten `maId` stehen. Jeder bezeichnet die gewählte Person, und jeder hat seinen Verlauf.

## Bänke
- Server : `src/__tests__/d6-ist-maid/ist-person-zuordnen-pglite.test.js` (AUS, ohne Recht, anon, Erfolg, Ablehnungen, Version, Saat, Katalog).
- Welt von heute : `src/__tests__/d6-ist-maid/r7-heute-pglite.test.js`.
