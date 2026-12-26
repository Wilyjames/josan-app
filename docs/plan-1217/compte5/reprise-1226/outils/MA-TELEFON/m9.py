import json,hashlib
S='__SCRATCH__/';Z=S+'z56/'
d=json.load(open(S+'ri-sql.json'));src=lambda x:[v for k,v in d.items() if ':'+x+'(' in k][0].replace('\r','')
h=lambda t:hashlib.md5(t.encode()).hexdigest()
P={}
P['dok_eskalation_sagen_1224(uuid[], jsonb)']=('dok_eskalation_sagen_1224',[
("""  -- « Unbeantwortet » : à l'Einsatzplaner
  if v_n = 1 then
    perform public.benachrichtige_rolle('einsatzplaner', 'erinnerung_offen', 'wichtig', 'Unbeantwortet: Dokument läuft ab', 'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.', 'ma_dokumente', p_erst[1]);
  elsif v_n > 1 then
    perform public.benachrichtige_rolle('einsatzplaner', 'erinnerung_offen', 'wichtig', format('Unbeantwortet: %s Dokumente laufen ab', v_n), 'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.');
  end if;
""","""  -- « Unbeantwortet » : 20261226010900, à l'Einsatzleitung (Träger choisi, sinon profil principal, sinon deuxième profil) ; « einsatzplaner » n'est le rôle de personne
  if v_n > 0 then
    perform public.benachrichtige_profil(k, 'erinnerung_offen', 'wichtig', case when v_n = 1 then 'Unbeantwortet: Dokument läuft ab' else format('Unbeantwortet: %s Dokumente laufen ab', v_n) end,
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.', case when v_n = 1 then 'ma_dokumente' end, case when v_n = 1 then p_erst[1] end)
      from unnest(public.zwilling_hauptprofil_konten('einsatzleiter')) k where public.team_dispo_konto(k);
  end if;
""")])
P['n3_ereignis_starts_lesen()']=('n3_ereignis_starts_lesen',[
("""  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)
                                   and (p.drole in ('chefin', 'master', 'einsatzleiter') or public.planspiel_alles_lesen()) /* 149100 */) then
""","""  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)
                                   and (v_profile && array['chefin', 'master', 'einsatzleiter'] or public.planspiel_alles_lesen()) /* 149100 · 20261226010900 : aussi en deuxième profil */) then
"""),
("""  v_drole text;
""","""  v_profile text[] := public.zwilling_konto_profile(ich);   -- 20261226010900 : le profil principal et les autres
"""),
("""  v_drole := (select pr.drole from public.profiles pr where pr.id = ich);   -- INV : la garde est passée, le profil principal de l'appelant
""",""),
("""  if v_drole not in ('chefin', 'master') and public""","""  if not (v_profile && array['chefin', 'master']) and public""")])
def tag(i): return f'$a{i}$'
def block(inv):
    rows=[];md=[]
    for sig,(n,ps) in P.items():
        a=src(n);b=a
        for x,y in ps: assert b.count(x)==1,(n,x[:60],b.count(x)); b=b.replace(x,y)
        ha,hb=h(a),h(b); md.append((sig,ha,hb))
        L=ps if not inv else [(y,x) for x,y in reversed(ps)]
        if inv:
            t=b
            # une paire vide (ligne ôtée) : l'inverse s'accroche à la ligne d'avant
            fix=[]
            for y,x in L:
                if y=="":
                    anker="""    raise exception 'Nur Geschäftsführung, Administrator oder Einsatzleitung' using errcode = '42501';
  end if;
"""; y=anker; x=anker+x
                fix.append((y,x))
            L=fix
            for y,x in L: assert t.count(y)==1,(n,y[:60],t.count(y)); t=t.replace(y,x)
            assert t==a,n
        for i,(x,y) in enumerate(L): rows.append((sig,x,y))
    w='010900 inverse' if inv else '010900'
    o=f"""do $mig$
declare s record; r record; v text; v_def text;
begin
  for s in select * from (values
"""+",\n".join(f"    ('public.{g}', '{a}', '{b}')" for g,a,b in md)+f""") x(sig, alt, neu) loop
    if to_regprocedure(s.sig) is null then raise notice '{w} : % absente — rien', s.sig; continue; end if;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v = s.{'alt' if inv else 'neu'} then continue; end if;   -- déjà fait
    if v <> s.{'neu' if inv else 'alt'} then raise exception '{w} : le corps vivant de % n''est pas celui attendu (%) — rien n''est changé', s.sig, v using errcode = 'P0001'; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(s.sig)), chr(13), '');
    for r in select * from (values
"""+",\n".join(f"      ({i}, 'public.{g}', $x${x}$x$, $y${y}$y$)" for i,(g,x,y) in enumerate(rows))+f""") z(nr, sig, von, nach) where z.sig = s.sig order by z.nr loop
      if (length(v_def) - length(replace(v_def, r.von, ''))) <> length(r.von) then raise exception '{w} : une ligne de % n''est pas exactement une fois là', s.sig using errcode = 'P0001'; end if;
      v_def := replace(v_def, r.von, r.nach);
    end loop;
    execute v_def;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v <> s.{'alt' if inv else 'neu'} then raise exception '{w} : le corps écrit de % n''est pas celui prévu (%)', s.sig, v using errcode = 'P0001'; end if;
  end loop;
end $mig$;
"""
    return o
N='20261226010900_unbeantwortet_einsatzleitung_1226'
K=f"""-- =============================================================================
-- {N}.sql — MA-TELEFON (26.12.2026, numéro et ordre de COORD).
-- ① « Unbeantwortet: Dokument läuft ab » partait au rôle « einsatzplaner », qu'aucun compte ne porte (0 dans les deux bases) : elle ne sonnait chez personne.
--   Elle va à l'Einsatzleitung, par la règle de la maison (zwilling_hauptprofil_konten : Träger choisi, sinon profil principal, sinon deuxième profil) ;
--   un compte éteint ou un Testkonto ne la reçoit pas (team_dispo_konto).
-- ② n3_ereignis_starts_lesen refusait Geschäftsführung, Administrator ou Einsatzleitung portés en DEUXIÈME profil : ils sont reçus (zwilling_konto_profile) ;
--   qui porte la Direction voit tout, l'Einsatzleitung voit les Abläufe de ses fonctions, comme avant. Personne ne perd rien.
-- GARDE : le corps vivant doit être celui attendu (md5), sinon tout s'arrête. Une fonction absente : un mot, rien d'autre. Aucune table, aucune clé, aucune ligne. Rejouable.
-- PAIE : aucun lien. INVERSE : supabase/rollback/{N}_inverse.sql · BANC : src/__tests__/unbeantwortet-1226/unbeantwortet-pglite.test.js
-- =============================================================================
"""
open(Z+f'supabase/migrations/{N}.sql','w').write(K+block(False))
open(Z+f'supabase/rollback/{N}_inverse.sql','w').write(f"-- Inverse de {N}.sql : les deux corps d'avant, à l'octet. Les cloches déjà envoyées restent. Rejouable.\n"+block(True))
