-- =============================================================================
-- K1-ERLOES (30.10.2026) — A1/G1 : Rechnungsausgang-Nr. → Schicht,
-- Geldeingang → Baustelle. NEUES Recht `schreiben.erloes_zuordnung`.
-- =============================================================================
-- Inhaber-Entscheid QCM A1 (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, Auftrag
-- #43 6526588048) : « c est le statistiker et le leistungsnachweis manager
-- losqu ils zuordnen le numero du rechnungsausgang tabelle sur le schicht . a
-- tire le eingang geld de la dite facture et l approprie au chantier ».
--
-- Die Zuordnung lebt im Schlüssel state:erloeszuordnung (Karte
-- `<weekTag>|<bi>|<d>` → { nr, von, ts }, src/modules/ln/erloesSchicht.js).
-- Geschrieben wird er durch EIN neues, benanntes Recht :
--   schreiben.erloes_zuordnung — Standard : Statistiker, LN-Manager ; dazu
--   Administrator und Geschäftsführung, die wie heute in jedem Bereich schreiben.
-- Einstellbar in der Rechte-Tabelle (rechte_setzen). KEIN bestehendes Recht
-- ändert sich : weder plan.write noch schreiben.ln noch schreiben.kosten.
-- Lesen : wie state:finanzen (finanzen.daten_lesen, scharf) — alle Profile der
-- Dispo, nicht der Mitarbeiter.
--
-- Additiv und rejouierbar : insert … on conflict, kein drop, kein alter.
-- Die Kataloge (W4 20261028030000, Matrix 20261016090000) fehlen in manchen
-- Bank-Basen : dort wird nur geschrieben, was existiert.
--
-- ROLLBACK :
--   delete from public.app_state_lesematrix   where grundschluessel = 'state:erloeszuordnung';
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:erloeszuordnung';
--   delete from public.app_state_bereich_standard where bereich = 'erloes_zuordnung';
--   delete from public.role_permissions where permission = 'schreiben.erloes_zuordnung';
--   delete from public.rechte_katalog   where recht = 'schreiben.erloes_zuordnung';
-- =============================================================================

do $do$
begin
  if to_regclass('public.rechte_katalog') is not null then
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.erloes_zuordnung', 'schreiben', 'Statistik', 'Erlös-Zuordnung (Rechnung → Schicht)',
       'Darf im Bereich „Erlös-Zuordnung (Rechnung → Schicht)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.',
       array['master', 'chefin', 'statistiker', 'lnb']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('erloes_zuordnung', 'master'), ('erloes_zuordnung', 'chefin'), ('erloes_zuordnung', 'statistiker'), ('erloes_zuordnung', 'lnb')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
      ('state:erloeszuordnung', 'erloes_zuordnung')
    on conflict (grundschluessel, bereich) do nothing;
  end if;
  if to_regclass('public.app_state_lesematrix') is not null then
    insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
      ('state:erloeszuordnung', 'finanzen.daten_lesen', true,
       'K1-ERLOES 30.10.2026 (QCM A1/G1) : Rechnungsausgang-Nr. je Schicht. Lesen wie state:finanzen (alle Dispo-Profile, nicht der MA).')
    on conflict (grundschluessel) do update
      set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
  end if;
end
$do$;

insert into public.role_permissions (rolle, permission) values
  ('administrator', 'schreiben.erloes_zuordnung'),
  ('geschaeftsfuehrung', 'schreiben.erloes_zuordnung'),
  ('statistiker',   'schreiben.erloes_zuordnung'),
  ('ln_manager',    'schreiben.erloes_zuordnung')
on conflict do nothing;
