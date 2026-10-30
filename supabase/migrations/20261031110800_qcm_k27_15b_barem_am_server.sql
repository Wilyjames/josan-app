-- ============================================================
--  QCM K27.15b (30.10.2026) — ENTSCHEID DES INHABERS :
--  « Calculer au serveur et ne plus envoyer le barème »
--
--  LA FRAGE (Cockpit-Test K4, Kapitel 27, F3) : « Die Beschreibung sagt, die
--  MA-Oberfläche lade den Bewertungsmaßstab nicht. Die Server-Projektion gibt
--  dem MA `regeln` und das Delta seines Pünktlichkeitsvorschlags, weil der
--  Check-in den Vorschlag im Browser rechnet. »
--  MESSUNG : `app_state_eigen_spec` für `state:notation` trug
--  `{"feld": "regeln", "form": "wert"}` — den GANZEN Maßstab (Bonus,
--  Toleranz, Stufen, Deltas, aktive Quellen). Der Check-in rechnete damit im
--  Telefon und schrieb das Delta selbst.
--
--  DIE ZWEI HÄLFTEN DES ENTSCHEIDS, und beide stehen hier :
--   ① « ne plus envoyer le barème » — die Zeile `regeln` verlässt die
--     MA-Sicht. Ab hier sieht das Telefon den Maßstab nicht mehr.
--   ② « calculer au serveur » — der Server rechnet das Delta eines OFFENEN
--     Pünktlichkeitsvorschlags aus den gespeicherten `regeln` und den
--     gemessenen Minuten, bei JEDER Schreibung der Zeile. Was der Browser
--     mitschickt, wird überschrieben : damit ist es gleichgültig, mit welchem
--     Maßstab er gerechnet hat (ohne `regeln` fällt er auf den Standard
--     zurück) — maßgeblich ist der des Hauses.
--
--  WARUM EIN TRIGGER UND KEINE NEUE PFORTE. Das Delta ist nicht eine
--  Berechtigung, sondern eine RECHNUNG : sie muss für jeden Weg gelten, der
--  die Zeile schreibt — die MA-Pforte (`app_state_eigen_schreiben`), die
--  Dispo-Schreibung, ein Skript. Eine Prüfung in einer der Pforten wäre genau
--  der Fehler, den K27.6b benennt : eine Regel, die nur ein Weg kennt.
--
--  WAS NICHT ANGETASTET WIRD : `bewertungEreignisse`. Ein ENTSCHIEDENER Punkt
--  behält sein Delta, auch wenn der Maßstab sich später ändert (K27.5, und
--  die Bank bewacht es). Nur Vorschläge im Status « vorgeschlagen » mit
--  Quelle « puenktlichkeit » werden nachgerechnet — alles andere bleibt Wort
--  für Wort, wie es geschrieben wurde.
-- ============================================================

-- ① Der Maßstab verlässt die Mitarbeiter-Sicht.
update public.app_state_eigen_spec
   set spec = jsonb_set(spec, '{teile}', (
         select coalesce(jsonb_agg(t order by o), '[]'::jsonb)
           from jsonb_array_elements(spec -> 'teile') with ordinality x(t, o)
          where t ->> 'feld' <> 'regeln')),
       notiz = 'MA : les Stellungnahmen ou il est nomme (objet, chantier, date, statut, SA reponse — jamais les autres noms, le recit ni la Schuldfrage, n°32), ses propositions de ponctualite (Check-in). NI le bareme NI aucune note : le delta d''une proposition est calcule AU SERVEUR (QCM K27.15b, 30.10.2026 ; trigger app_state_notation_vorschlag_delta).'
 where grundschluessel = 'state:notation';

-- ② Die Rechnung, am Server, aus dem gespeicherten Maßstab.
--
--  Spiegel von `src/modules/notation/logic.js#puenktlichkeitDelta` mit
--  `notationRegelnMitStandard` : der Standard des Hauses steht in
--  NOTATION_REGELN_STANDARD (bonus 1, Toleranz 5 Min., leicht bis 15 Min. = −2,
--  darüber −5) und gilt für jedes Feld, das die Firma nicht selbst gesetzt hat.
--  Eine abgeschaltete Quelle (`aktiv.puenktlichkeit = false`) bucht 0.
create or replace function public.notation_puenktlichkeit_delta(p_regeln jsonb, p_minuten text)
returns numeric
language plpgsql
immutable
as $$
declare
  v_p        jsonb;
  v_aktiv    jsonb;
  v_min      numeric := 0;
  v_bonus    numeric := 1;
  v_toleranz numeric := 5;
  v_leichtM  numeric := 15;
  v_leichtD  numeric := -2;
  v_starkD   numeric := -5;
begin
  -- Alles wird IM KÖRPER gelesen, nie im Kopf : ein Wert, der keine Zahl ist,
  -- würde beim Betreten des Blocks werfen, wo kein Handler ihn fängt. Jedes
  -- Feld einzeln, jedes mit seinem Standard — genau wie
  -- `notationRegelnMitStandard` es im Code tut.
  begin v_p := coalesce(p_regeln -> 'puenktlichkeit', '{}'::jsonb); exception when others then v_p := '{}'::jsonb; end;
  begin v_aktiv := coalesce(p_regeln -> 'aktiv', '{}'::jsonb); exception when others then v_aktiv := '{}'::jsonb; end;
  if (v_aktiv ->> 'puenktlichkeit') = 'false' then return 0; end if;
  begin v_bonus    := coalesce((v_p ->> 'bonus')::numeric, v_bonus);          exception when others then null; end;
  begin v_toleranz := coalesce((v_p ->> 'toleranzMinuten')::numeric, v_toleranz); exception when others then null; end;
  begin v_leichtM  := coalesce((v_p ->> 'leichtMinuten')::numeric, v_leichtM);    exception when others then null; end;
  begin v_leichtD  := coalesce((v_p ->> 'leichtDelta')::numeric, v_leichtD);      exception when others then null; end;
  begin v_starkD   := coalesce((v_p ->> 'starkDelta')::numeric, v_starkD);        exception when others then null; end;
  -- `+minutenVerspaetung || 0` : was keine Zahl ist, ist 0 Minuten.
  begin v_min := coalesce(p_minuten::numeric, 0); exception when others then v_min := 0; end;
  if v_min <= 0 then return v_bonus; end if;
  if v_min <= v_toleranz then return 0; end if;
  if v_min <= v_leichtM then return v_leichtD; end if;
  return v_starkD;
end;
$$;
-- Keine Funktion des Hauses steht `anon` offen (Form von `hat_recht`,
-- 20261028030000:128). Sie rechnet nur, aber sie verrät den Maßstab.
revoke all on function public.notation_puenktlichkeit_delta(jsonb, text) from public, anon;
grant execute on function public.notation_puenktlichkeit_delta(jsonb, text) to authenticated, service_role;
comment on function public.notation_puenktlichkeit_delta(jsonb, text) is
  'QCM K27.15b (30.10.2026) : das Delta eines Pünktlichkeitsvorschlags, gerechnet am SERVER aus dem gespeicherten Maßstab. Spiegel von notation/logic.js#puenktlichkeitDelta, Standard des Hauses je Feld. Rechnet immer — ein unlesbarer Maßstab fällt Feld für Feld auf den Standard zurück, er schaltet die Rechnung nicht ab.';

create or replace function public.app_state_notation_vorschlag_delta()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v     jsonb;
  v_neu jsonb;
begin
  -- Migration, Seed, Dienst : nicht nachrechnen. Der Demo-Seed schreibt seine
  -- Vorschläge mit Absicht so, wie die Geschichte sie braucht (gleiche Form
  -- wie app_state_teilrecht_garde, 20261027050000:470).
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin v := new.value::jsonb; exception when others then return new; end;
  -- `is distinct from`, NICHT `<>` : bei `value = 'null'` (die Geste « Demo-Raum
  -- leeren » schreibt genau das, demo/global.js:556) gibt `v -> 'notenVorschlaege'`
  -- NULL, `jsonb_typeof(NULL)` ist NULL, und `NULL <> 'array'` ist NULL — also
  -- NICHT wahr. Der Trigger lief weiter und `jsonb_set` warf « cannot set path
  -- in scalar ». Gemessen von `k4-qcm-nb1-pglite` ⑧ und von
  -- `ext26/listen-wache-restfunde-pglite` ③, nicht von mir vermutet.
  if jsonb_typeof(v) is distinct from 'object' then return new; end if;
  if jsonb_typeof(v -> 'notenVorschlaege') is distinct from 'array' then return new; end if;
  select coalesce(jsonb_agg(
           case when p ->> 'quelle' = 'puenktlichkeit' and p ->> 'status' = 'vorgeschlagen'
                then p || jsonb_build_object('delta',
                       to_jsonb(public.notation_puenktlichkeit_delta(v -> 'regeln', p ->> 'minutenVerspaetung')))
                else p end order by o), '[]'::jsonb)
    into v_neu
    from jsonb_array_elements(v -> 'notenVorschlaege') with ordinality x(p, o);
  if v_neu is distinct from (v -> 'notenVorschlaege') then
    new.value := (jsonb_set(v, '{notenVorschlaege}', v_neu))::text;
  end if;
  return new;
end $function$;
comment on function public.app_state_notation_vorschlag_delta() is
  'QCM K27.15b (30.10.2026) : « Calculer au serveur ». Rechnet bei jeder Schreibung von state:notation das Delta jedes OFFENEN Pünktlichkeitsvorschlags aus dem gespeicherten Maßstab neu. Entschiedene Punkte (bewertungEreignisse) bleiben unberührt (K27.5).';

-- Nach trg_19 (die Korrektur-Wache von K27.6b) : erst wird geurteilt, dann
-- gerechnet. Namensordnung ist Feuerordnung bei BEFORE-Triggern.
drop trigger if exists trg_21_app_state_notation_vorschlag on public.app_state;
create trigger trg_21_app_state_notation_vorschlag
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:notation', 'demo:state:notation'))
  execute function public.app_state_notation_vorschlag_delta();

-- A01 : eine Trigger-Funktion ist für die Rollen des Clients nie aufrufbar.
revoke all on function public.app_state_notation_vorschlag_delta() from public, anon, authenticated;
