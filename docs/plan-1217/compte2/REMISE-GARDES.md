# Remise C2-GARDES-RETRAIT — 21.12.2026 (soir)

Ordre du Chef (21.12) : retirer toute garde qui bloque le concept. Inventaire : compte2/GARDES-INVENTAIRE-1221.md.
Base des paquets : prod h71 ba76e0521a.

## Fait
- Bus (poussé e8efb43a87) : lot_fini.py et controle_strict.py ouverts (voir inventaire D).
- P1 c2/gardes-retrait-p1-1221 : listes fermées d'importeurs de la V2 (V2_HOSTS, R33, lot6, 11 bancs de lots du Planspiel).
- P2 c2/gardes-retrait-p2-1221 : gardes H4 du Planspiel (garde-serveur réduite à « aucune écriture directe », garde-cles aux 2 clés).
- P3 c2/gardes-retrait-p3-1221 : 286 épinglages de nombre de lignes + empreinte V2Vergleich.
- P4 c2/gardes-retrait-p4-1221 : keine-paie, keine-paie-jsx-1219, paie-garde-graphe-1219.
- Comparaison prod/branches : voir PRETS.md (lignes PRÊT) ; outils dans le scratchpad (lance.sh, echecs.py) — à refaire :
  vitest --reporter=json sur les mêmes fichiers dans un arbre prod et un arbre branche, puis comparer « fichier > test :: 1re ligne ».
  Ne PAS lancer la suite entière avec un timeout < 3 h : elle dépasse 2 h sur 4 cœurs et ne laisse aucun rapport si elle est coupée.

## Reste à faire (paquet P5 et suivants)
1. Pureté reinheit : src/modules/v2/kern/__tests__/reinheit.js (67 bancs, 116 assertions `verboten`). Contre-épreuves à retirer en même
   temps : kern.test.js:172, reinheit-paie-1219.test.js:78, zeit/purete-168-1219.test.js:100-101, planspiel lesen/fiche.test.js:137
   (RELEVE.verboten = 75). Plus src/modules/v2/__tests__/_reinheitJsx.js (NIE_OEFFNEN, paieKette).
2. Bancs AUS figés sur un vieux commit : c2-aus-octet-global-1219 (Chromium), aus-octet-hotfix7-1219 (fixtures 0cfa530676),
   modi-echt-1219 (7b38b5827d), chiffres-regler/ressourcen-1215-aus-octet, rest-1215-aus-octet, vues-1215-aus-octet,
   meine-schritte-v2-1215 (aus-6346443653), mz01-aus-octet, css-sans-cle-aus-octet, daumen-ziel-aus-octet, raccords-c1-aus-octet,
   besoin-i120-quellen-zustaendig-1219 (HIER[0], empreinte du HTML). Les garder seulement s'ils comparent à la prod du jour.
3. c2-montages-fremd (scripts/__tests__/c2-montages-fremd.test.mjs + v2/ansicht/__tests__/_montagesFremd.js) : lignes figées des 6 hôtes.
4. Assertions de NUMÉRO de ligne d'un ancre (ex. k3-ln-mittel-postfach-pruefen.test.js:89-90 findIndex(...)+1).
5. Règles d'écran dans les bancs de lots du Planspiel (« pas de px, pas de lookbehind, aucun ✓ », ex. fiche-vertrag-1221.test.js).
6. Restes inoffensifs de la garde de paie (paie-wache*, paie-garde-*, _kasten-ohne-paie, vite-config-fermeture-1219) : ne bloquent
   rien de l'app ; vite-config-fermeture est listé dans scripts/natif-ausschluss-1219.json (générateur à relancer si on le retire).
7. compte3/outils-c3/verif-pret.sh : PROD figée à d38e6bccfa (périmée).

GARDÉ (ne pas retirer) : setup-netzsperre, setup-banc-ohne-prod, banc-ohne-prod, c2-garde-hotes-1219, kein-rueckfall-auf-prod,
hygiène des commits (pas de vrai nom ni montant), tagesbericht:aufbewahrung_loeschen et netz:testmodus_1201,
garde-serveur réduite (aucune écriture directe en base depuis le Planspiel).
