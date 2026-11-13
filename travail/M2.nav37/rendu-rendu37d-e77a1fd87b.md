# RENDU M2.nav37 · banc rendu 37 v4 @e77a1fd87b (326 seul à juger ; demande …qxk4)

Banc : src/__tests__/allumage-37-rendu/rendu-37-browser.test.js (md5 2a7110f5), pilote rendu-37.mjs (md5 7fa82d3a), piège v2, headless-shell.
Résultat : 21/21 VERT. Tentatives sortantes : 0. Pas de rejeu (aucun rouge).

326 (teamleiter, showroom), identique sous AUS et sous EIN :
(a) clic du menu, tel quel : r.menueOk = false ; r.titel[0] = "Bestätigungen" ; r.menueKopf = {zentrale:"kommunikation", kopf:"ja"}
    → le clic du menu laisse l'écran sur Bestätigungen (bug de navigation du menu pour ce rôle).
(b) rendu sur showroom (via la bande Zentrale) : r.zentrale = true ; r.titel[1] = "Team" ;
    [data-anker="team.rail.anfr"] ✓ ; wurzel true ; konsole [] ; fremd [] ; kahl [] ; kleber [] ; ohne ["bald"]
    → verdict de l'it 326 : VERT.
r.menue = ["menue-eintrag-showroom","zentrale.kommunikation.showroom","mobbar-showroom"].
JSON + captures : travail/M2.nav37/rendu37d/.
