# Dynamische Einsatzsteuerung 360° — concept optimisé
### 14.08.2026 · révision du concept de le propriétaire à la lumière de l'app réelle

> **Statut de ce document.** Ce n'est PAS le Wortlaut. Le texte de le propriétaire du 14.08
> reste l'exigence ; ce document ne fait que dire, pour chacun de ses points, ce que
> l'app sait déjà faire, ce qui coûterait cher pour rien, et ce qui doit changer de
> forme pour tenir dans cette application-ci. Si ce concept doit faire foi, il entre
> mot pour mot dans `docs/ANFORDERUNGEN-WORTLAUT.md` — pas ici.
>
> **Rien n'est implémenté.** Aucun fichier de `src/` n'a été touché.

---

## 0. Ce que j'ai mesuré avant d'écrire

Sept faits qui commandent tout le reste. Chacun est vérifiable au fichier indiqué.

**① L'assistant existe déjà, et il est bon.**
`src/lib/planungsAssistent.js` — 248 lignes, pur, testé. Il tient déjà : les exclusions
dures (déjà planifié · absent · en formation · « nein » · documents bloqués), le
filtre par Schein (`FUNKTION_SCHEIN`, l. 89), un score pondéré nommé (`GEWICHT`,
l. 135), et — le plus rare — un **rapport de transparence** : `kandidatenBefund`
(l. 232) dit combien de gens il a écartés, lesquels restent en réserve, et si le
fichier des Scheine est simplement muet. Beaucoup de ce que demande le §2 du concept
est là ; il est enfermé dans un scalaire.

**② L'Einsatzplanung est le seul module encore dans le monolithe.**
`src/legacy/App.jsx` — 7 709 lignes. La semaine est **un seul objet KV**
(`plan:week:<tag>`), écrite d'un bloc par `writeWeek`. La commande `schichtAendern`
le déclare elle-même (`src/lib/befehle.metier.js:44`). Le centre du cockpit rêvé est
donc la partie la moins modulaire de l'app. Les 25 autres modules ont, eux,
`logic.js` + `repository.js` + tests.

**③ Une Schicht désigne les gens par leur NOM, pas par leur ID.**
`week.blocks[bi].pers[pi].perDay[d].gemeldet` contient une chaîne. Tout croisement
360° (Unterkunft par `maId`, Fahrzeug par `mitarbeiterId`, Notation par `maId`)
passe par `maByName`. Deux homonymes, une orthographe corrigée, et le cockpit
attribue en silence un coût, un lit et une note à la mauvaise personne.

**④ Les distances réelles existent — mais elles sont lentes.**
`src/lib/geo.js` : `distanceKm` (l. 69) géocode via Nominatim/Photon puis route via
OSRM, avec cache KV. Une pause de **1 100 ms** est imposée entre deux géocodages
(l. 6). Ce qui est SYNCHRONE, et donc utilisable pendant qu'on planifie, c'est
`naehe()` (l. 85) : trois paliers PLZ — `nah` +40, `mittel` +15, `fern` −8. Il n'y a
aujourd'hui **aucun kilomètre affichable en temps réel**.

**⑤ Le carburant se calcule à la semaine, à la main, et grossièrement.**
`calcFuelWeek` (`src/lib/geld.js:124`) : somme des trajets aller-retour des seuls
Einsätze cochés « mit Auto », × `sd.verbrauch` (une consommation d'ENTREPRISE,
pas celle du véhicule) × `sd.preis`. Il compte ses échecs (`fails`) — honnête. Mais
c'est une estimation de semaine déclenchée par un bouton, pas une prévision de
Schicht.

**⑥ Il y a DEUX notes, et l'assistant lit la mauvaise.**
Le module Notation tient une note 0–100 événementielle, transparente au sens de
l'art. 22 RGPD, avec barème réglable qui ne réécrit pas le passé, et la règle
Schuldfrage (`src/modules/notation/logic.js:1-70, 149, 183`).
L'assistant, lui, score avec `stammdaten.noten[maId]` — l'ancienne **★ manuelle
0–5**, pondérée × 8 (`App.jsx:2107` → `planungsAssistent.js:154`). La garantie du
§13 du concept est donc vide aujourd'hui : la note qui pilote la planification est
celle que n'importe qui peut baisser sans trace.

**⑦ Le magasin des « cas » existe déjà — vide.**
`state:planungsfaelle` est déclaré dans la sauvegarde (`src/lib/backup.js:21,93`),
dans la démo globale et dans la cascade Baustelle. **Aucun écran ne l'écrit.** Le
§10 du concept a donc son conteneur, et pas son contenu.

Et le socle transversal est déjà posé : registre des dix moteurs
(`src/lib/dienste.js:106`), invalidation ciblée (l. 77), bus d'écritures
(`storage.js:99`), compare-and-swap avec 10 reprises (l. 271), analyse d'impact
(`src/lib/impakt.js`), regroupement des alertes (`src/lib/aktionen.js`),
efficacité véhicule (`src/modules/fuhrpark/effizienz.js`), Aufgaben auto-proposées
(`src/modules/todo/logic.js`, en-tête).

---

## 1. Verdict en une page

**Ce qui tient tel quel** : §3 (tous les Abteilungen participent), §4 (une action =
recalcul immédiat), §5 (simulation), §9 (Aufgaben automatiques), §10 (chaque
Abteilung répond dans le cas), §14 (boucle de retour), §16 (stratégie réglable par
la direction), §18 (les trois questions).

**Ce qui casse tel qu'écrit** : §2 (onze scores /100), §11 et §12 (coûts et
consommation au kilomètre), §17 (optimiser toute la semaine), §5 dans sa
mécanique d'application, §1 dans sa forme à trois colonnes, §6 (dix cerveaux).

**Ce qui manque totalement** : la question « **est-ce que je le sais seulement ?** »,
le passage du nom à l'identifiant, la matrice des distances, la protection des
personnes notées, et la maîtrise du bruit (notifications, confirmations remises à
zéro) quand on applique vingt changements d'un coup.

---

## 2. Les douze corrections structurelles

### C1 — Les trois questions ne sont pas un slogan : ce sont trois couches qui ne doivent JAMAIS se mélanger

Le §18 énonce la bonne architecture sans le dire. Elle doit devenir la règle de
construction :

| | Question | Nature | Effet | Qui peut la changer |
|---|---|---|---|---|
| **A** | Darf ich das? | **Interdit** — loi, Schein, document, absence | bloque l'écriture | personne (règle métier) |
| **B** | Ist es sinnvoll? | **Avertissement** — ArbZG, Ruhezeit, lit manquant, charge | n'empêche rien, exige un motif | personne |
| **C** | Gibt es eine bessere Lösung? | **Préférence** — coût, distance, carburant, continuité | propose, l'humain clique | la Geschäftsführung (§16) |

**La règle qui en découle, et qui est la plus importante du document :**

> **Le cockpit n'a pas le droit d'afficher un feu vert que le point d'écriture
> refuse.** Une seule fonction répond à A, et elle est appelée par l'écran ET par
> l'écriture.

Ce n'est pas de la théorie : l'app a déjà vécu la panne exacte. Audit du 06.08,
JOSAN-P1-022 (`planungsAssistent.js:184-196`) — l'assistant classait n° 1 un
Mitarbeiter que `setP` refusait aussitôt. « La machine se contredisait elle-même à
un clic d'intervalle. » Un cockpit 360° multiplie par dix le nombre d'endroits où
cette contradiction peut renaître.

Conséquence concrète : `Teamqualität 91/100` (§1) est inacceptable telle quelle,
parce qu'elle additionne un blocage légal et une préférence de confort dans le même
nombre. Le cockpit doit afficher **deux lignes séparées** : ce qui interdit, ce qui
gêne.

### C2 — Supprimer les onze notes /100. Afficher le FAIT, puis le poids qu'il pèse

Le §2 propose onze dimensions normalisées. Trois objections, dans l'ordre de gravité :

1. **Invérifiable.** « Nähe 96/100 » ne se conteste pas. « 18 km · +14 € Kraftstoff »
   se vérifie sur une carte et sur une facture. L'app a déjà payé cher les nombres
   sans producteur.
2. **Faux quand la donnée manque.** Une normalisation transforme un trou en zéro ou
   en cent. « Unterkunft 100/100 » pour quelqu'un dont on ignore l'adresse, c'est un
   mensonge poli.
3. **Inutile.** `kandidatScore` est **déjà** une somme de termes nommés. Il suffit
   qu'elle rende ses termes au lieu de leur total.

**Forme retenue** — un agrégat, six faits, et l'aveu de ce qu'on ignore :

```
Emmanuel Kambou                                    Eignung 94   (n° 1 sur 7)
─────────────────────────────────────────────────────────────────────────
✅ Schein 150 SA          gültig bis 12.03.2027              +60
✅ hat sich gemeldet      „plus" am 18.08                    +100
🚗 Entfernung             18 km (Route)                       +40
💶 Satz                   28,50 €/h in dieser Funktion        −17
📅 Monat                  24 h von 80 h                       −29
⭐ Zuverlässigkeit        89/100 (Notation)                   +7
❓ Unterkunft             Adresse fehlt — nicht beurteilbar     —
```

La ligne `❓` est la plus utile de toutes. Elle ne compte pas dans le score, elle
n'est ni 0 ni 100 : elle dit « je ne sais pas », et c'est exactement ce qui manque
à l'app quand elle se trompe avec assurance.

### C3 — Une quatrième question : « Weiß ich es überhaupt? »

Le §18 en pose trois. Le mode de panne dominant de cette application, mesuré défaut
après défaut sur cent cinquante scénarios, n'est aucune des trois : c'est **un
résultat sûr de lui produit à partir d'une donnée absente**. Les Scheine ne sont pas
tous saisis (le code le dit lui-même, `planungsAssistent.js:72-79`). Les adresses ne
sont pas toutes géocodables (`calcFuelWeek` compte ses `fails`). La consommation est
une moyenne d'entreprise.

**Chaque nombre du cockpit porte donc un état de donnée :**

- **gemessen** — vient d'un fait enregistré (facture, check-in, Beleg)
- **berechnet** — dérivé de faits enregistrés (Lohn selon le contrat, km selon OSRM)
- **geschätzt** — dérivé d'une moyenne (consommation d'entreprise, Zuschlag prévu)
- **unbekannt** — affiché « — », jamais 0, et jamais compté dans un total

Et la règle qui va avec : **un total qui contient un `unbekannt` le dit.**
« Gesamtkosten ca. 274 € (ohne Unterkunft — Adresse fehlt) », pas « 274 € ».

### C4 — L'assistant doit lire la note du module Notation, pas l'étoile manuelle

Constat ⑥. Tant que le score de planification est piloté par `stammdaten.noten`
(★ 0–5, modifiable sans trace, sans événement, sans barème), tout le §13 est
décoratif : la garantie « Schuldfrage offen ne baisse pas la note » protège un
chiffre que la planification n'utilise pas.

**Décision demandée** : la dimension « Arbeitsqualität » du §2, c'est
`zuverlaessigkeitWert()` du module Notation — 0–100, événementielle, réglable,
réversible. L'étoile manuelle, soit elle disparaît du score et redevient une opinion
affichée à part, soit elle devient elle-même un événement de notation
(`quelle: "manuell"`) avec auteur et motif. Les deux à la fois, jamais.

Et le §13 gagne une précision qu'il n'a pas : le cockpit signale
`⚠️ Offene Stellungnahme` **sans dire de quoi il s'agit**. Le motif d'une
Stellungnahme est un dossier, pas une étiquette qu'on promène dans un écran de
planification.

### C5 — « Echtzeit » ne veut pas dire « tout recalculer ». Un contexte, chargé une fois

Le §4 veut qu'un déplacement recalcule tout instantanément. Avec le magasin réel
(blobs KV, `sGet` = réseau + `JSON.parse`), une réaction qui relit les magasins à
chaque geste rendrait la planification inutilisable — et déclencherait la garde
anti-écho de `storage.js` (l. 126-138), qui existe précisément parce que des
relectures pendant la saisie effaçaient ce que les gens tapaient.

**Le Planungskontext** — un objet chargé UNE fois par semaine ouverte, gardé en
mémoire, contenant : Stammdaten · Qualifikationen · absences · Schulungen · notes
Notation · charges mois/semaine · véhicules · Unterkunft-Belegungen · matrice des
distances · barème Lohn · stratégie en vigueur.

**Trois règles absolues :**

1. Le cockpit est une **fonction pure** `befund(kontext, wocheEntwurf) → Befund`.
   Un glisser-déposer recalcule en mémoire, en millisecondes, **sans une seule
   entrée-sortie**.
2. Ce qui exige du réseau (km d'une Baustelle jamais géocodée) s'affiche
   « wird berechnet », jamais un zéro, jamais une valeur d'à-côté.
3. Le contexte se rafraîchit par l'invalidation ciblée déjà en place
   (`invalidierungsDienst`, `dienste.js:77`) et par le bus d'écritures
   (`storage.js:99`) — jamais par un minuteur qui relit tout.

Bénéfice non prévu par le concept : cette fonction pure est **testable au banc**,
comme `planungsAssistent.js` l'est devenu. Sans elle, le cockpit serait la plus
grosse surface non testable de l'app.

### C6 — La matrice des distances est un prérequis, pas un détail

Les §11, §12 et §17 promettent « 12 km entfernt », « 327 km réductibles »,
« coût/km ». Aujourd'hui, en synchrone, l'app ne connaît que `nah / mittel / fern`.
Écrire ces concepts sans la matrice, c'est décider d'afficher des nombres inventés.

**À prévoir :** une matrice `Startadresse Mitarbeiter × Baustelle` (et
`Baustelle × Baustelle` pour les Fahrgemeinschaften), remplie en tâche de fond au
rythme que Nominatim tolère (1 appel/1,1 s), stockée dans son propre magasin,
invalidée quand une adresse change. Le cockpit ne lit QUE la matrice. Une case
absente n'est pas une distance nulle : c'est un `unbekannt` (C3).

Ordre de grandeur, à vérifier sur les vrais effectifs : 71 Mitarbeiter × ~30
Baustellen actives ≈ 2 100 paires ≈ 40 minutes de remplissage initial, puis presque
rien. C'est acceptable **une fois**. Ce n'est pas acceptable à chaque ouverture
d'écran — d'où le magasin persistant.

### C7 — La simulation ne s'applique pas en écrasant la semaine. Elle rejoue des ACTES

Le §5 est juste sur le fond, et l'app y est architecturalement favorable : une
semaine est un objet JSON, on peut le cloner en mémoire et calculer contre la copie
sans rien écrire. Le danger n'est pas la simulation — c'est **son application**.

Une simulation dure vingt minutes. Pendant ce temps, un autre planificateur touche la
même semaine. Si « Simulation übernehmen » écrit l'objet simulé, il **écrase en
silence** tout le travail des autres — le bug exact que le compare-and-swap et la
file par clé ont été écrits pour tuer (`storage.js:238-293`, mesuré : « sur cinq
enregistrements lancés en même temps, un seul survivait »).

**Forme retenue :** la simulation n'est pas une copie de la semaine, c'est une
**liste d'actes nommés** (`{acte: "schichtAendern", …}`). « Übernehmen » les rejoue
un par un par le chemin normal des commandes — droits, vérifications, impacts,
Verlauf, notifications — et rend un compte rendu :

```
18 Änderungen übernommen · 2 nicht mehr möglich
  ✗ David → Mannheim 24.08 : inzwischen im Urlaub (genehmigt 14.08 11:20)
  ✗ Lili → Frankfurt 19.08 : Schicht wurde von Anna gelöscht
```

**Ce que la simulation ne fait JAMAIS**, à écrire noir sur blanc dans le concept :
elle n'envoie aucune notification, ne remet aucune Bestätigung à zéro, ne réserve
aucun lit, ne crée aucun Fall, ne touche à aucune Tank-Anfrage. Elle est affichée en
permanence comme simulation, et elle expire.

### C8 — Appliquer vingt changements, c'est déclencher une tempête. À prévoir dès le concept

Conséquence directe du §5 et du §17, absente du concept. Aujourd'hui, déplacer une
personne réveille les confirmations (`schichtAendern.auswirkungen`,
`befehle.metier.js:58`) et envoie « Neue Schicht zugewiesen » (`setP`). Vingt
déplacements d'un coup, ce sont potentiellement quarante cloches et trente
confirmations annulées le même soir — et le lendemain, les gens cessent de lire les
cloches.

**Règle :** l'application d'un lot produit **un** message par Mitarbeiter concerné
(« 3 Änderungen an deiner Woche vom 18.–24.08 »), pas un par changement. L'outil
existe : `meldungenGruppieren` (`src/lib/aktionen.js:33`), écrit pour ça — « une
cloche par fait, c'est un compteur qui monte et que plus personne ne regarde ».

Et le corollaire, qui appartient au §17 : un lot d'optimisation ne doit **jamais**
toucher une Schicht déjà bestätigt sans que le gain soit affiché à côté du coût
humain — « 4 € économisés, 6 confirmations à refaire » n'est pas une optimisation.

### C9 — Le Fall (§10) est bon. Il lui manque sa condition de fermeture

Le §10 est la meilleure idée du concept : c'est ce qui transforme un tableau de bord
en organisation. Le magasin existe déjà (constat ⑦). Ce qui manque, c'est la règle
qui empêche le système de devenir une messagerie de plus :

> **Un Fall se ferme quand le FAIT change, pas quand quelqu'un clique « erledigt ».**

Le cas « Unterkunft fehlt · Mannheim · 24.08 · 2 Mitarbeiter » se ferme quand il
existe une Belegung couvrant ces deux personnes à ces dates. Pas avant, même si le
gestionnaire a répondu « c'est réservé ». C'est exactement la doctrine déjà écrite
pour les notifications (`aktionen.js:11-13`) : « la notification disparaît quand le
problème est RÉSOLU — pas quand elle a été lue ».

Et sa jumelle : **le Fall a une clé dérivée stable** (`fall:unterkunft:mannheim:2026-08-24`).
Rouvrir l'écran ne crée pas un second cas. Le §9 souffre du même risque : dix
ouvertures du cockpit ne doivent pas produire dix Aufgaben.

### C10 — Les Aufgaben automatiques : proposer, pas créer

Le §9 dit « Aufgabe automatisch erstellen ». Le module Todo fait déjà mieux, et
depuis longtemps : `autoTodos()` dérive des **Vorschläge** depuis les anomalies, et
le profil concerné les **reprend** (`src/modules/todo/logic.js`, en-tête).

La différence n'est pas cosmétique. Une tâche créée par la machine n'a pas de
porteur qui l'a acceptée ; elle vieillit dans une liste que personne ne considère
comme sienne. Une tâche **proposée puis reprise** a un nom en face.

Trois règles à ajouter au §9 :
- l'échéance se calcule depuis la **date de la Schicht**, jamais depuis aujourd'hui
  (« ATWS-B de Lili expire dans 5 jours » n'est urgent que parce que la Schicht est
  dans 10) ;
- la proposition disparaît si la cause disparaît (la Schicht est annulée → la tâche
  aussi) ;
- une proposition non reprise après N jours **remonte**, elle ne meurt pas en
  silence.

### C11 — Le barème de la stratégie doit être versionné et estampillé

Le §16 est juste, et l'app sait déjà le faire — pour la Notation :
« une règle modifiée ne vaut QUE POUR LA SUITE : chaque événement déjà enregistré
porte son propre delta » (`notation/logic.js:42-50`). La même doctrine, mot pour mot,
doit couvrir la stratégie de planification.

Sans cela : la GF passe « Kosten » de 25 % à 45 % en septembre ; en novembre,
personne ne peut plus expliquer pourquoi l'app avait recommandé David en août. Toute
proposition acceptée porte donc l'**identifiant du barème** avec lequel elle a été
calculée.

Et la frontière dure, à écrire dans le concept : la GF règle les **préférences**
(couche C). Elle ne touche **jamais** aux Ausschlusskriterien (couche A). Deux objets
de configuration distincts, deux droits d'écriture distincts. Le §16 le dit déjà
(« les Ausschlusskriterien restent toujours prioritaires ») ; il faut que ce soit
une impossibilité technique, pas une promesse.

### C12 — Ce que le concept ne dit pas : les gens notés sont des personnes

Le concept construit un écran où onze scores s'affichent en face de noms propres, et
où la machine classe des humains. L'app a déjà des garde-fous ; ils doivent être
étendus, pas contournés :

- la note n'est visible que de la Disposition (`noteChip` : « nur für Disposition
  sichtbar », `noteSichtbar(drole)`, `notation/logic.js:183`) ;
- le motif médical d'une absence ne sort jamais de la Verwaltung — vers les autres
  modules, une absence dit seulement « nicht verfügbar du … au … »
  (`src/lib/impakt.js:24-29`).

Trois exigences à ajouter :

1. **Aucune décision automatique.** L'app propose, un humain clique. Le §17 le dit
   déjà pour la semaine (« un par un, jamais automatiquement ») — la règle vaut
   partout, y compris pour « Probleme automatisch lösen » du §1, qui doit être
   renommé **« Lösungen vorschlagen »**.
2. **Le Mitarbeiter voit son propre profil.** Ce que l'app calcule sur lui, il peut
   le lire, et contester une Stellungnahme. C'est ce qui rend le système défendable.
3. **Co-décision.** Un système qui note la performance et pilote l'attribution du
   travail relève probablement du § 87 (1) 6 BetrVG s'il y a un Betriebsrat, et de
   l'art. 22 RGPD. Ce n'est pas une question technique : c'est une décision de
   le propriétaire, à prendre avant que l'écran existe, pas après.

---

## 3. Le concept, réécrit

### §1 — Cockpit : un bandeau, un plan, un tiroir (pas trois colonnes)

Trois colonnes permanentes ne tiennent pas sur une tablette de chantier, et l'app
est utilisée sur tablette. Forme retenue :

- **Bandeau haut** — Planungsqualität de la semaine (§15), en **comptes**, jamais en
  pourcentages : « 4 von 62 Schichten ohne Bett » est actionnable ;
  « Unterkunft 69 % » ne l'est pas — personne ne connaît le dénominateur.
- **Centre** — le plan, tel qu'il est, avec les pastilles qui existent déjà
  (charge Σ h/W, Ruhezeit, note).
- **Tiroir** — s'ouvre sur la Schicht sélectionnée. C'est là que vit le Befund du
  §1, dans l'ordre des trois couches (C1) : **d'abord ce qui interdit, puis ce qui
  gêne, puis ce qui pourrait être mieux**.

### §2 — Planungsprofil : un agrégat, six faits, et les trous nommés

Voir C2. Les six faits, choisis parce qu'ils sont tous dérivables de sources
existantes : **Schein · Verfügbarkeit · Entfernung · Kosten · Belastung ·
Zuverlässigkeit**. Deux facultatifs quand la donnée est là : **Unterkunft** et
**Fahrgemeinschaft**.

« Team-Fit » disparaît : aucune donnée ne le porte. « Teamkontinuität » reste, parce
qu'elle se mesure — combien de Schichten ces gens ont-ils déjà faites ensemble, et
avec combien d'incidents.

### §3 — Le tableau des Abteilungen : garder, avec une colonne de plus

Le tableau du concept est juste. Il lui manque la seule colonne qui décide de la
faisabilité : **d'où vient la donnée, et est-elle sûre ?**

| Abteilung | Fournit | Source réelle | État |
|---|---|---|---|
| Verwaltung | Prüfungen, Bahnarzt, Titel | `state:qualis`, `state:verwaltung` | **gemessen** (si saisi) |
| Notation | Zuverlässigkeit 0–100 | `state:notation` | **gemessen** |
| Lohn | Satz, Zuschläge, Vertrag | `rateFor`, `lohnVoll` | **berechnet** |
| Einsatzplanung | Schichten, Funktionen | `plan:week:*` | **gemessen** |
| Durchführung | présence réelle | `state:durchfuehrung` | **gemessen** |
| Fuhrpark | véhicules, capacité | `state:fuhrpark` + `effizienz.js` | **berechnet** |
| Kraftstoff | consommation | `sd.verbrauch` (moyenne maison) | **geschätzt** ⚠️ |
| Unterkunft | places, coûts | `state:unterkunft` | **gemessen** |
| Material | stock | `state:material` | **gemessen** |
| Distances | km | matrice à construire (C6) | **inexistant** ⚠️ |

Les deux ⚠️ sont l'ordre de travail du §11 et du §12. Tout le reste est déjà là.

### §4 — Une action = un recalcul : oui, et il est instantané parce qu'il est pur

Voir C5. L'exemple du concept (David de Frankfurt à Mannheim) est le bon test
d'acceptation, et il doit être joué **au banc** sur la fonction pure avant d'exister
à l'écran. Un ajout au concept : le recalcul doit dire ce qu'il ne sait pas —
« Mannheim : Entfernung wird berechnet » plutôt qu'un delta de coût faux.

### §5 — Simulation : oui, appliquée comme un rejeu d'actes (C7)

### §6 — Un moteur, des barèmes — pas dix cerveaux

Les dix « cerveaux » du concept sont, sauf un, le même moteur avec d'autres poids.
Les présenter comme dix algorithmes triple la surface de test et laisse croire à des
logiques différentes. Forme retenue : **trois barèmes nommés** + le libre.

- **Ausgewogen** (par défaut)
- **Günstig** — coût total dominant
- **Wenigste Änderungen** — pénalise fortement toute Schicht déjà bestätigt
- **Benutzerdefiniert** — poids réglables, versionnés (C11)

« Kürzeste Wege », « Wenigster Kraftstoff », « Wenigste Fahrzeuge », « Unterkunft
optimiert », « AZK optimiert », « Teamkontinuität » ne sont pas des cerveaux : ce
sont des curseurs. Ils restent, dans le barème libre.

### §7 — Team automatisch vorschlagen : garder, avec l'aveu obligatoire

Les trois variantes restent. Chacune doit afficher **qui elle a écarté et pourquoi**
— `kandidatenBefund` le fait déjà pour une personne (`planungsAssistent.js:232`), il
faut l'agréger pour une équipe. Une variante qui ne trouve pas de SAKRA doit le dire
en tête, pas rendre une équipe incomplète notée 87.

### §8 — Ersatz finden : garder tel quel

C'est le meilleur point du concept, et le plus proche de l'existant : trois
candidats, chacun avec son fait décisif et son coût total. La seule addition :
« Ersatz finden » à 6 h du matin doit fonctionner **hors ligne** (l'app a une file
d'attente et un miroir local, `storage.js:168-237`), sur le contexte de la veille,
en le disant.

### §9 / §10 — Aufgaben et Fälle : voir C9 et C10

### §11 — Coût total : cinq briques sur six existent déjà

`Lohn + Zuschläge` (`lohnVoll`), `Fahrzeuganteil` (`kostenmodell`, unité
`auto_tag`), `Unterkunft` (module), `VMA` (Lohn) sont dérivables aujourd'hui.
`Kraftstoff` attend la matrice (C6). La règle du concept est déjà celle de l'app :
**dériver, jamais dupliquer**.

Une addition indispensable : le coût affiché est une **prévision**, et elle doit être
étiquetée comme telle, avec la mention de ce qui manque (C3).

### §12 — Consommation : oui, et il faut le dire honnêtement

Le concept a raison sur le fond (comparer des €/km, pas des montants de Tank).
Mais aujourd'hui la consommation est **une constante d'entreprise**
(`sd.verbrauch`), pas celle du véhicule. Donc :

- soit on ajoute la consommation réelle par véhicule (le module Fuhrpark la prévoit
  déjà : `fahrzeug.verbrauch` est lu par `effizienz.js`), et l'indicateur devient
  **gemessen** ;
- soit l'indicateur reste **geschätzt** et le cockpit ne s'en sert pas pour départager
  deux candidats à 3 € près.

Ce qu'il ne faut pas faire : afficher « Kraftstoff-Effizienz 93/100 » calculé sur une
moyenne maison. C'est un score qui a l'air mesuré et qui ne l'est pas.

### §13 — Notation : voir C4 et C12

### §14 — Boucle de retour : la remplacer par une mesure, la Prognosegüte

« Le système apprend » est un vœu. Ce qui se construit et se vérifie :

> Après l'Abschluss, l'app compare **ce qu'elle avait prévu** et **ce qui s'est
> passé** — heures, km, carburant, présence, coût — et publie l'écart systématique
> par Baustelle et par Funktion.

C'est utile immédiatement (« sur Frankfurt, on sous-estime le temps de 12 % depuis
quatre mois »), c'est vérifiable, et ça n'exige aucun modèle. Une correction
appliquée aux prévisions futures est un **coefficient visible et réversible**, jamais
un apprentissage opaque — la doctrine RGPD art. 22 déjà en vigueur dans la Notation
l'exige.

### §15 — Gesundheitscheck : en comptes, pas en pourcentages

Et chaque ligne est cliquable vers **la liste des Schichten concernées**, pas vers un
module.

### §16 — Stratégie : voir C11

### §17 — Optimiser la semaine : en dernier, et jamais sur des données grises

Le §17 est la bonne finalité et la **pire première étape**. Un optimiseur posé sur
des Scheine incomplets, des adresses non géocodées et une consommation moyenne
industrialise l'erreur : il produira soixante-deux recommandations fausses en une
seconde, et il perdra la confiance de l'Einsatzleiter pour de bon.

Condition d'entrée, à inscrire dans le concept : l'optimiseur ne tourne que sur les
Schichten dont la **Datenlage est complète**. Les autres sont listées à part —
« 11 Schichten nicht bewertbar : Adresse fehlt (7), Schein nicht hinterlegt (4) ».
Cette liste-là vaut plus que l'optimisation elle-même : c'est le plan de nettoyage
des données.

### §18 — Les trois questions, plus une : voir C1 et C3

---

## 4. Ce que je retire, et pourquoi

| Retiré | Motif |
|---|---|
| Les onze scores /100 | invérifiables, faux quand la donnée manque (C2) |
| « Team-Fit » | aucune donnée ne le porte ; « Teamkontinuität » le remplace |
| Dix cerveaux de planification | ce sont des barèmes du même moteur (§6) |
| « Probleme automatisch lösen » | l'app propose, l'humain décide (C12) |
| Le cockpit à trois colonnes permanentes | ne tient pas sur tablette ; tiroir contextuel |
| Les pourcentages du Gesundheitscheck | remplacés par des comptes (§15) |
| « Le système apprend » | remplacé par la Prognosegüte, mesurable (§14) |

---

## 5. Prérequis non négociables

Aucune ligne du cockpit ne devrait être écrite avant que ces quatre points soient
tranchés — ils ne sont pas des fonctionnalités, ce sont les fondations sans
lesquelles tout le reste affiche des nombres faux.

1. **La Schicht porte le `maId`** à côté du nom (constat ③). Écrire les deux, lire
   l'identifiant d'abord, retomber sur le nom pour l'ancien. Sans cela, le §11 est
   une fiche de coût attribuée à un homonyme.
2. **La matrice des distances** (C6).
3. **L'état de donnée sur chaque nombre** (C3).
4. **Une seule porte pour la couche A** (C1) — appelée par l'écran et par
   l'écriture.

---

## 6. L'ordre de construction

L'app est en pleine campagne de défauts (TEST 52 en cours, n° 150 et 151 ouverts), et
l'Einsatzplanung est encore dans le monolithe. L'ordre ci-dessous est choisi pour que
chaque étape soit **vérifiable seule** et qu'aucune ne puisse casser le plan.

| | Étape | Pourquoi ici | Écrit ? |
|---|---|---|---|
| **1** | **Le Befund en lecture seule** — le tiroir répond aux 3+1 questions sur le plan actuel | ne touche à rien, et révèle immédiatement si la donnée est assez bonne pour le reste | non |
| **2** | Prérequis 1 et 4 (maId, porte unique) | tout croisement en dépend | oui, minime |
| **3** | Le Fall (§10) + Aufgaben proposées (§9) | le magasin existe, la boucle inter-Abteilungen est le vrai gain | oui |
| **4** | Matrice des distances (C6) | débloque §11, §12, §17 | oui (cache) |
| **5** | Coût total prévisionnel (§11) | cinq briques sur six existent | non |
| **6** | Simulation comme rejeu d'actes (§5, C7) | exige que 1–5 soient fiables | oui |
| **7** | Barèmes + stratégie versionnée (§6, §16) | n'a de sens qu'avec des coûts justes | oui |
| **8** | Prognosegüte (§14) | exige un historique de prévisions | oui |
| **9** | Optimiseur de semaine (§17) | en dernier, sur données complètes uniquement | non |

L'étape 1 est celle qui rapporte le plus par rapport à ce qu'elle coûte. Elle est
aussi la seule qui puisse dire, **avant** qu'on investisse dans les huit autres, si
l'app en sait assez sur ses propres chantiers pour mériter un cockpit.

---

## 7. Les cinq décisions — tranchées

Chacune est tranchée dans le sens qui **optimise sans ouvrir une porte nouvelle**.
La règle de départage a été la même partout : entre deux options, prendre celle qui
réutilise une doctrine déjà écrite dans cette app plutôt que d'en inventer une.

---

### D1 — La note qui pilote la planification : celle du module Notation. L'étoile devient un événement.

**Décidé.** La dimension « Arbeitsqualität » du §2 est `zuverlaessigkeitWert()` —
0–100, événementielle, réversible, avec barème réglable qui ne réécrit pas le passé.
L'étoile manuelle ★ 0–5 **sort du score**.

Elle ne disparaît pas pour autant : le module Notation prévoit déjà une source
`"manuell"` dans `BEWERTUNG_QUELLE` (`notation/logic.js:26`), hors des
`AUTO_QUELLEN`. Un jugement humain reste donc possible — mais il devient un
**événement daté, signé, motivé, réversible**, qui alimente la même note 0–100. Une
seule note, deux contributeurs (la machine et l'humain), une seule échelle, une seule
trace.

**Les trois gardes qui évitent une erreur nouvelle :**

**① Ne pas convertir le passé.** Traduire un ★ 3,5/5 en delta sur 100 serait un
chiffre inventé attaché au nom d'une personne. Les étoiles existantes restent
lisibles, marquées « alte Bewertung (bis 14.08.2026) », et cessent simplement de
peser. C'est la doctrine déjà écrite pour le barème de notation : *une règle modifiée
ne vaut que pour la suite*.

**② Garder l'amplitude, sinon le classement bascule du jour au lendemain.**
Aujourd'hui : 0–5 × 8 = **40 points d'écart maximum**. Demain, pour conserver
exactement cette amplitude : **0,4 point par point de note** — 100 → +40, 60 → +24.
Effet secondaire à assumer : la plupart des gens se tiendront entre 85 et 100, donc
6 points d'écart au lieu de 16. **La note devient moins décisive** — et c'est
correct : une note construite sur des faits doit peser moins qu'une opinion, pas plus,
parce qu'elle ne prétend plus résumer quelqu'un.

**③ L'absence de note ne doit jamais devenir un mérite.** `zuverlaessigkeitWert`
part de 100. Sans événement, tout le monde est à 100 — donc celui dont on n'a rien
enregistré passerait **devant** celui qui a un incident documenté. C'est le
retournement le plus dangereux de toute cette refonte : ne rien savoir de quelqu'un
deviendrait un avantage.

La garde est déjà écrite dans l'app, pour les Scheine : *si personne n'a le titre
enregistré, on garde tout le monde et on dit que le fichier est muet*
(`planungsAssistent.js:72-79`). Même règle ici :

> Si moins de la moitié des candidats d'une Schicht portent au moins un événement de
> notation, **la dimension est éteinte pour cette comparaison**, et le tiroir le dit :
> « Zuverlässigkeit nicht berücksichtigt — für 5 von 7 Kandidaten keine Daten ».
> Quand elle est active, un candidat sans événement est affiché `❓ unbekannt` et
> reçoit **la valeur médiane du groupe comparé**, jamais 100.

**④ La bascule se mesure avant de se faire.** Sur une semaine réelle déjà planifiée,
afficher les deux classements côte à côte — ancien (★) et nouveau (0–100) — et
regarder où ils divergent. S'ils divergent partout, ce n'est pas le nouveau qui est
faux : c'est que l'ancien pilotait la maison depuis des mois. Il faut le savoir
**avant** de basculer, pas le découvrir dans le premier planning raté.

---

### D2 — La consommation : cascade à trois étages déclarés. Et le carburant se partage.

**Décidé.** Pas un choix binaire — une cascade, où chaque étage annonce sa nature
(C3) :

| Étage | Source | État | Utilisable pour départager ? |
|---|---|---|---|
| ① | consommation **mesurée** de CE véhicule (litres des Tankbelege ÷ km relevés, N derniers mois) | **gemessen** | oui |
| ② | norme du véhicule dans sa fiche (`fahrzeug.verbrauch`, déjà lu par `effizienz.js`) | **berechnet** | oui |
| ③ | moyenne maison (`sd.verbrauch`, ce qu'utilise `calcFuelWeek` aujourd'hui) | **geschätzt** | **non** |

**La garde :** au troisième étage, le coût carburant **s'affiche** dans le total
prévisionnel (l'Einsatzleiter a le droit de voir l'ordre de grandeur) mais **ne
départage pas deux candidats**. Un écart de 3 € calculé sur une moyenne d'entreprise
n'est pas un écart : c'est du bruit qu'on habille en décision. Formulation retenue
pour le cockpit : **« Kraftstoff: ca. 24 € (Hausdurchschnitt) — nicht
unterscheidungsrelevant »**.

Et le seuil de discernabilité, valable partout ailleurs : sous **10 %** de l'estimation,
le cockpit écrit « gleichwertig », il ne classe pas. Un rang produit par une décimale
est un rang faux.

**L'erreur que la version d'origine du §11 aurait créée, et qu'il faut nommer.**
Le §11 attribue « Kraftstoff: 24 € » à une personne. Or dans cette app, seul l'Einsatz
coché « mit Auto » porte le trajet. Attribuer le plein au conducteur et zéro à ses
passagers rendrait **tout conducteur systématiquement plus cher que ses passagers** —
donc systématiquement moins bien classé. Au bout d'un mois, l'app aurait appris aux
planificateurs à ne plus choisir de conducteurs. Et il n'y aurait plus de
Fahrgemeinschaft du tout : exactement l'inverse du §12.

La solution existe déjà dans le code : `calcGeld` répartit le carburant sur les
Einsätze concernés au prorata (`fuelBy[e.id] = eur * e.net / tot`,
`src/lib/geld.js:113`). **Le carburant appartient au trajet, pas au conducteur** ; il
se partage entre les occupants du véhicule. Le conducteur ne porte, seul, que ce que
le concept veut vraiment lui reconnaître : le fait de conduire — qui est un service
rendu, pas un surcoût.

---

### D3 — Le Mitarbeiter voit ses FAITS, jamais son rang.

**Décidé.** On coupe la question en deux, parce que « son profil » recouvre deux
choses de nature opposée.

**Ce qu'il voit (nouveau, et c'est un gain net) — ses faits :**
ses Scheine et leurs dates d'expiration · son adresse de départ enregistrée · ses
déclarations de disponibilité · ses heures du mois et de la semaine · ses absences
validées. Rien de comparatif. Un seul écran : **« Meine Angaben — 2 unvollständig »**.

**Ce qu'il ne voit pas :** le score agrégé, son rang parmi les candidats, la note
0–100, et tout ce qui le situe par rapport à un collègue. Le verrou serveur existant
(`noteSichtbar(drole)`, `notation/logic.js:183`) **n'est pas touché** — donc aucune
voie de fuite nouvelle n'est ouverte par cette décision.

**Pourquoi ce partage, et pas l'inverse.** Le blocage n° 1 de tout le concept 360°,
c'est la donnée manquante : Scheine non saisis, adresses non géocodables, `fails`
dans le calcul carburant. Les seules personnes capables de réparer cela à grande
échelle, ce sont les Mitarbeiter eux-mêmes. Leur montrer *leurs trous* est le
programme de qualité de données le moins cher qui existe — et il n'a aucun effet de
bord social, parce qu'un homme qui apprend que son ATWS expire le 24.08 n'apprend
rien sur son voisin.

Leur montrer leur **rang**, en revanche, transformerait la planification en classement
d'atelier. Le droit d'accès au sens du RGPD reste évidemment honoré — mais **sur
demande, par le canal Stellungnahme/Antrag qui existe déjà**, avec un humain en face,
et non par un écran permanent qui affiche un chiffre sans personne pour l'expliquer.

---

### D4 — Construire l'écran de sorte que la réponse n'ait pas à être connue.

**Décidé.** Je ne sais pas s'il y a un Betriebsrat chez Josan, et le concept ne doit
pas dépendre de cette réponse. Il doit être défendable dans les deux cas. Cinq
contraintes de conception, toutes tenables sans rien perdre :

1. **Aucune décision automatique.** L'app propose, un humain écrit. Aucun acte n'est
   jamais produit par le seul moteur — y compris dans l'optimiseur du §17. C'est la
   raison pour laquelle « Probleme automatisch lösen » devient
   **« Lösungen vorschlagen »** (C12).
2. **Aucune donnée de surveillance n'entre dans le score.** Uniquement des faits déjà
   enregistrés pour des raisons métier : Schein, présence, LN, Beleg, heures. Pas de
   position, pas de rythme de saisie, pas d'analyse de chat. Si une donnée n'existait
   pas avant le cockpit, elle n'entre pas dans le cockpit.
3. **Tout classement est explicable en faits** (C2) et porte l'identifiant du barème
   avec lequel il a été calculé (C11). Une recommandation qu'on ne peut pas expliquer
   six mois plus tard est indéfendable devant n'importe qui — Betriebsrat, salarié,
   ou soi-même.
4. **Les classements ne se conservent pas.** C'est la garde la plus importante des
   cinq. Un cockpit qui enregistre « Emmanuel : 7ᵉ sur 9 le 18.08 » constitue, sans
   l'avoir voulu, **un dossier de performance parallèle** — non déclaré, non
   contestable, et hors de la Notation qui a justement été construite pour être
   contestable. Donc : le rang est **éphémère**, calculé à l'affichage, jamais écrit.
   Ce qui est écrit, c'est l'**acte accepté** et son motif — ce qui est déjà la règle
   partout ailleurs dans l'app.
5. **Le classement n'est jamais le motif d'une conséquence négative.** Il sert à
   choisir qui travaille, pas à justifier qui ne travaille pas.

Reste une action, et elle est pour le propriétaire, pas pour le code : **s'il y a un
Betriebsrat, ce document lui est présenté avant que l'écran existe.** Un système qui
note la performance et oriente l'attribution du travail est très probablement
co-décisionnel (§ 87 (1) 6 BetrVG) ; le vérifier coûte une réunion, le découvrir après
coup coûte l'écran entier. Ce n'est pas un avis juridique — c'est le point à faire
trancher par qui de droit.

---

### D5 — Le cockpit s'AJOUTE. On ne sort pas l'Einsatzplanung de `App.jsx` maintenant.

**Décidé.** Le cockpit ne remplace aucun écran, et l'extraction du monolithe
n'est pas un préalable. Trois raisons, toutes vérifiables :

**① La campagne de défauts est en cours.** TEST 52 ouvert, n° 150 et 151 non clos,
127 défauts mesurés sur les 150 scénarios. Réécrire l'écran de plan maintenant
invaliderait les mesures déjà faites et mélangerait deux sources de régression : on ne
saurait plus si un défaut vient du plan ou du cockpit.

**② Le précédent existe, et il a marché.** `planungsAssistent.js` a été sorti de
`App.jsx` **sans toucher à l'écran** : la logique est partie dans un fichier pur et
testé, `App.jsx` ne fait plus que fournir le contexte (`assistCtx`, l. 2138) et
appeler (`befundFor`, l. 2163). Le cockpit suit exactement le même chemin — toute la
valeur est dans la fonction pure `befund(kontext, entwurf)`, et le legacy ne fait que
l'appeler et dessiner le tiroir. Surface touchée dans le monolithe : quelques
dizaines de lignes, réversibles.

**③ L'extraction devient utile plus tard, et pour une raison précise.** Ce n'est pas
l'affichage qui exige d'en sortir, c'est **l'écriture** : la simulation (étape 6)
demande un chemin d'écriture contrôlé, acte par acte. C'est là, et pas avant, que
`writeWeek` doit devenir un vrai repository. D'ici là, la campagne de tests sera close.

**Où va le code nouveau :** un module `src/modules/einsatzsteuerung/` avec
`logic.js` · `repository.js` · `__tests__/`, comme les vingt-cinq autres — pas dans
`App.jsx`, pas dans `src/lib/` (déjà 40 fichiers). `planungsAssistent.js` **reste où
il est** : le déplacer maintenant toucherait huit fichiers dont quatre bancs, en
pleine campagne. Il rejoindra le module quand elle sera close.

---

## 8. Registre des erreurs que ce cockpit pourrait créer — et leur garde

C'est la partie qui manque à tout concept d'optimisation : ce qu'il casse. Douze
risques, chacun avec la garde qui l'annule et l'endroit d'où elle vient.

| # | L'erreur nouvelle | Sa garde | D'où vient la garde |
|---|---|---|---|
| 1 | Le cockpit montre vert, l'écriture refuse | une seule porte pour la couche A, appelée par l'écran ET par `setP` | C1 — panne déjà vécue (JOSAN-P1-022) |
| 2 | Ne rien savoir de quelqu'un devient un mérite | `unbekannt` ne vaut jamais mieux que `gemessen` ; dimension éteinte si la couverture est trop faible | D1-③, doctrine des Scheine |
| 3 | Le conducteur porte tout le carburant → plus personne ne conduit | le carburant appartient au trajet, réparti sur les occupants | D2, `geld.js:113` |
| 4 | Le rang enregistré devient un dossier de performance parallèle | le rang est éphémère ; seul l'acte accepté est écrit | D4-④ |
| 5 | Vingt changements = quarante cloches, trente confirmations annulées | un message par personne et par lot | C8, `meldungenGruppieren` |
| 6 | « Simulation übernehmen » écrase le travail d'un collègue | rejeu d'actes par le chemin normal, jamais d'écriture de bloc | C7, `storage.js:238-293` |
| 7 | Dix ouvertures d'écran = dix Aufgaben identiques | clé dérivée stable, fermeture sur le FAIT | C9/C10, doctrine des notifications |
| 8 | Un homonyme reçoit le coût, le lit et la note d'un autre | `maId` porté par la Schicht — prérequis, pas fonctionnalité | Prérequis 1 |
| 9 | La GF budgète sur une prévision jamais vérifiée | Prognosegüte mesurée dès le premier jour, avant qu'on y croie | §14 |
| 10 | L'optimiseur industrialise l'erreur sur données grises | il ne tourne que sur Datenlage complète ; le reste est listé à part | §17 |
| 11 | Le glisser-déposer rame et la saisie s'efface | fonction pure, contexte en mémoire, zéro E/S pendant le geste ; budget < 50 ms pour une semaine, sinon on ne recalcule que la Schicht ouverte | C5, garde anti-écho `storage.js:126-138` |
| 12 | Le barème change en cours de semaine, les propositions changent sans explication | le barème en vigueur est affiché dans le tiroir ; sa modification est annoncée et horodatée | C11 |

Le risque n° 11 mérite un mot de plus, parce qu'il est le seul qui ne se voie pas au
banc. La garde anti-écho de `storage.js` existe parce que des relectures pendant la
frappe **effaçaient les caractères que les gens tapaient**. Un cockpit qui recalcule
en permanence est, par nature, une machine à relire. D'où la règle absolue du C5 :
**le tiroir ne lit jamais le réseau pendant qu'on planifie.** Ce qu'il ne sait pas
encore, il l'écrit « wird berechnet ». Il n'y a pas d'exception à cette règle qui
vaille la peine d'être tentée.
