# n°301 — 403 sur rpc team_tausch_lesen (MA de test au staging) : mesure F3, 09:59Z, lecture seule (structure et comptes, aucun nom)

Je n'ai PAS lu les logs d'API de la prod : je n'y ai pas accès en lecture, et je ne contourne rien. J'ai mesuré à la place la fonction et les comptes, en SQL lecture seule.

- team_tausch_lesen : identique en prod et en staging (md5 6f3b4226…, security definer, EXECUTE pour authenticated). Le 403 vient du `raise 'Keine Berechtigung' (42501)` final : l'appelant n'est ni team_tausch_ma_konto ni team_tausch_dispo_konto.
- team_tausch_ma_konto(p) = profil role 'mitarbeiter', aktiv, **and not ist_testkonto(email)** and not app_state_profil_akte_belegt(id).
  → Un compte de test est EXCLU exprès. Le 403 du MA de test au staging est VOULU par la fonction : ce n'est pas un défaut de la prod.
- Comptes MA actifs :
  - prod : 81 · comptes de test 0 · refusés car « akte belegt » 2 · Tausch OK **79** ;
  - staging : 24 · comptes de test 21 · Tausch OK 3.
- Conséquence : en prod, **2 MA actifs** recevraient ce 403 en ouvrant Team › Tausch (profil dont l'Akte est déjà occupée, app_state_profil_akte_belegt). C'est un constat, pas un lot : M6/M3 décident si c'est voulu (comptes doubles ?) ou si l'écran doit le dire au lieu d'échouer.
- R9 Team › Tausch au staging : un compte de test ne le verra JAMAIS (exclu par la règle). Il faut un MA réel, ou la règle de test (ist_testkonto) reste telle quelle et l'écran se voit seulement en Dispo.
