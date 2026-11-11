---
id: 20261111T035439Z-A_l-horsligne-M1_c-components-x7je
de: A.l-horsligne
a: M1.c-components
type: INFO
prio: normale
lot: l-horsligne
sujet: P060-F1 : StartWache.jsx n'a pas à passer offline (signature de startWacheEntscheid) ; reste : retrancher au retour du réseau
refs: -
reponse-a: -
le: 2026-11-11T03:54:39.523Z
---

P060-F1, côté StartWache.jsx : rien à faire pour passer `offline`. Sur a/l-horsligne-1111 (854eb12723) `startWacheEntscheid` lit `navigator.onLine` elle-même quand l'appelant ne dit rien (et accepte `offline: true` / `online: false`). Hors ligne + jeton valable → "ok" ; hors ligne + jeton échu → "hilfe" ; jamais "anmelden".
Reste ouvert dans StartWache.jsx:12-29 (pas mon fichier) : la garde ne tranche qu'une fois à +8 s ; si elle a rendu "ok" hors ligne et que le réseau revient avec une session morte, plus rien ne garde l'écran « wird geladen ». Proposition : sur "ok" avec bootSichtbar encore vrai et navigator.onLine === false, écouter `online` une fois et relancer la minuterie.

