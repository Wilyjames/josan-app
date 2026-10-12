# Les lecteurs du planning · carte pour la phase F et l'oracle

Branche `lauf4-lecteurs-plan`, socle 9ca2f1ef2. Sortie : `LAUF-4/LESER-DES-PLANS.jsonl`, 30 lignes JSON valides (18 lecteurs SQL, 7 côté client, 4 gardes, et la liste de ce qui n'est gardé par personne). Lecture seule, aucune base.

LE PARTAGE QUI COMMANDE TOUT, et c'est la première chose à lire si un écart de date ressurgit : le SQL lit les COLONNES (`plan_wochen.monday`, `schichten.datum`), le client lit `kopf.monday`, c'est-à-dire le JSON de la semaine. Un décalage des colonnes ne touche donc pas l'écran, ce qui s'est mesuré du 10 au 12.10 : le planning montrait les bons jours pendant que la KW, la paie et la facturation se trompaient. Donc un écart VU À L'ÉCRAN ne vient pas de ces colonnes, et il faut le chercher dans la forme date seule (`BEFUNDE-101-PAARE.jsonl`).

DIX-HUIT LECTEURS SQL, quatre de plus que les quatorze que nommait K14.md : s'y ajoutent `schicht_version_erhoehen` (toute correction de la colonne est un changement matériel, donc les Bestätigungen déjà données retombent non vertes, au décalage comme à sa réparation), `schicht_version_sync` (le journal garde le mauvais jour), la famille de droit `datum` de `pruefe_spalten_rechte`, et mon propre `plan_datum_befund`, le seul lecteur dont le métier est de voir l'écart.

DEUX SEULS LECTEURS CLIENTS DE LA COLONNE, et il faut les connaître : `rowsToWeek` (planung.js:312), le chemin de secours, qui RECOPIE le décalage dans une semaine entière, et `listWeeksTables` (planung.js:517), dont l'ordre ne mentit que si la réparation est PARTIELLE. Les 351 autres lecteurs de `.monday` passent par le JSON et sont à l'abri par construction ; ils sont déclarés par famille avec leurs représentants, pas un par un, et la raison est écrite dans le fichier.

CE QUI N'A AUCUN GARDIEN, et c'est le cœur de la carte : douze lecteurs, dont les trois textes d'avis et le titre des fils de chat, qui sont FIGÉS une fois écrits et qu'aucune correction ultérieure ne répare ; `buero_tag_nicht_doppelt`, qui laisserait passer le vrai double jour payé ; `presence_genehmigt_pruefen` ; `zuweisung_verbuchung` ; `ln_anfordern` et la période d'un LN ; et côté client `rowsToWeek` et le jour de semaine du Cockpit. `w532-k14-pruefen` prouve que la COLONNE est juste, jamais qu'un lecteur en tire la bonne conclusion, et `db-test.mjs` écrit lui-même les dates qu'il relit, donc il ne peut pas voir une colonne faussée par un autre écrivain.

UN FAIT À SIGNALER AU PASSAGE, mesuré sur ce socle : `dates.js` n'a pas `berlinTag` et `weekIndexForDate` (woche.js:991) est encore la forme d'avant le correctif. Le `8a812b0ef` du lot K12 n'est PAS posé. Tant qu'il ne l'est pas, un lundi en date seule fait perdre la semaine du jour au petit matin, et le banc `befunde-07` le dit dans les deux sens.

L'ORDRE DE LECTURE est écrit dans la dernière ligne du JSONL : lancer d'abord `w532-k14-pruefen` sur le monde, puis conclure selon qu'il rend les colonnes justes ou fausses.
