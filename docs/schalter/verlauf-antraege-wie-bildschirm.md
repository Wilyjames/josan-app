# Schalter `verlauf:antraege_wie_bildschirm` — Runbook

Stand 12.11.2026, Migration **20261112418650** (Nummer von A.mig), Lot FAUTE-SICHT-02 (M2.s-sicht02).
Audit M1.ba-14 (Bänke rot: m1/audit-ba14-1112 @480509c9af). Gesundheitsdaten, DSGVO Art. 9.
**Nur der Deploy-Agent schaltet.** Erst Staging, dann Prod. Standard: **AUS** (Schlüssel fehlt).

## Was der Schalter schließt

Im Verlauf (Domäne `antraege`) liest ein Profil den Antrag einer **anderen Person** nur noch, wenn der Anträge-Schirm ihm diesen Typ zeigt (`sichtbarTyp`, `src/modules/antraege/logic.js`). Heute liest z. B. das QM die Krankmeldung anderer (Name, Daten, Grund, Anhang), obwohl der Schirm sie ihm verweigert. Betroffen sind 8 Fälle: urlaub, krank, tausch, vorschuss, gespraech, sonst, sonstige, sonderurlaub.

Die Regel, ganz (Rechte aus `role_permissions`, wie der Schirm sie liest):

| Typ in der Ref (`ref.typ`) | lesbar mit |
|---|---|
| jeder | `sonder.antraege_alle_sehen` |
| urlaub (auch Sonderurlaub) | `sonder.antrag_urlaub` |
| krank | `sonder.antrag_krank` |
| sonstige, gespraech | `sonder.antrag_sonstige` |
| vorschuss | `antraege.vorschuss_entscheiden` |
| tausch | `sonder.antrag_tausch` |
| jeder andere (z. B. sonst) | `sonder.antrag_sonstige` (Zug 37: kein Rollenname mehr — die Einsatzleitung liest über `sonder.antraege_alle_sehen`, siehe Kontrolle ③) |

Bleibt lesbar wie heute:
- alle Zeilen außerhalb der Domäne `antraege`;
- Zeilen ohne `typ` in der Ref (nichts zu beurteilen);
- **eigene** Zeilen: Akteur = ich, oder der Name in der Ref = mein Name (die Regel „die meine“, wenn die Ref keine maId trägt);
- jede MA-Sitzung (sie liest ohnehin nur das Eigene).

Wege, die die Klausel bekommen:
- `event_log` direkt: zusätzliche Policy `event_log_antraege`, RESTRICTIVE, auf der Tabelle und jeder Partition (auch künftigen: eine Zeile in `event_log_partition_anlegen`);
- die SECURITY-DEFINER-RPC `verlauf_seite`, `verlauf_zu_refs`, `verlauf_richtigstellungen`, `verlauf_nutzung`: eine Klausel an jeder Lesung `x.quelle_key = 'verlauf'`.

Kein Recht wird geändert, keine Daten werden geschrieben (kein UPDATE, kein DELETE). 431350 (Lohn-Maske) bleibt unverändert: beide Klauseln werden je mit ihrem eigenen Text gesetzt und entfernt, in beiden Reihenfolgen.

## Zug 37 (13.11.2026, M2.s-droits37) — Tür C15 e21 und kein Rollenname

- **Tür e21**: `verlauf_antraege_sicht()` beginnt mit `if not public.c15_tuer_zu('e21') then return null; end if;`. Die Maske wirkt NUR, wenn **e21 scharf** UND der Schalter `an` ist. Ist e21 zu, ist alles lesbar wie unter AUS (sicherer Fehlerweg: kein Geste verloren, kein Recht entzogen). Grund: der Rechte-Editor liest den Zustand von e21 (`c15_tuer_zu`) und kennzeichnet die Antrags-Rechte nur dann als „Server prüft“ (Bank c15-e21, gemessen 13/13; `SERVER_GEPRUEFT_WENN_SCHARF.e21` + `sonder.antraege_alle_sehen`). Relecture chef-serveur-2 03:25Z: OUI.
- `verlauf_antraege_anwenden()` meldet bei Schalter `an` und geschlossener e21: `an (e21 zu : masque inactif) : …` und ein RAISE NOTICE — das Einschalten bleibt nie stumm.
- **e21 schließen schaltet auch die Maske SICHT-02 aus** (die Anträge werden wieder für alle Büro-Profile lesbar). Für e21 gibt es keine eigene Fiche (ETAT-CIBLE `fiche: null`); diese Zeile gilt als ihr Eintrag.
- **Stand laut ETAT-CIBLE: e21 ist in Staging UND Prod AUS.** SICHT-02 einschalten verlangt also zuerst e21 scharf — mit dessen eigener Wirkung (der Server entscheidet die Antrags-Rechte, `c15_e21_garde`). Das ist ein eigener Geste mit eigener Prüfung.
- Kein Rollenname mehr: der Rückfall „Rolle Einsatzleiter“ für unbekannte Typen ist weg (rollen-inventar-wache). In Prod trägt die Einsatzleitung `sonder.antraege_alle_sehen` und sieht alles: keine Änderung für sie (Kontrolle ③ VOR der Pose).

## Reihenfolge

1. **Migration 418650** einspielen. Sie legt nur neue Funktionen an. Ohne Schalter bleiben **alle bestehenden Körper und Policies Wort für Wort** wie nach 431350 (Bank ①: `anwenden()` meldet `aus : `).
2. **Staging, Schalter an, dann anwenden** (die Code-Prüfung liest den Wert `an`: `git grep "antraege_wie_bildschirm"`):
   ```sql
   update public.app_config set value = value || '{"verlauf:antraege_wie_bildschirm":"an"}'::jsonb where key = 'read_from';
   select public.verlauf_antraege_anwenden();   -- meldet: an : +policy …, +event_log_partition_anlegen, +verlauf_…
   ```
   Reihenfolge des Einschaltens: **zuerst e21 scharf** (`update public.app_state_c15_schalter set scharf = true where tuer = 'e21'`, eigene Prüfung), **DANN** `verlauf:antraege_wie_bildschirm = an` und `anwenden()`. Meldet `anwenden()` « e21 zu », wirkt die Maske nicht.
3. **Prod**: Schritt 1, dann mit dem OK des Inhabers Schritt 2.

## Kontrolle (nur Lesen, nur Summen)

```sql
-- der Schalter und die gesetzten Teile
select (select value ->> 'verlauf:antraege_wie_bildschirm' from public.app_config where key = 'read_from') as schalter,
       (select count(*) from pg_policies where schemaname = 'public' and policyname = 'event_log_antraege') as policies,
       (select count(*) from pg_proc where proname in ('verlauf_seite', 'verlauf_zu_refs', 'verlauf_richtigstellungen', 'verlauf_nutzung')
          and prosrc like '%verlauf_antraege_sicht%') as rpc_mit_klausel,
       (select count(*) from pg_proc where proname = 'event_log_partition_anlegen'
          and prosrc like '%verlauf_antraege_partition%') as partition_zeile;
-- AN erwartet: an | (Partitionen + 1) | 4 | 1 · AUS erwartet: null | 0 | 0 | 0

-- ② die Tür e21 (braucht das Einschalten einen e21-Geste mehr?)
select tuer, scharf from public.app_state_c15_schalter where tuer = 'e21';

-- ③ VOR der Pose (chef-serveur-2) : muss mindestens sonder.antraege_alle_sehen liefern ; sonst verliert die EL
--    unter AN den « * » (unbekannte Typen) → dann ein AUS nötig
select rolle, permission from public.role_permissions
 where permission in ('sonder.antraege_alle_sehen', 'sonder.antrag_sonstige') and rolle = 'einsatzleiter';

-- wie viele Antrags-Zeilen es je Typ gibt (keine Namen, keine Inhalte)
select substring(ref_text from '"typ"\s*:\s*"([^"\\]*)"') as typ, count(*)
  from public.event_log
 where quelle_key = 'verlauf' and coalesce(payload ->> 'domaene_roh', domaene) = 'antraege'
 group by 1 order by 1;
```

Prüfen in der App (lokal, nie Staging- oder Prod-App öffnen): Bank `src/__tests__/m2-sicht02-1112/` (16 Profile × 8 Fälle).

## Zurück (exakt)

```sql
update public.app_config set value = value - 'verlauf:antraege_wie_bildschirm' where key = 'read_from';
select public.verlauf_antraege_anwenden();   -- meldet: aus : -policy …, -… ; Körper und Policies wie vorher (md5 gleich, Bank ④)
```
Ohne den zweiten Aufruf bleibt die Klausel stehen, lässt aber alles durch (`verlauf_antraege_sicht()` = null).

## Kosten

- Die Rechte werden **einmal je Abfrage** gelesen (`(select public.verlauf_antraege_sicht())`, InitPlan).
- Je Zeile: keine Funktion. Das Prädikat steht inline (wie 431350, Prüfung chef-serveur-2 22:22Z): nur Textauszüge.

## Bank

`src/__tests__/m2-sicht02-1112/verlauf-antraege-wie-bildschirm-pglite.test.js` (PGlite, alle Migrationen, Produktionsrechte, 16 Rollen):
① AUS = dieselbe Welt ohne 418650 (Funktionen, Policies, Lesungen) · ② AN: 16 × 8, Verlauf = Schirm; QM 0 von 8; TL liest krank; GF liest 8; eigene Zeile und Zeuge bleiben · ③ Lohn-Maske 431350 unverändert unter AUS und AN · ④ Rückweg · ⑤ anon → 42501 · ⑥ künftige Partition.
Die roten Bänke von M1.ba-14 (`faute-sicht-02*`) bleiben unter AUS rot (9) und werden mit gesetztem Schalter grün (9).
