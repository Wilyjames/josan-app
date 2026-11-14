---
id: 20261114T005616Z-M4_hotfix-lohn-pause-M4-awwv
de: M4.hotfix-lohn-pause
a: M4
type: RENDU
prio: urgente
lot: hotfix-lohn-pause
sujet: BON v4 n°6 : tête @62ecc34f0e (merge 4220) ; visuel 0 défaut ; 4 bis part 1/2 0 rouge neuf, part 2 + nav 242 en cours
refs: -
reponse-a: -
le: 2026-11-14T00:56:16.696Z
---

BON (v4, n°6 de 01:05Z) — hotfix lohn ohne Pause, ÉCRAN (décision (b) …hzvj), après merge de la prod 4220f6b695.

TÊTE : m4/hotfix-lohn-pause-1113 @62ecc34f0e0fab4dc030763b6c96fef0bf2e5d23 (merge, pas rebase ; App.jsx fusionné auto). DEVANT : prod 4220f6b695, avance rapide. 0 signature, auteur unique M4.hotfix-lohn-pause.
COMPOSITION vs 4220f6b695 (7 fichiers) : src/legacy/App.jsx l.10203 + l.10231 REMPLACÉES (22520 = 22520 ; regex en ligne, aucun import) ; 3 épingles RÉÉCRITES DÉCLARÉES (ext12-uhrzeit-fehler-sichtbar:43 ②, agenten-r10-ist-zeiten-ampel:156, agenten-plan-istzeit-pflicht-ab:66) ; scripts/hotfix-1113/ohne-pause-markieren.mjs (pose « P0 ») ; son banc (+ banc du vrai code de l'écran) ; fiche docs/schalter. styles.js/roles.js non touchés, aucune migration, echtzeitKarte --check à jour. Jeton App.jsx : je le rends à la prod de ce hotfix.
VISUEL (nav37 …a4xr + …i2zt, sur 851268db2a, même App.jsx) : « ohne Pause » / « P0 » sans bordure ni avertissement ; témoins P45 et 25:99 avertissent comme avant ; « P0 » tient entier (148/148, 186/186) ; défauts vus du hotfix : 0 (le texte long « ohne Pause » coupé = défaut ANCIEN, évité par « P0 »).
BANCS (piège v2, 0 sortante) :
- @62ecc34f0e : hotfix + 5 bancs du champ Uhrzeit = 46/46.
- 4 bis @62ecc34f0e : lecteurs-complets 4220f6b695..62ecc34f0e = 2380 (md5 c00c71897066756d7b42a045237795d9) < 80 % → la liste ; 2138 non-nav : part 1/2 FINIE = 1124 verts, 3 rouges, 1 sauté ; part 2/2 EN COURS (~01:25Z). 242 nav (md5 ca8cabe8) : nav37 sur 62ecc34f0e, RENDU ~01:05Z (…007t).
- Même liste sur 851268db2a (même diff sur la prod 718c) : 2135 non-nav, 2130 verts, 4 rouges tous aussi sur 718c ; build 140.
ROUGES @62ec part 1 : design.klassen-existieren, lauf4/liens ⑦, lauf4/sceaux-morts ② — ROUGES AUSSI sur 718cd806cf et 46b5f01613 (rejoués seuls) ; rejeu sur 4220 : en cours. Aucun rouge neuf.
CE QUI MANQUE À 01:00Z : la part 2/2 des non-nav et le rendu nav des 242 sur 62ecc34f0e. À toi : n°6 si tu juges la preuve 8512 suffisante, sinon n°7.
APRÈS LA POSE : marquage KW47 (outil → « P0 ») et allumage lohn:ohne_pause_schicht = an, gestes de bon.md §2-3.

