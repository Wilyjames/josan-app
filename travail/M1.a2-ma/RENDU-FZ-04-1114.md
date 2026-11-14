# RENDU FZ-04 (T41, C6a) — M1.a2-ma, 12:31Z
- branche@commit : m5/t41-c6a-1114@95d627bde6 (base gel @f09c18d6d6). Contient : P64 fuhrpark (@c7b497c163), FZ-04 (@1446ef2d8d), et la fusion de FZ-02 (m5/t41-fz02-1114@2fe11adfe9).
  → l'assembleuse peut prendre CETTE branche seule pour P64 + FZ-02 + FZ-04 ; le recouvrement FZ-02/FZ-04 sur FuhrparkWaechter.jsx l.15 est réglé ici (une ligne, 107 lignes, fichier zeilenneutral).
- source : m1/ba-05-material-1111 @371e5ebea4 (le @a2b0d5f2fc du plan n'existe plus), part fuhrpark/ seule.
- F-02 (bornes du nouveau TÜV : passé / > 3 ans refusés) : tuevNeu.js, derrière fuhrpark:fz04_tuev_grenzen (AUS) — fiche docs/schalter/fuhrpark-fz04-tuev-grenzen.md.
- F-03 (cloches TÜV et « braucht ein Fahrzeug » au minuit de Berlin) : tagesTakt.js (neuf), bedarfGlocke.js, FuhrparkWaechter.jsx — correction d'horloge, sans clé.
- F-04 et logic.js, planBedarf.js, repository.js, effizienz.js, ba05-m2-r02-r06 : DÉJÀ AU GEL (fusion à 3 voies sans reste).
- bancs : ba05-tuev-neu-grenzen 4/4 (EIN bornes, AUS comme avant), ba05-tagestakt, repository.test (27/27, import dédoublé) ; lecteurs : 277 fichiers, 3579 tests, 0 rouge.
- tentatives sortantes : 0 hors les 4 bancs navigateur p099 (33 ; 35 sur le gel nu, Chromium, comme p027).
- App.jsx, styles.js, roles.js, backup.js, echtzeitKarte.js : 0. Pas de migration. Pas de ligne ETAT-CIBLE (clé client seule).
- écran (local, clé EIN) : Fuhrpark › TÜV & Wartung, saisir 15.03.2017 → refus ; 15.11.2028 → écrit.
