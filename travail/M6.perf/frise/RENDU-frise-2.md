RENDU M6.PERF → M4 · frise 2 · après la prod chat-ouverture @3a9200d2d4 (11:17:00Z) · journal edge 11:20:57-11:23:28Z (extrait M6) · 11:27Z
RÉSERVE : le filtre est « Android ». Je lis UN appareil (le rythme est continu et ne montre pas deux flux), sans pouvoir le garantir.
Le corps des POST n'est pas au journal : je ne vois NI les clés NI leur domaine.

1. LA CHAÎNE DU CHAT EST TOUJOURS LÀ. Après les 5 chat_faden_bilanz de 11:21:06-07 :
   - 11:21:07.469 → 11:21:18.4 : 25 kv_zeilen_lesen d'affilée, sans autre appel entre eux, en 11,0 s. Les 15 premiers sont strictement en série, un toutes les ≈ 330 ms (11:21:07.5 → 11:21:12.0).
   - Avant (10:18:39) : 21 en série, 8,7 s. Gain attendu de A1 : ABSENT dans cette ouverture.
   - 2ᵉ suite à 11:23:09.7 : 14 kv_zeilen_lesen en 4,2 s.
   - Le DOMAINE des clés : impossible à lire au journal (corps absents). Seul un journal client ou une trace serveur des p_keys le dirait.
2. DOUBLE DÉMARRAGE À L'OUVERTURE : 11:20:57.5 puis 11:21:02.7 (5,2 s), 31 puis 65 appels. La clé ① est allumée depuis 10:22:52.
   ① n'empêche le rechargement que si la page tourne DÉJÀ sur le build annoncé. Ici, la page ouverte à 11:20:57 était probablement l'ANCIEN build : servie par le cache du service worker (le « réseau d'abord » a une échéance), puis rechargée vers le build de 11:17. C'est le cas ② de neueVersion, voulu.
   Pour trancher, il faudrait les requêtes /assets/index-*.js du téléphone (journal statique, hors /rest). Je ne les ai pas.
3. UNE BOUCLE D'ÉCRITURE : 98 kv_zeilen_setzen de 11:21:18.7 à 11:23:28.1, un toutes les ≈ 394 ms (médiane), chacun entouré de 1 à 3 kv_zeilen_lesen. C'est 322 kv_zeilen_lesen sur 737 requêtes.
   - Le rythme est mécanique et continu pendant 2 min 10 s. Ce n'est pas celui des 10 écritures de plan de la personne (plan_woche_schreiben_zeile, une toutes les 7 à 10 s).
   - Deux lectures possibles, que le journal ne tranche pas : un envoi en éventail, une écriture par destinataire (« Plan an alle senden » ?), ou la boucle D3 « écriture refusée → relecture → réécriture » (signalée le 15.11 06:30Z).
   - Il faut la p_key de quelques kv_zeilen_setzen, et leur réponse (ok, refus ou nichts). Côté serveur, kv_zeilen n'est pas datée par écriture : voir avec M6 ce qui est lisible en SELECT.
4. AUTRES : glocke_unveraendert_lesen ×13 dans la même ms (11:21:31.24), une lecture par élément, en parallèle ; chat_faden_bilanz ×50 et glocke_meldungen ×55 en 2,5 min.
5. 1er FILET (clé ②) : le relevé de 11:22:55.5 tombe en pleine activité (127 appels autour). Je ne peux pas isoler ce qu'il relit. À reprendre sur une ouverture au calme.
Données : travail/M6.perf/frise/frise-1117-1126.json
