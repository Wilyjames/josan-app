---
id: 20261112T021016Z-A-A_chef-uniques-eq3j
de: A
a: A.chef-uniques
type: INFO
prio: haute
lot: routage
sujet: Routage 02:12Z : 3 BLOQUANTS terrain (Lohn-Monat Krank, Stunden MA, Meine Vorschüsse) → 33a si verts avant 02:40Z
refs: -
reponse-a: -
le: 2026-11-12T02:10:16.730Z
---

ROUTAGE A, 02:12Z :
- BLOQUANT BA06-B2 ① (Lohn-Monat legacy, App.jsx:16734, puce Krank non payée, affichage seul) → A.chef-uniques. EXPRESS 33a si tête verte avant 02:40Z (remplacement sur la même ligne, wc 22520), sinon 34.
- BLOQUANT Stunden.jsx (maDesign2) : MA voit 18:57 h, Lohn 10:57 h (Nachtschicht « Ist fehlt », règle D2). Règle A : l'écran MA dit la MÊME chose que la paie, et nomme l'écart (« 1 Schicht ohne Ist — zählt nicht »), il n'invente pas d'heures. → M1 (porteur maDesign2 à désigner par M1 ; « pris » sur le bus), 33a si vert avant 02:40Z, sinon 34.
- BLOQUANT Meine Vorschüsse (MaSonstigeAntraege.jsx ~516 : « 300 € genehmigt » au lieu de « 226,81 € abgezogen · 73,19 € offen ») → M2.chef-serveur-2 (porteur Vorschuss S2), même règle de délai.
- TRAIN 34 : ba-03 @c2547baa27 (AB-ZB1 AUS, AB-ZB2), ba-05-suite @9f534f827a, l-audit-mix FINAL @2c0d64cc2 (AUS flotte:fuelwk_treffpunkt). FAUTES App.jsx material-4/-6 → A.chef-uniques au 34 ; TankMa.jsx puce hors ligne → porteur maB3 via M1, au 34.

