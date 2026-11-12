---
name: pool-chrome
description: "Pool de Chrome de la campagne (chrome-pool.mjs) : un Chrome par profil gardé ouvert, PLAFONNÉ à 3 depuis le 12.09 (« mets 3 chrome », Wortlaut 198 ; avant : 8 depuis le 11.09 15 h (ordre de le propriétaire « prends en compte la RAM », qui remplace « ne tiens pas compte de la mémoire ») ; à démarrer DÉTACHÉ (Start-Process), sinon il meurt avec la session"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-11T13:09:51.266Z
---

11.09.2026, LAUF 2 du Vollunternehmenstest. Matin : « ajoute des fenêtres Chrome, maintiens le même Chrome pour chaque geste, les fenêtres ne doivent plus se fermer, toutes les mesures se passent directement sur la fenêtre ; ne tiens pas compte de la mémoire ». 15 h, après la coupure de session : « prends en compte la RAM ». Le second ordre remplace la fin du premier.

**Ce qui est en place :**
- `scripts/v10/schirm/chrome-pool.mjs` : daemon local (127.0.0.1:47110, carte `C:\Users\wilfr\JosanV10\chrome-pool.json`), un Chrome headless par profil, gardé ; `--liste`, `--schliessen alle|<profil>` ; relance avec les drapeaux caméra quand une recette les demande.
- PLAFOND `JOSAN_V10_POOL_MAX` (8) : un profil de plus ferme d'abord le navigateur LIBRE le moins récemment utilisé ; occupé entre `/ws` et `/frei` (le lanceur rend sa connexion) ; une prise jamais rendue redevient libre après 15 min ; un navigateur occupé ne se ferme jamais (si tous le sont, le plafond est dépassé et dit).
- `scripts/v10/schirm/schirm.mjs` : si la carte existe et que le pool répond, `puppeteer.connect` ; à la fin, attente des écritures en vol (window.__josanInFlight, 120 s), page blanche neuve, fermeture de ses pages, `disconnect`, puis `/frei`. Sans pool, lancement classique.
- DÉMARRAGE DÉTACHÉ obligatoire : `Start-Process node -ArgumentList "scripts/v10/schirm/chrome-pool.mjs" -WindowStyle Hidden -RedirectStandardOutput C:\Users\wilfr\JosanV10\chrome-pool.log` (PowerShell). Le 11.09 à 15 h la session Claude s'est relancée et a emporté le daemon (lancé en tâche de fond), les 26 Chrome, la campagne et les agents. Même règle pour la campagne (`lauf2c.sh` lancé par Start-Process bash.exe) : un Monitor `tail -F` sur son journal donne les notifications.

- 18 h : le pool range ses Chrome sous une FORME CANONIQUE du chemin (`profilKanonisch` : barres obliques, lecteur en capitale) ; avant, « C:\… » et « /c/… » ouvraient deux Chrome sur le même dossier et le second mourait. Le compteur d écritures en vol `ZAEHLER_QUELLE` vit dans scripts/v10/gemeinsam.mjs et est installé par schirm.mjs ET rz-direkt.mjs (un lanceur qui ouvre une page sans lui recharge par-dessus ses écritures).


**11.09 22h33 :** pool fermé (« --schliessen alle » puis démon tué) à la fin de la campagne ; pour une prochaine campagne, relancer le démon DÉTACHÉ (Start-Process) avant le premier geste.

**Why:** 26 Chrome à la fois (0,08 Go libre) gelaient les pages après un clic (callFunctionOn en dépassement) et les recettes rechargeaient par-dessus des écritures en vol : quatorze constats perdus le 01.10. La machine a 7,2 Go.

**How to apply:** pool détaché AVANT une campagne ; `JOSAN_V10_VOIES` (tag.mjs) à 3 (5 saturait) ; jamais de suite vitest complète ni de build pendant qu'une campagne tourne (les agents s'y limitent à un fichier à la fois) ; à la fin, `--schliessen alle`. Lié : [[tache-fond-timeout]], [[gel-cdp-aleatoire]], [[vollunternehmenstest-v10-21-tage]].

**12.09.2026, 1 h 05 : « mets 3 chrome » (Wortlaut 198).** La fenêtre de
campagne avait demandé UN seul Chrome (0,4 Go libre) ; le propriétaire tranche : trois,
pour les deux fenêtres ensemble. Relancer le démon avec `JOSAN_V10_POOL_MAX=3`
(Start-Process, détaché). Pour la recette de la documentation : les trois
profils destinataires (chefin, teamleiter, master) en parallèle, un Chrome
chacun.
