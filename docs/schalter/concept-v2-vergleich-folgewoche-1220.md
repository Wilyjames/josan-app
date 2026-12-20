# concept:v2_vergleich_folgewoche_1220 — V2 · Zeit: Folgewoche, letzte vollständige Lesung und Variante als Annahme (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_vergleich_folgewoche_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et** l'écran Zeit
(`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN. Lue par le client seulement (`src/modules/v2/ansicht/zeitluecken1220/folgewoche.js`, `folgewocheAn` : « an » strict des deux clés).

**Retour** : concept §13.6 l. 984 — 13-40 « Comparateur : dernière lecture complète datée, encore utilisable, relecture proposée ; états de lecture distingués » ;
13-41 « Variante dépendante = hypothèse ; son application attend les données indispensables ».

**Pourquoi** : `naechsteWoche` (`zeit/zeitachse.js`) existait sans appelant V2 : aucun écran ne disait si la semaine suivante était lue, ni ce que valait la dernière lecture.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « Folgewoche · Lesung und Variante » (lecture seule, aucun bouton qui agit) :
- l'état de lecture de la semaine qui suit la semaine montrée : « gelesen · Stand TT.MM.JJJJ hh:mm » ou « nicht gelesen · Grund: nicht gelesen » ;
- si elle n'est pas lue : la **dernière lecture complète** de la session, datée, avec son périmètre (« Woche TT.MM.JJJJ–TT.MM.JJJJ »), sinon « Keine vollständige Lesung in dieser Sitzung » ;
- « encore utilisable » : « noch verwendbar bis … » / « abgelaufen seit … » **seulement** avec une durée de validité décidée par le métier (table `maxalter`, clé `concept:v2_maxalter_1219`) ;
  sinon « Gültigkeitsdauer für den Wochenplan nicht festgelegt » (jamais une durée inventée) ;
- la **relecture proposée** : « Relesen vorgeschlagen: den Wochenplan liest die App beim Öffnen der Woche » (le V2 ne lit pas le Wochenplan lui-même) ;
- la **variante dépendante** : « Variante nur als Annahme ansehbar, Anwendung wartet » tant que la Folgewoche n'est pas lue ; « anwendbar » quand elle l'est ;
- sans droit sur le plan : « kein Zugriff », aucune date, aucun périmètre ; droits non lus : « nicht gelesen ».
**Ce que le relais de l'app ne dit pas** : « en chargement », « erreur », « non publiée », « lue sans ligne » — ces états ne sont donc **pas** distingués (écrits « nicht gelesen », Grund
« nicht gelesen », jamais inventés). Les deux états observables sont « kein Zugriff » (droit) et « gelesen » (semaine déposée). Pour distinguer les autres, l'hôte du Wochenplan de l'app (fichier épinglé, hors V2) devrait déposer l'état de chargement : non fait ici.

**Cette clé ne touche NI le module `v2/vergleich` NI sa clé** (qui reste AUS par décision du Chef) : la carte se monte dans l'écran Zeit ; le banc prouve qu'aucun fichier de `v2/vergleich` n'est atteint.

**Profil** : jedes Profil mit der Ansicht „plan“ ; ein Mitarbeiter sieht nur „kein Zugriff“ (kein Datum, keine fremde Angabe). Lohn und alle anderen Profile ohne Plan-Recht: nichts.

**Empfehlung: an** — zusammen mit `concept:v2_echte_daten_1217` ; sans `concept:v2_maxalter_1219` la carte dit honnêtement « Gültigkeitsdauer … nicht festgelegt ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit, réservé ni annulé ; aucun montant, aucun motif d'absence (seulement « Abwesend » ailleurs), aucun nom, aucune ville, aucun id ;
la paie n'est ni lue ni importée (banc : graphe d'import parcouru par le nom).

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` ; facultatif : `concept:v2_maxalter_1219` (durée de validité).

## Ce qui est lu
L'état que le relais du Wochenplan a **déjà** déposé (`anschluss/appStand.js` : `weeks`, l'heure de dépôt) et le droit de lecture (`anschluss/leserHook.js`). Aucune lecture réseau, aucune requête, aucune migration, aucune écriture.
La « dernière lecture complète » est une mémoire de la **session** (module, rien n'est persisté) ; elle n'est alimentée que par une Folgewoche réellement déposée.

## Standardwerte (valeurs par défaut)
Aucune valeur inventée : la durée de validité vient de la table `maxalter` (`anschluss/maxAlter.js`, décision métier) ou reste « nicht festgelegt » ; l'heure de jugement avance d'une minute à la fois. Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg
Remettre la clé à « aus » : `folgewocheDazu()` rend null — aucun hook, aucun nœud : l'écran Zeit identique **à l'octet** (banc). En base : rien n'a été écrit, aucune migration, rien à défaire.
Retrait complet : supprimer `ansicht/zeitluecken1220/folgewoche.js` + `Folgewoche.jsx`, `folgewocheDazu` dans `dazu.js`, le montage dans `ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitDazu`).

## Fichiers
`src/modules/v2/ansicht/zeitluecken1220/{folgewoche.js,Folgewoche.jsx,dazu.js (ajout)}`, `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (+1 import étendu, +1 montage), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche.
`zeit/zeitachse.js` : **inchangé** (la fonction `naechsteWoche` est appelée telle quelle).

## Bancs
`src/modules/v2/ansicht/zeitluecken1220/__tests__/folgewoche-1220.test.jsx` (UTC + Europe/Berlin) : clé AUS = octet (8 variantes) ; AN = carte montée, 0 requête ; modèle (gelesen, pas de lecture, lecture en mémoire, verwendbar/abgelaufen/nicht festgelegt, kein Zugriff, pas de semaine) ; mémoire de session ; texte visible ; graphe sans paie ni `v2/vergleich`.
