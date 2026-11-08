-- 08.11.2026 · LAUF 4 · B.ks2-r — lot komm-serveur-2, DELTA (décidé C 9nou / C.rel-trig fnq1, dû avant la prod).
-- Numéro PROVISOIRE 20261108270600 : A donne le numéro définitif. 270100…270400 ne bougent pas.
--
-- team_checkin_pruefung_entscheiden verrouille désormais la ligne public.ma_checkin_status
-- (select … for update) AVANT de lire team_checkin_zeile, exactement comme team_checkin_korrigieren :
-- une correction et une décision simultanées sur le même check-in se sérialisent, et l'ordre
-- unterwegs ≤ vor_ort ≤ feierabend est revérifié sur une valeur que personne ne peut changer entre-temps.
-- Rien d'autre ne change : signature, SECURITY DEFINER, search_path '', grants identiques à 270100.
-- Pas de ligne de check-in : le verrou ne prend rien et le chemin d'avant s'applique (« Kein Check-in »
-- pour übernommen, verworfen reste possible).

create or replace function public.team_checkin_pruefung_entscheiden(p_korrektur text, p_ergebnis text, p_notiz text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k   public.team_checkin_korrekturen;
  x   public.team_checkin_pruefungen;
  nz  text := nullif(btrim(coalesce(p_notiz, '')), '');
  z   jsonb;
  u timestamptz; v timestamptz; f timestamptz;
begin
  if not public.team_checkin_pruefer(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_ergebnis is null or p_ergebnis not in ('uebernommen', 'verworfen') then raise exception 'Ergebnis unbekannt' using errcode = '22023'; end if;
  if char_length(coalesce(nz, '')) > 500 then raise exception 'Notiz zu lang' using errcode = '22023'; end if;
  select * into k from public.team_checkin_korrekturen where id = p_korrektur;
  if not found then raise exception 'Unbekannt' using errcode = '22023'; end if;
  if k.akteur is not distinct from ich then raise exception 'Vier-Augen : nicht die eigene Korrektur' using errcode = '42501'; end if;
  -- la ligne de check-in, verrouillée AVANT team_checkin_zeile (comme team_checkin_korrigieren) :
  -- une correction simultanée attend la fin de cette décision, et inversement.
  perform 1 from public.ma_checkin_status s where s.profile_id = k.profile_id and s.zuweisung_ref = k.zuweisung_ref for update;
  select * into x from public.team_checkin_pruefungen where korrektur_id = p_korrektur;
  if found then
    if x.ergebnis = p_ergebnis then return jsonb_build_object('korrektur', p_korrektur, 'ergebnis', x.ergebnis, 'am', x.am, 'neu', false); end if;
    raise exception 'Schon entschieden' using errcode = '22023';
  end if;
  -- C.rel-trig / C (wo0e) : « übernommen » rend la correction EFFECTIVE ; l'ordre unterwegs ≤ vor_ort ≤
  -- feierabend (et feierabend exige un vor_ort) est revérifié contre les valeurs effectives d'AUJOURD'HUI,
  -- cette correction comprise. S'il ne tient pas : refus explicite, rien n'est écrit, la correction reste offen.
  if p_ergebnis = 'uebernommen' then
    z := public.team_checkin_zeile(k.profile_id, k.zuweisung_ref);
    if z is null then raise exception 'Kein Check-in' using errcode = '22023'; end if;
    u := (z ->> 'unterwegsAm')::timestamptz; v := (z ->> 'vorOrtAm')::timestamptz; f := (z ->> 'feierabendAm')::timestamptz;
    case k.feld when 'unterwegs' then u := k.neu; when 'vor_ort' then v := k.neu; else f := k.neu; end case;
    if (f is not null and v is null)
       or (u is not null and v is not null and u > v) or (v is not null and f is not null and v > f) then
      raise exception 'Reihenfolge stimmt nicht — die Korrektur bleibt offen' using errcode = '22023';
    end if;
  end if;
  insert into public.team_checkin_pruefungen (korrektur_id, ergebnis, notiz, von) values (p_korrektur, p_ergebnis, nz, ich)
  returning * into x;
  return jsonb_build_object('korrektur', p_korrektur, 'ergebnis', x.ergebnis, 'am', x.am, 'neu', true);
end $$;
revoke execute on function public.team_checkin_pruefung_entscheiden(text, text, text) from public, anon;
grant execute on function public.team_checkin_pruefung_entscheiden(text, text, text) to authenticated, service_role;
