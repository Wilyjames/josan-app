import json,hashlib,re
S='__SCRATCH__/';Z=S+'z56/'
d=json.load(open(S+'ri-sql.json'));a=[v for k,v in d.items() if ':erinnerungen_verarbeiten(' in k][0].replace('\r','')
h=lambda t:hashlib.md5(t.encode()).hexdigest()
# le corps de production du 24.12., 22:38, puis 20261224015200
p=open(S+'prod-erin.sql').read().replace('\r','');p=p[p.index('$function$')+10:p.rindex('$function$')]
m=open(Z+'supabase/migrations/20261224015200_dok_eskalation_crlf_1224.sql').read()
for x,y in re.findall(r"\('public\.erinnerungen_verarbeiten\(\)',\s*\$a\$(.*?)\$a\$,\s*\$b\$(.*?)\$b\$",m,re.S): assert p.count(x)==1; p=p.replace(x,y)
print('prod+015200 == arbre :',p==a,h(p),h(a))
P=[("""      -- Rappel à l'empfänger + visibilité Einsatzplaner.
""","""      -- Rappel à l'empfänger + visibilité Einsatzleitung (20261226011100).
"""),
("""      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
""","""      perform public.benachrichtige_profil(   -- 20261226011100 : à l'Einsatzleitung (Träger choisi, sinon profil principal, sinon deuxième profil) ; « einsatzplaner » n'est le rôle de personne
        k, 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      ) from unnest(public.zwilling_hauptprofil_konten('einsatzleiter')) k where public.team_dispo_konto(k);
""")]
b=a
for x,y in P: assert b.count(x)==1; b=b.replace(x,y)
F='public.erinnerungen_verarbeiten()';N='20261226011100_unbeantwortet_drei_einsatzleitung_1226'
def block(inv):
    w='011100 inverse' if inv else '011100';von,nach=(h(b),h(a)) if inv else (h(a),h(b));L=[(y,x) for x,y in P] if inv else P
    t=b if inv else a
    for x,y in L: assert t.count(x)==1; t=t.replace(x,y)
    assert t==(a if inv else b)
    return f"""do $mig$
declare r record; v text; v_def text; f regprocedure := to_regprocedure('{F}');
begin
  if f is null then raise notice '{w} : {F} absente — rien'; return; end if;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v = '{nach}' then return; end if;   -- déjà fait
  if v <> '{von}' then raise exception '{w} : le corps vivant de {F} n''est pas celui attendu (%) — rien n''est changé', v using errcode = 'P0001'; end if;
  v_def := replace(pg_get_functiondef(f), chr(13), '');
  for r in select * from (values
"""+",\n".join(f"    ({i}, $x${x}$x$, $y${y}$y$)" for i,(x,y) in enumerate(L))+f""") z(nr, von, nach) order by z.nr loop
    if length(v_def) - length(replace(v_def, r.von, '')) <> length(r.von) then raise exception '{w} : une ligne n''est pas exactement une fois là' using errcode = 'P0001'; end if;
    v_def := replace(v_def, r.von, r.nach);
  end loop;
  execute v_def;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v <> '{nach}' then raise exception '{w} : le corps écrit n''est pas celui prévu (%)', v using errcode = 'P0001'; end if;
end $mig$;
"""
K=f"""-- =============================================================================
-- {N}.sql — MA-TELEFON (26.12.2026, numéro et ordre de COORD).
-- « Unbeantwortet: Schicht-Bestätigung steht aus », « … Tankbeleg fehlt » et « … Leistungsnachweis korrigieren » partaient au rôle « einsatzplaner »,
--   qu'aucun compte ne porte (0 dans les deux bases, compté par COORD) : elles ne sonnaient chez personne.
-- Elles vont à l'Einsatzleitung, par la même règle que les documents (20261226010900) : Träger choisi, sinon profil principal, sinon deuxième profil ;
--   un compte éteint ou un Testkonto ne les reçoit pas (team_dispo_konto). Une cloche par rappel et par personne.
-- CE QUI NE CHANGE PAS : le rappel à la personne elle-même, les documents, l'escalade, les étapes, les délais, le journal, les droits.
-- Rien n'est rattrapé : seul un rappel qui arrive à échéance après la pose sonne.
-- GARDE : après 20261224015200 ; le corps vivant doit être celui attendu (md5, sans \\r), sinon tout s'arrête. Fonction absente : un mot, rien d'autre. Aucune table, aucune clé, aucune ligne. Rejouable.
-- RETOUR : pour défaire 20261224015100 ou 015200, défaire d'abord celle-ci.
-- PAIE : aucun lien. INVERSE : supabase/rollback/{N}_inverse.sql · BANC : src/__tests__/unbeantwortet-1226/unbeantwortet-drei-pglite.test.js
-- =============================================================================
"""
open(Z+f'supabase/migrations/{N}.sql','w').write(K+block(False))
open(Z+f'supabase/rollback/{N}_inverse.sql','w').write(f"-- Inverse de {N}.sql : le corps d'avant, à l'octet. Les cloches déjà envoyées restent. Rejouable.\n"+block(True))
print(h(a),h(b))
# inventaire
B=Z+'scripts/rechte/rollen-inventar-bestand.json';raw=open(B).read();j=json.loads(raw)
have={e['sig'] for e in j['stellen']};n=0
for s in json.load(open(S+'ri.json'))['neu']:
    if s['sig'] in have: continue
    n+=1;j['stellen'].append({'sig':s['sig'],'art':s['art'],'ort':f"{s['datei']}:{s['zeile']}",'rollen':s['rollen'],'einordnung':'kein_recht','recht':'—','notiz':'26.12.2026 (Zug 67) · wählt nur Satz, Frage oder Knopf von Wily nach dem Profil ; ob etwas gelesen oder getan wird, urteilen darfFrage, die Rechte und der Server'})
v=len(j['stellen']);j['stellen']=[e for e in j['stellen'] if not e['sig'].startswith("sql:funktion:erinnerungen_verarbeiten#'einsatzplaner'")]
import collections
c=collections.Counter(e['einordnung'] for e in j['stellen']);j['zaehler']={k:c[k] for k in j['zaehler']}
if n: j['nachtraege'].append({'am':'2026-12-26','basis':'c4/zug67-halb-1148','stellen':n,'grund':'MA-TELEFON : les endroits neufs du train 67, tous le choix d\'une phrase ou d\'une question de Wily ; « einsatzplaner » sort de erinnerungen_verarbeiten (20261226011100)'})
open(B,'w').write(json.dumps(j,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else ''));print(n,v-len(j['stellen']),j['zaehler'])
