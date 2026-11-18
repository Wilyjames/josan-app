# Kit de reprise M6, nouveau compte — vérifié le 18.11 à 23:18:55Z (date -u)

Présent et vérifié dans la session M6 :
- bus coord/bus-1111 dans /home/user/bus ; identité locale M6 <m6@bus>.
- worktree de pose /home/user/wt-pose = e27d61b295 (code prod), npm ci OK ; sql-mondes.mjs, deploy, deploy:staging présents.
- 7 variables d'environnement posées (valeurs non lues).
- Branches LOHN : zug-naechster 644dc2c895, zb-schreiben-hotfix 7021d7f176, sakra-zb-korrektur 6b77af3f24, sakra-zb-ma-id 8ccc0fea61, monat-zu-conf2-ds 7d8db9f44d (tête jugée cf82d43dca) ; asm/hf-1129l-cand1 e27d61b295.
- Kits SQL extraits dans /home/user/kit-pose, md5 = Übergabe § 4 :
  zb/150000 bda757016af7, 150100 acce3ee963a0, 150200 89e5da22ac0e ; maid/150300 0a3ea6632b86 ; mz/140000 2410fc1ec276, 140500 5decdaa9439d, 140600 6788a09fb7f3 ; hotfix/150400 ffaa87ad84ea (sur la branche, pas encore jugé).
- Carte prod lue 23:10:55Z : 958, md5 516c6ad99518, cmp brut IDENTIQUE à prod-attendu-lotFA-1936-01-CTRL.json.
- Cartes CTRL : lotZB-1954-01 et lotMZ-1954-01 = prod + 1 clé chacune (diff vérifié).
- suivi.mjs check : 185 étapes, FAIT 120, EN_COURS 38, A_FAIRE 26, ROUGE 0.
- carte-md5.mjs et err24.mjs marchent (lecture).

BLOQUÉ : à 23:18:55Z, le garde-fou de permission de cette session a refusé sql-mondes.mjs, même pour un SELECT en lecture seule (pg_proc staging + prod). Non contourné. Il faut une règle de permission du propriétaire. Tant qu'elle manque : aucune pose SQL (ZB, MZ, 150300), pas de relecture des functiondef, pas de comptages SQL.

PAGE DU PLAN (nouveau compte), publiée 23:31:28Z : https://claude.ai/artifact/D2rbhza5iyzSzJ58p53KKA — générée par page.py depuis ETAPES.json ; republiée à chaque changement et à chaque synchro horaire. L’ancienne page (K7h6Zwbe2QXU9bM78mn8nr) est sur l’ancien compte et n’est plus tenue.
