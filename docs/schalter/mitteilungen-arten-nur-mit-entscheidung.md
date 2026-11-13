# Interrupteur `read_from["mitteilungen.arten_nur_mit_entscheidung"]` — FAUTE-A2-partiels-03 (M2.a2-durch, 13.11.2026, OUI M1 10:06Z)

Code : `src/modules/mitteilungen/warteschlange.js` (`sichtbareArten` ; `NUR_MIT_ENTSCHEIDUNG_SCHALTER` en fin de fichier).
Banc : `src/__tests__/audit-a2-partiels-1113/rein.rouge.test.js` (03 joué sous EIN ; un « it » prouve qu'en AUS rien ne change).
Aucune migration. Côté client seulement.

## Ce que c'est
Teamleiter et QM voient les vues « ln » et « notation » en lecture seule. La file des Anfragen leur listait pourtant les LN et les Stellungnahmen comme du travail à faire, alors qu'ils ne peuvent pas décider.

## AUS (défaut)
La file d'avant, mot pour mot : teamleiter et qm gardent « ln » et « stellungnahme » dans leur file.

## EIN
« ln » et « stellungnahme » ne sont dans la file que si le rôle peut écrire (`darfSchreiben("ln")`, `darfSchreiben("notation")`, avec les droits de l'entreprise). Les vues elles-mêmes ne changent pas : on peut toujours les ouvrir.

## Qui perd quoi
Teamleiter et QM : les lignes « LN » et « Stellungnahme » quittent leur file des Anfragen et leur compteur. Ils gardent les vues LN et Notation en lecture. Chefin, master et tout rôle qui peut décider : rien ne change.

## Basculer
`… value || '{"mitteilungen.arten_nur_mit_entscheidung":"an"}'::jsonb …` ; retour : `value - 'mitteilungen.arten_nur_mit_entscheidung'`.
Pas de texte neuf.
