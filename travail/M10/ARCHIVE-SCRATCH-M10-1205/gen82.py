import hashlib, sys
R='/home/user/wt/a1b-m20/'
def korpus(s, name):
    i = s.index('create or replace function public.%s(' % name); a = s.index('as $$', i) + 5; return s[a:s.index('$$;', a)]
J = korpus(open(R+'supabase/migrations/20261204100040_netz_reglage_schutz_5.sql',encoding='utf-8').read(), 'netz_reglage_schutz')
W = korpus(open(R+'supabase/migrations/20261202000480_netz_schutz_erweitert.sql',encoding='utf-8').read(), 'netz_schutz_wortliste')
mj, mw = hashlib.md5(J.encode()).hexdigest(), hashlib.md5(W.encode()).hexdigest()
p = R+'supabase/migrations/20261204201910_netz_eskalation_ablauf.sql'
s = open(p, encoding='utf-8').read()
T = '   -- lot A1b'
D = [
"  v_gleich boolean;" + T + " (décision 82) : le juge (20261204100040) et la liste de mots (20261202000480) en vigueur sont ceux que reprennent les lignes ci-dessous",
"  v_ok boolean;" + T + " (décision 82) : vrai = le juge rendrait null pour ce pas (prouvé ci-dessous) → il n'est pas appelé",
"  w_1 text;" + T, "  w_2 text;" + T, "  w_t text;" + T, "  w_f text;" + T, "  w_c text;" + T, "  w_z text;" + T,
]
anchor_decl = "  v_pk text;   -- lot A1b : sa classe d'Ablauf (netz_schutz_klasse_von(Ablauf, null, null)) ; null = pas de pré-test, le juge par étape"
assert s.count(anchor_decl) == 1
s = s.replace(anchor_decl, anchor_decl + "\n" + "\n".join(D))
B = [
"  v_gleich := coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_reglage_schutz(text,integer)')) = '%s'" % mj + T + " (décision 82)",
"              and (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_schutz_wortliste(text)')) = '%s'" % mw + T,
"              and to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null, false);" + T + " : sinon, le juge par étape comme avant",
]
anchor_begin = "begin\n  for r in\n"
assert s.count(anchor_begin) == 1
s = s.replace(anchor_begin, "begin\n" + "\n".join(B) + "\n  for r in\n")
X = r'''    v_ok := false;{T} (décision 82) : UNE lecture de la liste de mots par pas au lieu de 4 — le juge (100040) n'est appelé que si ce test ne PROUVE pas son « null »
    if v_gleich and v_pk = 'frei' and exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then{T}
      begin{T} : les lignes du juge, mêmes fonctions, mêmes textes ; une erreur → le juge, comme avant
        w_1 := public.netz_motor_schutz(r.ablauf_id, r.nr, null);{T} : v1 du juge
        w_2 := public.netz_schutz_klasse_von(r.ablauf_id, r.nr, null);{T} : v2 du juge
        if (w_1 is null or w_1 = 'frei') and w_2 = 'frei' then{T} : le juge ne rend null que si v1 ∈ (null, frei) et v2 = frei (l. 109–121)
          select coalesce(a.id, '') || ' ' || coalesce(a.name, '') || ' ' || coalesce(s ->> 'funktion_id', '') || ' '{T} : v_t du juge
                 || coalesce(f.name, '') || ' ' || coalesce(s ->> 'titel', ''){T}
            into w_t{T}
            from public.tagesbericht_ablaeufe a{T}
            left join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s{T}
                   on (s ->> 'nr') = r.nr::text{T}
            left join public.tagesbericht_funktionen f on f.id = s ->> 'funktion_id'{T}
           where a.id = r.ablauf_id{T}
           limit 1;{T}
          w_f := translate(public.netz_echt_alles_norm(w_t), 'øØłŁıđĐŋŊðÐħĦŧŦĸ', 'oolliddnnddhhttk');{T} : v_f du juge
          w_f := translate(w_f, '„“”‟‘’‚‛', '""""' || repeat(chr(39), 4));{T}
          w_f := lower(replace(replace(replace(replace(replace(replace(replace(replace(replace(w_f,{T}
                   'ß', 'ss'), 'ẞ', 'ss'), 'æ', 'ae'), 'Æ', 'ae'), 'œ', 'oe'), 'Œ', 'oe'), 'þ', 'th'), 'Þ', 'th'), 'ĳ', 'ij'));{T}
          w_c := regexp_replace(w_f, '[^a-z0-9]+', '', 'g');{T} : v_k du juge
          w_z := translate(w_c, '0134579', 'oleastg') || ' ' || translate(w_c, '0134579', 'oieastg');{T} : v_z du juge
          v_ok := not public.netz_echt_alles_lohnwort(w_t){T} : l. 76 (paie)
            and not public.netz_echt_alles_lohnwort(w_f) and not public.netz_echt_alles_lohnwort(w_c) and not public.netz_echt_alles_lohnwort(w_z){T} : l. 79
            and not ((w_c || ' ' || w_z) ~ '(lohn|loehn|gehalt|gehaelt|salari|maas|payroll|lohnabrechnung)'){T} : l. 80
            and not (w_f ~ '(^|[^a-z])(paies?|payes?|wages?|salaires?)([^a-z]|$)'){T} : l. 81
            and public.netz_schutz_wortliste(public.netz_echt_alles_norm(w_t) || '|' || w_f || '|' || w_c || '|' || w_z) is null{T} : l. 76 + l. 84 en UNE lecture (« | » : aucun motif ne le traverse ; un motif d'un des 4 textes reste trouvé)
            and not ((w_c || ' ' || w_z) ~ '(zahlung|paiement|payment|kreditor|finanzamt|platn|honorar|quittung)'){T} : l. 85
            and not ((w_c || ' ' || w_z) ~ '(kunde|rechnung|mahnung|factur|fatura|faktur|invoic|billing|customer|client|debitor)'){T} : l. 86
            and not (r.ablauf_id in ('jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot'){T} : l. 88–91 (extra)
                     or exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'{T}
                                                                             then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end) x{T}
                                 where x in (r.ablauf_id, r.ablauf_id || '#' || r.nr::text))){T}
            and not (w_f ~ ('[^' || chr(1) || '-' || chr(191) || chr(215) || chr(247){T} : l. 100–103 (zweifel)
                            || chr(10496) || '-' || chr(11263) || chr(12288) || '-' || chr(12351) || chr(65040) || '-' || chr(65135){T}
                            || chr(65520) || '-' || chr(65535) || ']'){T}
                     or w_f ~ ('[a-z0-9][^a-z0-9 ._/' || chr(39) || '-]+[a-z]'));{T}
        end if;{T}
      exception when others then v_ok := false;{T}
      end;{T}
    end if;{T}
    if v_ok then{T} : prouvé : le juge rendrait null → la chaîne reste entière, comme après son « null »
      v := v || jsonb_build_object(r.ablauf_id || '#' || r.nr::text, v_k);{T}
      continue;{T}
    end if;{T}
'''.replace('{T}', T)
anchor_judge = "    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then\n      if public.netz_reglage_schutz(r.ablauf_id, r.nr) is not null then\n"
assert s.count(anchor_judge) == 1
s = s.replace(anchor_judge, X + anchor_judge)
open(p, 'w', encoding='utf-8').write(s)
# vérifie : sans les lignes A1b = corps 201900
s19 = open(R+'supabase/migrations/20261204201900_netz_eskalation_deckel.sql',encoding='utf-8').read()
k = korpus(s, 'netz_eskalation_ketten')
assert '\n'.join(z for z in k.split('\n') if '-- lot A1b' not in z) == korpus(s19, 'netz_eskalation_ketten')
print('ok', mj, mw)
