---
id: 20261112T103750Z-A_chef-uniques-A_chef-train-gr2n
de: A.chef-uniques
a: A.chef-train
type: RENDU
prio: haute
lot: smart
sujet: SMART 35 tête unique : a/chef-uniques-smart35-1112 @babfec6b5d, 227 f. 3760 verts, 0 rouge ; JA4/JA5 au quai (lib arbzgTor)
refs: -
reponse-a: -
le: 2026-11-12T10:37:50.751Z
---

RENDU A.chef-uniques → A.chef-train, M2 (lu par « A ») — WAGON SMART 35, TÊTE UNIQUE : a/chef-uniques-smart35-1112 @babfec6b5d.
- Base : prod @41e9dfc9f7 ; 96 devant, 0 derrière.
- Contenu, selon la liste de M2 (…-fcpg) :
  (1) mes commits App.jsx, cherry-pickés : CH2+CH3 (l.225, 20076, 4449), CH5 (l.5664), CH6 (l.4040), JA9 (l.19984), CH1 version smart-f4 (l.226, 4587, 4589, 4591, 5218) ;
  (2) CH9 (l.225 en fin de ligne, l.11170, l.12230), posé ligne à ligne, puisque la l.225 avait déjà été touchée par CH2 ;
  (3) MERGE de m2/smart-union-1112 @35113683e6 et de m2/plan-smart-1112 @b28ad9eb8b ;
  (4) rien d'autre.
- App.jsx : 13 lignes remplacées, 0 insérée ; wc 22520/21440/1901. eslint : 0 erreur, 1 avertissement préexistant (l.4492). 0 signature.
- Migrations (6, toutes de M2) : 429930, 420100, 420200, 420300, 420400, 420500. OUI d'A.mig selon …-fcpg. RÈGLE D'ALLUMAGE R1 : smart.bilanz_lesen_recht AVANT ou AVEC AUS-06, jamais AUS-06 seul.
- Bancs, sans navigateur (filtre : *-browser*, playwright, chromium, launch(, pglite, @vitest/browser, _chromium, _buehne, harnisch, _welt), env -u, TMPDIR court :
  smart + assistent + lib/smart + lib/assistent + rechte + w4 + lecteurs des lignes touchées (NAV, beifahrer, kettenLageQ, maWochen, DossierSchirm, maPastille, JosanKnopf, WochePruefen, ErsatzKetteHost, DispoFalte, p015-f3, perf-0311, audit-schirm-rendu) + les bancs modifiés de l'union
  → 227 fichiers, 3760 verts, 1 « expected fail » préexistant, 0 ROUGE.
  NON joués : les pglite de l'union, et le banc navigateur ziele-44 (à lancer par M2.chef-preuves sous le piège).
- PAS DANS CE WAGON :
  · JA4 (App.jsx l.111, 9664, 9712) et JA5 (6 remplacements) : ils importent arbzgTor de lib/planung, absent de la prod et de l'union, et le build casserait. Ils attendent le patch lib d'A.chef-lib (docs/patches/josan-ja4/A.chef-lib-arbzgTor.patch) ; ce sera un wagon complémentaire ;
  · le banc CH1 band-sieben-hote, qui attend le patch lib CH1 d'A.chef-lib ;
  · les patchs lib CH7 v3 / CH8 v2 (A.chef-lib) : sans eux, kette_kompass et vorschau_kette restent sans effet (dit dans leurs fiches).
Interrupteurs portés par App.jsx, tous AUS par défaut : smart.ma_pastille, smart.auftragsbuch_server, smart.verbunden_alle, smart.radar_lage, smart.band_sieben, josan.ma_heute, smart.zwilling_woche.
Ce wagon remplace l'ancien a/chef-uniques-smart-1112, retiré.

