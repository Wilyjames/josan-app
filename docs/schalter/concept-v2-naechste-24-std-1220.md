# concept:v2_naechste_24_std_1220 — V2 · Zeit: Nächste 24 Std. (Schichten je Intervall, Bestätigung, Posten, Zeit für Ersatz) (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_naechste_24_std_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et** l'écran Zeit (`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN.
Lue par le client seulement (`src/modules/v2/ansicht/zeitluecken1220/naechste24.js`, `naechste24An` : « an » strict des deux clés ; toute erreur → AUS).

**Retour** : concept §13.1 l. 932 (13-05) — « Prochaines 24 h : heures de départ, confirmations, ressources retenues et délais de secours ; calcul précis par intervalle, selon les temps disponibles ».

**Pourquoi** : `HORIZONTE` (`zeit/zeitachse.js`) nommait l'horizon « 24h » (« je Zeitfenster genau ») sans aucun calcul ni vue : l'écran Zeit ne montrait pas ce qui commence dans les 24 prochaines heures.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « Nächste 24 Std. » (lecture seule) :
- une ligne de synthèse : nombre de Schichten qui touchent la fenêtre [jetzt, jetzt + 24 Std.), combien « bereit », « zu bestätigen », « nicht möglich », les postes encore ouverts, et l'intervalle **réellement lu** (TT.MM.JJJJ HH:MM – TT.MM.JJJJ HH:MM) ;
- une ligne par Schicht, dans l'ordre du temps : son intervalle, « beginnt in x Std. » ou « läuft », « n von m Posten besetzt » (le plan, jamais une proposition), le verdict (le même que Lage et Wochenplan), « Zeit für Ersatz: x Std. bis Beginn » ;
- la partie de la fenêtre qui n'est pas couverte par une semaine déposée : « … : nicht gelesen » (jamais comptée comme vide) ; rien de lu : « Nächste 24 Std. (…): nicht gelesen · keine gelesene Woche enthält dieses Zeitfenster » ;
- **Abfahrt: nicht gelesen** (aucune source de l'app ne porte l'heure de départ par Schicht) · **Vorlauf für Ersatz: nicht festgelegt** (aucune décision métier sur le délai minimal d'un secours). Le temps jusqu'au début, lui, est calculé.
**Calcul par intervalle** (`zeit/naechste24.js`, pur) : la fenêtre est coupée par l'intervalle lu (la semaine montrée, ± 1 jour seulement si la semaine voisine est déposée, comme le calcul `lauf` qui lit J−1 et J+1) ; chaque Schicht garde son propre intervalle.

**Profil** : jedes Profil mit der Ansicht „plan“ ; ohne Plan-Recht (Mitarbeiter) : nur „keine Berechtigung für den Wochenplan, hier wird nichts angezeigt“. Kein Name, keine Baustelle, keine Stadt, keine ID, kein Grund einer Abwesenheit.

**Empfehlung: an** — rien n'est inventé : sans semaine déposée, la carte dit « nicht gelesen ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit ni envoyé ; aucun montant ; la paie n'est ni lue ni importée (banc : graphe d'import par le nom).

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219`.

## Ce qui est lu
Le calcul de la semaine déjà fait pour les autres écrans (`anschluss/echt.js` `lauf`, même cache, même verdict via `anzeigeEcht`) sur l'état déposé par le relais du Wochenplan (`anschluss/appStand.js`). Aucune requête, aucune écriture, aucune migration, aucune porte neuve.

## Standardwerte (valeurs par défaut)
Fenêtre : 24 Std. (1440 minutes, le concept) à partir de la minute présente, relue chaque minute. Aucun seuil inventé : Vorlauf für Ersatz « nicht festgelegt », Abfahrt « nicht gelesen ». Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg
Remettre la clé à « aus » : `naechste24Dazu()` rend null — aucun hook, aucun nœud : l'écran Zeit identique **à l'octet** (banc : 8 variantes contre la référence calculée dans le même processus, clé absente).
Retrait complet : supprimer `zeit/naechste24.js`, `ansicht/zeitluecken1220/naechste24.js` + `Naechste24.jsx`, `naechste24Dazu` dans `dazu.js`, le nom importé et l'appel dans `ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitDazu`), la ligne de `pilot/plan.js`.

## Fichiers
`src/modules/v2/zeit/naechste24.js` (neuf, voisin de `zeitachse.js`, non exporté par `zeit/index.js`), `src/modules/v2/ansicht/zeitluecken1220/{naechste24.js,Naechste24.jsx,dazu.js (ajout)}`, `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (+1 nom importé, +1 appel dans la ligne de montage), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche. `zeit/zeitachse.js` : inchangé (sa liste d'exports est épinglée par des bancs).

## Bancs
`src/modules/v2/ansicht/zeitluecken1220/__tests__/naechste-24-std-1220.test.jsx` (UTC + Europe/Berlin) : clé AUS = octet (8 variantes, référence calculée), identité (toBe) ; AN = carte montée, « nicht gelesen » sans Wochenplan, 0 requête ; calcul par intervalle (couverture ganz / teilweise / nicht gelesen, Schicht en cours, ordre, postes, verdict) ; texte visible (0 id, 0 px, 0 select, dates TT.MM.JJJJ, « Std. ») ; graphe sans paie.
