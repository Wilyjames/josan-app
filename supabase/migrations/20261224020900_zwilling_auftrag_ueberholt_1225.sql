-- =============================================================================
-- 20261224020900 · JUMEAU-2 (ZWILLING-AGIT, ordre du Chef du 25.12.2026) — UN ORDRE DÉJÀ FAIT AUTREMENT NE RESTE PLUS « FAELLIG ».
-- CONSTAT (mesuré en production par COORD, 25.12.) : 69 ordres « Dokument anfordern » restent « faellig » depuis le 21.12., alors que la même pièce
--   de la même personne a été demandée par un ordre plus récent (palier suivant). 20261223140000 ne range que « vorschlag » et « wartet_ja ».
--   Un ordre « faellig » dont le fait a disparu n'était fermé que par une app de bureau ouverte, avec les bons droits, deux fois à 24 h.
-- CE QUE POSE CE FICHIER (sous la clé qui range déjà, zwilling:selbst_aufraeumen_1223 ; même passage du serveur)
--   ① ueberholt   : « faellig », jamais commencé, et la même demande (même personne, même sorte de pièce) est faite ou attend dans un ordre plus récent.
--   ② fakt_weg    : « faellig », jamais commencé, et l'app a noté il y a plus de 24 h que son fait manque : le serveur conclut lui-même.
--   ③ ohne_angabe : « Organisation vorschlagen » en erreur sans son terme : personne ne pouvait l'exécuter (cause fermée par vernetzung:angaben_1225).
--   Tous passent en « verworfen » avec leur raison et `selbst_zu`. Aucun message, aucune demande à une personne, aucun DELETE. La paie n'est jamais touchée.
--   Un ordre qu'un appareil a commencé (reserviert_mal > 0) n'est pas rangé ici : une personne regarde.
-- Inverse : supabase/rollback/20261224020900_zwilling_auftrag_ueberholt_1225_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/ueberholt-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_auftrag_ueberholt(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_u int := 0;
  n_f int := 0;
  n_o int := 0;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('ueberholt', 0, 'fakt_weg', 0, 'ohne_angabe', 0); end if;
  update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'ueberholt'),
         grund = 'Automatisch zurückgezogen: Überholt, das Dokument ist mit einem neueren Auftrag angefordert.'
   where a.status = 'faellig' and a.geste = 'vw.nachweisAblauf.dokumentAnfordern' and a.reserviert_mal = 0
     and coalesce(a.entwurf ->> 'ma', '') <> '' and coalesce(a.entwurf ->> 'typ', '') <> ''
     and exists (select 1 from public.zwilling_auftraege n
                  where n.geste = a.geste and n.id <> a.id and n.status in ('ausgefuehrt', 'faellig')
                    and n.entwurf ->> 'ma' = a.entwurf ->> 'ma' and n.entwurf ->> 'typ' = a.entwurf ->> 'typ'
                    and (n.erstellt_am, n.id) > (a.erstellt_am, a.id));
  get diagnostics n_u = row_count;
  update public.zwilling_auftraege a set status = 'verworfen', stufe = 3, entschieden_von = null, entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'),
         grund = 'Automatisch zurückgezogen: Der Grund besteht nicht mehr, nichts wurde geschrieben.'
   where a.status = 'faellig' and a.stufe = 4 and a.reserviert_mal = 0 and not public.zwilling_blockaden_lohn(a.ablauf)
     and (a.ergebnis ->> 'fakt_fehlt_seit') ~ '^\d{4}-\d\d-\d\d[T ]\d\d:\d\d'
     and (a.ergebnis ->> 'fakt_fehlt_seit')::timestamptz <= p_jetzt - interval '24 hours';
  get diagnostics n_f = row_count;
  update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = coalesce(a.ergebnis, '{}'::jsonb) || jsonb_build_object('selbst_zu', 'ohne_angabe'),
         grund = 'Automatisch zurückgezogen: Es fehlte der Termin. Den nennt, wer die Aufgabe hat.'
   where a.status = 'fehler' and coalesce(a.ergebnis ->> 'fehler', '') = 'ausfuehren'
     and a.geste in ('pl.koordination.organisationVorschlagen.organisationVorschlagen', 'km.todo.zugewieseneAufgabeBearbeiten.organisationVorschlagen')
     and (coalesce(a.entwurf ->> 'organisationDeadline', '') = '' or coalesce(a.entwurf ->> 'id', '') = '');
  get diagnostics n_o = row_count;
  return jsonb_build_object('ueberholt', n_u, 'fakt_weg', n_f, 'ohne_angabe', n_o);
end;
$$;
revoke all on function public.zwilling_auftrag_ueberholt(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_ueberholt(timestamptz) to service_role;

create or replace function public.zwilling_auftrag_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_e int := 0;
  n_w int := 0;
  v_start timestamptz;
  v_u jsonb;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'ersetzt'),
         grund = 'Automatisch zurückgezogen: Ein neuerer Auftrag für dieselbe Sache ist offen.'
   where a.id in (select d.id from public.zwilling_auftrag_doppelt() d);
  get diagnostics n_e = row_count;
  select min(s.erste_am) into v_start from public.zwilling_auftrag_sicht s;   -- avant la première observation : rien n'est jugé
  if v_start is not null then
    with leben as (
      select a.geste, max(s.zuletzt_am) am from public.zwilling_auftrag_sicht s join public.zwilling_auftraege a on a.id = s.auftrag_id group by a.geste
    ), alt as (
      select a.id, coalesce(s.zuletzt_am, greatest(a.erstellt_am, v_start)) seit, a.geste
        from public.zwilling_auftraege a left join public.zwilling_auftrag_sicht s on s.auftrag_id = a.id
       where a.status in ('vorschlag', 'wartet_ja') and a.stufe in (2, 3) and not public.zwilling_blockaden_lohn(a.ablauf)
         and a.schluessel !~ '^(ereignis|v2dossier):'   -- la suite d'un Ablauf ou un dossier V2 : décidés par une personne, aucun passage ne les redit
         and exists (select 1 from leben l where l.geste = a.geste)
    )
    update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'),
           grund = 'Automatisch zurückgezogen: Der Anlass besteht nicht mehr.'
      from alt
     where alt.id = a.id
       and ((alt.seit < p_jetzt - interval '5 days' and exists (select 1 from leben l where l.geste = alt.geste and l.am > p_jetzt - interval '48 hours'))
         or (alt.seit < p_jetzt - interval '14 days' and exists (select 1 from leben l where l.am > p_jetzt - interval '48 hours')));
    get diagnostics n_w = row_count;
  end if;
  v_u := public.zwilling_auftrag_ueberholt(p_jetzt);
  return jsonb_build_object('ersetzt', n_e + (v_u ->> 'ueberholt')::int, 'fakt_weg', n_w + (v_u ->> 'fakt_weg')::int + (v_u ->> 'ohne_angabe')::int);
end;
$$;
revoke all on function public.zwilling_auftrag_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_aufraeumen(timestamptz) to service_role;
