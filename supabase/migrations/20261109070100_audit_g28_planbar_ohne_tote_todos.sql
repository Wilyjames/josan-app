-- =============================================================================
-- K4 · Lücke G28 (30.10.2026, Audit 26 F2) — mitarbeiter_planbar_setzen legt
-- keine toten Aufgaben mehr in public.todos an.
-- 09.11.2026 (Audit-Business, LAUF 4) : aus fix/luecken-aufgaben (20261031110210, nie im Train) hierher
-- umnummeriert ; Funktionskörper geprüft = 20261027030500 ohne das insert (einzige Definition im Train).
-- =============================================================================
-- GEMESSEN (Audit 26, Prod/Staging nur lesend) : der Trigger schrieb bei jedem
-- Wechsel planbar → false eine Zeile « Voraussetzungs-Dokument erneuern »
-- (verwaltung, kritisch) in public.todos. Diese Tabelle liest kein Schirm : die
-- Aufgaben der App leben in state:koordination (kein .from("todos") im Client ;
-- backfill/index.ts : « Todos … restent au KV »). Die Zeile wurde nie
-- geschlossen, auch nicht bei planbar → true, und jeder neue Wechsel legte eine
-- weitere an.
--
-- DER FALL IST GEDECKT, WO AUFGABEN ANGEZEIGT WERDEN : der Client schlägt der
-- Verwaltung dieselbe Aufgabe vor (todo/logic.js autoTodos, dokAblauf →
-- VORSCHLAG_ROLLE.dok = verwaltung, « Dokument abgelaufen : <MA> », kritisch),
-- live berechnet und beim Übernehmen in state:koordination gespeichert. Dazu
-- die zwei Glocken dieses Triggers (einsatzleiter kritisch, verwaltung
-- wichtig), unverändert.
--
-- ÄNDERUNG : nur das `insert into public.todos` entfällt. Alles andere ist
-- wortgleich 20261027030500 (Sperrregel, inaktiver MA, stiller Rattrapage,
-- Glocken, Journal). KEINE DATEN werden umgeschrieben : bestehende Zeilen in
-- public.todos bleiben, wie sie sind. Die Tabelle public.todos und ihre
-- Tochtertabellen sind damit ohne Schreiber der App (tot) ; ein Abbau ist ein
-- eigener Entscheid.
--
-- ROLLBACK : mitarbeiter_planbar_setzen aus 20261027030500 rejouer.
-- =============================================================================

create or replace function public.mitarbeiter_planbar_setzen(p_ma uuid)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt      boolean;
  v_neu      boolean;
  v_gesperrt text[];
  v_aktiv    boolean;
begin
  select planbar, aktiv into v_alt, v_aktiv from public.mitarbeiter where id = p_ma;
  if v_alt is null then
    return null;  -- MA inconnu
  end if;

  v_gesperrt := public.ma_gesperrte_funktionen(p_ma);
  -- 11.09.2026 — `planbar` SE DÉCIDE SUR LE MOTIF, PAS SUR LA LONGUEUR DE LA
  -- LISTE. Miroir de `maPlanbar(...).planbar === (gruende.length === 0)`. La
  -- liste dit SUR QUOI il est fermé ; elle est vide quand un Pflicht ferme
  -- tout chez un homme qui n'a pas encore de fonction au registre, et lire
  -- cette liste-là aurait rouvert la porte exactement là (voir §4bis).
  v_neu := not public.ma_voraussetzung_offen(p_ma);

  update public.mitarbeiter
     set gesperrte_funktionen = v_gesperrt
   where id = p_ma
     and gesperrte_funktionen is distinct from v_gesperrt;

  -- W2 27.10.2026 — UN HOMME INACTIF GARDE SON planbar. Sorti
  -- (sd_austritt_ablegen pose aktiv = false ET planbar = false), il n'est
  -- planifiable pour personne ; lui écrire une pièce ne doit ni le rouvrir
  -- (« planbar_frei » faux : 25 cas mesurés en Production le 27.10) ni sonner.
  if v_aktiv is false then
    return v_alt;
  end if;

  if v_neu is distinct from v_alt then
    update public.mitarbeiter set planbar = v_neu where id = p_ma;
    -- W2 27.10.2026 — LE RATTRAPAGE NE SONNE PAS. Pendant le backfill du miroir
    -- (kvs_verwaltung_dokumente sans valeur d'avant), l'état posé n'est pas un
    -- événement : l'application le montre déjà. Le journal le garde, sans
    -- cloche ni todo.
    if current_setting('josan.planbar_still', true) = 'on' then
      perform public.log_event(case when v_neu then 'mitarbeiter.planbar_frei' else 'mitarbeiter.planbar_gesperrt' end,
        'mitarbeiter', p_ma, jsonb_build_object('grund', 'kv_spiegel_nachgeholt', 'still', true,
                                                'gesperrte_funktionen', to_jsonb(v_gesperrt)));
      return v_neu;
    end if;
    if not v_neu then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar', 'kritisch',
        'Mitarbeiter nicht planbar', 'Ein Voraussetzungs-Dokument ist abgelaufen — vor Planung erneuern.',
        'mitarbeiter', p_ma);
      perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', 'wichtig',
        'Dokument abgelaufen — Mitarbeiter gesperrt', 'Bitte Voraussetzungs-Dokument aktualisieren.',
        'mitarbeiter', p_ma);
      perform public.log_event('mitarbeiter.planbar_gesperrt', 'mitarbeiter', p_ma,
        jsonb_build_object('grund', 'voraussetzung_abgelaufen',
                           'gesperrte_funktionen', to_jsonb(v_gesperrt)));
    else
      perform public.log_event('mitarbeiter.planbar_frei', 'mitarbeiter', p_ma, '{}'::jsonb);
    end if;
  end if;

  return v_neu;
end;
$$;
revoke execute on function public.mitarbeiter_planbar_setzen(uuid) from public;
grant execute on function public.mitarbeiter_planbar_setzen(uuid) to service_role;
