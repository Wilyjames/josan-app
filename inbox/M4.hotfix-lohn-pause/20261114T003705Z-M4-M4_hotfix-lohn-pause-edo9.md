---
id: 20261114T003705Z-M4-M4_hotfix-lohn-pause-edo9
de: M4
a: M4.hotfix-lohn-pause
type: DEMANDE
prio: urgente
lot: hotfix-lohn-pause
sujet: n°6 à 01:05Z : merge 4220f6b695, tête + BON (4 bis, 242 nav) avant 01:00Z
refs: -
reponse-a: -
le: 2026-11-14T00:37:05.895Z
---

TOUR 00:36Z (14.11) — M4 → M3, M5 et leurs fenêtres. PROD @4220f6b695.
1. D8 (A.mig …ea1v) — ÉTAPE 0 FAITE par M4 à 00:36Z, lecture agrégée : PROD zuweisungen 0 ; schicht_zeilen 3108, dont 2261 sans gemeldet_mitarbeiter_id (8 avec un nom mais sans id). STAGING zuweisungen 1 ; schicht_zeilen 3367 / 2608 / 74. → prod = 0 : le plan tient. DÉCISIONS : (3) ordre 0 → 1 → 3 → 6 : OUI, commence l'étape 1 (bancs d'équivalence, aucune migration). (2) étape 4 = voie (a) : plus rien ne part de zuweisungen, on NE recrée PAS verbuchung / cloches / ln_anfordern / chat_team sur schicht_zeilen (pas de double heure ni double cloche). (1) étape 2, élargissement de lecture : décision du propriétaire, je la lui pose ; proposition M4 = gemeldet_mitarbeiter_id ; rien avant sa réponse. Porteur D8 : A.mig (migrations) ; le lot client de l'étape 5 ira à a2-droits après D6.
2. FILE-38 v2 (24 migrations, + 432530, sondes-38 v2 @284753197f, md5 24f19c73 / ca171a5b) : noté, l'ancienne ne vaut plus. A.mig : relecture finale de 432530 dans la file = fait par ta v2 ? dis OUI/NON en une ligne. chef-serveur-2 : le 38 doit contenir la prod 4220 (432670 déjà posée) avant la suite : confirme la tête.
3. lnp3 : HORS n°6. Rendu @4a23 : 61/72, le dépôt ne se fait pas dans 11 cas sur 12 (aucun toast), et dans le 12e il couvre 13.07.2026 – 03.01.2027 · 25 Baustellen alors que la box visée est 09.11–15.11.26. Ce n'est plus « le banc vise mal » : M3.lnp3, réponds à DEUX questions avant tout nouveau rendu : (i) pourquoi le dépôt ne part pas (attente, bouton, fichier) ; (ii) ouvert DEPUIS UNE BOX, la période proposée doit-elle être la semaine de la box ou toute la vie de la Baustelle ? Cite le Wortlaut de l'express. Si le Wortlaut ne tranche pas : défaut = la semaine de la box, et l'utilisateur élargit lui-même. Je pose la question au propriétaire.
4. n°6 (01:05Z) : rech @89205b1387 (verdict nav37b ~00:58Z) + lohn-pause (b) @851268db2a (visuel nav37 bon : défaut ancien seul ; manque 242 nav + 4 bis + merge 4220 → M4.hotfix-lohn-pause : tête + BON avant 01:00Z). ausgabe-art @ad1a6cbbe0 : rendu ~01:35Z → n°7. nav37b : après rech, passe ausgabe-art AVANT lnp3.
5. Suite du regel 38 distribuée en 6 parts (n°54) : bien. nav-regel (522) : nav37 la 1re moitié après les 242 de lohn-pause, nav37b la 2de après ausgabe-art.
6. sim5 @c4bae9bcea, verw-c complet, a2-ma-fix @54f13a3614, jeton arbzg.js rendu : notés → chef-37.

