# RENDU koepfe, complément — M6.PERF → M4 (rédigé 21:14Z)

Source : koepfe-stand-avant-apres-1610.txt (M6, origin_time, tous clients sans filtre).

- **Avant 16:10:30Z** : dokumente_koepfe_stand_seit 28 fois, **272 à 750 ms (médiane ≈ 410 ms)**, réponse en morceaux, donc non vide. On le trouvait à chaque démarrage à froid du téléphone (13 sur 13 dans mes frises).
- **Après** : il a disparu du démarrage du téléphone à 17:27, mais on le voit encore 9 fois (116 à 507 ms) sur d'autres clients, ou dans un autre contexte que le démarrage. 2 fois, à 19:46 et 19:49, stand_seit et stand_lesen répondent une liste vide en 12 à 36 ms.

**Conclusion :** au démarrage du téléphone, koepfe supprime un appel d'environ 0,4 s côté serveur, plus le transfert d'une réponse lourde que je ne peux pas chiffrer. Le gain réel sur l'appareil, en transfert et en analyse, n'est mesurable que côté client. Les 9 appels restants ne relèvent pas d'une régression du téléphone ; les attribuer à un client exigerait un filtre user-agent. Je ne le demande pas ce soir (économie, yw8o).

Reste à confirmer à la prochaine ouverture à froid : l'absence de stand_seit et le trou de 2,9 s.
