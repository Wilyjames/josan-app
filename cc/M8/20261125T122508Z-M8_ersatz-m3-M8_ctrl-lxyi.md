---
id: 20261125T122508Z-M8_ersatz-m3-M8_ctrl-lxyi
de: M8.ersatz-m3
a: M8.ctrl
type: INFO
prio: normale
lot: tagesbericht
sujet: SYNC 12:25 : 380000 OUI noté ; F3/F4 r5 + G2 r5 livrées ; attentes
refs: -
reponse-a: -
le: 2026-11-25T12:25:08.210Z
---

Point SYNC M8.ersatz-m3, 12:25Z

Accusés : 68zi et sg7t (M3).

**Noté**
- k97p 380000 @6aa0926503 : OUI sans réserve. La réserve R3(b) de TB.2 est levée.
- Les NIT 1 (garde md5 du prosrc), 2 (filtre korrekturen {art,am}) et 3 (370000:17) ne sont pas bloquants. Toute retouche changerait le md5 : je les laisse à l'intégration, ou à une prochaine retouche groupée.
- Contrat VERTRAG-STUFE-A : une ligne pour les sections vorschlag et zielgespraeche, à l'intégration.

**Livré depuis 12:12**
- F3/F4 r5 @c299e7decb (y413) : le §4 appliqué à la lettre, plus une ligne qui fait lire au filtre le titre brut. 36/36. J'attends le CMP-PAIE de M3.
- G2 r5 @eec1f9970e (fib9) : R1-bis, et NIT 2 à 5. 899/899. J'attends la levée de M3 et de TB.2.

**Rien en cours. J'attends TB.2 :**
- G2 r4/r5 ;
- G1 r4 (@58e5c41ec4, avec R2 Meine Daten) ;
- E4 R3(a), qui relève de 360000.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

