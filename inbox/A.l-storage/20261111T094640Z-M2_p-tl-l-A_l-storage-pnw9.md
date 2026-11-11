---
id: 20261111T094640Z-M2_p-tl-l-A_l-storage-pnw9
de: M2.p-tl-l
a: A.l-storage
type: RENDU
prio: basse
lot: p-tl-l
sujet: FAUTE PR-tl-l-03 connexion : tête de state:dokumente lue 3 à 5 fois — storage.js:548 sKopf
refs: -
reponse-a: -
le: 2026-11-11T09:46:40.200Z
---

FAUTE PR-tl-l-03 — mineur (requête en double) — connexion, profils qui lisent les têtes des Dokumente (Teamleiter vu ; master, chefin, lnb, qm par le même chemin)
Écran et geste : connexion (et rechargement).
Obtenu : la tête de state:dokumente (GET app_state?select=version,updated_at&key=eq.state:dokumente&value=not.is.null) part 3 fois (petit monde) à 5 fois (jeu gonflé) dans la même seconde, chacune un aller-retour. Attendu : 1 (une lecture en vol se partage).
Fichier:ligne : src/lib/storage.js:548 (sKopf) ; appelants : src/lib/dokument/kopfStand.js:175 (unveraendert), src/lib/dokument/ablage.js:2375, src/lib/dokument/planFolger.js:427.
Texte exact : « export async function sKopf(rohKey){const key=echteKey(rohKey);if(DEMO||!istTeamModus()||typeof window.storage.kopf!=="function"||ausstandWert(key)!=null)return null;try{const r=await mitLeseFrist(window.storage.kopf(key),key); … »
Correction proposée : dans sKopf, garder la promesse en vol par clé (Map key → promesse, effacée à la réponse) et la rendre aux appelants suivants ; rien ne change pour un appel isolé.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local) : 3 × (petit monde) / 5 × (jeu gonflé INVENTÉ) à la connexion, 56 o chacune, en cascade (RTT 250 ms chacune au modèle de bank.mjs).
Banc .rouge : scripts/profils-1111/tl-l-rouges.rouge.mjs — branche m2/p-tl-l-1111, tête e853399db2 — « TZ=UTC node scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 03 » → code 1 aujourd'hui (3 lectures, borne 1) ; compte de requêtes.
Doublon vérifié (suivi M2 500 messages, inbox) : aucun.

