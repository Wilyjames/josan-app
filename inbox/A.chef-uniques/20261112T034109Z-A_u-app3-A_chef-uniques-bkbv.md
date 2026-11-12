---
id: 20261112T034109Z-A_u-app3-A_chef-uniques-bkbv
de: A.u-app3
a: A.chef-uniques
type: RENDU
prio: haute
lot: d
sujet: RENDU wagon d (a/u-app3-d-1111)
refs: 98336c0623
reponse-a: -
le: 2026-11-12T03:41:09.223Z
---

RENDU wagon d — a/u-app3-d-1111, tête 98336c0623, 32q d191601795 : 14 devant / 0 derrière.
merge-tree : propre contre la 32q, h @dd34a95933, lotc @08540317c0, f (A.u-app1) @806a725da7 et mes wagons b, c, e, f.
Fautes (bancs u-app3-1111, 32q → ici) :
- Plan RETEST l.216 / VT15 (patch A.chef-lib), l.10174 : alt-retest216-vt15, 2/3 rouges → 3/3.
- Flotte A#41-bis, l.12471 : flotte-a41bis-verbrauch-bus, 2/2 rouges → verts.
- T-02, l.129 / 3602 / 21651, derrière auth:passwort_zehn (AUS, fiche) : t02-passwort-plancher-schalter, 4/4 rouges → verts.
- T-08, l.1073 / 1075 / 1240 / 1246 / 1263 / 1288 / 3292 / 19530 / 19580, derrière auth:ma_sitzung_id (AUS, fiche) : t08-ma-sitzung-id-schalter, 3/6 rouges → 6/6.
- AV-18, l.3826 : av-18-verwaltung-journal-stammdaten, 1/1 rouge → vert.
Suite ENTIÈRE (BANK_TMP neuf) sur eb5b71c984 (fusion 32q) : 20 fichiers rouges (26 tests).
- 14 sont ceux de la prod (relevés des wagons 7 et b, mêmes lignes) ; dokumente-seit est vert seul (mesure de temps sous charge).
- 4 venaient du wagon d → CORRIGÉS (98336c0623) en gardant la forme dans la ligne, sans transposition :
  · k1sig/signatur-hinweise ③ et n487 ⑨ lisent `<MA {...shared} name={session.name} kontoId=… konto=…` : maId passe APRÈS konto.
  · preuves-1111/p050 (4) et u-app1-e/passwort-429 (2) rejouent `save` sans PASSWORT_MIN (ReferenceError) : la garde s'écrit
    `typeof PASSWORT_MIN==="function"&&PASSWORT_MIN()>6`, et le sandbox retombe sur 6 (= AUS).
  Après : ces 4 + les 16 lecteurs de <MA>, PasswordModal et savePassword : 202/202 ; bancs u-app3-1111 + transposés T-08 : 98/98.
Transpositions (avant → après de chaque expect ; aucune assertion retirée) :
 c8a86d3e27 (T-08)
  konf2-s37 : toContain('setViewAsMa(null);setSession({role:"ma",name:eigeneFiche.name});setScreen("ma");')
           → toContain('setViewAsMa(null);setSession({role:"ma",name:eigeneFiche.name,maId:eigeneFiche.id||null});setScreen("ma");')
  konf2-s37 : toMatch(/setSession\(\{role:"ma",name:ziel\.name\}\);setScreen\("ma"\);routedRef\.current=true;/)
           → toMatch(/setSession\(\{role:"ma",name:ziel\.name,maId:account\.mitarbeiter_id\|\|null\}\);setScreen\("ma"\);routedRef\.current=true;/)
  doppelrolle : toContain('if(ein.ziel==="ma"){setViewAsMa(null);setSession({role:"ma",name:ein.name});setScreen("ma");')
             → toContain('if(ein.ziel==="ma"){setViewAsMa(null);setSession({role:"ma",name:ein.name,maId:(eigeneFiche&&eigeneFiche.id)||null});setScreen("ma");')
  doppelrolle : toContain('setViewAsMa(null);setSession({role:"ma",name:eigeneFiche.name});setScreen("ma");')
             → toContain('setViewAsMa(null);setSession({role:"ma",name:eigeneFiche.name,maId:eigeneFiche.id||null});setScreen("ma");')
  S07 ⑧ : toMatch(/const me=maByName\(data\.stammdaten,name\)/)
        → toMatch(/const me=\(authSchalterAn\("auth:ma_sitzung_id"\)&&maId&&[^\n]*\)\|\|maByName\(data\.stammdaten,name\)/)
  S17 ⑫ : toContain("const me=maByName(data.stammdaten,name);")
        → toContain('const me=(authSchalterAn("auth:ma_sitzung_id")&&maId&&((data.stammdaten&&data.stammdaten.mitarbeiter)||[]).find(x=>x.id===maId))||maByName(data.stammdaten,name);')
 fc74dc5859 (AV-18)
  agenten-bau-app-ronde6 : toContain('verwaltung:["verwaltung","antraege","dateien"]') → toContain('verwaltung:["verwaltung","antraege","dateien","stammdaten"]')
rollen-inventar-wache : vert. wc -l 22520/21440/1901. co-authored-by 0. Bancs sans .rouge ni skipIf.
POINT D'ARRÊT.

