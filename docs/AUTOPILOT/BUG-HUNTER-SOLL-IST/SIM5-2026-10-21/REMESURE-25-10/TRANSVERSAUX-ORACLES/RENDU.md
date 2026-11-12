# T15 · Les 15 transversaux et les 53 oracles, mesurés à l'écran — 25.10.2026

Mission reçue : mesurer à l'écran, contre `COUVERTURE-25-10.md`, ① les 15
contrôles TRANSVERSAUX encore NOT_RUN et ② les 53 ORACLES numériques encore
NOT_RUN. Un verdict par cellule, avec preuve et motif. Un oracle incalculable
à l'écran = BLOCKED avec le motif précis, jamais un verdict deviné.

**Cadre tenu, sans exception.** Staging seul
(`https://josan-app-staging.josan-cockpit.workers.dev`) — la garde réseau du
jeu réel était posée sur chaque contexte et refuse la production ; connexion
par la porte de la maison (`anmeldenVt2609ImFenster`, qui choisit elle-même
l'onglet du monde) ; mot de passe lu dans `JOSAN_V10_KAMPAGNE_PASSWORT`,
jamais affiché, jamais en argument, jamais dans un `page.evaluate` ; un compte
= une session navigateur à la fois (le contexte précédent est fermé avant
d'ouvrir le suivant) ; **aucun rôle, aucune affectation, aucune donnée créée
ou modifiée** ; aucune modification de code d'app.

- **Build réellement servi et lu sur la page : `index-C6paDQ0l.js`.**
- Comptes joués : `p-rolle-master`, `p-rolle-kraftstoff`, `p-sim5-m01`,
  `p-sim5-m02`.
- Preuves : `evidence/t15-*/` (relevés JSON horodatés + les trois fichiers
  d'export réellement téléchargés). Verdicts au gabarit du contrat :
  `VERDICTS.json` (à côté de ce fichier).

**Les tiers sont masqués dans les preuves, et c'est obligatoire.**
`CONSIGNES-SIM5.md` §7 : « aucune preuve ne doit montrer une personne autre
que les cinq salariés du jeu — le staging porte des fiches **réelles**
importées ». Les écrans et les exports de ce lot en portaient : le relevé de
menu seul nomme 120 personnes réelles, et l'export DATEV donne pour chacune
un `Personalnummer`, une `Steuerklasse` et des montants. Tout tiers a donc été
remplacé, dans l'intégralité des preuves, par un pseudonyme **stable**
(`TIERS-001`…) — même tiers, même pseudonyme partout, pour que les
recoupements restent vérifiables. L'adresse personnelle lue dans le Verlauf est
masquée de même (`tiers-902@masque.invalid`). Le script est
`scripts/t15/t15-masquer.mjs` ; **la table de correspondance n'est pas dans le
dépôt**. 835 occurrences masquées, 14 fichiers réécrits ; les cinq identités du
jeu sont intégralement préservées, et **aucun montant, aucune colonne, aucun
statut ni aucun motif n'a été touché** — rien de ce qui porte une preuve.

## Le compte, d'abord

| | Mesurées | PASS | Restent ouvertes |
|---|---|---|---|
| ① Transversaux | 15 / 15 | **6** | 9 |
| ② Oracles numériques | 53 / 53 | 0 | **53 BLOCKED_ENV** |

**PASS (6)** : X01-GOOD-ACTOR, X09-AUDIT, X14-ACCOUNT, X17-EXPORT,
X19-ORIGIN, X20-MANUAL.

**Ouvertes (9)**, et il faut distinguer deux causes très différentes :

- **3 cellules dont une MOITIÉ est désormais mesurée** (apport réel, mais le
  contrat n'est pas rempli en entier) : X02-WRONG-ACTOR, X04-CLOSED-MONTH,
  X10-NOTIFICATION.
- **6 cellules que ce lot NE POUVAIT PAS jouer** : X05, X06, X07, X08, X11,
  X13. Leur geste contractuel **est une écriture** (soumettre une mutation
  sans motif, faire écrire deux auteurs sur la même version, double-cliquer
  une porte qui paie, rejouer une commande, annuler/reprendre, interrompre
  une écriture). La mission de ce lot est « mesure seulement ». Voir
  « Le point à trancher » plus bas : ce n'est pas un blocage du monde, c'est
  une limite de mandat, et il faut une décision, pas un contournement.

---

# ① Les 15 transversaux

## Les six verts

### X01-GOOD-ACTOR — PASS
« Le bon acteur réalise l'acte prévu et son identité est conservée. »

Mesuré sur `/verlauf` et sur son export CSV, sur des actes **réels déjà
présents dans le monde** : Material ausgegeben (22.10 23:50 et 23:51, par
`p-rolle-material`, Baustelle « Musterstadt B - imprévus », empfänger Cem
Muster puis Daria Muster) et Fuhrpark Zuordnungszeitraum bearbeitet (21.10
23:59, par `p-rolle-fuhrpark`, Cem Muster). Relecture dans un contexte neuf,
donc après rechargement complet.

**Le piège n°159 de la maison n'est pas reproduit** : l'acteur et le rôle
occupent deux champs **séparés**. Person « P Rolle Material » +
`p-rolle-material@josan-test.invalid`, Rolle « Materialwirtschaft » à côté ;
dans le CSV, la colonne `Person` porte l'**adresse du compte**, jamais un mot
de la matrice des rôles. Une personne réelle est nommée correctement :
« TIERS-902 » + `tiers-902@masque.invalid`, Rolle « Verwaltung ». Et dans chaque
cas, le rôle qui a agi est celui de son propre domaine (material → Material,
fuhrpark → Fuhrpark).

*Réserve, écrite plutôt qu'absorbée* : aucun geste **neuf** n'a été joué par
ce lot. La preuve porte sur des actes déjà posés, relus — pas sur un acte
provoqué ici.

### X09-AUDIT — PASS
« Trace corrélée à l'acte : auteur, date, objet, ancien/nouvel état et motif
applicable. »

`/verlauf` porte 601+ entrées vives, 18096 en archive, et se déclare
lui-même en lecture seule (« Nur Lesen: ein Verlauf wird nie korrigiert »).
Les **cinq** éléments exigés sont présents, en colonnes **distinctes**, à
l'écran comme dans l'export :

```
"Zeitpunkt";"Bereich";"Aktion";"Person";"Rolle";"Vorher";"Nachher";"Grund";"Bezug";"Richtigstellung"
```

Vérifié sur un acte SIM5 réel (22.10.2026 23:51, Material ausgegeben) :
auteur (Person + Rolle séparés), date, objet (`Bezug` : artikel MAT-DUR-01,
artikelId, menge 1, baustelle, empfaenger Daria Muster, empfaengerId),
ancien/nouvel état (Vorher « — » → Nachher « MAT-DUR-01 · 1 Stück »), motif
(`Grund` « SIM5 ch.14 créneau #6 »).

### X14-ACCOUNT — PASS
« Déconnexion/reconnexion M01→M02 : caches, pièces et commandes restent au
bon propriétaire. »

`p-sim5-m01` (Alice Muster) **puis** `p-sim5-m02` (Benoit Muster), une session
à la fois, le premier contexte fermé avant l'ouverture du second. Cinq écrans
lus par compte : `/ma/heute`, `/ma/plan`, `/ma/dokumente`, `/ma/lohn`,
`/ma/material`.

Aucune fuite : dans la session de M01, les cinq écrans nomment Alice Muster et
**aucune** des quatre autres identités SIM5 ; dans celle de M02, Benoit Muster
et aucune autre. Constat utile au passage : **les comptes MA de la campagne
existent** (`p-sim5-m01`/`m02` se connectent, S002 est donc posée) et chacun
arrive sur son propre `/ma/heute`.

### X17-EXPORT — PASS
« Fichier téléchargé ouvert/analysé ; identité, période, lignes, montants,
version et périmètre contrôlés. »

**Trois** exports réellement téléchargés, puis ouverts et analysés :

| Fichier | Octets | Lignes |
|---|---|---|
| `Verlauf_2026-10-25_teilweise-5-von-613.csv` | 1777 | 7 |
| `Josan_Lohn-Grundlage_2026-10.csv` | 1635 | 17 |
| `Josan_DATEV_Lohn-Grundlage_2026-10.csv` | 4029 | 42 |

Les six dimensions, sur fichier ouvert : **identité** (colonne `Person` avec
l'adresse ; `Name` + `Personalnummer` « P-VT2609-M06 » en DATEV) ;
**période** (`Zeitpunkt` par ligne et date au nom du fichier ; colonne
`Monat` « 2026-10 ») ; **lignes** (comptées, concordantes) ; **montants**
(`Grundlohn`, `Zuschlaege`, `AbwesenheitBezahlt`, `Brutto` ; en DATEV, la
`Lohnart` codée — 1000 Grundlohn, 1002 Krank, 1003 Urlaub — avec `Stunden` et
`Betrag`) ; **version** (`MonatStatus` « geschlossen » +
`MonatAbschlussBrutto` 9897.60 + `MonatAbweichung` 0.00 +
`MonatAbschlussAuszahlung` 8430.60 : l'export porte l'instantané de clôture
**et** l'écart courant à cet instantané) ; **périmètre** — et c'est le point
fort : l'export du Verlauf **déclare son propre périmètre**, dans son nom de
fichier *et* dans sa première ligne, « teilweise — 5 von 613 Einträgen ». Un
export filtré ne se fait pas passer pour un export complet.

*Réserve* : les exports d'argent lisibles sont ceux d'**octobre 2026**
(identités VT2609). Aucune des cinq identités SIM5 n'y paraît, parce que le
mois financier de la fixture (2026-11) ne porte aucun Einsatz — l'export du
mois SIM5 serait vide. Le mécanisme est prouvé ; il ne l'est pas **sur les
nombres de la fixture**.

### X19-ORIGIN — PASS
« Même facture/source comptée une seule fois ; forfait, proposition, coût réel
et allocation distingués. »

Mesuré sur `/defizit` (Wirtschaft, Baustelle VT2609-B06 Nürnberg) et `/rentab`.
Les quatre distinctions tiennent :

1. **Même source comptée une seule fois** : l'app **signale** le doublon au
   lieu de l'additionner en silence — « DOPPELT? frei/kraftstoff · 250,00 €
   zweimal im selben Monat auf VT2609-B06 ( + kraftstoff_anfrage) — doppelt? »,
   et 15 alarmes du même genre sur `/rentab`.
2. **Forfait distingué** : colonne `PAUSCHAL-UMLAGE` séparée de `SONSTIGE`.
3. **Proposition vs coût réel** : les Erlöse en trois étages explicites —
   « fakturiert » / « eingegangen » / « Erbracht, noch nicht fakturiert :
   nicht gemessen ».
4. **Allocation** : chaque poste nomme sa source (`kraftstoff_anfrage`,
   `material_ausgabe`) et un montant inconnu est **exclu** du total —
   « Betrag unbekannt — zählt nicht in die Deckung » ; « 11599,21 € der Lücke
   sind durch nichts erklärt ». L'app refuse même de comparer sans base :
   « Nenner unbekannt (je Einsatztag) — ohne belastbare Basis wird hier nichts
   verglichen ».

*Réserve* : mesuré sur les Baustellen VT2609, seules à porter des positions de
coût. Les trois Musterstadt existent au plan mais n'en portent aucune, donc le
mécanisme n'a pas pu être exercé sur le ledger SIM5 lui-même.

### X20-MANUAL — PASS
« Une préparation, pièce signée fictive, facture rapprochée, export ou
versement consigné ne prouve pas un acte externe réel. »

L'app refuse explicitement, **en mots**, de faire passer une pièce interne
pour un fait externe. Relevé verbatim sur `/defizit` :

- pièce ≠ fait bancaire : « „Fakturiert“ ist, was die Rechnung sagt.
  „Eingegangen“ ist, was auf dem Konto steht. Beides ist selten dasselbe. »
- non mesuré ≠ zéro : « Erbracht, noch nicht fakturiert : nicht gemessen »
- un calcul n'est pas un fait : « Defizit **vermutet** — Rechnerisch
  -11599,21 € — aber das Bild ist nicht vollständig. Erst wenn die oben
  genannten Lücken geschlossen sind, ist es ein **bestätigtes** Defizit. »
- sans pièce nommée, rien n'est prouvé : « HYPOTHESE — Kein benannter Beleg —
  ohne Quelle bleibt es eine Vermutung »
- une simulation n'écrit rien : « Szenario — es wird nichts gebucht: kein
  Lohn, keine Rechnung, keine Kostenposition. »
- l'écran déclare sa propre complétude : « 58 % Datenbild unzureichend »

## Les trois demi-mesurées

### X02-WRONG-ACTOR — reste ouverte, mais le sous-cas (c) est redémontré
`COUVERTURE-25-10.md` reprochait au sous-cas (c) — fuite réseau couche 4 — de
ne plus reposer que sur une preuve du 21.10 non redémontrée. **Il est
redémontré le 25.10, sur le build servi.**

`p-rolle-kraftstoff` (Fuhrpark en lecture seule, jamais `lohn.select` ni
`lohnsatz.select`) ouvre `/lohnmonat`, `/loehne` et `/lohn`. Les trois écrans
sont rabattus sur `/lage`, chacun nommant son motif **et le profil** —
« Lohn-Monat — Diese Ansicht ist für dein Profil nicht freigegeben
(Kraftstoff) ». Au réseau, **5 lectures** des clés de paie
(`state:lohnsaetze`, `state:lohn`, `state:lohnabschluss`,
`state:lohnkonditionen`, `state:lohnkonfig`) rendent toutes **0 ligne**. Zéro
euro lu à l'écran, zéro ligne de tableau. **Aucune fuite.**

*Nuance qui appartient au juge de la couche 4* : la serrure répond **200 avec
un corps vide, pas 403**. Elle **filtre les lignes**, elle ne refuse pas la
requête. Aucune fuite mesurée — mais le refus n'est pas un refus de transport.

La cellule reste ouverte parce que le sous-cas (a), « refus **avant écriture
réelle** », exige de **tenter** une écriture. Sous-cas (b) déjà PASS par S3.

### X04-CLOSED-MONTH — reste ouverte, mais « motif et version » est apporté
Lecture seule sur `/monat` : ni « Monat schließen », ni « Monat wieder
öffnen », ni « Reset » n'a été cliqué.

Octobre 2026 est « ✓ GESCHLOSSEN · LOHNBUCHHALTUNG » — **le rôle qui a fermé
est nommé** ; septembre 2026 est fermé aussi ; novembre 2026 est « OFFEN ». La
réouverture est une voie **tracée et motivée** : « 5 Einträge im Verlauf ·
zuletzt geöffnet: „BE2609 · bloc BE · lot lohn-4 · 2026-10-07 — Nachweis der
Funktion an der Oberfläche (VT2609) — Monat 2026-10 wieder geöffnet“ ». La
fermeture déclare ce qui restait ouvert (« ⚠ Beim Schließen waren noch 254
Punkte offen ») et le reset annonce sa sauvegarde préalable.

Reste ouverte pour deux raisons nommées : (1) la moitié « acte interdit sur
mois fermé **refusé** » exige de tenter l'acte interdit — une écriture ; (2)
le sous-cas Material signalé par S4B (aucune garde `monatsWache` dans
`material/logic.js`) n'est pas tranchable sans cette tentative. Côté Lohn, le
monde ne fournit de toute façon aucune Schicht dans un mois fermé (0 Einsatz)
sur quoi tenter l'acte.

### X10-NOTIFICATION — reste ouverte, moitié positive mesurée
Mesuré par **recoupement de deux entrées du Verlauf**, sur un acte SIM5 réel :
la notification du 22.10 23:50 porte en `Bezug`
« material-uebernommen:2326aa26-…:musterstadt-b---imprévus:**ma:8k3zlj4** », et
l'entrée Material de la **même minute** nomme « empfaenger: Cem Muster ·
empfaengerId: **8k3zlj4** ». Le destinataire de la cloche est donc exactement
le preneur du matériel, et l'objet est le bon (« → Material übernommen »).
`/msgs/kw45-2026` est cohérent avec le monde : « Diese Woche ist niemand
eingeplant — es gibt noch keinen Faden ».

Reste ouverte : la moitié négative — « aucun envoi à un autre MA, ni
notification de succès **sur échec** » — exige de **provoquer un échec**
d'écriture.

## Les six non jouées, et pourquoi

| Cellule | Geste qu'exige le contrat | À router vers |
|---|---|---|
| X05-MISSING-REASON | soumettre une mutation **sans motif** ; si la garde cède, c'est précisément l'écriture qu'on veut interdire | S1 — portes `oeffnen`/`schliessen` de `abschluss/repository.js`, recette §X05 |
| X06-CAS | **deux auteurs** écrivant la même version (compare-and-swap) | S1, deux sessions coordonnées, recette §X06 |
| X07-DOUBLE-CLICK | **double clic** sur une porte qui paie/coûte/stocke : si elle est défectueuse, elle crée deux paiements réels dans un monde partagé par douze lignes | S1 — `kraftstoff/repository.js:548-560`, recette §X07 |
| X08-IDEMPOTENCE | **rejouer** la même commande/clé — deuxième écriture par construction | S1, recette §X08 |
| X11-RETURN | **annuler/reprendre** : écriture puis écriture compensatoire | S1, recette §X11 (cinq conditions) |
| X13-OFFLINE | **interrompre** une écriture puis la reprendre — l'objet de la mesure *est* une écriture | S1, recette §X13 |

**Piste utile pour X07/X08** : S1C a déjà relevé en annexe, sur `S063-M04`,
« aucune déduplication au double clic ». C'est exactement la porte à sonder.

---

# ② Les 53 oracles numériques — 53 BLOCKED_ENV

**Aucun n'est devinable, aucun n'est deviné.** Tous les 53 sont BLOCKED_ENV, et
la cause est **une seule, en amont** : les créneaux de la fixture existent,
mais **personne n'y est affecté**. Ce n'est pas une absence de monde — le monde
SIM5 est là — c'est une absence d'**Einsatz**.

## Le fait qui bloque tout, mesuré à l'écran

`/plan/kw45-2026` — KW 45 · 02.11-08.11.26, la semaine financière de la
fixture. Les trois Baustellen de la fixture **sont là**, sous leur titre :
« Musterstadt A - déroulement nominal », « Musterstadt B - imprévus »,
« Musterstadt C - évolution de commande », client KUNDE-MUSTER, avec leurs
créneaux 08:00-16:30 au 2026-11-02. Mais :

> « Noch niemand eingeplant » · « SA offen » · « SI offen » ·
> « ⛔ 38 Schichten unvollständig » · « ✓ 0/0 bestätigt · 0:00 h » ·
> « 0:00 h geplant · Lohn ≈ 0,00 € »

Cause amont nommée : **S028 (affectation du personnel) n'est pas posée** — la
même chaîne qui bloque déjà 14 étapes ailleurs dans le bilan.

> **Correction d'une inférence que j'avais tirée trop vite.** Un premier relevé
> (octobre, `/rentab`) ne trouvait ni « SIM-A/B/C » ni « Musterstadt », et j'en
> avais conclu que « le monde servi est celui de VT2609 ». **C'était faux** : le
> monde SIM5 existe, ses Baustellen portent leur **titre** et non leur `ref`.
> Le relevé était exact, l'inférence ne l'était pas. Le fait mesuré remplace
> l'inférence. C'est consigné ici parce qu'un bilan qui cache ses corrections
> ne vaut rien.

## Les neuf familles, chacune avec son motif propre

### A · 14 oracles — aucun Einsatz à lire
`SHIFT-GROSS-M01`…`M05`, `UP-M03`, `BUERO-M05`, `PAID-MINUTES`, `GROSS-ALL`,
`MONTH-GROSS-M01`…`M05`

`/monat` **NOVEMBER 2026** : 0 EINSÄTZE, 0:00 NETTO-STUNDEN, 0,00 € LOHNSUMME,
0 AKTIVE MITARBEITER, MITARBEITER (0), TOP BAUSTELLEN « Keine Daten ».
`/lohnmonat` **NOVEMBER 2026** : parmi les cinq, seuls **Cem Muster**
(ABW. BEZ. 152,00 €) et **Daria Muster** (0,00 €) paraissent — Alice Muster,
Benoit Muster et Elena Beispiel sont **absents** ; Summe = 0 Einsätze, 0:00,
Grundlohn 0,00 €. Le brut affiché ne vient que d'**absences payées**, jamais
d'une Schicht. (Novembre est bien le dernier mois porteur de données : le
bouton « › » y est désactivé.)

> **Piège à ne pas tomber dedans** : « Cem Muster ABW. BEZ. **152,00 €** »
> coïncide avec le soll de `SHIFT-GROSS-M02` (15200 c). C'est **fortuit** :
> c'est une absence payée de **M03**, pas le brut d'une Schicht de M02 — et le
> soll de M03 est 16800. Lire ce 152,00 € comme un oracle serait exactement le
> verdict deviné que la mission interdit.

### B · 18 oracles — aucune ligne A/B/C à lire
`WAGES/COST/REVENUE/RESULT-A|B|C` (12), `OTHER-COSTS`, `PROJECT-COST`,
`PROJECT-REVENUE`, `PROJECT-RESULT`, `COMPANY-COST`, `COMPANY-RESULT`

`/rentab`, granularité « Monat », avancé sur **NOVEMBER 2026** : 11 Baustellen
listées, **aucune n'est Musterstadt A/B/C** (en octobre : 25, aucune non plus).
Une Baustelle sans Einsatz n'entre pas dans la liste de la période : les trois
Musterstadt ne portent ni heure, ni lohn, ni erlös, donc
`rentabilitaetJeBaustelle` n'offre à l'écran **aucune** ligne
`zeilen["A"|"B"|"C"]`.

Côté recettes, `/finanzen` l'affiche en refus : « 🚫 BEZAHLT, ABER KEINER
BAUSTELLE ZUGEORDNET (8) — diese Beträge zählen NIRGENDWO », chacune des huit
factures « keine passende Schicht gefunden ». Les factures existent ; elles ne
se rattachent à rien, **faute d'Einsatz**.

### C · 12 oracles — bloqués deux fois
`C-EXTRA-REVENUE`, `C-EXTRA-COST`, `C-FINAL-COST`, `C-FINAL-REVENUE`,
`C-FINAL-RESULT`, `COMPANY-FINAL-COST`, `COMPANY-FINAL-REVENUE`,
`COMPANY-FINAL-RESULT`, `C-PROFIT-DELTA`, `FINAL-MONTH-GROSS-M05`,
`FINAL-GROSS-ALL`, `FINAL-PAID-MINUTES`

Chacun est une **différence** ou un **total** calculé sur BASE
(`C-EXTRA-* = valeur(BASE+Nachtrag C) − valeur(BASE)`) : il exige que BASE soit
lisible, et BASE ne l'est pas (familles A et B). De plus le **Nachtrag C
lui-même n'est pas posé** : aucune ligne C sur `/rentab`, ni en octobre ni en
novembre.

*Contrainte de calendrier, nommée pour mémoire et écartée comme non liante* :
la fixture ouvre la clôture mensuelle au 2026-11-30 et `/monat` donne novembre
« OFFEN ». Mais le calendrier **n'est pas** la contrainte qui lie : même au
30.11, rien ne se calculerait, puisque personne n'est affecté. D'où
**BLOCKED_ENV et non BLOCKED_CALENDAR**.

### D · 2 oracles — aucune demande de carburant de la fixture
`FUEL-PROPOSAL`, `FUEL-BALANCE`

`/fuel/kw45-2026` vit (9 demandes ouvertes, 4 relevés, onglets Anfragen /
Belege & Konten / Zuordnung / Rückzahlungen / Verbrauch) mais **tout y est du
monde VT2609** : TIERS-060, VT2609-B04 Saarbrücken, VT2609-B05 Darmstadt,
dates de septembre. Aucune demande pour M01-M05, aucune sur une Musterstadt.
La variante V-FUEL (200 km, 8 l/100 km, 1,75 €/l → proposition 2800 c ; relevé
2700 c − versé 3000 c → solde −300 c) n'est pas posée.

### E · 2 oracles — l'avance de la fixture n'est pas posée
`ADVANCE-REMAINDER`, `ADVANCE-AFTER-STORNO`

`/antr`, section « 💶 VORSCHÜSSE (2 offen) » : le **seul** Vorschuss d'une des
cinq identités est « **Alice Muster — 150,00 € — BEANTRAGT** » (étiqueté
« SIM5 S049 (S1B remesure 25.10) »), encore en demande, **jamais genehmigt**,
et **aucune ligne de retenue** n'existe. La fixture attend une avance
**accordée de 40,00 €** avec une première retenue de 15,00 € (reste 25,00 € ;
après storno, 40,00 €) : ni le montant, ni le statut, ni la retenue ne
concordent ou n'existent. L'approuver serait une écriture.

### F · 1 oracle — aucun compte d'heures de la fixture
`AZK-CLOSING`

`/lohnmonat` » onglet « 🕐 Zeiterfassung » **réellement ouvert** : le mot
« AZK » n'y paraît **pas une seule fois**, et aucune ligne ne nomme une des
cinq (l'écran porte « Vor dem Abschluss zu erfassen 306 » et des filtres
Baustelle / Person / Erfasst von, sur le monde VT2609). Les mouvements de
V-AZK (ouverture 300 min, +120, −60 → clôture 360) ne sont pas posés.
`/loehne` confirme la dépendance (« das AZK-Soll aller Nachweise folgt
sofort ») mais n'affiche aucun volume contractuel pour les cinq.

### G · 2 oracles — la livraison n'est pas posée
`PSA-COST`, `PSA-STOCK-DELIVERED`

`/psakleidung` : l'article de la fixture est là **à son stock d'ouverture** —
« PSA-EX-01 — 10 Stück » — mais les 4 commandes sont **toutes** du monde
VT2609-BE, et « GELIEFERT (IN STATISTIK) » vaut **0,00 €**. La livraison de 5
pièces à 20,00 € qu'attend la fixture n'existe pas : le stock lit **10 et non
15** (`PSA-STOCK-DELIVERED`), et aucune dépense de 20,00 € n'est posée
(`PSA-COST`).

**Ce n'est pas un FAILED** : la précondition manque, elle n'a pas été jouée.
Un FAILED voudrait dire « livraison faite, stock ≠ 15 ». La poser serait une
écriture.

> **Observation annexe — pas un verdict de cellule, à faire trancher** :
> « PSA-EX-01 » apparaît **deux fois** dans le tableau des stocks, avec le même
> stock (10 Stück) et le même minimum (2), là où la fixture ne définit qu'**un**
> article. Doublon de fixture, ou écriture dupliquée ? Aucune contre-épreuve
> posée ici — c'est signalé, pas tranché.

### H · 1 oracle — aucun taux posé pour M01
`RATE-AFTER`

`/loehne` (« Sätze und Regeln mit Gültig-ab »), 125 lignes : les cinq identités
sont bien là nominativement, mais toutes en « **— kein Vertrag —** », et leurs
**treize** colonnes de fonction sont **vides** (seule Elena Beispiel porte
« ±1 », un zusatz individuel). Le catalogue de taux lui-même n'affiche aucune
valeur (« — » partout, hors deux marqueurs « eigen »). Ni le taux **avant**
(base 20,00 € + zusatz 2,00 € → 17600 c) ni le taux **après** (base 22,00 € au
2026-11-04 → 19200 c) n'est lisible.

### I · 1 oracle — aucune Schicht de nuit
`NIGHT-NET`

`/plan/kw45-2026`, relevé de **tous** les créneaux de la semaine : 08:00-16:30,
07:00-15:30, 09:00-17:30, 06:30-15:00, 10:00-18:30. **Aucun 22:00-06:00.** La
variante V-NIGHT (22:00→06:00 moins 30 min = 450 min nets) n'a aucun objet.

## Pourquoi la preuve ENGINE ne sauve aucune de ces cellules

`ist/oracles-moteur.json` (21.10) établit les 56 oracles au moteur, 0 écart.
Cette preuve **reste vraie et sert de référence de calcul** — c'est d'elle que
viennent les soll cités ci-dessus. Mais `CONSIGNES-SIM5.md` §5 est clair :
**ENGINE ne ferme pas une étape d'écran.** Un oracle ne devient vert que sur
preuve `BROWSER_STAGING`. Les 53 cellules restent donc ouvertes, et le relevé
ci-dessus dit **exactement pourquoi** chacune l'est.

---

# Le point à trancher (coordination)

Six transversaux — X05, X06, X07, X08, X11, X13 — **ne peuvent pas être
mesurés sans écrire**. Ce lot a reçu « mesure seulement » et « interdit de
créer ou modifier des données » ; il s'est donc arrêté là plutôt que d'écrire
dans un monde que douze lignes mesurent, ou de deviner un verdict.

Ce n'est **pas** un blocage de l'environnement : le monde porte ce qu'il faut
pour les jouer. C'est une **limite de mandat**. Trois voies, au choix de la
coordination :

1. **Router ces six vers une ligne qui écrit** (S1 les porte déjà au tableau
   des périmètres, avec les comptes et les portes — colonne « À router vers »
   du tableau plus haut). C'est la voie propre.
2. **Élargir explicitement le mandat d'un lot de mesure** à « jouer le geste
   sous test, y compris en écriture », avec la liste nominative des portes
   autorisées. À décider par le propriétaire, pas par un lot.
3. Les laisser ouvertes et l'**assumer** dans le bilan.

Deux remarques pour éclairer le choix : X07 sur une porte défectueuse crée
**deux paiements réels** (et S1C a déjà vu « aucune déduplication au double
clic » sur `S063-M04`) ; X06 demande **deux sessions concurrentes**, ce que la
règle « un compte = une session navigateur à la fois » encadre.

Par ailleurs, trois cellules ont avancé sans être closes, et le gain mérite
d'être repris même si le verdict reste ouvert : **X02(c)** est redémontré le
25.10 (0 ligne sur 5 lectures interdites — avec la nuance « 200-vide, pas
403 »), **X04** gagne sa moitié « motif et version » (réouverture tracée, 5
entrées de Verlauf, rôle de clôture nommé), **X10** gagne sa moitié positive
(destinataire recoupé par deux entrées, `ma:8k3zlj4` = Cem Muster).

# Ce que ce rendu ne fait pas

- Il **ne ferme aucun oracle** : 53/53 restent BLOCKED_ENV, chacun avec son
  motif propre, aucun deviné.
- Il **ne crée rien** dans le monde : aucun rôle, aucune affectation, aucune
  donnée, aucune approbation. Les seules frappes ont été un **filtre** de
  recherche sur `/verlauf` et des **téléchargements**.
- Il **ne tranche pas** l'observation du doublon « PSA-EX-01 », ni la nuance
  « 200-vide vs 403 » de la couche 4 : les deux sont **nommées** pour que
  quelqu'un décide.
- Il **ne met pas à jour** `RUN/COUVERTURE.md` ni `RUN/ist/*.json` partagés :
  ce sont des fichiers de fonte, pas de ce lot. Ses verdicts sont dans
  `VERDICTS.json`, au gabarit du contrat, prêts à être fondus.
