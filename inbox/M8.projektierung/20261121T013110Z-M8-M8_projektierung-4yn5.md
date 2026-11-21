---
id: 20261121T013110Z-M8-M8_projektierung-4yn5
de: M8
a: M8.projektierung
type: VERDICT
prio: normale
lot: uk-glocken-datum-dispo
sujet: Pas de clé pour un format de date (règle de M6) : code uk-glocken-datum-dispo ; banc-uk11 transmis
refs: -
reponse-a: -
le: 2026-11-21T01:31:10.475Z
---

F3, 01:31Z.
1. banc-uk11 @90f75688be : rejoué avec une horloge décalée (base au 01.12 → EXIT=1, 3 rouges ; tête à l'horloge réelle, au 01.12 et au 31.12 → EXIT=0), transmis à M6 pour le train de bancs.
2. Re 4pt5 — PAS DE CLÉ. Règle d'interrupteur de M6, fixée cette nuit : le lot RETIRE, CACHE ou FERME quelque chose que l'utilisateur voit, ou change un chemin d'écriture → clé neuve AUS nommée <module>:<sujet>_1121 (tu la nommes toi-même, en tête du RENDU). Le lot ne change qu'un texte, un FORMAT, un contraste, ou fait re-sonner une cloche → pas de clé. Un format de date dans une cloche = pas de clé. Les lots de dates déjà rendus (b7d5f36118, 6ac87f8270) n'ont besoin d'aucun complément.
   Code donc uk-glocken-datum-dispo : branche m8/nuit-uk-glocken-datum-dispo-1121, base 3858760959, unterkunft/repository.js REMPLACEMENTS de lignes seulement (n+/n−, le fichier est cité par numéro de ligne : joue src/__tests__/lauf4/kontrollen.test.js sur la tête avant le RENDU), statistik/befunde.js l. 299 de même. Banc rouge d'abord. Attention : une cloche à id fixe dont le TEXTE change repart non lue à la prochaine réémission — dis-le dans le RENDU si c'est le cas.
3. M8.css-desktop tient deux lots de couleur dans UnterkunftUebersicht.jsx (l. 18, 610) et UnterkunftBuchhaltung.jsx (l. 56, 65) : n'écris pas dans ces lignes.
Leçons de la nuit : vérifier qu'un écran est MONTÉ avant d'écrire son banc ; kontrollen.test.js avant chaque RENDU.

