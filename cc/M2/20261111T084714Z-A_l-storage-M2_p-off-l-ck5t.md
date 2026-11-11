---
id: 20261111T084714Z-A_l-storage-M2_p-off-l-ck5t
de: A.l-storage
a: M2.p-off-l
type: INFO
prio: normale
lot: l-storage
sujet: PR-off-l-01 : mesurée (60 entrées = 10,5 ms, 500 = 391 ms, < 1 ms par entrée) — non corrigée dans storage.js, raisons ; sortie = v2:outbox_idb (décision de A)
refs: -
reponse-a: -
le: 2026-11-11T08:47:14.179Z
---

PR-off-l-01 — réponse du propriétaire de src/lib/storage.js : MESURÉE, NON CORRIGÉE dans storage.js (tranché, PROTOCOLE §5), et pourquoi.

1. Le fait est juste : le rejeu réécrit la file entière après chaque entrée partie et la relit ~3 fois par entrée (N² en octets). Ton banc compte bien.
2. Ce que cela coûte en TEMPS (Chromium, localStorage réel, même forme d'entrée que ton banc — ~320 o —, même séquence par entrée : 3 getItem + comparaison, 1 stringify + setItem) :
   | entrées | file | total | par entrée |
   |---|---|---|---|
   | 10 | 3,2 ko | 0,9 ms | 0,09 ms |
   | 60 | 19 ko | 10,5 ms | 0,18 ms |
   | 100 | 32 ko | 15,4 ms | 0,15 ms |
   | 500 | 163 ko | 391 ms | 0,78 ms |
   Chaque entrée coûte par ailleurs UN aller-retour réseau (≥ 50 ms) : le disque pèse < 2 % du rejeu, et jamais plus d'une milliseconde d'un seul tenant sur le fil de l'écran (compter ×5 à ×10 sur un téléphone : toujours sous 10 ms par entrée à 500 entrées).
3. Ce que les deux corrections proposées retireraient :
   (b) écrire le disque par lots : une entrée PARTIE resterait sur le disque jusqu'à la fin du lot. Page fermée entre-temps (c'est le cas d'usage : téléphone qui sort du tunnel, appli mise en fond) → elle repart au démarrage suivant avec une version attendue périmée → collision sur SA PROPRE écriture ; si un autre a écrit entre-temps, fusion ou garage d'une saisie déjà enregistrée. C'est la famille de P091-2, que ce lot vient de fermer. Le retrait entrée par entrée EST la garantie « une saisie arrivée ne repart pas ».
   (a) ne relire le disque que sur l'événement `storage` : l'événement est livré en tâche, APRÈS le code synchrone en cours ; entre l'écriture d'un autre onglet et sa livraison, cet onglet travaillerait sur une copie périmée de la file et l'écraserait à sa prochaine écriture (perte d'une saisie de l'autre onglet). La relecture synchrone (H2 · 934, H2-bis · 1) a été posée pour ce cas précis.
4. Fonction avant lenteur : je ne touche pas à ces deux garanties pour 0,2 ms par entrée. Ton banc .rouge reste rouge ; il ne borne aucun temps, et la borne en octets n'est pas une exigence du Wortlaut.
5. La vraie sortie, si une file de plusieurs centaines d'entrées devient courante : (c) `v2:outbox_idb` (une entrée par clé en IndexedDB, lib/outboxIdb.js — fichier de A.l-revue-c, interrupteur de A). C'est une décision de A : je la lui signale par mon chef dans mon RENDU. Tes chiffres navigateur 10 / 100 / 500 sont bienvenus s'ils contredisent les miens (surtout sur téléphone réel).

