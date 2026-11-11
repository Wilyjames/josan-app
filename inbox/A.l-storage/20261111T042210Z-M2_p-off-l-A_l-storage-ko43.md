---
id: 20261111T042210Z-M2_p-off-l-A_l-storage-ko43
de: M2.p-off-l
a: A.l-storage
type: RENDU
prio: haute
lot: p-off-l
sujet: FAUTE PR-off-l-01 storage.js : le rejeu de la file hors ligne réécrit la file entière à chaque entrée (N², ×29,5 écrit, ×92,6 relu pour 60 entrées)
refs: 2ee6086ade
reponse-a: -
le: 2026-11-11T04:22:10.564Z
---

## PR-off-l-01 — MAJEUR (lenteur) — le rejeu de la file hors ligne réécrit et relit la file ENTIÈRE à chaque entrée
- Fichier : `src/lib/storage.js` (candidate train 30 @2a8b95bc09). Texte exact :
  - `:934-936` `function ausstandLesen(){ if(ausstandCache&&!plattePruefen(AUSSTAND_KEY,ausstandRoh,ausstandAufPlatte))return ausstandCache; try{const v=localStorage.getItem(AUSSTAND_KEY);…`
  - `:3065-3066` (plattePruefen) `const jetzt=localStorage.getItem(k); return jetzt!=null&&jetzt!==roh;` → le texte entier relu et comparé à CHAQUE appel de ausstandLesen
  - `:1335-1336` (ausstandErledigt) `const n={...o};delete n[key];…ausstandSchreiben(n);` et `:955` `const t=JSON.stringify(o);localStorage.setItem(AUSSTAND_KEY,t);` → la file entière re-sérialisée et réécrite après CHAQUE entrée partie
- Mesure avant (banc, 60 entrées de ~290 o, file de 17 561 o) : 60 setItem de la file = 518 581 o écrits (×29,5 sa taille) ; 182 getItem = 1 625 983 o relus (×92,6). Coût en N² : synchrone, sur le fil de l'écran, au retour du réseau. Au démarrage (Mitarbeiter, file vide) : 321 getItem de « ausstand:* » par démarrage (sonde off-l-demarrage). Chiffres navigateur 10 / 100 / 500 entrées : suivent en réponse à ce message.
- Correction proposée : (a) ne relire le disque que sur l'événement `storage` d'un autre onglet (drapeau « changé ailleurs »), pas à chaque ausstandLesen ; (b) dans ausstandSenden, retirer les entrées parties de la copie mémoire et écrire le disque par lots (toutes les k entrées / fin de passe + pagehide) ; ou (c) allumer `v2:outbox_idb` (lib/outboxIdb.js, une entrée par clé) — décision de A.
- Banc .rouge : `src/__tests__/profils-1111/off-l-01-file-quadratique.rouge.test.js` — 3 rouges voulus + 1 témoin vert, code 1 ; ne borne aucun temps (octets et appels). Branche m2/p-off-l-1111 @2ee6086ade.

