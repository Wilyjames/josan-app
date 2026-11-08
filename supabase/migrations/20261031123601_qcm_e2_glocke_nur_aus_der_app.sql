-- =============================================================================
--  QCM 30.10.2026 · E2 — DIE GLOCKEN „TEAM" UND „BESTÄTIGUNG" KAMEN ZWEIMAL.
--
--  Wortlaut der gewählten Antwort E2:
--    « Cloches « équipe » et « confirmation » en double
--      → L'app seule, et retirer les anciennes cloches du serveur »
--
--  DER BEFUND, GELESEN UND NICHT GESCHÄTZT. Zwei Quellen schreiben dieselben
--  drei Familien:
--
--    | Familie                     | Server                                   | App |
--    |-----------------------------|------------------------------------------|-----|
--    | Zuweisung („équipe")        | `zuweisung_benachrichtigen()` l.118      | `schichtZuweisungNotif` (ereignisse.js:460) |
--    |                             | `schicht_zuweisung` → der Mitarbeiter    | `schicht_zuweisung` → `ma:<id>` |
--    | Schicht geändert            | dieselbe Funktion, l.134                 | `schichtAenderungNotif` |
--    |                             | `schicht_geaendert` → der Mitarbeiter    | `schicht_aenderung` → `ma:<id>` |
--    | Antwort („confirmation")    | dieselbe Funktion, l.155 UND l.166      | `zuweisungStatusNotif` (ereignisse.js:446) |
--    |                             | `zuweisung_status` → Einsatzleiter+planer| `zuweisung_status` → `dispo:einsatzleiter` |
--
--  Der Entscheid sagt: die App allein. Diese Migration nimmt deshalb GENAU
--  diese drei Emissionen aus dem Trigger. Alles andere in der Funktion bleibt
--  Wort für Wort stehen, und das ist der wichtige Teil:
--
--    · `bestaetigung_erinnerung_setzen(...)` bei einer neuen Zuweisung und
--      bei einer geänderten Schicht — das ist die RELANCE, keine Glocke, und
--      ohne sie würde eine unbeantwortete Schicht nie wieder angemahnt;
--    · das Abschalten der Relancen bei DELETE und bei einer endgültigen
--      Antwort (`bestaetigt`/`abgelehnt`);
--    · `schicht_storno_benachrichtigen()` (`schicht_storniert`) wird NICHT
--      angefasst: der Entscheid nennt zwei Familien, und eine dritte stumm
--      zu schalten, weil sie in der Nähe steht, wäre eine Entscheidung, die
--      niemand getroffen hat.
--
--  WAS AUS DER FUNKTION FÄLLT, weil nur die Texte es brauchten: die Lesung
--  der Schicht (`select … into s`) und die drei Hilfsvariablen `v_ma_name`,
--  `v_prio`, `v_status_label`. Eine Abfrage, die niemand mehr liest, bleibt
--  nicht als Höflichkeit stehen.
--
--  ② „retirer les anciennes cloches du serveur". Die Zeilen, die der Trigger
--  schon geschrieben hat, werden ZURÜCKGEZOGEN, nicht gelöscht:
--  `zurueckgezogen_am = now()`. Die App kennt dieses Feld
--  (`glocke_meldungen`, `glocke_zurueckziehen`), der Leser sieht sie nicht
--  mehr, und die Zeile bleibt mit allem, was sie gesagt hat, lesbar —
--  ein Rückweg ohne Datenverlust.
--
--  DER SCHNITT IST ENG UND NACHPRÜFBAR: nur die drei Typen, nur Zeilen mit
--  `ref_tabelle = 'zuweisungen'` (das schreibt allein `benachrichtige_profil`,
--  20260717100000 l.166) und nur mit `absender_id is null` (die App schreibt
--  dort immer ihr Konto, `glocke_senden`). Eine Glocke der App kann also
--  nicht mitgenommen werden. Wiederholbar: ein zweiter Lauf findet nichts
--  mehr (`zurueckgezogen_am is null`).
--
--  ACHTUNG DEPLOY: der `update` ganz unten ist ein DATENSCHRITT auf der
--  Produktion. Er läuft mit Vorschau, Sicherung und Bestätigung in der
--  Deploy-Sitzung — wie jeder Datenlauf (Regel im Kopf von
--  docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md). Die Zeile zählt, was sie
--  zurückgezogen hat, und schreibt es in `raise notice`.
--
--  KEINE RECHTE-ÄNDERUNG, KEINE SCHEMA-ÄNDERUNG. Keine Zeile in
--  `role_permissions`, keine Spalte, kein Index.
--
--  ROLLBACK: die Fassung von `zuweisung_benachrichtigen()` aus
--  20260717100002_p2_notification_triggers.sql neu einspielen; die
--  zurückgezogenen Zeilen mit
--    update public.notifications set zurueckgezogen_am = null
--     where typ in ('schicht_zuweisung','schicht_geaendert','zuweisung_status')
--       and ref_tabelle = 'zuweisungen' and absender_id is null
--       and zurueckgezogen_am = <Zeitpunkt des Laufs>;
--  wieder sichtbar machen.
--
--  Bank: src/__tests__/qcm/qcm-los-n1-server-pglite.test.js
-- =============================================================================

create or replace function public.zuweisung_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  -- DELETE (y compris cascade de la suppression d'un Schicht) : plus rien à relancer.
  if tg_op = 'DELETE' then
    update public.erinnerungen set aktiv = false
      where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = old.id and aktiv;
    return old;
  end if;

  -- a) Nouvelle proposition : INSERT offen, ou statut remis à offen (Tausch P5).
  --    QCM 30.10.2026 · E2 : die Glocke `schicht_zuweisung` schickt die APP
  --    (`schichtZuweisungNotif`). Hier bleibt nur die Relance.
  if (tg_op = 'INSERT' and new.status = 'offen')
     or (tg_op = 'UPDATE' and new.status is distinct from old.status and new.status = 'offen') then
    perform public.bestaetigung_erinnerung_setzen(new.id, new.mitarbeiter_id, new.deadline_am);
  end if;

  if tg_op = 'INSERT' then
    return new;
  end if;

  -- b) Schicht modifié (version++ propagée) : la coche a sauté → re-Bestätigung.
  --    QCM 30.10.2026 · E2 : die Glocke `schicht_geaendert` schickt die APP
  --    (`schichtAenderungNotif`, und sie sagt sogar, WAS sich geändert hat —
  --    S03, 05.09.2026). Hier bleibt nur die Relance.
  if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
     and new.status <> 'abgelehnt' then
    perform public.bestaetigung_erinnerung_setzen(new.id, new.mitarbeiter_id, new.deadline_am);
  end if;

  -- c) Réponse du MA (bestaetigt/abgelehnt/pendeln).
  --    QCM 30.10.2026 · E2 : die Glocke `zuweisung_status` an Einsatzleiter
  --    UND Einsatzplaner schickte der Server; die App schickt sie selbst
  --    (`zuweisungStatusNotif` → `dispo:einsatzleiter`). Hier bleibt das
  --    Abschalten der Relance bei einer endgültigen Antwort.
  if new.status is distinct from old.status
     and new.status in ('bestaetigt', 'abgelehnt') then
    update public.erinnerungen set aktiv = false
      where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = new.id and aktiv;
  end if;

  return new;
end $$;

drop trigger if exists trg_70_benachrichtigung on public.zuweisungen;
create trigger trg_70_benachrichtigung after insert or update or delete on public.zuweisungen
  for each row execute function public.zuweisung_benachrichtigen();


-- -----------------------------------------------------------------------------
--  ② « retirer les anciennes cloches du serveur » — DATENSCHRITT (siehe Kopf).
-- -----------------------------------------------------------------------------
do $$
declare v_n int;
begin
  update public.notifications
     set zurueckgezogen_am = now()
   where typ in ('schicht_zuweisung', 'schicht_geaendert', 'zuweisung_status')
     and ref_tabelle = 'zuweisungen'
     and absender_id is null
     and zurueckgezogen_am is null;
  get diagnostics v_n = row_count;
  raise notice 'QCM E2: % alte Server-Glocken zurueckgezogen (schicht_zuweisung, schicht_geaendert, zuweisung_status)', v_n;
end $$;
