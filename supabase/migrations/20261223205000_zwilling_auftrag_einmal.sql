-- =============================================================================
-- 20261223205000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — UN ORDRE ÉCHU N'EST EXÉCUTÉ QUE PAR UNE SESSION.
-- Défaut prouvé (Z1, mein/__tests__/faellig-einmal.test.jsx) : ausfuehren.js écrit d'abord dans l'app, puis marque l'ordre (zwilling_auftrag_erledigt,
-- seul verrouillé). Deux sessions du bureau au même moment l'écrivent deux fois ; de même un « Ja » pendant qu'une autre session passe.
--   · zwilling_auftrag_einmal_reservieren(p_id, p_sekunden) : une seule session reçoit la marque (ligne verrouillée). L'autre reçoit { reserviert:false, grund } :
--     « laeuft » (réservé ailleurs), « schon » (plus faellig, avec son état), « stopp » (Bereich arrêté : l'ordre attend, il n'est pas perdu).
--   · La réservation expire (120 s ; 30 à 600). Après, l'ordre se réserve à nouveau, avec « wiederholt » = vrai : l'appareil d'avant est peut-être
--     mort APRÈS avoir écrit. Le serveur ne peut pas le savoir ; il le dit, l'app ne refait pas en silence.
--   · zwilling_auftrag_einmal_abschliessen(p_id, p_marke, p_ok, p_ergebnis) : seul le porteur de la marque conclut ; rejouable (réponse perdue en route).
--   · L'état reste « faellig » pendant la réservation : aucun état neuf, aucun écran ne change, zwilling_auftrag_erledigt d'hier marche encore.
-- P3 a écrit de son côté zwilling_auftrag_reservieren(uuid) (20261223420000) : autre nom ici, mêmes colonnes reserviert_bis et reserviert_von. Une seule doit
-- rester ; si les deux étaient posées, elles se respectent.
-- Le client n'appelle ces fonctions que sous sa clé ; sans lui rien ne change. Droits : ceux de zwilling_auftrag_erledigt (vernetzung_ausfuehrer_an +
-- zwilling_regler_garde), rien d'élargi. Aucune fonction d'hier redéfinie. Quatre colonnes ajoutées, vides.
-- Inverse : supabase/rollback/20261223205000_zwilling_auftrag_einmal_inverse.sql
-- =============================================================================
alter table public.zwilling_auftraege
  add column if not exists reserviert_marke uuid,
  add column if not exists reserviert_von uuid,
  add column if not exists reserviert_bis timestamptz,
  add column if not exists reserviert_mal int not null default 0;

-- un Stopp retient-il cet ordre ? Celui du Bereich arrête tout ; celui de la Selbstständigkeit (niveau 1 du Bereich), ce que personne n'a accordé (niveau 4).
-- vernetzung_stufe ne dit « selbst_stopp » que si l'Ablauf a son propre niveau ; quand il tient le sien de son Bereich, il faut lire le Bereich : c'est fait ici.
create or replace function public.zwilling_stopp_haelt(a public.zwilling_auftraege)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb := public.vernetzung_stufe(a.ablauf, a.schritt, null, null, null, 0);
  v_dom text;
begin
  if v ->> 'quelle' = 'stopp' then return true; end if;
  if a.stufe < 4 or not public.zwilling_selbst_stopp_deckel_an() then return false; end if;
  if v ->> 'deckel_quelle' = 'selbst_stopp' then return true; end if;
  v_dom := (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf);
  return coalesce(public.zwilling_selbst_wert(coalesce(public.autopilot_bereich(v_dom), case when v_dom = 'projekte' then 'projekte' end)) = 1, false);
end;
$$;
revoke all on function public.zwilling_stopp_haelt(public.zwilling_auftraege) from public, anon, authenticated;
grant execute on function public.zwilling_stopp_haelt(public.zwilling_auftraege) to service_role;

create or replace function public.zwilling_auftrag_einmal_reservieren(p_id uuid, p_sekunden int default 120)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  a public.zwilling_auftraege;
  v_jetzt timestamptz;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if p_sekunden is null or p_sekunden < 30 or p_sekunden > 600 then raise exception 'Ungültige Frist' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  v_jetzt := clock_timestamp();   -- après l'attente du verrou, pas l'heure du début de l'appel
  if a.status <> 'faellig' then return jsonb_build_object('reserviert', false, 'grund', 'schon', 'status', a.status); end if;
  if a.reserviert_bis > v_jetzt then return jsonb_build_object('reserviert', false, 'grund', 'laeuft', 'bis', a.reserviert_bis); end if;
  -- le Stopp, relu juste avant d'écrire
  if public.zwilling_stopp_haelt(a) then
    return jsonb_build_object('reserviert', false, 'grund', 'stopp');
  end if;
  update public.zwilling_auftraege set reserviert_marke = gen_random_uuid(), reserviert_von = ich,
         reserviert_bis = v_jetzt + make_interval(secs => p_sekunden), reserviert_mal = reserviert_mal + 1
   where id = p_id returning * into a;
  return jsonb_build_object('reserviert', true, 'marke', a.reserviert_marke, 'bis', a.reserviert_bis, 'sekunden', p_sekunden,
    'mal', a.reserviert_mal, 'wiederholt', a.reserviert_mal > 1, 'auftrag', public.vernetzung_auftrag_zeile(a));
end;
$$;

create or replace function public.zwilling_auftrag_einmal_abschliessen(p_id uuid, p_marke uuid, p_ok boolean, p_ergebnis jsonb default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if p_ok is null then raise exception 'Ergebnis fehlt' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if p_marke is null or a.reserviert_marke is distinct from p_marke then
    raise exception 'Auftrag ist von einer anderen Sitzung reserviert' using errcode = 'PT409';
  end if;
  if a.status = (case when p_ok then 'ausgefuehrt' else 'fehler' end) then return public.vernetzung_auftrag_zeile(a); end if;   -- le même appel, rejoué
  return public.vernetzung_auftrag_schritt(p_id, array['faellig'], case when p_ok then 'ausgefuehrt' else 'fehler' end, null, p_ergebnis);
end;
$$;

revoke all on function public.zwilling_auftrag_einmal_reservieren(uuid, int) from public, anon;
revoke all on function public.zwilling_auftrag_einmal_abschliessen(uuid, uuid, boolean, jsonb) from public, anon;
grant execute on function public.zwilling_auftrag_einmal_reservieren(uuid, int) to authenticated, service_role;
grant execute on function public.zwilling_auftrag_einmal_abschliessen(uuid, uuid, boolean, jsonb) to authenticated, service_role;
