-- =============================================================================
-- INVERSE de 20261128300000 · TAGESBERICHT — Anhang entfernen = löschen (Art. 17).
-- Jamais joué d'office. Remet tagesbericht_anhang_archivieren(uuid) au corps posé par 20261127120000 ⑤ À L'OCTET
-- (retirer = archiviert_am ; la ligne et le fichier restent), mêmes droits (authenticated, service_role ; jamais anon),
-- sans commentaire de fonction ; et le commentaire de tagesbericht_anhaenge de 20261127120000 mot pour mot.
-- Ce qui a été effacé ne revient pas : les lignes déjà parties restent parties ; la file
-- tagesbericht_anhang_loeschauftraege et le journal tagesbericht_loeschprotokoll gardent leurs lignes.
-- =============================================================================

-- Retirer SA pièce jointe : archiviert_am. La ligne et le fichier restent ; plus rien ne les rend.
create or replace function public.tagesbericht_anhang_archivieren(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_anhang_konto();
  a public.tagesbericht_anhaenge;
begin
  select * into a from public.tagesbericht_anhaenge x where x.id = p_id for update;
  if not found or a.profil_id is distinct from auth.uid() then
    raise exception 'Keine Berechtigung — nur die eigenen Anhänge' using errcode = '42501';
  end if;
  if a.archiviert_am is null then
    update public.tagesbericht_anhaenge set archiviert_am = now(), archiviert_von = auth.uid() where id = a.id;
  end if;
  return jsonb_build_object('id', a.id, 'archiviert', true);
end;
$$;
revoke all on function public.tagesbericht_anhang_archivieren(uuid) from public, anon;
grant execute on function public.tagesbericht_anhang_archivieren(uuid) to authenticated, service_role;
comment on function public.tagesbericht_anhang_archivieren(uuid) is null;

comment on table public.tagesbericht_anhaenge is
  'Tagesbericht Anhänge (27.11.2026) : Dateien zum Bericht eines Tages (PDF, Bild, Word, Excel ; ≤ 10 MB, ≤ 10 je Tag). Datei im privaten Bucket tagesbericht-anhang unter pfad. Nur über RPC. Nie löschen, archivieren. Kein Bezug zu Lohn.';
