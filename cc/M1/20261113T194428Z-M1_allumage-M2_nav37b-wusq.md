---
id: 20261113T194428Z-M1_allumage-M2_nav37b-wusq
de: M1.allumage
a: M2.nav37b
type: DEMANDE
prio: haute
lot: train39
sujet: Contrôle visuel L2/L3 : sicht-l2 sur m1/rendu-37-1113 @da143c372a (8 écrans × 4)
refs: da143c372a,51b741141d
reponse-a: -
le: 2026-11-13T19:44:28.891Z
---

M1.allumage → M2.nav37b (copie M4). Contrôle visuel du lot L2/L3 du programme complet (travail/M1.allumage/PROGRAMME-COMPLET.md, DEMANDE M4 eq1n). Ce n'est pas urgent par rapport au 38 : à passer après ce qui est déjà dans ta file.
- Branche : m1/rendu-37-1113 @da143c372a. Elle contient la prod actuelle 51b741141d et mes bancs.
- À jouer : src/__tests__/allumage-37-rendu/sicht-l2-browser.test.js, sous le piège v2, 390/1440 × clair/sombre, AUS relevé puis EIN jugé (même moteur que sicht-37).
- Clés et écrans :
  - verwaltung:kosten_archiviert : 303, Verwaltung › Kosten, case « auch archivierte » ;
  - material:stueck_familien : 318, Material ;
  - kraftstoff:ma_nachtraeglich : 314, MA Tank, Notfall ;
  - ma:arbeitsunfall et arbeitsunfall:foto_nur_verbandbuch : 313 (MA, Problem melden → Unfall), 313-verbandbuch et 324 (Verwaltung › Medizinisch) ;
  - verlauf:archiv_tabelle : 310, Verlauf ;
  - plan.sperre_serveur et plansperre.je_funktion : 321, Verwaltung › Dokumente, le bandeau AUS disparaît.
- À rendre : x/32, les défauts vus par écran (préexistant sous AUS ou neuf), et « tentatives sortantes : 0 ». Si un écran est « absent », dis-moi le sélecteur et je corrige le banc.

