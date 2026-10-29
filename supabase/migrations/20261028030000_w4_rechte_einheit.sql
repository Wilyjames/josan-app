-- =============================================================================
-- W4 « RECHTE-EINHEIT » (27.10.2026) — UNE SEULE SOURCE POUR TOUS LES DROITS.
-- =============================================================================
-- ORDRE DU INHABER : « on doit pouvoir vraiment einstellen et régler tous les
-- droits sans problèmes ».
--
-- CE QUI ÉTAIT MESURÉ (docs/W4-RECHTE-EINHEIT.md). Trois vérités vivaient côte
-- à côte : `role_permissions` (serveur, ~110 droits, policies via authorize()),
-- la matrice d'écriture de l'écran (roles.js SCHREIB_BEREICHE + surcharge dans
-- `app:stammdaten`, recopiée par déclencheur et jugée par `drole` SEUL — pas
-- l'union A03), et des listes de rôles écrites en dur (menus DISPO_ALLOW,
-- Wochenbilanz, thèmes, Verdienst € je Person, Sperrregel, garde master/chefin,
-- System-Health 'administrator'). Une case cochée à l'écran pouvait ne valoir
-- que dans le navigateur, et la moitié des droits n'était réglable nulle part.
--
-- CE QUI CHANGE.
--  ① `hat_recht(name)` : LA fonction de contrôle (= authorize(), union des rôles
--     du compte lue dans profiles au moment de la vérification). `rollen_von`
--     porte la dérivation ; `hat_recht_fuer(uid, name)` sert les Edge Functions.
--  ② `rechte_katalog` : chaque droit nommé, son groupe, sa sorte, sa phrase
--     allemande, son STANDARD (règle du code) et qui ne peut pas le perdre.
--  ③ la SAAT 1:1 : tout droit de l'écran devient une ligne de role_permissions,
--     exactement comme le code le donne AUJOURD'HUI — `schreiben.<bereich>`
--     reprend la liste EFFECTIVE (surcharge des Stammdaten comprise, comme
--     `schreibRollen`). Personne ne gagne ni ne perd un droit par cette
--     migration (banc w4-rechte-einheit : Alt = Neu par rôle et par clé).
--  ④ les juges serveur ne nomment plus de rôle : matrice app_state
--     (`hat_recht('schreiben.<bereich>')`), garde des Schreibrechte
--     (`hat_recht('rechte.write')`), System-Health (`hat_recht('ansicht.diagnose')`).
--  ⑤ `role_permissions` ne s'écrit plus par la porte REST : seulement par
--     `rechte_setzen` — journal par changement, Administrator jamais retiré,
--     dernière rôle d'un droit jamais retirée, pas d'auto-verrouillage.
--     Publication Realtime : l'écran relit la table au changement.
--
-- ROLLBACK : rejouer les définitions de 20261016090000 (app_state_bereich_droles,
-- app_state_matrix_urteil), 20261016170000 (app_state_override_uebernehmen),
-- 20261023040000 (app_state_schreibrechte_garde), 20260906235500
-- (app_speicher_statistik), 20261026200600 (aktuelle_rollen) ; recréer la
-- policy role_permissions_schreiben (20260717000005) ; puis
--   delete from public.role_permissions where permission like 'schreiben.%'
--     or permission like 'ansicht.%' or permission like 'lesen.%' or permission like 'sonder.%';
--   drop function public.rechte_setzen(jsonb), public.hat_recht_fuer(uuid, text),
--     public.hat_recht(text), public.rollen_von(uuid), public.drole_aus_rolle(public.rolle);
--   drop table public.rechte_katalog;
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.drole_aus_rolle(p_rolle public.rolle)
returns text
language sql immutable
as $$
  select case p_rolle::text
    when 'administrator'        then 'master'
    when 'geschaeftsfuehrung'   then 'chefin'
    when 'materialwirtschaft'   then 'material'
    when 'ln_manager'           then 'lnb'
    when 'qualitaetsmanagement' then 'qm'
    when 'einsatzplaner'        then null
    else p_rolle::text end;
$$;
revoke all on function public.drole_aus_rolle(public.rolle) from public, anon;
grant execute on function public.drole_aus_rolle(public.rolle) to authenticated, service_role;
comment on function public.drole_aus_rolle(public.rolle) is
  'W4 : l''inverse de rolle_aus_drole (profil de l''écran). einsatzplaner (rôle v1) n''a pas de profil.';

-- Les rôles v2 d'un compte : MOT POUR MOT la branche profiles d'aktuelle_rollen
-- (A03). NULL = pas de ligne profiles (l'appelant décide du repli).
create or replace function public.rollen_von(p_uid uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_role   text;
  v_rolle  text;
  v_drole  text;
  v_droles text[];
  v_aktiv  boolean;
  v_out    text[];
begin
  if p_uid is null then return null; end if;
  select p.role, p.rolle::text, p.drole, coalesce(p.droles, '{}'), coalesce(p.aktiv, true)
    into v_role, v_rolle, v_drole, v_droles, v_aktiv
    from public.profiles p where p.id = p_uid;
  if not found then return null; end if;
  if not v_aktiv then return '{}'; end if;
  if v_role = 'mitarbeiter' then return array['mitarbeiter']; end if;
  select coalesce(array_agg(distinct r order by r), '{}') into v_out
    from (
      select v_rolle as r
      union
      select public.rolle_aus_drole(v_role, d)::text
        from unnest(array[v_drole] || v_droles) as t(d)
    ) x
   where r is not null;
  return v_out;
end;
$$;
revoke all on function public.rollen_von(uuid) from public, anon, authenticated;
grant execute on function public.rollen_von(uuid) to service_role;

create or replace function public.aktuelle_rollen()
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_out text[] := public.rollen_von(auth.uid());
begin
  if v_out is not null then return v_out; end if;
  return coalesce(array_remove(array[public.jwt_rolle()], null), '{}');
end;
$$;
revoke all on function public.aktuelle_rollen() from public, anon;
grant execute on function public.aktuelle_rollen() to authenticated, service_role;

create or replace function public.hat_recht(p_recht text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select public.authorize(p_recht);
$$;
revoke all on function public.hat_recht(text) from public, anon;
grant execute on function public.hat_recht(text) to authenticated, service_role;
comment on function public.hat_recht(text) is
  'W4 : LA fonction de contrôle des droits — vrai si un des rôles actuels du compte porte ce droit dans role_permissions. Policies, RPC et Edge Functions ne nomment plus de rôle.';

create or replace function public.hat_recht_fuer(p_uid uuid, p_recht text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.role_permissions rp
     where rp.permission = p_recht
       and rp.rolle::text = any (coalesce(public.rollen_von(p_uid), '{}')));
$$;
revoke all on function public.hat_recht_fuer(uuid, text) from public, anon, authenticated;
grant execute on function public.hat_recht_fuer(uuid, text) to service_role;
comment on function public.hat_recht_fuer(uuid, text) is
  'W4 : hat_recht pour un compte nommé — réservé au service_role (Edge Functions qui jugent l''appelant).';

-- ② ---------------------------------------------------------------------------
create table if not exists public.rechte_katalog (
  recht        text primary key,
  art          text not null check (art in ('lesen', 'schreiben', 'ansicht', 'sonder')),
  gruppe       text not null,
  label        text not null,
  erklaerung   text not null,
  standard     text[] not null default '{}',   -- profils (drole) de la règle du code
  unentziehbar text[] not null default '{}'    -- profils (drole) qui ne le perdent jamais
);
comment on table public.rechte_katalog is
  'W4 : le catalogue de tous les droits réglables (nom = role_permissions.permission). Semé depuis src/lib/rechteKatalog.js (scripts/w4/rechte-saat.mjs).';
alter table public.rechte_katalog enable row level security;
drop policy if exists rechte_katalog_select on public.rechte_katalog;
create policy rechte_katalog_select on public.rechte_katalog
  for select to authenticated using (true);
-- 27.10.2026 : explicite, sans compter sur les privilèges par défaut (la matrice lit).
grant select on public.rechte_katalog to authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('rechte_katalog', 'referenz',
        'W4 : le catalogue des droits (libellés, standard du code), semé par migration. Référence de la maison : se garde.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Les droits serveur qu'une vue lit à l'ouverture (src/lib/rechteKatalog.js,
-- ANSICHT_BRAUCHT) : « kein sichtbarer Menüpunkt ohne Recht ».
create table if not exists public.ansicht_rechte (
  ansicht    text not null,
  permission text not null,
  primary key (ansicht, permission),
  -- Koordination 27.10.2026 : le couplage ne donne JAMAIS paie, taux, santé,
  -- droits ni config (KOPPLUNG_NIE du code ; le menu s'ouvre sans ces données).
  constraint ansicht_rechte_kopplung_nie check (permission not in ('lohn.betraege_lesen',
    'sonder.verdienst_je_person', 'lohn.saetze_lesen', 'personal.gesundheit_lesen',
    'rechte.write', 'config.write', 'lohn.select', 'lohnsatz.select',
    -- 27.10.2026 : avance (040785, RLS-Lesen) — jamais par un menu
    'antraege.vorschuss_entscheiden'))
);
comment on table public.ansicht_rechte is
  'W4 : vue de menu -> droits serveur qu''elle lit à l''ouverture. rechte_setzen couple : donner le menu donne ces droits, retirer un de ces droits retire le menu.';
alter table public.ansicht_rechte enable row level security;
drop policy if exists ansicht_rechte_select on public.ansicht_rechte;
create policy ansicht_rechte_select on public.ansicht_rechte for select to authenticated using (true);
grant select on public.ansicht_rechte to authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('ansicht_rechte', 'referenz', 'W4 : couplage menu -> droits de lecture, semé depuis le code. Se garde.')
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- ③ ---------------------------------------------------------------------------
-- >>> W4-SAAT (generiert: node scripts/w4/rechte-saat.mjs — nicht von Hand ändern)
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('rechte.write', 'sonder', 'Rechte', 'Rechte ändern', 'Darf diese Rechte-Tabelle ändern. Nur der Administrator — fest, in der Tabelle nicht einstellbar (Inhaber-Entscheid 27.10.2026).', array['master']::text[], array['master']::text[]),
  ('sonder.betriebsregeln', 'sonder', 'Rechte', 'Betriebsregeln einstellen', 'Stellt die Betriebsregeln in den Stammdaten ein: eigene Funktionen, Doppelfunktionen, Kombinationen, Vorschau-Horizont.', array['master', 'chefin', 'teamleiter']::text[], array['master']::text[]),
  ('sonder.vollzugriff', 'sonder', 'Rechte', 'Voller Zugriff (Administrator-Ebene)', 'Sieht und bedient die Administrator-Funktionen der Oberfläche (Zugänge, Hausstandard, Sicherungen).', array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.verdienst_je_person', 'sonder', 'Lohn', 'Verdienst € je Person sehen', 'Sieht Lohn- und Verdienstbeträge in Euro für einzelne Personen. Stunden je Person und Kosten je Baustelle bleiben für die anderen sichtbar.', array['master', 'chefin', 'lohn']::text[], array['master']::text[]),
  ('sonder.verdienst_eigen', 'sonder', 'Lohn', 'Eigenen Verdienst in € sehen (Mitarbeiter-App)', 'Der Mitarbeiter sieht in seiner App die Euro-Beträge seines eigenen Verdienstes.', array['mitarbeiter']::text[], array['master']::text[]),
  ('mitarbeiter.write', 'sonder', 'Personal & Kosten', 'Mitarbeiter-Stammdaten pflegen', 'Legt Mitarbeiter-Fichen an und ändert sie (Name, Telefon, Adresse, Funktionen). Prüft der Server.', array['master', 'chefin', 'verwaltung', 'teamleiter']::text[], array['master']::text[]),
  ('sonder.mitarbeiter_einladen', 'sonder', 'Personal & Kosten', 'Mitarbeiter-Zugang einladen', 'Darf einem Mitarbeiter einen App-Zugang schicken (nie einen Dispositions-Zugang).', array['master', 'chefin', 'verwaltung']::text[], array['master']::text[]),
  ('sonder.dokumentregel', 'sonder', 'Personal & Kosten', 'Sperrregel für Nachweise ändern', 'Entscheidet, ob ein fehlender Nachweis einen Mitarbeiter für die Planung sperrt.', array['master', 'chefin', 'teamleiter', 'verwaltung']::text[], array['master']::text[]),
  ('sonder.fuehrerschein_pflegen', 'sonder', 'Fuhrpark', 'Führerscheine pflegen', 'Trägt Führerscheine ein, ändert Klassen und Ablaufdaten.', array['master', 'fuhrpark']::text[], array['master']::text[]),
  ('sonder.josan_bilanz', 'sonder', 'Smart', 'Josan-Bilanz sehen und anlegen', 'Sieht in der Lage die Bilanz „Was hat Josan verhindert?“ und legt Momentaufnahmen an.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array['master']::text[]),
  ('sonder.datencenter_alles', 'sonder', 'Planung', 'Datencenter: alle Kategorien', 'Sieht im Datencenter alle Kategorien, auch die vertraulichen anderer Abteilungen.', array['master', 'chefin', 'teamleiter']::text[], array['master']::text[]),
  ('sonder.schicht_nachbearbeiten', 'sonder', 'Kommunikation', 'Abgeschlossene Schicht ändern', 'Ändert eine bereits abgeschlossene Schicht (mit Pflicht-Grund).', array['einsatzleiter', 'master', 'chefin', 'teamleiter']::text[], array['master']::text[]),
  ('sonder.note_korrigieren', 'sonder', 'Planung', 'Notenpunkt korrigieren', 'Nimmt einen Punkt der Notation (Bewertung) zurück oder korrigiert ihn.', array['master', 'chefin', 'teamleiter', 'einsatzleiter']::text[], array['master']::text[]),
  ('sonder.verwaltung_rueckweg', 'sonder', 'Personal & Kosten', 'Verwaltung: Rückweg in die Akte', 'Holt ein entferntes Stück in die Personalakte zurück.', array['master', 'chefin', 'verwaltung']::text[], array['master']::text[]),
  ('sonder.zeit_abrechnen', 'sonder', 'Lohn', 'Zeiten abrechnen', 'Rechnet erfasste Zeiten für den Lohn ab.', array['lohn', 'chefin', 'master']::text[], array['master']::text[]),
  ('sonder.zeit_nachtrag', 'sonder', 'Lohn', 'Zeit-Nachtrag setzen', 'Setzt einen Nachtrag auf eine bereits abgerechnete Zeit.', array['chefin']::text[], array['master']::text[]),
  ('sonder.ist_freigabe', 'sonder', 'Lohn', 'Ist-Zeiten freigeben (Zeiterfassung)', 'Gibt Ist-Zeiten in der Zeiterfassung für die Abrechnung frei.', array['lohn', 'chefin', 'master', 'lnb']::text[], array['master']::text[]),
  ('sonder.korrektur_gesehen', 'sonder', 'Lohn', 'Zeitkorrektur als gesehen markieren', 'Markiert eine Zeitkorrektur als gesehen.', array['chefin', 'teamleiter', 'master']::text[], array['master']::text[]),
  ('sonder.chat_alle_abteilungen', 'sonder', 'Kommunikation', 'Post aller Abteilungen lesen', 'Liest die Abteilungs-Postfächer aller Abteilungen.', array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.koordination_ueber', 'sonder', 'Koordination', 'Aufgaben und Ziele aller prüfen', 'Meldet, prüft und nimmt Aufgaben und Ziele zurück, auch ohne Träger oder Setzer zu sein.', array['chefin', 'master']::text[], array['master']::text[]),
  ('sonder.vorschlaege_alle', 'sonder', 'Koordination', 'Vorschläge aller Abteilungen sehen', 'Sieht die Aufgaben-Vorschläge aller Abteilungen.', array['master', 'chefin', 'teamleiter']::text[], array['master']::text[]),
  ('sonder.postfach_ln', 'sonder', 'Leistungsnachweise', 'Baustellen-Postfach: LN ablegen', 'Legt Leistungsnachweise ins Baustellen-Postfach.', array['master', 'chefin', 'teamleiter', 'lnb']::text[], array['master']::text[]),
  ('sonder.postfach_rechnung', 'sonder', 'Leistungsnachweise', 'Baustellen-Postfach: Rechnung ablegen', 'Legt Rechnungen ins Baustellen-Postfach.', array['master', 'chefin', 'teamleiter', 'lnb']::text[], array['master']::text[]),
  ('sonder.postfach_tankbeleg', 'sonder', 'Kraftstoff', 'Baustellen-Postfach: Tankbeleg ablegen', 'Legt Tankbelege ins Baustellen-Postfach.', array['master', 'chefin', 'teamleiter', 'kraftstoff', 'lnb']::text[], array['master']::text[]),
  ('sonder.postfach_foto', 'sonder', 'Planung', 'Baustellen-Postfach: Foto hochladen', 'Lädt Baustellenfotos ins Baustellen-Postfach.', array['master', 'chefin', 'teamleiter', 'einsatzleiter']::text[], array['master']::text[]),
  ('sonder.antraege_alle_sehen', 'sonder', 'Kommunikation', 'Alle Anträge sehen', 'Sieht alle Anträge (Tausch, Vorschuss …), auch ohne sie entscheiden zu dürfen.', array['verwaltung', 'einsatzleiter', 'lohn', 'chefin', 'teamleiter', 'master']::text[], array['master']::text[]),
  ('sonder.antrag_krank', 'sonder', 'Kommunikation', 'Krankmeldung entscheiden', 'Entscheidet über Krankmeldungen.', array['einsatzleiter', 'chefin', 'teamleiter', 'master']::text[], array['master']::text[]),
  ('sonder.antrag_urlaub', 'sonder', 'Kommunikation', 'Urlaubsantrag entscheiden', 'Entscheidet über Urlaubsanträge.', array['chefin', 'teamleiter', 'master', 'lohn']::text[], array['master']::text[]),
  ('sonder.antrag_sonstige', 'sonder', 'Kommunikation', 'Sonstige Anträge entscheiden', 'Entscheidet über die übrigen Anträge.', array['chefin', 'teamleiter', 'master']::text[], array['master']::text[]),
  ('sonder.uk_suche_sehen', 'sonder', 'Unterkunft & Fahrten', 'Unterkunft: Suchaufgaben sehen', 'Sieht die Tafel der offenen Unterkunfts-Suchen.', array['unterkunft']::text[], array['master']::text[]),
  ('sonder.doku_alle_abteilungen', 'sonder', 'Protokoll', 'Dokumentation aller Abteilungen', 'Erstellt die Dokumentation für jede Abteilung, nicht nur die eigene.', array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.wochenabschluss_sehen', 'sonder', 'Planung', 'Wochen-Abschluss sehen', 'Sieht im Monat den Block „Wochen-Abschluss“.', array['master', 'chefin', 'einsatzleiter']::text[], array['master']::text[]),
  ('sonder.woche_abrechnen', 'sonder', 'Planung', 'Woche als abgerechnet markieren', 'Markiert eine Woche als abgerechnet oder setzt sie zurück.', array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.ist_bestaetigen', 'sonder', 'Planung', 'Ist-Zeiten bestätigen (Monat)', 'Bestätigt offene Ist-Zeiten im Monatsblock.', array['master', 'chefin', 'einsatzleiter']::text[], array['master']::text[]),
  ('sonder.gewinn_sehen', 'sonder', 'Steuerung', 'Gewinn je Woche sehen', 'Sieht den Trend „Gewinn / Woche“ (Rechnungen − Lohn − Kraftstoff).', array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.plan_mit_auto', 'sonder', 'Planung', 'Plan: Spalte „mit Auto“ bearbeiten', 'Bearbeitet im Wochenplan die Spalte „mit Auto“.', array['kraftstoff']::text[], array['master']::text[]),
  ('sonder.plan_lohnschaetzung', 'sonder', 'Planung', 'Plan: Stunden und Lohnschätzung sehen', 'Sieht im Plan das Band „Stunden geplant / Lohn geschätzt“.', array['master', 'chefin', 'einsatzleiter']::text[], array['master']::text[]),
  ('sonder.wa_bestaetigen', 'sonder', 'Kommunikation', 'WhatsApp-Rückmeldungen als Bestätigung setzen', 'Übernimmt WhatsApp-Rückmeldungen als Bestätigung.', array['master', 'chefin', 'einsatzleiter']::text[], array['master']::text[]),
  ('sonder.fehlendes_geld_buchen', 'sonder', 'Kraftstoff', 'Fehlendes Geld / Belegverlust buchen', 'Bucht fehlendes Geld oder einen verlorenen Tankbeleg.', array['kraftstoff', 'master']::text[], array['master']::text[]),
  ('sonder.alle_postfaecher', 'sonder', 'Kommunikation', 'Alle Benachrichtigungs-Postfächer sehen', 'Sieht die Benachrichtigungen aller Profile.', array['master']::text[], array['master']::text[]),
  ('sonder.werksreset', 'sonder', 'System', 'Werksreset, Demo-Welt und Sicherung zurückspielen', 'Setzt Daten zurück, schaltet die Demo-Welt und spielt Sicherungen zurück.', array['master']::text[], array['master']::text[]),
  ('lohn.vertragsstunden_pflegen', 'sonder', 'Lohn', 'Vertragliche Wochenstunden pflegen', 'Stellt je Mitarbeiter die vertraglichen Wochenstunden (Stundenkonto) mit „gültig ab“ ein.', array['master', 'chefin', 'lohn']::text[], array['master']::text[]),
  ('sonder.doku_schwellen', 'sonder', 'Protokoll', 'Dokumentation: Schwellen regeln', 'Stellt die Schwellen der Dokumentation ein (ab wann eine Abweichung im Buch erscheint).', array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.papierkorb_lesen', 'sonder', 'Personal & Kosten', 'Papierkorb: gelöschte Dokumente sehen', 'Sieht im Papierkorb die gelöschten Dokumente (braucht zusätzlich das Schreibrecht „Dateien“). Voller Zugriff sieht alles.', array['master', 'verwaltung']::text[], array['master']::text[]),
  ('schreiben.plan', 'schreiben', 'Planung', 'Einsatztabelle', 'Darf im Bereich „Einsatztabelle“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.material', 'schreiben', 'Material', 'Material', 'Darf im Bereich „Material“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'material']::text[], array['master', 'chefin']::text[]),
  ('schreiben.fuhrpark', 'schreiben', 'Fuhrpark', 'Fuhrpark', 'Darf im Bereich „Fuhrpark“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'fuhrpark']::text[], array['master', 'chefin']::text[]),
  ('schreiben.bestaetigung', 'schreiben', 'Kommunikation', 'Bestätigungen (stellvertretend)', 'Darf im Bereich „Bestätigungen (stellvertretend)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.durchfuehrung', 'schreiben', 'Kommunikation', 'Durchführung', 'Darf im Bereich „Durchführung“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.zeitbefund', 'schreiben', 'Lohn', 'Zeiterfassung', 'Darf im Bereich „Zeiterfassung“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'lohn', 'lnb']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nachtrag', 'schreiben', 'Projekte', 'Nachträge einreichen', 'Darf im Bereich „Nachträge einreichen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'projektmanager']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nachtrag_entscheiden', 'schreiben', 'Projekte', 'Nachträge entscheiden', 'Darf im Bereich „Nachträge entscheiden“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin']::text[], array['master', 'chefin']::text[]),
  ('schreiben.abschluss', 'schreiben', 'Lohn', 'Monatsabschluss', 'Darf im Bereich „Monatsabschluss“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.ln', 'schreiben', 'Leistungsnachweise', 'Leistungsnachweise', 'Darf im Bereich „Leistungsnachweise“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lnb']::text[], array['master', 'chefin']::text[]),
  ('schreiben.ln_anforderung', 'schreiben', 'Leistungsnachweise', 'LN anfordern', 'Darf im Bereich „LN anfordern“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lnb', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.einsatz_freigabe', 'schreiben', 'Planung', 'Einsatz-Freigabe zurücknehmen', 'Darf im Bereich „Einsatz-Freigabe zurücknehmen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.buero', 'schreiben', 'Lohn', 'Büro-Stunden', 'Darf im Bereich „Büro-Stunden“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.kraftstoff', 'schreiben', 'Kraftstoff', 'Kraftstoff', 'Darf im Bereich „Kraftstoff“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'kraftstoff']::text[], array['master', 'chefin']::text[]),
  ('schreiben.tankbeleg_zuordnung', 'schreiben', 'Kraftstoff', 'Tankbeleg zuordnen', 'Darf im Bereich „Tankbeleg zuordnen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lnb', 'kraftstoff']::text[], array['master', 'chefin']::text[]),
  ('schreiben.unterkunft', 'schreiben', 'Unterkunft & Fahrten', 'Unterkunft', 'Darf im Bereich „Unterkunft“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'verwaltung', 'unterkunft']::text[], array['master', 'chefin']::text[]),
  ('schreiben.fahrgemeinschaft', 'schreiben', 'Unterkunft & Fahrten', 'Fahrgemeinschaften', 'Darf im Bereich „Fahrgemeinschaften“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'fuhrpark', 'fahrgemeinschaft']::text[], array['master', 'chefin']::text[]),
  ('schreiben.dateien', 'schreiben', 'Kommunikation', 'Dateien & Postfach', 'Darf im Bereich „Dateien & Postfach“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'lnb', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.anschlaege', 'schreiben', 'Kommunikation', 'Schwarzes Brett (Aushänge)', 'Darf im Bereich „Schwarzes Brett (Aushänge)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'material', 'unterkunft', 'verwaltung', 'projektmanager']::text[], array['master', 'chefin']::text[]),
  ('schreiben.kosten', 'schreiben', 'Statistik', 'Kosten-Zuordnung', 'Darf im Bereich „Kosten-Zuordnung“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'statistiker']::text[], array['master', 'chefin']::text[]),
  ('schreiben.lohnkosten_ablage', 'schreiben', 'Statistik', 'Lohnkosten-Ablage (Statistik)', 'Darf im Bereich „Lohnkosten-Ablage (Statistik)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.entscheidung', 'schreiben', 'Smart', 'Entscheidungen umsetzen', 'Darf im Bereich „Entscheidungen umsetzen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.entscheidung_vorschlag', 'schreiben', 'Smart', 'Entscheidungen vorschlagen & berichtigen', 'Darf im Bereich „Entscheidungen vorschlagen & berichtigen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'statistiker']::text[], array['master', 'chefin']::text[]),
  ('schreiben.lohn', 'schreiben', 'Lohn', 'Lohn-Freigabe', 'Darf im Bereich „Lohn-Freigabe“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.lohn_abzuege', 'schreiben', 'Lohn', 'Lohnabzüge', 'Darf im Bereich „Lohnabzüge“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.lohn_export', 'schreiben', 'Lohn', 'Lohn-Export', 'Darf im Bereich „Lohn-Export“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.berichte_lesen', 'schreiben', 'Geschäftsführung', 'Berichte lesen', 'Darf im Bereich „Berichte lesen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.dokumentation', 'schreiben', 'Protokoll', 'Dokumentation (erstellen & senden)', 'Darf im Bereich „Dokumentation (erstellen & senden)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'projektmanager', 'lohn', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.antraege', 'schreiben', 'Kommunikation', 'Anträge (Urlaub, Tausch, Vorschuss)', 'Darf im Bereich „Anträge (Urlaub, Tausch, Vorschuss)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'verwaltung', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.abwesenheit', 'schreiben', 'Kommunikation', 'Abwesenheiten', 'Darf im Bereich „Abwesenheiten“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'verwaltung', 'lohn']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nachrichten', 'schreiben', 'Kommunikation', 'Nachrichten & Abteilungs-Postfach', 'Darf im Bereich „Nachrichten & Abteilungs-Postfach“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.sakra', 'schreiben', 'Kommunikation', 'Sakra-Kanal', 'Darf im Bereich „Sakra-Kanal“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'lnb']::text[], array['master', 'chefin']::text[]),
  ('schreiben.koordination', 'schreiben', 'Koordination', 'Aufgaben & Berichte', 'Darf im Bereich „Aufgaben & Berichte“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.ziele', 'schreiben', 'Koordination', 'Tages- & Wochenziele', 'Darf im Bereich „Tages- & Wochenziele“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.notation', 'schreiben', 'Planung', 'Bewertungen & Schuldfrage', 'Darf im Bereich „Bewertungen & Schuldfrage“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.projekte', 'schreiben', 'Projekte', 'Projekte & Kataloge', 'Darf im Bereich „Projekte & Kataloge“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'statistiker', 'projektmanager']::text[], array['master', 'chefin']::text[]),
  ('schreiben.checkliste_abzeichnen', 'schreiben', 'Allgemein', 'Checkliste abzeichnen', 'Darf im Bereich „Checkliste abzeichnen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'statistiker', 'projektmanager', 'qm', 'einsatzleiter', 'material']::text[], array['master', 'chefin']::text[]),
  ('schreiben.akte', 'schreiben', 'Personal & Kosten', 'Akte anlegen', 'Darf im Bereich „Akte anlegen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager']::text[], array['master', 'chefin']::text[]),
  ('schreiben.dokument-senden', 'schreiben', 'Kommunikation', 'Dokumente in der App senden', 'Darf im Bereich „Dokumente in der App senden“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager']::text[], array['master', 'chefin']::text[]),
  ('schreiben.qm_freigabe', 'schreiben', 'Qualität', 'QM-Freigabe der Vorlagen', 'Darf im Bereich „QM-Freigabe der Vorlagen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nachfassen', 'schreiben', 'Qualität', 'Nachfassen (Erinnerung ohne Entscheidung)', 'Darf im Bereich „Nachfassen (Erinnerung ohne Entscheidung)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.dokument_archivieren', 'schreiben', 'Leistungsnachweise', 'Leistungsnachweis archivieren', 'Darf im Bereich „Leistungsnachweis archivieren“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nichtkonformitaet_melden', 'schreiben', 'Qualität', 'Nichtkonformität melden', 'Darf im Bereich „Nichtkonformität melden“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nichtkonformitaet', 'schreiben', 'Qualität', 'Nichtkonformitäten bewerten & Maßnahmen (QM-Register)', 'Darf im Bereich „Nichtkonformitäten bewerten & Maßnahmen (QM-Register)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nichtkonformitaet_massnahme', 'schreiben', 'Qualität', 'Maßnahmen zu Nichtkonformitäten erfassen & melden', 'Darf im Bereich „Maßnahmen zu Nichtkonformitäten erfassen & melden“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'qm', 'einsatzleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.nichtkonformitaet_abschluss', 'schreiben', 'Qualität', 'Nichtkonformität abschließen', 'Darf im Bereich „Nichtkonformität abschließen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.audit_mappe', 'schreiben', 'Qualität', 'Audit-Mappe vorbereiten', 'Darf im Bereich „Audit-Mappe vorbereiten“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.dossier', 'schreiben', 'Allgemein', 'Entscheidungs-Dossiers', 'Darf im Bereich „Entscheidungs-Dossiers“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'verwaltung', 'lohn', 'lnb', 'kraftstoff', 'fuhrpark', 'statistiker', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'material']::text[], array['master', 'chefin']::text[]),
  ('schreiben.kette', 'schreiben', 'Koordination', 'Handlungsketten', 'Darf im Bereich „Handlungsketten“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'einsatzleiter', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.erfahrung', 'schreiben', 'Koordination', 'Erfahrungsgedächtnis (Lehren)', 'Darf im Bereich „Erfahrungsgedächtnis (Lehren)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.verlauf', 'schreiben', 'Protokoll', 'Verlauf richtigstellen', 'Darf im Bereich „Verlauf richtigstellen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.verwaltung', 'schreiben', 'Personal & Kosten', 'Personalakte & Verwaltung', 'Darf im Bereich „Personalakte & Verwaltung“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'verwaltung']::text[], array['master', 'chefin']::text[]),
  ('schreiben.stammdaten_import', 'schreiben', 'Personal & Kosten', 'Stammdaten-Import (Excel, SharePoint)', 'Darf im Bereich „Stammdaten-Import (Excel, SharePoint)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[]),
  ('schreiben.meldungen', 'schreiben', 'Kommunikation', 'Benachrichtigungen', 'Darf im Bereich „Benachrichtigungen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array['master', 'chefin']::text[]),
  ('schreiben.lesequittung', 'schreiben', 'Kommunikation', 'Lesebestätigungen', 'Darf im Bereich „Lesebestätigungen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array['master', 'chefin']::text[]),
  ('ansicht.datencenter', 'ansicht', 'Planung', 'Menü: Datencenter', 'Sieht den Menüpunkt „Datencenter“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.dokumentation', 'ansicht', 'Protokoll', 'Menü: Dokumentation', 'Sieht den Menüpunkt „Dokumentation“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.abweichungen', 'ansicht', 'Qualität', 'Menü: Abweichungen & Maßnahmen', 'Sieht den Menüpunkt „Abweichungen & Maßnahmen“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.qmcockpit', 'ansicht', 'Qualität', 'Menü: QM-Übersicht', 'Sieht den Menüpunkt „QM-Übersicht“ und kann die Seite öffnen.', array['master', 'chefin', 'qm']::text[], array[]::text[]),
  ('ansicht.unterkunft', 'ansicht', 'Unterkunft & Fahrten', 'Menü: Unterkunft', 'Sieht den Menüpunkt „Unterkunft“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.fahrgemeinschaft', 'ansicht', 'Unterkunft & Fahrten', 'Menü: Fahrgemeinschaft', 'Sieht den Menüpunkt „Fahrgemeinschaft“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.cockpit', 'ansicht', 'Steuerung', 'Menü: Cockpit', 'Sieht den Menüpunkt „Cockpit“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.gfcockpit', 'ansicht', 'Geschäftsführung', 'Menü: Zahlen-Cockpit', 'Sieht den Menüpunkt „Zahlen-Cockpit“ und kann die Seite öffnen.', array['master', 'chefin', 'qm']::text[], array[]::text[]),
  ('ansicht.berichte', 'ansicht', 'Geschäftsführung', 'Menü: Berichte', 'Sieht den Menüpunkt „Berichte“ und kann die Seite öffnen.', array['master', 'chefin', 'qm']::text[], array[]::text[]),
  ('ansicht.koord', 'ansicht', 'Koordination', 'Menü: Koordination', 'Sieht den Menüpunkt „Koordination“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.todosall', 'ansicht', 'Koordination', 'Menü: Alle Aufgaben', 'Sieht den Menüpunkt „Alle Aufgaben“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.ziele', 'ansicht', 'Koordination', 'Menü: Ziele', 'Sieht den Menüpunkt „Ziele“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.ueberwachung', 'ansicht', 'Koordination', 'Menü: Überwachung', 'Sieht den Menüpunkt „Überwachung“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.monat', 'ansicht', 'Steuerung', 'Menü: Monat & Statistik', 'Sieht den Menüpunkt „Monat & Statistik“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.finanzen', 'ansicht', 'Steuerung', 'Menü: Kosten & Erlöse', 'Sieht den Menüpunkt „Kosten & Erlöse“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'statistiker', 'qm']::text[], array[]::text[]),
  ('ansicht.rentab', 'ansicht', 'Statistik', 'Menü: Rentabilität je Baustelle', 'Sieht den Menüpunkt „Rentabilität je Baustelle“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'statistiker', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.statzuord', 'ansicht', 'Statistik', 'Menü: Kosten-Zuordnung', 'Sieht den Menüpunkt „Kosten-Zuordnung“ und kann die Seite öffnen.', array['master', 'chefin', 'statistiker', 'qm']::text[], array[]::text[]),
  ('ansicht.statkosten', 'ansicht', 'Statistik', 'Menü: Kostenmodell', 'Sieht den Menüpunkt „Kostenmodell“ und kann die Seite öffnen.', array['master', 'chefin', 'statistiker', 'qm']::text[], array[]::text[]),
  ('ansicht.defizit', 'ansicht', 'Statistik', 'Menü: Wirtschaft', 'Sieht den Menüpunkt „Wirtschaft“ und kann die Seite öffnen.', array['master', 'chefin', 'statistiker', 'qm']::text[], array[]::text[]),
  ('ansicht.plan', 'ansicht', 'Planung', 'Menü: Wochenplan', 'Sieht den Menüpunkt „Wochenplan“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.quartal', 'ansicht', 'Planung', 'Menü: Wochen-Übersicht', 'Sieht den Menüpunkt „Wochen-Übersicht“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.bilanz', 'ansicht', 'Planung', 'Menü: Wochenbilanz', 'Sieht den Menüpunkt „Wochenbilanz“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.postfach', 'ansicht', 'Planung', 'Menü: Baustellen-Postfach', 'Sieht den Menüpunkt „Baustellen-Postfach“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.fuel', 'ansicht', 'Kraftstoff', 'Menü: Kraftstoff', 'Sieht den Menüpunkt „Kraftstoff“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'kraftstoff', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.fzliste', 'ansicht', 'Fuhrpark', 'Menü: Fahrzeugliste', 'Sieht den Menüpunkt „Fahrzeugliste“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'fahrgemeinschaft', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzzuord', 'ansicht', 'Fuhrpark', 'Menü: Auto ↔ Mitarbeiter', 'Sieht den Menüpunkt „Auto ↔ Mitarbeiter“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'fahrgemeinschaft', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzprotokoll', 'ansicht', 'Fuhrpark', 'Menü: Übergabe-Protokolle', 'Sieht den Menüpunkt „Übergabe-Protokolle“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzpostfach', 'ansicht', 'Fuhrpark', 'Menü: Fahrzeugpostfach', 'Sieht den Menüpunkt „Fahrzeugpostfach“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzfuehrerschein', 'ansicht', 'Fuhrpark', 'Menü: Führerscheine', 'Sieht den Menüpunkt „Führerscheine“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzadac', 'ansicht', 'Fuhrpark', 'Menü: ADAC', 'Sieht den Menüpunkt „ADAC“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzwartung', 'ansicht', 'Fuhrpark', 'Menü: TÜV & Wartung', 'Sieht den Menüpunkt „TÜV & Wartung“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzereignis', 'ansicht', 'Fuhrpark', 'Menü: Ereignisse', 'Sieht den Menüpunkt „Ereignisse“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzfahrten', 'ansicht', 'Fuhrpark', 'Menü: Fahrten je Fahrzeug', 'Sieht den Menüpunkt „Fahrten je Fahrzeug“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'kraftstoff', 'fuhrpark', 'qm']::text[], array[]::text[]),
  ('ansicht.fzversicherung', 'ansicht', 'Fuhrpark', 'Menü: Versicherung', 'Sieht den Menüpunkt „Versicherung“ und kann die Seite öffnen.', array['master', 'chefin', 'kraftstoff', 'fuhrpark', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.fzkosten', 'ansicht', 'Fuhrpark', 'Menü: Kfz-Kosten', 'Sieht den Menüpunkt „Kfz-Kosten“ und kann die Seite öffnen.', array['master', 'chefin', 'kraftstoff', 'fuhrpark', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.material', 'ansicht', 'Material', 'Menü: Material', 'Sieht den Menüpunkt „Material“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'material', 'qm']::text[], array[]::text[]),
  ('ansicht.matverfolgung', 'ansicht', 'Material', 'Menü: Material-QR', 'Sieht den Menüpunkt „Material-QR“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'material', 'qm']::text[], array[]::text[]),
  ('ansicht.ln', 'ansicht', 'Leistungsnachweise', 'Menü: Leistungsnachweise', 'Sieht den Menüpunkt „Leistungsnachweise“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'lnb', 'qm']::text[], array[]::text[]),
  ('ansicht.wa', 'ansicht', 'Kommunikation', 'Menü: WhatsApp', 'Sieht den Menüpunkt „WhatsApp“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.unbest', 'ansicht', 'Kommunikation', 'Menü: Bestätigungen', 'Sieht den Menüpunkt „Bestätigungen“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.durchfuehrung', 'ansicht', 'Kommunikation', 'Menü: Durchführung', 'Sieht den Menüpunkt „Durchführung“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.msgs', 'ansicht', 'Kommunikation', 'Menü: Mitteilungen', 'Sieht den Menüpunkt „Mitteilungen“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.antr', 'ansicht', 'Kommunikation', 'Menü: Anträge', 'Sieht den Menüpunkt „Anträge“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'verwaltung', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.abwesenheiten', 'ansicht', 'Kommunikation', 'Menü: Abwesenheiten', 'Sieht den Menüpunkt „Abwesenheiten“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'verwaltung', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.lohnauto', 'ansicht', 'Lohn', 'Menü: Lohn (automatisch)', 'Sieht den Menüpunkt „Lohn (automatisch)“ und kann die Seite öffnen.', array['master', 'chefin', 'einsatzleiter', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.lohn', 'ansicht', 'Lohn', 'Menü: Lohnabrechnungen', 'Sieht den Menüpunkt „Lohnabrechnungen“ und kann die Seite öffnen.', array['master', 'chefin', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.lohnmonat', 'ansicht', 'Lohn', 'Menü: Lohn-Monat', 'Sieht den Menüpunkt „Lohn-Monat“ und kann die Seite öffnen.', array['master', 'chefin', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.loehne', 'ansicht', 'Lohn', 'Menü: Stundenlöhne', 'Sieht den Menüpunkt „Stundenlöhne“ und kann die Seite öffnen.', array['master', 'chefin', 'lohn', 'qm']::text[], array[]::text[]),
  ('ansicht.speicher', 'ansicht', 'System', 'Menü: Speicher', 'Sieht den Menüpunkt „Speicher“ und kann die Seite öffnen.', array['master', 'chefin', 'lnb', 'qm']::text[], array[]::text[]),
  ('ansicht.verlauf', 'ansicht', 'Protokoll', 'Menü: Verlauf (wer hat was getan)', 'Sieht den Menüpunkt „Verlauf (wer hat was getan)“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.projekte', 'ansicht', 'Projekte', 'Menü: Projekte & Nachträge', 'Sieht den Menüpunkt „Projekte & Nachträge“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'statistiker', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.diagnose', 'ansicht', 'System', 'Menü: System-Health', 'Sieht den Menüpunkt „System-Health“ und kann die Seite öffnen.', array['master', 'qm']::text[], array[]::text[]),
  ('ansicht.stamm', 'ansicht', 'Verwaltung', 'Menü: Stammdaten', 'Sieht den Menüpunkt „Stammdaten“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'verwaltung', 'qm']::text[], array['master']::text[]),
  ('ansicht.dokumente', 'ansicht', 'Personal & Kosten', 'Menü: Dokumente & Scheine', 'Sieht den Menüpunkt „Dokumente & Scheine“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.schulungen', 'ansicht', 'Personal & Kosten', 'Menü: Schulungen', 'Sieht den Menüpunkt „Schulungen“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.urlaubverw', 'ansicht', 'Personal & Kosten', 'Menü: Urlaub', 'Sieht den Menüpunkt „Urlaub“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.bestaetigungen', 'ansicht', 'Personal & Kosten', 'Menü: Bestätigungen (Personal)', 'Sieht den Menüpunkt „Bestätigungen (Personal)“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.kosten', 'ansicht', 'Personal & Kosten', 'Menü: Kosten', 'Sieht den Menüpunkt „Kosten“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.psakleidung', 'ansicht', 'Personal & Kosten', 'Menü: PSA & Kleidung', 'Sieht den Menüpunkt „PSA & Kleidung“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.medizinisch', 'ansicht', 'Personal & Kosten', 'Menü: Medizin. Unterlagen', 'Sieht den Menüpunkt „Medizin. Unterlagen“ und kann die Seite öffnen.', array['master', 'chefin', 'verwaltung', 'qm']::text[], array[]::text[]),
  ('ansicht.notation', 'ansicht', 'Planung', 'Menü: Notation & Stellungnahme', 'Sieht den Menüpunkt „Notation & Stellungnahme“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'qm']::text[], array[]::text[]),
  ('ansicht.todos', 'ansicht', 'Koordination', 'Menü: Meine Aufgaben', 'Sieht den Menüpunkt „Meine Aufgaben“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.konto', 'ansicht', 'Team', 'Menü: Mein Konto', 'Sieht den Menüpunkt „Mein Konto“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.showroom', 'ansicht', 'Team', 'Menü: Showroom', 'Sieht den Menüpunkt „Showroom“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.entscheidungen', 'ansicht', 'Smart', 'Menü: Entscheidungen', 'Sieht den Menüpunkt „Entscheidungen“ und kann die Seite öffnen.', array['master', 'chefin', 'qm']::text[], array[]::text[]),
  ('ansicht.assistent', 'ansicht', 'Smart', 'Menü: Josan-Assistent', 'Sieht den Menüpunkt „Josan-Assistent“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.lage', 'ansicht', 'Smart', 'Menü: Lage', 'Sieht den Menüpunkt „Lage“ und kann die Seite öffnen.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('ansicht.auditmappe', 'ansicht', 'Qualität', 'Menü: Audit-Mappe', 'Sieht den Menüpunkt „Audit-Mappe“ und kann die Seite öffnen.', array['master', 'chefin', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.01', 'lesen', 'Planung', 'Wochenbilanz 01: Wochenübersicht', 'Sieht in der Wochenbilanz den Block 01 („Wochenübersicht“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.02', 'lesen', 'Planung', 'Wochenbilanz 02: Stunden pro Funktion', 'Sieht in der Wochenbilanz den Block 02 („Stunden pro Funktion“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.03', 'lesen', 'Planung', 'Wochenbilanz 03: Mitarbeiter der Woche', 'Sieht in der Wochenbilanz den Block 03 („Mitarbeiter der Woche“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.04', 'lesen', 'Planung', 'Wochenbilanz 04: Kraftstoff (Euro-Beträge)', 'Sieht in der Wochenbilanz den Block 04 („Kraftstoff (Euro-Beträge)“).', array['master', 'chefin', 'statistiker', 'kraftstoff', 'fuhrpark']::text[], array[]::text[]),
  ('lesen.bilanz.05', 'lesen', 'Planung', 'Wochenbilanz 05: Alle Einsätze pro Tag', 'Sieht in der Wochenbilanz den Block 05 („Alle Einsätze pro Tag“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.06', 'lesen', 'Planung', 'Wochenbilanz 06: Material im Einsatz', 'Sieht in der Wochenbilanz den Block 06 („Material im Einsatz“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'material', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.07', 'lesen', 'Planung', 'Wochenbilanz 07: Ohne Leistungsnachweis', 'Sieht in der Wochenbilanz den Block 07 („Ohne Leistungsnachweis“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'lnb', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.08', 'lesen', 'Planung', 'Wochenbilanz 08: Ohne Rechnungsfreigabe', 'Sieht in der Wochenbilanz den Block 08 („Ohne Rechnungsfreigabe“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'statistiker', 'lnb', 'qm']::text[], array[]::text[]),
  ('lesen.bilanz.09', 'lesen', 'Planung', 'Wochenbilanz 09: Doppelschichten', 'Sieht in der Wochenbilanz den Block 09 („Doppelschichten“).', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'lohn', 'material', 'lnb', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.thema.allgemein', 'lesen', 'Kommunikation', 'Mitteilungen: Thema „Allgemein“', 'Liest und schreibt Mitteilungen zum Thema „Allgemein“.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'fuhrpark', 'verwaltung', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.thema.problem', 'lesen', 'Kommunikation', 'Mitteilungen: Thema „Problem“', 'Liest und schreibt Mitteilungen zum Thema „Problem“.', array['master', 'chefin', 'teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'fuhrpark', 'verwaltung', 'projektmanager', 'qm']::text[], array[]::text[]),
  ('lesen.thema.lohn', 'lesen', 'Kommunikation', 'Mitteilungen: Thema „Lohn“', 'Liest und schreibt Mitteilungen zum Thema „Lohn“.', array['master', 'chefin', 'teamleiter', 'lohn']::text[], array[]::text[]),
  ('lesen.thema.kraftstoff', 'lesen', 'Kommunikation', 'Mitteilungen: Thema „Kraftstoff“', 'Liest und schreibt Mitteilungen zum Thema „Kraftstoff“.', array['master', 'chefin', 'teamleiter', 'kraftstoff']::text[], array[]::text[]),
  ('lesen.thema.material', 'lesen', 'Kommunikation', 'Mitteilungen: Thema „Material“', 'Liest und schreibt Mitteilungen zum Thema „Material“.', array['master', 'chefin', 'teamleiter', 'material']::text[], array[]::text[]),
  ('lesen.thema.ln', 'lesen', 'Kommunikation', 'Mitteilungen: Thema „LN“', 'Liest und schreibt Mitteilungen zum Thema „LN“.', array['master', 'chefin', 'teamleiter', 'lnb']::text[], array[]::text[])
on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label,
  erklaerung = excluded.erklaerung, standard = excluded.standard, unentziehbar = excluded.unentziehbar;
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'sonder.betriebsregeln'),
  ('geschaeftsfuehrung', 'sonder.betriebsregeln'),
  ('teamleiter', 'sonder.betriebsregeln'),
  ('administrator', 'sonder.vollzugriff'),
  ('geschaeftsfuehrung', 'sonder.vollzugriff'),
  ('administrator', 'sonder.verdienst_je_person'),
  ('geschaeftsfuehrung', 'sonder.verdienst_je_person'),
  ('lohn', 'sonder.verdienst_je_person'),
  ('mitarbeiter', 'sonder.verdienst_eigen'),
  ('administrator', 'sonder.mitarbeiter_einladen'),
  ('geschaeftsfuehrung', 'sonder.mitarbeiter_einladen'),
  ('verwaltung', 'sonder.mitarbeiter_einladen'),
  ('administrator', 'sonder.dokumentregel'),
  ('geschaeftsfuehrung', 'sonder.dokumentregel'),
  ('teamleiter', 'sonder.dokumentregel'),
  ('verwaltung', 'sonder.dokumentregel'),
  ('administrator', 'sonder.fuehrerschein_pflegen'),
  ('fuhrpark', 'sonder.fuehrerschein_pflegen'),
  ('administrator', 'sonder.josan_bilanz'),
  ('geschaeftsfuehrung', 'sonder.josan_bilanz'),
  ('teamleiter', 'sonder.josan_bilanz'),
  ('qualitaetsmanagement', 'sonder.josan_bilanz'),
  ('administrator', 'sonder.datencenter_alles'),
  ('geschaeftsfuehrung', 'sonder.datencenter_alles'),
  ('teamleiter', 'sonder.datencenter_alles'),
  ('einsatzleiter', 'sonder.schicht_nachbearbeiten'),
  ('administrator', 'sonder.schicht_nachbearbeiten'),
  ('geschaeftsfuehrung', 'sonder.schicht_nachbearbeiten'),
  ('teamleiter', 'sonder.schicht_nachbearbeiten'),
  ('administrator', 'sonder.note_korrigieren'),
  ('geschaeftsfuehrung', 'sonder.note_korrigieren'),
  ('teamleiter', 'sonder.note_korrigieren'),
  ('einsatzleiter', 'sonder.note_korrigieren'),
  ('administrator', 'sonder.verwaltung_rueckweg'),
  ('geschaeftsfuehrung', 'sonder.verwaltung_rueckweg'),
  ('verwaltung', 'sonder.verwaltung_rueckweg'),
  ('lohn', 'sonder.zeit_abrechnen'),
  ('geschaeftsfuehrung', 'sonder.zeit_abrechnen'),
  ('administrator', 'sonder.zeit_abrechnen'),
  ('geschaeftsfuehrung', 'sonder.zeit_nachtrag'),
  ('lohn', 'sonder.ist_freigabe'),
  ('geschaeftsfuehrung', 'sonder.ist_freigabe'),
  ('administrator', 'sonder.ist_freigabe'),
  ('ln_manager', 'sonder.ist_freigabe'),
  ('geschaeftsfuehrung', 'sonder.korrektur_gesehen'),
  ('teamleiter', 'sonder.korrektur_gesehen'),
  ('administrator', 'sonder.korrektur_gesehen'),
  ('administrator', 'sonder.chat_alle_abteilungen'),
  ('geschaeftsfuehrung', 'sonder.chat_alle_abteilungen'),
  ('geschaeftsfuehrung', 'sonder.koordination_ueber'),
  ('administrator', 'sonder.koordination_ueber'),
  ('administrator', 'sonder.vorschlaege_alle'),
  ('geschaeftsfuehrung', 'sonder.vorschlaege_alle'),
  ('teamleiter', 'sonder.vorschlaege_alle'),
  ('administrator', 'sonder.postfach_ln'),
  ('geschaeftsfuehrung', 'sonder.postfach_ln'),
  ('teamleiter', 'sonder.postfach_ln'),
  ('ln_manager', 'sonder.postfach_ln'),
  ('administrator', 'sonder.postfach_rechnung'),
  ('geschaeftsfuehrung', 'sonder.postfach_rechnung'),
  ('teamleiter', 'sonder.postfach_rechnung'),
  ('ln_manager', 'sonder.postfach_rechnung'),
  ('administrator', 'sonder.postfach_tankbeleg'),
  ('geschaeftsfuehrung', 'sonder.postfach_tankbeleg'),
  ('teamleiter', 'sonder.postfach_tankbeleg'),
  ('kraftstoff', 'sonder.postfach_tankbeleg'),
  ('ln_manager', 'sonder.postfach_tankbeleg'),
  ('administrator', 'sonder.postfach_foto'),
  ('geschaeftsfuehrung', 'sonder.postfach_foto'),
  ('teamleiter', 'sonder.postfach_foto'),
  ('einsatzleiter', 'sonder.postfach_foto'),
  ('verwaltung', 'sonder.antraege_alle_sehen'),
  ('einsatzleiter', 'sonder.antraege_alle_sehen'),
  ('lohn', 'sonder.antraege_alle_sehen'),
  ('geschaeftsfuehrung', 'sonder.antraege_alle_sehen'),
  ('teamleiter', 'sonder.antraege_alle_sehen'),
  ('administrator', 'sonder.antraege_alle_sehen'),
  ('einsatzleiter', 'sonder.antrag_krank'),
  ('geschaeftsfuehrung', 'sonder.antrag_krank'),
  ('teamleiter', 'sonder.antrag_krank'),
  ('administrator', 'sonder.antrag_krank'),
  ('geschaeftsfuehrung', 'sonder.antrag_urlaub'),
  ('teamleiter', 'sonder.antrag_urlaub'),
  ('administrator', 'sonder.antrag_urlaub'),
  ('lohn', 'sonder.antrag_urlaub'),
  ('geschaeftsfuehrung', 'sonder.antrag_sonstige'),
  ('teamleiter', 'sonder.antrag_sonstige'),
  ('administrator', 'sonder.antrag_sonstige'),
  ('unterkunft', 'sonder.uk_suche_sehen'),
  ('administrator', 'sonder.doku_alle_abteilungen'),
  ('geschaeftsfuehrung', 'sonder.doku_alle_abteilungen'),
  ('administrator', 'sonder.wochenabschluss_sehen'),
  ('geschaeftsfuehrung', 'sonder.wochenabschluss_sehen'),
  ('einsatzleiter', 'sonder.wochenabschluss_sehen'),
  ('administrator', 'sonder.woche_abrechnen'),
  ('geschaeftsfuehrung', 'sonder.woche_abrechnen'),
  ('administrator', 'sonder.ist_bestaetigen'),
  ('geschaeftsfuehrung', 'sonder.ist_bestaetigen'),
  ('einsatzleiter', 'sonder.ist_bestaetigen'),
  ('administrator', 'sonder.gewinn_sehen'),
  ('geschaeftsfuehrung', 'sonder.gewinn_sehen'),
  ('kraftstoff', 'sonder.plan_mit_auto'),
  ('administrator', 'sonder.plan_lohnschaetzung'),
  ('geschaeftsfuehrung', 'sonder.plan_lohnschaetzung'),
  ('einsatzleiter', 'sonder.plan_lohnschaetzung'),
  ('administrator', 'sonder.wa_bestaetigen'),
  ('geschaeftsfuehrung', 'sonder.wa_bestaetigen'),
  ('einsatzleiter', 'sonder.wa_bestaetigen'),
  ('kraftstoff', 'sonder.fehlendes_geld_buchen'),
  ('administrator', 'sonder.fehlendes_geld_buchen'),
  ('administrator', 'sonder.alle_postfaecher'),
  ('administrator', 'sonder.werksreset'),
  ('administrator', 'ansicht.datencenter'),
  ('geschaeftsfuehrung', 'ansicht.datencenter'),
  ('teamleiter', 'ansicht.datencenter'),
  ('einsatzleiter', 'ansicht.datencenter'),
  ('unterkunft', 'ansicht.datencenter'),
  ('fahrgemeinschaft', 'ansicht.datencenter'),
  ('statistiker', 'ansicht.datencenter'),
  ('kraftstoff', 'ansicht.datencenter'),
  ('fuhrpark', 'ansicht.datencenter'),
  ('verwaltung', 'ansicht.datencenter'),
  ('lohn', 'ansicht.datencenter'),
  ('materialwirtschaft', 'ansicht.datencenter'),
  ('ln_manager', 'ansicht.datencenter'),
  ('projektmanager', 'ansicht.datencenter'),
  ('qualitaetsmanagement', 'ansicht.datencenter'),
  ('administrator', 'ansicht.dokumentation'),
  ('geschaeftsfuehrung', 'ansicht.dokumentation'),
  ('teamleiter', 'ansicht.dokumentation'),
  ('einsatzleiter', 'ansicht.dokumentation'),
  ('unterkunft', 'ansicht.dokumentation'),
  ('fahrgemeinschaft', 'ansicht.dokumentation'),
  ('statistiker', 'ansicht.dokumentation'),
  ('kraftstoff', 'ansicht.dokumentation'),
  ('fuhrpark', 'ansicht.dokumentation'),
  ('verwaltung', 'ansicht.dokumentation'),
  ('lohn', 'ansicht.dokumentation'),
  ('materialwirtschaft', 'ansicht.dokumentation'),
  ('ln_manager', 'ansicht.dokumentation'),
  ('projektmanager', 'ansicht.dokumentation'),
  ('qualitaetsmanagement', 'ansicht.dokumentation'),
  ('administrator', 'ansicht.abweichungen'),
  ('geschaeftsfuehrung', 'ansicht.abweichungen'),
  ('teamleiter', 'ansicht.abweichungen'),
  ('einsatzleiter', 'ansicht.abweichungen'),
  ('unterkunft', 'ansicht.abweichungen'),
  ('fahrgemeinschaft', 'ansicht.abweichungen'),
  ('statistiker', 'ansicht.abweichungen'),
  ('kraftstoff', 'ansicht.abweichungen'),
  ('fuhrpark', 'ansicht.abweichungen'),
  ('verwaltung', 'ansicht.abweichungen'),
  ('lohn', 'ansicht.abweichungen'),
  ('materialwirtschaft', 'ansicht.abweichungen'),
  ('ln_manager', 'ansicht.abweichungen'),
  ('projektmanager', 'ansicht.abweichungen'),
  ('qualitaetsmanagement', 'ansicht.abweichungen'),
  ('administrator', 'ansicht.qmcockpit'),
  ('geschaeftsfuehrung', 'ansicht.qmcockpit'),
  ('qualitaetsmanagement', 'ansicht.qmcockpit'),
  ('administrator', 'ansicht.unterkunft'),
  ('geschaeftsfuehrung', 'ansicht.unterkunft'),
  ('teamleiter', 'ansicht.unterkunft'),
  ('einsatzleiter', 'ansicht.unterkunft'),
  ('unterkunft', 'ansicht.unterkunft'),
  ('fahrgemeinschaft', 'ansicht.unterkunft'),
  ('verwaltung', 'ansicht.unterkunft'),
  ('qualitaetsmanagement', 'ansicht.unterkunft'),
  ('administrator', 'ansicht.fahrgemeinschaft'),
  ('geschaeftsfuehrung', 'ansicht.fahrgemeinschaft'),
  ('teamleiter', 'ansicht.fahrgemeinschaft'),
  ('einsatzleiter', 'ansicht.fahrgemeinschaft'),
  ('unterkunft', 'ansicht.fahrgemeinschaft'),
  ('fahrgemeinschaft', 'ansicht.fahrgemeinschaft'),
  ('fuhrpark', 'ansicht.fahrgemeinschaft'),
  ('qualitaetsmanagement', 'ansicht.fahrgemeinschaft'),
  ('administrator', 'ansicht.cockpit'),
  ('geschaeftsfuehrung', 'ansicht.cockpit'),
  ('teamleiter', 'ansicht.cockpit'),
  ('einsatzleiter', 'ansicht.cockpit'),
  ('qualitaetsmanagement', 'ansicht.cockpit'),
  ('administrator', 'ansicht.gfcockpit'),
  ('geschaeftsfuehrung', 'ansicht.gfcockpit'),
  ('qualitaetsmanagement', 'ansicht.gfcockpit'),
  ('administrator', 'ansicht.berichte'),
  ('geschaeftsfuehrung', 'ansicht.berichte'),
  ('qualitaetsmanagement', 'ansicht.berichte'),
  ('administrator', 'ansicht.koord'),
  ('geschaeftsfuehrung', 'ansicht.koord'),
  ('teamleiter', 'ansicht.koord'),
  ('qualitaetsmanagement', 'ansicht.koord'),
  ('administrator', 'ansicht.todosall'),
  ('geschaeftsfuehrung', 'ansicht.todosall'),
  ('teamleiter', 'ansicht.todosall'),
  ('qualitaetsmanagement', 'ansicht.todosall'),
  ('administrator', 'ansicht.ziele'),
  ('geschaeftsfuehrung', 'ansicht.ziele'),
  ('teamleiter', 'ansicht.ziele'),
  ('qualitaetsmanagement', 'ansicht.ziele'),
  ('administrator', 'ansicht.ueberwachung'),
  ('geschaeftsfuehrung', 'ansicht.ueberwachung'),
  ('teamleiter', 'ansicht.ueberwachung'),
  ('qualitaetsmanagement', 'ansicht.ueberwachung'),
  ('administrator', 'ansicht.monat'),
  ('geschaeftsfuehrung', 'ansicht.monat'),
  ('teamleiter', 'ansicht.monat'),
  ('einsatzleiter', 'ansicht.monat'),
  ('unterkunft', 'ansicht.monat'),
  ('fahrgemeinschaft', 'ansicht.monat'),
  ('statistiker', 'ansicht.monat'),
  ('kraftstoff', 'ansicht.monat'),
  ('fuhrpark', 'ansicht.monat'),
  ('verwaltung', 'ansicht.monat'),
  ('lohn', 'ansicht.monat'),
  ('materialwirtschaft', 'ansicht.monat'),
  ('ln_manager', 'ansicht.monat'),
  ('projektmanager', 'ansicht.monat'),
  ('qualitaetsmanagement', 'ansicht.monat'),
  ('administrator', 'ansicht.finanzen'),
  ('geschaeftsfuehrung', 'ansicht.finanzen'),
  ('teamleiter', 'ansicht.finanzen'),
  ('statistiker', 'ansicht.finanzen'),
  ('qualitaetsmanagement', 'ansicht.finanzen'),
  ('administrator', 'ansicht.rentab'),
  ('geschaeftsfuehrung', 'ansicht.rentab'),
  ('teamleiter', 'ansicht.rentab'),
  ('statistiker', 'ansicht.rentab'),
  ('projektmanager', 'ansicht.rentab'),
  ('qualitaetsmanagement', 'ansicht.rentab'),
  ('administrator', 'ansicht.statzuord'),
  ('geschaeftsfuehrung', 'ansicht.statzuord'),
  ('statistiker', 'ansicht.statzuord'),
  ('qualitaetsmanagement', 'ansicht.statzuord'),
  ('administrator', 'ansicht.statkosten'),
  ('geschaeftsfuehrung', 'ansicht.statkosten'),
  ('statistiker', 'ansicht.statkosten'),
  ('qualitaetsmanagement', 'ansicht.statkosten'),
  ('administrator', 'ansicht.defizit'),
  ('geschaeftsfuehrung', 'ansicht.defizit'),
  ('statistiker', 'ansicht.defizit'),
  ('qualitaetsmanagement', 'ansicht.defizit'),
  ('administrator', 'ansicht.plan'),
  ('geschaeftsfuehrung', 'ansicht.plan'),
  ('teamleiter', 'ansicht.plan'),
  ('einsatzleiter', 'ansicht.plan'),
  ('unterkunft', 'ansicht.plan'),
  ('fahrgemeinschaft', 'ansicht.plan'),
  ('statistiker', 'ansicht.plan'),
  ('kraftstoff', 'ansicht.plan'),
  ('fuhrpark', 'ansicht.plan'),
  ('verwaltung', 'ansicht.plan'),
  ('lohn', 'ansicht.plan'),
  ('materialwirtschaft', 'ansicht.plan'),
  ('ln_manager', 'ansicht.plan'),
  ('projektmanager', 'ansicht.plan'),
  ('qualitaetsmanagement', 'ansicht.plan'),
  ('administrator', 'ansicht.quartal'),
  ('geschaeftsfuehrung', 'ansicht.quartal'),
  ('teamleiter', 'ansicht.quartal'),
  ('einsatzleiter', 'ansicht.quartal'),
  ('unterkunft', 'ansicht.quartal'),
  ('fahrgemeinschaft', 'ansicht.quartal'),
  ('statistiker', 'ansicht.quartal'),
  ('kraftstoff', 'ansicht.quartal'),
  ('fuhrpark', 'ansicht.quartal'),
  ('verwaltung', 'ansicht.quartal'),
  ('lohn', 'ansicht.quartal'),
  ('materialwirtschaft', 'ansicht.quartal'),
  ('ln_manager', 'ansicht.quartal'),
  ('projektmanager', 'ansicht.quartal'),
  ('qualitaetsmanagement', 'ansicht.quartal'),
  ('administrator', 'ansicht.bilanz'),
  ('geschaeftsfuehrung', 'ansicht.bilanz'),
  ('teamleiter', 'ansicht.bilanz'),
  ('einsatzleiter', 'ansicht.bilanz'),
  ('unterkunft', 'ansicht.bilanz'),
  ('fahrgemeinschaft', 'ansicht.bilanz'),
  ('statistiker', 'ansicht.bilanz'),
  ('kraftstoff', 'ansicht.bilanz'),
  ('fuhrpark', 'ansicht.bilanz'),
  ('verwaltung', 'ansicht.bilanz'),
  ('lohn', 'ansicht.bilanz'),
  ('materialwirtschaft', 'ansicht.bilanz'),
  ('ln_manager', 'ansicht.bilanz'),
  ('projektmanager', 'ansicht.bilanz'),
  ('qualitaetsmanagement', 'ansicht.bilanz'),
  ('administrator', 'ansicht.postfach'),
  ('geschaeftsfuehrung', 'ansicht.postfach'),
  ('teamleiter', 'ansicht.postfach'),
  ('einsatzleiter', 'ansicht.postfach'),
  ('unterkunft', 'ansicht.postfach'),
  ('fahrgemeinschaft', 'ansicht.postfach'),
  ('statistiker', 'ansicht.postfach'),
  ('kraftstoff', 'ansicht.postfach'),
  ('fuhrpark', 'ansicht.postfach'),
  ('verwaltung', 'ansicht.postfach'),
  ('lohn', 'ansicht.postfach'),
  ('materialwirtschaft', 'ansicht.postfach'),
  ('ln_manager', 'ansicht.postfach'),
  ('projektmanager', 'ansicht.postfach'),
  ('qualitaetsmanagement', 'ansicht.postfach'),
  ('administrator', 'ansicht.fuel'),
  ('geschaeftsfuehrung', 'ansicht.fuel'),
  ('teamleiter', 'ansicht.fuel'),
  ('kraftstoff', 'ansicht.fuel'),
  ('lohn', 'ansicht.fuel'),
  ('qualitaetsmanagement', 'ansicht.fuel'),
  ('administrator', 'ansicht.fzliste'),
  ('geschaeftsfuehrung', 'ansicht.fzliste'),
  ('einsatzleiter', 'ansicht.fzliste'),
  ('fahrgemeinschaft', 'ansicht.fzliste'),
  ('kraftstoff', 'ansicht.fzliste'),
  ('fuhrpark', 'ansicht.fzliste'),
  ('qualitaetsmanagement', 'ansicht.fzliste'),
  ('administrator', 'ansicht.fzzuord'),
  ('geschaeftsfuehrung', 'ansicht.fzzuord'),
  ('einsatzleiter', 'ansicht.fzzuord'),
  ('fahrgemeinschaft', 'ansicht.fzzuord'),
  ('kraftstoff', 'ansicht.fzzuord'),
  ('fuhrpark', 'ansicht.fzzuord'),
  ('qualitaetsmanagement', 'ansicht.fzzuord'),
  ('administrator', 'ansicht.fzprotokoll'),
  ('geschaeftsfuehrung', 'ansicht.fzprotokoll'),
  ('einsatzleiter', 'ansicht.fzprotokoll'),
  ('kraftstoff', 'ansicht.fzprotokoll'),
  ('fuhrpark', 'ansicht.fzprotokoll'),
  ('qualitaetsmanagement', 'ansicht.fzprotokoll'),
  ('administrator', 'ansicht.fzpostfach'),
  ('geschaeftsfuehrung', 'ansicht.fzpostfach'),
  ('einsatzleiter', 'ansicht.fzpostfach'),
  ('kraftstoff', 'ansicht.fzpostfach'),
  ('fuhrpark', 'ansicht.fzpostfach'),
  ('qualitaetsmanagement', 'ansicht.fzpostfach'),
  ('administrator', 'ansicht.fzfuehrerschein'),
  ('geschaeftsfuehrung', 'ansicht.fzfuehrerschein'),
  ('einsatzleiter', 'ansicht.fzfuehrerschein'),
  ('kraftstoff', 'ansicht.fzfuehrerschein'),
  ('fuhrpark', 'ansicht.fzfuehrerschein'),
  ('qualitaetsmanagement', 'ansicht.fzfuehrerschein'),
  ('administrator', 'ansicht.fzadac'),
  ('geschaeftsfuehrung', 'ansicht.fzadac'),
  ('einsatzleiter', 'ansicht.fzadac'),
  ('kraftstoff', 'ansicht.fzadac'),
  ('fuhrpark', 'ansicht.fzadac'),
  ('qualitaetsmanagement', 'ansicht.fzadac'),
  ('administrator', 'ansicht.fzwartung'),
  ('geschaeftsfuehrung', 'ansicht.fzwartung'),
  ('einsatzleiter', 'ansicht.fzwartung'),
  ('kraftstoff', 'ansicht.fzwartung'),
  ('fuhrpark', 'ansicht.fzwartung'),
  ('qualitaetsmanagement', 'ansicht.fzwartung'),
  ('administrator', 'ansicht.fzereignis'),
  ('geschaeftsfuehrung', 'ansicht.fzereignis'),
  ('einsatzleiter', 'ansicht.fzereignis'),
  ('kraftstoff', 'ansicht.fzereignis'),
  ('fuhrpark', 'ansicht.fzereignis'),
  ('qualitaetsmanagement', 'ansicht.fzereignis'),
  ('administrator', 'ansicht.fzfahrten'),
  ('geschaeftsfuehrung', 'ansicht.fzfahrten'),
  ('einsatzleiter', 'ansicht.fzfahrten'),
  ('kraftstoff', 'ansicht.fzfahrten'),
  ('fuhrpark', 'ansicht.fzfahrten'),
  ('qualitaetsmanagement', 'ansicht.fzfahrten'),
  ('administrator', 'ansicht.fzversicherung'),
  ('geschaeftsfuehrung', 'ansicht.fzversicherung'),
  ('kraftstoff', 'ansicht.fzversicherung'),
  ('fuhrpark', 'ansicht.fzversicherung'),
  ('verwaltung', 'ansicht.fzversicherung'),
  ('qualitaetsmanagement', 'ansicht.fzversicherung'),
  ('administrator', 'ansicht.fzkosten'),
  ('geschaeftsfuehrung', 'ansicht.fzkosten'),
  ('kraftstoff', 'ansicht.fzkosten'),
  ('fuhrpark', 'ansicht.fzkosten'),
  ('verwaltung', 'ansicht.fzkosten'),
  ('qualitaetsmanagement', 'ansicht.fzkosten'),
  ('administrator', 'ansicht.material'),
  ('geschaeftsfuehrung', 'ansicht.material'),
  ('teamleiter', 'ansicht.material'),
  ('einsatzleiter', 'ansicht.material'),
  ('materialwirtschaft', 'ansicht.material'),
  ('qualitaetsmanagement', 'ansicht.material'),
  ('administrator', 'ansicht.matverfolgung'),
  ('geschaeftsfuehrung', 'ansicht.matverfolgung'),
  ('teamleiter', 'ansicht.matverfolgung'),
  ('einsatzleiter', 'ansicht.matverfolgung'),
  ('materialwirtschaft', 'ansicht.matverfolgung'),
  ('qualitaetsmanagement', 'ansicht.matverfolgung'),
  ('administrator', 'ansicht.ln'),
  ('geschaeftsfuehrung', 'ansicht.ln'),
  ('teamleiter', 'ansicht.ln'),
  ('ln_manager', 'ansicht.ln'),
  ('qualitaetsmanagement', 'ansicht.ln'),
  ('administrator', 'ansicht.wa'),
  ('geschaeftsfuehrung', 'ansicht.wa'),
  ('teamleiter', 'ansicht.wa'),
  ('einsatzleiter', 'ansicht.wa'),
  ('qualitaetsmanagement', 'ansicht.wa'),
  ('administrator', 'ansicht.unbest'),
  ('geschaeftsfuehrung', 'ansicht.unbest'),
  ('teamleiter', 'ansicht.unbest'),
  ('einsatzleiter', 'ansicht.unbest'),
  ('lohn', 'ansicht.unbest'),
  ('qualitaetsmanagement', 'ansicht.unbest'),
  ('administrator', 'ansicht.durchfuehrung'),
  ('geschaeftsfuehrung', 'ansicht.durchfuehrung'),
  ('teamleiter', 'ansicht.durchfuehrung'),
  ('einsatzleiter', 'ansicht.durchfuehrung'),
  ('lohn', 'ansicht.durchfuehrung'),
  ('qualitaetsmanagement', 'ansicht.durchfuehrung'),
  ('administrator', 'ansicht.msgs'),
  ('geschaeftsfuehrung', 'ansicht.msgs'),
  ('teamleiter', 'ansicht.msgs'),
  ('einsatzleiter', 'ansicht.msgs'),
  ('unterkunft', 'ansicht.msgs'),
  ('fahrgemeinschaft', 'ansicht.msgs'),
  ('statistiker', 'ansicht.msgs'),
  ('kraftstoff', 'ansicht.msgs'),
  ('fuhrpark', 'ansicht.msgs'),
  ('verwaltung', 'ansicht.msgs'),
  ('lohn', 'ansicht.msgs'),
  ('materialwirtschaft', 'ansicht.msgs'),
  ('ln_manager', 'ansicht.msgs'),
  ('projektmanager', 'ansicht.msgs'),
  ('qualitaetsmanagement', 'ansicht.msgs'),
  ('administrator', 'ansicht.antr'),
  ('geschaeftsfuehrung', 'ansicht.antr'),
  ('teamleiter', 'ansicht.antr'),
  ('einsatzleiter', 'ansicht.antr'),
  ('verwaltung', 'ansicht.antr'),
  ('lohn', 'ansicht.antr'),
  ('qualitaetsmanagement', 'ansicht.antr'),
  ('administrator', 'ansicht.abwesenheiten'),
  ('geschaeftsfuehrung', 'ansicht.abwesenheiten'),
  ('teamleiter', 'ansicht.abwesenheiten'),
  ('einsatzleiter', 'ansicht.abwesenheiten'),
  ('unterkunft', 'ansicht.abwesenheiten'),
  ('fahrgemeinschaft', 'ansicht.abwesenheiten'),
  ('verwaltung', 'ansicht.abwesenheiten'),
  ('lohn', 'ansicht.abwesenheiten'),
  ('qualitaetsmanagement', 'ansicht.abwesenheiten'),
  ('administrator', 'ansicht.lohnauto'),
  ('geschaeftsfuehrung', 'ansicht.lohnauto'),
  ('einsatzleiter', 'ansicht.lohnauto'),
  ('lohn', 'ansicht.lohnauto'),
  ('qualitaetsmanagement', 'ansicht.lohnauto'),
  ('administrator', 'ansicht.lohn'),
  ('geschaeftsfuehrung', 'ansicht.lohn'),
  ('lohn', 'ansicht.lohn'),
  ('qualitaetsmanagement', 'ansicht.lohn'),
  ('administrator', 'ansicht.lohnmonat'),
  ('geschaeftsfuehrung', 'ansicht.lohnmonat'),
  ('lohn', 'ansicht.lohnmonat'),
  ('qualitaetsmanagement', 'ansicht.lohnmonat'),
  ('administrator', 'ansicht.loehne'),
  ('geschaeftsfuehrung', 'ansicht.loehne'),
  ('lohn', 'ansicht.loehne'),
  ('qualitaetsmanagement', 'ansicht.loehne'),
  ('administrator', 'ansicht.speicher'),
  ('geschaeftsfuehrung', 'ansicht.speicher'),
  ('ln_manager', 'ansicht.speicher'),
  ('qualitaetsmanagement', 'ansicht.speicher'),
  ('administrator', 'ansicht.verlauf'),
  ('geschaeftsfuehrung', 'ansicht.verlauf'),
  ('teamleiter', 'ansicht.verlauf'),
  ('qualitaetsmanagement', 'ansicht.verlauf'),
  ('administrator', 'ansicht.projekte'),
  ('geschaeftsfuehrung', 'ansicht.projekte'),
  ('teamleiter', 'ansicht.projekte'),
  ('statistiker', 'ansicht.projekte'),
  ('projektmanager', 'ansicht.projekte'),
  ('qualitaetsmanagement', 'ansicht.projekte'),
  ('administrator', 'ansicht.diagnose'),
  ('qualitaetsmanagement', 'ansicht.diagnose'),
  ('administrator', 'ansicht.stamm'),
  ('geschaeftsfuehrung', 'ansicht.stamm'),
  ('teamleiter', 'ansicht.stamm'),
  ('einsatzleiter', 'ansicht.stamm'),
  ('verwaltung', 'ansicht.stamm'),
  ('qualitaetsmanagement', 'ansicht.stamm'),
  ('administrator', 'ansicht.dokumente'),
  ('geschaeftsfuehrung', 'ansicht.dokumente'),
  ('verwaltung', 'ansicht.dokumente'),
  ('qualitaetsmanagement', 'ansicht.dokumente'),
  ('administrator', 'ansicht.schulungen'),
  ('geschaeftsfuehrung', 'ansicht.schulungen'),
  ('verwaltung', 'ansicht.schulungen'),
  ('qualitaetsmanagement', 'ansicht.schulungen'),
  ('administrator', 'ansicht.urlaubverw'),
  ('geschaeftsfuehrung', 'ansicht.urlaubverw'),
  ('verwaltung', 'ansicht.urlaubverw'),
  ('qualitaetsmanagement', 'ansicht.urlaubverw'),
  ('administrator', 'ansicht.bestaetigungen'),
  ('geschaeftsfuehrung', 'ansicht.bestaetigungen'),
  ('verwaltung', 'ansicht.bestaetigungen'),
  ('qualitaetsmanagement', 'ansicht.bestaetigungen'),
  ('administrator', 'ansicht.kosten'),
  ('geschaeftsfuehrung', 'ansicht.kosten'),
  ('verwaltung', 'ansicht.kosten'),
  ('qualitaetsmanagement', 'ansicht.kosten'),
  ('administrator', 'ansicht.psakleidung'),
  ('geschaeftsfuehrung', 'ansicht.psakleidung'),
  ('verwaltung', 'ansicht.psakleidung'),
  ('qualitaetsmanagement', 'ansicht.psakleidung'),
  ('administrator', 'ansicht.medizinisch'),
  ('geschaeftsfuehrung', 'ansicht.medizinisch'),
  ('verwaltung', 'ansicht.medizinisch'),
  ('qualitaetsmanagement', 'ansicht.medizinisch'),
  ('administrator', 'ansicht.notation'),
  ('geschaeftsfuehrung', 'ansicht.notation'),
  ('teamleiter', 'ansicht.notation'),
  ('einsatzleiter', 'ansicht.notation'),
  ('qualitaetsmanagement', 'ansicht.notation'),
  ('administrator', 'ansicht.todos'),
  ('geschaeftsfuehrung', 'ansicht.todos'),
  ('teamleiter', 'ansicht.todos'),
  ('einsatzleiter', 'ansicht.todos'),
  ('unterkunft', 'ansicht.todos'),
  ('fahrgemeinschaft', 'ansicht.todos'),
  ('statistiker', 'ansicht.todos'),
  ('kraftstoff', 'ansicht.todos'),
  ('fuhrpark', 'ansicht.todos'),
  ('verwaltung', 'ansicht.todos'),
  ('lohn', 'ansicht.todos'),
  ('materialwirtschaft', 'ansicht.todos'),
  ('ln_manager', 'ansicht.todos'),
  ('projektmanager', 'ansicht.todos'),
  ('qualitaetsmanagement', 'ansicht.todos'),
  ('administrator', 'ansicht.konto'),
  ('geschaeftsfuehrung', 'ansicht.konto'),
  ('teamleiter', 'ansicht.konto'),
  ('einsatzleiter', 'ansicht.konto'),
  ('unterkunft', 'ansicht.konto'),
  ('fahrgemeinschaft', 'ansicht.konto'),
  ('statistiker', 'ansicht.konto'),
  ('kraftstoff', 'ansicht.konto'),
  ('fuhrpark', 'ansicht.konto'),
  ('verwaltung', 'ansicht.konto'),
  ('lohn', 'ansicht.konto'),
  ('materialwirtschaft', 'ansicht.konto'),
  ('ln_manager', 'ansicht.konto'),
  ('projektmanager', 'ansicht.konto'),
  ('qualitaetsmanagement', 'ansicht.konto'),
  ('administrator', 'ansicht.showroom'),
  ('geschaeftsfuehrung', 'ansicht.showroom'),
  ('teamleiter', 'ansicht.showroom'),
  ('einsatzleiter', 'ansicht.showroom'),
  ('unterkunft', 'ansicht.showroom'),
  ('fahrgemeinschaft', 'ansicht.showroom'),
  ('statistiker', 'ansicht.showroom'),
  ('kraftstoff', 'ansicht.showroom'),
  ('fuhrpark', 'ansicht.showroom'),
  ('verwaltung', 'ansicht.showroom'),
  ('lohn', 'ansicht.showroom'),
  ('materialwirtschaft', 'ansicht.showroom'),
  ('ln_manager', 'ansicht.showroom'),
  ('projektmanager', 'ansicht.showroom'),
  ('qualitaetsmanagement', 'ansicht.showroom'),
  ('administrator', 'ansicht.entscheidungen'),
  ('geschaeftsfuehrung', 'ansicht.entscheidungen'),
  ('qualitaetsmanagement', 'ansicht.entscheidungen'),
  ('administrator', 'ansicht.assistent'),
  ('geschaeftsfuehrung', 'ansicht.assistent'),
  ('teamleiter', 'ansicht.assistent'),
  ('einsatzleiter', 'ansicht.assistent'),
  ('unterkunft', 'ansicht.assistent'),
  ('fahrgemeinschaft', 'ansicht.assistent'),
  ('statistiker', 'ansicht.assistent'),
  ('kraftstoff', 'ansicht.assistent'),
  ('fuhrpark', 'ansicht.assistent'),
  ('verwaltung', 'ansicht.assistent'),
  ('lohn', 'ansicht.assistent'),
  ('materialwirtschaft', 'ansicht.assistent'),
  ('ln_manager', 'ansicht.assistent'),
  ('projektmanager', 'ansicht.assistent'),
  ('qualitaetsmanagement', 'ansicht.assistent'),
  ('administrator', 'ansicht.lage'),
  ('geschaeftsfuehrung', 'ansicht.lage'),
  ('teamleiter', 'ansicht.lage'),
  ('einsatzleiter', 'ansicht.lage'),
  ('unterkunft', 'ansicht.lage'),
  ('fahrgemeinschaft', 'ansicht.lage'),
  ('statistiker', 'ansicht.lage'),
  ('kraftstoff', 'ansicht.lage'),
  ('fuhrpark', 'ansicht.lage'),
  ('verwaltung', 'ansicht.lage'),
  ('lohn', 'ansicht.lage'),
  ('materialwirtschaft', 'ansicht.lage'),
  ('ln_manager', 'ansicht.lage'),
  ('projektmanager', 'ansicht.lage'),
  ('qualitaetsmanagement', 'ansicht.lage'),
  ('administrator', 'ansicht.auditmappe'),
  ('geschaeftsfuehrung', 'ansicht.auditmappe'),
  ('qualitaetsmanagement', 'ansicht.auditmappe'),
  ('administrator', 'lesen.bilanz.01'),
  ('geschaeftsfuehrung', 'lesen.bilanz.01'),
  ('teamleiter', 'lesen.bilanz.01'),
  ('einsatzleiter', 'lesen.bilanz.01'),
  ('unterkunft', 'lesen.bilanz.01'),
  ('fahrgemeinschaft', 'lesen.bilanz.01'),
  ('statistiker', 'lesen.bilanz.01'),
  ('kraftstoff', 'lesen.bilanz.01'),
  ('fuhrpark', 'lesen.bilanz.01'),
  ('verwaltung', 'lesen.bilanz.01'),
  ('lohn', 'lesen.bilanz.01'),
  ('materialwirtschaft', 'lesen.bilanz.01'),
  ('ln_manager', 'lesen.bilanz.01'),
  ('projektmanager', 'lesen.bilanz.01'),
  ('qualitaetsmanagement', 'lesen.bilanz.01'),
  ('administrator', 'lesen.bilanz.02'),
  ('geschaeftsfuehrung', 'lesen.bilanz.02'),
  ('teamleiter', 'lesen.bilanz.02'),
  ('einsatzleiter', 'lesen.bilanz.02'),
  ('unterkunft', 'lesen.bilanz.02'),
  ('fahrgemeinschaft', 'lesen.bilanz.02'),
  ('statistiker', 'lesen.bilanz.02'),
  ('kraftstoff', 'lesen.bilanz.02'),
  ('fuhrpark', 'lesen.bilanz.02'),
  ('verwaltung', 'lesen.bilanz.02'),
  ('lohn', 'lesen.bilanz.02'),
  ('materialwirtschaft', 'lesen.bilanz.02'),
  ('ln_manager', 'lesen.bilanz.02'),
  ('projektmanager', 'lesen.bilanz.02'),
  ('qualitaetsmanagement', 'lesen.bilanz.02'),
  ('administrator', 'lesen.bilanz.03'),
  ('geschaeftsfuehrung', 'lesen.bilanz.03'),
  ('teamleiter', 'lesen.bilanz.03'),
  ('einsatzleiter', 'lesen.bilanz.03'),
  ('unterkunft', 'lesen.bilanz.03'),
  ('fahrgemeinschaft', 'lesen.bilanz.03'),
  ('statistiker', 'lesen.bilanz.03'),
  ('kraftstoff', 'lesen.bilanz.03'),
  ('fuhrpark', 'lesen.bilanz.03'),
  ('verwaltung', 'lesen.bilanz.03'),
  ('lohn', 'lesen.bilanz.03'),
  ('materialwirtschaft', 'lesen.bilanz.03'),
  ('ln_manager', 'lesen.bilanz.03'),
  ('projektmanager', 'lesen.bilanz.03'),
  ('qualitaetsmanagement', 'lesen.bilanz.03'),
  ('administrator', 'lesen.bilanz.04'),
  ('geschaeftsfuehrung', 'lesen.bilanz.04'),
  ('statistiker', 'lesen.bilanz.04'),
  ('kraftstoff', 'lesen.bilanz.04'),
  ('fuhrpark', 'lesen.bilanz.04'),
  ('administrator', 'lesen.bilanz.05'),
  ('geschaeftsfuehrung', 'lesen.bilanz.05'),
  ('teamleiter', 'lesen.bilanz.05'),
  ('einsatzleiter', 'lesen.bilanz.05'),
  ('unterkunft', 'lesen.bilanz.05'),
  ('fahrgemeinschaft', 'lesen.bilanz.05'),
  ('statistiker', 'lesen.bilanz.05'),
  ('kraftstoff', 'lesen.bilanz.05'),
  ('fuhrpark', 'lesen.bilanz.05'),
  ('verwaltung', 'lesen.bilanz.05'),
  ('lohn', 'lesen.bilanz.05'),
  ('materialwirtschaft', 'lesen.bilanz.05'),
  ('ln_manager', 'lesen.bilanz.05'),
  ('projektmanager', 'lesen.bilanz.05'),
  ('qualitaetsmanagement', 'lesen.bilanz.05'),
  ('administrator', 'lesen.bilanz.06'),
  ('geschaeftsfuehrung', 'lesen.bilanz.06'),
  ('teamleiter', 'lesen.bilanz.06'),
  ('einsatzleiter', 'lesen.bilanz.06'),
  ('statistiker', 'lesen.bilanz.06'),
  ('materialwirtschaft', 'lesen.bilanz.06'),
  ('qualitaetsmanagement', 'lesen.bilanz.06'),
  ('administrator', 'lesen.bilanz.07'),
  ('geschaeftsfuehrung', 'lesen.bilanz.07'),
  ('teamleiter', 'lesen.bilanz.07'),
  ('einsatzleiter', 'lesen.bilanz.07'),
  ('statistiker', 'lesen.bilanz.07'),
  ('ln_manager', 'lesen.bilanz.07'),
  ('qualitaetsmanagement', 'lesen.bilanz.07'),
  ('administrator', 'lesen.bilanz.08'),
  ('geschaeftsfuehrung', 'lesen.bilanz.08'),
  ('teamleiter', 'lesen.bilanz.08'),
  ('einsatzleiter', 'lesen.bilanz.08'),
  ('statistiker', 'lesen.bilanz.08'),
  ('ln_manager', 'lesen.bilanz.08'),
  ('qualitaetsmanagement', 'lesen.bilanz.08'),
  ('administrator', 'lesen.bilanz.09'),
  ('geschaeftsfuehrung', 'lesen.bilanz.09'),
  ('teamleiter', 'lesen.bilanz.09'),
  ('einsatzleiter', 'lesen.bilanz.09'),
  ('unterkunft', 'lesen.bilanz.09'),
  ('fahrgemeinschaft', 'lesen.bilanz.09'),
  ('statistiker', 'lesen.bilanz.09'),
  ('kraftstoff', 'lesen.bilanz.09'),
  ('fuhrpark', 'lesen.bilanz.09'),
  ('verwaltung', 'lesen.bilanz.09'),
  ('lohn', 'lesen.bilanz.09'),
  ('materialwirtschaft', 'lesen.bilanz.09'),
  ('ln_manager', 'lesen.bilanz.09'),
  ('projektmanager', 'lesen.bilanz.09'),
  ('qualitaetsmanagement', 'lesen.bilanz.09'),
  ('administrator', 'lesen.thema.allgemein'),
  ('geschaeftsfuehrung', 'lesen.thema.allgemein'),
  ('teamleiter', 'lesen.thema.allgemein'),
  ('einsatzleiter', 'lesen.thema.allgemein'),
  ('unterkunft', 'lesen.thema.allgemein'),
  ('fahrgemeinschaft', 'lesen.thema.allgemein'),
  ('fuhrpark', 'lesen.thema.allgemein'),
  ('verwaltung', 'lesen.thema.allgemein'),
  ('projektmanager', 'lesen.thema.allgemein'),
  ('qualitaetsmanagement', 'lesen.thema.allgemein'),
  ('administrator', 'lesen.thema.problem'),
  ('geschaeftsfuehrung', 'lesen.thema.problem'),
  ('teamleiter', 'lesen.thema.problem'),
  ('einsatzleiter', 'lesen.thema.problem'),
  ('unterkunft', 'lesen.thema.problem'),
  ('fahrgemeinschaft', 'lesen.thema.problem'),
  ('fuhrpark', 'lesen.thema.problem'),
  ('verwaltung', 'lesen.thema.problem'),
  ('projektmanager', 'lesen.thema.problem'),
  ('qualitaetsmanagement', 'lesen.thema.problem'),
  ('administrator', 'lesen.thema.lohn'),
  ('geschaeftsfuehrung', 'lesen.thema.lohn'),
  ('teamleiter', 'lesen.thema.lohn'),
  ('lohn', 'lesen.thema.lohn'),
  ('administrator', 'lesen.thema.kraftstoff'),
  ('geschaeftsfuehrung', 'lesen.thema.kraftstoff'),
  ('teamleiter', 'lesen.thema.kraftstoff'),
  ('kraftstoff', 'lesen.thema.kraftstoff'),
  ('administrator', 'lesen.thema.material'),
  ('geschaeftsfuehrung', 'lesen.thema.material'),
  ('teamleiter', 'lesen.thema.material'),
  ('materialwirtschaft', 'lesen.thema.material'),
  ('administrator', 'lesen.thema.ln'),
  ('geschaeftsfuehrung', 'lesen.thema.ln'),
  ('teamleiter', 'lesen.thema.ln'),
  ('ln_manager', 'lesen.thema.ln')
on conflict do nothing;
insert into public.ansicht_rechte (ansicht, permission) values
  ('plan', 'plan.select'),
  ('quartal', 'plan.select'),
  ('bilanz', 'plan.select'),
  ('datencenter', 'dateien.select'),
  ('postfach', 'dateien.select'),
  ('notation', 'stellungnahmen.select'),
  ('notation', 'notation.daten_lesen'),
  ('cockpit', 'plan.select'),
  ('gfcockpit', 'plan.select'),
  ('berichte', 'berichte.select'),
  ('finanzen', 'rentabilitaet.select'),
  ('rentab', 'statistik.select'),
  ('rentab', 'rentabilitaet.select'),
  ('statzuord', 'statistik.select'),
  ('defizit', 'statistik.select'),
  ('todosall', 'todos.alle_lesen'),
  ('fuel', 'kraftstoff.select'),
  ('fzliste', 'fuhrpark.select'),
  ('fzliste', 'fuhrpark.daten_lesen'),
  ('fzzuord', 'fuhrpark.select'),
  ('fzzuord', 'fuhrpark.daten_lesen'),
  ('fzprotokoll', 'fuhrpark.select'),
  ('fzprotokoll', 'fuhrpark.daten_lesen'),
  ('fzpostfach', 'fuhrpark.select'),
  ('fzpostfach', 'fuhrpark.daten_lesen'),
  ('fzfuehrerschein', 'fuhrpark.select'),
  ('fzfuehrerschein', 'fuhrpark.daten_lesen'),
  ('fzadac', 'fuhrpark.select'),
  ('fzadac', 'fuhrpark.daten_lesen'),
  ('fzwartung', 'fuhrpark.select'),
  ('fzwartung', 'fuhrpark.daten_lesen'),
  ('fzereignis', 'fuhrpark.select'),
  ('fzereignis', 'fuhrpark.daten_lesen'),
  ('fzfahrten', 'fuhrpark.select'),
  ('fzfahrten', 'fuhrpark.daten_lesen'),
  ('fzversicherung', 'fuhrpark.select'),
  ('fzversicherung', 'fuhrpark.daten_lesen'),
  ('fzkosten', 'fuhrpark.select'),
  ('fzkosten', 'fuhrpark.daten_lesen'),
  ('material', 'material.select'),
  ('matverfolgung', 'material.select'),
  ('ln', 'ln.select'),
  ('speicher', 'ln.select'),
  ('wa', 'whatsapp.select'),
  ('unbest', 'durchfuehrung.select'),
  ('durchfuehrung', 'durchfuehrung.select'),
  ('msgs', 'mitteilungen.select'),
  ('dokumentation', 'dokumentation.select'),
  ('verlauf', 'verlauf.select'),
  ('projekte', 'projekte.select'),
  ('stamm', 'mitarbeiter.select'),
  ('stamm', 'verwaltung.daten_lesen'),
  ('dokumente', 'dokumente.select'),
  ('dokumente', 'verwaltung.daten_lesen'),
  ('schulungen', 'schulungen.select'),
  ('schulungen', 'verwaltung.daten_lesen'),
  ('urlaubverw', 'urlaub.select'),
  ('urlaubverw', 'verwaltung.daten_lesen'),
  ('bestaetigungen', 'plan.select'),
  ('kosten', 'kosten.select'),
  ('kosten', 'verwaltung.daten_lesen'),
  ('psakleidung', 'psa.select'),
  ('psakleidung', 'verwaltung.daten_lesen'),
  ('medizinisch', 'verwaltung.daten_lesen'),
  ('unterkunft', 'unterkunft.select'),
  ('fahrgemeinschaft', 'fahrgemeinschaft.select')
on conflict do nothing;
-- <<< W4-SAAT

-- `schreiben.<bereich>` : la liste EFFECTIVE d'aujourd'hui — surcharge des
-- Stammdaten si elle est exploitable (au moins un profil connu ; Administrator
-- toujours dedans), sinon le standard du code. `schreibRollen`, mot pour mot.
create or replace function public.schreibrecht_effektiv(p_bereich text, p_override text[])
returns text[]
language sql stable
as $$
  select case
    when coalesce(array_length(g, 1), 0) = 0 then
      (select k.standard from public.rechte_katalog k where k.recht = 'schreiben.' || p_bereich)
    when 'master' = any (g) then g
    else array['master'] || g end
  from (select array(select unnest(p_override)
                     intersect
                     select p.drole from public.app_state_dispo_profil p) as g) x;
$$;
revoke all on function public.schreibrecht_effektiv(text, text[]) from public, anon, authenticated;
grant execute on function public.schreibrecht_effektiv(text, text[]) to service_role;

-- Pose role_permissions[schreiben.<bereich>] = cette liste (profils de l'écran).
create or replace function public.schreibrecht_angleichen(p_bereich text, p_droles text[])
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_rollen public.rolle[] := array(
    select distinct public.rolle_aus_drole('disposition', d)
      from unnest(coalesce(p_droles, '{}')) d
     where public.rolle_aus_drole('disposition', d) is not null);
begin
  delete from public.role_permissions
   where permission = 'schreiben.' || p_bereich
     and not (rolle = any (v_rollen));
  insert into public.role_permissions (rolle, permission)
  select r, 'schreiben.' || p_bereich from unnest(v_rollen) r
  on conflict do nothing;
end;
$$;
revoke all on function public.schreibrecht_angleichen(text, text[]) from public, anon, authenticated;
grant execute on function public.schreibrecht_angleichen(text, text[]) to service_role;

do $$
declare b record;
begin
  for b in
    select substr(k.recht, 11) as bereich, o.droles
      from public.rechte_katalog k
      left join public.app_state_bereich_override o on o.bereich = substr(k.recht, 11)
     where k.art = 'schreiben'
  loop
    perform public.schreibrecht_angleichen(b.bereich,
      public.schreibrecht_effektiv(b.bereich, coalesce(b.droles, '{}')));
  end loop;
end $$;

-- Les droits serveur historiques entrent au catalogue (libellé = nom ; la
-- phrase dit ce que fait la sorte). Ceux qu'un lot ajoutera plus tard
-- s'affichent quand même à l'écran : il lit role_permissions.
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung)
select distinct rp.permission,
       case when rp.permission ~ '\.(select|lesen)$' then 'lesen' else 'schreiben' end,
       'Datenbank',
       rp.permission,
       case when rp.permission ~ '\.(select|lesen)$'
            then 'Datenbank-Recht: darf diese Daten auf dem Server lesen (' || rp.permission || ').'
            else 'Datenbank-Recht: darf diese Daten auf dem Server ändern (' || rp.permission || ').' end
  from public.role_permissions rp
 where not exists (select 1 from public.rechte_katalog k where k.recht = rp.permission)
on conflict do nothing;
-- Les droits nommés par les lots voisins du 27.10 (RLS-Lesen, DB-2, W3) : leur
-- phrase allemande, posée ici pour l'écran — la saat de la permission reste
-- dans LEUR migration.
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung) values
  ('kraftstoff.daten_lesen', 'lesen', 'Kraftstoff', 'Kraftstoff-Anfragen aller lesen', 'Liest alle Kraftstoff-Anfragen; ohne dieses Recht nur die eigenen.'),
  ('notation.daten_lesen', 'lesen', 'Planung', 'Notation vollständig lesen', 'Liest die gesamte Notation (Bewertungen und Stellungnahmen).'),
  ('fuhrpark.daten_lesen', 'lesen', 'Fuhrpark', 'Fuhrpark-Daten vollständig lesen', 'Liest alle Fuhrpark-Daten.'),
  ('verwaltung.daten_lesen', 'lesen', 'Personal & Kosten', 'Verwaltungs-Daten vollständig lesen', 'Liest alle Daten der Verwaltung.'),
  ('verlauf.alle_lesen', 'lesen', 'Protokoll', 'Verlauf aller lesen', 'Sieht im Verlauf alle Einträge; ohne dieses Recht nur die eigenen.'),
  ('lohn.betraege_lesen', 'lesen', 'Lohn', 'Lohnbeträge je Person (Server)', 'Der Server liefert Euro-Beträge je Person (Monatsabschluss, Zeitbefunde, Lohnabrechnungen, Lohnbuch). Gehört zu „Verdienst € je Person sehen“.'),
  ('abschluss.summen_lesen', 'lesen', 'Lohn', 'Monatssummen und Rentabilität lesen', 'Liest die Summen und die Rentabilität im Monatsfoto.'),
  ('lohn.saetze_lesen', 'lesen', 'Lohn', 'Stundensätze und Lohnkonditionen lesen', 'Liest Stundensätze und Lohnkonditionen.'),
  ('personal.gesundheit_lesen', 'lesen', 'Personal & Kosten', 'Gesundheitsunterlagen lesen', 'Liest die AU-Dateien der Krankmeldungen; medizinische Dokumente der Personalakte brauchen zusätzlich „Personal lesen“ (personal.select). Der Mitarbeiter liest seine eigene Datei immer.'),
  ('lohn.vertragsstunden_pflegen', 'schreiben', 'Lohn', 'Vertragsstunden pflegen', 'Pflegt die vertraglichen Wochenstunden (Stundenkonto nach Vertrag).'),
  ('kraftstoff.doppelbeleg_freigeben', 'sonder', 'Kraftstoff', 'Doppelten Tankbeleg freigeben', 'Gibt einen echten Zweit-Tankbeleg frei, der sonst als Doppel abgewiesen würde; Grund ist Pflicht.')
on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label, erklaerung = excluded.erklaerung;

-- Un droit semé plus tard (une migration d'un autre lot) entre au catalogue
-- de lui-même : l'écran le montre, `rechte_setzen` le connaît.
create or replace function public.rechte_katalog_nachziehen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung)
  values (new.permission,
          case when new.permission ~ '\.(select|lesen)$' or new.permission ~ '_lesen$' then 'lesen' else 'schreiben' end,
          'Datenbank', new.permission,
          'Datenbank-Recht (' || new.permission || ').')
  on conflict do nothing;
  -- 27.10.2026 · Inhaber : « master/administrator hat immer alles » — aussi
  -- pour un droit semé plus tard par un autre lot.
  if new.rolle <> 'administrator' then
    insert into public.role_permissions (rolle, permission) values ('administrator', new.permission)
    on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function public.rechte_katalog_nachziehen() from public, anon, authenticated;
drop trigger if exists trg_rechte_katalog_nachziehen on public.role_permissions;
create trigger trg_rechte_katalog_nachziehen
  after insert on public.role_permissions
  for each row execute function public.rechte_katalog_nachziehen();

update public.rechte_katalog set unentziehbar = array['master']
 where art <> 'ansicht' and not ('master' = any (unentziehbar))
   and exists (select 1 from public.role_permissions rp
                where rp.permission = recht and rp.rolle = 'administrator');

-- ④ ---------------------------------------------------------------------------
-- La matrice d'écriture de app_state juge par DROIT NOMMÉ (union des rôles).
-- Ses silences ne bougent pas : levier désarmé, clé hors matrice, compte hors
-- session Dispo ou profil inconnu => NULL, le repli d'avant vaut.
create or replace function public.app_state_bereich_droles(p_bereich text)
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(distinct public.drole_aus_rolle(rp.rolle))
                    filter (where public.drole_aus_rolle(rp.rolle) is not null), '{}')
    from public.role_permissions rp
   where rp.permission = 'schreiben.' || p_bereich;
$$;
comment on function public.app_state_bereich_droles(text) is
  'W4 : les profils qui écrivent dans ce domaine = role_permissions[schreiben.<bereich>] (réglable par rechte_setzen).';

create or replace function public.app_state_matrix_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  with gk as (select public.app_state_grundschluessel(p_key) as k),
       treffer as (select bereich from public.app_state_schreibmatrix
                    where grundschluessel = (select k from gk)),
       d as (select public.app_state_drole() as drole)
  select case
           when not (select scharf from public.app_state_matrix_schalter limit 1) then null
           when not exists (select 1 from treffer) then null
           when (select drole from d) is null then null
           when not exists (select 1 from public.app_state_dispo_profil
                             where drole = (select drole from d)) then null
           else exists (select 1 from treffer t
                         where public.hat_recht('schreiben.' || t.bereich))
         end;
$$;
comment on function public.app_state_matrix_urteil(text) is
  'Verdict de la matrice d''écriture : true/false = hat_recht(''schreiben.<bereich>'') sur un des domaines de la clé (W4 : union des rôles, réglable) ; NULL = la matrice se tait (clé hors matrice, hors session Dispo, profil inconnu, levier désarmé).';

-- La surcharge des Stammdaten (anciens navigateurs) : recopiée comme avant,
-- et, QUAND ELLE CHANGE, traduite dans role_permissions — même règle que
-- schreibRollen. Une écriture des Stammdaten qui ne touche pas `schreibrechte`
-- ne change aucun droit.
create or replace function public.app_state_override_uebernehmen()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_roh   jsonb;
  v_recht jsonb;
  v_alt   jsonb := null;
  b       record;
begin
  if public.app_state_grundschluessel(new.key) <> 'app:stammdaten' then
    return new;
  end if;
  begin
    v_roh := new.value::jsonb;
  exception when others then
    return new;                       -- un JSON casse ne bloque pas l'ecriture
  end;
  if TG_OP = 'UPDATE' then
    begin v_alt := old.value::jsonb -> 'schreibrechte'; exception when others then v_alt := null; end;
  end if;
  v_recht := v_roh -> 'schreibrechte';
  if v_recht is null or jsonb_typeof(v_recht) <> 'object' then
    delete from public.app_state_bereich_override where bereich is not null;
  else
    delete from public.app_state_bereich_override o
     where not exists (
       select 1 from jsonb_each(v_recht) e
        where jsonb_typeof(e.value) = 'array' and e.key = o.bereich);
    insert into public.app_state_bereich_override (bereich, droles)
    select e.key,
           array(select jsonb_array_elements_text(e.value))
      from jsonb_each(v_recht) e
     where jsonb_typeof(e.value) = 'array'
    on conflict (bereich) do update set droles = excluded.droles, stand = now();
  end if;
  -- W4 : seuls les domaines dont la surcharge a CHANGÉ sont réalignés.
  if (case when jsonb_typeof(v_recht) = 'object' then v_recht else '{}'::jsonb end)
     is distinct from (case when jsonb_typeof(v_alt) = 'object' then v_alt else '{}'::jsonb end) then
    for b in
      select substr(k.recht, 11) as bereich
        from public.rechte_katalog k
       where k.art = 'schreiben'
         and (case when jsonb_typeof(v_recht) = 'object' then v_recht -> substr(k.recht, 11) end)
             is distinct from
             (case when jsonb_typeof(v_alt) = 'object' then v_alt -> substr(k.recht, 11) end)
    loop
      perform public.schreibrecht_angleichen(b.bereich, public.schreibrecht_effektiv(b.bereich,
        coalesce((select o.droles from public.app_state_bereich_override o where o.bereich = b.bereich), '{}')));
    end loop;
  end if;
  return new;
end $function$;

create or replace function public.app_state_schreibrechte_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_neu       jsonb;
  v_alt       jsonb;
  v_recht_neu jsonb;
  v_recht_alt jsonb;
begin
  if public.app_state_grundschluessel(new.key) <> 'app:stammdaten' then
    return new;
  end if;
  begin
    v_neu := new.value::jsonb;
  exception when others then
    return new;
  end;
  v_recht_neu := v_neu -> 'schreibrechte';
  v_recht_alt := null;
  if TG_OP = 'UPDATE' then
    begin
      v_alt := old.value::jsonb;
      v_recht_alt := v_alt -> 'schreibrechte';
    exception when others then
      v_recht_alt := null;
    end;
  end if;
  -- W4 : le droit NOMMÉ « Rechte ändern » remplace la liste master/chefin.
  -- Hors session Dispo (drole NULL), la garde se tait comme avant.
  if v_recht_neu is distinct from v_recht_alt
     and public.app_state_drole() is not null
     and not public.hat_recht('rechte.write') then
    raise exception 'Schreibrechte ändert nur, wer das Recht „Rechte ändern“ hat'
      using errcode = '42501';
  end if;
  return new;
end $function$;

create or replace function public.app_speicher_statistik()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ergebnis jsonb;
begin
  -- W4 : la vue System-Health est un droit nommé (`ansicht.diagnose`).
  if auth.uid() is null or not public.hat_recht('ansicht.diagnose') then
    raise exception 'Nicht berechtigt' using errcode = '42501';
  end if;

  with app as (
    select
      count(*)::bigint as eintraege,
      coalesce(sum(octet_length(key) + octet_length(value)), 0)::bigint as bytes,
      count(*) filter (where key like 'file:%')::bigint as dateien,
      coalesce(sum(octet_length(key) + octet_length(value))
        filter (where key like 'file:%'), 0)::bigint as datei_bytes
    from public.app_state
  ), dateiindex as (
    select case
      when jsonb_typeof(value::jsonb) = 'array' then jsonb_array_length(value::jsonb)
      else 0
    end::bigint as eintraege
    from public.app_state
    where key = 'state:fileindex'
  ), objekte as (
    select
      count(*)::bigint as eintraege,
      coalesce(sum(case
        when metadata ->> 'size' ~ '^\d+$' then (metadata ->> 'size')::bigint
        else 0
      end), 0)::bigint as bytes
    from storage.objects
  )
  select jsonb_build_object(
    'appStateEintraege', app.eintraege,
    'appStateBytes', app.bytes,
    'dateien', app.dateien,
    'dateiBytes', app.datei_bytes,
    'dateiindexEintraege', coalesce(dateiindex.eintraege, 0),
    'storageObjekte', objekte.eintraege,
    'storageBytes', objekte.bytes,
    'dokumentBytes', app.datei_bytes + objekte.bytes,
    'datenbankBytes', pg_database_size(current_database())
  ) into ergebnis
  from app
  cross join objekte
  left join dateiindex on true;

  return ergebnis;
end;
$$;

-- ⑤ ---------------------------------------------------------------------------
-- La porte REST de role_permissions se ferme à l'écriture : sans garde, qui
-- tenait rechte.write pouvait retirer l'Administrator ou se retirer lui-même.
drop policy if exists role_permissions_schreiben on public.role_permissions;

create or replace function public.rechte_setzen(p_aenderungen jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  e          jsonb;
  v_rolle    public.rolle;
  v_drole    text;
  v_recht    text;
  v_an       boolean;
  v_n        int;
  v_summe    int := 0;
  v_rechte   text[] := '{}';
  v_leer     text;
  v_stamm    boolean := public.hat_recht('ansicht.stamm');
begin
  if not public.hat_recht('rechte.write') then
    raise exception 'Rechte ändern darf nur, wer das Recht „Rechte ändern“ hat.' using errcode = '42501';
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' then
    raise exception 'Änderungen als Liste erwartet.' using errcode = '22023';
  end if;
  for e in select * from jsonb_array_elements(p_aenderungen) loop
    begin
      v_rolle := (e ->> 'rolle')::public.rolle;
    exception when others then
      raise exception 'Unbekannte Rolle: %', coalesce(e ->> 'rolle', '—') using errcode = '22023';
    end;
    v_drole := public.drole_aus_rolle(v_rolle);
    v_recht := nullif(btrim(coalesce(e ->> 'recht', '')), '');
    v_an := coalesce((e ->> 'an')::boolean, false);
    if v_recht is null or not exists (select 1 from public.rechte_katalog k where k.recht = v_recht) then
      raise exception 'Unbekanntes Recht: %', coalesce(v_recht, '—') using errcode = '22023';
    end if;
    -- Inhaber, 27.10.2026 : « La modification des droits dans l'app doit être
    -- EXCLUSIVEMENT réservée à l'admin. » Le droit de changer les droits ne se
    -- règle donc pas lui-même : personne ne se le donne, personne ne le reçoit.
    if v_recht = 'rechte.write' then
      raise exception '„Rechte ändern“ hat nur der Administrator — fest, nicht einstellbar.' using errcode = '42501';
    end if;
    if v_an then
      insert into public.role_permissions (rolle, permission) values (v_rolle, v_recht)
      on conflict do nothing;
      get diagnostics v_n = row_count;
      -- un menu donné emporte les droits qu'il lit (pas de menu sur un refus)
      insert into public.role_permissions (rolle, permission)
      select v_rolle, a.permission from public.ansicht_rechte a
       where 'ansicht.' || a.ansicht = v_recht
      on conflict do nothing;
    else
      if v_rolle = 'administrator' then
        raise exception 'Der Administrator behält jedes Recht.' using errcode = '42501';
      end if;
      if exists (select 1 from public.rechte_katalog k
                  where k.recht = v_recht and v_drole = any (k.unentziehbar)) then
        raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.', v_drole using errcode = '42501';
      end if;
      delete from public.role_permissions where rolle = v_rolle and permission = v_recht;
      get diagnostics v_n = row_count;
      -- un droit lu retiré emporte les menus qui en dépendent
      delete from public.role_permissions rp
       where rp.rolle = v_rolle
         and rp.permission in (select 'ansicht.' || a.ansicht from public.ansicht_rechte a where a.permission = v_recht);
    end if;
    if v_n > 0 then
      v_summe := v_summe + 1;
      perform public.log_event('rechte.geaendert', 'role_permissions', null,
        jsonb_build_object('rolle', v_rolle, 'drole', v_drole, 'recht', v_recht, 'an', v_an,
                           'von', auth.uid(), 'von_rollen', public.aktuelle_rollen()));
    end if;
    v_rechte := v_rechte || v_recht;
  end loop;
  select r into v_leer from unnest(v_rechte) r
   where not exists (select 1 from public.role_permissions rp where rp.permission = r) limit 1;
  if v_leer is not null then
    raise exception 'Die letzte Rolle eines Rechts lässt sich nicht entfernen (%).', v_leer using errcode = '42501';
  end if;
  if not public.hat_recht('rechte.write') or (v_stamm and not public.hat_recht('ansicht.stamm')) then
    raise exception 'Du würdest dich selbst aussperren: „Rechte ändern“ und die Stammdaten müssen dir bleiben.'
      using errcode = '42501';
  end if;
  return jsonb_build_object('geaendert', v_summe);
end;
$$;
revoke all on function public.rechte_setzen(jsonb) from public, anon;
grant execute on function public.rechte_setzen(jsonb) to authenticated, service_role;
comment on function public.rechte_setzen(jsonb) is
  'W4 : la SEULE porte d''écriture de role_permissions. [{rolle, recht, an}] en une transaction ; journal (event_log rechte.geaendert) par changement ; refuse : sans rechte.write, retirer l''Administrator ou un profil indécochable, vider un droit, s''aussperren.';

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'role_permissions') then
    alter publication supabase_realtime add table public.role_permissions;
  end if;
end $$;
