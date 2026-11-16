-- =============================================================================
--  06.11.2026 · glocke_meldungen : LES DEUX MASQUES (anrufen-glocke m6 +
--  droits-fuites ⑩). Composition, aucune règle nouvelle.
--
--  POURQUOI CE FICHIER. Deux migrations redéfinissent public.glocke_meldungen :
--   · 20261106140200 (anrufen-glocke, m6) : une session qui n'est pas un profil
--     de bureau reçoit `daten` SANS `anrufen` ni `anrufen_ma` ;
--   · 20261106120500 (droits-fuites B2, ⑩) : la cloche d'une pièce (échéance,
--     contrôle, suppression) se masque à qui ne lit pas le médical
--     (glocke_ist_stueck / glocke_med_verdeckt).
--  Chacune repart d'une version qui n'a pas l'autre règle : la dernière posée
--  efface l'autre. Ce fichier pose la fonction qui porte LES DEUX.
--
--  ORDRE DE POSE (décision du coordinateur, 06.11) : 140200 au train 22 ; puis,
--  dans la session de pose de droits-fuites, 120000 … 120500 et AUSSITÔT ce
--  fichier. Entre 120500 et 140300, m6 est absent (fenêtre de la même session).
--  Il exige 120500 (glocke_ist_stueck, glocke_med_verdeckt). plpgsql ne lie pas
--  les noms à la création : sans la garde ci-dessous, une pose sans 120500
--  passerait, et CHAQUE lecture de la cloche tomberait ensuite. La garde fait
--  donc échouer la POSE, en le disant, avant toute redéfinition.
--
--  Même signature, SECURITY DEFINER, search_path = '' (noms qualifiés), mêmes
--  droits (`create or replace` les garde ; revoke/grant répétés à l'identique
--  de 140200 et 120500). Rejouable.
--
--  RETOUR ARRIÈRE.
--   · Retour de CE fichier seul, droits-fuites restant posé : rejouer ⑩ de
--     20261106120500 (lignes 897-930) ; m6 se perd (mineur : une clé, pas un
--     numéro). JAMAIS rollback-140300.sql dans ce cas : il effacerait ⑩.
--   · Retour de droits-fuites (082aefc7d, en-tête de 120500) : il défait
--     d'abord ce fichier (ci-dessus), puis rejoue glocke_meldungen de 140200
--     — m6 RESTE, ⑩ part. Ce texte est celui de
--     docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140300/rollback-140300.sql : le
--     même geste, rien à jouer en plus.
--
--  Banc : src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js (sur un arbre
--  qui porte droits-fuites ; ordre réel 140200 → 120500 → 140300).
-- =============================================================================

do $garde$
begin
  if to_regprocedure('public.glocke_ist_stueck(text, text)') is null
     or to_regprocedure('public.glocke_med_verdeckt(text, text)') is null then
    raise exception '20261106140300 exige 20261106120500 (droits-fuites B2) : glocke_ist_stueck / glocke_med_verdeckt absents. Rien n''est posé.';
  end if;
end $garde$;

create or replace function public.glocke_meldungen(p_typen text[] default null)
returns table (
  id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text,
  ziel jsonb, deadline timestamptz, daten jsonb, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_buero boolean;   -- m6 (140200) : seul un profil de bureau (Dispo) lit le Melder
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.app_state_lesbar('state:notifv2') then
    return;
  end if;
  select coalesce(p.role <> 'mitarbeiter', false) into v_buero
    from public.profiles p where p.id = auth.uid() and p.aktiv;
  v_buero := coalesce(v_buero, false);
  return query
    select distinct on (n.quelle_id)
           n.id, n.quelle_id, n.an, n.typ, n.prioritaet::text, n.titel, n.text,
           n.ziel, n.deadline,
           case when v_buero then n.daten
                else nullif(n.daten - 'anrufen' - 'anrufen_ma', '{}'::jsonb) end,
           n.created_at
      from public.notifications n
     where n.quelle_id is not null
       and n.zurueckgezogen_am is null
       and n.typ <> 'push_probe'
       and (p_typen is null or n.typ = any (p_typen))
       -- ⑩ (120500, droits-fuites B2) : la cloche d'une pièce aux profils médicaux, à la porteuse,
       -- et pour une pièce connue non médicale — sinon masquée
       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))
     order by n.quelle_id, n.created_at desc, n.id;
end;
$$;
revoke all on function public.glocke_meldungen(text[]) from public, anon;
grant execute on function public.glocke_meldungen(text[]) to authenticated, service_role;
