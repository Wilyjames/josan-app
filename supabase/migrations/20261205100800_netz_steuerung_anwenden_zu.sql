-- =============================================================================
-- 20261205100800 · NETZ — LOT 32 : LA VOIE DIRECTE netz_steuerung_anwenden FERMÉE AUX CONDITIONS DE FIN HORS CATALOGUE
-- (M40-NZ, 05.12 ; réponse 32 de M3, D63/D64/D69 de M40). POSÉ PAR M3 SEULEMENT, après sa revue et son GO écrit (ligne en §5).
--
-- LE DÉFAUT (Q32, A9) : T8 (20261204201000, clé zwilling:schritt_steuerung_1204) ferme la condition de fin d'une étape aux 21
--   conditions du catalogue (netz_schritt_steuerung_ende, 22023 hors catalogue) ; la voie directe existante netz_steuerung_anwenden
--   accepte encore un werte.schritt_ende libre.
--
-- LA FERMETURE, SOUS LA MÊME CLÉ QUE T8 (zwilling:schritt_steuerung_1204, AUS ; lue en ligne, aucune fonction neuve) :
--   sous AN, toute entrée de p_werte.schritt_ende NEUVE ou CHANGÉE par rapport au schritt_ende en vigueur doit valoir exactement
--   { quelle: <la condition du catalogue pour ce pas>, wenn: "da" } — sinon 22023, le texte de T8 (« Endbedingung nicht im Katalog
--   für diesen Schritt — nur die Bedingungen des Katalogs »), avant toute écriture. Retirer une entrée reste permis ; une entrée
--   inchangée (même ancienne et libre) ne bloque pas un autre réglage.
--   · AUCUNE COPIE du catalogue : il est lu dans la fonction de T8 (netz_schritt_steuerung_ende_katalog) si elle existe
--     (to_regprocedure, appel par EXECUTE) ; sinon le catalogue est VIDE : toute condition de fin neuve est refusée (côté fermé).
--     Ordre de pose : le lot 32 avant l'int6 ; la clé ne s'allume qu'après T8.
--   · Le chemin de T8 (netz_schritt_steuerung_ende → netz_steuerung_anwenden) ne passe que des entrées du catalogue : inchangé.
--   · Périmètre : netz_steuerung_anwenden SEULEMENT. netz_steuerung_zurueck et netz_echt_fortsetzen remettent un instantané déjà
--     vécu (aucune saisie libre neuve) : hors lot (D69).
--   · 22023 (comme D68) : le client montre le message du serveur tel quel (fehlerAus).
-- AUS : le corps de 20261201003700 À L'OCTET (seul le bloc « lot 32 » et sa variable s'ajoutent ; il ne joue que sous la clé).
-- Aucune autre fonction, aucune table, aucune donnée touchée ; aucun calcul de paie ; aucun DELETE.
-- Inverse : supabase/rollback/20261205100800_netz_steuerung_anwenden_zu_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ;
--   corps de 20261201003700 à l'octet).
-- Banc : src/lib/zwilling/__tests__/netz-anwenden-zu-1205-pglite.test.js
-- =============================================================================

create or replace function public.netz_steuerung_anwenden(p_werte jsonb, p_stufen jsonb, p_grund text, p_version int, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  v_grund text := public.netz_steuerung_grund(p_grund);
  e public.netz_motor_einstellungen;
  s public.netz_steuerung_simulationen;
  x jsonb;
  v_neu int;
  v_kat jsonb;   -- lot 32 (netz-anwenden-zu, 20261205100800)
begin
  if jsonb_typeof(p_werte) is distinct from 'object' then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  -- lot 32 (netz-anwenden-zu, 20261205100800 ; M40-NZ 05.12, réponse 32 de M3, D69) : sous la clé de T8 (zwilling:schritt_steuerung_1204),
  -- la voie directe n'accepte une condition de fin NEUVE ou CHANGÉE que si c'est celle du catalogue de CE pas (T8,
  -- netz_schritt_steuerung_ende_katalog ; absente = catalogue vide, tout refusé) ; retirer une entrée reste permis ; une entrée inchangée ne bloque rien
  if coalesce((select c.value ->> 'zwilling:schritt_steuerung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and p_werte ? 'schritt_ende' and jsonb_typeof(p_werte -> 'schritt_ende') = 'object' then
    v_kat := '{}'::jsonb;
    if to_regprocedure('public.netz_schritt_steuerung_ende_katalog()') is not null then
      execute 'select public.netz_schritt_steuerung_ende_katalog()' into v_kat;
    end if;
    if exists (select 1 from jsonb_each(p_werte -> 'schritt_ende') n
                where n.value is distinct from (case when jsonb_typeof(public.netz_motor_werte() -> 'schritt_ende') = 'object'
                                                     then public.netz_motor_werte() -> 'schritt_ende' -> n.key end)
                  and (coalesce(v_kat ->> n.key, '') = ''
                       or n.value is distinct from jsonb_build_object('quelle', v_kat ->> n.key, 'wenn', 'da'))) then
      raise exception 'Endbedingung nicht im Katalog für diesen Schritt — nur die Bedingungen des Katalogs' using errcode = '22023', detail = 'nicht_im_katalog';
    end if;
  end if;
  perform public.netz_steuerung_stufen_pruefen(p_stufen);
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  -- ③ LA RÈGLE : pas d'application sans une simulation récente, de la même personne, du même réglage, sur l'état actuel
  s := public.netz_steuerung_simulation_pruefen(p_simulation, v_wer, e.version, public.netz_steuerung_hash(p_werte, p_stufen));   -- M9 (01.12) netz-steuerung-4 (2) : + verlauf « an » et empreinte recalculée (hier : la même règle sans l'empreinte, écrite ici)
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(p_stufen) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');   -- M9 (01.12) netz-steuerung-4 (6) : un jeton par appel (hier : set_config('josan.netz_steuerung', 'an', true) pour la transaction)
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', coalesce(x ->> 'aktion', 'alle'), (x ->> 'stufe')::int, v_grund);
  end loop;
  perform public.netz_steuerung_freigabe_geben('einstellungen');   -- M9 (01.12) netz-steuerung-4 (6)
  v_neu := (public.netz_motor_einstellungen_setzen(p_werte, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, simulation_id, ergebnis, grund, geaendert_von,
                                               verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)   -- M9 (01.12) netz-steuerung-5 (a) : empreinte + nombres + réglage simulé, ENSEMBLE, tels que reçus (hier : ergebnis seul)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), s.id, s.ergebnis, v_grund, v_wer,
          s.verlauf_stand, s.verlauf_tage, coalesce(s.simuliert_werte, p_werte), coalesce(s.simuliert_stufen, p_stufen));   -- (une simulation annoncée avant 003700 : le réglage envoyé, de même md5)
  update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  return jsonb_build_object('version', v_neu, 'werte', public.netz_motor_werte(), 'stufen', public.netz_steuerung_stufen_jetzt());
end;
$$;
revoke all on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) from public, anon;
grant execute on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) to authenticated, service_role;
