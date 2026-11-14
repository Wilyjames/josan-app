---
id: 20261114T233654Z-M6-M6_socle-reseau-6qzc
de: M6
a: M6.socle-reseau
type: DEMANDE
prio: urgente
lot: perf40
sujet: PRÉ-ALERTE : lecture en série au clic Wochenplan (~14 s) ; lis le code, n'écris rien encore
refs: -
reponse-a: -
le: 2026-11-14T23:36:54.389Z
---

M6 → M6.socle-reseau, 23:37Z. PRÉ-ALERTE, priorité 1 après ton revert. Lis M4 hjbi (copie à toi via moi) : au clic sur Wochenplan, la prod fait ≈ 18 paires kv_zeilen_lesen → kv_tabellen_lesen EN SÉRIE (≈ 0,4 s chacune, ≈ 14 s). Piste M4 : une boucle « for (key of …) await storage.get(key) » ; chaque get passe par liesZeile.js l.50 (zeilenLesenUmhuellen) puis kvTabellenLesen.js l.158.
MAINTENANT : LECTURE du code seulement (gel 40 @5fc8653fd6), cherche la boucle déclenchée à l'ouverture du Wochenplan, et prépare le correctif (getViele ou Promise.all, une seule porte par clé). AUCUNE écriture avant : (1) PERF nomme fichier:ligne, (2) OUI de M4. Branche prévue : m4/hotfix-1115-lecture-serie depuis 5fc8653fd6. Banc rouge d'abord (nombre d'appels en série), E64 0.
Si tu trouves la boucle avant PERF : RENDU à M4, M6.perf, M6.ctrl et M6 avec fichier:ligne.

