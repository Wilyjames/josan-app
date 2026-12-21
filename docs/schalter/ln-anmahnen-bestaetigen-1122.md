# Interrupteur `ln:anmahnen_bestaetigen_1122` — « Fehlende anmahnen » demande avant d'envoyer (vue LN-Management)

Nuit du 22.11.2026, M8, mesure E2 du lot `l4c-d2` @1a04d3d858 (LAUF 4 D2). Branche `m8/nuit-e2-ln-anmahnen-bestaetigen-1122`, partie de la prod 1b24a72e31.

- Où : `app_config.read_from["ln:anmahnen_bestaetigen_1122"]`. `"an"` = allumé ; absente, autre valeur ou carte illisible : AUS.
- Client seul. Aucune migration, aucun droit, aucune écriture serveur.
- Lecteur : `src/modules/ln/anmahnenBestaetigen.js` (`anmahnenBestaetigenAn`, `anmahnenFreigegeben`), appelé par `useLnManagement.anmahnen` (`src/modules/ln/hooks.js`, ligne `const total = alle.length;` remplacée : le compte de lignes ne bouge pas).

## Le défaut
Le même geste existe deux fois. La vue classique (`src/legacy/App.jsx`, `anmahnen`, ÉCRITURE ⑥) demande « Fehlende LN anmahnen? » avant d'écrire. La vue LN-Management (bouton « ⏰ Fehlende anmahnen », `LnManagementView.jsx`) écrivait tout de suite les App-Mitteilungen dans la boîte de chaque Sakra et de chaque équipe et traçait `sakra_angeschrieben` : un clic distrait envoyait N lettres à N personnes réelles.

## AUS (défaut, livré ainsi)
Le geste d'aujourd'hui, octet pour octet : aucune question, les lettres partent en une seule écriture, une trace `sakra_angeschrieben`, le toast « N Erinnerung(en) gesendet » (ou « Nichts anzumahnen »).

## AN
S'il y a au moins une lettre construite, la boîte de la maison (`lib/frage.js`) demande « Fehlende LN anmahnen? », avec le nombre EXACT de lettres (« N Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team. ») et les chantiers. « Abbrechen » : rien n'est écrit (ni lettre, ni trace, ni toast). « Anmahnen » : exactement le geste d'AUS. Zéro lettre : aucune question, le toast « Nichts anzumahnen » d'hier. Personne ne perd de droit ; un second envoi confirmé repart comme aujourd'hui (pas d'idempotence ajoutée).

## Banc
`src/modules/ln/__tests__/anmahnen-bestaetigen-1122.test.jsx` (le vrai hook ; AUS, autre valeur, carte illisible, AN annulé, AN confirmé, rien à envoyer, fiche). Rouge avant sur 1b24a72e31 : 4/8 (les trois cas AN et la fiche) ; vert après : 8/8.

## Écran
LN-Management, bouton « ⏰ Fehlende anmahnen » (segments « offen » et « zeitraum »).

## Retour arrière
Retirer la valeur : `update public.app_config set value = value - 'ln:anmahnen_bestaetigen_1122' where key = 'read_from';` — effet au prochain relevé de la carte (5 min), sans deploy. Allumage par M4 seul, staging d'abord.
