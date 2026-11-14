# nav37 — coque MA à 390 px (barre du bas), candidat 41 @184b104b03, clair/sombre (local, piège v2, tentatives sortantes : 0)
Mesuré : 4 écrans MA (Heute, Plan, Team, Tank) × clair/sombre, 390×844. mesures.json.
- Barre : `nav.mx-tabbar[data-anker="ma-tabbar"]`, position fixed, y=784, 390×60, collée en bas (bas = 844).
- **6 onglets, pas 7** : Heute · Plan · Stunden · Team (pastille 1) · Tank · Material. Il n'y a PAS d'onglet « Profil » dans cette barre (le Profil s'ouvre par le menu ≡ puis l'avatar) → « Profil entier » sans objet ici.
- Largeur égale : OUI, chaque onglet 63 px (une seule valeur). Hauteur ≥ 48 px : OUI, 49 px (min).
- Identique sur les 4 écrans et en clair comme en sombre.
- « Aucun saut quand l'App prend la suite » : NON MESURÉ (il faut comparer la coque d'avant-chargement et l'App ; l'interrupteur perf:ma_heute_wartet est AUS dans ma graine, pas de coque d'attente à comparer). À faire avec l'interrupteur EIN si tu veux ce point.
Défauts vus : 0 sur ce qui est mesuré.
