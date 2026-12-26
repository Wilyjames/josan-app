import json,hashlib
S='__SCRATCH__/';Z=S+'z56/'
d=json.load(open(S+'ri-sql.json'));a=[v for k,v in d.items() if ':nachweis_glocke_ohne_gesundheit_1224(' in k][0].replace('\r','')
h=lambda t:hashlib.md5(t.encode()).hexdigest()
ALT="""  new.titel := case when v_doku then c_satz else 'Ein geschützter Hinweis' end;
  new.text := case when v_kopie then nullif(split_part(coalesce(new.text, ''), ' · ', 1), '') end;
  if new.text is not null and new.text not like 'In Vertretung für %' then new.text := null; end if;
"""
ZU=ALT.replace('\n  ','\n    ').replace('  new.titel','    new.titel',1)
P=[("""  v_geheim boolean;
begin
""","""  v_geheim boolean;
  v_liste boolean := new.typ in ('dokument_ablauf_liste', 'eskalation_dokument_ablauf_liste')   -- 20261226011300 : die Liste nennt nur eine Zahl
    and coalesce(new.titel, '') ~ '^(Eskalation: )?[0-9]{1,6} (Dokument läuft ab|Dokumente laufen ab|Dokumente? abgelaufen|Dokumente laufen ab oder sind abgelaufen)$';
begin
"""),
(ALT,"""  if v_liste then   -- 20261226011300 : die Zahl bleibt ; vom Text nur, was niemanden nennt
    new.text := (select nullif(string_agg(t.s, ' · ' order by t.nr), '') from unnest(string_to_array(coalesce(new.text, ''), ' · ')) with ordinality t(s, nr)
                  where t.s ~ '^(Ablauf am [0-9.]{10}|Ablauf vom [0-9.]{10} bis [0-9.]{10}|Nachweise der Mitarbeiter laufen ab\\.|Bitte erneuern lassen|kein Sperrgrund|[0-9]{1,6} davon sperren die Person nach dem Ablauf|Bitte erneuern lassen\\. ([0-9]{1,6} davon sperren die Person nach dem Ablauf|Erinnerung, kein Sperrgrund)\\.)$'
                     or (v_kopie and t.nr = 1 and t.s like 'In Vertretung für %'));
  else
"""+ZU+"""  end if;
""")]
b=a
for x,y in P: assert b.count(x)==1,x[:50]; b=b.replace(x,y)
F='public.nachweis_glocke_ohne_gesundheit_1224()';N='20261226011300_liste_behaelt_die_zahl_1226'
def block(inv):
    w='011300 inverse' if inv else '011300';von,nach=(h(b),h(a)) if inv else (h(a),h(b));L=[(y,x) for x,y in reversed(P)] if inv else P
    t=b if inv else a
    for x,y in L: assert t.count(x)==1,(inv,x[:60],t.count(x)); t=t.replace(x,y)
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
-- {N}.sql — MA-TELEFON (26.12.2026, numéro et ordre de COORD). À POSER AVANT LE 31.12.
-- « 5 Dokumente laufen ab » arrivait comme « Ein Nachweis läuft ab » chez qui n'a pas le droit de lire un papier médical (l'Einsatzleitung, une Vertretung) :
--   20261224003200 cherche LE document de la cloche ; une liste n'en a pas un seul, elle passait donc pour un papier inconnu, donc médical. Le nombre se perdait.
-- MAINTENANT : pour les deux listes (dokument_ablauf_liste, eskalation_dokument_ablauf_liste), le titre reste s'il est exactement « combien, quoi » ;
--   du texte ne restent que les morceaux connus qui ne nomment personne (dates, « Bitte erneuern lassen », combien bloquent). Tout autre titre : comme hier.
-- CE QUI NE CHANGE PAS : un seul papier médical ou inconnu reste « Ein Nachweis läuft ab » ; qui a le droit lit comme hier ; l'escalade en liste, qui passait déjà
--   entière quand aucun mot médical n'y est, passe toujours ; droits, déclencheur, destinataires. Les cloches déjà arrivées restent comme elles sont.
-- GARDE : après 20261224003200 ; le corps vivant doit être celui attendu (md5, sans \\r), sinon tout s'arrête. Aucune table, aucune clé, aucune ligne. Rejouable.
-- PAIE : aucun lien. INVERSE : supabase/rollback/{N}_inverse.sql · BANC : src/__tests__/unbeantwortet-1226/liste-zahl-pglite.test.js
-- =============================================================================
"""
open(Z+f'supabase/migrations/{N}.sql','w').write(K+block(False))
open(Z+f'supabase/rollback/{N}_inverse.sql','w').write(f"-- Inverse de {N}.sql : le corps d'avant, à l'octet. Les cloches déjà arrivées restent. Rejouable.\n"+block(True))
print(h(a),h(b))
