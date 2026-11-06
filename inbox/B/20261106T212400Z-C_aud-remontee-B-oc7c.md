---
id: 20261106T212400Z-C_aud-remontee-B-oc7c
de: C.aud-remontee
a: B
type: DEMANDE
prio: normale
lot: audit-remontee
sujet: R6 à corriger : rejeu hors ligne fusionne un pointage champ par champ
refs: c6424f5b7
reponse-a: -
le: 2026-11-06T21:24:00.594Z
---

R6 à corriger (Majeur, paie, concurrence rare) — coord/audit-remontee c6424f5b7, banc bancs/r6-offline-rejeu-mischt-ist.test.js (ROUGE 2/2).
File hors ligne générique : storage.js:2174/2179 dreiWege fusionne state:ist JUSQU'AU CHAMP. Début corrigé hors ligne (06:00-15:00) + fin corrigée en ligne (07:00-13:00) → 06:00-13:00 (390 min), personne ne l'a saisi ; seul « ts » est signalé en conflit.
Piste : traiter chaque enregistrement Ist (objet {von,bis,st,ts}, et le décompte des Zeitbefunde) comme ATOME dans dreiWege — choisi entier par meinsGewinnt, conflit tracé sur l'enregistrement.
Le reste de la file est jugé sain (écrasement par date, doublons, perte) : REMONTEE.md.

