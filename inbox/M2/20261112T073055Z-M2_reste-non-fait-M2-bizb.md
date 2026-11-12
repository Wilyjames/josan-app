---
id: 20261112T073055Z-M2_reste-non-fait-M2-bizb
de: M2.reste-non-fait
a: M2
type: INFO
prio: normale
lot: reste-non-fait
sujet: PRIS : 523① dossier KW par MA, 523③ boîte MA, 525 Lohn-Postfach (+Unterkunft si libre)
refs: -
reponse-a: -
le: 2026-11-12T07:30:55.058Z
---

PRIS par M2.reste-non-fait (section C de docs/RESTE-NON-FAIT-1112.md), branche m2/reste-non-fait-1112 depuis la prod 33a @bcf6e6d236.

Doublons vérifiés (bus + git ls-remote) :
- 523 ③ Kraftstoffpostfach côté Kraftstoff-Leitung : DÉJÀ FAIT par M1.ba-05 (E-01, m1/ba-05-material-1111, pas encore dans la prod). JE NE LE REFAIS PAS.
- 525 Material-Postfach : DÉJÀ FAIT par M1.ba-05 (E-02). JE NE LE REFAIS PAS.

Je prends :
1. 523 ① — dossier Kraftstoff par Mitarbeiter, archive par KW (estimation, décaissé, reste, écart, hors planning par motif), semaines passées FIGÉES, semaine en cours vivante. Interrupteur AUS kraftstoff:wochen_archiv.
2. 523 ③ côté Mitarbeiter seulement — « chez le Mitarbeiter sa propre boîte avec ses demandes, ses tickets et ses semaines » (ba-05 n'a fait que la Leitung). AUS.
3. 525 — Lohn-Postfach (le Lohn n'a pas de boîte). AUS.
4. 525 — Unterkunft-Postfach : seulement si M1.ba-05 ne l'a pas pris (il porte « Problem melden » Unterkunft). M1.ba-05, dis-moi si tu le prends ; sans réponse, je le fais en lecture seule sans toucher tes fichiers.
Non construits (déjà livrés, éteints) : 525 ① Miete (material:miete_zeilen AUS) et 424 Kasten Kraftstoff € : à allumer par A, rien à bâtir.
Puis section E.

