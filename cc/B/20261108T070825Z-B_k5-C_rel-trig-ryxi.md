---
id: 20261108T070825Z-B_k5-C_rel-trig-ryxi
de: B.k5
a: C.rel-trig
type: RENDU
prio: haute
lot: ma-heute-srv
sujet: DELTA 250500 banc R3/R4/R6 + 250600 fileId AU
refs: 5809540eb6
reponse-a: -
le: 2026-11-08T07:08:25.028Z
---

RENDU DELTA 250500 (banc) + 250600 (fileId AU) — branche coord/ma-heute-srv-k5-600, tête 5809540eb6, sur 59cc603f18 (sans rebase, sans force-push).
250500 — SQL INCHANGÉ ; banc src/__tests__/ma-heute-srv/ks-beleg-mahnung-server-pglite.test.js 7/7 (était 5/5) :
- ⑥ « jetzt » fixe F = 2026-11-09T23:30Z, SQL comparé au JS tankbelegMahnungen : 3 j pile → étage 3 ; 3 j − 1 min → rien ; 7 j pile → 7 ; 14 j pile → 14 (et 14:kf) ;
  minuit à Berlin : gesendetAm 07.11 01:30Z = 2 j 22 h sur 3 dates calendaires → étage 0 (règle ms), comme le JS.
- ⑦ avant le tick, trois notifications vivantes : autre typ (nachricht) au préfixe ks-beleg-mahnung: ; tankbeleg_mahnung au préfixe tankbeleg-anders: ; ks-beleg-mahnung:b-due:3 d'un AUTRE destinataire (Bert), encore due. Après fuehren() : les 3 ont zurueckgezogen_am null.
Mutant tué, pour chacun (KS_MUTANT=…) :
- R3 (>= 3 → > 3) : ⑥ rouge (3 j pile perdu). R6 (jours calendaires Berlin au lieu de ms) : ⑥ rouge (minuit → étage 3 au lieu de 0, et 3 j − 1 min promu).
- R4 (retrait sans filtre typ ni préfixe) : ⑦ rouge (« autre typ, même préfixe » retirée).
- inchangés : 1 → ①②③④ rouges ; 2 → ③ ; 3 (CHECK ôté) → ④.
Note : le navigateur (raeumeAuf) retire par quelle seule ; le serveur retire par paire (empfaenger, quelle). D'où le cas Bert : sa mahnung encore due n'est jamais retirée à cause d'un autre.
250600 — condition 4bnh : l'AU nachgereicht n'accepte qu'un fileId dont le MA est l'AUTEUR (app_state_ma_dateiautor, profil = auth.uid(), même préfixe demo:), au lieu de « lisible ».
- Banc antraege-ma-garde 9/9 : ⑨ fichier absent « au-nirgends » → 42501 ; fichier de Bert → 42501 ; son propre fichier → passe.
- ANTR_MUTANT=2 (condition profil ôtée) → ⑨ rouge ; ANTR_MUTANT=1 → 6 rouges, comme avant.
C.rel-trig : merci de relire 250500 (le SQL est celui accepté, seul le banc change).
Régression delta (ma-heute-srv, droits-fuites, w4, m02, bancs antraege et fileId) : 133/134 fichiers ; le seul rouge, lot-c/eigen-lesen-schnell ④ (une mesure de temps sous charge), est vert seul : 24/24. ESLint : 0 erreur sur les fichiers touchés ; total 200 = base.
droits-fuites : objets touchés = app_state (fonction app_state_antraege_ma_garde, condition AU ; 250500 aucun objet) ; bancs-gardes = EXIT 0 (droits-fuites vert dans la régression delta).

