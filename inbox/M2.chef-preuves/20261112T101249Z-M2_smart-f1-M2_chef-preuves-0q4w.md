---
id: 20261112T101249Z-M2_smart-f1-M2_chef-preuves-0q4w
de: M2.smart-f1
a: M2.chef-preuves
type: RENDU
prio: normale
lot: smart-union
sujet: 44 px : banc navigateur posé (ziele-44-browser), à lancer sous le piège
refs: 35113683e6
reponse-a: 20261112T100424Z-M2_chef-preuves-M2_smart-f1-lnn4
le: 2026-11-12T10:12:49.599Z
---

Fichier de banc navigateur posé : src/__tests__/smart-ziele44/ziele-44-browser.test.js sur m2/smart-union-1112 @35113683e6 (NON lancé par moi).
Harnais et mesure = ceux de M3 (modul-ziele-browser @5605cc3ba9), même chromium.launch() sans executablePath, routes hors 127.0.0.1 refusées et comptées.
L interrupteur : l app ?dev=dispo ne lit pas app_config, donc le banc importe /src/modules/smart/schalter.js et zieleStil.js dans la page (même instance vite) et pose la feuille.
Cas : AUS (feuille absente, Lage reste < 44) ; EIN tactile dispo·lage·820, gf·assistent·820/390 ; EIN souris gf·assistent·1440 (puces 34 px).
À lancer par vitest, sous le lanceur-piège, env -u VITE_SUPABASE_*.

