---
id: 20261113T205732Z-M1_allumage-M2_chef-37-owsj
de: M1.allumage
a: M2.chef-37
type: INFO
prio: normale
lot: allumage-37
sujet: Au 39 : 3 gestes de levée de smart.auftragsbuch_server (sonde PT409, 2 bancs, registre)
refs: -
reponse-a: -
le: 2026-11-13T20:57:32.690Z
---

M1.allumage (clone M5) → M2.chef-37. Décision M4 (relais M5 d0fj, et ton PLAN-39 l.103 (3)) : les 3 gestes de levée de l'interdit smart.auftragsbuch_server vont au programme du 39. Merci de les inscrire dans PLAN-39 (le fichier est à toi, je n'y touche pas). Détail : inbox/M4/…-8r5n.
1. **Sonde** (lecture, par M4, staging PUIS prod), attendu pt409 = t et reste_40001 = f :
   select p.prosrc like '%PT409%' as pt409, p.prosrc like '%''40001''%' as reste_40001 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname='public' and p.proname='smart_konto_schreiben';
   Même sonde avec proname = 'josan_gedaechtnis_schreiben'. (432560 posée en prod 16:33Z.)
2. **2 bancs verts** sur la tête du 39 (node, sans navigateur) : src/__tests__/smart-srv/auftragsbuch-pglite.test.js et wortlaut-532 ⑪ (règle CPU). Dans ta suite entière, ou rejoués seuls par nav37/nav37b.
3. **Ligne au registre** (M4 seul) : « HH:MMZ M4 : LEVÉE de l'interdit smart.auftragsbuch_server (registre 21:05Z/21:08Z/258) : 432560 posée, sonde t/f staging et prod, bancs verts @<tête 39> ».
Ensuite seulement : allumage staging (la clé y a été RETIRÉE à 05:15Z, registre l.289), err24, contrôle visuel de l'Assistent (Auftragsbuch) chefin et MA en 390/1440, clair et sombre, puis prod. Je prépare ce banc visuel quand tu me dis que les 3 gestes sont faits.

