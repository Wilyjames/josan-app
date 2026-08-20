# TEST-ULTIME — QUESTIONS À WILFRID

Ce fichier existe parce que **le Wortlaut est en lecture seule pour la
campagne**. Ordre de Wilfrid, 19.08.2026, verbatim :

> « le systeme n a pas le droit de consigner tout seul..il doit se tenir au
> wortlaut »

`docs/ANFORDERUNGEN-WORTLAUT.md` porte **ses** mots et **son** autorité. Un
worker le lit ; il n'y écrit jamais — pas même une question, pas même un
conflit, pas même une phrase de Wilfrid telle qu'il croit l'avoir entendue.
Seule une session qui parle **directement** avec lui y transcrit ses mots.

**Quand le Wortlaut ne répond pas** — trou, contradiction entre deux clauses,
règle que deux écrans lisent différemment — le worker s'arrête sur cette
unité, pose **une ligne ici**, gèle ce qui en dépend, et passe à la suivante.

Une ligne porte : la ou les clauses **citées verbatim**, ce qui est **mesuré
en production**, et les **actions opposées** que la réponse commanderait.
Jamais de recommandation, jamais de branche préférée — c'est précisément
l'arbitrage qui n'appartient pas au système.

| # | sujet | clauses en conflit (verbatim) | mesuré en production | ce que la réponse commande | état | tranché le |
|---|---|---|---|---|---|---|
| Q1 | Überzeit — compteur ou majoration ? | « les heres supplementaire vont tjrs au compteur » (19.08) · n°46 : deux régimes coexistent, `AZK` (au compteur) et `Zuschlag` (payées avec majoration, sans aller au compte) | régime `ÜZ ausbezahlt` employé et porté jusqu'aux portes d'export depuis le n°229 (17.08) | **(a)** le régime `Zuschlag` disparaît → le n°229 doit être RÉTRACTÉ comme le n°223 · **(b)** le régime reste mais n'est réglé chez personne → aucun code ne bouge, seulement vérifier en production qu'aucun Mitarbeiter n'y est réglé | **TRANCHÉ → (a)** · Wortlaut 154 : « les heures supplementaire vont au compteur » · « et sont considerer le moi d apres ». Le régime `Zuschlag` N'EXISTE PLUS ; le report au mois suivant fait partie de la règle. Ligne P0 ouverte à la RETEST-QUEUE. **EXÉCUTÉ le 20.08 — défaut `n°282`.** | 19.08 |
| Q2 | le taux `ÜZ %` et la colonne `ÜZ` du Stundenzettel n'ont plus de sujet | Wortlaut 154 : « les heures supplementaire vont au compteur » · « et sont considerer le moi d apres » — donc plus une heure ne se majore à l'ÜZ · Wortlaut 37 : « aucun montant ne vit en dur » (les taux `ÜZ/NZ/SZ/FZ` restent réglables) | mesuré le 20.08 après le `n°282` : le taux **`ÜZ (Überzeit)` reste réglable** au réglet Konditionen, et le Stundenzettel **imprime toujours** une colonne `ÜZ` et une ligne `UEZ – 25 %` — l'une et l'autre à `—` pour toujours, car plus aucun code n'y écrit une heure. C'est un réglage qui ne commande plus rien, et une colonne qui ne se remplira plus jamais, sur le document remis au Steuerberater | **(a)** retirer le réglage `ÜZ %` ET la colonne `ÜZ` du Stundenzettel/CSV/PDF → le document change de forme pour le Steuerberater · **(b)** garder la colonne à `0,00 €` comme trace du template officiel et retirer seulement le réglage devenu muet · **(c)** tout garder en l'état | **TRANCHÉ → (c)** · Wilfrid, 20.08 : « laisse ». Le taux `ÜZ %` reste au réglet, la colonne `ÜZ` reste au Stundenzettel, au CSV et au PDF — vides pour toujours, et c'est voulu. **Gel LEVÉ, et protection posée** : ce n'est PAS du code mort, personne ne les retire. Wortlaut 155. | 20.08 |

| Q3 | quel numéro de Lohnart DATEV porte quel Zuschlag ? | « Export Lohn idéalement **compatible DATEV** et PDF pour le Steuerberater » (Wortlaut 23) — la seule clause qui parle du fichier ; elle ne nomme aucun numéro. Le code affirme de son côté « numéros de Lohnart **stables** … 8100+ pour les Zuschläge » (`modules/lohn/logic.js` l.573) | mesuré à l'écran le 20.08 (build `index-B2n9kXbV.js`), **même mois, même Mitarbeiter, mêmes euros**, un seul réglage changé : règle `Nachtzuschlag` **active** → `8100 Nachtzuschlag · 8101 Sonntagszuschlag · 8102 Feiertagszuschlag` ; règle `Nachtzuschlag` **désactivée** → `8100 **Sonntags**zuschlag · 8101 **Feiertags**zuschlag`. Le numéro est attribué **dans l'ordre de première apparition** de l'export (`laNext = 8100` puis `laFor(z.name)`), pas par la nature du Zuschlag. Le ledger du 17.08 porte d'ailleurs `8102 = « Überzeit (ÜZ) »` pour ce **même** Mitarbeiter et ce **même** mois — aujourd'hui `8102` = `Feiertagszuschlag`. Les autres numéros du fichier (1000 Grundlohn, 1001–1004 absences, 2000 Abzug) sont, eux, des **constantes** | **(a)** chaque règle de Zuschlag reçoit un numéro de Lohnart **fixe et saisissable** au réglet Konditionen (le plan comptable est celui du Steuerberater — il faut donc ses numéros) · **(b)** le numéro est dérivé du **rang de la règle** dans les réglages (Nacht=8100, Sonntag=8101, Feiertag=8102, Samstag=8103, figés tant que l'ordre ne change pas) → aucun numéro à saisir, mais supprimer ou déplacer une règle décale les suivantes · **(c)** on ne change rien : le `Bezeichnung` porte le nom en clair et c'est lui qui fait foi à l'import | **OUVERT** — sujet **GELÉ** : aucun code touché, aucun déploiement sur la numérotation DATEV | — |

États : `OUVERT`, `TRANCHÉ`.
Une ligne `OUVERT` **gèle** son sujet : aucun code touché, aucun déploiement,
ni par un worker ni à la main.
