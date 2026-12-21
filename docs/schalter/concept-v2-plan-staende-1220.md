# concept:v2_plan_staende_1220 — V2 · Zeit: Plan in 30 Tagen, veröffentlicht / Entwurf / Annahme getrennt (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_plan_staende_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et** l'écran Zeit (`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN.
Lue par le client seulement (`src/modules/v2/ansicht/zeitluecken1220/planStaende.js`, `planStaendeAn` : « an » strict des deux clés ; toute erreur → AUS).

**Retour** : concept §13.1 l. 934 (13-07) — « 30 jours : capacités par fonction, échéances… ; **distinguer plan publié, projet de plan et hypothèses** ».

**Pourquoi** : `planStaende` (`zeit/genau.js`) existait, mais l'écran Zeit l'appelait toujours sans données (`planStaende([])`) : les trois états n'étaient jamais distingués sur des données réelles.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « Plan in 30 Tagen · getrennt, nie addiert » (lecture seule) :
- le créneau (TT.MM.JJJJ – TT.MM.JJJJ, 30 jours à partir d'aujourd'hui) et combien de ses semaines le Wochenplan a **vraiment** déposées (« k von n Wochen im Wochenplan gelesen ») ; une ligne par semaine : « gelesen · veröffentlicht oder Entwurf: nicht gelesen » ou « nicht gelesen » ;
- les trois états, **séparés, jamais additionnés** : « veröffentlichter Plan », « Planentwurf », « Annahme » — chacun **« nicht gelesen »** avec sa raison, Std. « nicht gemessen ». Jamais un 0.
**Pourquoi « nicht gelesen »** : dans l'app, l'état « envoyé » d'un plan est l'état d'envoi de « Plan senden » (par personne et par semaine). Il n'est pas déposé pour la V2 par le relais du Wochenplan, et le module qui le juge tire des modules interdits à la V2. Aucune source d'hypothèse n'est lue. **BESOIN (COORD3)** : une source lisible côté client, sans paie, de l'état publié / brouillon par Schicht ou par semaine (ex. un dépôt du relais) ; elle se branche sur `planStaende` (`genau.js`) sans autre changement.

**Profil** : jedes Profil mit der Ansicht „plan“ ; ohne Plan-Recht (Mitarbeiter) : nur „keine Berechtigung für den Wochenplan, hier wird nichts angezeigt“. Kein Name, keine ID.

**Empfehlung: an** — la carte ne dit rien d'inventé : elle montre ce qui est lu (les semaines) et nomme ce qui ne l'est pas.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit ni envoyé ; aucun montant ; la paie n'est ni lue ni importée (banc : graphe d'import par le nom).

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219`.

## Ce qui est lu
Les semaines déposées par le relais du Wochenplan (`anschluss/appStand.js`, champ `weeks` : leur lundi seulement). Aucune requête, aucune écriture, aucune migration, aucune porte neuve.

## Standardwerte (valeurs par défaut)
Créneau : 30 jours (le concept) à partir du jour présent (Berlin), relu chaque minute. Aucun seuil, aucune valeur inventée. Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg
Remettre la clé à « aus » : `planStaendeDazu()` rend null — aucun hook, aucun nœud : l'écran Zeit identique **à l'octet** (banc : 8 variantes + semaine déposée, contre la référence calculée dans le même processus, clé absente). `genau.js` et son bloc 30 j ne sont pas touchés.
Retrait complet : supprimer `zeit/planStaende1220.js`, `ansicht/zeitluecken1220/planStaende.js` + `PlanStaende.jsx`, `planStaendeDazu` dans `dazu.js`, le nom importé et l'appel dans `ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitDazu`), la ligne de `pilot/plan.js`.

## Fichiers
`src/modules/v2/zeit/planStaende1220.js` (neuf, voisin de `genau.js` qu’il n’importe pas — garde de zeit-genau-1219 —, non exporté par `zeit/index.js`), `src/modules/v2/ansicht/zeitluecken1220/{planStaende.js,PlanStaende.jsx,dazu.js (ajout)}`, `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (+1 nom importé, +1 appel dans la ligne de montage), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche. `zeit/genau.js` : inchangé.

## Bancs
`src/modules/v2/ansicht/zeitluecken1220/__tests__/plan-staende-1220.test.jsx` (UTC + Europe/Berlin) : clé AUS = octet (référence calculée), identité (toBe), `planStaende([])` inchangé ; AN = carte montée, 0 requête ; trois états séparés, « nicht gelesen » avec raison, jamais 0 ni somme ; semaines du créneau ; Mitarbeiter sans détail ; texte visible ; graphe sans paie.
