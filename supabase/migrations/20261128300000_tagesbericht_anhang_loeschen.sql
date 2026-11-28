-- =============================================================================
-- 20261128300000 · TAGESBERICHT — ANHANG ENTFERNEN = LÖSCHEN (Art. 17 DSGVO) (décision de la propriétaire, 28.11.2026).
-- Jusqu'ici (20261127120000 ⑤) « Entfernen » ne faisait qu'archiver : archiviert_am posé, la ligne ET le fichier
-- restaient (pratique de la maison « Nie löschen, archivieren » — une RÈGLE DE LA MAISON écrite dans le commentaire de
-- la table, PAS une obligation légale de conservation : aucune n'est documentée dans le code pour ces pièces). La
-- propriétaire veut un effacement RÉEL et IMMÉDIAT quand l'auteur retire sa pièce jointe.
-- EXIGE 20261127120000 (tagesbericht_anhaenge, tagesbericht_anhang_archivieren) et 20261128150000 (la file
-- tagesbericht_anhang_loeschauftraege) et 20261125110000 (tagesbericht_loeschprotokoll) : la garde ⓪ refuse la pose
-- sans elles. Aucune migration posée n'est réécrite.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée — la migration n'efface RIEN par elle-même ;
-- AUCUN droit neuf ou retiré ; aucune clé touchée : tagesbericht:aufbewahrung_loeschen reste ce qu'elle est) :
--  ⓪ garde : les trois tables et la fonction ci-dessus existent, sinon P0001 (rien n'est posé).
--  ① tagesbericht_anhang_archivieren(uuid) redéfinie — MÊMES DROITS QU'AUJOURD'HUI : la clé (module ET
--    tagesbericht:anhang, par tagesbericht_anhang_konto()), puis SOI seulement (profil_id = auth.uid()) ; la leitung,
--    un remplaçant, un Mitarbeiter, un compte inactif : 42501 ; anon : aucun EXECUTE. Le geste, dans UNE transaction :
--     · le CHEMIN du fichier (et sa taille) entre dans tagesbericht_anhang_loeschauftraege (on conflict do nothing) :
--       le processus service_role supabase/functions/tagesbericht-anhang-loeschen le retire du bucket par l'API
--       Storage (SQL ne peut pas : storage.protect_delete) ;
--     · la LIGNE tagesbericht_anhaenge part (DELETE) : plus aucune RPC, policy (tagesbericht_anhang_lesbar = faux) ni
--       l'Auskunft (tagesbericht_auskunft, 150000 ②) ne la rendent ;
--     · une TRACE SANS CONTENU reste dans tagesbericht_loeschprotokoll (le journal d'effacement du module, « nie
--       löschen ») : stichtag = grenze = le jour de Berlin du geste, ausgefuehrt = true, zahlen = { art:
--       'anhang_entfernt', anhang_id, von (uuid du compte qui a retiré = l'auteur), groesse (octets), hochgeladen,
--       datei_eingereiht } — JAMAIS le nom, le type, le chemin ni le jour du Bericht ;
--     · la pièce jointe déjà ARCHIVÉE sous l'ancienne règle part de même si son auteur la retire à nouveau.
--    Rejeu (double clic, réponse perdue) : la ligne n'est plus là mais SA trace (même anhang_id, même compte) l'est →
--    la même réponse, rien de plus n'est écrit. Un id inconnu ou d'un autre : 42501 (comme avant).
--    Réponse : { id, archiviert: true, geloescht: true } (archiviert gardé : le client de 120000 le lit).
--  ② le commentaire de tagesbericht_anhaenge dit la règle neuve (Entfernen = löschen).
-- LA PURGE (150000 ③) n'est pas touchée. tagesbericht_anhang_bestaetigen d'une pièce effacée : 42501 (la ligne est
-- partie), au lieu de 22023 « Anhang ist entfernt ».
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK (jamais joué d'office) : supabase/rollback/20261128300000_tagesbericht_anhang_loeschen_inverse.sql (le corps
-- de 20261127120000 ⑤ À L'OCTET, le commentaire de 120000 ; ce qui a été effacé ne revient pas, la file et le
-- journal gardent leurs lignes).
-- Banc : src/modules/tagesbericht/__tests__/anhang-loeschen-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regclass('public.tagesbericht_anhaenge') is null
     or to_regprocedure('public.tagesbericht_anhang_archivieren(uuid)') is null then
    raise exception '20261127120000_tagesbericht_anhang doit être posée avant 20261128300000' using errcode = 'P0001';
  end if;
  if to_regclass('public.tagesbericht_anhang_loeschauftraege') is null then
    raise exception '20261128150000_tagesbericht_anhang_dsgvo doit être posée avant 20261128300000 : la file manque'
      using errcode = 'P0001';
  end if;
  if to_regclass('public.tagesbericht_loeschprotokoll') is null then
    raise exception '20261125110000_tagesbericht_aufbewahrung doit être posée avant 20261128300000 : le journal manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
-- Retirer SA pièce jointe = l'effacer (Art. 17) : chemin dans la file, ligne effacée, trace sans contenu au journal.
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

-- ② ---------------------------------------------------------------------------
comment on table public.tagesbericht_anhaenge is
  'Tagesbericht Anhänge (27.11.2026) : Dateien zum Bericht eines Tages (PDF, Bild, Word, Excel ; ≤ 10 MB, ≤ 10 je Tag). Datei im privaten Bucket tagesbericht-anhang unter pfad. Nur über RPC. Entfernen = löschen (Art. 17, 20261128300000 : Zeile weg, Datei über tagesbericht_anhang_loeschauftraege). Kein Bezug zu Lohn.';
