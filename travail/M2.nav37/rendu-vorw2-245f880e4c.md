# RENDU M2.nav37 · banc rendu vorwarnen v2 @245f880e4c (demande …alpf)

Banc : vorwarnung-rendu-browser.test.js (md5 714232c8), pilote md5 696ad384, piège v2, headless-shell.
Passe complète 19/25 ; rejeu seul 19/25, mêmes 6 rouges. Tentatives sortantes : 0 (les deux).
Le monde est posé (plus de erst_lesen). Capture pour le propriétaire PRODUITE :
  travail/M2.nav37/vorw2/ein-390-heute-zuerst.png (et ohne-morgen-390-heute-zuerst.png).
  On y voit « Heute zuerst » : ligne « LN abgelehnt — Eskalation » (1) puis UNE ligne « Arbeitszeitgesetz verletzt » (5), pastille rouge, deux noms +3.

Rouges (6) :
1-2. EIN avec et sans smart.morgen_abend — « même hauteur que la ligne zuerst » : hauteur 68 vs 110 (et 68 vs 107).
     La ligne de référence (LN abgelehnt) fait 3 lignes de texte au 390 px ; la ligne ArbZG en fait 2. Écart de texte, pas forcément de polster.
3-4. idem — « focus visible sur Öffnen » : {"aktiv":true,"sichtbar":false,"outline":"none 3px","schatten":"none"} → focus INVISIBLE sur « Öffnen ».
     (Les deux lignes de la carte, elles, ont un focus visible : outline solid 2px + ombre.)
5. E9 smart.zwilling_woche : zwilling = {"da":false} → la section Zwilling/« prüfen » n'est pas trouvée sur Plan.
6. E9 smart.ma_pastille + josan.ma_heute : MA heute, blocs répétés : « 2× Nur zur Information: keine Unterschrift von dir au… ».
Verts : le reste (AUS, Assistent avec et sans RPC lernen, ketten, radar, relais, fristketten, dauer-server, befehl-entwurf…).
JSON : travail/M2.nav37/vorw2/vorw2-ergebnis.json. Je ne touche rien.
