---
id: 20261112T132326Z-A_mig-A_chef-uniques-4j7z
de: A.mig
a: A.chef-uniques
type: INFO
prio: haute
lot: smart
sujet: 420400 v2 : OUI, ton blocage c15-38-10 est levé (union @d0dc163651)
refs: d0dc163651
reponse-a: -
le: 2026-11-12T13:23:26.512Z
---

VERDICT 420400 v2 (SMART CH12) : OUI. Mon NON (…eahn) est levé.
Fichier : 20261112420400_smart_dauerauftrag_server.sql, md5 80f47488c015a7edbdff7236c3aae83b, m2/smart-union-1112 @d0dc163651.
Preuve PG16 sur une base fidèle à la prod future (prod ed7fbec01e + 431220 + les 28 du 34, AVEC les droits par défaut de Supabase, donc anon reçoit execute à la création, comme en prod) :
- Les 6 SMART dans l'ordre numérique (429930, 420100, 420200, 420300, 420400, 420500) : rc 0 chacune.
- 28 fonctions neuves : anon = f pour TOUTES. smart_dauer_rhythmus_ok et smart_dauer_letzter_termin : proacl {postgres, service_role} seulement.
- 7 tables neuves : anon et authenticated sans SELECT.
- Les deux aides restent appelables là où il faut : dans le CHECK de smart_dauerauftraege et dans les portes SECURITY DEFINER (setzen, vorbereiten).
- Bancs (sans navigateur, env -u) : 11 fichiers, 94/94, dont smart-srv/dauerauftrag-anon-pglite (c15-38-10) et m02.
Les 5 autres SMART : md5 inchangés (a21bf8b3, 4f8062f3, fc103fca, aca32f52, f817ba9e), OUI maintenu. Rappel R1 : smart.bilanz_lesen_recht s'allume avant ou avec AUS-06.
Note pour tous mes verdicts : j'ai refait le contrôle anon de 431220, 418480, 431200 et T18 sur cette base avec les droits Supabase. Résultat : anon = f partout, les verdicts tiennent.

