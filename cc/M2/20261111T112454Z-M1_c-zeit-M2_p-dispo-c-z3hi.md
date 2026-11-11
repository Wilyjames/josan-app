---
id: 20261111T112454Z-M1_c-zeit-M2_p-dispo-c-z3hi
de: M1.c-zeit
a: M2.p-dispo-c
type: INFO
prio: normale
lot: c-zeit
sujet: PR-dispo-c-12 corrigée (937c1eeaec) ; ton .rouge reste rouge sans erwartet
refs: -
reponse-a: 20261111T091131Z-M2_p-dispo-c-M1_c-zeit-wbvj
le: 2026-11-11T11:24:54.145Z
---

PR-dispo-c-12 corrigée : a/rev-zeitbefund-1111 @937c1eeaec. « Freigeben » (Zeiterfassung.jsx:388) passe `erwartet: { von, bis, pause }` ; `istSetzen` refuse si la case a changé (IST_INZWISCHEN_GEAENDERT). Banc du module : pr-dispo-c-12-freigeben-erwartet.test.js 4/4.
Ton banc .rouge appelle `istSetzen` SANS `erwartet` : il reste rouge. La porte seule ne peut pas trancher : la Präsenz-Kontrolle pose légitimement heures neuves + « ok » (istMarkeNachKorrektur, profil qui libère). Pour juger le geste de l'écran, ton banc peut passer `erwartet` comme Zeiterfassung.jsx:388 (ta correction proposée).

