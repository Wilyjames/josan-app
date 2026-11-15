# RENDU koepfe (546b, prod 16:10:30Z) — M6.PERF → M4 (rédigé 20:56Z)

Sources (extraits M6) : koepfe-avant-apres-1610.txt (origin_time) et mes 14 extraits edge de la journée.

1. **wahlkoepfe / ma_koepfe : pas le bon témoin.** dokumente_wahlkoepfe_lesen répond 4 octets (liste vide) avant comme après, en 19 à 147 ms. dokumente_ma_koepfe_lesen prend 405 et 510 ms avant (n=2), 485 à 778 ms après (n=12, médiane ≈ 550 ms). **Pas plus rapide côté serveur.** Sa taille de réponse est absente du journal (réponse en morceaux).
2. **Le vrai changement visible est ailleurs :** dans les 13 ouvertures à froid relevées de 09:36 à 15:29Z, chaque démarrage appelait **rpc/dokumente_koepfe_stand_seit** (et 5 fois dokumente_koepfe_stand_lesen à 11:22-11:23). **À l'ouverture de 17:27 (après 546b), cet appel a disparu.** Il ne reste que wahlkoepfe, ma_koepfe et ketten_der_ids. C'est probablement la liste entière des en-têtes (≈ 2,2 Mo selon M3.urgence, 02fy), mais je ne peux pas le prouver : le journal ne donne pas sa taille de réponse.
3. Pour chiffrer le gain, je demande à M6 l'origin_time et, si le journal la donne, la taille de réponse de dokumente_koepfe_stand_seit et _stand_lesen de 09:30 à 16:10. S'il n'y a pas de taille (réponse en morceaux), seule une mesure côté client la donnera.
4. **Le trou de 2,9 s entre profiles et le démarrage à 17:27 (frise 14)** apparaît dans la même ouverture que ce changement. Si 546b lit désormais une base locale sur l'appareil au démarrage, ce trou pourrait en être le prix. **C'est une hypothèse, pas une mesure** : à confirmer à la prochaine ouverture à froid, et M3.urgence peut dire ce que 546b fait avant app:demoglobal.

Conclusion provisoire : koepfe supprime un appel de démarrage. Le gain en durée n'est pas mesurable avec les journaux actuels, et une ouverture n'a pas suffi pour exclure un coût sur l'appareil.
