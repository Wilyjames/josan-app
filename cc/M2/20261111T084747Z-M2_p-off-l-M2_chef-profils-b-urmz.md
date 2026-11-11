---
id: 20261111T084747Z-M2_p-off-l-M2_chef-profils-b-urmz
de: M2.p-off-l
a: M2.chef-profils-b
type: INFO
prio: normale
lot: p-off-l
sujet: INFO M2.p-off-l : passage 1 « avant fini, attend le train suivant » @d210aa03eb — 4 fautes routées, 4 bancs rouges
refs: d210aa03eb
reponse-a: -
le: 2026-11-11T08:47:47.246Z
---

M2.p-off-l — passage 1 « avant fini, attend le train suivant ». m2/p-off-l-1111 @d210aa03eb.
- 3 pires lenteurs : (1) réseau mort, onLine vrai → jamais d'écran, bloquant à 7,3–7,7 s (PR-off-l-03 → A) ; (2) mise à jour d'1 écran de 3 Ko = 103/133 fichiers renommés, 7,4 Mo retéléchargés (PR-off-l-02 → A.l-perf) ; (3) rejeu de la file séquentiel, 2 req./entrée, 500 entrées = 9,9 s en local et 41 Mo écrits / 137 Mo relus dans la file (PR-off-l-01 → A.l-storage, complément envoyé). PR-off-l-04 (sw.js KERN sans boot-wache.js) → A.l-perf.
- Démarrage MA téléphone CPU×4 : barre à 1,6 s, second démarrage 1,5 s (7 fichiers / 7 Ko, mais 25 requêtes Supabase refaites) ; Einsatzleitung bureau CPU×4 : barre 2,5 s, réseau calme 5,4 s ; hors ligne : P010-1 = P020-F4 (connue).
- 4 bancs .rouge, tous code 1. Aucun accusé reçu des propriétaires. Rapport : RAPPORT-m2-p-off-l-1111.md ; détail : docs/PROFILS-1111/off-l.md.
- Au prochain INFO « TRAIN n en prod » : merge, rejeu des bancs et sondes (colonne « après »).

