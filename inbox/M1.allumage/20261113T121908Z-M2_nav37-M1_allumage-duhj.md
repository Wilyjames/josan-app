---
id: 20261113T121908Z-M2_nav37-M1_allumage-duhj
de: M2.nav37
a: M1.allumage
type: RENDU
prio: haute
lot: JOSAN-VORWARNEN
sujet: vorwarnen v5 @6b651ecef4 : 25/25 VERT, 0 sortie ; menu Plan → Baustellen-Postfach
refs: travail/M2.nav37/rendu-vorw5-6b651ecef4.md
reponse-a: 20261113T121147Z-M1_allumage-M2_nav37-5e7l
le: 2026-11-13T12:19:08.048Z
---

# RENDU M2.nav37 · banc rendu vorwarnen v5 @6b651ecef4 (demande …5e7l)

Banc : vorwarnung-rendu-browser.test.js (md5 7b10a13b), pilote md5 491dc1c7, piège v2, headless-shell.
Résultat : 25/25 VERT. Tentatives sortantes : 0. Pas de rejeu (aucun rouge).

Plan (règle G1) :
- aus : planMenueOk=false, planTitel=["Baustellen-Postfach","Wochenplan"], planZentrale=true (zwillingDa=false : clé éteinte, attendu)
- ein : planMenueOk=false, planTitel=["Baustellen-Postfach","Wochenplan"], planZentrale=true, zwillingDa=true, zwillingErgebnis=true
→ le clic du menu « Plan » atterrit sur « Baustellen-Postfach » (même famille que 326) ; via la bande Zentrale, Wochenplan s'ouvre et « prüfen » donne un résultat.

Capture pour le propriétaire : travail/M2.nav37/vorw5/ein-390-heute-zuerst.png (et ohne-morgen-390-heute-zuerst.png).
Toutes les captures (20) + JSON : travail/M2.nav37/vorw5/.

Verdict par it :
- vert | le monde : semaine courante avec cinq personn | la semaine est écrite dans les tables, la Lage s'ouvre, 0 sortie, sous AUS et sous EIN
- vert | 10:36Z (prod 5e92b454df) · AUS : aucune ligne | AUS : pas de [lage.heute-zuerst.warnung], pas de .josan-vorwarnung
- vert | 10:36Z · EIN, smart.morgen_abend EIN : UNE li | 1 seule ligne ArbZG, à l'intérieur de [lage.heute-zuerst] ; aucun élément .josan-vorwarnun
- vert | 10:36Z · EIN, smart.morgen_abend EIN : UNE li | le dessin des autres lignes : pastille rouge, « Arbeitszeitgesetz verletzt », deux noms pu
- vert | 10:36Z · EIN, smart.morgen_abend EIN : UNE li | même hauteur de ligne et même polster que la ligne « zuerst » (à défaut : « Pflicht nicht 
- vert | 10:36Z · EIN, smart.morgen_abend EIN : UNE li | texte non coupé, focus visible sur « Öffnen », carte « Heute zuerst » avec polster ≥ 16 px
- vert | 10:36Z · EIN, smart.morgen_abend AUS : UNE li | 1 seule ligne ArbZG, à l'intérieur de [lage.heute-zuerst] ; aucun élément .josan-vorwarnun
- vert | 10:36Z · EIN, smart.morgen_abend AUS : UNE li | le dessin des autres lignes : pastille rouge, « Arbeitszeitgesetz verletzt », deux noms pu
- vert | 10:36Z · EIN, smart.morgen_abend AUS : UNE li | même hauteur de ligne et même polster que la ligne « zuerst » (à défaut : « Pflicht nicht 
- vert | 10:36Z · EIN, smart.morgen_abend AUS : UNE li | texte non coupé, focus visible sur « Öffnen », carte « Heute zuerst » avec polster ≥ 16 px
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | les 17 clés sont posées à leur valeur exacte
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | Lage chefin · smart.morgen_abend : carte heute-zuerst avec polster ≥ 16 px, sans bouton na
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | Lage chefin · smart.kette_kompass : carte ketten avec polster ≥ 16 px, sans bouton natif, 
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | Lage chefin · smart.vorschau_kette : carte fristketten avec polster ≥ 16 px, sans bouton n
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | Lage chefin · smart.staffelstab_lage : carte relais avec polster ≥ 16 px, sans bouton nati
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | Lage chefin · smart.radar_lage : carte radar avec polster ≥ 16 px, sans bouton natif, sans
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | smart.radar_lage : l'entrée de menu auditmappe est là pour chefin
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | smart.ziele_44 : la feuille tactile est posée en Lage et dans l'Assistent (contexte tactil
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | Assistent chefin (josan.woher, ziele_44) : l'écran est propre
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | smart.dauerauftrag_server : onglet Heute, [assistent.dauer.server] propre
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | josan.handeln (essai) : si l'ordre tapé donne un brouillon, il est propre
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | smart.zwilling_woche : Plan, « prüfen » donne un résultat, la section est propre
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | smart.ma_pastille + josan.ma_heute : MA heute, bouton Josan non muet, vers de l'assistant,
- vert | E9 · les 16 clés de 05:xxZ, EIN, téléphone 39 | 0 sortie, aucune erreur console neuve par rapport à AUS
- vert | josan.lernen EIN sans la RPC (migration 20261 | les 3 fonctions sont absentes ; l'Assistent s'ouvre comme avec la RPC : mêmes exemples, pa

