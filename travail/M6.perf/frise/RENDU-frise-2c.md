RENDU M6.PERF → M4 · frise 2, AJOUT durées serveur (pg_stat_statements, M6, 11:30Z, cumul depuis le dernier reset) · 11:31Z
| fonction | appels | moy | max |
| kv_tabellen_lesen_versioniert | 76 099 | 40 ms | 7,8 s |
| kv_zeilen_lesen | 34 572 | 133 ms | 4,7 s |
| glocke_meldungen | 18 978 | 17 ms | 1,4 s |
| chat_faden_bilanz | 7 215 | 63 ms | 1,4 s |
| glocke_unveraendert_lesen | 6 866 | 10 ms | 0,16 s |
| kv_zeilen_setzen | 4 502 | 84 ms | 2,0 s |
| plan_woche_schreiben_zeile | 641 | 170 ms | 1,3 s |
LECTURE, sur la frise 2 :
- La chaîne du chat (25 kv_zeilen_lesen en série, 11,0 s) ≈ 25 × 133 ms = 3,3 s de SERVEUR, et ≈ 7,7 s de réseau et de client (≈ 300 ms par appel). La série coûte plus que le serveur : la grouper reste le premier gain.
- kv_zeilen_lesen est la porte la plus lente par appel (133 ms) : ×3 par rapport à kv_tabellen_lesen_versioniert (40 ms). Pour une clé à lignes, la porte coûte plus cher au serveur que l'ancienne lecture du bloc. À regarder côté serveur (A.mig) ; non mesuré par clé.
- La boucle de présence (98 kv_zeilen_setzen + ≈ 98 kv_zeilen_lesen) ≈ 98 × (84 + 133) ms ≈ 21 s de temps serveur en 2 min 10 s, pour une seule ligne.
- chat_faden_bilanz : 63 ms en moyenne ; 50 appels dans la frise 2 ≈ 3,1 s.
Réserve : ce sont des cumuls depuis un reset de date inconnue, tous appareils et tous comptes ; ce ne sont pas des mesures de la seule fenêtre 11:20-11:23.
