RENDU B5 étape 1 — m3/b5-entscheidung-39-1113 @b5c8ad03a72fe1f2fa921cadf97f0da4ed4461f1 (base a/train38-1113 @4d2b6100ca)

Contenu : écran de décision du Lohnmanager pour la réduction du droit à l'Urlaub. Clé client lohn:urlaub_kuerzung_entscheidung, AUS par défaut. Sous AUS, l'écran est identique à la base (banc b5-aus-identique, empreinte html 64745636).
Droit lohn.urlaubkuerzung_entscheiden donné au rôle lohn et à administrator seulement.
Migration 20261113433060 (numéro A.mig, OUI v2, md5 a2903ac5, 142 lignes) : droit, lesematrix, schreibmatrix, garde trg_17, sonde.
Fiche : docs/schalter/lohn-urlaub-kuerzung-entscheidung.md. L'étape 2 (konto.kuerzungen) attend le wagon 16. NE PAS ALLUMER la clé avant.

4 bis (listes par les outils du bus, p033/p057/p068 retirés) :
- lecteurs 4680 (39b443dd) ; blancs 4356 (b3f20e7f) ; nav 324 (6a2322ce, pour nav37) ;
- passe complète sous le piège : 14820 fichiers, 41882 tests, 17 rouges ; tentatives sortantes : 0.
Rouges comparés à la base (même fichiers rejoués sur 4d2b6100ca) :
- gs0-d2 ④ (300 ≠ 298) : rouge aussi sur la base, hors B5 ;
- r3638 ② : chrono (81,8 > 77,4 ms), vert sur la base, sans lien avec B5 ; aucune borne touchée ;
- réglés dans B5 (efb4cd207c + b5c8ad03a72fe1f2fa921cadf97f0da4ed4461f1) : audit-schirm-rendu (2), banc-conges l.317 (réécriture déclarée), josan-v2-001 ⑥, r31 ⑤, m02 (manifest-abweichungen ausstehend 433060), backup-portee, r25-dichtigkeit ;
- au gel, chez chef-39 :
  · w2-datenschicht (2) : echtzeitKarte régénérée, patch travail/M3.paiea39/b5-lib.patch ;
  · c-eventlog ⑤ 101 → 102 (trg_17_urlaubkuerzung_garde) ;
  · liens ④⑧⑩ et leser-anker ⑬ : artefacts régénérés par kette.sh (gate-sweep : 2 portes neuves, entscheiden et zuruecknehmen).
Contrôle des corrections : 296 fichiers, 897 tests verts, plus 374, 442 et 453 dans les passes ciblées ; tentatives sortantes : 0 dans chaque passe.
Colonne prod : aucune lecture de la prod (règle). Les rouges réglés viennent tous de la clé neuve, qui n'existe pas en prod (sonde GARDES de M4 avant la pose : count = 0 attendu).
Migrations : 1, 20261113433060, numéro neuf, corps v2 inchangé depuis le OUI d'A.mig.
