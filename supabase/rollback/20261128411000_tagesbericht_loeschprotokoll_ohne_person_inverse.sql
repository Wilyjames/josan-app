-- =============================================================================
-- INVERSE de 20261128411000 · TAGESBERICHT — le journal d'effacement sans uuid de personne. Jamais joué d'office.
-- Remet tagesbericht_anhang_archivieren(uuid) au corps de 20261128300000 ① À L'OCTET (la trace écrit de nouveau `von`,
-- le rejeu se reconnaît au compte), son commentaire, mêmes droits ; et le commentaire de tagesbericht_loeschprotokoll
-- de 20261125110000. Un `von` retiré des traces ne revient pas (c'est l'objet de 411000).
-- =============================================================================

create or replace function public.tagesbericht_anhang_archivieren(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  a public.tagesbericht_anhaenge;
  v_heute date := public.tagesbericht_heute();
  v_ein int;
begin
  select * into a from public.tagesbericht_anhaenge x where x.id = p_id for update;
  if not found then
    -- rejeu : SA trace existe (même pièce, même compte) → la même réponse, rien écrit
    if p_id is not null and exists (select 1 from public.tagesbericht_loeschprotokoll l
                                     where l.zahlen ->> 'art' = 'anhang_entfernt'
                                       and l.zahlen ->> 'anhang_id' = p_id::text
                                       and l.zahlen ->> 'von' = auth.uid()::text) then
      return jsonb_build_object('id', p_id, 'archiviert', true, 'geloescht', true);
    end if;
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  if a.profil_id is distinct from auth.uid() then
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse)
  values ('tagesbericht-anhang', a.pfad, a.groesse)
  on conflict (bucket, pfad) do nothing;
  get diagnostics v_ein = row_count;
  delete from public.tagesbericht_anhaenge where id = a.id;
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (v_heute, v_heute, true, jsonb_build_object(
    'art', 'anhang_entfernt', 'anhang_id', a.id, 'von', auth.uid(), 'groesse', a.groesse,
    'hochgeladen', a.hochgeladen_am is not null, 'datei_eingereiht', v_ein));
  return jsonb_build_object('id', a.id, 'archiviert', true, 'geloescht', true);
end;
$$;
comment on function public.tagesbericht_anhang_archivieren(uuid) is
  'Tagesbericht Anhänge (Art. 17, 20261128300000) : die eigene Datei entfernen = löschen. Pfad in tagesbericht_anhang_loeschauftraege (Entfernen über die Storage-API), Zeile gelöscht, Vermerk ohne Inhalt in tagesbericht_loeschprotokoll (wer, wann, Bytes ; nie der Name). Nur die Person selbst. Wiederholung = dieselbe Antwort.';
revoke all on function public.tagesbericht_anhang_archivieren(uuid) from public, anon;
grant execute on function public.tagesbericht_anhang_archivieren(uuid) to authenticated, service_role;

comment on table public.tagesbericht_loeschprotokoll is
  'Tagesbericht A+ (DSGVO, Aufbewahrung Q5) : je Aufruf von tagesbericht_aufbewahrung_purgen eine Zeile — nur Zahlen je Tabelle (vorher, fällig, gelöscht, nachher). Nur service_role. Nie löschen.';
