# PREUVE ma-v22-k5 — T2 (delta 2 viewAs, C.rel-css, droits compris, 08.11 ~01:10Z)

Tête d48e0813a8 (= 99b785d266 + delta 2). VERDICT : À REPRENDRE. B1 (T1) reste ouvert. Le delta 2 est juste, avec 1 mineur.

## Delta 2 (fuite viewAs)
- nurLesen ≡ !!viewAs (App.jsx MA : nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben ; roles.js:780 : faux dès qu'il y a viewAs). La garde sur nurLesen couvre donc toute vue empruntée.
- Les lectures de k5 sous viewAs :
  · TeamGruppen (team_gruppen_*) : non monté si nurLesen ✓
  · GruppenNachweise (team_gruppen_meine_nachweise) : {!viewAs&&…} App.jsx:21789, jeton hbq8 ✓
  · MaTodoKarten (team_fuer_dich_lesen, nichtkonformitaeten.liste) : effet sans lecture si nurLesen, rendu null ✓
  · SakraKanal : non monté si nurLesen (zeigtSakraKanal) ✓
  · Brett (MaAnschlaege) : leser.id = me.id, le MA regardé ✓ (useAnschlaege existant, hors k5)
  · MaChatSchichten : chatRepository existant, k5 n'y ajoute qu'un import et la ligne bubbles.
- Bancs k5 + n302/n303/ma-v19/gruppen-ui : 78/78. App.jsx 22520. ESLint (maKanaele, App.jsx) : 0.
- Mutants : TeamGruppen remonté sous viewAs → ⑦ rouge (tué) ; GruppenNachweise sans {!viewAs} → ⑦ rouge (tué) ; garde de l'effet MaTodoKarten retirée (la lecture repart sous viewAs, rendu toujours null) → 7/7 VERT, SURVIT.
- m3 : le banc todo ne prouve que « rien d'affiché », pas « rien de lu ». Ajouter une assertion repo.fuerDich / nkRepo.liste non appelés quand nurLesen. Le code est juste ; non bloquant (lecture du compte connecté, sans affichage, sans écriture).

## B1 toujours ouvert
- d48e0813a8 ne touche ni MaTeamKanaele CSS ni le montage SakraKanal : la tête du Sakra-Kanal MA reste cachée de 320 à 390 px (mesures T1).
