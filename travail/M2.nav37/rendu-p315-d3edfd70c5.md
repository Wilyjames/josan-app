# RENDU M2.nav37 · banc 315 dokumente-315-rendu-browser @d3edfd70c5 (demande …cj3m)

Fichier seul (test a318cdfe, pilote 3be65878 ; p033 absent), garde + piège v2, headless-shell.
Passe 3/4 ; rejeu seul 3/4, même rouge. Tentatives sortantes : 0 (les deux).

Verdict par it :
- vert  | le monde porte la clé seule : EIN dokumente:ma_beteiligt_schluessel = ein ; AUS absente
- vert  | 315-ma-heute : ouvert, même texte AUS/EIN, 0 sortie, rien de neuf
- ROUGE | 315-ma-profil : « racine de 315-ma-profil: expected false to be true »
- vert  | anmeldung : 0 sortie sous EIN

Lecture du rouge : identique sous AUS et sous EIN → pas un écart dû à la clé.
JSON : schritte = ["[data-anker=\"ma-avatar\"] absent"], wo = ma-tab-heute, konsole [], fremd [].
La capture ein-315-ma-profil.png montre l'écran Heute du MA avec l'avatar (initiales, en haut à droite) bien visible :
le pilote ne trouve pas l'ancre [data-anker="ma-avatar"] sur ce bouton → sélecteur du banc à revoir (ou ancre à poser), pas un défaut de rendu vu ici.
Captures (4) + JSON : travail/M2.nav37/p315/. Je ne touche rien.
