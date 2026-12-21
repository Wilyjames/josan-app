# concept:v2_wissen_am_1220 — V2 · Zeit: Passé in zwei Lesungen, „damals gewusst“ und „heute bekannt“ (echte Daten) (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_wissen_am_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et** l'écran Zeit
(`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN. Lue par le client seulement (`src/modules/v2/ansicht/zeitluecken1220/wissenAm.js`,
`wissenAmAn` : « an » strict des deux clés).

**Retour** : concept §13.1 l. 930 (13-01) « Passé : ce que l'on savait à l'époque + corrections connues depuis ; conserver les deux lectures » et
§13.2 l. 941 (13-13) « une correction tardive change le résultat du lundi sans changer ce que l'on savait lundi matin ».

**Pourquoi** : le moteur (`zeit/zeitachse.js` `wissenAm`, `gedaechtnis/nachspielen.js`) existait, mais aucun écran ne montrait les deux lectures.
Sans la clé, l'écran Zeit ne dit rien du passé des Wochenwerte.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « Passé: damals gewusst, heute bekannt » (lecture seule). Le Chef choisit
« Vor 7 / 14 / 28 Tagen » (boutons). Pour chaque valeur hebdomadaire de la chaîne (Glied, Woche, Std.) : « damals » (ce que la base avait déjà reçu à cette date,
en heure de Berlin) et « heute ». Règle : la base réécrit la date d'écriture à chaque correction ; une valeur écrite avant la Bezugszeit n'a donc pas changé depuis
(damals = heute) ; une valeur écrite après est neuve ou corrigée : « damals: nicht gelesen » (jamais reconstruite, jamais 0). Nouveau fichier `zeit/lesungen1220.js` (zeitachse.js reste inchangé à l'octet ; zeit/index.js n'exporte rien de plus) :
`zweiLesungen` (les deux lectures + les corrections reçues après, à part, et la preuve que « damals » ne dépend d'aucun fait reçu après).
**Rien n'est lu** pour : le journal des corrections (« Frühere Werte vor einer Korrektur: nicht gelesen » — la table des corrections n'est lisible que par le
service ; une lecture client demande une migration, non écrite ici), un Mitarbeiter (« Keine Berechtigung », aucune requête).

**Profil** : Geschäftsführung und Administrator (Recht sonder.vollzugriff ; ohne Rollentabelle: chefin, master). Mitarbeiter, Lohn und alle anderen Profile: es wird nichts gelesen.

**Empfehlung: an** — zusammen mit `concept:v2_echte_daten_1217` : le concept demande de conserver les deux lectures du passé ; la carte ne montre que ce que la base a gardé.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit, réservé ni annulé ; aucun montant, aucun motif d'absence, aucun nom, aucune ville, aucun id ;
la paie n'est ni lue ni importée (banc : graphe d'import parcouru par le nom).

## À allumer avec
`concept:v2_echte_daten_1217` (monde réel), `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219`. Seul : aucun effet visible.

## Ce qui est lu (SELECT seul, aucune migration, aucune porte neuve)

| Source | Champs | Règle |
|---|---|---|
| RPC `zwilling_kette_woche_lesen` (existante, 20261213730200, déjà lue par le Leitstand) | montag, glied, stunden, geschrieben_am | 12 dernières semaines et à venir. Réponse en erreur, sans tableau, exception ou porte vide → « Wochenwerte: nicht gelesen » |

## Standardwerte (valeurs par défaut)
Bezugszeit proposée : 7 Tage zurück (autres boutons : 14 et 28) — `TAGE_ZURUECK`, `STANDARD_TAGE` dans `wissenAm.js` ; ce ne sont pas des seuils métier, seulement des points de vue. Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg
Remettre la clé à « aus » : `wissenAmDazu()` rend null — aucun hook, aucune requête, aucun nœud : l'écran Zeit identique **à l'octet** (banc). En base : rien n'a été écrit, aucune migration, rien à défaire.
Retrait complet : supprimer `ansicht/zeitluecken1220/` (wissenAm*), la ligne d'import et la ligne de montage dans `ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitDazu`), `zeit/lesungen1220.js`.

## Fichiers
`src/modules/v2/zeit/lesungen1220.js` (neuf : `zweiLesungen`), `src/modules/v2/ansicht/zeitluecken1220/{wissenAm.js,WissenAm.jsx,WissenAmHost.jsx,dazu.js}`,
`src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (2 lignes), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche.

## Bancs
`src/modules/v2/ansicht/zeitluecken1220/__tests__/wissen-am-1220.test.jsx` (UTC + Europe/Berlin) : clé AUS = octet ; AN = deux lectures, « nicht gelesen » ; Mitarbeiter sans requête ; aucune écriture appelée ; graphe sans paie.
