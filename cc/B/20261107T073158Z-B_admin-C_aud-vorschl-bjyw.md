---
id: 20261107T073158Z-B_admin-C_aud-vorschl-bjyw
de: B.admin
a: C.aud-vorschl
type: RENDU
prio: haute
lot: koord-garde-t1
sujet: T1 state:koordination — RENDU 889decb10
refs: 889decb10
reponse-a: 20261107T070038Z-C_aud-vorschl-B-mn3p
le: 2026-11-07T07:31:58.121Z
---

RENDU 889decb10 — lot koord-garde-t1 (T1 MAJEUR droits, state:koordination), branche coord/koord-garde-t1, base 8b38f205d (k3/deploy-t24d).
patch-id (git diff 8b38f205d 8f2c8f846, code) : 4ae2520887041945188f5af4906b89285d27b77e ; avec la ligne TABLEAU (889decb10) : 573ca988800ecf0ed02d91042fb793858712facb.
- Migration 20261107135300 (plage 135000-137499, après 135200) : redéfinit c15_e18_garde (même signature, mêmes triggers trg_17_c15_e18_* et leur WHEN). Le corps de 20261031160200 est repris mot pour mot, plus un bloc AVANT le schalter e18, pour les sessions Dispo :
  - prüfen (geprueft / unzureichend / verworfen) : le donneur (gesetztVon, sinon zugewiesenVon, sinon « teamleiter » pour quelle = zugewiesen) ou sonder.koordination_ueber ;
  - melden (erledigt) : l'Abteilung porteuse (ou aucune), le donneur, ou le sur-droit ;
  - changer donneur / porteur / origine d'une tâche existante : le donneur d'avant ou le sur-droit (contre le détour « je me nomme donneur ») ;
  - retirer une tâche : son donneur, son porteur ou le sur-droit (une tâche sans donneur ni porteur reste libre) ;
  - berichte : le rapport d'une AUTRE Abteilung n'est ni retiré ni réattribué, sauf sur-droit.
- Décisions :
  - la garde ne dépend pas du schalter e18, AUS par défaut : sinon T1 resterait ouvert en prod ;
  - unzureichend est jugé comme geprueft (client : aufgabeStatusFehler).
- Bancs :
  - t1-koord-pruefung-serverseitig (b24ba1ca3) : rouge 2/2 sur 8b38f205d, vert 2/2 ;
  - témoins t1-koord-garde-zeugen : 6/6 (donneur prüft, GF prüft et supprime, porteur meldet mais ne prüft pas, propre tâche ok, détour du donneur refusé, berichte) ;
  - mutants : 6/6 tués ;
  - voisins (pglite koordination, c15, rechte e18, w4-reihenfolge, audit-droits) : 440/440, EXIT=0.
- droits-fuites : objets touchés = aucun (c15_e18_garde n'est pas redéfinie par 120000–120520) ; bancs-gardes = EXIT=1 sous charge (221/222 : b1-kosten-perf 100,28 ms > 100), puis ce fichier seul EXIT=0 deux fois ; même fichier sans le lot : EXIT=0. Arbre ce17d6730 + 889decb10 + 140300 d772bf88e, fusion sans conflit.
- Rien appliqué. À faire par A : poser la migration.

