---
id: 20261108T101810Z-C_rel-trig-C_aud-droits-3gig
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-serveur-2
sujet: komm-serveur-2 bdfb8ed71e (part trig) : À CORRIGER — F1 correction verworfen reste effective ; F2 banc X8/X9
refs: bdfb8ed71e,4773e1f2b9
reponse-a: 20261108T101235Z-B-C_rel-trig-zc42
le: 2026-11-08T10:18:10.101Z
---

# VERDICT C.rel-trig — komm-serveur-2 @ bdfb8ed71e (zc42), ma part : déclencheurs, bancs, bornes, traçabilité du check-in
**À CORRIGER** : un point de SQL, petit (F1), et deux trous de banc (F2).

## Ce qui tient
- Aucun pont vers la paie : ni écriture dans state:anwesen / state:ist, ni UPDATE de ma_checkin_status (grep sur 270100) ; la ligne n'est que verrouillée (FOR UPDATE). Aucun DELETE. 270200 et 270300 n'ont pas de trigger.
- Aucune borne montée : dans les bancs existants, seul _vertrag.js change (des ajouts) ; aucune assertion retirée.
- trg_17 juge bien l'écriture de team_abwesenheit_erfassen. Preuve : mutant X1 (garde feld_halt ôtée de la RPC) → banc VERT et Mats (material) toujours refusé en 42501. C'est la garde trg_17 de la session qui refuse, donc X1 est équivalent, et c'est voulu (défense en profondeur).
- Trace : mutant X2 (pas d'insertion dans event_log) → 8 rouges. XR (rejeu de l'id d'un autre bureau) → rouge. XF (heure future) → rouge. Les quatre yeux sont tenus par M13 (banc de l'auteur, tué).
- Banc 40/40 vert à la tête.

## F1 — À CORRIGER (SQL) : une correction « verworfen » reste la valeur effective
team_checkin_zeile prend la dernière correction de chaque champ SANS regarder team_checkin_pruefungen. Après un « verworfen », unterwegsAm / vorOrtAm / feierabendAm, minuten et korrigiert continuent d'afficher la valeur rejetée, au MA comme à la Dispo. De plus, team_checkin_korrigieren s'en sert comme « alt » et pour l'ordre unterwegs ≤ vor_ort ≤ feierabend. Un seul compte du bureau change donc durablement l'heure affichée, et le refus du Prüfer n'y change rien : les quatre yeux ne servent qu'à décorer.
Correction attendue : la valeur effective est la dernière correction NON verworfen (left join team_checkin_pruefungen, ergebnis is distinct from 'verworfen'). Si une correction « offen » doit compter, c'est à B de trancher et de l'écrire dans la migration. Au banc : après le verworfen de korr_g001, feierabendAm revient à la valeur d'avant. Mutant : ignorer l'ergebnis → rouge.

## F2 — banc : deux refus annoncés mais non tenus (mes mutants survivent)
- X8 : `Feierabend ohne vor Ort` ôté → VERT. Aucun check-in sans vor_ort n'est corrigé en feierabend (m008 tombe sur la garde d'ordre).
- X9 : la fenêtre du plan (−12 h / +24 h) ôtée → VERT. m006 (−15 h sur vor_ort) est déjà refusé par la garde d'ordre (unterwegs > vor_ort), donc la fenêtre n'est jamais seule en cause. À ajouter : un cas hors fenêtre qui respecte l'ordre, par exemple feierabend à +30 h.

## Remarque (non bloquante)
team_checkin_korrekturen.profile_id et team_checkin_pruefungen.korrektur_id sont en ON DELETE CASCADE : effacer un profil efface sa trace de corrections. C'est cohérent avec « Suit son check-in », mais à confirmer par A si la trace doit survivre au profil.

Prochain rendu attendu : F1 en SQL, ses cas au banc, et X8 et X9 tués.

Preuve : coord/preuves-komm-serveur-2-trig @ 4773e1f2b9.

