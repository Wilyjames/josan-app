-- ============================================================
--  VERNETZUNG V8 · SOCLE (17.12.2026, B5) — LES TROUS QUI SONT DES DONNÉES. FICHIER GÉNÉRÉ par
--  scripts/vernetzung/luecken-bauen.mjs (--check). ÉCRITE, PAS APPLIQUÉE : la coordination l'applique, APRÈS 20261217120600.
--  Clés : read_from['vernetzung:luecken_<domaine>_1217'] = 'an' (une par domaine : verw, plan, terrain, ln, projekte, res, komm, netz, geld, notation), avec
--  vernetzung:ereignis_1217 (V7), les exécuteurs (V5) et la maîtresse. La paie n'a pas de clé ici (V11).
--  ① vernetzung_folgen : colonne luecke (domaine du trou) ; 18 suites de plus (trous E1 avec cible).
--  ② vernetzung_kettenende : 139 fins de chaîne confirmées (trous E4 sans suite au catalogue).
--  ③ vernetzung_luecken_an(p_domaine) → boolean ; colonne kreis : 54 suites du catalogue qui reviennent vers leur
--     déclencheur, plafonnées à 3 (le même plafond que le client, ereignis.js).
--  ④ vernetzung_ereignis_melden redéfinie (corps de 20261217120600) : une suite V8 ne compte que sous la clé de son domaine.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120700_vernetzung_luecken_inverse.sql : le corps de V7, avec la seule
--  garde « luecke is null » (les suites V8 restent en table mais ne comptent plus) ; tables et colonnes gardées.
-- ============================================================

alter table public.vernetzung_folgen add column if not exists luecke text;
comment on column public.vernetzung_folgen.luecke is 'VERNETZUNG V8 (17.12.2026) : domaine du trou E1 qui a ajouté cette suite (null : suite du catalogue).';
insert into public.vernetzung_folgen (von, nach, schritt, paie, signal, luecke) values
  ('D2.ln.unterschrift', 'D2.ln.anfordern', 'ln.lnAnfordern', false, 'V8 V8.ln (E1)', 'ln'),
  ('D2.notation.durchfuehrungMalus', 'D2.notation.stellungnahmeAnfordern', 'notation.stellungnahmeErfassen', false, 'V8 V8.notation (E1)', 'notation'),
  ('D5.komm.vertretungGlocke', 'D5.zwillingRegler.vertretungVorschlag', 'zwillingRegler.vertretungSetzen', false, 'V8 V8.komm.2 (E1)', 'komm'),
  ('D5.kraftstoff.tankbelegLexoffice', 'D5.notify.glockeZustellen', 'notify.senden', false, 'V8 V8.res (E1)', 'res'),
  ('D5.leitstand.wocheSichernUndLernen', 'D5.leitstand.ausnahmeOption', 'leitstand.ausnahmeOptionWaehlen', false, 'V8 V8.res (E1)', 'res'),
  ('D5.ln.kwFehlt', 'D2.ln.anfordern', 'ln.lnAnfordern', false, 'V8 V8.ln (E1)', 'ln'),
  ('D5.messung.stundenAbgleich', 'D5.leitstand.engpassRegelschleife', 'leitstand.hebelVorschlagen', false, 'V8 V8.netz.2 (E1)', 'netz'),
  ('D5.notation.stellungnahmeErinnern', 'D5.qualitaet.stellungnahmeBewertung', 'bewertung.verursacherDelta', false, 'V8 V8.notation (E1)', 'notation'),
  ('D5.plan.abgelehntOhneErsatz', 'D5.ketten.ersatzVorbereiten', 'ketten.plan_ersetzen', false, 'V8 V8.plan.2 (E1)', 'plan'),
  ('D5.plan.planungsfallErinnerung', 'D5.ketten.ersatzVorbereiten', 'ketten.plan_ersetzen', false, 'V8 V8.plan.2 (E1)', 'plan'),
  ('D5.q2.abwesenheitErsatz', 'D5.ketten.ersatzVorbereiten', 'ketten.plan_ersetzen', false, 'V8 V8.plan.2 (E1)', 'plan'),
  ('D5.verhalten.abwesenheitErsatz', 'D5.fahrgemeinschaft.neuZusammensetzen', 'fahrgemeinschaft.befund', false, 'V8 V8.netz.2 (E1)', 'netz'),
  ('D5.zustand.lnAbgelehnt', 'D5.zustand.lnPlanUpload', 'ln.meldeEingereicht', false, 'V8 V8.netz.2 (E1)', 'netz'),
  ('D5.zustand.neuerAuftrag', 'D5.zustand.baustellenende', 'zustand.ereignisMelden', false, 'V8 V8.netz.2 (E1)', 'netz'),
  ('D5.zwilling.machbarkeitPruefen', 'D5.ketten.neuerAuftrag', 'ketten.baustelle_anlegen', false, 'V8 V8.netz.2 (E1)', 'netz'),
  ('D5.zwillingRegler.monatsSollLernen', 'D5.leitstand.engpassRegelschleife', 'leitstand.hebelVorschlagen', false, 'V8 V8.netz.2 (E1)', 'netz'),
  ('D5.zwillingRegler.schwellenLernen', 'D5.regler.stufe5Schwellen', 'regler.stufe5Grenzen', false, 'V8 V8.netz.3 (E1)', 'netz'),
  ('D5.zwillingRegler.szenarioImPlanUebernehmen', 'D5.zwillingRegler.planGesendetNachziehen', 'q3.vorschlaegeNachziehen', false, 'V8 V8.netz.3 (E1)', 'netz')
on conflict (von, nach) do update set schritt = excluded.schritt, signal = excluded.signal, luecke = excluded.luecke;

alter table public.vernetzung_folgen add column if not exists kreis boolean not null default false;
comment on column public.vernetzung_folgen.kreis is 'VERNETZUNG V8 (17.12.2026) : la suite revient vers son déclencheur par le catalogue ; plafonnée à 3 (jamais seule).';
update public.vernetzung_folgen set kreis = true where (von, nach) in (
  ('D1.befehle.nachtragEinreichen', 'D1.befehle.nachtragEntscheiden'),
  ('D1.befehle.nachtragEntscheiden', 'D1.befehle.nachtragEinreichen'),
  ('D1.bestaetigung.einsatzleitungNimmtAuf', 'D1.bestaetigung.maAntwortet'),
  ('D1.bestaetigung.maAntwortet', 'D1.bestaetigung.einsatzleitungNimmtAuf'),
  ('D1.koordination.aufgabeZuweisenUndPruefen', 'D1.koordination.organisationVorschlagen'),
  ('D1.koordination.entscheidungKorrigieren', 'D1.koordination.entscheidungsfeld'),
  ('D1.koordination.entscheidungsfeld', 'D1.koordination.entscheidungKorrigieren'),
  ('D1.koordination.organisationAkzeptieren', 'D1.koordination.aufgabeZuweisenUndPruefen'),
  ('D1.koordination.organisationAkzeptieren', 'D1.koordination.organisationVorschlagen'),
  ('D1.koordination.organisationVorschlagen', 'D1.koordination.organisationAkzeptieren'),
  ('D1.koordination.zielRueckmelden', 'D1.koordination.zielSetzenUndPruefen'),
  ('D1.koordination.zielSetzenUndPruefen', 'D1.koordination.zielRueckmelden'),
  ('D2.ln.einreichung', 'D2.ln.pruefung'),
  ('D2.ln.pruefung', 'D2.ln.einreichung'),
  ('D2.tagesbericht.ablaufEinrichten', 'D2.tagesbericht.ablaufSchritt'),
  ('D2.tagesbericht.ablaufFuehren', 'D2.tagesbericht.ablaufSchritt'),
  ('D2.tagesbericht.ablaufSchritt', 'D2.tagesbericht.ablaufEinrichten'),
  ('D2.tagesbericht.ablaufSchritt', 'D2.tagesbericht.ablaufFuehren'),
  ('D4.antraege.antragKorrigieren', 'D4.antraege.tauschEntscheiden'),
  ('D4.antraege.antragKorrigieren', 'D4.antraege.tauschKollegeZusage'),
  ('D4.antraege.tauschEntscheiden', 'D4.antraege.antragKorrigieren'),
  ('D4.antraege.tauschKollegeZusage', 'D4.antraege.tauschEntscheiden'),
  ('D4.audit.nkAbschlussTl', 'D4.audit.nkWirksamkeitQm'),
  ('D4.audit.nkBewertungQm', 'D4.audit.nkErklaerungMa'),
  ('D4.audit.nkErklaerungMa', 'D4.audit.nkBewertungQm'),
  ('D4.audit.nkMassnahmeEinsatz', 'D4.audit.nkWirksamkeitQm'),
  ('D4.audit.nkWirksamkeitQm', 'D4.audit.nkAbschlussTl'),
  ('D4.audit.nkWirksamkeitQm', 'D4.audit.nkMassnahmeEinsatz'),
  ('D4.dateien.dokumentAusgeben', 'D4.dateien.dokumentKorrektur'),
  ('D4.dateien.dokumentKorrektur', 'D4.dateien.dokumentAusgeben'),
  ('D4.dateien.dokumentSakra', 'D4.dateien.lnDigitalManager'),
  ('D4.dateien.lnDigitalManager', 'D4.dateien.dokumentSakra'),
  ('D4.phasec.dokumentVersand', 'D4.phasec.lnBuero'),
  ('D4.phasec.lnBuero', 'D4.phasec.dokumentVersand'),
  ('D4.todo.aufgabePruefen', 'D4.todo.aufgabeWiederoeffnen'),
  ('D4.todo.aufgabePruefen', 'D4.todo.zugewieseneAufgabeBearbeiten'),
  ('D4.todo.aufgabeWiederoeffnen', 'D4.todo.zugewieseneAufgabeBearbeiten'),
  ('D4.todo.zugewieseneAufgabeBearbeiten', 'D4.todo.aufgabePruefen'),
  ('D5.netz.motorTick', 'D5.zwilling.netzVorschlagRechnen'),
  ('D5.zwilling.netzVorschlagRechnen', 'D5.netz.motorTick'),
  ('DL.lohn.monatAbschluss', 'DL.lohn.monatsabschlussOeffnen'),
  ('DL.lohn.monatsabschlussOeffnen', 'DL.lohn.monatAbschluss'),
  ('fuhrpark.ablauf.anfrage', 'fuhrpark.ablauf.maFahrzeug'),
  ('fuhrpark.ablauf.maFahrzeug', 'fuhrpark.ablauf.anfrage'),
  ('kraftstoff.ablauf.leitstandBelegverfolgung', 'kraftstoff.ablauf.maBeleg'),
  ('kraftstoff.ablauf.leitstandPruefung', 'kraftstoff.ablauf.maBeleg'),
  ('kraftstoff.ablauf.maBeleg', 'kraftstoff.ablauf.leitstandBelegverfolgung'),
  ('kraftstoff.ablauf.maBeleg', 'kraftstoff.ablauf.leitstandPruefung'),
  ('projekte.ablauf.nachtragEntscheidungGF', 'projekte.ablauf.nachtragKreislauf'),
  ('projekte.ablauf.nachtragKreislauf', 'projekte.ablauf.nachtragEntscheidungGF'),
  ('unterkunft.ablauf.entscheidung', 'unterkunft.ablauf.waechter'),
  ('unterkunft.ablauf.vertragZahlung', 'unterkunft.ablauf.waechter'),
  ('unterkunft.ablauf.waechter', 'unterkunft.ablauf.entscheidung'),
  ('unterkunft.ablauf.waechter', 'unterkunft.ablauf.vertragZahlung')
);

create table if not exists public.vernetzung_kettenende (
  ablauf_id text primary key,
  domaene   text not null
);
comment on table public.vernetzung_kettenende is 'VERNETZUNG V8 (17.12.2026) : fins de chaîne confirmées (trous E4 sans suite au catalogue). Généré.';
alter table public.vernetzung_kettenende enable row level security;
revoke all on table public.vernetzung_kettenende from public, anon, authenticated;
insert into public.vernetzung_kettenende (ablauf_id, domaene) values
  ('D1.abwesenheit.auNachreichen', 'plan'),
  ('D1.abwesenheit.gespraechBestaetigen', 'plan'),
  ('D1.abwesenheit.maAntragZurueckziehen', 'plan'),
  ('D1.app.aenderungUebertragen', 'plan'),
  ('D1.app.arbzgAusnahme', 'plan'),
  ('D1.app.assistentMeldung', 'plan'),
  ('D1.app.baustelleLoeschen', 'plan'),
  ('D1.app.demoLadenModule', 'plan'),
  ('D1.app.einsatzplanungEntfernen', 'plan'),
  ('D1.app.erloesZuordnen', 'plan'),
  ('D1.app.ersatzKette', 'plan'),
  ('D1.app.istZeitEntscheiden', 'plan'),
  ('D1.app.josanHandeln', 'plan'),
  ('D1.app.kastenAusstatten', 'plan'),
  ('D1.app.kostenmodell', 'plan'),
  ('D1.app.kraftstoffAuswertung', 'plan'),
  ('D1.app.kraftstoffWoche', 'plan'),
  ('D1.app.laufendeWoche', 'plan'),
  ('D1.app.lnDossier', 'plan'),
  ('D1.app.lnEskalation', 'plan'),
  ('D1.app.manuelleRechnung', 'plan'),
  ('D1.app.materialLager', 'plan'),
  ('D1.app.materialPlanen', 'plan'),
  ('D1.app.materialWoche', 'plan'),
  ('D1.app.meinZugang', 'plan'),
  ('D1.app.mitAutoPlanen', 'plan'),
  ('D1.app.mitarbeiterUmbenennen', 'plan'),
  ('D1.app.nachweisVerwaltung', 'plan'),
  ('D1.app.optimierung', 'plan'),
  ('D1.app.passwortAendern', 'plan'),
  ('D1.app.personEntfernen', 'plan'),
  ('D1.app.planKonflikt', 'plan'),
  ('D1.app.planMitAssistent', 'plan'),
  ('D1.app.rechnungManuell', 'plan'),
  ('D1.app.schichttausch', 'plan'),
  ('D1.app.schreibrechte', 'plan'),
  ('D1.app.tagDuplizieren', 'plan'),
  ('D1.app.wocheAbrechnen', 'plan'),
  ('D1.app.zugangEntziehen', 'plan'),
  ('D1.app.zwilling', 'plan'),
  ('D1.befehle.durchfuehrung', 'plan'),
  ('D1.befehle.materialAusgabe', 'plan'),
  ('D1.befehle.tankAnfrage', 'plan'),
  ('D1.bestaetigung.erinnerungMitteilungenAblegen', 'plan'),
  ('D1.bestaetigung.planUmbau', 'plan'),
  ('D1.bestaetigung.umbenennen', 'plan'),
  ('D1.bestaetigung.wochenprojektionSetzen', 'plan'),
  ('D1.dispoteam.anfragen', 'komm'),
  ('D1.dispoteam.anheften', 'komm'),
  ('D1.dispoteam.aufgabeErledigen', 'komm'),
  ('D1.dispoteam.chatOrdnen', 'komm'),
  ('D1.dispoteam.checkinPruefung', 'komm'),
  ('D1.dispoteam.direktnachrichtEmpfangen', 'komm'),
  ('D1.dispoteam.ganzesTeam', 'komm'),
  ('D1.dispoteam.mitarbeiterFaden', 'komm'),
  ('D1.dispoteam.namenVerwalten', 'komm'),
  ('D1.dispoteam.schulung', 'komm'),
  ('D1.dispoteam.showroomUebernahme', 'komm'),
  ('D1.dispoteam.teamGruppe', 'komm'),
  ('D1.dispoteam.umfrage', 'komm'),
  ('D1.durchfuehrung.fahrerAusfallKaskade', 'plan'),
  ('D1.durchfuehrung.praesenzKontrolle', 'plan'),
  ('D1.einsatzsteuerung.entfernungsMatrix', 'plan'),
  ('D1.einsatzsteuerung.mitarbeiterUmbenannt', 'plan'),
  ('D1.einsatzsteuerung.planungsregelnEinstellen', 'plan'),
  ('D1.einsatzsteuerung.steuerfall', 'plan'),
  ('D1.koordination.aufgabePflegen', 'plan'),
  ('D1.koordination.berichtGfVerwalten', 'plan'),
  ('D1.koordination.gfSteuerung', 'plan'),
  ('D1.koordination.leserBreiteMerken', 'plan'),
  ('D1.ma-profil.fahrgemeinschaft', 'terrain'),
  ('D1.ma-profil.fahrzeug', 'terrain'),
  ('D1.ma-profil.meineDaten', 'terrain'),
  ('D1.ma-profil.nachweise', 'terrain'),
  ('D1.ma-profil.unterkunft', 'terrain'),
  ('D1.ma.istZeit', 'terrain'),
  ('D1.ma.leistungsnachweis', 'terrain'),
  ('D1.ma.psaAusgabe', 'terrain'),
  ('D1.ma.schichtTag', 'terrain'),
  ('D1.ma.wocheBestaetigen', 'terrain'),
  ('D1.maHeute.autopilotEinspruch', 'terrain'),
  ('D1.maHeute.terrainEskalation', 'terrain'),
  ('D1.maTeamB1.pushProbeSenden', 'terrain'),
  ('D1.maTeamB1.teamChat', 'terrain'),
  ('D1.maTeamB2.gruppe', 'terrain'),
  ('D1.maTeamB2.schwarzesBrett', 'terrain'),
  ('D1.projekte.planLvGlockeSenden', 'projekte'),
  ('D1.stammdaten.wochenkontingentSetzen', 'verw'),
  ('D2.ln.nachtragAbrechnen', 'ln'),
  ('D2.tagesbericht.datenschutzSelbst', 'netz'),
  ('D2.tagesbericht.dialogAntworten', 'netz'),
  ('D2.tagesbericht.weitergabe', 'netz'),
  ('D5.abwesenheit.auFehlt', 'plan'),
  ('D5.fahrgemeinschaft.neuZusammensetzen', 'res'),
  ('D5.fuhrpark.versicherungFrist', 'res'),
  ('D5.geld.tankbelegZuordnungArchiv', 'geld'),
  ('D5.hygiene.aufbewahrungInventar', 'verw'),
  ('D5.ketten.auditProbe', 'netz'),
  ('D5.komm.uebergabeOffen', 'komm'),
  ('D5.koordination.anfrageAlsAufgabe', 'plan'),
  ('D5.kv.spiegelFehlerAlarm', 'verw'),
  ('D5.ln.klaerungFrist', 'ln'),
  ('D5.notify.autoTaeglich', 'komm'),
  ('D5.psa.ausgabeUnterschrift', 'verw'),
  ('D5.push.aboFehltErinnern', 'komm'),
  ('D5.regler.stufe5Schwellen', 'netz'),
  ('D5.system.dateiWaisen', 'verw'),
  ('D5.system.sicherungTaeglich', 'verw'),
  ('D5.tagesbericht.autoErinnerung', 'netz'),
  ('D5.tagesbericht.naturAlleBestaetigen', 'netz'),
  ('D5.tagesbericht.vorbelegen', 'netz'),
  ('D5.terrain.anforderungAbsender', 'terrain'),
  ('D5.terrain.anforderungSchliessen', 'terrain'),
  ('D5.verlauf.archivKopieTaeglich', 'verw'),
  ('D5.verlauf.rueckweg', 'verw'),
  ('D5.verwaltung.bgUnfallanzeigeFrist', 'verw'),
  ('D5.zwillingRegler.katalogVerteilungSofort', 'netz'),
  ('fahrgemeinschaft.ablauf.einstellungen', 'res'),
  ('fahrgemeinschaft.ablauf.fahrten', 'res'),
  ('fahrgemeinschaft.ablauf.probleme', 'res'),
  ('fahrgemeinschaft.ablauf.start', 'res'),
  ('fuhrpark.ablauf.einstellungen', 'res'),
  ('fuhrpark.ablauf.lesen', 'res'),
  ('fuhrpark.ablauf.reparaturAbschluss', 'res'),
  ('fuhrpark.ablauf.start', 'res'),
  ('kraftstoff.ablauf.einstellungen', 'res'),
  ('kraftstoff.ablauf.lexoffice', 'res'),
  ('material.ablauf.miete', 'res'),
  ('material.ablauf.rueckgabe_pruefung', 'res'),
  ('material.ablauf.uebergabe_nachsorge.chefin', 'res'),
  ('material.ablauf.verbrauch', 'res'),
  ('material.ablauf.verlust', 'res'),
  ('projekte.ablauf.projektAbschluss', 'projekte'),
  ('projekte.ablauf.projektDokuUnterschrift', 'projekte'),
  ('projekte.ablauf.projektLoeschen', 'projekte'),
  ('unterkunft.ablauf.demo', 'res'),
  ('unterkunft.ablauf.einstellungen', 'res'),
  ('unterkunft.ablauf.kautionSchluessel', 'res'),
  ('unterkunft.ablauf.problemBuero', 'res')
on conflict (ablauf_id) do update set domaene = excluded.domaene;

create or replace function public.vernetzung_luecken_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.vernetzung_ereignis_an() and case p_domaene
    when 'verw' then coalesce((select (c.value ->> 'vernetzung:luecken_verw_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'plan' then coalesce((select (c.value ->> 'vernetzung:luecken_plan_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'terrain' then coalesce((select (c.value ->> 'vernetzung:luecken_terrain_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'ln' then coalesce((select (c.value ->> 'vernetzung:luecken_ln_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'projekte' then coalesce((select (c.value ->> 'vernetzung:luecken_projekte_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'res' then coalesce((select (c.value ->> 'vernetzung:luecken_res_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'komm' then coalesce((select (c.value ->> 'vernetzung:luecken_komm_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'netz' then coalesce((select (c.value ->> 'vernetzung:luecken_netz_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'geld' then coalesce((select (c.value ->> 'vernetzung:luecken_geld_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'notation' then coalesce((select (c.value ->> 'vernetzung:luecken_notation_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    else false end;
$$;
revoke all on function public.vernetzung_luecken_an(text) from public, anon, authenticated;
grant execute on function public.vernetzung_luecken_an(text) to service_role;

create or replace function public.vernetzung_ereignis_melden(p_art text, p_ref text, p_ablauf text, p_ausgeloest_von text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  f record;
  v_dom text;
  v_w int;
  v_tun text;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.vernetzung_ereignis_an() then return jsonb_build_object('aus', true, 'folgen', '[]'::jsonb); end if;
  ich := public.zwilling_regler_garde();
  if btrim(coalesce(p_art, '')) = '' or btrim(coalesce(p_ref, '')) = '' or btrim(coalesce(p_ablauf, '')) = ''
     or char_length(p_art) > 60 or char_length(p_ref) > 200 or char_length(p_ablauf) > 200 then
    raise exception 'Ereignis unvollständig' using errcode = '22023';
  end if;
  for f in select * from public.vernetzung_folgen where von = p_ablauf
                 and (luecke is null or public.vernetzung_luecken_an(luecke)) order by nach loop
    if f.paie then
      v_tun := 'paie'; v_w := 0;
    else
      select d.domaene into v_dom from public.zwilling_ablauf_domaene d where d.ablauf_id = f.nach;
      v_w := coalesce((public.vernetzung_stufe(f.nach, f.schritt, null, v_dom, p_ablauf) ->> 'wirksam')::int, 0);
      if f.kreis and v_w > 3 then v_w := 3; end if;   -- V8 : une suite « kreis » ne part jamais seule
      v_tun := case when v_w >= 4 then 'starten' when v_w = 3 then 'fragen' when v_w = 2 then 'vorschlagen'
                    when v_w = 1 then 'signal' else 'nichts' end;
    end if;
    insert into public.vernetzung_ereignis (art, ref, ablauf_id, ausgeloest_von, folge, stufe, tun, melder)
    values (btrim(p_art), btrim(p_ref), p_ablauf, nullif(btrim(coalesce(p_ausgeloest_von, '')), ''), f.nach, v_w, v_tun, ich)
    on conflict (ablauf_id, ref, folge) do nothing;
    v_out := v_out || jsonb_build_array(jsonb_build_object('folge', f.nach, 'stufe', v_w, 'tun', v_tun));
  end loop;
  return jsonb_build_object('aus', false, 'folgen', v_out);
end;
$$;
revoke all on function public.vernetzung_ereignis_melden(text, text, text, text) from public, anon;
grant execute on function public.vernetzung_ereignis_melden(text, text, text, text) to authenticated;
