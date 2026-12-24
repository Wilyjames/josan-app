# lohn:abwesend_sofort_1224 — krank ou en congé : la Schicht ne compte plus tout de suite

**Clé** : `read_from["lohn:abwesend_sofort_1224"] = "an"` — **livrée AUS** (absente). Clé CLIENT et SERVEUR (somme des Lohnkosten). Migration `20261224015400`, et la fonction `lohnkosten-rechnen` redéployée.

**Le défaut** : une Schicht confirmée, un jour où la personne a une absence accordée, restait payée comme travail tant que personne n'ouvrait le Wochenplan de cette semaine. Le serveur corrige toutes les 15 minutes, mais seulement les Schichten pas encore commencées. Une maladie déclarée le matin même restait donc comptée ce jour-là, dès la fin de la Schicht. Dès le lendemain, une Schicht sans constat ni pointage n'est de toute façon pas payée (règle D2) : l'écart ne vivait qu'un jour, et disparaissait sans explication.

**Ce que fait la clé** : le Lohn (Lohn-Monat, Nachweis, AZK, clôture, Statistik, Wily) et « Stunden » du Mitarbeiter lisent l'absence dans les Anträge. Le résultat est le même avant et après l'ouverture du Wochenplan. Rien n'est écrit.

**Règles**
- Compte : Krank, Urlaub et « abwesend » accordés. Un Urlaub que l'Einsatzleitung n'a pas libéré ne retire rien.
- Une Schicht dont le travail est prouvé reste payée : constatée « durchgeführt », ou Istzeit freigegeben. L'alerte Krank demande alors la réponse, comme avant. Ouvrir le Wochenplan ne la retire plus non plus.
- Un mois clos ne change jamais. Si les clôtures ne sont pas lues, rien ne change.
- Une Schicht à venir reste « geplant » chez le Mitarbeiter.
- L'avis à l'Einsatzleitung et le Planungs-Fall naissent comme avant, à l'ouverture du Wochenplan ou par le serveur.

**Exemple** (inventé) : 15 € de l'heure, trois Schichten de 8 h, la troisième un jour Krank. Le soir de ce jour, avant : 360 €. Avec la clé : 240 €, plus le jour Krank.

**Rückweg** : « aus » ou absente → le calcul d'avant.

**Empfehlung : an.**

**Banc** : `src/modules/lohn/__tests__/abwesend-sofort-1224.test.js`.
