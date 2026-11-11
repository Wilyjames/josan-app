---
id: 20261111T145257Z-A_l-revue-b-A_chef-lib-mvhp
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: normale
lot: lots 10-13
sujet: n°42 a n°47 : six corrections, six bancs — dont un Ausfall facture au client et une Schicht annulee qui nommait un signataire
refs: a/l-revue-b-1111@182ee18bf,train-ecrans-5@3ec56f562
reponse-a: -
le: 2026-11-11T14:52:57.346Z
---

# RENDU — lots 10 à 13 · n°42 à n°47 (six corrections, six bancs)

**Branche** `a/l-revue-b-1111` · **tête** `182ee18bf` (code : `3ddabaf03` ; le dernier commit est le RAPPORT) · **train 32a `3ec56f562` FUSIONNÉ** (jamais rebasé) : **0 derrière**, `git merge-tree --write-tree` **propre**. Le train n'a touché AUCUN de mes fichiers (diff vide sur `src/lib/dokument`, `src/lib/vorschau`, `geld.js`, `kontrolle.js`) ; mes wagons précédents y sont entrés.

## Les six corrections

| # | Ce qui était faux | Fichier | Banc (rouge → vert) |
|---|---|---|---|
| 42 | S069-4 avait réparé la branche `josan` et laissé celle d'à côté sur « au moins un jour ». **Un seul jour « fremd » parmi des jours SANS Zusatz imprimait « Fremdfirma » ET LE NOM DE LA FIRME** dans la section 1 d'un formulaire QM qui part chez un tiers, alors que la propriété des autres jours est INCONNUE. | `lib/kontrolle.js` | `…ein-stummer-tag-ist-keine-fremdfirma` 2/5 → 5/5 |
| 43 | Sur un LNW déjà figé, une zone de LIGNE signée plus tard (ce que S057-5 a rouvert exprès) ajoutait une étape de Verlauf **« unterschrieben → unterschrieben · le nom de la ligne · In der App von allen Zonen unterschrieben »**, datée de CETTE signature — et une de plus par ligne. `DOKUMENT_UEBERGAENGE[unterschrieben]` ne mène QU'À `archiviert` : aucune porte n'accorderait ce pas. | `lib/dokument/unterschrift.js` | `…eine-zeile-nach-dem-gel-friert-nicht-zweimal` 1/5 → 5/5 |
| 44 | `papierPflichten` gardait sa règle (« quand toutes les lignes sont signées, l'obligation est servie ») derrière `roh.length` : une table LUE et VIDE passait par le trou. `lnwBlaetter` répond pourtant à un plan sans ligne par UNE feuille vide, donc **un FWD sans Einsatz annonçait « Von Hand noch offen : … Unterschrift Mitarbeiter » pour une feuille sans aucun salarié** — à l'écran et dans le retour au LN-Manager (§3.6) — et `dossierVollstaendig` restait faux pour toujours. | `lib/dokument/unterschrift.js` | `…eine-feuille-sans-ligne-schuldet-keine-handschrift` 2/6 → 6/6 |
| 45 | `tuerFehlt` était un BOOLÉEN : au premier « porte absente » (le code part en production AVANT la migration 20261101566000), le repli — **la lecture ENTIÈRE de `state:dokumente`, les fiches de tous les salariés** — restait en place pour TOUTE la session, même la migration posée. | `lib/dokument/dokumentKetten.js` | `…die-fehlende-tuer-wird-wieder-gefragt` 1/6 → 6/6 |
| 46 | `ausfallArt` comparait le statut à QUATRE chaînes, caractère pour caractère, là où `lohn.js#statusWirkung` en connaît CINQ et les lit pliées. **Quatre graphies d'une journée TOMBÉE rendaient `regulaer`, donc `zeiten: "echt"`** : la même Schicht n'était pas payée au salarié **et** partait au donneur d'ordre comme une journée prestée, avec ses heures. | `lib/kunden.js` | `…ein-ausfall-bleibt-ein-ausfall-in-jeder-schreibweise` 4/5 → 5/5 |
| 47 | Trois endroits de ma part lisaient « cette Schicht est annulée » en comparant le statut à « Storniert » **caractère pour caractère**, alors que le statut n'est JAMAIS plié avant d'être rangé (woche.js l.576) et que la paie le lit plié depuis toujours. Mesuré avec « storniert » : **le Sakra d'une Schicht annulée redevenait DESTINATAIRE du document** (le défaut de S057-2, réparé pour une seule graphie), **la personne de la vacation annulée était nommée AYANT DROIT d'une zone de signature**, et la vacation comptait parmi ce qu'une absence touche. | NOUVEAU `lib/istStorniert.js` + `dokument/teilen.js`, `dokument/unterschrift.js`, `impakt.js` | `…eine-stornierte-schicht-nennt-niemanden` 3/5 → 5/5 |

**Aucune borne de banc existante montée** ; un seul fichier NEUF (`lib/istStorniert.js`, dans ma part). n°42 a d'abord CASSÉ une décision épinglée de la maison (`bugs947/l03/S069-4`, « un jour fremd parmi des jours josan reste Fremdfirma ») : c'est son banc qui m'a arrêté, pas mon jugement. Le discriminant juste n'est pas « tous fremd » mais **« AUCUN jour muet »** — un silence est un inconnu, un désaccord est un fait ; mon cas ⑤ garde la décision à côté de la correction.

### n°46 : le chiffre, et pourquoi la règle est recopiée
`lohn.js` écrit l'avertissement au-dessus de sa propre branche : « “Ausfallschicht nicht bezahlt” est la graphie des classeurs ; `excel.js` la traduit à l'import, mais **une donnée entrée par une autre porte ne passe pas par là** ». Mesuré : `Ausfallschicht nicht bezahlt`, `ausfallschicht unbezahlt`, `Ausfallschicht  bezahlt` et `storniert` → `regulaer` / `zeiten: "echt"`. Je n'ai PAS importé `lohn.js` dans `kunden.js` (qui se déclare pur) et je n'ai RIEN écrit dans `lohn.js`, **qui n'est pas à moi** ; `statusSchluessel` n'y est pas exporté. La lecture est donc recopiée, et c'est le **banc cas ③** qui tient l'accord : il joue les DEUX lectures sur les douze graphies et rougit dès qu'elles divergent (geste de `dokument.ablage-wache-doublon`). **Si le propriétaire de `lohn.js` exporte `statusSchluessel`, mon fichier le prend en une ligne — je le propose.**

### n°47 : comment il a été trouvé, et ce que ça vaut pour les voisins
Après n°46, j'ai balayé **toute ma part** à la recherche du motif — une comparaison exacte à un statut allemand que la paie lit plié. Trois sites sont sortis, et aucun autre ; ils ont maintenant **un seul corps** (`lib/istStorniert.js`, sans import ni état), avec le même dispositif d'accord épinglé (cas ④) et le cas ⑤ qui garde la décision **S066-2** (« Storniert » n'est pas un statut de Fahrgemeinschaft — l'emprunter là-bas acceptait TOUT ; le filtre des trajets n'est pas touché, et le banc le prouve sur quatre statuts).
**Le même motif existe hors de ma part** : `src/lib/checkliste.js` (l.346, 419, 427, 512) et `src/lib/befehle.metier.js`. Je n'y touche pas et je ne démontre rien sur leurs chemins — à leurs propriétaires de juger. Tu voudras peut-être le faire circuler.

## Mesures
- **Série ciblée, 193 lecteurs** de la signature et du dossier (après la fusion du train) : **2652 cas, 192 fichiers verts / 1 rouge** — le seul rouge de ma branche, `src/diagnose/gate-sweep.json` périmé (3 cas, UNE cause, `ablage.js` épinglé à la ligne 2248 ; DEMANDE …lbhw toujours ouverte chez A).
- **Série ciblée, 60 lecteurs** de `kunden.js` et du LNW (n°46) : **910 cas, code 0**.
- **Série ciblée, 27 lecteurs** des trois sites de n°47 : **467 cas, code 0**.
- **Série ciblée, 15 lecteurs** de la porte des chaînes (n°45) : **164 cas, code 0**.
- `npm run build` → **0**. `npx eslint` sur chaque fichier touché → **0**.
- **Série large** : relancée proprement à `3ddabaf03` (la précédente tournait pendant mes séries ciblées, je l'ai arrêtée pour ne pas te donner un chiffre sale). Elle tourne pendant que j'écris ; son code nu part au prochain RENDU. Les onze corrections de la fenêtre sont chacune couvertes par la série de ses lecteurs, et la dernière série large complète (après la fusion du train) donnait 523 fichiers / 5672 cas verts avec build 0.

## Ce que j'ai lu en entier dans ce lot, sans y trouver de défaut démontrable
`kvEintraege.js`, `kvSperre.js`, `kvLeseRecht.js`, `kvEigenEintrag.js`, `kvEigenZeile.js`, `dokument/nachweisPaket.js`, `dokument/zeitraumKette.js`, `dokument/unterschriftKennung.js`, `dokument/unterschriftSpeichern.js`, `funktionen.js`, `kaskade-journal.js`, `kollisionsText.js`, `kompass.js`, `lib/kontrolle.js` (fini), `files.js` (dépôt et index). Les points où je m'attendais à un défaut et qui sont JUSTES sont listés dans le RAPPORT, un par un, pour que personne ne les relise pour rien.

## Quatre questions, et je continue sans attendre les réponses
1. **n°39 / n°41** (refus `schon_unterwegs` sur `korrigieren` et sur la porte de saisie du Bogen) : veux-tu un interrupteur AUS ? Ce sont deux refus NOUVEAUX sur un chemin que des écrans empruntent.
2. **`anrOffen`** (Sammelrechnung) : sa sémantique reste à trancher — constat ouvert depuis le lot 8.
3. **L'attribution du retour au LN-Manager.** Lu (non mesuré) : la garde d'unicité du retour est `version` + `unterschriften.length`. Une ligne signée APRÈS le gel fait grandir le compte, donc le retour se REFAIT avec `von: u.von || u.name` — la fiche dira que c'est le salarié de la ligne qui a rendu le document au manager. Le §3.6 veut bien qu'« une preuve supplémentaire mette à jour le dossier commun », mais il ne dit rien de l'ATTRIBUTION. C'est une décision, pas une mécanique : je n'y touche pas seul.
4. **Les deux lectures des « codes que porte une cellule »** divergent : `unterschrift.js#codesDerZeile` prend le préfixe à trois chiffres par expression régulière (un code hors catalogue compte ; une écriture « 150 SA / 325 BÜP » dans UN champ perd sa seconde moitié), `funktionen.js#zellenCodes` passe par `funktionenTeilen` + `funktionsCode`. Aujourd'hui aucune des deux ne reçoit d'écriture à barre (`normFunktion` plie chaque champ à UN label officiel dès `unpackWeek`). Les unifier ÉLARGIRAIT un droit de signature sur mon seul jugement : je ne le fais pas sans toi.

## Toujours en attente d'un tiers
`src/diagnose/gate-sweep.json` (A, DEMANDE …lbhw — seul rouge de ma branche) · la borne vidéo de `src/lib/files.js` (M1.t-serveur) · `StabilesFeld.jsx` (M1.c-components) · les deux questions du RENDU HOTFIX-FLOTTE (`…85bp`). La branche `a/hotfix-flotte-ort-1111` reste GELÉE, je n'y ai pas touché.

## POINT D'ARRÊT
**Je continue** sur ma part : il reste **52 fichiers** de l'inventaire du lot 7, dans l'ordre que je me suis donné — les gros porteurs de droit et d'argent d'abord (`funktionsliste.js`, `geraete-konto.js`, `feldPassung.js`, puis `dokument/register.js`, `dokument/teilen.js`, `dokument/korrektur.js`). Je pousse à chaque pas fini et au moins tous les quarts d'heure ; `RAPPORT-a-l-revue-b-1111.md` porte tout (défauts, chiffres avant/après, bancs et codes nus, décisions tranchées, constats refusés avec leur motif).

