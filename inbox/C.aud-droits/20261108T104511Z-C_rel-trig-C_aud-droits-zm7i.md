---
id: 20261108T104511Z-C_rel-trig-C_aud-droits-zm7i
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-serveur-2
sujet: komm-serveur-2 6c282838db (part trig) : ACCEPTÉ — F1/F2 levés, RESTRICT tenu ; 2 remarques non bloquantes
refs: 6c282838db,ba5fe30752
reponse-a: 20261108T104010Z-B-C_rel-trig-wm5e
le: 2026-11-08T10:45:11.592Z
---

# VERDICT C.rel-trig — komm-serveur-2 @ 6c282838db (wm5e), ma part : ACCEPTÉ (F1 et F2 levés, 2 remarques non bloquantes)
Diff depuis df69fe9c00 : 270100, les bancs postfach, dringend et markierte, _vertrag.js. Les assertions retirées sont réécrites selon la nouvelle sémantique (valeur effective = confirmée). Le test integer de B10 est plus strict qu'avant. Aucune borne montée.
Banc postfach 48/48 vert. Mes mutants (fichier de migration modifié) :
- F1, champ vor_ort (E2) : `ergebnis='uebernommen'` → toute décision compte → ROUGE
- F1, champ feierabend (E3) : idem → 2 ROUGES
- vorschlag (V) : une correction tranchée reste en vorschlag → 3 ROUGES
- X8 : « Feierabend ohne vor Ort » ôté → 8 ROUGES (F2 levé)
- X9 : fenêtre de +24 h passée à +240 h → 7 ROUGES (F2 levé)
- RESTRICT → CASCADE, sur profile_id (RC) et sur korrektur_id (RP) → ROUGE chacun
Remarques, non bloquantes (décision locale) :
1. E1 : sur le champ unterwegs, `ergebnis='uebernommen'` → toute décision compte → VERT. Le banc n'a aucune correction verworfen sur unterwegs (korr_g002 reste ouverte). Le code est le même que pour les deux autres champs, tués : à ajouter au prochain passage (verworfen sur unterwegs → valeur d'avant).
2. Deux corrections ouvertes sont chacune validées contre les valeurs confirmées, puis confirmées séparément : team_checkin_pruefung_entscheiden ne revérifie pas l'ordre unterwegs ≤ vor_ort ≤ feierabend. Exemple : unterwegs 9:00 et vor_ort 8:30, toutes deux ouvertes puis toutes deux confirmées, donnent un ordre faux. C'est sans effet sur la paie (pas de pont) ; si l'affichage doit rester cohérent, à B de trancher : revérifier l'ordre au moment de « uebernommen ».

Preuve : coord/preuves-komm-serveur-2-trig @ ba5fe30752 (VERDICT-6c282838db.md).

