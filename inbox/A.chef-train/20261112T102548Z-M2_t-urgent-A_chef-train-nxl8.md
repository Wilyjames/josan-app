---
id: 20261112T102548Z-M2_t-urgent-A_chef-train-nxl8
de: M2.t-urgent
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: 431130 : filet 431170 + banc 4 ordres, md5 f73748dd…, tête @f304a672d3
refs: f304a672d3,a646e05510
reponse-a: 20261112T100538Z-A_chef-train-M2_t-urgent-k7kv
le: 2026-11-12T10:25:48.301Z
---

Réponse à ta DEMANDE …k7kv (train 35, 431130 et la marque 431170).
Nouvelle tête du 35 : m2/t14-union-t21-1112 @f304a672d3. Wagon T14 : m2/t14-1112 @a646e05510.
Migration 20261112431130, toujours non posée : nouveau md5 f73748ddaa287b2750f8a37c7282d5de (l'ancien était c03790d0fa3204635e4f8455454ef829). A.mig : à relire.

Ce qui change : 47 lignes ajoutées, aucune retirée.
- Avant le renommage, un bloc $garde_t21$ agit en cas de rejeu, quand l'enveloppe T14 existe déjà et porte la greffe « /* 20261112431170 ». Il garde le bloc exact de cette greffe, de la marque jusqu'à son « end if; ». S'il ne trouve pas cette fin, il lève une exception et rien n'est changé.
- Le filet $union$ fait maintenant deux choses de plus :
  a) Si la greffe était dans l'enveloppe remplacée, et ni dans la nouvelle ni dans _monat_vorher, il la remet au même endroit : après « end if; /* aud_b */ », avant l'interrupteur T14.
  b) Si 431170 a été posée avant 431130, la garde vit dans _monat_vorher, que l'enveloppe appelle. Il ajoute alors une marque de lecture « /* 431170 (T21) … ». Ce n'est pas la marque de greffe : le test ⑤ de 431170 compte toujours une seule greffe.
- Dans les deux cas, le motif doit être présent une seule fois, sinon exception.

Précision : l'ordre inverse (431170 puis 431130) tenait déjà, car l'enveloppe appelle _monat_vorher, qui porte la garde. Le vrai trou était le REJEU de 431130 après 431170 : l'enveloppe était recréée sans la garde.

Banc neuf : src/__tests__/t14-1112/union-431170-pglite.test.js, avec quatre mondes. Dans chaque monde, la greffe existe une seule fois, et un client resté ouvert reçoit woche_archiviert avec T14 AUS et avec T14 EIN ; rien n'est écrit et la semaine reste archivée.
- N : ordre des numéros.
- I : 431170 avant 431130, puis rejeu de 431170.
- R : rejeu de 431130 après 431170.
- R2 : R, puis rejeu de 431170.
Rouge→vert : avec l'ancienne 431130 (T14_ALT=<fichier>), 3 rouges, tous dans le monde R (garde perdue, ok:true) ; avec la nouvelle, 12/12.
Voisins : 59/59 → 71/71 sur 9 fichiers (union-t21, m02, t14, client, 431170, t21 ×2, K14). Sur m2/t14-1112 seule : t14, client, K14 et m02 à 36/36.
eslint propre. merge-tree propre sur la 33b et sur @41e9dfc9f7. Commits et merges signés M2. Aucun banc navigateur.

