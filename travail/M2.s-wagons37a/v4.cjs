const fs=require("fs");const S=process.argv[2];let t=fs.readFileSync(S+"/v3.sql","utf8");
const must=(a,b)=>{ if(!t.includes(a)) throw new Error("absent: "+a.slice(0,60)); t=t.replace(a,b); };
must(`-- NUMÉRO PROVISOIRE (demandé à A.mig, bus …z3g4). NON POSÉE : M2 fait
-- staging et sonde. Remplace l'étage 1 (m2/fuehrerschein-maske-1112, jamais
-- posé). Fiche : docs/schalter/fuhrpark-fuehrerschein-tl-el.md`,
`-- v4 (M2.s-wagons37a, 13.11.2026, décision M2 03:50Z) de 20261112431500 v3
-- (f166500f, jamais posée, gardée telle quelle sur m2/fuehrerschein-tl-el-1112).
-- SEULE DIFFÉRENCE : aucun droit n'est plus refusé PAR NOM DE RÔLE dans le code
-- (Rechte-Regel ③, banc rechte/rollen-inventar-wache). La v3 calculait
-- fuhrpark.voll_lesen / fuhrpark.kosten_lesen par une fonction « sauf teamleiter
-- et einsatzleiter », rappelée à chaque AN. La v4 AMORCE une fois les 13 lignes
-- de la fiche (donnée, éditable ensuite dans l'éditeur de droits) et
-- fuhrpark_fs_anwenden() ne touche plus aux droits.
-- NUMÉRO PROVISOIRE (demandé à A.mig, bus …5tzg). NON POSÉE : M2 fait
-- staging et sonde. Fiche : docs/schalter/fuhrpark-fuehrerschein-tl-el.md`);
must(`--  ① deux droits NEUFS (role_permissions, ajout seul) :
--     fuhrpark.voll_lesen   = qui lit aujourd'hui la ligne entière (fuhrpark.daten_lesen
--                             ou schreiben.abschluss), SAUF teamleiter et einsatzleiter ;
--     fuhrpark.kosten_lesen = qui garde aujourd'hui les coûts dans la part dispo (une vue
--                             de coûts r35), SAUF teamleiter et einsatzleiter.
--     Ils ne servent qu'avec l'interrupteur AN. Aucun droit n'est retiré.`,
`--  ① deux droits NEUFS (role_permissions, ajout seul), AMORCÉS UNE FOIS par les
--     13 lignes de la fiche (mesurées sur les droits de production : qui lit
--     aujourd'hui la ligne entière → fuhrpark.voll_lesen ; qui a une vue de coûts
--     → fuhrpark.kosten_lesen ; ni teamleiter ni einsatzleiter). Ensuite, c'est
--     l'éditeur de droits qui décide : aucune règle par nom de rôle dans le code.
--     Ils ne servent qu'avec l'interrupteur AN. Aucun droit n'est retiré.`);
const a=t.indexOf("-- ① ----"); const b=t.indexOf("select public.fuhrpark_fs_rechte_ergaenzen();\n");
if(a<0||b<0) throw new Error("bloc ①");
t=t.slice(0,a)+`-- ① ---------------------------------------------------------------------------
-- Amorçage UNIQUE (donnée, pas de fonction) : les 13 lignes de la fiche.
insert into public.role_permissions (rolle, permission) values
  ('administrator',        'fuhrpark.voll_lesen'),
  ('fahrgemeinschaft',     'fuhrpark.voll_lesen'),
  ('fuhrpark',             'fuhrpark.voll_lesen'),
  ('geschaeftsfuehrung',   'fuhrpark.voll_lesen'),
  ('kraftstoff',           'fuhrpark.voll_lesen'),
  ('lohn',                 'fuhrpark.voll_lesen'),
  ('qualitaetsmanagement', 'fuhrpark.voll_lesen'),
  ('verwaltung',           'fuhrpark.voll_lesen'),
  ('administrator',        'fuhrpark.kosten_lesen'),
  ('geschaeftsfuehrung',   'fuhrpark.kosten_lesen'),
  ('projektmanager',       'fuhrpark.kosten_lesen'),
  ('qualitaetsmanagement', 'fuhrpark.kosten_lesen'),
  ('statistiker',          'fuhrpark.kosten_lesen')
on conflict do nothing;
-- fin de l'amorçage ①
`+t.slice(b+"select public.fuhrpark_fs_rechte_ergaenzen();\n".length);
must(`    perform public.fuhrpark_fs_rechte_ergaenzen();   -- les droits suivent l'éditeur de droits du jour\n`, ``);
if(/rechte_ergaenzen|'teamleiter'|'einsatzleiter'/.test(t)) { console.log(t.split("\n").filter(l=>/rechte_ergaenzen|'teamleiter'|'einsatzleiter'/.test(l)).join("\n")); throw new Error("reste"); }
fs.writeFileSync(process.argv[3],t);
