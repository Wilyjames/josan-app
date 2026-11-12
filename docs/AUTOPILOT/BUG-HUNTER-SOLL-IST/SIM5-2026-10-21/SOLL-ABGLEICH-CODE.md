# SIM5-2026-10-21 · Rapprochement des règles — fixture ⇄ code Josan ⇄ Wortlaut

> ⚠ **Document retiré du périmètre O2** par le propriétaire (`CONSIGNES-SIM5.md`,
> commit `8430e14ac`, 21.10.2026) : « Le rapprochement des règles reste porté
> par la ligne de mesure S1, qui le joue à l'écran. Il n'appartient à aucun
> correcteur. » Ce fichier a été écrit AVANT cet ordre, sous un brief depuis
> retiré nommément. Je ne le maintiens plus, je n'en écris pas d'autre, et je
> n'en tire aucun correctif. Il reste ici comme trace technique — chaque
> calcul cité a réellement été exécuté avec le code de 185da26c5 au moment où
> il a été écrit — mais **ce n'est pas le document autoritaire de la
> campagne** : seul `SOLL-ABGLEICH.md` / `PARAMETRES-GELES.json` de S1 fait
> foi. Voir `RUN/etat/o2.json`.

Lot 0, avant toute mesure d'écran. Pour chaque règle que `03-FIXTURE-5-MA.json`
suppose, ce que `origin/bugs947/integration` (185da26c5) applique réellement,
lu dans le code (`fichier:ligne`) et confronté à `docs/ANFORDERUNGEN-WORTLAUT.md`.

**Méthode** : chaque calcul a été rejoué hors écran avec les fonctions pures de
Josan elles-mêmes (`rateFor`, `zusatzFuer`, `netMinutes`, `kategorienLohn`,
`bueroLohnMonat`…), import direct depuis `src/lib` et `src/modules`, sans
toucher le Soll. Aucune valeur du Soll n'a été changée pour faire concorder —
c'est précisément l'erreur que cette campagne cherche (clause maison).

Verdict : **CONCORDE** (le code applique ce que la fixture suppose, vérifié
par exécution) ou **SOLL_TO_DECIDE** (la fixture et un texte du code/Wortlaut
disent autre chose — les deux textes sont cités, rien n'est tranché ici).

---

## 1. Le taux d'une mission — Grundlohn + Funktionszusatz

**Fixture** (`payment_parameters.function_bonus_sources`) : « global 150 SA
+2 EUR et 100 SI +1 EUR ; M05 surcharge individuelle 150 SA +3 EUR ; aucun
taux explicite de fonction ne doit masquer cette composition. »

**Code** : `rateFor(sd, maId, fn, datum)` — `src/lib/lohn.js:994-1006`. Le taux
= Grundlohn individuel (`l.std`) + Funktionszusatz, sauf taux EXPLICITE saisi
pour ce MA et cette fonction (`explizitFuer`, priorité absolue — aucun n'est
semé dans la fixture, donc la branche composée joue). Le Funktionszusatz est
rendu par `zusatzFuer(fn, l, sd)` — `src/lib/lohn.js:1023-1028` : barème
INDIVIDUEL du Mitarbeiter (`l.zusaetze[code]`) s'il existe, sinon le barème
GLOBAL du code (`sd.funktionsZusaetze[code]`). `satzHerkunft` —
`src/lib/lohn.js:1056-1077` — expose la provenance (`art`, `zusatzQuelle`
∈ {eigen, global}) pour que l'écran ne confonde jamais les deux.

**Rejoué** (barème monté avec `funktionsZusaetze:{150:2,100:1}` et
`loehne.M05.zusaetze:{150:3}`, exactement la composition de la fixture) :

| MA | fonction | Grundlohn | Zusatz | quelle | taux €/h | brut 480 min | Soll fixture |
|---|---|---|---|---|---|---|---|
| M01 | 150 SA | 20 | 2 | global | 22 | 17 600 ct | 17 600 ✓ |
| M02 | 100 SI | 18 | 1 | global | 19 | 15 200 ct | 15 200 ✓ |
| M03 | 150 SA | 19 | 2 | global | 21 | 16 800 ct | 16 800 ✓ |
| M04 | 100 SI | 17 | 1 | global | 18 | 14 400 ct | 14 400 ✓ |
| M05 | 150 SA | 20 | 3 | **eigen** | 23 | 18 400 ct | 18 400 ✓ |

Somme des cinq Einsätze = 82 400 ct. `funktionsZusatz` —
`src/lib/funktionen.js:780-785` — rend 0 sans réglage : « on n'invente pas
d'argent », cohérent avec la fixture (« aucun montant codé en dur »,
Wortlaut (37), `docs/ANFORDERUNGEN-WORTLAUT.md:461-468`).

**Verdict : CONCORDE.** La composition Grundlohn+Zusatz global, la priorité
du barème individuel sur le global, et la non-invention d'un montant absent
sont exactement ce que le code fait et ce que Wortlaut (37) et (122)
(`docs/ANFORDERUNGEN-WORTLAUT.md:1870-1885`) décrivent.

---

## 2. La formation UP — payée au Grundlohn, sans supplément

**Fixture** (`training.rule`) : « 4 h * 19 EUR de Grundlohn ; aucun
Funktionszusatz. » `payment_parameters.training_paid_rule` : « UP au
Grundlohn, confirmé dans le contrat de jeu et les références métier ».

**Code** : `UP` est une catégorie de TEMPS, pas une fonction —
`ZEIT_KATEGORIEN` (`src/lib/funktionen.js:192-202`), `bezahlt:true,
zusatz:false`. `zeitKategorie("UP")` rend cette entrée
(`src/lib/funktionen.js:217-219`) ; `funktionsCode("UP")` rend `null` (vérifié
à l'exécution) donc `rateFor`/`zusatzFuer` ne peuvent lui attacher aucun code
de fonction — seul le Grundlohn (`l.std`) s'applique. `kategorienLohn` —
`src/lib/lohn.js:1092-1109` — calcule le Lohn des catégories sans code au
Grundlohn EN VIGUEUR À LA DATE (`grundlohnAm`), « jamais de Zusatz ni de
Zuschlag sur une catégorie » (commentaire, `src/lib/lohn.js:1098-1100`).

**Rejoué** : `rateFor(sd,"M03","UP")` = 19 (le Grundlohn nu de M03, aucun
Zusatz ajouté) ; 240 min × 19 €/h = 7 600 ct = Soll fixture.

**Verdict : CONCORDE.**

---

## 3. Le Büro — au Grundlohn

**Fixture** (`office`) : `rate_cents:2000` = Grundlohn de M05, `net_minutes:240`,
`gross_cents:8000`.

**Code** : `bueroLohnMonat(eintraege, sd, monat, konfig)` —
`src/modules/lohn/buero.js:932-951` : « Le taux Büro est le GRUNDLOHN
individuel (std) — le Büro ne porte ni Funktionszusatz ni Zuschläge »
(`src/modules/lohn/buero.js:908-912`). Le montant ne compte QUE les écritures
VALIDÉES (`geprueft:true`, Bloc 15 — « Seules les informations saisies et
validées par le Lohnmanager font foi »), sinon `betrag` reste à 0 et seul
`erfasst` (le suivi) bouge.

**Rejoué** (`bueroLohnMonat` avec une écriture `{maId:"M05", stunden:4,
geprueft:true}`, mois 2026-11) : `betrag = 80` € = 8 000 ct = Soll fixture.
**Avec `geprueft:false`** (jamais encore validée par le Lohnmanager) :
`betrag = 0` — le même geste à l'écran, non validé, ne paie rien.

**Verdict : CONCORDE, avec une condition que la fixture ne nomme pas
explicitement.** `office.requires_review:true` dans la fixture laisse
entendre cette même exigence (une revue avant paiement), mais ne dit pas
littéralement « la validation Lohnmanager est la condition qui fait
basculer `betrag` de 0 à 8000 ». Ce n'est pas une contradiction — la fixture
est muette, le code tranche — donc pas de SOLL_TO_DECIDE ici, seulement un
point d'attention pour la mesure d'écran : S128/S126/S130 doivent vérifier
que l'écriture Büro de M05 est bien `geprüft` avant de lire 8 000 ct, sinon
l'écart observé ne serait pas un défaut mais une étape manquante du scénario.

---

## 4. La pause — 30 min retirées d'une Schicht 08:00-16:30

**Fixture** (`payment_parameters.net_hour_definition`) : « 08:00-16:30 moins
30 minutes = 480 minutes. »

**Code** : `netMinutes(von,bis)` — `src/lib/lohn.js:926-929` — calcule la
durée brute puis retranche `pauseMinFor(d)` (`src/lib/lohn.js:804`), qui lit
`PAUSENREGEL` (`src/lib/lohn.js:789`) : réglage par défaut
`[{h:5,min:30},{h:9,min:45},{h:10,min:60}]` (`PAUSE_DEF`,
`src/lib/lohn.js:790`). Une Schicht de 8 h 30 (510 min bruts) franchit le
palier `h:5` (≥5 h de travail → 30 min de pause) sans atteindre `h:9` : pause
= 30 min.

**Rejoué** : `netMinutes("08:00","16:30")` = **480** (exécuté, vérifié).

**Verdict : CONCORDE.** À noter pour la mesure : cette Pausenregel est la
règle de la PAIE (`lib/lohn.js`), distincte et volontairement séparée de
`lib/lnwMaterial.js#pauseMinuten` — « la pause du Nachweis, et non celle de
la paie » (`src/lib/lnwMaterial.js:1018-1028`, règle « bis 10 Std.: 30 Min. ·
über 10 Std.: 60 Min. »). Les deux rendent 30 min pour 08:00-16:30 (aucune
divergence sur ce cas), mais un contrôle sur une Schicht plus longue ou de
nuit devra lire la bonne des deux portes selon l'écran mesuré (Nachweis vs
fiche de paie) — ce n'est pas un écart, c'est une distinction documentée du
code qu'il ne faut pas confondre à l'écran.

---

## 5. La Rentabilität je Baustelle et le Wirtschaft — origines de coûts et recette

**Fixture** (`sites[].other_costs_cents`) suppose six origines directement
attribuées à une Baustelle : `material, fuel, accommodation, vehicle, manual`,
plus pour B `training_tuition` et `psa_delivery`.

**Code — les origines qui remontent réellement, et comment** :

- **Paie** (`lohn`) — `buildGeld` (`src/lib/geld.js`) calcule `lohnBy` par
  Einsatz via `lohnVoll` (`src/lib/lohn.js:762-788`), puis
  `rentabilitaetJeBaustelle` (`src/modules/statistik/logic.js:1093` et
  suiv.) l'agrège par Baustelle (décision 4, `lohnTeileBy` par Lohnart —
  commentaire `src/modules/statistik/logic.js:1095-1099`).
- **Matériel** — `kostenAusMaterial` (`src/modules/statistik/sammler.js:65`)
  : consommé/cassé/perdu, **attribué à `b.baustelle`**
  (`src/modules/statistik/sammler.js:100` : `baustelle: clean(b.baustelle)
  || null`) — direct, comme la fixture le suppose.
- **Kraftstoff réel** — `kostenAusKraftstoff`
  (`src/modules/statistik/sammler.js:244`), attribué à la Baustelle de la
  demande de carburant acceptée (pas à l'estimation km×conso×prix, qui se
  tait dès que le réel existe — `baustellenBasis`,
  `src/modules/statistik/logic.js:554-592`, règle anti-double-compte).
- **Unterkunft** — `kostenAusUnterkunft`
  (`src/modules/statistik/sammler.js:447`), via les Zuordnungen chantier↔
  logement (direct par Baustelle quand la Zuordnung existe).
- **Fuhrpark** (pannes/entretiens) — `kostenAusEreignissen`
  (`src/modules/statistik/sammler.js:397`).
- **Coûts manuels** (Verwaltung + Statistiker) — `kostenPositionen`, décidés
  par `decisions[]` (Vorschlag/Manuell/Pauschal/Ablehnen — S123) et ventilés
  par `verteileKostenPositionen` (`src/modules/statistik/logic.js:850-920`).
- **Formation** — `kostenAusSchulungen`
  (`src/modules/statistik/sammler.js:362-376`) : catégorie `ausbildung`,
  **`baustelle: null`** explicitement posé
  (`src/modules/statistik/sammler.js:373` : « une formation profite à tous
  les chantiers suivants »). → **voir SOLL_TO_DECIDE ci-dessous.**
- **PSA** — `psaBestellungLiefern`
  (`src/modules/verwaltung/repository.js:3173-3192`) : catégorie
  `psa_kleidung`, **`baustelle: null`** explicitement posé
  (`src/modules/verwaltung/repository.js:3189`).

Toutes ces origines entrent par `abgeleiteteKosten`
(`src/modules/statistik/sammler.js:600-610`), sans ressaisie — Wortlaut §20 :
« le statistiker doit avoir en sa possession TOUT LES KOSTEN (lohn également)
qui remonte pour les chantiers » (cité en tête de
`src/modules/statistik/sammler.js:6-7`).

### SOLL_TO_DECIDE — formation et PSA : coût direct au chantier, ou pauschal sur tous ?

**Fixture** : site B porte `training_tuition_cents:10000` et
`psa_delivery_cents:2000` **dans `sites.B.other_costs_cents`**, donc
directement imputés au coût de B dans `COST-B` (67 800 ct) et `RESULT-B`
(−3 800 ct).

**Code** : `kostenAusSchulungen` et `psaBestellungLiefern` posent tous deux
`baustelle: null` — ce ne sont PAS des coûts directs d'un chantier dans le
code actuel ; ils entrent dans le pool Pauschal
(`verteileKostenPositionen`, branche `eff.pauschal || !eff.baustelle`,
`src/modules/statistik/logic.js:900-920`) et se répartissent pro_kopf_tag
(ou selon le modèle réglé) sur **tous** les chantiers actifs de la période —
A, B et C — pas seulement sur B.

Rien dans la fixture, le contrat (`02-SOLL-144-ETAPES.json`) ni le Wortlaut
lu (`ausbildung`, `psa_kleidung` dans `KAT_LABEL`,
`src/modules/statistik/kostenKategorien.js:19,25`) ne tranche cette question
à l'octet : le commentaire du code (« une formation profite à tous les
chantiers suivants ») est une décision de conception déjà écrite, mais
aucune pièce autorisée (contrat, Wortlaut) ne dit que c'est la règle
MÉTIER que le propriétaire veut pour CE cas (formation d'un salarié affecté à un
chantier précis, dans le cadre d'une mission datée et payée par ce
chantier). **Ce n'est pas corrigé ici** — c'est un écart potentiel entre ce
que la fixture suppose (coût direct) et ce que le code fait (coût général) :
si la mesure d'écran (S123/S124/S125, Rentabilität de B) confirme que
`kostenAusSchulungen`/`psaBestellungLiefern` posent bien `baustelle:null` en
pratique, l'écart se classe `SOLL_TO_DECIDE`, pas `FAILED` — le propriétaire tranche
si la formation/le PSA d'un salarié doit porter directement sur SON chantier
du jour, ou rester un coût socialisé.

### La recette (`erloes`) — « heures vendues × tarif client »

**Contrat** (`numeric_oracles` `REVENUE-A/B/C`) : formule déclarée « heures
vendues * tarif client de la commande ». Arithmétiquement vérifié sur la
fixture : A = (8h×50€ M01)+(8h×40€ M02) = 720 € = 72 000 ct ✓, et pareil pour
B et C (`sites[].sales_rates_cents`).

**Code — ce qui calcule RÉELLEMENT l'Erlös d'un chantier pour la
Rentabilität** : ce n'est PAS un calcul heures×tarif direct à ce niveau.
`buildGeld` (`src/lib/geld.js:201-247`) dérive `erloes[e.id]` du **registre
de factures rapprochées** : priorité absolue à la Rechnungs-Nr posée AU
KASTEN (`byNr`, `src/lib/geld.js:216-217`, commentaire « Rechnungs-Nr am
Kasten = maßgebliche, explizite Zuordnung → greift IMMER » — changement du
21.10 au matin, commit `0b556f1`), sinon A-Nummer / lien manuel / nom de
Baustelle, avec répartition proportionnelle aux minutes nettes quand
plusieurs Einsätze partagent une facture (`alloc`, `src/lib/geld.js:207-209`).
Le calcul « heures × tarif de vente » (`preisVon`,
`src/modules/projekte/logic.js:65-69`) EXISTE dans le code, mais sert un
écran différent — le budget consommé d'un **Projekt** (Projektmanager,
`verbraucht`/`PROJECT-COST` chap. 5), pas la colonne Erlös de la
Rentabilität par Baustelle (chap. 25, Statistiker).

**Verdict : pas de contradiction de règle d'argent, mais une précision à
porter à la mesure.** L'oracle numérique du contrat est juste
arithmétiquement (la fixture est cohérente avec elle-même), mais son
`formula` textuelle ne nomme pas le bon mécanisme de Josan pour la
Rentabilität : à l'écran, S094/S095 (rapprochement de facture) doivent poser
une facture dont le montant net correspond exactement à heures×tarif pour
que `REVENUE-A` sorte à 72 000 ct par CE chemin — sinon la mesure confondrait
un écart de MÉCANISME (facture non posée, ou posée sans Rechnungs-Nr
correspondante) avec un écart de MONTANT. Ce point n'entre pas en
`SOLL_TO_DECIDE` (aucune règle d'argent contestée, juste une clarification de
chemin) mais doit guider la reproduction de S4/S094 : il faut REJOUER le
rapprochement de facture (créer la facture, poser sa Rechnungs-Nr, la lier
aux Einsätze), pas seulement vérifier `sales_rates_cents` à l'écran.

---

## 6. Les écrans qui refusent une date future

| Écran / acte | Porte | Fichier:ligne | Nature du refus |
|---|---|---|---|
| **Clôture de mois** | `zukunftFehler` | `src/modules/abschluss/repository.js:92-93` | **Refus explicite, au magasin** : « Ein Monat in der Zukunft wird nicht geschlossen » — comparaison `monat > laufenderMonat()`. Appelé par `setzen` (`src/modules/abschluss/repository.js:200`). CONCORDE avec `calendar.monthly_close_available_from` de la fixture. |
| **Durchführung (constat terrain)** | `istFaellig` | `src/modules/durchfuehrung/logic.js:201-217` | **Filtre de présentation, pas un refus au magasin** : une Schicht n'entre dans `arbeitsliste` (`src/modules/durchfuehrung/logic.js:250`) que si `jetzt >= fin de la Schicht`. Mais `durchfuehrungRepository.setzen` (`src/modules/durchfuehrung/repository.js:242`) ne revérifie PAS `istFaellig` — seule la fermeture de mois (`korrekturKontext`, ligne 152) y est contrôlée. Un appel direct au magasin avec une date future n'est donc pas refusé par le magasin lui-même, seulement absent de la liste de travail de l'écran. |
| **Ist-Zeiten (temps réel, saisie MA)** | garde d'écran | `src/legacy/App.jsx:21145` (`dd&&dd<=new Date()&&e.wirk.zaehlt`) | **Filtre de présentation** : le panneau de saisie `mc-ln-ist` n'apparaît que pour `dd<=new Date()`. `saveIst` (`src/legacy/App.jsx:20644` et suiv.) ne revérifie pas la date lui-même — seule la clôture de mois y est contrôlée (`abschlussRepository.istGeschlossen`). |
| **Présence (vor Ort / unterwegs / Feierabend)** | garde d'écran | `src/legacy/App.jsx:20998` (`isToday&&...`) | **Filtre de présentation uniquement** : les trois boutons ne s'affichent que sous `isToday`. La porte pure `anwesenAuftrag` (`src/modules/zeitbefund/einbindung.js:141-166`) ne porte AUCUNE condition de date — un appel direct (hors écran) pour un jour futur ne serait pas refusé. |
| **Check-in (« Ich bin vor Ort »)** | `schichtTorFehler` | `src/data/schichtTor.js:136-140`, appelé par `checkinBuchen` (`src/modules/antraege/repository.js:1515-1520`) | **Refus au magasin, mais PAS sur la date** : `schichtTorFehler` ne juge que « cette Schicht a-t-elle encore lieu » (`niemandVorOrt`, décision n°245 — `src/data/schichtTor.js:17-25,63-67`), jamais si son jour est déjà passé. L'écran `CheckinBlock` (`src/modules/antraege/components/MaSonstigeAntraege.jsx:26-33`) filtre par semaine + `schichtFindetStatt(e)`, **sans filtre `isToday`** — toutes les Schichten `findetStatt` de la semaine chargée affichent le bouton, y compris un jour futur de la même semaine. |

**Verdict : partiellement CONCORDE, un point à vérifier à l'écran, pas à
trancher ici.** Seule la clôture de mois porte un refus explicite et
vérifiable au magasin. Les quatre autres (`Durchführung`, `Ist-Zeiten`,
`Présence`, `Check-in`) reposent sur un FILTRE D'ÉCRAN (bouton absent /
ligne absente de la liste), pas sur une porte qui refuse l'acte lui-même si
on la sollicite directement. La fixture (`calendar.current_day_track`) dit
« si une fenêtre réelle est requise, attendre ou marquer
BLOQUÉ_CALENDRIER » — ce qui est cohérent avec un filtre d'écran (l'écran
n'offre simplement pas le geste avant le bon jour). **Ce n'est donc pas, en
soi, un écart** : mais la mesure (S051 Check-in, S079 Sakra/Durchführung)
doit vérifier que le bouton est bien ABSENT pour un jour futur sur CES
écrans précis, et noter — sans la corriger ici — l'asymétrie avec la
clôture de mois (seule porte dont le refus survit à un appel direct, donc la
seule dont le Gate Sweep peut prouver la garde sans passer par l'écran). Si
la mesure constate qu'un Check-in ou une Ist-Zeit pour un jour futur de la
semaine EST acceptée à l'écran (bouton visible + action aboutie), c'est un
écart `CONFIRMÉ` à tester et corriger en boucle (point 3 de la tâche),
puisque `checkinBuchen`/`saveIst` n'ont aucune garde de date — seulement
`schichtTorFehler` (shift annulée) et la clôture de mois.

---

## Résumé des verdicts

| Règle | Verdict |
|---|---|
| Taux de mission (Grundlohn + Funktionszusatz global/individuel) | **CONCORDE** |
| Formation UP au Grundlohn sans Zusatz | **CONCORDE** |
| Büro au Grundlohn (soumis à validation Lohnmanager, non contredit par la fixture) | **CONCORDE** |
| Pause 480 min nettes sur 08:00-16:30 | **CONCORDE** |
| Origines de coûts de la Rentabilität (paie, matériel, carburant réel, logement, Fuhrpark, coûts manuels) | **CONCORDE** |
| Formation et PSA : coût direct au chantier (fixture) vs coût socialisé `baustelle:null` (code) | **SOLL_TO_DECIDE** |
| Recette = heures × tarif client : juste arithmétiquement, mais le mécanisme réel est le rapprochement de facture (Rechnungs-Nr), pas un calcul direct à la Rentabilität | précision de reproduction, pas un écart |
| Refus d'une date future : clôture de mois | **CONCORDE** (porte au magasin) |
| Refus d'une date future : Durchführung, Ist-Zeiten, Présence, Check-in | filtres d'écran seulement, aucune garde de date au magasin — à vérifier par la mesure, pas tranché ici |

Aucune valeur du Soll (`SOLL-RECALCUL.json`, `02-SOLL-144-ETAPES.json`) n'a
été modifiée pour produire ce document. Les deux points `SOLL_TO_DECIDE`
restent ouverts pour le propriétaire.
