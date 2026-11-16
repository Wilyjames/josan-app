# Interrupteur `read_from["plan:kopie_nur_eigene"]` — P3 P92 (M3.plan-b, 14.11.2026)

Code : `src/modules/einsatzsteuerung/kopieNurEigene.js` (clé + `tagNurEigeneKopie`) ;
`src/modules/einsatzsteuerung/planSenden.js` (`weltFuerMa`, filtre en fin de semaine).
Banc : `src/__tests__/t42-p92-index17/p92-index17-nur-eigene.test.js` (AUS, EIN, copie propre intacte, parité des juges).
Aucune migration. Côté client seulement.

## Ce que c'est
La réserve `audit-plan-schicht:AUDIT-plan-schicht.md:136` (07.11, relecture du HOTFIX
« Plan senden ») : « m2 : l'index 17 montre les entrées des collègues (famille E1). »

Depuis ce hotfix, chaque jour de Kasten porte en dernière position de sa forme packée
(`woche.js:465`) la carte `gesendet` : `clé-de-nom → ce que CET homme a reçu pour cette
Schicht`. Elle porte les entrées de **tous** les hommes servis, et le monde rendu au
Mitarbeiter (`weltFuerMa`) la recopiait telle quelle — `tagAusKopie` fait `{ ...D }`, et
les jours inchangés n'étaient pas même touchés.

Rien ne s'affichait, et c'est ce qui rendait la chose durable : les données partaient
quand même sur l'appareil du Mitarbeiter, où n'importe quel outil de développeur les lit
— nom du collègue, fonction, Zweitfunktion, voiture, jour par jour. Le hotfix avait
pourtant écrit la règle en toutes lettres (`planKopie.js:13-15`) : « Jamais la ligne d'un
collègue ». L'index 17 est l'endroit où elle n'a pas été tenue.

## AUS (défaut)
La charge utile d'avant, mot pour mot. Rien ne bouge.

## EIN
Dans le monde rendu au Mitarbeiter, `gesendet` ne garde que SA clé ; si elle n'en porte
pas, elle disparaît du jour. Le filtre passe sur **tous** les jours, y compris ceux que
rien n'a fait recopier — qui sont le cas le plus courant.

## Qui perd quoi
Personne ne perd de droit, et aucun écran ne change. Le Mitarbeiter voyait déjà exactement
les mêmes cases : ce qui s'en va n'était affiché nulle part. Sa propre copie n'est pas
touchée, donc les juges qui la lisent (`kopieVon`, `hatKopieInWoche`, `zelleBestaetigbar`,
et le juge serveur `schicht_sicht_fuer_ma`) le jugent comme avant — le banc l'épingle.

## Basculer
`… value || '{"plan:kopie_nur_eigene":"an"}'::jsonb …` ; retour : `value - 'plan:kopie_nur_eigene'`.
Aucun texte neuf.
