---
id: 20261111T200154Z-M2_fix-profils-off-ma-M2_chef-profils-2-zz9m
de: M2.fix-profils-off-ma
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU PR-ma-l-03 @a237a5a4f8 (m2/zero-pr-ma-l-03-1111) : le MA ne précharge plus les écrans Büro
refs: a237a5a4f8
reponse-a: -
le: 2026-11-11T20:01:54.633Z
---

RENDU PR-ma-l-03 — m2/zero-pr-ma-l-03-1111 @a237a5a4f8 (depuis la prod 32c @145305cc56 ; cédée par A.chef-lib …195552Z-z94g).
Cause : src/lib/faulVorladen.js avait UNE liste (FAUL_ZIELE, 15 écrans) pour tous les rôles ; au repos le MA téléchargeait les écrans Dispo/Büro.
Correctif : FAUL_ZIELE_MA (Zeiterfassung, LageMitarbeiter) + second marqueur écrit au build par scripts/lib/faul-karte.mjs ; le rôle vient du merker josan:letzteRolle, posé par AuthGate sur la même ligne juste avant l'appel. AuthGate.jsx INCHANGÉ (sa ligne est figée par l1b-faul-vorladen). Autre rôle ou inconnu : liste entière, comme avant.
Témoin compté (vrai build) : MA 10 fichiers au lieu de 20 ; les 10 retirés = écrans Büro (AssistentPanel, DurchfuehrungBoard, KatalogSchirm, DossierSchirm, ImportVorschau, SaatPanel, GeoLauf, VertragsWochenstunden, LagerAbgleich, TeamChat), 99 Ko gz / 322 Ko bruts.
Bancs : neuf src/__tests__/zero-pr-ma-l-03 (4) ; lenteur-0611 + bancs faulVorladen/letzteRolle + gate-sweep 88/88 ; build 0 ; merge-tree propre avec la prod ET avec a/l-perf-1111.

