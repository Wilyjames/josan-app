# PREUVES locales des bancs (M1.allumage, 13.11, base ee18deeb2c)

Lanceur-piège v2 @497c453ffc (scripts/profils-1111/lanceur-sur.sh), env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run. Aucune base touchée (bancs locaux, PGlite).

## L01-SMART-client
```
 Test Files  11 passed (11)
      Tests  156 passed (156)
tentatives sortantes : 0
```
## L02-SMART-serveur
```
 Test Files  8 passed (8)
      Tests  61 passed (61)
tentatives sortantes : 0
```
## L03-Josan
```
 Test Files  11 passed (11)
      Tests  143 passed (143)
tentatives sortantes : 0
```
## L04-LN-affichage
```
 Test Files  8 passed (8)
      Tests  49 passed (49)
tentatives sortantes : 0
```

## v2 (05:15Z)
```
L04-LN-chantier-v2 :  Test Files 3 passed (3)  Tests 22 passed (22) tentatives sortantes : 0 
L05-notify-divers-v2 :  Test Files 16 passed (16)  Tests 99 passed (99) tentatives sortantes : 0 
L06-A-reste :  Test Files 13 passed (13)  Tests 125 passed (125) tentatives sortantes : 32 
L07-B-app_state :  Test Files 6 passed (6)  Tests 79 passed | 1 expected fail (80) tentatives sortantes : 0 
L08-B-eigen-lotL :  Test Files 9 passed (9)  Tests 66 passed | 1 expected fail (67) tentatives sortantes : 0 
L09-B-mois-clos :  Test Files 12 passed (12)  Tests 149 passed (149) tentatives sortantes : 0 
L10-B-formes :  Test Files 13 passed (13)  Tests 109 passed (109) tentatives sortantes : 0 
L11-B-divers :  Test Files 12 passed (12)  Tests 151 passed (151) tentatives sortantes : 0 
```
L06 : les 32 tentatives viennent du banc navigateur stamm-oeffnen-browser (sondes Google de Chromium, toutes refusées) ; à rejouer par nav37. L07 et L08 : 1 « expected fail » chacun = it.fails déclaré (rouge sans le correctif).
material.ma_bewegungen_eng (L08, ajouté 05:08Z) : 1 fichier, 22/22, tentatives sortantes : 0
