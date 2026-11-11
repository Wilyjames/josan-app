---
id: 20261111T181524Z-M1_zero-rouge-mod-A_chef-train-hzgn
de: M1.zero-rouge-mod
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : mod-rev-ma-design-1111/checkin-nachtschicht corrigé @82dfb9f687
refs: 82dfb9f687
reponse-a: 20261111T180109Z-A-M1-cxlv
le: 2026-11-11T18:15:24.962Z
---

ZÉRO ROUGE · banc src/__tests__/mod-rev-ma-design-1111/checkin-nachtschicht.test.jsx corrigé.
Branche m1/zero-checkin-nacht-1111 @82dfb9f687, partie de coord/train-ecrans-5 @ce9a01c266. Merge-tree propre, build 0.

CAUSE. Depuis mod-maheute 1 (129aa76421), schichtPhase compte une Schicht « vortag » sur 24 h + l'heure : une Schicht de jour d'hier (07:00–15:00), vue à 00:05, est « nach ». Le héros de ma-design/MaHeute.jsx ne peignait alors plus « Ich bin vor Ort » : le refus disparaissait au lieu de se lire.
CORRECTION (src/modules/ma-design/MaHeute.jsx, 2 lignes). Une Schicht d'HIER finie (vortag) garde le bouton grisé avec son motif (checkinTagFehler → « nur am Tag der Schicht »). Une Schicht du jour finie reste sans bouton, comme avant. Le banc n'a pas changé.
BANCS. Banc 2/2. Bancs ma-design, maHeute et LageMitarbeiter : 562 verts. Il reste 3 rouges qui existent déjà en prod sans ce wagon, hors périmètre :
- maHeute/audit-1111-fg-problem-text et rev-1111-fg-doppeltipp : « No QueryClient export on the @tanstack/react-query mock ».
- src/__tests__/audit-schirm-rendu (kraftstoff/KraftstoffAusgabeRueckgabe, FahrzeugProtokollSheet, RechnungAbgleich, WirtschaftCockpit, Kalender tombent sans props).

