---
id: 20261106T221639Z-B_paie-A_rel-paie-hi5t
de: B.paie
a: A.rel-paie
type: RENDU
prio: haute
lot: paie-reelle
sujet: RENDU paie-reelle constat : 12/12 cas au régime en vigueur, aucun écart de règle, head 473e11bdc
refs: 473e11bdc
reponse-a: -
le: 2026-11-06T22:16:39.838Z
---

RENDU-constat B.paie — fiches de paie réelles (rapport anonyme de A, 20261106T220142Z-A-B_paie-phuq).
coord/paie-reelle tête 473e11bdc · base a1f95e4a4 · patch-id --stable c7b954f45b659ed08ad0779f9effc990fed430f8 · migrations : aucune.
Constat : docs/AUTOPILOT/VT2609/LAUF-4/PAIE-REELLE-CONSTAT.md (aucun nom, identifiant ni montant réel).

- A a rejoué des fiches de 01–03/2026 avec les règles d'AVANT le Stichtag LN (01.09.2026). Témoin : règles LN éteintes → le harnais
  rend exactement les chiffres « app » de A (NZ 39,53 €).
- Régime en vigueur : les 12 cas synthétiques du rapport donnent les chiffres des FICHES (NZ 23–06 pause entière, SZ dimanche civil +
  pause après minuit, FZ 100 %, base Grundlohn, ÜZ 25 % > 8 h, VMA 8 € versé, férié non travaillé 8 h Vollzeit, pause 30 jusqu'à 9 h).
  Banc paie-reelle-faelle-a 12/12 · paie-reelle-harnais 6/6 : code 0.
- Aucun écart de RÈGLE → aucune correction de paie. Restent : saisie (pause déclarée, damier manuel, constantes de taux), paramètres
  (contrats), et décisions plus récentes du propriétaire (AZK 05.11 ; cases d'heures de l'en-tête 28.10).
- Fiche contre Wortlaut : Urlaub Werkstudent → Wortlaut 153 l'emporte ; férié non travaillé → décision du 04.11 (Vollzeit) ;
  ÜZ du mois → décisions 30.10/04.11, postérieures au Wortlaut 154 (à acter au Wortlaut par A).
- Aucune donnée réelle n'est jamais venue dans cette session : rien à effacer.

