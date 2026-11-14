# Interrupteur `read_from["statistik.lohnkosten_server"]` — ST-12 côté client (M2.s-wagons37b, train 41, C2b Statistik, 14.11.2026)

Code : `src/modules/statistik/lohnkosten.js` (fin de fichier : `lohnkostenLaden`, `serverZeilenAgregat`, `serverMonate`) ; `src/modules/statistik/useFirmenErgebnisse.js` (la requête `lkQ`).
Banc : `src/__tests__/t41-c2b/st12-lohnkosten-server.test.js`.
Côté serveur : la fonction `lohnkosten_je_baustelle(p_monat text, p_demo boolean)`, droit `personalkosten.select`, rédigée par M1.a3-sql, posée et numérotée par M4. **Ne pas allumer avant que la fonction soit posée** : sous EIN, sans fonction, le serveur refuse et l'écran dit « nicht gemessen ».

## Ce que c'est
Le Lohn par chantier d'un mois venait seulement de la clé `state:lohnkosten` : un agrégat déposé par celui qui a les taux, quand il ouvre la rentabilité. Si personne ne l'avait ouvert, il n'y avait rien. La fonction serveur fait la somme par chantier et par mois sans livrer aucune fiche.

## AUS (défaut)
Comme aujourd'hui : la clé `state:lohnkosten`.

## EIN (mode équipe seulement)
Pour chaque mois regardé (périodes « monat » du Cockpit et de Kosten & Erlöse), l'agrégat du serveur (`summe_ct`, en centimes) remplace celui de la clé. Zéro ligne = « ? » : le mois n'a pas d'agrégat, l'écran dit « nicht gemessen », jamais zéro. Un refus du serveur remonte (erreur de lecture), il ne devient pas « zéro ligne ». Les semaines et l'année gardent la clé.

## Qui perd quoi
Personne. Le profil sans taux voit le Lohn d'un mois même si personne n'a déposé l'agrégat.

## Basculer
`… value || '{"statistik.lohnkosten_server":"an"}'::jsonb …` ; retour : `value - 'statistik.lohnkosten_server'`.
Aucun texte neuf.
