# TEST-ULTIME — DATA LINEAGE / SOURCE UNIQUE

| fait métier | source autoritaire | écrivain(s) | événement/trigger | consommateurs | calcul secondaire détecté ? | preuve | état |
|---|---|---|---|---|---|---|---|
| distance Unterkunft → Baustelle (`unterkunft.entfernungKm`) | `lib/geo.js#distanceKm`, alimenté par `stammdaten.baustellenAdr` via `lib/baustellen-adresse.js#baustellenAdresse` — **jamais** par le nom du chantier (n°175) | `unterkunftRepository.aendern({entfernungKm})` ; saisie manuelle assumée dans le formulaire Ändern (n°176) | clic « 🌍 km berechnen » sur la carte Unterkunft ou dans le formulaire | carte Unterkunft (`🌍 … km`), formulaire Ändern (champ KM) | **oui, et ce n'est PAS le même fait** : `unterkunft/logic.js#optimierungsVorschlaege` reçoit un `dist(a,b)` Unterkunft↔Unterkunft (proximité entre deux logements, pour un regroupement), pas Unterkunft↔Baustelle. Deux concepts distincts, documentés comme tels — aucun consommateur ne les confond | TEST 15, clause finale, 17.08 : 22,7 km à l'écran, recoupés à 0,9 km près par le calcul indépendant du module Kraftstoff (43,6 km A/R Ludwigshafen↔Speyer) | **PROUVÉ** |

| tarif horaire d'un code pour un MA (`€/h` du Lohn) | `lib/lohn.js#rateFor` : taux EXPLICITE `sd.loehne[ma][fonction]` s'il est saisi, sinon `std` + `zusatzFuer` (Zusatz propre `l.zusaetze[code]` > global `sd.funktionsZusaetze[code]`) ; sans `std` → 0, jamais de montant inventé | DEUX éditeurs, UN store : legacy `App.jsx#LohnSaetze` (Verwaltung → Stundenlöhne : global + propre + explicite) et `modules/lohn KonditionenTab` (explicite seulement) — tous deux via `setStammdaten` sur `sd.loehne`/`sd.funktionsZusaetze` | saisie du Lohn-Manager/Admin ; le Lohn-Monat recalcule immédiatement | Lohn-Monat (module LohnBereich), Lohn-Monat legacy, Nachweis (`zusatzFuer` sorti à l'audit JOSAN-P0-004 pour que la fiche et le Stundenzettel disent le MÊME chiffre) | **non** — la provenance affichée au réglage (title « 18 € + 2 € = 20 €/h ») est le même `rateFor`, pas un second calcul ; module et legacy Lohn-Monat mesurés égaux (165,00 €) | TEST 44, 17.08 : différentiel 0→150→135→165→0 aux deux bouts | **PROUVÉ** |

Exemples de faits à enregistrer lorsqu'ils sont rencontrés :
heures réelles, coût Kraftstoff, solde Urlaub, stock, coût Unterkunft, budget Projekt, Notation, statut Schicht.

Ne pas pré-remplir la source autoritaire par supposition : la prouver depuis Wortlaut ou le chemin réel de l'application.

| « heures de catégorie payées × taux » (UP/Krank/Urlaub/Feiertag) | `lib/lohn.js#kategorienLohn` (n224) | grille n°104 `sd.absenzRegeln` + catalogue `ZEIT_KATEGORIEN` + `sd.loehne[ma].std` | `nachweisMonat` (Lohnkosten/Grundlohn) · `berechneLohnMonat` (rows/brutto) · `datevZeilen`+`csvMonat` (module) · legacy LohnMonatView rows/CSV/DATEV · **n225 (17.08)** : `maVerlauf` (écran/CSV/PDF Verlauf, via `kategorienVerlauf`) · legacy `maWochen` · legacy `printLohnabrechnung` | double moteur SUPPRIMÉ le 17.08 (le Nachweis calculait seul) ; n225 SOLDÉ : toutes les surfaces de paie lisent l'autorité. **`geld.buildGeld` N'EST PAS un consommateur — DÉCISION n225** : il calcule le coût imputable aux BAUSTELLEN (une journée Krank n'a pas de chantier) ; « coût personnel total » et « coût par chantier » sont DEUX faits, documentés ici pour que personne ne les « unifie » par erreur |
| « journées Feiertag d'un mois » | `nachweis.js#kategorienAusDaten` (n223) | liste 🎌 `sd.zuschlaege.feiertage` (Werktage, sauf jour travaillé) | Nachweis, Lohn-Monat, DATEV, AZK-Ist | à ne pas confondre avec le Zuschlag FZ (heures TRAVAILLÉES un férié) — deux faits, deux moteurs, documentés |
| « la majoration ÜZ due pour un mois » (régime « ausbezahlt ») | `lib/lohn.js#ueberzeitZuschlagFuer` (n229) — autorité UNIQUE | régime `ma.ueberzeit` + volume `sd.vertragStunden` + taux `sd.zuschlaege` (ÜZ %) + `sd.loehne[ma].std` | recalcul immédiat à chaque lecture d'un mois | `nachweisMonat` (ligne UEZ + plafond AZK) · `berechneLohnMonat` (Zuschläge/Brutto/lignes dépliées) · `datevZeilen`+`csvMonat` · `maVerlauf` (mois) · legacy `LohnMonatView` + son DATEV | avant n229 : **oui**, le Nachweis calculait seul et la paie ignorait — SOLDÉ, les quatre surfaces lisent la même fonction | prod 17.08 : 22,50 € identiques au Nachweis, au Lohn-Monat et dans le fichier DATEV (`8102;5.00;22.50`) ; différentiel régime azk → 0 € partout | **PROUVÉ** |
| « les heures au-delà du volume du contrat » | **DEUX FAITS DISTINCTS, documentés ici pour qu'on ne les unifie jamais** : (a) *heures PAYÉES au-delà du Soll* → `ueberzeitZuschlagFuer` (base : Einsätze + catégories payées) ; (b) *temps DOCUMENTÉ au-delà du Soll* → `vertrag.js#azkMonat` (base : Ist, qui compte aussi Krank/Urlaub même non payés) | (a) réglages de paie · (b) Nachweis/AZK | (a) au calcul du mois · (b) au calcul du mois | (a) paie et exports · (b) compte d'heures et son journal | **non — concepts différents** : on ne majore pas de 25 % une heure non travaillée, et un compte d'heures crédite le temps documenté | prod 17.08, MÊME MA/mois : régime zuschlag → 5 h payées (15 − 10) ; régime azk → 45 h au compte (55 − 10). Les deux mesures coexistent sans se contredire parce qu'elles ne répondent pas à la même question | **DOCUMENTÉ** |
| « le Brutto d'un mois pour un MA » | `lib/lohn.js#geldLinie` (n230) — autorité UNIQUE de l'ARRONDI : **la ligne d'argent est la ligne de Lohnart du MOIS, arrondie une fois au centime ; un total n'est que la somme de ses lignes déjà arrondies**. La MATIÈRE reste `zuschlaegeFuer` (euros exacts, qui ne doivent PAS être arrondis — corollaire du n°65) | `zuschlaegeFuer` (exact) + `kategorienLohn` + `ueberzeitZuschlagFuer` (déjà arrondis par ligne) | à chaque affichage/export, sur les lignes du mois | `nachweisMonat` · `berechneLohnMonat` · `maVerlauf` · `datevZeilen`/`csvDatev`/`csvMonat` · legacy `LohnMonatView` + son DATEV/CSV · `printLohnabrechnung` (PDF) · Excel | avant n230 : **oui** — le Nachweis/DATEV arrondissaient par ligne (355,79 €), l'écran/CSV/PDF/Excel au total (355,78 €) ; le fichier du Steuerberater ne s'additionnait plus au Brutto de son voisin. SOLDÉ | prod 17.08, build `wQqmnooE`, même sonde, même instant : Nachweis 621,29 € = écran 621,29 € = CSV 621.29 = Σ Lohnarten DATEV 270.00+288.00+12.66+50.63 = 621.29 | **PROUVÉ** |
| « le total AFFICHÉ d'une ligne de paie (un Einsatz) » | `lib/lohn.js#einsatzAnzeigeTotal` (n230) — dérivée de `geldLinie` mais un fait d'ÉCRAN distinct : la somme de ce que la ligne MONTRE | `lohnVoll`/`lohnEinsatz` (grund + liste de Zuschläge), chacun arrondi au centime pour la peinture | au rendu de chaque ligne | 4 surfaces : écran legacy Lohn-Monat (lignes dépliées), détail MA-Verlauf legacy, les deux tables par Einsatz de `LohnBereich.jsx`, fiche de paie PDF | avant n230 : **oui** — la ligne peignait ses puces arrondies (12,66 · 50,63) à côté d'un total calculé sur l'exact (198,28) : le lecteur qui additionne ce qu'il voit trouvait 198,29 et se croyait en erreur | prod 17.08 : ligne So 23.08 → `135,00 € · Nachtzuschlag 12,66 € · Sonntagszuschlag 50,63 €` → **198,29 €**, et 135,00 + 198,29 = 333,29 = Grundlohn 270,00 + Zuschläge 63,29 du parent | **PROUVÉ** |
| « quelle absence est payée pour quel contrat » | `sd.absenzRegeln` (surcharges) + standard n°64 codé dans `vertrag.js#absenzBezahlt` | UN SEUL écrivain : la grille n°104 (KonditionenTab) — depuis n226 chaque écriture passe par `logEreignis` | `absenzBezahlt` lu par la grille (affichage) ET `kategorienLohn` (argent) ET `nachweis.js` — affichage = paie par construction | ÉTAT RÉEL 17.08 : 7 surcharges `{urlaub:false}` (tous les non-Vollzeit), antérieures à la trace, auteur inconnaissable — décision métier en réserve TEST 46 ; Vollzeit sans surcharge |
| « le Brutto d'un mois **CLOS** » | **DEUX AUTORITÉS NON RÉCONCILIÉES — défaut n°231, TEST 48 clause F** : (a) la **photo** figée à la clôture (`modules/abschluss`, affichée et comparée en continu) ; (b) le **recalcul vivant** (`modules/lohn/logic.js` : `csvMonat` l.536, `datevZeilen` l.572, `csvDatev` l.609), qui ne lit à aucun moment l'état de clôture | (a) écrite une fois au clic de clôture, avec son auteur et son motif au Verlauf · (b) recalculée à chaque export depuis les règles VIVANTES | (a) à la clôture / réouverture · (b) à chaque clic PDF/Excel/CSV/DATEV | (a) le bloc Monatsabschluss et son message d'écart (`MonatsAbschluss.jsx` l.165) · (b) **les fichiers qui sortent de la maison** | **OUI — c'est le défaut.** Le piège classique : tant qu'aucune règle ne bouge, (a) et (b) donnent le même nombre, et rien ne se voit. Ne PAS bénir deux moteurs parce qu'ils coïncident aujourd'hui | prod 17.08, build `wQqmnooE`, mois 2026-08 clos : (a) **709,29 €** · (b) **759,91 €** après un seul geste (SZ 50 % → 100 %). L'écran nomme l'écart, les deux fichiers l'ignorent | **RÉCONCILIÉ (n231)** |

**Levée du n°231 — comment les deux autorités sont réconciliées sans en supprimer une.** Les deux faits sont RÉELS et différents : la photo est *ce sur quoi on s'est appuyé pour payer*, le recalcul vivant est *ce que disent les règles d'aujourd'hui*. On n'en supprime donc aucun — on interdit qu'ils circulent **séparés**. Depuis `abschluss/logic.js#abschlussVermerk` (autorité unique de la comparaison, bâtie sur `abweichungZumSchnappschuss` — celle que l'écran lit déjà), les quatre portes d'export émettent le vivant **accompagné** de la photo et de l'écart, dans la même ligne. Un fichier ne peut plus sortir en portant l'un sans l'autre. Prouvé en prod le 17.08 (build `CO6IyF9m`) : écran `88,00 € → 709,29 € (+621,29 €)` == fichiers `geschlossen;88.00;+621.29`, la `Summe` valant toujours `709.29`.
| « combien de jours de congé ce salarié a-t-il RÉELLEMENT pris » | `lohn/nachweis.js#einTagEineKategorie` — **l'autorité est la paie**, pas le compteur de congés : c'est elle qui tranche à quelle catégorie appartient un jour calendaire (`KATEGORIE_VORRANG`) | l'approbation d'un Urlaubsantrag écrit le RÉSERVÉ (`urlaubKonto[ma].genommen`) ; la saisie d'une autre catégorie sur le même jour (Krank, UP, Büro…) déplace le fait chez l'autorité | `verwaltung/logic.js#belegteTageAusFakten` → `#verdraengteUrlaubstage` → `#urlaubGenommenEffektiv` (l'EFFECTIF) et `#urlaubRest`/`#urlaubRestAnzeige` (le solde), consommés par **trois** écrans : `VerwaltungBereich.jsx` tableau, `VerwaltungBereich.jsx` fiche individuelle, `legacy/App.jsx#MaStunden` (MITARBEITER-ANSICHT → Stunden) | **n°235, corrigé et re-mesuré le 18.08** : il y avait DEUX vérités pour un droit du salarié — la paie reconnaissait 2 jours, le compteur de congés en débitait 5. Ce ne sont PAS deux faits différents : `genommen` était un ENREGISTREMENT de réservation, pas une mesure. Il reste affiché (`gebucht 5`) comme procès-verbal, mais il ne décide plus ; l'autorité est unique et les trois consommateurs disent le même nombre. Prouvé en production : `2` partout, `2 + 3 = 5`, `Rest 24 − 2 = 22` |
| « ce point de paie est-il libéré ? » (Lohn-Klärung, Bloc 13) | `lohn/klaerung.js` — le **statut du cas** est le fait ; `#offeneFaelleImMonat` en est l'autorité de lecture par mois (n°236, 18.08) | `#anlegen` (`Klärung erforderlich`) → `#fragen` (`Frage gesendet`) → `#antworten` (`Antwort erhalten`, écrit depuis `DurchfuehrungBoard.jsx`) → `#geklaert` (`geklärt`) → `#freigeben` (`für Lohn freigegeben`) | chaque geste du circuit, tracé au Verlauf (`domaene: lohn`) sous un ref unique | `KlaerungTab.jsx` (la liste) · **et depuis n°236 les deux portes de la paie** : `abschluss/logic.js#abschlussPruefung` (7ᵉ point `klaerung`) et `LohnBereich.jsx` (bandeau rouge de l'écran Lohn) | **n°236 — le fait n'avait AUCUN consommateur du côté de la paie.** Il était écrit, tracé et affiché sur son propre onglet ; ni la ligne du mois ni la clôture ne le lisaient. Le dernier statut s'appelle « für Lohn freigegeben » et ne libérait rien. Famille (ii). Une seule autorité désormais, deux consommateurs qui ne refiltrent pas | prod 18.08, chunk `index-FnGe9bZ7.js` : `16 OFFEN` ↔ `17 OFFEN` selon l'état du cas, argent inchangé (`88,00 €`) dans les deux | **RÉSOLU** |
| **état de clôture d'un mois** (`offen` / `geprueft` / `geschlossen`) | `state:monatsabschluss` via `abschlussRepository` | `schliessen` / `oeffnen` (profil GF/Lohn/Admin, motif obligatoire à la réouverture) | geste écran `MONATSABSCHLUSS` | **cinq** portes d'export (CSV + DATEV module, CSV + DATEV legacy, **DATEV Büro** depuis le n°238) + le panneau `MonatsAbschluss` | une seule autorité : `abschlussVermerk`. Le n°238 a ajouté la cinquième consommatrice |
| **Bürolohn d'un mois** | `state:buero` (entrées **validées** seulement) + `bkonfig` (Fixgehalt) | `bueroRepository`, validation du Lohnmanager | saisie/validation Büro | `bueroLohnMonat` → `bueroDatevZeilen` → `bueroCsvDatev` (fichier `DATEV-Buero-<mois>.csv`) | **fait distinct** du Lohn chantier — Lohnarten `1010`/`1011` vs `1000`. Wortlaut n°143 : deux exports séparés, jamais un fichier commun |
| **ce qui est VERSÉ (AUSZAHLUNG)** | `mitAbzuegen(res, abzuegeJeMitarbeiter(...))` dans `LohnBereich.jsx` | Kraftstoff/Vorschuss confirmés | confirmation d'un Abzug | table du module Lohn-Monat, PDF, Excel, CSV, DATEV (`Lohnart 2000`) | **l'écran legacy `LOHN-GRUNDLAGE` ne porte PAS ce fait** — il s'arrête au brut, ce que son titre annonce. Deux concepts distincts, pas deux autorités du même. ⚠ mais les deux portes DATEV écrivent le **même nom de fichier** (RETEST-QUEUE P2) |
| **la photo d'un mois clos** | `schnappschuss({ lohnRes })` | clôture | geste `Trotzdem schließen` / `Monat schließen` | `abweichungZumSchnappschuss` → bandeau d'écart + les cinq portes | ⚠ **ne retient que `summe.brutto`** : l'`AUSZAHLUNG` n'est pas photographiée (RETEST-QUEUE P1) |
| **`auszahlung` du MOIS FIGÉ** (ce que les hommes ont touché le jour de la clôture) | `abschluss/logic.js#schnappschuss` → `state:monatsabschluss[monat].schnappschuss.lohn.auszahlung` | écrit UNE fois, par `MonatsAbschluss#schliessen`, à partir de `resA.summe.auszahlung` (autorité vivante : `lohn/logic.js#mitAbzuegen`, alimentée par `abzuegeJeMitarbeiter` = Anträge + Kraftstoff) | clic `Monat schließen` / `Trotzdem schließen` | `abweichungZumSchnappschuss` → bandeau d'écart de `MonatsAbschluss.jsx` ; `abschlussVermerk` → `MonatAbschlussAuszahlung` / `MonatAbweichungAuszahlung` des 5 portes d'export | n°240. **Une photo antérieure au n°240 n'a pas ce champ** : il vaut `null`, l'écart vaut `null`, et l'écran l'annonce (`Beim Abschluss wurde keine Auszahlung festgehalten — nur der Brutto-Vergleich ist möglich.`). On ne le RECALCULE pas : un versé recalculé aujourd'hui serait celui d'aujourd'hui, pas celui du jour de la clôture |
| **Bruttolohn mensuel par Mitarbeiter — TROISIÈME porte DATEV** (constat n°241, **non tranché**) | `statistik/StatistikBereich.jsx#datevLohn` part de `buildGeld(...)`/`G.lohnBy`, **pas** de `berechneLohnMonat` | `buildGeld` | clic « DATEV Lohn » sur l'écran Rentabilität, sur la PÉRIODE affichée (pas le mois) | `datevLohnCsv` → fichier `DATEV_Lohn_<ankerKey>.csv` | **PAS de collision de nom** (préfixe `DATEV_`, pas `Josan_`) — donc hors du défaut n°241. Mais c'est une **autorité concurrente** pour un fait que `berechneLohnMonat` porte déjà : deux calculs du même Bruttolohn, sortis chez le même Steuerberater sous deux fichiers. **À instruire** : même fait (une autorité doit nourrir les deux) ou concepts genuinement différents (période analytique ≠ mois de paie) ? Ne pas bénir les deux parce que les nombres coïncident aujourd'hui |
| **coût réel d'une demande de carburant** | `kraftstoff/repository.js#annehmen` → `anfrage.betragFreigegeben` | le Kraftstoff-Manager, au geste `✓ Annehmen & senden` (le `betragVorschlag` calculé par `km.js` n'est qu'une **aide au calcul** et reste stocké à côté) | décision d'approbation | cumul `bisher diesen Monat` du Leitstand · colonne `KOSTEN` de l'Auswertung (`⛽ AUS ANFRAGE`) · `Gesendet:` sur l'écran du Mitarbeiter · les 4 notifications | **TEST 54 — autorité UNIQUE et prouvée.** Les deux montants coexistent volontairement (le Wortlaut l'exige : « on doit pouvoir voir le montant proposer par le tableau et le montant freigegeben »), mais **un seul est consommé**. Mesuré : `7,00 €` aux trois consommateurs, `8,62 €` nulle part ailleurs qu'en regard, comme proposition |
| **« qui prend la voiture pour aller au chantier »** — ✅ **TRANCHÉE au TEST 57 (n°246)** | (a) colonne « mit Auto » de l'Einsatzplanung · (b) demande de carburant **approuvée** portant un `schichtId` et un véhicule | (a) l'Einsatzplaner — et le Kraftstoff-Manager, à qui le Wortlaut donne le droit d'écrire cette colonne · (b) `#annehmen` | (a) planification · (b) approbation d'une demande | (a) récapitulatif `PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO` · (b) Wochen-Tabelle, cumuls, Bericht | **CONSTAT du TEST 54, non tranché.** Le 18.08 : une demande **libérée à 7,00 €** pour le Do 20.08 (KW 34) réécrit bien sa ligne de la Wochen-Tabelle, pendant que le récapitulatif de la MÊME semaine annonce `🚗 0 Einsätze mit Auto · ✓ 0 mit freigegebener Anfrage · 0,00 €`. Chaque panneau est cohérent avec sa propre définition — le second se déclare « **nicht der ganze Plan** ». Mais le Wortlaut demande « un recapitulatif de **tout** les mitarbeiter qui ont la voirture pour aller au schicht », et un homme dont le carburant est payé pour aller au chantier n'y figure pas. **TRANCHÉ le 18.08 au TEST 57 — MÊME FAIT, UNE SEULE AUTORITÉ.** Ce qui a décidé : ① le Wortlaut dit « recapitulatif de **tout** les mitarbeiter qui ont la voirture » — « tout » ne connaît pas la case du plan ; ② l'application se contredisait **elle-même** — `wocheDynamisch`, dans le même fichier, traitait déjà une Anfrage genehmigt comme SOURCE de ligne (« le tableau suit la réalité ») pendant que `mitAutoRecap` ne s'en servait que comme décoration ; ③ la 2ᵉ moitié de la clause 54 (« chaque afrage accepter doit avoir son tankbeleg ») donne au panneau sa vraie fonction — réclamer les reçus —, qu'il ne peut pas remplir sur une demande qu'il ne voit pas. **Autorité retenue** : l'Anfrage approuvée (`betragFreigegeben`, `startAdresse`/`zielAdresse`, `fahrzeugTyp`, `schichtId`) ; la case « mit Auto » du plan reste une **seconde** source de ligne légitime (l'homme planifié avec voiture qui n'a rien demandé), non une condition. Prouvé aux deux écrans : récap `0 → 1 Einsatz · ✓ 1 mit freigegebener Anfrage · 7,00 €`, Wochen-Tabelle inchangée. ⚠ **Reste ouvert, ligne P2 séparée** : `lib/geld.js#calcFuelWeek`/`fuelBy` nourrit la Rentabilität je Baustelle avec l'**estimation** du plan et non le montant **libéré** — même famille, mais c'est l'argent des Baustellen et il n'a pas été mesuré à l'écran ce tick |
| **« ce que l'OCR n'a pas su lire sur un Tankbeleg »** | `logic.js#ocrLuecken(beleg)` **depuis le n°242** — auparavant AUCUNE autorite : la valeur vivait dans l'etat d'un composant | `ocr.js#ungeleseneDateien` au depot → `repository.js#belegEinreichen` la fige dans `beleg.ocrNichtGelesen` ; repli deductif depuis `ocrTickets` pour les Belege anterieurs | geste `Beleg senden` du Mitarbeiter | `MeineAnfragen#BelegUpload` (avant envoi) **et** `LeitstandBelege#BelegPruefung` (la decision) | **OUI, et c'etait le defaut** : deux ecrans repondaient differemment a la meme question — une phrase d'un cote, le silence de l'autre, du cote qui decide | SZENARIEN § TEST 55 / n°242, capture `t55-C2` | **TRANCHE** — une seule autorite, deux lecteurs |
| **montant lu d'un Tankbeleg (`ocrBetrag`)** | `ocr.js#erkenneDateien` → somme des `ticket.betrag` lus, figee dans `beleg.ocrBetrag` au depot | le Mitarbeiter, au geste `Beleg senden` | `belegEinreichen` | `LeitstandBelege` (`OCR gelesen`, bouton `OCR übernehmen`), `MeineAnfragen` (`Erkannt:`), `ocrAbweichung` | non — un seul calcul, une seule ecriture | `Erkannt 7,00 €` = `OCR gelesen 7,00 €` aux deux ecrans, TEST 55 | OK — mais **VORSCHLAG** : jamais substitue a la saisie du MA (PLAN-V2 §2.3) |
| **« cette Schicht est-elle confirmee ? »** — a distinguer de **« cette Schicht ouvre-t-elle un droit au carburant ? »** | autorite unique : la porte de confirmation (`bestaetigungRepository.list` → `setBestaetigungsTor`, `state:conf`/`conf2`), lue par `woche.js#zusagePflicht` qui pose `e.unbestaetigt` | l'Einsatzleitung (planification) et le Mitarbeiter (`✓ Bestätigen` / `✕ Ablehnen` — c'est toujours la DERNIERE decision qui vaut) | consommateurs : plan du Mitarbeiter · `schichtWaehlbar` → liste de la Tank-Anfrage (porte ①) · selecteur Multi-Baustelle (porte ②) · `senden` (porte ③) | **DEUX FAITS DISTINCTS, plus un seul `false`** — c'etait tout le n°243 : `wirk.fuel === false` repondait aux DEUX questions, si bien que « pas encore confirmee » etait indiscernable de « n'ouvre aucun droit » (Storniert/Ausfall). Depuis le correctif, `schichtWaehlbar` porte la premiere et `e.wirk.fuel` la seconde ; les lecteurs de cout (`legacy/App.jsx` l. 4539/6007/7106) restent sur la seconde. **Concordance des deux bouts verifiee a l'ecran le 18.08** (TEST 56 D bis) |
| **« cette Schicht a-t-elle LIEU ? »** (`STORNIERT`) — troisieme question distincte des deux precedentes | `STORNO_STATUS` / `state:storno`, lu par `lib/woche.js#weekEinsaetze` qui pose `e.wirk` (`nd`, `zaehlt`) | l'Einsatzleitung (annulation d'une Schicht) | geste d'annulation, trace au Verlauf | **quatre consommateurs mesures le meme jour sur le MEME objet** (`T4-MA-STORNO`, `P-TEST17-STORNO`, Mi 19.08.26) : ① plan du Mitarbeiter → affiche `STORNIERT` et **refuse** (`🚫 Nicht bestätigbar: Mittwoch`) · ② `kraftstoff/logic.js#schichtWaehlbar` → **exclut** (§508/509) · ③ `MaSonstigeAntraege` vue `checkin` → **offre** `📍 Ich bin vor Ort` · ④ `MaSonstigeAntraege` vue `tausch` → **offre** la Schicht au menu | **non — une seule autorite, mais DEUX consommateurs qui ne la consultent pas.** Le fait n'est pas dedouble : il est ignore. Ce n'est donc pas une question de source unique mais de lecteur manquant (famille (ii) ou (iii), a trancher en lisant le code) | mesure a l'ecran le 18.08 pendant le RETEST P2 du n°243, meme homme / meme semaine / meme jour aux quatre ecrans ; discriminant : le 20.08 (`✓ bestätigt`, lendemain, meme Baustelle) est offert partout | **RESOLU le 18.08 — n°244** (`9567acf`). Famille **(ii)** confirmee en lisant le code : `weekEinsaetze` ne filtre rien (woche.js l. 444), c'est au LECTEUR de trier, et ces deux-la ne triaient pas. **L'autorite existait deja sous son nom metier** — `lib/woche.js#niemandVorOrt` (n°185), « la personne est-elle allee sur le chantier ? », deja consommee par le materiel (`keinMaterialAusgang`) et l'Unterkunft. `antraege/logic.js#schichtFindetStatt` y **delegue** : aucun second calcul du meme fait. **Ni `wirk.zaehlt` (vrai pour « Ausfallschicht bezahlt » — payee, mais personne n'y va), ni le §508/509 (qui parle de FRAIS) n'ont ete recopies.** Les quatre consommateurs disent desormais la meme chose du Mi 19.08 : ① refuse · ② exclut · ③ **n'offre plus** · ④ **n'offre plus** — et tous les quatre offrent le Do 20.08 | `9567acf` |
| **« combien de carburant ce CHANTIER a-t-il coute ? »** — ✅ **TRANCHEE au RETEST P2 (n°247)** | **DEUX FAITS, une precedence ECRITE — pas deux autorites du meme fait.** (a) le **REEL** : `kraftstoff/repository.js#annehmen` → `anfrage.betragFreigegeben`, lu par `betragDerAnfrage` (« le freigegeben … JAMAIS le Vorschlag seul », Wortlaut 19.07), transforme en position de cout par `statistik/sammler.js#kostenAusKraftstoff` (`quelle: "kraftstoff_anfrage"`, `kategorie: "kraftstoff"`, rattachee par le Tankbeleg **freigegebene** Zuordnung sinon par `schichtInfo.baustelle`) · (b) l'**ESTIMATION** : `lib/geld.js#calcFuelWeek` (km OSM × `sd.verbrauch` × `sd.preis`) mise en cache dans `state:fuelwk`, repartie par `#fuelBy` au prorata du net | (a) le Kraftstoff-Manager, au geste `✓ Annehmen & senden` · (b) quiconque lance le calcul d'une semaine dans l'ecran Kraftstoff ou Finanzen | (a) approbation d'une demande · (b) clic « berechnen » | colonne **KRAFTSTOFF** de la Rentabilität je Baustelle · poste **Kraftstoff** de la Defizit-Analyse (avec sa comparaison au median) · `rentabilitaetCsv`/Excel/PDF · drapeau qualite `Kraftstoff geschätzt — keine echten Belege` du Gewinn-Cockpit | **NON — et c'est prouve, pas suppose.** La precedence est ECRITE et datee (25.07) dans `statistik/logic.js#baustellenBasis` : `if (!(echt && echt.has(row.baustelle))) row.kraftstoffCt += ct(fuelBy[e.id])`, « **La ou le reel existe, l'estimation se tait. Ailleurs, elle reste : mieux vaut un ordre de grandeur que rien.** » `echterKraftstoff` = **exactement** l'ensemble des Baustellen portant une position `kraftstoff_anfrage`. Les deux ne se rencontrent jamais sur la meme Baustelle. **La ligne P2 de la file craignait que le libere n'arrive pas du tout — mesure : il arrive** (`SONSTIGE 7,00 €` sur `P-TEST17-STORNO`, `6,98 €` sur `T12-A`, exactement les deux montants liberes). **CE QUI ETAIT CASSE, c'est la DESTINATION** : le canal des Kosten-Positionen ne connaissait que deux portes (`material` ou `sonstige`), donc la garde vidait la colonne KRAFTSTOFF et **personne ne venait la remplir** — l'euro au bon chantier, au mauvais poste. Corrige par `kostenSpalte(kategorie)`, point de passage unique des **trois** sites de ventilation. **Wortlaut clause 64 tenue dans les deux sens** : « le tank pour un baustelle n est rien qu attribuer a ce baustelle » (le reel rattache y va, en propre) et « tout les anfrages de carburant qui n ont pas trait aux chantier doivent etre des kosten qui seront pauschaliser » (une Besondere Fahrt garde `baustelle: null` et n'entre dans la colonne d'aucun chantier — garde au banc KETTE) | mesure a l'ecran le 18.08, avant/apres sur `P-TEST17-STORNO` et `T12-A`, temoins `T12-B`/`T12-D-APRES` (cout NON carburant, restes en SONSTIGE) ; MONEY prouve par le negatif : `−13,98` d'un cote, `+13,98` de l'autre, `KOSTEN 20308,36 €` immobile | `904f2fb` (n247) |

## « où en est le traitement de cette pièce ? » — `state:dateien_status` (TRANCHÉE le 18.08, n°250)

**Fait** : le cycle de vie d'un document — `neu → in_bearbeitung → bearbeitet → archiviert`.

**AVANT — DEUX ÉCRIVAINS pour un seul fait.** `dateienRepository.statusSetzen` et `datencenterRepository.bearbStatusSetzen` recopiaient chacun le même read-modify-write sur `state:dateien_status`. Les nombres concordaient toujours, donc rien ne se voyait — mais `seriellesRepository` sérialise **par clé** : l'un sur `state:dateien_status`, l'autre sur `state:datencenter`. Deux files, **aucune protection entre les deux portes**. Mesuré (banc `n250` ⑬) : cinq ordres alternés lancés ensemble, **trois survivants**.

**APRÈS — UNE SEULE AUTORITÉ.** `dateienRepository.statusSetzen` est l'écrivain ; `datencenterRepository.bearbStatusSetzen` **délègue** (et `bearbStatusList` → `statusList`). Une écriture, une file, un `invalidate`.

- **source autoritaire** : `state:dateien_status`
- **écrivain unique** : `dateien/repository.js#statusSetzen` (et `#wiederherstellen`, qui l'appelle)
- **déclencheur** : le `<select>` de chaque ligne du Datencenter (`DatencenterView.jsx` → `bearbStatusSetzen`)
- **consommateurs** : `datencenter/logic.js#bearbStatusVon`, `#bearbBilanz` (KPI `Neu/In Bearbeitung/Bearbeitet/Archiviert`), `#wendeOverlayAn`, `#datencenterBadge` ; `dateien/hooks.js#useDateiSidecars`

**NE PAS CONFONDRE avec un fait voisin** : le bouton `↩ Wiederherstellen` du Datencenter est la **couche document** (`dokumentSetzen({geloescht:false})`, clé `state:datencenter`) — sortir une pièce de la corbeille du centre. `dateienRepository.wiederherstellen` ramène le **statut de traitement** à `neu`. Deux concepts distincts, deux clés, deux écrans ; documentés comme tels.

## « ce chantier a-t-il sa photo ? » — `state:baustellenfotos` (18.08, n°250)

- **source autoritaire** : `state:baustellenfotos[<weekTag>|<bi>]`
- **écrivains** : `dateien/repository.js#fotoHinzufuegen`, `#fotoLoeschen` — **branchés au n°250**, sans quoi seul le seed de démo pouvait en produire
- **déclencheur** : Baustellen-Postfach → `➕ DOKUMENT HINZUFÜGEN` → mode `📷 Foto` (dépôt) et `🗑 entfernen` sous la vignette
- **consommateurs** : `BaustellenPostfach.jsx` (section `📷 FOTOS`) ; `datencenter/repository.js#quellen` → `logic.js#sammleDokumente` (catégorie `foto`, `bezug` = le NOM du chantier) → `DokumentPruefung` §12.2, où la photo est l'un des **quatre** attendus par Baustelle
- **portée** : une photo appartient à UN Kasten. Elle n'est jamais recopiée sur les autres Baustellen d'un Zeitraum — l'état d'un lieu à un moment ne se duplique pas.

---

## n°252 — « aujourd'hui » et « ce mois-ci » : deux faits, désormais une autorité chacun

| fait | autorité (après n°252) | écrivains | déclencheur | consommateurs |
|---|---|---|---|---|
| **le jour courant, heure locale** | `lib/dates.js#heuteIso()` (= `isoDay(new Date())`) | formulaires (valeur par défaut) ; `unterkunftRepository.freigeben`/`zahlungErfassen` ; `fuhrparkRepository` ; `VerwaltungBereich#vpfSpeichern` | ouverture d'écran, clic de validation | `deckt`/`belegungAm`, `mitarbeiterFuerFahrzeugAm`, LN/Lohn, `dateiName` |
| **le mois courant, heure locale** | `lib/dates.js#heuteMonat()` (= `monthKey(new Date())`) | `kraftstoff/repository.js` (limite mensuelle) ; seeds démo | dépôt d'un Beleg, amorce démo | `LeitstandAnfragen#prognose`, `FuhrparkBereich#unnoetig`, Lohn-Klärung |

**AVANT ce tick, il n'y avait pas d'autorité : il y avait ~30 calculs indépendants**, et
ils étaient tous faux aux mêmes heures. C'est le cas d'école de l'invariant
SINGLE_SOURCE — non pas deux calculs qui divergent, mais N calculs qui convergent vers
la même erreur, ce qui les rend invisibles les uns par les autres.

**Ne pas confondre avec le jour d'un EINSATZ** (n°251) : celui-là naît de `dayDate()` et
se lit par `isoDay(d)`. Même autorité de formatage, fait différent — un jour d'Einsatz
n'est pas « aujourd'hui », et les deux ne doivent jamais se substituer l'un à l'autre.

---

## ⚠ NON RÉSOLU — « le contrat d'une Unterkunft » a DEUX autorités

Trouvé le 18.08 pendant la revalidation du n°252 (chunk `index-C3RR-e-o.js`). **Le
n°252 n'en est pas la cause** : aucun des deux chemins ne demande le jour courant.

| fait | autorité A | autorité B |
|---|---|---|
| **fin du contrat** | `u.vertragsEnde` — champ de la MAISON, saisi dans `UnterkunftHaeuser.jsx` l. 92 | `v.bis` — objet CONTRAT de la collection `vertraege` |
| écrivains | formulaire de maison (`+ Neue Unterkunft`, `✏️ Ändern`) | onglet 📄 `+ Neuer Vertrag` |
| consommateurs | `unterkunft/logic.js` l. 210-218 (`vertrag_endet`, `vertrag_abgelaufen`), l. 130 / 290 / 360-372, `legacy/App.jsx` l. 3575-3581, fiche maison l. 266 | `UnterkunftUebersicht.jsx#vertragsAlarm` l. 110-124 (KPI + `kuendigungsDeadline`), onglet 📄 |
| **montant dû par mois** | `u.kostenMonat` → tableau `MONAT / SOLL / BEZAHLT / STAND` | « Miete + Nebenkosten » du contrat — l'onglet 📄 dit textuellement que c'est lui qui « macht das Soll des Monats » |

**La contradiction est visible sur UN écran, sans rien écrire** : KPI
`VERTRÄGE: FRIST IM BLICK` = **0** ; dix centimètres plus bas, `P-TEST51-FRIST-NAH:
Vertrag endet in 28 Tagen (2026-09-15)` ; onglet 📄 `VERTRÄGE (0)` « Noch kein Vertrag
hinterlegt. » ; et **les quatre** fiches maison portant chacune leur `📄 Vertrag
<von> → <bis>`. Aujourd'hui la maison est seule peuplée : la voie « contrat » — celle
qui porte la Kündigungsfrist, les Nebenkosten et la Kaution — est vide, donc le KPI
censé surveiller les échéances **annonce 0 pendant qu'une échéance est à 28 jours**.

Ce sont probablement le **même fait** (une Unterkunft a un contrat, qui a une fin et un
loyer) et non deux concepts. La loi DATA-LINEAGE interdit de bénir les deux : il faut
trancher qui fait foi, faire suivre les consommateurs, et prouver la bascule à l'écran.
**Ne pas trancher au banc** : la voie « maison » est celle que le seed et l'usage
peuplent réellement, la voie « contrat » est celle que l'écran déclare faire foi.

Mis en file `RETEST-QUEUE` (P2, `OPEN`). Invariants touchés : **SINGLE_SOURCE**, et
**MONEY** par le Soll mensuel.

## FAIT — « jusqu'à quand cette Unterkunft est-elle engagée ? » (terme du contrat)

**Tranché le 18.08 par le n°253. Autorité : la collection `vertraege`.**

- **source faisant foi** : `vertraege[].bis` du contrat non-`Beendet` de la maison —
  celui qui couvre le jour, sinon l'engagement au `von` le plus récent. `bis` vide =
  **offen**, sans terme inventé.
- **repli legacy** : `u.vertragsEnde` (fiche), quand la maison n'a **aucune** ligne de
  contrat. Aucune base ancienne ne perd son terme.
- **porte unique** : `unterkunft/logic.js#vertragsZeitraum(u, vertraege, datum)` →
  `{ von, bis, quelle }`. `quelle` (`"vertrag"` | `"fiche"`) est *dans* la réponse :
  c'est ce qui permet à `verschwendung` de céder l'échéance à `vertragsAlarm` sans
  deviner. `vertragsEndeAm` en dérive — la règle de choix n'est écrite qu'une fois.
- **écrivains** : l'onglet 📄 (`UnterkunftVertraege`) pour le contrat ;
  `UnterkunftHaeuser` (formulaire de création) pour les champs de fiche.
- **consommateurs** : `monatsKostenAm` → `kostenJeKopf`, `sollKostenMonat` ·
  `monateVon` → `zahlungsStand` (dettes) et `repository.planErzeugen` ·
  `unterkunftImpakt` (`auslaufend`, `abgelaufen`, KPI) · `verschwendung` ·
  `UnterkunftUebersicht#vertragsAlarm` (KPI + cloche) · `UnterkunftHaeuser` (puce 📄) ·
  **`statistik/sammler.js#kostenAusUnterkunft`** (le loyer qui monte en coût).
- **doublure connue, non résorbée** : `legacy/App.jsx` l. 3575-3581 (infobulle 🏠) lit
  encore la fiche seule — RESERVE motivée, en file `P3`. Elle ne diverge que pour une
  maison **ayant** un contrat.

## FAIT — « le Soll d'un mois de loyer »

Précision apportée par le n°253 : l'autorité était déjà le contrat (n°100), mais
`zahlungsStand` ne l'interrogeait qu'**une fois**, au 15 du *dernier* mois demandé, et
appliquait ce taux à tous les mois. Le taux d'un mois gouvernait les autres — et une
dette passée s'effaçait dès que le contrat était fini au moment du regard. Désormais
**chaque mois interroge `sollKostenMonat(u, vertraege, monat)`**, la même porte que le
Statistiker. Un mois sans loyer ne fait toujours pas de ligne.

### Le même fait, vu du consommateur (RETEST 18.08)

Le n°253 avait établi la lignée par le code et le banc. Elle est désormais **mesurée
chez le consommateur** :

`fait` mois de vie + Soll d'une Unterkunft
→ `autorité` `vertragsZeitraum` / `sollKostenMonat` (le Vertrag ; fiche = repli legacy)
→ `écrivains` `unterkunftVertragRepository.anlegen` / `.beenden` (écran 📄 Verträge)
→ `consommateurs` `zahlungsStand` (Unterkunft → 📊 Übersicht, « MIETE OFFEN »)
   **et** `kostenAusUnterkunft` → `abgeleiteteKosten` → `alleKosten`
   (Statistiker → Kosten-Zuordnung, Rentabilität je Baustelle, Kostenmodell,
   Defizit-Analyse)
→ `preuve` un contrat P-* qui **contredit** la fiche (terme plus court, loyer différent)
   déplace les DEUX consommateurs du même montant et sur le même jeu de mois, puis les
   rend tous deux à l'identique quand il est beendet.

**Pas de double autorité résiduelle** — et depuis le **n°254**, plus aucun lecteur du champ
nu hors du module. Cette ligne portait jusqu'ici la réserve « le seul autre lecteur est
`legacy/App.jsx` l. 3575-3581 (infobulle), en file `P3` et sans effet sur l'argent » : elle
est **levée**, et l'argument « sans effet sur l'argent » s'est révélé être le mauvais critère
— la colonne 🏠 ne chiffre rien, mais c'est elle que l'Einsatzplaner regarde au moment où il
loge un homme, et elle se taisait sur un contrat fini.

---

## `fait` TERME du contrat d'une Unterkunft — « est-ce abgelaufen ? » *(n°254)*

`fait` la fin d'engagement d'une Unterkunft, et le problème qu'elle pose aujourd'hui
→ `autorité` **`vertragsEndeAm`** (le Vertrag ; `u.vertragsEnde` = repli legacy, n°253),
   et **`vertragsHinweis`** pour la *qualification* (`abgelaufen` / `endet_bald` / rien)
   avec le seuil unique `VERTRAG_WARNUNG_TAGE = 60`
→ `écrivains` `unterkunftVertragRepository.anlegen` / `.beenden` (écran 📄 Verträge) ;
   `unterkunftRepository` pour le champ de repli (écran 🏠 Unterkünfte)
→ `consommateurs`
   · `unterkunftImpakt` → KPI « Verträge: Frist im Blick » + `abgelaufen` (📊 Übersicht)
   · `verschwendung` → panneau FRISTEN — **la voix des maisons SANS contrat** : il se tait
     quand `quelle === "vertrag"`, sinon le même contrat s'annoncerait deux fois (n°253)
   · **`legacy/App.jsx#uhTitel` → colonne 🏠 de l'Einsatztabelle** *(rattaché au n°254 ;
     lisait `u.vertragsEnde` nu depuis l'origine)*
→ `preuve` un contrat P-* dont le terme contredit la fiche déplace **les deux écrans du
   même nombre de jours et de la même date** (amont FRISTEN `28 Tagen (2026-09-15)` = aval
   colonne 🏠 `2026-09-15 · 28 Tagen`), puis les rend tous deux à l'identique une fois
   beendet. Banc `n254` AVAL ③ : sur 5 termes, jamais abgelaufen ici et intact là.

**Deux copies subsistent VOLONTAIREMENT** de l'arithmétique du reste en jours
(`verschwendung` l. 269, `unterkunftImpakt` l. 465). Elles ne sont pas une double autorité —
elles lisent toutes deux `vertragsEndeAm` — mais elles sont une duplication de calcul, avec
leurs bancs propres. Inscrite en file `P2` : vérifier qu'elles ne divergent pas.


---

## FENÊTRE D'ALERTE AVANT ÉCHÉANCE (`vertragWarnTage`) — et le seuil de sous-occupation

Le n°254 fermait sur : « **deux copies subsistent VOLONTAIREMENT** … inscrite en file
`P2` : vérifier qu'elles ne divergent pas. » Vérifié. **Elles divergeaient — pas par
leur arithmétique, par l'autorité de leur seuil.** La lignée manquait un fait : le seuil
lui-même en est un.

**FAIT** : « à partir de combien de jours avant son terme un contrat doit-il être
annoncé ? » — et son frère : « en dessous de quel taux une maison est-elle
sous-occupée ? »

**SOURCE AUTORITAIRE** : `state:unterkunft_regeln`, champs `vertragWarnTage` et
`warnAuslastung`. C'est écrit dans le produit, deux fois : l'écran, au-dessus du réglage
— « Die Schwellen des Moduls — einstellbar hier, **nirgends im Code fest verdrahtet** » ;
le dépôt, dans son en-tête (`repository.js` l. 358) — « les seuils réglables, **rien codé
en dur** ».

**ÉCRIVAIN** : `UnterkunftVertraege.jsx` (⚙ REGELN) → `unterkunftRegelnRepository.setzen`,
qui **garde** (`vertragWarnTage` doit être > 0 ; `warnAuslastung` dans ]0,1]) et **trace**
(`regeln_geaendert`, `vorher`/`nachher` complets).

**REPLI** : `REGELN_STANDARD`. Depuis le n°255 il ne recopie plus de nombre : il cite
`VERTRAG_WARNUNG_TAGE` (60) et `WARN_AUSLASTUNG` (0,5), les deux seules écritures de ces
valeurs dans le code. Les trois fonctions retombent sur ce même repli quand la règle
arrive absente, nulle ou illisible — le défaut de paramètre JavaScript ne rattrapant que
`undefined`, un `null` venu d'une règle jamais saisie éteignait l'alerte en silence.

**CONSOMMATEURS** (tous par la règle, aucun par un littéral) :

| consommateur | ce qu'il en fait | avant le n°255 |
|---|---|---|
| `UnterkunftUebersicht#vertragsAlarm` | KPI « Verträge: Frist im Blick » (la COLLECTION des contrats) | lisait déjà la règle ✅ |
| `verschwendung` (panneau FRISTEN) | ligne `VERTRAG ENDET` des maisons **sans** contrat saisi | lisait `warnTage`, **mais 0,5 en dur** pour `unterbelegt` |
| `unterkunftImpakt` | `auslaufend` / `abgelaufen` | **60 en dur** |
| `auslastungsScore` | verdict `unterbelegt` / `optimal` | lisait déjà la règle ✅ |
| `legacy/App.jsx#uhTitel` (colonne 🏠) | `⚠ Vertrag endet in N Tagen` | **60 en dur — LE DÉFAUT** |

**PAS DE DOUBLE AUTORITÉ, ET C'EST MESURÉ** : `vertragsAlarm` (KPI) et `verschwendung`
(panneau) répondent à **deux questions différentes** — l'un compte les contrats de la
collection, l'autre parle des maisons dont seule la fiche porte un terme (décision du
n°253 : ne pas annoncer deux fois le même contrat dans le même panneau). L'état A le
montre : KPI `0` **et** panneau `Vertrag endet in 28 Tagen`, sans contradiction. Ce sont
des ensembles complémentaires, pas deux calculs du même fait.

**CE QUI RESTE OUVERT** : `unterkunftImpakt#auslaufend` est calculée et **lue par personne**
(`grep auslaufend src/` hors module/tests ⇒ zéro). Le n°255 lui a ôté son seuil en dur —
elle ne peut plus diverger en silence — mais la valeur reste morte. Ligne `P3` ouverte :
soit un écran la lit, soit elle disparaît. C'est une décision d'écran, pas de banc.

---

## FAIT — LE SEUIL DE SOUS-OCCUPATION (`warnAuslastung`)

*(le second seuil du module ; sa lignée était supposée depuis le n°255, elle est **jouée**
depuis le RETEST P2 du 18.08)*

**AUTORITÉ** : `unterkunftRegelnRepository` (`lesen`/`setzen`, clé `UNTERKUNFT_REGELN_KEY`).
Une seule porte d'écriture : `Unterkunft ▸ 📄 Verträge & Zahlungen ▸ ⚙ REGELN ▸
WARNUNG UNTERBELEGT UNTER (0–1)`. Garde du dépôt : `> 0` et `<= 1`, sinon refus motivé.
**REPLI** : `REGELN_STANDARD.warnAuslastung`, qui cite `WARN_AUSLASTUNG` (0,5) — seule
écriture de cette valeur dans le code depuis le n°255. `UnterkunftBereich` l. 39 pose
`qR.data || REGELN_STANDARD` : le champ est **toujours défini** à l'écran, chargement compris.

**CONSOMMATEURS** — deux, et **il n'y en a que deux** :

| consommateur | ce qu'il en fait | mesuré à l'écran (18.08) |
|---|---|---|
| `auslastungsScore#stufe` → `UnterkunftUebersicht#scores` | verdict `unterbelegt` vs `optimal` → panneau `💡 OPTIMIERUNG` | `(7) ↔ (6)` selon le seuil |
| `verschwendung` (branche ②) → `UnterkunftUebersicht#funde` | ligne `UNTERBELEGT … je Kopf · … für N leere Plätze` → panneau `⚠ KOSTET FÜR NICHTS` | `(8) ↔ (7)`, **toujours ensemble** |

**CE QUI NE LE CONSOMME PAS, ET QUI AURAIT PU LE LAISSER CROIRE** :
`unterkunftZusammenlegung` reçoit `regeln` et appelle `auslastungsScore`, mais **ne filtre
jamais sur `stufe`** (elle filtre `kapazitaet > 0` et `tatsaechlich > 0`) — les 3 lignes
`ZUSAMMENLEGEN?` sont immobiles aux quatre réglages. Les cartes de `🏠 Unterkünfte` lisent
`belegungsAnzeige`/`kapazitaetsBilanz`, **pas** `auslastungsScore` : témoins, pas
consommateurs. La supposition inverse figurait dans la file `P2` ; la mesure l'a corrigée.

**UNE SEULE AUTORITÉ, ET UN SEUL OPÉRATEUR** : à seuil `25 %` sur une maison à `25 %`, les
deux consommateurs se taisent **ensemble** — donc tous deux comparent `quote < seuil` en
strict. Avant le n°255, `verschwendung` portait `0.5` en dur : le même écran pouvait dire
`OPTIMAL` en haut et `UNTERBELEGT` dix lignes plus bas. Ce n'est plus possible, et ce
n'est pas déduit du code : c'est joué (STATE-DIFFS § RETEST P2 après le n°255).

**RESERVE(écran)** : la dimension **multi-jours** de ce fait (et de `unterkunftImpakt`)
n'est pas jouable — `UnterkunftUebersicht` calcule `tag = heute()` et l'écran n'offre
aucun sélecteur de date. Couverte au banc seulement, jamais déclarée jouée.

## « une échéance de contrat à surveiller » — tranché le 18.08 (n°256)

**LE FAIT** : cette maison a-t-elle un engagement qui se termine bientôt ?

**AUTORITÉ** : `vertragsEndeAm` / `vertragsHinweis` (n°253 puis n°254) — le
Vertrag actif fait foi, la fiche (`u.vertragsEnde`) est le repli. UNE règle de
choix, écrite une fois.

**ÉCRIVAINS** : l'onglet `📄 Verträge & Zahlungen` (collection) et la fiche
`🏠 Unterkünfte` (champ `vertragsEnde`).

**DÉCLENCHEUR** : rendu de `UnterkunftUebersicht` au jour `heute()`.

**CONSOMMATEURS** (tous prouvés à l'écran) :
- `verschwendung#vertrag_endet` → ligne du panneau **pour la source « fiche »
  uniquement** (l. 302) ;
- `vertragsAlarm` (écran) → ligne du panneau **pour la collection**, plus les
  **Kündigungsfristen** ;
- `unterkunftImpakt#auslaufend` → **le KPI**, via `fristenImBlick` (n°256) ;
- `unterkunftImpakt#abgelaufen` → le suffixe rouge « · N abgelaufen » ;
- colonne 🏠 de l'Einsatztabelle → `vertragsHinweis` directement (n°254/255).

**CE QUI EST TRANCHÉ** : il n'y avait pas deux autorités concurrentes, mais
**deux moitiés d'une même liste** réparties exprès entre deux consommateurs
d'écran — et un troisième consommateur (le KPI) qui n'en lisait qu'une. La
liste complète existait déjà (`auslaufend`) ; le correctif la branche au lieu
d'en fabriquer une quatrième. `SINGLE_SOURCE` est donc satisfait pour ce fait :
un seul choix de source, une seule arithmétique, un seul total affiché.

**RESTE DISTINCT, ET DOIT LE RESTER** : la *Kündigungsfrist* n'est pas le
*terme*. Elle est portée par le contrat (pas par la maison), elle a sa propre
date limite, et une maison peut être dans l'une sans l'autre. Le KPI les
ADDITIONNE sans les confondre.

## STATUT D'UNE POSITION DE MATÉRIEL (plan) — n°257, 18.08

| | |
|---|---|
| **Fait** | le statut réel d'une position de matériel du plan (et son Standort) |
| **Autorité** | `material/logic.js#materialPlanStatus(m, baustelle, inventar, bewegungen, rueckgaben)` — dérivé des mouvements QR ; `m.status` n'est **pas** le fait, c'est une **surcharge manuelle** (l'écran l'écrit : « Automatisch: … ») |
| **Écrivains** | `materialRepository` (ausgabe / rueckgabe / Prüfung) ; `setPlanMaterial`/`setMat` pour la seule surcharge |
| **Déclencheur** | invalidation de la clé `["material", …]` + réécriture de la semaine |
| **Consommateurs** | Einsatztabelle · Kasten du Wochenplan · `materialVerlauf` (Verlauf, Bestand, radars, Kachel) · `echtzeitUebersicht` · `abschlussAmpel` (via `materialOffen`) · `postfachMaterial` (dateien) |
| **Mesure du 18.08** | trois positions, trois statuts (`nicht im Bestand`, `im Lager`, `Ausgabe in Prüfung`) : **quatre** consommateurs les lisaient, **trois** ne les lisaient pas (aperçu Echtzeit, Ampel, volet Postfach). Corrigé — une seule autorité, tous branchés dessus |
| **Reste ouvert** | l'autorité elle-même compte une Übergabe `FEHLGESCHLAGEN` comme en attente (RETEST-QUEUE `P1`, candidat `n258`) |

## QUANTITÉ DEHORS / DISPONIBLE / DÉFECTUEUX — recompté le 18.08

| | |
|---|---|
| **Fait** | `draußen`, `verfügbar`, `defekt` par article |
| **Autorité** | `material/logic.js#artikelStand(artikel, bewegungen)` — `draußen` = somme par Baustelle des soldes positifs ; `defekt` = somme des `rueckgabe` portant `zustand === "defekt"` ; `imLager = bestand − draußen − defekt` |
| **Consommateurs** | `lagerInventar` (colonnes `DRAUSSEN`/`DEFEKT`/`VERFÜGBAR`), `inventarKennzahlen` (KPI), `inventarRadar` (Nachbestell), `echtzeitUebersicht`, `offeneRueckgaben`, `meinMaterial`, `materialPlanStatus` |
| **Preuve** | `P-TEST40-Kegel` : 28 mouvements au Journal recomptés à la main → T12-A `4−4=0`, T12-B `26−26=0`, T12-C `20−14=6` ⇒ `draußen 6`, `verfügbar 10−6−0=4`. L'écran dit `10 | 6 | – | 4`. **MATERIAL tenu** |
| **Non éprouvé** | `defekt` : aucun mouvement `zustand: "defekt"` n'existe (RETEST-QUEUE `P3`) |
| **À NE PAS CONFONDRE** (19.08) | **`Mg.` planifiée ≠ `draußen`** — deux faits, deux autorités, et le même article les porte tous les deux. Sur `P-TEST40-Kegel`/`T12-C` : la **position du plan** dit `Mg. 3` (autorité `b.mat[].mg`, écrite par l'Einsatztabelle, lue aux `input.value` du module Material — l'`innerText` ne la contient PAS) ; l'**inventaire** dit `draußen 6` (autorité `artikelStand`, somme des mouvements). Le `6` ne contredit pas le `3` : on peut avoir sorti plus que le plan du jour, ou sorti sur plusieurs jours. RESUME avait écrit « `T12-C` porte `P-TEST40-Kegel: 6` » en fusionnant les deux — relu tel quel, cela fabrique un faux défaut « la quantité a changé de 6 à 3 ». Les deux valeurs ont été re-mesurées le 19.08 sur `index-BMIaj4gX.js` : `Mg. 3` **et** `10 \| 6 \| – \| 4 \| 3`, chacune conforme à son autorité |

### Fait critique — « le matériel de CE jour sort-il ? » (établi n°185, complété n°260)

| | |
|---|---|
| **Fait** | pour une position du plan, la sortie de matériel a-t-elle lieu ce jour-là |
| **Autorité** | `lib/woche.js#niemandVorOrt` → exposée au métier par `material/logic.js#keinMaterialAusgang` (`Storniert` OU `/^Ausfallschicht/i`) |
| **Écrivain** | l'Einsatzleitung, par le statut du jour du Kasten (`b.days[d].status`) |
| **Déclencheur** | tout rendu qui lit `b.mat` : Wochenbilanz § 06, module Material, dossier du chantier, Ist du projet |
| **Consommateurs** | `App.jsx` l. 4546, `stornoMaterial`, pénurie l. 1043, `postfachMaterial` (n°259), `projektIst` (n°260) |
| **Preuve** | 18.08, un seul plan, deux lecteurs : Wochenbilanz `Mg. 2` vs projet `7 Stück` → après correctif, `2` des deux côtés (candidat matériel éteint, `2 ≤ 3` du Soll) |
| **Non éprouvé** | `lib/planNachricht.js` l. 70 — le message envoyé au Mitarbeiter ne lit pas le statut du jour (RETEST-QUEUE `P3`) |

## Fait critique : `defekt` d'un article (établi à l'écran le 19.08)

- **AUTORITÉ** : `material/logic.js#artikelStand` — `defekt = Σ menge` des mouvements
  `typ === "rueckgabe" && zustand === "defekt"`, borné à `[0, bestand]` ; et
  `imLager = bestand − draussen − defekt`. Strictement `defekt` : `beschaedigt` et `unvollstaendig`
  restent disponibles (décision du 09.08, écrite dans le code et affichée par l'écran).
- **ÉCRIVAINS** : `repository.js#bewegungBuchen` (retour direct au Lager, `<select>` `ZUSTAND BEI
  RÜCKGABE`) · `#uebergabeBestaetigen` (refus/Teilannahme au Einsatzort — traduit `defekt|beschaedigt`
  → `defekt` sur le mouvement compensatoire) · `#transferBuchen` (`<select>` du formulaire de transfert)
  · la Sammel-Rückgabe (`rueckgabeAusnahme`, exception `defekt`) · `#rueckgabeEntscheiden` (reprend le
  `zustand` de la Rückgabe soumise ; un refus ne crée AUCUN mouvement).
- **CONSOMMATEURS PROUVÉS** : `lagerInventar` → `Material ▸ Bestand & Radar`, colonnes `DEFEKT` et
  `VERFÜGBAR` (mesurées `1`/`4` puis `1`/`3`) ; `Material-QR ▸ Journal` (colonne `ZUSTAND`) ;
  `MEIN VERLAUF` du Mitarbeiter.
- **CONSOMMATEUR DÉFAILLANT** : `echtzeitUebersicht` ne lit PAS `st.defekt` — il affiche `st.imLager`
  (qui l'exclut) sous un statut tiré du DERNIER mouvement. Voir `n°263`.

⚠ **À NE PAS CONFONDRE** — `DEFEKT` (colonne de `Bestand & Radar`, autorité `artikelStand.defekt`) et
le **statut** `defekt` de l'`ECHTZEIT-ÜBERSICHT` (dérivé du dernier mouvement) : deux faits, deux
autorités, et le second ne comptait rien. Même piège que `draußen` vs quantité planifiée (n°262).

✅ **19.08 — LE DOUBLE EMPLOI EST SUPPRIMÉ (`n°263`).** C'était le cas « deux calculs pour un même
fait » que ce registre existe pour trancher, et il est tranché dans le sens de l'autorité : le statut
`defekt` de l'aperçu ne se dérive plus du dernier mouvement, il **porte `st.defekt`** sur une ligne à
lui. Lignage désormais unique et vérifié à l'écran aux deux bouts :

`zustand: "defekt"` d'une `rueckgabe` (écrit par `repository.js#bewegungBuchen`, formulaire
`↩ Zurücknehmen` ou `#uebergabeBestaetigen`) → **autorité `logic.js#artikelStand.defekt`** →
consommateurs : `lagerInventar.defekt` (colonne DEFEKT de `Bestand & Radar`, App.jsx l. 6463) ·
`lagerInventar.verfuegbar` (qui le soustrait) · **`echtzeitUebersicht` ligne `defekt`** (nouveau
lecteur) · `bestandsLage.defekt` via le statut de cette ligne (`bestandslage.js#lageVon`).
Mesure du 19.08 02:00 : à l'état B, `Bestand & Radar` dit `DEFEKT 1 · VERFÜGBAR 4` et l'aperçu dit
`1 defekt` + `4 zurück im Lager` — **les mêmes nombres, du même calcul**.

## `matériel dehors PAR PORTEUR` — établi au n°264 (19.08)

**Fait critique** : combien de pièces d'un article un Mitarbeiter donné détient sur une
Baustelle donnée.

- **Autorité** : les `bewegungen` du magasin, lues selon UNE règle d'attribution —
  on PREND comme `empfaenger`, on REND comme `wer` (sur une Rückgabe, `empfaenger`
  est null par construction, cf. `MaterialVerfolgung.jsx` l. 800-812).
- **Écrivains** : `material/repository.js#bewegungBuchen`, `#uebergabeBestaetigen`,
  `#ausgabeStornieren`, `#fehlschlagVerbuchen`.
- **Déclencheur** : chaque écriture invalide le cache du module (Echtzeit).
- **Consommateurs** : `logic.js#meinMaterial` (carte `NOCH BEI MIR` du Mitarbeiter, badge,
  `MaSearch`) · **`#echtzeitUebersicht` boucle « draußen »** (nouveau lecteur depuis le
  n°264 : une ligne par porteur) · `#letzterEmpfaenger` (ligne `RÜCKGABEN OFFEN` et carte
  `Vorschläge`, qui disent « **zuletzt bei** » — ils nomment le DERNIER et le disent) ·
  `MaterialWaechter` → `rueckgabeFaelligNotifikationen` (**ne lit PAS encore cette vérité** :
  candidat n°265, RETEST-QUEUE).
- **Le total reste l'autorité** : `artikelStand.jeBaustelle` dit ce qui est dehors sur le
  chantier ; la répartition par porteur ne peut pas le dépasser (même plafond que
  `meinMaterial`, l. 1037-1047), et ce que personne ne réclame reste sur la ligne sans nom
  « auf Baustelle angekommen ».
- **Ce qui est ANNULÉ n'est chez personne** : `storniert` / `fehlgeschlagen` sont exclus de
  l'attribution — leurs Rückbuchungen sont bookées par le LAGER (`wer` = l'opérateur), donc
  sans cette garde le porteur gardait un solde fantôme pour toujours (mesuré en production
  le 19.08 : Chris Tekoh pesait 3 au lieu de 1).
- **Mesure du 19.08 02:47** : l'aperçu dit `6 · Alex Nguefack · T12-C · seit 14.08` et
  `NOCH BEI MIR` dit `6 · T12-C · seit 14.08.2026, 09:23` — **même nombre, même chantier,
  même date, deux modules**. Autorité unique tenue.

| **part de matériel portée par UNE personne sur UNE Baustelle** (« combien CET homme doit rendre ») | `material/logic.js#traegerAnteile` — solde par `empfaenger` (Ausgabe `+`, Rückgabe `wer` `−`), **hors** `storniert`/`fehlgeschlagen` et hors Übergaben encore « unterwegs », plafonné à ce qui est réellement dû, les porteurs les plus récemment servis d'abord | `materialRepository.bewegungBuchen` (Ausgabe : `empfaenger` **obligatoire** + `empfaengerId`) · `#ausgabeStornieren` · `#fehlschlagVerbuchen` | Ausgabe/Rückgabe QR ; puis `MaterialWaechter` quand `baustelleEnde(weeks, baustelle) < now` | `echtzeitUebersicht` (une ligne par porteur, n°264) · `rueckgabeFaelligNotifikationen` (une relance par porteur, n°265) · `meinMaterial` (« Noch bei mir ») | **oui, et c'était le défaut `n°265`** : la relance repartait de `letzterEmpfaenger` — UN nom, celui du dernier servi — et lui collait la quantité de toute la position. Deux calculs pour un seul fait métier. La règle est sortie de `echtzeitUebersicht` et les **deux** lecteurs la lisent ; `letzterEmpfaenger` reste, mais pour ce qu'il dit vraiment (« 👤 zuletzt bei ») et pour ouvrir une conversation, jamais pour chiffrer une dette | n°265, 19.08 : sur `T10-BAU-CONFIRM`, l'aperçu dit `2 · T14-MA-B` et `1 · T14-MA-C`, « Noch bei mir » dit la même chose, et chaque relance porte le même nombre que le « Material übernommen » du même homme — trois surfaces, un seul chiffre par personne | **PROUVÉ** |

## 19.08 · n°267 — fait critique : « le carburant engagé du mois »

| | |
|---|---|
| **fait** | le coût carburant que le mois a ENGAGÉ (base de `bisher diesen Monat`, de l'extrapolation, du classement des véhicules et du potentiel Fahrgemeinschaft) |
| **source autoritaire** | `anfrage.betragFreigegeben` (à défaut `betragVorschlag`) des Anfragen dont le statut est dans `GENEHMIGT_STATUS`, découpées par `createdAt` — `state:fuelreq` |
| **écrivains** | `kraftstoffRepository.annehmen` (pose `angenommen` + crée la transaktion : c'est LÀ que l'argent part), `belegEinreichen` (`beleg_erhalten`), `belegPruefen` (`abgeschlossen`), `ablehnen` (`abgelehnt` — sort du fait) |
| **déclencheur** | aucun : fait DÉRIVÉ, recalculé à chaque rendu du Leitstand |
| **consommateurs** | `LeitstandAnfragen.jsx` (prévision du mois) ; `berichtAggregat` (le Bericht, qui découpe aussi par `createdAt`) ; `kraftstoffProBaustelle` et `pauschalKraftstoff` (l'imputation par chantier) ; `mitAutoRecap` |

**AUTORITÉ UNIQUE — tranchée ce tick.** Deux découpages du mois coexistaient dans le
module : la prévision (`status === "angenommen"`) et le Bericht (`status !== "abgelehnt"`,
avec le montant `freigegeben` seul compté). Ce ne sont PAS deux concepts différents :
les deux répondent « combien de carburant ce mois ». La prévision avait la population
la plus étroite, et c'est elle qui mentait. Elle lit désormais `GENEHMIGT_STATUS` —
la liste que le module utilisait déjà partout ailleurs — et garde le **même axe de
mois que `berichtAggregat`, le `createdAt`**, pour que les deux surfaces ne puissent
pas découper le mois à deux endroits différents.

**Reste consigné, non tranché** : `createdAt` (quand la demande est née) et `datum`
(quand on roule) peuvent tomber dans des mois différents — une Anfrage acceptée le
14.08 pour une Schicht du 15.02.27 compte dans août. C'est la convention constante de
l'application (les deux surfaces mensuelles la partagent) et aucune clause du Wortlaut
ne la contredit ; changer d'axe déplacerait de l'argent d'un mois à l'autre et serait
une décision de le propriétaire, pas une correction.

## 19.08 · n°268 — « qui porte encore quoi » : une seule autorité, deux lecteurs de plus

**FAIT CRITIQUE** : « cet homme porte-t-il encore du matériel de cette position ».
**SOURCE AUTORITAIRE** : `material/logic.js#traegerAnteile`, appliquée aux
positions de `#offeneRueckgaben`. C'est déjà l'autorité tranchée au n°264
(l'aperçu par porteur) et au n°265 (la relance par porteur) ; ce tick n'en crée
pas une troisième, il l'abonne.
**ÉCRIVAINS** : `materialRepository.bewegungBuchen` / `#transferBuchen` /
`#ausgabeStornieren` / `#rueckgabeEntscheiden` (`state:material.bewegungen`).
**DÉCLENCHEUR** : `MaterialWaechter`, au chargement du shell Dispo.
**CONSOMMATEURS** : la relance `material_rueckgabe_faellig` (n°265/266), et
DEPUIS CE TICK la survie de l'avis `material_ausgegeben`. Côté MA, l'écran
`MaterialMaBereich` (`NOCH BEI MIR`) lit le même fait par `#meinMaterial`.

**DOUBLE AUTORITÉ EXAMINÉE, ET TRANCHÉE COMME NON-DOUBLON** : `meinMaterial`
(vue personnelle) et `traegerAnteile` (répartition d'une position) calculent
tous deux « qui porte quoi » — mais pas le même objet : `meinMaterial` part de
la personne et plafonne par ce qui est réellement dehors ; `traegerAnteile` part
de la position et la répartit du dernier servi au premier. Les deux se sont
accordées à l'écran ce tick (T14-MA-B : `NOCH BEI MIR (0)` d'un côté, absent des
porteurs de l'autre). **À SURVEILLER** : si un jour elles divergent, c'est la
position (`traegerAnteile`) qui a raison sur la répartition et la personne
(`meinMaterial`) qui a raison sur le plafond — les faire se contredire à l'écran
serait un défaut IDENTITY, pas une préférence.

**AXE DE DÉCISION, consigné** : la survie de l'avis se juge sur la menge PLEINE
(`o.menge`), sans retirer l'`inPruefung`. MOTIF : l'avis s'adresse au MA, et
l'écran du MA compte encore chez lui ce dont la Rückgabe attend sa Freigabe
(`meinMaterial` ne lit que les `bewegungen` ; `rueckgabeEinreichen` n'en écrit
pas). Une Rückgabe déposée n'est pas une Rückgabe bookée.

---

## 19.08.2026 · `n°275` — « LES HEURES D'UNE SCHICHT » : UNE AUTORITÉ, ET UNE QUESTION LAISSÉE OUVERTE

**LE FAIT** : *les heures d'une Schicht qui comptent pour l'argent et pour le temps.*

| | |
|---|---|
| **source autoritaire** | `state:ist[einsatzId] = { st, von, bis }` — le constat de `Durchführung ▸ Präsenz-Kontrolle`, **quand il est tranché** (`st === "ok"`) ; le plan de la Schicht (`e.von`/`e.bis`/`e.net`) sinon |
| **écrivain** | l'Einsatzleitung, via `Präsenz-Kontrolle` (« Ist von » / « Ist bis », puis *Situation bestätigen*) |
| **la règle, nommée** | `lib/lohn.js#istEinsatz(e, istRec) → { e, ist }` — **posée ce tick**. Un relevé absent, `offen`, vide ou impossible rend le plan **intact, par identité d'objet** |
| **déclencheur** | aucun événement : lecture pure, à chaque calcul |
| **consommateurs prouvés** | `lohnVoll` → `lohnEinsatz` → `berechneLohnMonat` (Lohn-Monat, CSV, DATEV, PDF, Excel) · `maVerlauf` · `maMonatDetail` · `lohnZeitraum` (affichage de la plage) · `buildGeld` (`lohnBy`, `zuBy`, `netBy`) · **et désormais** `nachweisMonat` → Nachweis écran, `nachweisVorlageDaten`, PDF, `azk`, `azkJournalFuer`, `azkVormonatAuto`, `nachweisReihe` |

**AVANT CE TICK, DEUX CALCULS PRODUISAIENT LE MÊME FAIT** — et ils ne disaient pas
la même chose : `4:00 h · 88,00 €` à la porte de paie, `7,5 h · 165,00 €` au
Stundenzettel. La question posée par la loi de la campagne (« même fait, ou deux
concepts ? ») est tranchée : **le même fait**. Un seul des deux avait raison —
celui qui lisait le constat — et il est désormais **l'unique** autorité.

### ⚠ UNE DUPLICATION SUBSISTE, NOMMÉE ET NON TRANCHÉE

`lib/geld.js` calcule **deux fois** les heures d'une Schicht, à deux lignes
d'écart :

```
l.174   netBy[e.id] = lohnVoll(sd, e, e.date, istMap[e.id]).net     ← le RÉEL
l.117   alloc: base.forEach(e => erloes[e.id] += betrag * e.net / tot)  ← le PLAN
l.220   idem pour la clé kilométrique
```

Sur `Do 20.08.26`, `e.net = 450` et `netBy = 240` : deux nombres pour « les
heures de cette Schicht ». Aujourd'hui **sans effet visible** (une seule Ist-Zeit
en production, une seule Baustelle ce jour-là — le prorata vaut 1), mais la
divergence est structurelle et grandira avec le pointage.

**QUESTION MÉTIER OUVERTE, À TRANCHER PAR LE WORTLAUT** : quand on répartit une
facture entre les Einsätze d'un chantier, la clé est-elle *ce qui était prévu*
(l'engagement vendu au client) ou *ce qui a été fait* (les heures réelles) ?
Les deux réponses sont défendables et **le Wortlaut ne les départage pas**.
**MOTIF DU NON-CORRECTIF** : poser cette règle ici serait inventer une règle
métier en silence — ce que la campagne s'interdit. Écrit pour être décidé.

---

## `n°276` (19.08) — « le Soll d'un compte AZK » : une autorité, trois lecteurs

**FAIT CRITIQUE** : *contre quel volume d'heures se juge le compte AZK de CE document ?*

| | |
|---|---|
| **source autoritaire** | `bkonfig[maId].stundenMonat` (Konditionen Büro) pour le document Büro ; `vertragMitVolumen(ma, sd)` (contrat + `sd.vertragStunden`) pour le chantier |
| **arbitre** | `nachweis.js#ohneEigenenSollFuer(bereich, sollStunden)` — **neuf ce tick** |
| **écrivain** | `nachweisMonat` (l.188-191) : Soll propre > décision `n°63` > contrat |
| **déclencheur** | tout rendu du Nachweis, à ses **trois** portes |
| **consommateurs** | panneau AZK · journal AZK · chaîne `AZK Vormonat` · gabarit imprimé (`nachweisVorlageDaten`) |

**DUPLICATION D'AUTORITÉ NOMMÉE ET SUPPRIMÉE** : avant ce tick, `NachweisTab` répondait à la
question en clair (`!bueroSollMonat`) pendant que `azkVormonatAuto` et `azkJournalFuer` y
répondaient implicitement par leur valeur par défaut (`false`). Deux réponses, un fait — donc
deux soldes, **mesurés à l'écran** (`0` au panneau, `−76` au journal). La duplication est
levée : les trois portes lisent la même fonction.

**CE QUI RESTE OUVERT ET NON TRANCHÉ** : `nachweisReihe` (série PDF) ne pose la question à
personne — elle n'a ni `bereich` ni `sollStunden`. Ce n'est pas une troisième autorité sur ce
fait-ci ; c'est un document dont la **composition** (quelles catégories lui appartiennent) est
décidée à l'écran et ne voyage pas. Règle du `n°143`, file `P1` — écrit ici pour que la
question ne se perde pas.

---

## 19.08.2026 — FAIT : « la répartition Büro / Baustelle d'un mois » (`n°277`)

**La question laissée ouverte quatre heures plus haut est tranchée.** Le paragraphe précédent
notait que la composition du document « est décidée à l'écran et ne voyage pas ». C'était le
bon diagnostic ; voici l'autorité.

| | |
|---|---|
| **fait** | quelles journées appartiennent au document **Büro**, lesquelles au document **Baustelle**, pour un Mitarbeiter et un mois |
| **autorité** | `modules/lohn/nachweis.js#nachweisAufteilung` (+ son prédicat `#istBueroKategorie`) — **unique** |
| **source amont** | `#kategorienAusDaten` : jours Büro **validés** (`geprueft`, Bloc 15) et férié `buero:true` (`n°272`, cas ③) ; Einsätze du MA pour le mois |
| **écrivains** | aucun — fait **dérivé**, jamais stocké |
| **consommateurs** | `NachweisTab#nBaustelle` / `#nBuero` (l'écran) · `nachweisReihe` (la série PDF) → `nachweisMonat` × 2 → `azkVormonatAuto` × 2 → `nachweisVorlageDaten` → `verlaufSeiten` → le fichier PDF |
| **règle** | Wortlaut `n°143` ② : « **deux nachweis independant l un de l autre** … pas un document fusionné, pas un total commun qui les additionne » ; et « ein Urlaubstag ist EIN Tag » — les absences restent au document Baustelle, sauf pour qui ne fait QUE du bureau ce mois-là |

**LA DUPLICATION QUI EXISTAIT, ET SA FORME PARTICULIÈRE.** Ce n'était pas « deux calculs qui
donnent le même nombre » — le cas classique. C'était **un calcul et un silence** : l'écran
répondait, la série ne se posait pas la question et retombait sur un défaut implicite (« tout
sur un seul document »). Cette forme-là est plus difficile à voir que la duplication franche,
parce qu'il n'y a **rien à comparer** : aucun second calcul à repérer dans le code, aucune
divergence de nombres entre deux fonctions. La divergence n'apparaît qu'**en sortie**, sur
deux surfaces qu'aucun test ne lisait ensemble — l'écran et le PDF.

**MÉTHODE QUI L'A TROUVÉE** : lire le document produit, pas le code qui le produit. La réserve
qui déclarait ce canal « non mesurable » a protégé le défaut dix jours ; elle était fausse, et
la vérifier a coûté deux appels d'outil.

**RESTE OUVERT, NOMMÉ** : la chaîne AZK de chaque document remonte le temps avec la coupe **du
mois affiché** (l'écran fait de même depuis le `n°143`). Si un Mitarbeiter alternait des mois
« bureau seul » et des mois « les deux », la remontée jugerait les mois antérieurs avec la
coupe du mois courant. **Aucune donnée de production n'exhibe ce cas** (les trois jours Büro
de la base vivent tous en août 2026) — écrit ici pour que la question ne se perde pas, non
supposé résolu.

## n°279 — « le montant d'une recette manuelle » : une autorité, TROIS lecteurs (19.08)

**FAIT** : le montant encaissé sur un chantier **hors registre**, saisi par la
porte « 2 · Manuell — Betrag für Einsatzzeitraum eintragen » de la carte
`Kosten & Erlöse ▸ Baustellen`.

| | |
|---|---|
| **source autoritaire** | `state:finanzen ▸ rechnungen[]` (champ `betrag`) |
| **écrivain** | carte `Kosten & Erlöse` ▸ `BstManuell` (`speichern ✓`) — journalise l'ACTE depuis le `n°278` |
| **lecteur unique** | **`lib/geld.js#manuelleRechnungenFuer(fin, {title, anrs})`** — rattache par nom de chantier NORMALISÉ (`nrmBst`) ou par A-Nummer |
| **consommateurs** | ① carte `Kosten & Erlöse` (via `buildGeld` → `erloes`) · ② `BaustellenPostfach ▸ RECHNUNG` (arête posée au `n°278`) · ③ **`modules/ln ▸ Rechnungen ▸ ZUGEORDNET`** (arête posée ICI, `n°279`) |
| **mesure** | `P-TEST17-STORNO`, 20.08.2026, `P-N279-M` = **250,00 €** — lu identique aux trois fenêtres, puis disparu des trois au retrait |

**LE PIÈGE QUE CETTE LIGNE FERME** : il n'y a pas deux faits « montant de la
facture ». Il y a UN fait à deux **canaux d'entrée** — le Rechnungsausgang
importé (`rechnreg.rows[].eingNetto`) et la saisie manuelle
(`fin.rechnungen[].betrag`). Un consommateur qui n'en connaît qu'un ne montre
pas « une autre valeur » : il montre **le vide**, ce qui est plus difficile à
voir qu'un désaccord. `rechnungAbgleich` connaissait le premier canal
seulement ; il connaît désormais les deux, et **dit lequel** (`imRegister` /
`manuellErfasst`) au lieu de les confondre.

**AUTORITÉ DUPLIQUÉE ? NON** — vérifié plutôt que supposé : `manuelleRechnungenFuer`
est appelée par la carte, par le Postfach et maintenant par le LN ; aucun des
trois ne recopie la règle de rattachement. La seule règle encore écrite deux
fois est le **format** de l'euro (`eur()` du composant LN arrondit à l'entier,
les deux autres écrans affichent le cent) — nommé en file RETEST `P3`.

**CONSOMMATEURS ENCORE AVEUGLES À CE FAIT, écrits pour ne pas se perdre** :
`lib/globalSuche.js` (la loupe) et l'export DATEV
(`StatistikBereich#datevBuchungen`), qui emporte pourtant `fin.ausgaben`.
Files RETEST `P2` et `P1`.

---

## `n°280` — LE FAIT « NUMÉROS VIVANTS DU REGISTRE » PREND UNE AUTORITÉ (20.08.2026)

**Fait critique** : « ce numéro de facture est-il DÉJÀ porté par le
Rechnungsausgang importé ? » — c'est lui qui décide si une recette saisie à
la main est un euro de plus ou le **même** euro par une autre porte.

- **autorité** : `lib/geld.js#registerNummern(reg)` — l'ensemble des `nr` des
  lignes **non stornées** du registre importé (`state:rechnreg.rows`).
- **écrivain** : l'import de la table Excel du Rechnungsausgang
  (`state:rechnreg`, stand `2026-08-11T18:39:57.184Z`, 413 lignes).
- **déclencheur** : toute lecture du moteur d'argent ou toute construction du
  Buchungsstapel.
- **consommateurs prouvés** : `geld.js#buildGeld` (l'écran — carte
  `Kosten & Erlöse`, table `Rentabilität je Baustelle`) et
  `export/datev.js#manuelleRechnungenZuBuchungen` via
  `StatistikBereich#datevBuchungen` (le fichier remis au Steuerberater).

**AVANT LE `n°280`, IL N'Y AVAIT PAS D'AUTORITÉ — il y avait un effet de
bord.** La règle vivait dans la boucle de `buildGeld`, sous la forme
`usedNr.add(r.nr)` : elle n'existait que pendant le calcul, et seulement pour
qui passait par le moteur. L'export, qui ne passe pas par lui, ne pouvait
l'appliquer qu'en la **recopiant** — c'est-à-dire en créant une seconde règle
condamnée à diverger. Extraite, nommée, appelée par les deux : `buildGeld` ne
recopie rien, il **appelle** la même fonction (`usedNr = registerNummern(reg)`).

**PIÈGE NOMMÉ, ET ÉVITÉ.** Le dédoublonnage se demande au registre **ENTIER**,
jamais aux seules lignes de la période exportée : une saisie d'août peut
porter le numéro d'une facture datée de décembre — et c'est bien la même
facture. Mesuré en production : le numéro `2167` du registre est daté de
décembre 2025, la saisie manuelle d'août, et le fichier d'août refuse
correctement la seconde.

**CONSOMMATEUR ENCORE AVEUGLE À `fin.rechnungen`, écrit pour ne pas se
perdre** : `lib/globalSuche.js` (la loupe globale) — file RETEST `P2`.
L'export DATEV, lui, **sort de cette liste** : il lit désormais le canal.

---

## `n°281` — LA LISTE DES AVEUGLES EST VIDE (20.08.2026)

`lib/globalSuche.js` **sort à son tour** : la loupe lit `fin.rechnungen` par
ses trois clés (numéro, A-Nummer, nom de chantier) et rend l'euro dans le
sous-titre. **Il ne reste aucun consommateur connu aveugle à ce fait.**

**Fait « numéros vivants du registre » — TROISIÈME consommateur prouvé.**
L'autorité reste `lib/geld.js#registerNummern` ; ses consommateurs prouvés à
l'écran sont désormais :

1. `geld.js#buildGeld` → la carte `Kosten & Erlöse` et la table
   `Rentabilität je Baustelle` ;
2. `export/datev.js#manuelleRechnungenZuBuchungen` → le CSV du Steuerberater ;
3. `lib/globalSuche.js#sucheAlles` → la loupe.

**AUTORITÉ DUPLIQUÉE ? NON — et c'est l'écran qui le dit.** Différentiel `B′`
du 20.08 : deux saisies manuelles à l'écran dont une porte le numéro **vivant**
`2167`. Le moteur laisse `ERLÖS DER PERIODE` à `777,77 €` (il avale la
seconde), **et** la loupe rend une seule ligne `2167`, celle du registre. Les
deux surfaces répondent pareil parce qu'elles appellent la **même fonction** —
pas parce que leurs deux copies s'accordent aujourd'hui.

**FAIT NOUVEAU AU LIGNAGE — `week.blocks[bi].rechnr` a un lecteur de plus.**
Écrivains : la case « 1 · Automatisch » du Kasten, `propagateNr` (porte
manuelle), l'import du Wochenplan. Lecteurs prouvés : `geld.js#rnOf` (règle ①
de l'affectation), le Postfach, le module LN — et maintenant `sucheAlles`, qui
rend le **chantier** portant ce numéro.

**RÉSERVE OUVERTE SUR LA DURABILITÉ DU FAIT `fin.rechnungen[]`** : une écriture
de ce canal, visible à l'écran plus d'une minute, **n'a pas survécu** au
rechargement (mesure du 20.08, file RETEST `P0`). Le lignage du fait est écrit
et prouvé ; **sa persistance ne l'est pas encore**.

## `n°283` — `fin.rechnungen` : UNE autorité, DEUX consommateurs, et un seul objet

fait critique : **les recettes SAISIES À LA MAIN** (l'argent qui entre par la
porte « 2 · Manuell »).

* **source autoritaire** : `state:finanzen.rechnungen` (KV partagé).
* **écrivains** : `App.jsx#BstManuell.add` (création), la puce `×` et le
  bascule `→ offen`/`→ bezahlt` (retrait / état), tous via `#setFin` →
  `#spiegelSchreiben` → `lib/storage.js#sSet`.
* **déclencheur de relecture** : `App.jsx#refresh` (écho temps réel + filet
  15 s) → `lade("state:finanzen", setFinS, null, normFin)`.
* **consommateurs** : `lib/geld.js#buildGeld` (carte, ERLÖS, GEWINN/VERLUST),
  `#manuelleRechnungenFuer` (puces de la carte + Baustellen-Postfach),
  `lib/globalSuche.js` (loupe, depuis le `n°281`),
  `lib/export/datev.js` (fichier du Steuerberater, depuis le `n°280`),
  `modules/ln` (rapprochement, depuis le `n°279`).

**CE QUE LE `n°283` A ÉTABLI ET QUI N'ÉTAIT ÉCRIT NULLE PART** : entre la
source et l'écran il y a **un seul objet React**, `fin` → `FinanzenView#F`, et
**l'écrivain le relit** (`neu=[...F.rechnungen,x]`). L'affichage n'est donc pas
un miroir passif de l'autorité : **c'est l'état d'entrée de la prochaine
écriture**. Toute retombée de cet objet est, mécaniquement, une perte
potentielle à la source — pas un défaut de rendu. C'est la raison pour laquelle
ce défaut est classé MONEY et non présentation.

**Pas de double autorité** : `fin.rechnungen` (saisie manuelle) et
`rechnreg.rows` (Rechnungsausgang importé) sont deux **concepts distincts** qui
se croisent en un seul point, la garde du double comptage
`lib/geld.js#registerNummern` — maison unique depuis le `n°280`, ré-employée
telle quelle par le `n°281`. Vérifié encore ici : `2167` (numéro vivant) est
**affiché** et ne donne **aucun euro** (`ERLÖS` reste 155,55 € puis 222,20 €).

---

## FAIT — « LES MAJORATIONS DU MOIS D'UN MITARBEITER » · re-tracé le 2026-08-20 (RETEST `P1` l.129)

**Autorité — deux étages, et un seul arrondi.**

    heures  →  modules/lohn/nachweis.js#zuschlagStunden(sd, eff, d)
               (fenêtres réglées : nacht 23:00–06:00 · tag/So · feiertag)
    taux    →  modules/lohn/nachweis.js#saetzeAus(sd)   ← réglet « Zuschläge & Feiertage »
    euros   →  lib/lohn.js#zuschlaegeFuer(...)          ← NON ARRONDI, par Einsatz
    ligne   →  lib/lohn.js#geldLinie(...)               ← L'ARRONDI, UNE SEULE FOIS
    total   →  somme des lignes DÉJÀ arrondies          (doctrine n°230)

**Écrivain** : aucun — le fait est **calculé**, jamais stocké. Ses entrées sont
le plan (`plan:week:*`), les réglages (`app:stammdaten.zuschlaege`) et le taux
horaire (`Stundenlöhne`). C'est ce qui rend le `SINGLE_SOURCE` tenable : il n'y
a rien à désynchroniser, seulement une fonction à ne pas recopier.

**Consommateurs mesurés à l'écran ce tick — six, et ils disent le même euro :**

| consommateur | chemin | mesuré |
|---|---|---|
| Stundenzettel (le document du Mitarbeiter) | `nachweis.js#nachweisMonat` → `lohnkosten.zuschlaege` → `stdUndZulagen` → `gesamt` | `621,29 €` puis `747,85 €` |
| Lohn-Monat module | `logic.js#berechneLohnMonat` → `A.zuschlaege` | idem |
| écran legacy `Lohn (automatisch)` | même agrégat, colonnes `Brutto`/`Auszahlung` | idem |
| Mitarbeiter-Verlauf (période **monat**) | `logic.js#maVerlauf` | idem |
| CSV mensuel | `logic.js#csvMonat` | `621.29` |
| DATEV | `logic.js#datevZeilen` → une ligne par Lohnart | somme `621.29` puis `747.85` |

**PAS DE DOUBLE AUTORITÉ SUR L'EURO.** Les deux camps du `n°230` —
`nachweisMonat` (arrondi par ligne) et `berechneLohnMonat` (arrondi du total) —
lisent aujourd'hui la MÊME fonction et appliquent la MÊME règle. Re-vérifié à
**trois** lignes de majoration : `189,85 €` des deux côtés, et non `189,84 €`.

**MAIS UNE DOUBLE AUTORITÉ SUR L'IDENTITÉ, ET ELLE EST NOMMÉE.** Le **numéro**
de Lohnart qui accompagne cet euro chez le Steuerberater n'a pas de source :
`logic.js#datevZeilen` le **fabrique** à chaque export (`laNext = 8100`, puis
premier arrivé premier servi), alors que la règle qui produit la majoration
porte déjà une identité dans `app:stammdaten.zuschlaege.regeln` (son nom, son
rang). Le fait « quelle Lohnart est-ce » a donc **un consommateur et aucun
écrivain** — l'inverse exact d'une lignée saine. Les catégories, elles, ont
leur table de constantes (`KATEGORIE_LOHNART`). **Non tranché ici** : le plan
comptable appartient au Steuerberater — `Q3` dans `FRAGEN-LE PROPRIÉTAIRE.md`, GELÉE.

---

## 20.08.2026 — RETEST `P1` l.132 · LA LIGNÉE DE L'IST-ZEIT, PROUVÉE DE BOUT EN BOUT

L'unité de ce tick était une preuve de propagation, mais elle a établi une
lignée complète, mesurée à l'écran — on l'inscrit.

**FAIT : « l'heure réellement travaillée d'une Schicht » (Ist-Zeit).**

| maillon | qui | preuve |
|---|---|---|
| **autorité** | `state:ist`, une entrée par Einsatz, clé `<semaine>_<bloc>_<jour>_<pers>` (`lib/woche.js` l.254 : ``id: `${week.tag}_${bi}_${d}_${pi}` ``) | clé `17.08-23.08.26_2_3_0` décodée puis **vérifiée contre le plan** : bloc 2 = `P-TEST17-STORNO`, jour 3 = jeudi 20.08, pers 0 = `T4-MA-STORNO` (`74mhuf0`) |
| **écrivains** | `legacy/App.jsx#setIst` → `spiegelSchreiben("state:ist", …)` — geste humain uniquement · **et** tout autre appareil, par le même magasin | ce tick a écrit par le pont brut, donc **en écrivain distant**, sans passer par `setIst` |
| **déclencheur** | `postgres_changes` → `planifie` (180 ms) → `refresh({key:"state:ist"})` → `lade("state:ist", setIstS, {})` | le changement est arrivé à l'écran **sans rechargement** |
| **consommateurs** | `modules/lohn/logic.js#berechneLohnMonat` (via `lohnVoll(sd, e, e.date, ist[e.id])`) ; `LohnBereich` (Lohn-Monat, Nachweis, Mitarbeiter-Verlauf) ; `WochenboardGrid` (prop `ist`) ; `App.jsx` l.3864 (bandeau `Lohn ≈` de la semaine) | mesuré sur la porte `Lohn (automatisch) ▸ Lohn-Monat` |
| **règles traversées** | `sd.pausenregel` (`5 h → 30 min · 9 h → 45 · 10 h → 60`) puis `sd.loehne[maId]` (`std 15,00 €` + `zusaetze["100"] 7,00 €`, la ligne portant la fonction `100 SI`) | **les deux lues au magasin AVANT la mesure** : `09:00–13:00` = 4,00 h brut → 0 pause → 4:00 → **88,00 €** ; `09:00–14:00` = 5,00 h brut → 30 min → 4:30 → **99,00 €** ; l'écran a rendu 4:30 / 99,00 € |

**AUTORITÉ UNIQUE, VÉRIFIÉE.** Aucun second calcul concurrent n'est apparu : le
net (`4:30`) et l'euro (`99,00 €`) descendent d'une seule chaîne
`state:ist → pausenregel → loehne → berechneLohnMonat`, et les trois surfaces de
l'écran (ligne du Mitarbeiter, `Summe`, entête `Brutto gesamt`) disent le **même
nombre** aux trois relevés A, B et A′. Rien à trancher ici.

**CE QUE LA LIGNÉE APPREND EN PLUS.** Le palier de pause est franchi entre 4,00 h
et 5,00 h d'Ist **brut** — donc la Pausenregel s'applique à l'heure RÉELLEMENT
travaillée, pas à l'horaire PLANIFIÉ (`07:00-15:00` = 8 h aurait donné 30 min
dès l'état A, ce qui n'est pas le cas : A rend `4:00`, pas `3:30`). Constat
mesuré par différentiel, pas déduit du code.

---

## 20.08 · `n°286` — LE FORMAT D'UN MONTANT EST UN FAIT, ET IL A UNE AUTORITÉ

Cette lignée ne suit pas un nombre : elle suit **la façon de l'écrire**. La
campagne l'a apprise à ses dépens — deux écrans peuvent lire le même euro et en
publier deux vérités différentes.

| étage | ce qui est établi | mesuré le 20.08 |
|---|---|---|
| **fait** | « combien vaut cette recette », en euros, **au cent** | `250,49 €` saisis à `input.value`, `1686,63 €` lus au registre |
| **source autoritaire du nombre** | recette manuelle → `lib/geld.js#manuelleRechnungenFuer` (posée au `n°278`) · facture importée → `state:rechnreg` `rows[].eingNetto` | les deux relues au pont, en lecture seule |
| **écrivains** | porte « 2 · Manuell » de la carte (`App.jsx#BstManuell.add` → `setFin`) · import Excel du Rechnungsausgang | `state:finanzen` v61→v62 sur l'aller-retour |
| **source autoritaire du FORMAT** | **`lib/format.js#euro`** — posée au `n°90` (« aucun euro ne se compose à la main »), et depuis ce tick **`#euroOderStrich`** pour les écrans qui distinguent « aucun montant connu » (`—`) de « zéro euro » (`0,00 €`) | `euroOderStrich(250.49) = "250,49 €"` |
| **consommateurs du format** | `modules/dateien/…/BaustellenPostfach.jsx` · `modules/lohn/…/LohnBereich.jsx` · `modules/statistik/…/StatistikBereich.jsx` · `lib/export/brand.js` · **et, depuis ce tick, `modules/ln/…/RechnungAbgleich.jsx`, `…/LnManagementView.jsx`, `modules/datencenter/logic.js`** | avant le correctif, ces trois-là écrivaient chacun leur propre variante |

**AUTORITÉ DOUBLE, TRANCHÉE.** Il y avait bel et bien **deux** calculs
concurrents du même fait « montant affiché » : `euro` (deux décimales, virgule
allemande) et la variante privée du module LN (`Math.round`, entier). Les
nombres ne coïncidaient **pas** — 250,49 contre 250 — donc le cas est celui que
`DATA-LINEAGE` exige de résoudre : *le même fait, une seule autorité qui
alimente les consommateurs*. La variante privée a été supprimée, pas
« documentée comme un concept différent ».

**LE PIÈGE, NOMMÉ** : les variantes locales survivantes (`App.jsx#eF`,
`brand.js`, `BaustellenPostfach#eur`, `statistik/logic.js#eurStr`) ne sont PAS
des autorités concurrentes — elles imposent toutes **les deux décimales** et ne
diffèrent de `euro` que par la locale du séparateur de milliers. C'est cette
propriété, et non leur nom, qui les exempte du garde `n286 ⑬`. Si l'une d'elles
cessait d'imposer les deux décimales, le garde la reprendrait aussitôt.

**PORTÉE NON DÉPLOYÉE** : la production écrit toujours l'ancienne variante
(`250 €`). La lignée est rétablie **au dépôt**, pas encore à l'écran — gel `Q4`.

---

## TEST 60 · 20.08 — LE CODE D'UNE ÉTIQUETTE : UNE AUTORITÉ, TROIS LECTEURS

**FAIT CRITIQUE** : « quel objet physique désigne cette étiquette ».

- **AUTORITÉ** : `artikel.id` — l'identifiant complet, unique par
  construction (`repository.js` l. 110 : `artikel.id || uid()`).
- **ÉCRIVAINS** : `matArtikelCode(artikel)` (le code lisible, **dérivé** et
  **non garanti unique**) et `matDeepLink(id, base, nr)` (la valeur de la
  matrice QR, **fidèle à l'autorité**).
- **DÉCLENCHEUR** : l'impression d'étiquette
  (`MaterialVerfolgung#etikettenDrucken`, `MaterialAktionSheet` l. 106).
- **CONSOMMATEURS** : les trois portes de lecture (appareil photo natif via
  `?mat=`, caméra intégrée, saisie manuelle) → le sheet d'action → le
  `bewegungBuchen` du magasin.

**DEUX CALCULS POUR UN MÊME FAIT — ET ILS NE DISAIENT PAS LA MÊME CHOSE.**
La matrice QR et le code lisible prétendent tous deux désigner l'article.
Mesuré le 20.08 : sur `std-fa-magnet` / `std-gleismagnet`, **la matrice
désigne juste, le code lisible désigne deux objets**. Ce ne sont donc pas
deux concepts différents à documenter côte à côte : c'est **un seul fait avec
une autorité (l'id) et une projection défaillante (le code court)**.

**TRANCHÉ** (implémentation, pas règle métier) : le code court **reste** la
projection lisible — il est imprimé sur des étiquettes déjà collées, le
changer de format les invaliderait toutes. Ce qui change est le **lecteur** :
une projection qui ne désigne pas un objet unique **ne résout plus**, elle
nomme les prétendants. La lignée redevient : *un code lisible → un article,
ou un refus motivé* — jamais *un code → l'un des deux, au hasard de l'ordre
du tableau*.

**FAIT SECOND** : « quelle unité physique ». Autorité `einheitNr`, écrite par
`qrEinheiten` sur l'étiquette (`-NNN`) et par `matDeepLink` (`&unit=N`).
Mesuré : **le suffixe imprimé n'était lu par personne** — la lignée était
coupée entre l'imprimeuse et le lecteur manuel. Rétablie au dépôt.

**PORTÉE NON DÉPLOYÉE** : en production, `M-MAGNET` ouvre toujours
« FA Magnet » en silence et `M-DAFD86-001` ne trouve toujours rien. La
lignée est rétablie **au dépôt**, pas à l'écran — gel `Q4`.

---

## TEST 61 — UMBUCHUNG A → B · 20.08.2026

**ÉVÉNEMENT → EFFET, prouvé aux deux bouts (aucun maillon supposé) :**

`⇄ Transferieren` (écran `MaterialVerfolgung`, liste des retours ouverts)
→ `mat.transferBuchen` (`hooks.js` l. 52) → `materialRepository.transferBuchen`
(`repository.js` l. 469) → **deux** écritures `bewegungen` de même `transferId`
(`rueckgabe` sur la source, `ausgabe` `uebergabeArt: "depot"` sur la cible)
→ `logEreignis({domaene:"material", aktion:"transfer"})` → **journal 56 → 58**
→ `materialAusgegebenNotif(empfaengerId)` → **cloche du destinataire**
(« Material übernommen · P-TEST40-Kegel · 2 Stück · T12-A », âge « 5 Min. »)
→ écran du porteur : **`ÜBERGABE AM EINSATZORT BESTÄTIGEN (1)`**
→ `uebergabeBestaetigen(id, maName, {annahme:"voll"})`
→ `empfangBestaetigt: true` → **côté Lager**, `⚠ Nicht angekommen` disparaît
du journal et la ligne passe **`UNTERWEGS` → `ZUGEWIESEN`**.

**Le déclencheur EXISTE et il est appelé** — c'est la contre-épreuve de la
famille (iii) sur ce chemin : le `n°142` avait trouvé `uebergabeArt: "direkt"`
écrit **en dur** dans `transferBuchen`, ce qui **fermait** la confirmation ; la
mesure du 20.08 montre `depot` par défaut et la confirmation réellement offerte,
notifiée, jouée et visible aux deux bouts.

**LIGNAGE — le fait « depuis quand cette position est-elle dehors ».**
Autorité **unique** depuis le `n°290` : `material/logic.js#seitFuerMenge`.
Écrivains du fait sous-jacent : `bewegungBuchen` et `transferBuchen` (les `ts`
des `ausgabe`). Lecteurs : `offeneRueckgaben` (Lager) et `meinMaterial`
(porteur). Consommateurs d'écran : `MaterialVerfolgung` l.653 ·
`MaterialMaBereich` l.225 · `BaustellenPostfach` l.813 · `legacy/App.jsx`
l.3159 et l.6508. **Avant le `n°290` il y avait DEUX calculs pour le même
fait** — et tous deux comptaient des sorties éteintes.

---

## `n°292` · 20.08.2026 — LE NUMÉRO DE LOHNART D'UN ZUSCHLAG

**Fait critique** : quel numéro de Lohnart DATEV porte un Zuschlag donné.

| | |
|---|---|
| **source d'autorité** | `state:stammdaten → zuschlaege.regeln[i].lohnart` — **la règle elle-même** |
| **écrivains** | réglet `Konditionen` (champ saisissable) · écran legacy `Zuschläge & Feiertage` (saisie, création, suppression) — les deux passent par `mitFestenLohnarten`, qui gèle la liste entière avant d'écrire |
| **déclencheur** | aucun : la valeur est un réglage, lu à la demande. Le **défaut** se pose une fois, à la création (`naechsteFreieLohnart`) ou au premier gel (`lohnartFuerRegel`) |
| **consommateurs** | `zuschlaegeFuer` → `berechneLohnMonat` / `maVerlauf` / agrégat legacy → **les deux portes DATEV** (`datevZeilen`+`csvDatev`, `legacy#datev`) |
| **avant le 20.08** | **deux autorités concurrentes, aucune écrite** : chaque porte d'export attribuait `8100, 8101, …` dans l'ordre d'apparition **de son propre fichier**. Deux exports du même mois pouvaient diverger, et le contenu d'un mois décidait de l'identité comptable d'une ligne |
| **preuve** | RETEST `P1` l.7 — différentiel A/B mesuré à l'écran avant ET après |

**`SINGLE_SOURCE` — RÉTABLI ET RE-MESURÉ.** Un fait, une autorité écrite, deux
lecteurs qui la LISENT. Vérifié aux deux portes dans le même état : `8101`.

**`IDENTITY` — RÉTABLI ET RE-MESURÉ.** Un Zuschlag garde son numéro quand une
autre règle est désactivée (mesuré à l'écran), supprimée ou déplacée (mesuré au
banc, `RESERVE (r)` pour la suppression à l'écran).

**`MONEY` — INTACT, ET VÉRIFIÉ PLUTÔT QUE SUPPOSÉ.** Aucun euro ne change :
Lohn-Monat août 2026 rendu à `88,00 € · – · 88,00 € · −6,98 € · 81,02 €`, au
centime, après retrait du semis. Les Lohnarten constantes (`1000` Grundlohn,
`1001..1004` absences, `1010/1011` Büro, `2000` Abzug) sont inchangées.

---

## 20.08.2026 — « ce que le Mitarbeiter tient encore » : l'autorité est l'unité, pas la quantité

**FAIT CRITIQUE** : *quelles unités une personne a-t-elle encore dehors ?*

**SOURCE AUTORITAIRE** : `state:material.bewegungen` — chaque mouvement porte
`artikelId`, `baustelle`, `menge`, `wer`, `empfaenger` **et, quand l'objet est
numéroté, `einheitNr`**.

**ÉCRIVAINS** : `MaterialAktionSheet.jsx#buchen` (côté Lager, `wer` =
l'opérateur) · `MaterialMaBereich.jsx#buchen` (côté MA, `wer` = le MA) ·
`repository.js#bewegungBuchen` (la porte unique, qui applique `einheitFehler`).

**CONSOMMATEURS** : `#artikelStand` (stock de l'article, **lit** la vérité) ·
`#meinMaterial` (`NOCH BEI MIR`, KPI, badge) · `#offeneRueckgabeMenge` ·
`#traegerAnteile` · la relance `material_rueckgabe_faellig`.

**DIVERGENCE MESURÉE LE 20.08 — ET ELLE ÉTAIT ANNONCÉE.** La ligne 458-467
ci-dessus tranchait `meinMaterial` vs `traegerAnteile` comme non-doublon et
écrivait : « si un jour elles divergent, […] les faire se contredire à
l'écran serait un défaut IDENTITY, pas une préférence. » **C'est arrivé, et
d'un côté que la ligne n'avait pas prévu** : ce n'est pas `traegerAnteile` qui
contredit `meinMaterial`, c'est `artikelStand` — l'entrepôt dit que l'unité 3
est rentrée, la personne dit qu'elle l'a encore. Le plafond de réconciliation
de `meinMaterial` (l. 1334-1344) est **article-level** : il ne rattrape la
reprise par le Lager que si la Baustelle tombe **en dessous** de la part
personnelle. Six pièces non numérotées sur `T12-C` suffisent à le neutraliser.

**AUTORITÉ À RÉTABLIR (défaut `n°293`)** : quand un mouvement porte un
`einheitNr`, c'est **l'unité** qui fait foi — une unité rentrée au Lager
n'est dans les mains de personne, quel que soit le `wer` qui l'a rendue et
quel que soit le reste du stock de l'article sur la Baustelle. Le nettage par
`artikelId|baustelle` reste correct **pour les articles sans numéro**, et ne
doit pas être détruit en corrigeant (contre-épreuve exigée).

---

## 20.08.2026 · `n°293` — « QUI TIENT L'UNITÉ n » : UN FAIT NEUF, UNE SEULE AUTORITÉ

**LE FAIT.** *Cette unité numérotée est-elle dehors, et chez qui ?*
Ce n'est **pas** le fait « combien de pièces de cet article sont dehors sur
cette Baustelle » : l'un porte sur un objet, l'autre sur une quantité. Les
confondre est exactement ce qui a produit le `n°293`.

**AUTORITÉ** — `material/logic.js#einheitTraeger` (le mouvement de la dernière
Ausgabe de l'unité, éventuellement borné à un instant) et `#einheitHalter`
(le porteur **actuel**, `null` si l'unité est rentrée). Elles s'appuient sur
`#einheitSaldo`, qui portait déjà la moitié du fait depuis le `n°288` et n'était
lue que par le juge du geste (`einheitFehler`) — jamais par les soldes.

**ÉCRIVAINS** — `material/repository.js#bewegungBuchen` (`einheitNr` posée sur
le mouvement, `menge` forcée à 1) · `#rueckgabeEntscheiden` et `#transferBuchen`
(qui reportent l'`einheitNr` de l'écriture d'origine).

**DÉCLENCHEUR** — aucun : le fait est une **dérivation pure** des `bewegungen`,
recalculée à chaque rendu. C'est pour cela que la carte fantôme du `n°293` s'est
éteinte **sans une seule écriture**, et c'est aussi pour cela qu'elle avait pu
survivre des heures sans que rien ne soit corrompu.

**CONSOMMATEURS** — trois lecteurs, tous câblés sur l'autorité ce tick :
`#meinMaterial` (l'écran du MA, son KPI, le badge d'onglet
`legacy/App.jsx#maMatOffen`, et le garde de `repository#rueckgabeEinreichen`) ·
`#traegerAnteile` (l'aperçu `echtzeitUebersicht`, la relance
`material_rueckgabe_faellig`, la survie de `material_ausgegeben`) ·
`#meinVerlauf` (le registre personnel).

**LA DOUBLE AUTORITÉ, RE-EXAMINÉE.** Le partage écrit plus haut
(`meinMaterial` a raison sur le plafond, `traegerAnteile` sur la répartition)
**tient toujours** — mais il ne suffisait pas : les deux se trompaient
**ensemble** parce qu'elles lisaient la quantité là où le fait était un objet.
La divergence annoncée « À SURVEILLER » s'est produite le 20.08, et à l'écran :
`meinMaterial` disait `1` chez un homme, `traegerAnteile` disait `1` chez lui et
`5` chez l'autre — deux lectures **cohérentes entre elles** et fausses toutes
les deux. Leçon : deux calculs qui s'accordent ne prouvent pas le fait ; c'est
la **troisième** source (le registre de l'unité) qui les départage.

**PAS UN DOUBLON** — `#offeneRueckgabeMenge` calcule un fait voisin et distinct
(« quelle quantité est déjà déposée en Prüfung »), depuis `rueckgaben` et jamais
depuis `bewegungen`. Vérifié ce tick, **non modifié**.

**AUTORITÉ CONCURRENTE NON RÉSOLUE, NOMMÉE** — `#letzterEmpfaenger` répond à une
QUATRIÈME question (« qui a été servi en dernier sur cette position »), et
l'écran s'en sert pour désigner **qui écrire** en cas de non-retour. Tant qu'il
ignore les retours, il donne un nom que les trois autres lecteurs contredisent :
c'est le `n°294`, ouvert.


---

## Le fait « **depuis quand cette position est dehors** » — autorité confirmée à l'écran — 20.08.2026

| élément | valeur établie |
|---|---|
| **fait** | le `seit` d'une position de matériel — (article × Baustelle) côté Lager, (article × Baustelle × MA) côté personne |
| **source d'autorité** | `src/modules/material/logic.js#seitFuerMenge` — **une seule fonction**, posée par le `n°290`. Règle : consommer les sorties **du plus récent au plus ancien** jusqu'à couvrir ce qui est dehors *aujourd'hui* ; la date rendue est celle de la plus ancienne sortie **encore couverte**. Les sorties `storniert` / `fehlgeschlagen` sont écartées ; s'il y a moins de sorties tracées que de matériel dehors, la plus ancienne reste la réponse — **jamais `null` quand une sortie existe** |
| **écrivains du fait amont** | `material/repository.js#bewegungBuchen` (ausgabe, rueckgabe) et `#transferBuchen` (qui écrit **une sortie neuve** sur la Baustelle d'arrivée — c'est pourquoi une position transférée porte la date du transfert) |
| **déclencheur** | tout mouvement de matériel : le `seit` est **dérivé**, jamais stocké — il se recalcule à chaque rendu |
| **consommateurs** | ① `#offeneRueckgaben` → `MaterialVerfolgung.jsx` l.653 (`RÜCKGABEN OFFEN`) · ② `#offeneRueckgaben` → `legacy/App.jsx` l.3159 (chip `Material draußen (QR)` du Wochenplan, attribut `title`) · ③ `#offeneRueckgaben` → `legacy/App.jsx` l.6248/6508 (`RÜCKGABE-RADAR`, filtré `ueberfaellig`) · ④ `#offeneRueckgaben` → `dateien/components/BaustellenPostfach.jsx` l.813 (colonne `SEIT`) · ⑤ `#meinMaterial` → `MaterialMaBereich.jsx` l.225 (`NOCH BEI MIR`, seule vue à afficher **l'heure**) |
| **second usage du fait** | il est aussi la **clé de tri** de `RÜCKGABEN OFFEN` (`logic.js` l.1105, après `ueberfaillig`) — donc une date fausse ne se voyait pas seulement, elle **déplaçait** la ligne dans la liste de réclamation |
| **vérifié le** | 20.08.2026, build `index-DNwK51yk.js`, différentiel complet A → B → A′ ; quatre consommateurs lus avec leurs valeurs, le cinquième vide par son propre filtre |
| **duplication d'autorité** | **aucune** — les deux lecteurs appellent la même fonction ; aucun écran ne recalcule une date de position pour son compte |



## `n°294` — 20.08 : l'autorité concurrente est retirée, une autre est nommée

**RÉSOLU.** Ce registre nommait (l. 1008) une « **AUTORITÉ CONCURRENTE NON
RÉSOLUE** » : `#letzterEmpfaenger` répondait à une question voisine de celle de
`#traegerAnteile`, et le `n°265` l'avait laissé vivre « pour ce qu'il dit
vraiment (« 👤 zuletzt bei ») ». **Mesuré le 20.08 : ce qu'il disait vraiment
armait le contact.** Un fait qui déclenche un geste métier n'est pas une
étiquette. La fonction est **supprimée** ; `#positionsTraeger` la remplace en
**déléguant** à `#traegerAnteile`. Le fait « part portée par une personne sur
une position » a désormais **une** source et **quatre** consommateurs :
`echtzeitUebersicht` (n°264), `rueckgabeFaelligNotifikationen` (n°265),
`MaterialVerfolgung ▸ RÜCKGABEN OFFEN` + contacts (n°294), et
`materialVorschlaege ▸ rueckgabe_faellig` (n°294).

**⚠ AUTORITÉ CONCURRENTE NEUVE, MESURÉE, NON RÉSOLUE.** Ce registre (l. 458-467)
tranche `#meinMaterial` vs `#traegerAnteile` comme **non-doublon** — deux
questions différentes — et écrit : « les faire se contredire à l'écran serait un
défaut IDENTITY, pas une préférence ». **Le 20.08 à 13:50, ils se contredisent :**

| fait | lecteur | écran | valeur |
| --- | --- | --- | --- |
| ce qu'Alex Nguefack porte sur `T12-C` | `#traegerAnteile` → `#positionsTraeger` | `Material-QR ▸ RÜCKGABEN OFFEN` | **5** |
| ce qu'Alex Nguefack porte sur `T12-C` | `#meinMaterial` | `Mitarbeiter-Ansicht ▸ NOCH BEI MIR` + KPI | **6** |

L'écart vaut la pièce que `#traegerAnteile` **et** `#echtzeitUebersicht`
attribuent à T4-MA-STORNO. **Piste non tranchée** : le plafond de réconciliation
de `#meinMaterial` est **article-level** (`min(sien, jeBaustelle[bs])`) et ne
retranche pas ce que les **autres** porteurs détiennent ; le `n°293` ne l'a
ouvert que pour les unités **numérotées**. **Rien n'est décidé ici** : la ligne
`P1` de la `RETEST-QUEUE` porte la mesure à faire.


## 20.08 · n°295 — LA PRÉDICTION DU 19.08 A ÉTÉ RETOURNÉE PAR LA MESURE

Le lignage écrivait, à propos de `meinMaterial` vs `traegerAnteile` : « si un
jour elles divergent, c'est la position (`traegerAnteile`) qui a raison sur la
répartition et la personne (`meinMaterial`) qui a raison sur le plafond ».

**Elles ont divergé le 20.08, et c'est l'inverse qui était vrai** : la ligne du
magasin donnait « T4-MA-STORNO · 1 » + « Alex · 5 », la carte d'Alex disait
« 6 Teile bei dir ». Ce sont les MOUVEMENTS qui ont tranché, pas la préférence
écrite ici : l'Ausgabe de 11:09:05 et la Rückgabe de 11:13:00 portent la même
note de corrélation `P-n294-20260820-001` — même pièce, rendue au comptoir
quatre minutes plus tard. **La RÉPARTITION avait tort.** Leçon consignée : une
prédiction d'autorité inscrite dans un registre n'est pas une preuve ; seule la
donnée l'est.

**FAIT** : « part d'une personne sur une position (article × Baustelle) ».
**AUTORITÉ, DÉSORMAIS UNIQUE** : `material/logic.js#traegerAnteile`.
**ÉCRIVAINS** : `materialRepository.bewegungBuchen` / `#transferBuchen` /
`#ausgabeStornieren` / `#ausgabeFehlgeschlagen` / `#uebergabeBestaetigen`.
**DÉCLENCHEUR** : chaque rendu d'écran du module (aucun cache).
**CONSOMMATEURS** : `#positionsTraeger` (ligne du magasin), `#echtzeitUebersicht`
(aperçu), `#materialVorschlaege` (radar), `MaterialWaechter` (cloche), et
**depuis ce tick `#meinMaterial`** (carte du MA) — qui était le second
producteur et devient un lecteur.

**LA DOUBLE AUTORITÉ EST DONC CLOSE, PAS « SURVEILLÉE ».** `meinMaterial` garde
sa propre matière (quels couples article × Baustelle me concernent, l'horloge
`seit`, l'historique) ; la QUANTITÉ, elle, vient de l'autorité.

### 20.08 à 15:07 — le lignage est vérifié chez le TROISIÈME homme, celui qui ne porte plus rien

Une autorité unique se prouve aussi par ceux qu'elle met à **zéro**. Carte MA de
`T4-MA-STORNO` (chunk `index-BOzQvyj0.js`) : « **NOCH BEI MIR (0)** · **0** Teile
bei dir ». Ligne du magasin : « 👤 noch bei **Alex Nguefack · 6** », plus de
puce à son nom. Aperçu `ECHTZEIT-ÜBERSICHT` : **zéro ligne** à son nom (il en
portait une, « 1 · zugewiesen »). **Les trois consommateurs de `traegerAnteile`
donnent la même part au même homme, y compris quand cette part est nulle** — et
c'est le cas qui manquait, parce qu'un solde faux se cache mieux dans un zéro
que dans un six.

**UN QUATRIÈME LECTEUR N'EST PAS ENCORE ALIGNÉ, ET IL EST NOMMÉ** :
`material/logic.js#meinVerlauf` (l. 1575-1601) ne lit PAS `traegerAnteile` — il
refait sa propre lecture des mouvements pour dire ce que la personne a pris et
rendu. Sa branche `entlastung` ne rattrape la Rückgabe écrite par un AUTRE que
si elle porte un lien explicite (`stornoVon`/`fehlschlagVon`/`annahmeVon`) ou si
`meineEinheit` répond — et celle-ci s'ouvre sur `if (b.einheitNr == null) return
false;`. Une reprise ordinaire au comptoir, sur une pièce sans numéro, n'a ni
lien ni numéro : elle n'entre jamais dans le registre de celui qu'elle décharge.
**Mesuré à l'écran ce tick** : `MEIN VERLAUF (21)` de T4-MA-STORNO montre
« mitgenommen · 1 · 13:09 » et rien à 13:13. **FAIT en jeu** : « ce qu'une
personne a pris et rendu » — même matière que la part, autre producteur.
→ `RETEST-QUEUE` `P2` l.150.

---

## 20.08 · RETEST `P2` l.149 — deux faits confirmés à l'écran, dont un qui n'avait jamais été éprouvé

**FAIT ① — « quelle part de cette position CET homme porte ».**
Autorité : `material/logic.js#traegerAnteile`. Écrivains : les mouvements
(`repository.js#bewegungBuchen`, qui pose `empfaengerId`). Déclencheur : chaque
lecture, plus la sentinelle au montage du shell Dispo. Consommateurs mesurés
**aux trois temps d'un différentiel réel** (un porteur → deux → un) :
`#echtzeitUebersicht` (aperçu), `#positionsTraeger` (puce du magasin),
`#meinMaterial` (carte MA, qui **délègue** depuis le `n°295`) et
`MaterialWaechter.jsx` l.49 (**la cloche**). **Quatre consommateurs, aucun
écart** : `1 + 2 + 4 = 7` puis `2 + 4 = 6`, et la cloche a réclamé **1**, pas 7.
Le doublon d'autorité que le `n°294` avait révélé (`meinMaterial` replafonnait
pour son compte) **n'existe plus** : il n'y a qu'un producteur.

**FAIT ② — « depuis quand cette position est-elle chez cet homme ».**
Autorité : `#seitFuerMenge`. **Ce tick l'a éprouvé pour la première fois avec
DEUX porteurs sur la même position** (article × Baustelle) : T14-MA-B a reçu
`🕒 seit 20.08.2026, **15:35**` pendant qu'Alex Nguefack gardait
`🕒 seit 20.08.2026, **08:24**` — sur `P-TEST40-Kegel × T12-C`, la même position,
dont le total venait de passer de 6 à 7. **La granularité du fait est donc bien
article × Baustelle × MA**, et l'Ausgabe d'un tiers **ne re-date pas** la
position d'un autre. Ce que le `n°290` avait établi par un transfert, celui-ci
l'établit par un second porteur — deux chemins, même conclusion.

**AUCUNE AUTORITÉ NOUVELLE, AUCUNE RÈGLE NOUVELLE.** Ce tick n'a pas touché une
ligne de code : il mesure ce que le `n°295` avait écrit.


---

## 20.08 — `n°296` : « qui ce retour a-t-il déchargé » devient un fait nommé

| fait | autorité | écrivains | déclencheur | consommateurs |
|---|---|---|---|---|
| **« quels retours m'ont déchargé, et de combien »** (`meinAnteil`) | **`#verteilungRejeu`** (rejeu chronologique du couple article × Baustelle) via `#entlastendeRueckgaben` | `materialRepository.bewegungBuchen` (Ausgabe, Rückgabe, transfert, storno, fehlschlag) | lecture de la carte MA (`MaterialMaBereich` l.107) | `#meinVerlauf` → `MEIN VERLAUF` |

**UNE DUPLICATION D'AUTORITÉ EST SUPPRIMÉE, PAS AJOUTÉE.** `meinVerlauf`
calculait sa propre réponse à la question « qui ce retour décharge-t-il ? » —
deux calculs indépendants pour un seul fait métier, exactement le motif que ce
registre existe pour traquer. Il n'en reste qu'un : le rejeu. `meinMaterial` y
était déjà relié depuis le `n°295` ; `meinVerlauf` l'est depuis ce tick.

**CE QUI N'EST PAS UNE RÈGLE NOUVELLE** : l'attribution LIFO, l'exclusion des
contre-écritures, le plancher à zéro — tout cela est le `n°265` et le `n°295`,
inchangés et re-mesurés (banc `n296` ⑧, et l'écran d'Alex intact).

---

## `n°299` — LE TEXTE PORTÉ PAR L'ÉTIQUETTE (20.08.2026)

| fait | autorité | écrivains | déclencheur | consommateurs |
|---|---|---|---|---|
| **« le texte que l'homme LIT sur l'objet, et RETAPE quand le scan échoue »** (`M-XXXXXX-00N`) | **`material/logic.js#matEinheitCode`**, sortie par la porte publique `material/index.js` | aucun — **fait dérivé** de l'`id` de l'article (`#matArtikelCode`) et du n° d'unité (`#qrEinheiten`) | rendu de l'étiquette : impression, réouverture après lecture, fiche du salarié | `MaterialVerfolgung#etikettenListe` (planche imprimée) · `MaterialAktionSheet#code` (fiche de lecture) · `MaterialMaBereich` l.366 (fiche salarié) — **et `#scanArtikel` en retour**, qui doit relire ce que l'imprimeuse écrit |

**TROIS AUTORITÉS SONT SUPPRIMÉES, PAS UNE AJOUTÉE.** Les trois surfaces
écrivaient la règle **à la main**, à l'identique. Elles disaient la même chose
le 20.08 — ce n'était donc pas un défaut, c'était la **forme** dont le `n°287`
est né (« l'étiquette et le lecteur ne parlaient pas la même langue »). Trois
copies peuvent re-diverger **sans qu'un seul banc l'aperçoive**, parce qu'aucun
banc ne les comparait *l'une à l'autre* : c'est exactement le motif que ce
registre existe pour traquer. Il n'en reste **qu'une**, et le garde ⑪ du banc
`n299` interdit qu'une quatrième main réapparaisse dans tout `src/`.

**DEUX ENCODAGES, UN SEUL COUPLE — ET CE N'EST PAS UN DOUBLON.** `matEinheitCode`
(texte lisible) et `lib/qr.js#matDeepLink` (charge du QR, `?mat=…&unit=N`) sont
les **deux faces d'une même étiquette** : concepts distincts, documentés comme
tels, et le banc ⑦ prouve qu'ils désignent le **même** article et la **même**
unité. L'asymétrie avec le lecteur est **voulue** : `#scanArtikel` accepte
`\d{1,4}` et la casse basse — *il doit accepter ce qui est imprimé, jamais
l'inverse*.

**HORS AUTORITÉ, ET CONSIGNÉ** : `lib/globalSuche.js` ne met que
`matArtikelCode(a)` dans sa botte de foin — la recherche globale **refuse le
code d'unité que l'application vient d'imprimer** (RETEST-QUEUE ligne `P2`
l.154). Le `N-007` des Nachträge (`projekte/logic.js`) est une **autre**
autorité, explicitement hors de cette lignée.


---

## `n°300` — LE FAIT « QUEL ARTICLE CE TEXTE DÉSIGNE »

Un code d'étiquette a **deux** faits, et la campagne ne nommait que le premier :

| fait | autorité | écrivains | déclencheur | consommateurs |
|---|---|---|---|---|
| **le texte porté par l'étiquette** (ÉCRITURE) | `material/logic.js#matEinheitCode` (`n°299`) | l'imprimeuse `MaterialVerfolgung#etikettenListe` | impression d'une planche | les 3 surfaces qui l'affichent (planche, fiche de lecture, fiche du salarié) — **plus, depuis le `n°300`, la ligne de résultat de la loupe et celle de `MaSearch`** |
| **quel article ce texte désigne** (LECTURE) — *posé ce tick* | `material/logic.js#scanTreffer` (`n°300`) | — (fonction pure) | l'homme **tape** ou **scanne** un code | `#scanArtikel` (le juge → `MaterialScan.jsx`) · `globalSuche#sucheAlles` · `MaSearch.jsx` · `MaterialVerfolgung` (filtre) |

**POURQUOI DEUX FAITS ET NON UN SEUL** — et ce n'est pas une commodité : le
lecteur est **délibérément plus tolérant** que l'imprimeuse (`n°287` : *« il
doit accepter ce qui est imprimé, jamais l'inverse »*). Ce sont donc bien deux
concepts, documentés comme tels, et non une même règle recopiée. Le lien entre
eux est **prouvé** : banc `n300` ⑥ fabrique le texte par `matEinheitCode` et le
donne à lire à `sucheAlles`, sans jamais recopier la chaîne.

**AUCUNE AUTORITÉ DUPLIQUÉE N'A ÉTÉ CRÉÉE** : les trois surfaces de recherche
n'ont **pas** reçu de règle de chaîne à elles ; elles **interrogent** le nœud.
C'est vérifié mécaniquement par le banc ⑫ (les trois fichiers doivent citer
`scanTreffer`) et par le garde ⑪ du `n°299` (aucun `padStart(3` près d'un
`matArtikelCode` ailleurs que dans l'autorité).
| part de chaque porteur d'une position (article × Baustelle) | `material/logic.js#traegerAnteile` — **autorité unique**, rejeu chronologique des mouvements (`n°295`) | `bewegungBuchen` (ausgabe/rueckgabe/storno/transfer) | recalcul à chaque lecture (`useMemo` sur `mat.bewegungen`) | `#positionsTraeger` → **(1)** `MaterialVerfolgung ▸ RÜCKGABEN OFFEN` · **(2)** `MaterialVorschlaege` carte `rueckgabe_faellig` · **(3)** `#stornoReichweite` (portée du Storno) · **(4)** l'historique personnel (`n°296`) | **non** — un seul calcul, quatre lecteurs ; c'est la raison d'être de `positionsTraeger` (en-tête l.1440 : « quatre lecteurs, une seule vérité ») | **20.08, l.148 — les DEUX surfaces d'affichage mesurées le MÊME jour sur la MÊME position** : `RÜCKGABEN OFFEN` dit « 3 draußen · 👤 noch bei Azem Alija · 1 · 👤 noch bei Alain Pierre Nguemnang · 2 », la carte du radar dit « 👤 Noch bei: Azem Alija · 1 · 👤 Noch bei: Alain Pierre Nguemnang · 2 » — **mêmes noms, mêmes parts, même ordre** (le plus récemment servi d'abord). `1 + 2 = 3` = la quantité de la position | **SOURCE UNIQUE PROUVÉE** |
| fin d'Einsatz d'une Baustelle (`ende` / drapeau `ueberfaellig`) | `material/logic.js#baustelleEnde` — **dernier jour planifié** de la Baustelle, tous `weeks` confondus, porté à **23:59:59** (et non au début du jour : sinon le matériel passe « überfällig » le matin du dernier jour, pendant que l'équipe travaille) | l'Einsatzplan lui-même (import Excel / Wochenplan) — **aucun écrivain propre à Material** | recalcul à la lecture | `#offeneRueckgaben` (`ueberfaellig`) → `#verfolgungKennzahlen` (KPI `ÜBERFÄLLIG`) · `#materialVorschlaege` (branche `rueckgabe_faellig`) · `legacy/App.jsx` l.6255 (`RÜCKGABE-RADAR`) | **oui, et c'est le sujet de `Q5`** : le `sub` du `RÜCKGABE-RADAR` décrit un **second** critère (« älter als 7 Tage ») qui n'est **implémenté nulle part** — un texte sans calcul, pas un second calcul | **20.08, l.148** : `Material ▸ KW 33` dit `T6-BAU-AUSFALL — Baustellen-Tage: Mo 10.08.26` ; la carte du radar dit `Einsatz laut Plan beendet (2026-08-10)`. **Même date, deux modules, deux écrans.** Et le même jour la divergence `Q5` est devenue **observable** : le radar liste une position « seit 20.08.26 » sous une section qui promet « älter als 7 Tage » | **AUTORITÉ PROUVÉE · texte d'écran divergent → `Q5` `OUVERT`** |

| **niveau ADMINISTRATOR d'un profil Dispo** (« a-t-il les pouvoirs du Master ? ») | `lib/roles.js#istAdmin(drole)` — **autorité unique depuis le `n°304`** ; SOLL lisible dans `DROLE_DESC.chefin` (« voller Zugriff (wie Master) »), qui est la promesse faite à l'écran de choix de profil | aucune écriture : c'est une décision, pas un état stocké | à chaque rendu des 7 sites que le Wortlaut 161 nomme (8 avant le train r363.3 : merges `22050c0f1` et `252909b8c`) | `App.jsx` ×7 (dont les 2 montages de `MaterialVerfolgung` → prop `admin` → 5 pouvoirs) | **OUI, et c'était le défaut** : la question avait **HUIT** calculs indépendants, dont **deux** répondaient autrement. Fusionnés en une autorité ; le banc `n304` ⑧ interdit qu'un neuvième littéral réapparaisse | écran `chefin` avant/après (0 → 1/6/1/28/86/Audit 98) + banc 21/21 | **RÉSOLU — autorité unique** |
| **accès à un ÉCRAN d'un profil Dispo** (« peut-il l'ouvrir ? ») | `lib/roles.js#DISPO_ALLOW` — matrice, distincte de la précédente | — | au montage du menu | menu latéral, routage des vues | **NON — et il ne faut PAS les confondre** : `teamleiter`/`einsatzleiter`/`material` ouvrent `matverfolgung` SANS les outils ; `chefin` n'ouvre pas `diagnose` du tout. Deux faits voisins, deux autorités, prouvé au banc ⑬ et à l'écran | `System-Health` 0 sous `chefin` / 1 sous `master` | **DISTINCT, DOCUMENTÉ** |
| **nom porté par un acte administratif matériel** | `lib/roles.js#dispoName(email, dispoProfiles)` — l'annuaire des accès Dispo | `MaterialVerfolgung` le passe en `wer` à chaque appel du magasin | au clic | `audit`, `Verlauf`, `logEreignis#akteur` | non — une seule source, déjà établie | Audit : 6 lignes `wilfried_r@yahoo.fr`, jamais un libellé de rôle | **PROUVÉ** |
| **« überfällig » d'une position de matériel** | `material/logic.js#offeneRueckgaben` — **UNE** autorité depuis le `n°305` (Wortlaut 160) : `ueberfaellig = einsatzVorbei \|\| zuLangeDraussen`, avec le motif `grund` | `bewegungBuchen` (quantité + `ts`) et le plan (`weeks` → `baustelleEnde`) | recalcul au montage (`useMemo`), aucun événement : c'est le **temps** ou le **plan** qui fait basculer | radar `Bestand & Radar` · KPI `ÜBERFÄLLIG` · puce `⏰` (Material-QR **et** Baustellen-Postfach) · puce Wochenplan · digest `GfCockpit` | **OUI, et il est nommé** : le `Zahlen-Cockpit` affiche une métrique du même nom calculée par `#rueckgabeRadar` (population du PLAN, âge de la **semaine**). Les deux rendent `0` le 21.08 — mesuré — mais ne peuvent pas rester d'accord | écran 21.08, `index-BysazaKA.js` : radar **(1)** avec motif, KPI **1**, aligné | **UNE AUTORITÉ POUR LES 6 ÉCRANS QR ; DETTE NOMMÉE ET ENFILÉE `P2` pour la Kachel GF** |
| **« depuis quand une position est dehors » (`seit`)** | `material/logic.js#seitFuerMenge` — la sortie la plus ANCIENNE qui couvre encore la quantité dehors | `bewegungen` (`typ !== "rueckgabe"`, ni `storniert` ni `fehlgeschlagen`) | — | la ligne du radar et de `RÜCKGABEN OFFEN` (« seit … ») **et**, depuis le `n°305`, la condition ① elle-même | non — un seul calcul | `T12-C` : 11 sorties le 20.08 couvrent les 4 pièces dehors → `seit = 2026-08-20T10:44:37Z`, affiché « seit 20.08.2026 » | **COVERED — et c'est volontaire que la règle et la ligne lisent la MÊME valeur** |
| **relance « bitte zurückbringen » / Vorschlag `rueckgabe_faellig`** | `offeneRueckgaben.einsatzVorbei` — **pas** l'union | `materialVorschlaege` · `rueckgabeFaelligNotifikationen` (via `MaterialWaechter`) | sentinelle au montage | `🤖 Vorschläge` · cloche `ma:<id>` | non | banc `n305` ⑬⑯⑰ | **RESERVE — `Q8` : étendre la relance à ① est une règle de métier, donc à le propriétaire. Sujet gelé** |
| **« qui détient encore une position » (article × Baustelle)** | `material/logic.js#traegerAnteile` — **UNE** autorité (n°265) : rejeu chronologique de la position, seuls les soldes > 0 subsistent | `material/repository.js#bewegungBuchen` (`empfaenger`, `empfaengerId`, `einheitNr`) et les mouvements compensatoires `#ausgabeStornieren` / `#ausgabeFehlgeschlagen` / `#uebergabeBestaetigen`, qui **déchargent** | recalcul au montage (`useMemo`) ; aucun événement — c'est le mouvement qui fait basculer | `#echtzeitUebersicht` (lignes de porteur) · `#positionsTraeger` → `RÜCKGABEN OFFEN` + contact `wa.me` · `#materialVorschlaege` (`empfaenger` du Vorschlag) · `MaterialWaechter` → `rueckgabeFaelligNotifikationen` (cloche `ma:<id>`) · `#meinMaterial` (« Noch bei mir ») · **et, depuis le `n°306`, `#materialPlanStatus`** → ligne « Plan (Mosaik) », Einsatztabelle, mosaïque du Wochenplan, volet Material du Baustellen-Postfach | **NON — plus depuis le `n°306`.** Il y avait un second calcul : le repli de `#materialPlanStatus` prenait la **dernière `ausgabe`** et son `empfaenger`, sans vérifier qu'il détenait encore. Une seule occurrence dans le dépôt, corrigée ; le banc SOURCE ⑩ interdit sa renaissance | écran 21.08, `index-BnxFKHir.js` : **trois** surfaces disent `Alex Nguefack` là où elles disaient `T14-MA-B` ; `ZUGEWIESEN 4 · Alex Nguefack` et `RÜCKGABEN OFFEN` « noch bei Alex Nguefack · 4 » inchangées ; le lien 💬 résout vers **son** numéro | **UNE AUTORITÉ, SIX LECTEURS — `SINGLE_SOURCE` PROUVÉ** |
| **nom affiché quand PLUSIEURS porteurs détiennent une même position** | convention du module, écrite une fois (`#materialVorschlaege` l. 1526-1529, n°294) : le **porteur de tête**, le plus récemment servi parmi ceux qui détiennent encore | `#traegerAnteile` rend la liste déjà triée (`letzteJe` décroissant) | — | tout champ qui ne porte qu'**un** nom : `empfaenger` du Vorschlag, `standort` de `#materialPlanStatus` | non — les écrans qui peuvent en montrer PLUSIEURS le font (`#echtzeitUebersicht` dédouble par porteur, n°264 ; `RÜCKGABEN OFFEN` liste les porteurs, n°294). Deux formes du même fait, **documentées** | banc `n306` ⑤ : deux porteurs → `standort` = `traeger[0].name` | **DISTINCT, DOCUMENTÉ — convention, pas règle de métier** |

| ⚠ **« combien de matériel est en retard de retour » — DEUX AUTORITÉS, UN SEUL NOM (dette OUVERTE, gelée par `Q9`)** | **AUCUNE autorité unique.** Deux calculs indépendants portent à l'écran le nom « **Rückgabe-Radar** » : ① `material/logic.js#offeneRueckgaben(...).filter(ueberfaellig)` — population **QR** (inventaire du Lager × mouvements), c'est l'autorité que le Wortlaut 160 décrit ; ② `material/logic.js#rueckgabeRadar(materialBestand(materialVerlauf(weeks)), now)` (l.306) — population du **PLAN**, filtrée `DRAUSSEN_STATUS` **et** `v.monday < now − RADAR_TAGE`, c'est-à-dire l'âge de la **semaine planifiée**, ni le mouvement de ① ni la fin d'Einsatz de ② au sens de 160 | ① `bewegungBuchen` (`ts`, quantité) + le plan (`baustelleEnde`) · ② la saisie du plan seule (`weeks[].blocks[].mat[]`, champ `status`) — `materialKachel` appelle `materialVerlauf(weeks)` **sans** `inventar`/`bewegungen`, donc ② ne connaît **aucun** mouvement QR | recalcul à chaque lecture (`useMemo`) des deux côtés | ① `legacy/App.jsx` l.6264 → `Material ▸ Bestand & Radar`, `MaterialVerfolgung` (KPI `ÜBERFÄLLIG` + puce `⏰`), `MaterialWaechter`, `BaustellenPostfach`, `GfCockpit` **digest** l.99 · ② `materialKachel` l.1949 → `GfCockpit` l.97 → tuile **`📦 Materialwirtschaft`**, métrique nommée « Rückgabe-Radar » (seul consommateur en production) | **OUI — DETTE `SINGLE_SOURCE` OUVERTE, MESURÉE, NON RÉSOLUE.** Ce ne sont **pas** deux concepts documentés comme distincts : ils portent le **même nom** sur des écrans que le même utilisateur enchaîne. **PROUVÉ À L'ÉCRAN LE 21.08** (semis `P-N307-PLANRADAR`, chunk `index-BnxFKHir.js`) : ② passe à **`⚠ Rückgabe-Radar: 1`** pendant que ① reste à **`RÜCKGABE-RADAR (0)` · « alles zurück »** et que le digest de ①, **dans le même composant**, reste muet. Sens inverse déduit du code : `materialBestand` ne gardant qu'**une** ligne par NOM (`P-TEST40-Kegel` → `T12-C`, `monday = 2027-02-15`), ② restera à `0` jusqu'au **22.02.2027** quand ① alarmera dès le **27.08.2026**. **Trancher exige une règle de métier** (qui est relancé, pour quel matériel) → `Q9` OUVERTE, sujet **gelé**, aucun `n<NNN>` nommé. Détail : `SZENARIEN.md` § RETEST `P2` l.165 |
| **valeur en euros du « Rückgabe-Radar » (`radarWert`)** | `material/logic.js#radarWert(radar, matpreise)` (l.312) | — | — | **AUCUN** — mesuré au dépôt le 21.08 : exporté par `material/index.js`, appelé **nulle part** hors `__tests__/logic.test.js` | **sans objet aujourd'hui** : une autorité sans consommateur ne peut pas diverger. Notée pour que la question « laquelle des deux populations valorise-t-on » ne se pose pas en silence le jour où un écran l'affichera — elle valorise ② (la population du PLAN) |

---

## `drole` d'un accès Disposition — 21.08.2026 (`n°307`)

**FAIT** : « quelle FONCTION cette personne occupe, pour le routage des messages du Showroom ».

| | |
|---|---|
| **autorité** | le compte lui-même : `konten.droles` (liste des profils autorisés, lue par `AuthGate.jsx` l.150) — c'est le propriétaire qui l'accorde |
| **fait de session** | `session.drole` — *le profil que CE navigateur affiche en ce moment* (choisi dans `ProfilWahl`, persisté en `sessionStorage`) |
| **copie partagée** | `state:dispoprofiles[email].drole` — écrite par l'auto-inscription de l'écran Disposition |
| **écrivains** | `App.jsx#Dispo` (auto-inscription, via `roles.js#dispoEintragFaellig`) · `App.jsx#KontoView` (l.7872, quand la personne enregistre son nom/tél/anniversaire) |
| **déclencheur** | montage de l'écran Disposition, et chaque nouvelle identité d'objet rendue par le balayage des 15 s |
| **consommateurs** | `App.jsx#ShowroomView` l.8078-8080 (**seul lecteur de `drole`** : liste des fonctions présentes + adressage par fonction) · `lib/backup.js` (le Werksreset **garde** la clé) |

**⚠ TROIS NIVEAUX POUR UN SEUL NOM, ET C'EST LA CAUSE DU `n°307`.** La copie partagée n'a qu'**une
case par e-mail** alors qu'elle reçoit un fait de **session** : deux navigateurs du même accès sous
deux profils s'y écrasaient l'un l'autre **sans fin**. Le correctif ne fusionne pas les trois
niveaux — il empêche seulement une session de corriger le fait d'une autre. **Ce qui reste ouvert et
n'appartient PAS au worker** : une personne qui détient plusieurs profils n'occupe, pour le Showroom,
qu'**une** fonction à la fois — la dernière établie. Le rendre pluriel changerait **qui reçoit un
message adressé à une fonction** : c'est une règle de métier, elle appartient à le propriétaire. **Aucune
question n'est ouverte à ce titre** : rien ne bloque, la sémantique d'aujourd'hui est conservée telle
quelle.

**`SINGLE_SOURCE`** : tenu pour le routage (une seule copie lue, un seul lecteur), **avec la dette
écrite ci-dessus** — la copie partagée reste une projection d'un fait de session, non l'autorité.

**✅ VÉRIFIÉ À L'ÉCRAN LE 21.08** (`index-BWey5M1p.js`, `RETEST-QUEUE` l.10 `CLOSED`) : la projection
**ne se ré-écrit plus** quand deux sessions du même accès divergent — **11 balayages `GET`, ZÉRO
`PATCH`** du côté qui voit un rôle qui n'est pas le sien — et **l'unique lecteur** rend une valeur
stable : `Showroom` **6 personnes / 5 fonctions**, identique sous `chefin` et sous `master`. Le fait
« qui occupe quelle fonction » a donc **une** valeur lisible à un instant donné — *la dernière
établie* — au lieu d'osciller une fois par cycle. **La dette, elle, n'a pas bougé d'un pouce** : les
trois niveaux existent toujours, rien n'a été fusionné, et la question plurielle reste celle de
le propriétaire. Aucune autorité dupliquée n'a été créée ni bénie ce tick.

- **FAIT : « pourquoi cette position est-elle en retard » (`grund`).** Autorité **unique** : `material/logic.js#offeneRueckgaben` (depuis le `n°305`). Écrivains : aucun (fait dérivé). Déclencheur : le temps + le plan + les mouvements. Consommateurs, depuis le `n°308` : `ueberfaelligGrundLabel` (radar, `MaterialVerfolgung`/`BaustellenPostfach`) **et** `vorschlagGrundText` (relance Disposition, `MaterialVorschlaege`). **SINGLE_SOURCE tenu** : deux formulations, un seul calcul — les deux fonctions d'étiquette vivent côte à côte dans `logic.js`, à dix lignes l'une de l'autre, précisément pour qu'on ne puisse pas en corriger une sans voir l'autre.
- **FAIT : « depuis quand » (`seit`).** Autorité unique `#seitFuerMenge` (n°294) : la plus ancienne sortie **encore couverte** par ce qui est dehors. **Conséquence mesurée le 21.08, à écrire parce qu'elle borne les preuves d'écran** : une Ausgabe semée aujourd'hui est toujours la plus RÉCENTE et se couvre elle-même — elle ramène `seit` à aujourd'hui. La campagne **ne peut donc pas fabriquer** une position « > 7 jours » : il faut la semer et attendre. (`bewegungBuchen` écrit `ts: new Date().toISOString()`, sans champ date.)

## n°309 (21.08) — « MATÉRIEL ENCORE DEHORS » : DEUX FAITS, ET MAINTENANT DEUX NOMS

La ligne l.167 posait la bonne question : **est-ce le même fait métier calculé deux fois, ou
deux faits différents ?** Le Wortlaut 164 tranche : **deux faits différents**, et la faute
était de les afficher sous un nom unique.

| | fait A — « retour en retard » | fait B — « planifié dehors depuis une semaine passée » |
|---|---|---|
| autorité | **`material/logic.js#offeneRueckgaben`** | **`material/logic.js#planDraussenVorwochen`** |
| source | `state:material` : inventaire du Lager × mouvements QR | `plan:week:*` : les lignes de matériel de la mosaïque |
| écrivains | `bewegungBuchen`, `transferBuchen`, `rueckgabe*` (repository QR) | l'Einsatzleiter, dans `Material ▸ Woche (bearbeiten)` |
| déclencheur | un scan / un geste de magasin | l'enregistrement d'une ligne de plan |
| consommateurs | Sec `RÜCKGABE-RADAR`, `verfolgungKennzahlen`, `MaterialWaechter`, `materialVorschlaege`, `BaustellenPostfach`, digest Leitung | `materialKachel.radar` → `GfCockpit` → tuile « Plan: draußen aus Vorwochen » |
| nom à l'écran | **« Rückgabe-Radar » — exclusif** | « Plan: draußen aus Vorwochen » |

**PREUVE QUE CE SONT BIEN DEUX FAITS, pas deux calculs du même** — mesurée, pas déduite :
le semis `P-N309-PLANRADAR` est entré dans B (`0 → 1`) **sans toucher un seul compteur de A**
(`RÜCKGABE-RADAR (0)`, `ÜBERFÄLLIG 0`, `RÜCKGABEN OFFEN (2)`, cloche `84`). Et réciproquement,
les 4 pièces `P-TEST40-Kegel` que A suit (`T12-C`, `T12-A`) n'apparaissent **jamais** dans B.
Aucune valeur ne se recouvre : il n'y a **pas** d'autorité en double à arbitrer.

**AUTORITÉ RETIRÉE** : `radarWert` prétendait valoriser B en euros à partir de `fin.matpreise` —
table qu'aucun écran ne remplit plus, et fonction qu'aucun écran ne lisait. La seule valeur €
d'un radar affichée en production est `App.jsx` `radarW`, dérivée du **prix de l'article de
l'inventaire** (source unique du stock, Wortlaut 18.07) et rattachée à **A**. Une autorité
candidate de moins, sur un fait d'argent : c'est le sens de SINGLE_SOURCE.


## 21.08.2026 — TEST 63 : les deux quantités d'une réception partielle

**FAIT CRITIQUE** : « combien ont été acceptées » et « combien sont revenues »
sur une remise `depot`.

**AUTORITÉ UNIQUE** : `material/repository.js#uebergabeBestaetigen`. Elle et
elle seule calcule le couple, en trois lignes que rien d'autre ne recalcule :

```
erhalten = voll ? gesamt : abgelehnt ? 0 : min(gesamt, mengeErhalten)   (l.331-333)
zurueck  = gesamt - erhalten                                            (l.345)
```

**ÉCRIVAINS** : un seul — cette fonction, appelée par les **trois** issues du
bloc Übergabe de `MaterialMaBereich.jsx` (`voll` l.198, `teilweise` l.206,
`abgelehnt` l.226). Aucun autre point d'entrée dans `src/`.

**DÉCLENCHEUR** : le geste du salarié sur sa propre carte. Un seul, et il est
**verrouillé** dans la vue empruntée (`n°303`) — d'où la `RESERVE ③`.

**CONSOMMATEURS, et ce que chacun lit** :

| consommateur | lit | rendu mesuré (`P-TEST45-partiell`) |
|---|---|---|
| `MaterialVerfolgung.jsx` l.866 | `annahme` + `mengeErhalten` | chip `wchip amber` **`teilweise erhalten (6)`** |
| le mouvement compensatoire | `zurueck` | ligne journal `↩ Rückgabe · **4** · → Lager` |
| `ereignisse.js#materialUebergabeAnnahmeNotif` | `menge` **et** `mengeAbgelehnt` | « **6 angenommen, 4 zurück ins Lager** » |
| `audit` / `logEreignis` | `mengeErhalten`, `mengeAbgelehnt` | `nachher: { mengeErhalten: 6, mengeAbgelehnt: 4 }` |
| `MaterialMaBereich` (MEIN VERLAUF / NOCH BEI MIR) | les mouvements | `➡ 10` puis `↩ 4`, résidu **6** détenu |

**PAS DE DOUBLE AUTORITÉ** : aucun écran ne recalcule « 6 » de son côté — tous
descendent de `mengeErhalten` posé une fois. `SINGLE_SOURCE` non enfreint,
rien à trancher ici.



---

## `n°311` — LIGNAGE DU FAIT « QUANTITÉ EN ROUTE »

**AVANT — deux faits confondus sous une seule expression.** Les quatre conditions
`!empfangBestaetigt && !annahme && !storniert && !fehlgeschlagen` étaient recopiées dans
**cinq** lecteurs et servaient à répondre à **deux questions différentes** :

| question | ce qu'elle interroge | qui doit y répondre |
|---|---|---|
| « quelqu'un a-t-il **répondu** à cette remise ? » | le **registre** de l'événement | `uebergabeUnbeantwortet` (neuve) |
| « reste-t-il de la **marchandise dehors** ? » | le **stock** | `unterwegsAnteile` (neuve) |

**APRÈS — fait → autorité → écrivains → déclencheur → consommateurs**

* **fait** : *quantité d'un article encore EN ROUTE vers une Baustelle*.
* **autorité** : `material/logic.js#unterwegsAnteile`, plafonnée par
  `#artikelStand().jeBaustelle` (l'autorité du « combien est dehors », déjà lue par tout
  le module), répartie **du plus récemment servi au plus ancien** — la convention déjà
  écrite dans `#stornoReichweite`, `#traegerAnteile` (`n°265`) et le `n°264`.
* **écrivains du fait source** : `repository.js#bewegungBuchen` (Ausgabe `depot`),
  `#transferBuchen` (qui écrit `uebergabeArt: "depot"` **par défaut**, `n°142`),
  `#uebergabeBestaetigen` / `#fehlschlagVerbuchen` / `#ausgabeStornieren` (les réponses),
  et **toute Rückgabe** — c'est elle que personne ne lisait.
* **consommateurs** : `#echtzeitUebersicht` (lignes `UNTERWEGS` + soustraction du
  `angekommen`), `#fehlgeschlageneKandidaten` (veille 14 jours),
  `#materialPlanStatus` (court-circuit `Ausgabe in Prüfung`),
  `MaterialVerfolgung.jsx` (bouton `⚠ Nicht angekommen`),
  `MaterialMaBereich.jsx` (bloc Übergabe du salarié),
  `repository.js#fehlschlagVerbuchen` (la porte).
* **CONSOMMATEUR VOLONTAIREMENT NON RATTACHÉ** : `logic.js` l.210 — le statut de la
  **ligne de journal** (« Ausgabe in Prüfung ») répond à la question du **registre** et
  garde donc `uebergabeUnbeantwortet`. Motif écrit au corps du verdict : renommer une
  issue de registre est une décision de vocabulaire, donc de le propriétaire.

**PAS DE DOUBLE AUTORITÉ** : `unterwegsAnteile` ne recalcule pas « combien est dehors »
— elle **lit** `artikelStand`. Le paramètre optionnel `draussen` est un raccourci de
calcul pour l'appelant qui tient déjà `artikelStand` (`echtzeitUebersicht`), pas une
seconde vérité ; son absence fait lire l'autorité sur place.

---

## FAIT — « **combien cette remise-ci a-t-elle ENCORE dehors** » — ✅ AUTORITÉ UNIQUE **VÉRIFIÉE À L'ÉCRAN** (21.08.2026, `n°312`, file l.170)

| | |
|---|---|
| **fait** | la part d'une Übergabe qui n'est **pas** encore rentrée au Lager |
| **source autoritaire** | `material/logic.js#uebergabeUnterwegsMenge(bewegung, bewegungen)` — qui **lit** `#unterwegsAnteile`, qui **lit** `#artikelStand().jeBaustelle` |
| **écrivains** | `repository.js` : `ausgabeBuchen`, `transferieren`, `rueckgabeBuchen`, `fehlschlagVerbuchen`, `uebergabeBestaetigen` — tous via `state:material` |
| **déclencheur** | tout mouvement sur l'article/Baustelle (le fait est **dérivé**, jamais stocké) |
| **consommateurs** | ① `MaterialMaBereich.jsx` l.175 (`.ma-mat-qty`, la carte du salarié) · ② `logic.js#echtzeitUebersicht` (colonne `MENGE` de la ligne `UNTERWEGS`) · ③ `repository.js#fehlschlagVerbuchen` (plafond du remboursement) · ④ `repository.js#uebergabeBestaetigen` (même plafond) · ⑤ `logic.js#uebergabeNochUnterwegs` → `#fehlgeschlageneKandidaten` (la veille des 14 jours) et le bouton `⚠ Nicht angekommen` |

**LA PREUVE QUE C'EST BIEN UNE SEULE AUTORITÉ, ET PAS CINQ CALCULS QUI TOMBENT JUSTE
AUJOURD'HUI** : sur un décor où la remise vaut **4** et la part dehors **2**, les
consommateurs ont été lus **dans le même état** et affichent tous **`2`** —
carte salarié `2`, ligne `ECHTZEIT` `2`, Rückgabe bookée `2`. Le seul endroit où **`4`**
apparaît encore est **l'identité de l'écriture d'origine** (la ligne d'Ausgabe au
journal, et l'en-tête de la boîte de confirmation — cf. `P3` neuve à la file), ce qui est
exact : `alt.menge` **n'est pas** ce fait-ci, c'est un autre fait.

**LE PIÈGE ÉVITÉ, ET IL AVAIT DÉJÀ MORDU** : avant le `n°312`, trois consommateurs
lisaient `alt.menge` **comme si** c'était la part dehors. Deux vérités pour un seul fait
métier — et celle qui touchait le stock était la fausse. `uebergabeNochUnterwegs` n'est
plus qu'une **lecture booléenne** de l'autorité (`… > 0`) : il ne reste **aucun** second
calcul capable de diverger.

---

## FAIT — « **à quel point cette notification est-elle urgente** » — ⚠ **DEUX AUTORITÉS, MESURÉES DIVERGENTES À L'ÉCRAN** (21.08.2026, file l.171, `FRAGEN-LE PROPRIÉTAIRE` Q12)

| | |
|---|---|
| **fait métier** | l'urgence d'une notification — ce que l'œil doit voir en premier dans la cloche |
| **autorité ① — DÉCLARÉE** | le champ `prioritaet` écrit par le **producteur de l'événement** au moment du fait (`notifications/ereignisse.js` l.694 `abgelehnt \|\| teilweise ? "wichtig" : "info"`, et **16 autres sites** sur 5 modules qui écrivent `"hoch"`/`"normal"`) |
| **autorité ② — CALCULÉE** | `lib/aktionen.js#meldungPrioritaet` — un **score** sur six critères (montant, échéance, Schicht proche, blocage, ancienneté), seuils `hochAb 40` / `kritischAb 70`, agrégé par `meldungenGruppieren` en `spitze.stufe` (l.62-63, l.78) |
| **déclencheur** | ① l'écriture de l'événement · ② chaque rendu du panneau de la cloche (recalculé à la volée, jamais stocké) |
| **consommateurs de ①** | `NotificationCenter.jsx` l.47 — la classe de **l'item** : `"nc-item p-" + n.prioritaet` |
| **consommateurs de ②** | `NotificationCenter.jsx` l.87-88 — la classe de **l'en-tête de groupe** : `p-kritisch` / `p-wichtig` / `p-info` selon `g.stufe` ; l'en-tête affiche aussi les `gruende` du score en clair |
| **pont entre les deux** | **un seul, et étroit** : `alsMeldung` l.31 `blockiert: n.prioritaet === "kritisch"` → **+25 points**. Un `wichtig` déclaré transmet **0 point**. |

**CE QUE LA DIVERGENCE COÛTE, MESURÉ ET NON DÉDUIT** (21.08, `index-DXwvFUKv.js`,
cloche 84) : **12 en-têtes sur 12** en `p-info` pour **40 items** qui sont **1
`p-kritisch` + 39 `p-wichtig`** — concordance **0/12**. Le groupe `LN 2× abgelehnt —
Eskalation` porte un item `kritisch` (25 pts, **sous** le seuil de 40) sous un en-tête
`p-info` : pastille **grise** repliée, **rouge** dépliée. **Le même fait, deux couleurs.**

**CE QUI N'EST PAS TRANCHÉ, ET NE LE SERA PAS PAR UN WORKER** : il n'est **pas** établi
que ces deux autorités doivent fusionner. Elles peuvent être **deux faits distincts** —
« ce que le producteur a déclaré » et « ce que le contexte rend urgent aujourd'hui » — ou
**un seul** dont l'une doit alimenter l'autre. Trancher, c'est choisir la teinte d'une
alerte : **`FRAGEN-LE PROPRIÉTAIRE` Q12**, sujet **gelé**. Cette entrée enregistre le lignage
**tel qu'il est mesuré**, pas la règle qu'il devrait suivre.

**INVARIANT `SINGLE_SOURCE` — ÉTAT : `OUVERT`, NON RÉSOLU.** C'est le seul lignage
critique du registre qui porte aujourd'hui **deux autorités** sans verdict. Il ne se
ferme que par la réponse à Q12.

---

## `n°313` — FAIT : « LA PRIORITÉ D'UNE NOTIFICATION » (21.08.2026)

Ce fait a **deux consommateurs indépendants**, et c'est la mesure de ce tick.
Ils ne posent **pas** la même question, donc ce n'est **pas** une autorité
dupliquée — mais ils lisaient tous les deux **trop court**, et le `n°313` n'en
répare qu'un.

**FAIT** : `notification.prioritaet` — un mot, écrit une fois par le module
producteur, stocké tel quel dans `state:notifv2`.

**AUTORITÉ (écriture)** : le module producteur, au moment de l'événement.
~20 sites recensés (voir `IMPACT-GRAPH` § n°313). Vocabulaire **mesuré au
dépôt** le 21.08, hors bancs : `wichtig` ×74 · `info` ×33 · `kritisch` ×14 ·
`normal` ×12 · `warnung` ×4 · `hoch` ×4 · `mittel` ×1 (ce dernier hors cloche).
**Sept mots, deux vocabulaires mêlés** — celui des producteurs
(`info`/`wichtig`/`kritisch`, = `TODO_PRIO`) et celui de `PRIO_STUFEN`
(`niedrig`/`normal`/`hoch`/`kritisch`) — plus `warnung`, qui n'appartient à
aucun des deux.

**DÉCLENCHEUR** : `notificationsRepository.sende` / `sendeAlle` / `melde`.

**CONSOMMATEUR ① — L'HABIT** (réparé ce tick) :
`prioKlasse` (**autorité unique d'affichage, neuve**) → `NotificationCenter`
l.47 → `styles.js` l.1937-1939 → bord gauche + pastille.
Question posée : *« quelle couleur porte cette ligne ? »*
Avant : les quatre mots hors des trois classes rendaient `rgba(0,0,0,0)`.
Après : tout mot rend l'une des trois classes ; un mot hors table retombe sur
`info` — **le défaut, pas un rang**.

**CONSOMMATEUR ② — LE DEVOIR** (NON touché, porté à la file `P2`) :
`notifications/logic.js#istOffen` l.121-126 → `#gruppiere` → `zuErledigen` /
`infos`, classe `erledigt` (`opacity:.6`) et **compteur de la cloche**.
Question posée : *« cette ligne oblige-t-elle quelqu'un à agir ? »*
`kritisch` → exige `bestaetigt_am` ; `wichtig` → exige `gelesen_am` ;
**tout le reste → `false`.** Mesuré à l'écran le 21.08 avant le correctif :
les 4 `p-hoch` et les 4 `p-normal` portaient **tous** `erledigt`, opacité 0.6.

**POURQUOI LES DEUX NE SE FUSIONNENT PAS AUJOURD'HUI, ET C'EST ÉCRIT** :
`PRIO_WORT` déclare `hoch ≡ wichtig`, ce qui **suffit** pour l'habit (une
couleur ne crée aucune obligation) et **ne suffit pas** pour le devoir
(faire entendre `hoch` à `istOffen` ferait basculer 8 notifications de
production vers « Zu erledigen » et ferait monter le badge — un changement de
règle, pas de rendu). Le worker répare ce qui relève de la table déjà écrite
et **dépose** l'autre. Ligne `P2` à la `RETEST-QUEUE`.

**CE QUI N'EST PAS UNE AUTORITÉ CONCURRENTE** : `lib/aktionen.js#meldungPrioritaet`
calcule un **score dynamique** (`stufe` : niedrig/normal/hoch/kritisch) à partir
de six critères ; il ne lit `prioritaet` **que** via `blockiert:
prioritaet==="kritisch"` (`NotificationCenter` l.31). C'est le sujet de **Q12**,
**gelé**, et ce tick n'y a pas touché.

## `n°314` · LIGNÉE DU FAIT — 21.08.2026

**FAIT A — « ce que CETTE remise a encore dehors »**
`unterwegsAnteile` (règle, `n°311`) → `uebergabeUnterwegsMenge` (**autorité**, `n°312`) →
**trois** consommateurs : `repository#fehlschlagVerbuchen` (plafond) ·
`repository#uebergabeBestaetigen` (plafond) · `MaterialMaBereich.jsx` l.175 (carte du
salarié) — **et depuis ce tick** la boîte `⚠ Nicht angekommen`. Écrit par : le comptoir
(`bewegungBuchen` type `rueckgabe`), la réponse du salarié, le transfert.

**FAIT B — « ce que la POSITION a encore dehors »**
`artikelStand(artikel, bewegungen).jeBaustelle[bs]` → `repository#ausgabeStornieren`
(plafond, l.580-583) · la carte `📦 Artikel` (`n im Lager · m draußen`) · la ligne
`📊 Übersicht` — **et depuis ce tick** la boîte `↩ Storno` de ligne.

⚠ **A ET B NE SONT PAS LE MÊME FAIT, ET NE DOIVENT PAS ÊTRE FUSIONNÉS.** Preuve chiffrée
(banc ⑤) : sortie `direkt` de 4 dont 3 rentrées → **A = 0** (ce n'est pas une remise en
attente de réponse) et **B = 1** (une pièce est bien encore dehors). Le Storno rendra 1.
Les deux autorités sont **documentées comme distinctes** — pas comme un doublon toléré.

---

---

## FAIT — « CE LOGEMENT DÉBORDE-T-IL ? » · établi par la RETEST `P3` l.176 / `n°315` · 21.08.2026

| | |
|---|---|
| **fait** | le débordement d'une Unterkunft à une date : `ueberplant` (le **plan** dépasse les places) et `ueberbelegt` (les **occupants** dépassent les places) |
| **source d'autorité** | `unterkunft/logic.js#kapazitaetsBilanz(u, zuordnungen, datum)` — **une seule**, et elle est déjà l'autorité consolidée du `n°99` (« une règle pour tous les écrans ») |
| **écrivains du fait brut** | `u.plaetze` (`_roh.anlegen` / `_roh.aendern`) · `z.geplant` / `z.tatsaechlich` / `z.beendet` (`_zuordnungen.anlegen` / `aendern` / `beenden`) · `u.belegungen` (`_roh.belegen`, seulement quand **aucune** Zuordnung n'est active) |
| **déclencheurs** | `pruefeKapazitaet` — appelé par `_zuordnungen.anlegen`, `_zuordnungen.aendern`, et **désormais** `_zuordnungen.beenden` · `zieheKapazitaetZurueck` — appelé par `_roh.loeschen` et `_roh.aendern` (**retrait seul**) |
| **consommateurs** | ① l'avis `uk-kap:<drole>:<unterkunftId>` (annonce **et** retrait) · ② la carte `Unterkünfte` (`0/1 BELEGT`, `1 Platz frei`, statut `AKTIV`/`VOLL`) · ③ le KPI `KAPAZITÄT GESAMT` (`1/14 · 13 frei · 7.14 % genutzt`) · ④ le bloc `ZUORDNUNGEN` (`3 GEPLANT · 0 UNTERGEBRACHT · 0/1 FREI · 3 RESERVIERT, UNGENUTZT`) · ⑤ `OPTIMIERUNG` (`UNTERBELEGT`, `KRITISCH LEER`) |
| **ce que ce tick change au lignage** | le fait avait **un** lecteur du côté cloche (l'annonce). Il en a **deux** : annonce **et** retrait — et ils lisent **la même expression, dans la même fonction**. Aucune seconde autorité n'a été créée : c'était le risque principal du correctif, et le banc ⑦ le ferme (deux Zuordnungen sous un toit d'une place ; un juge indépendant retirerait à tort) |
| **preuve d'écran** | les cinq consommateurs relus au sol et à la fin, **identiques** ; le consommateur ① mesuré aux sept paliers par le badge (`88 → 86 → 90 → 90 → 88 → 92 → 90`) |
| **pas d'autorité dupliquée** | `kapazitaetsBilanz` est la seule à décider ; `pruefeKapazitaet` et `zieheKapazitaetZurueck` ne recalculent rien — le second ne calcule même pas, il applique |

---

### 21.08 · `n°316` — DEUX FAITS CRITIQUES, LEUR AUTORITÉ ET LEURS CONSOMMATEURS (RETEST `P2` l.180)

#### FAIT ① — « CE LOYER EST-IL ENCORE DÛ ? »

| champ | valeur |
|---|---|
| **autorité** | `unterkunft/logic.js#zahlungStatus(z, datum)` — le champ saisi prime quand c'est une **décision** (`In Klärung`), sinon dérivé : `ist >= soll && soll > 0` → `Bezahlt` · `ist > 0` → `Teilbezahlt` · `faelligAm < heute` → `Überfällig` · `= heute` → `Fällig` · sinon `Geplant` |
| **écrivains du fait brut** | `_zahlungenNeu.planen` / `#planErzeugen` (pose `betragSoll`, `faelligAm`, `monat` ; id **déterministe** `uz:<vertragId>:<monat>`) · `#erfassen` (les paiements **s'ajoutent** : un acompte fait un `Teilbezahlt`, le solde un `Bezahlt`) · `#klaerung` |
| **déclencheurs** | le rendu de `UnterkunftUebersicht` : `faelligkeiten` = `zahlungen ⨯ zahlungStatus`, filtrée sur `Fällig`/`Überfällig`/`Teilbezahlt`/`In Klärung` ; l'**émission** ne retient que `Fällig`/`Überfällig` |
| **consommateurs** | ① l'avis `uk-zahlung:<drole>:<z.id>` (**annonce et, depuis ce tick, RETRAIT**) · ② la ligne `ÜBERFÄLLIG`/`FÄLLIG` du panneau `KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN` · ③ la table d'échéancier du contrat (`Monat · Soll · Ist · Differenz · Stand`) et la présence même du bouton `💶 erfassen` (`status !== "Bezahlt"`) |
| **ce que ce tick change** | le fait avait **un** lecteur du côté cloche. Il en a **deux**, qui lisent la **même variable dans la même boucle**. `zahlungsStand` (les `MIETE OFFEN` du panneau) est un **AUTRE fait** — le solde d'un MOIS pour une MAISON, calculé depuis le contrat — et il n'a **pas** été fusionné : deux concepts distincts, documentés comme tels |
| **preuve d'écran** | `2026-08 · Soll 1,00 € · Ist — · ÜBERFÄLLIG` → `💶 erfassen 1,00 €` → `Ist 1,00 € · Differenz — · BEZAHLT`, bouton disparu · consommateur ② : panneau `(12) → (11)` · consommateur ① : badge `96 → 90`, `ZU ERLEDIGEN 45 → 43` |

#### FAIT ② — « CETTE ÉCHÉANCE DE CONTRAT EST-ELLE ENCORE UNE ALARME ? »

| champ | valeur |
|---|---|
| **autorité** | `UnterkunftUebersicht#vertragsAlarm` (§11.4) : contrat `Beendet` → **jamais** · `ablauf` si `0 <= bis − heute <= vertragWarnTage` · `kuendigung` si `0 <= kuendigungsDeadline(v) − heute <= vertragWarnTage` · la deadline elle-même vient de la fonction **exportée** `unterkunft/logic.js#kuendigungsDeadline(v) = bis − kuendigungsfristTage` |
| **écrivains du fait brut** | `_vertraege.anlegen` / `#aendern` (`bis`, `kuendigungsfristTage`) · `#beenden` (`status: "Beendet"`, `bis: ende`) · `unterkunftRegelnRepository` (`vertragWarnTage`, mesuré **60**) · **le temps** (aucun écrivain) |
| **déclencheurs** | le rendu de `UnterkunftUebersicht` |
| **consommateurs** | ① les avis `uk-vertrag:<drole>:ablauf:<v.id>` et `…:kuendigung:<v.id>` (**annonce et, depuis ce tick, RETRAIT**) · ② les lignes `VERTRAG ENDET` / `KÜNDIGUNGSFRIST` du panneau · ③ la puce `✂ KÜNDBAR BIS <date>` de la carte du contrat (rendue **seulement si non beendet**) · ④ le KPI `VERTRÄGE: FRIST IM BLICK` — **via `fristenImBlick(impakt, vertragsAlarm)`**, qui additionne `impakt.auslaufend` (l'autre moitié du fait, côté **fiche**, `n°256`) |
| **⚠ DEUX SOURCES POUR UN TERME, ET C'EST VOULU** | depuis le `n°253`, le terme d'une maison a **deux** origines : le **Vertrag** quand il répond, la **fiche** sinon — et `verschwendung` n'écrit sa ligne « Vertrag endet » que pour la fiche, précisément pour ne pas doubler. Ce n'est **pas** une autorité dupliquée : ce sont deux moitiés complémentaires, et `fristenImBlick` est le seul endroit qui les additionne. Mesuré ce tick : `VERTRÄGE: FRIST IM BLICK` **1** au sol (la fiche `P-TEST51-FRIST-NAH`) → **3** avec le contrat de décor (fiche + `ablauf` + `kuendigung`) → **1** après `beenden` |
| **ce que ce tick change** | l'alarme peut cesser **sans aucun geste** (la deadline passe) ou **sans que l'objet existe encore** (maison supprimée). Un retrait au geste n'atteint ni l'un ni l'autre ; le retrait par **comparaison de liste** atteint les deux — **mesuré** : `Kündigungsfrist: 3 Tage (2026-08-16)` ×2 échue depuis 5 jours et 4 avis d'une maison supprimée le 13.08, tous **partis** |
| **preuve d'écran** | contrat `P-L180-VERMIETER` : `✂ KÜNDBAR BIS 2026-09-10` = `2026-10-10 − 30` · avis `Vertrag endet in 50 Tagen` et `Kündigungsfrist: 20 Tage (2026-09-10)` · `⏹ Vertrag beenden` → puce disparue, badge `90 → 92 → 88`, famille **0 item** |

## 21.08 · `n°320` — « CE NOM DÉSIGNE-T-IL LE MÊME HOMME ? »

**Fait critique** : l'identité d'un salarié à partir d'un nom écrit.
**Deux sources, jamais la même saisie** :

* **la CELLULE DU PLAN** — champ libre à datalist (`App.jsx` l.3618,
  `input list="k2-manames"`), normalisée par `weekEinsaetze` l.247
  (`clean(pd.abgerechnet) || clean(pd.gemeldet)`) ;
* **les STAMMDATEN** — `App.jsx` l.8382, `onChange={e=>upd(i,"name",e.target.value)}`,
  **écrit BRUT, sans `clean` ni `trim`** : la divergence est donc atteignable
  par le geste normal de l'application, et c'est ainsi qu'elle a été jouée ;
* **l'ANTRAG** — troisième saisie libre, clé de `buildAbsences`.

**Autorités mesurées — TROIS, et elles divergent** :

| autorité | règle | portée |
|---|---|---|
| `lib/format.js#gleicherName` | `clean(a) === clean(b)` — **sensible à la casse** | Unterkunft (3), Fahrgemeinschaft (1), et depuis le `n°320` : `woche.js`, `lohn.js#maByName`, `App.jsx`, `planNachricht.js`, `ln`, `chat`, `bestaetigung`, `MaSearch` |
| `modules/kraftstoff/hooks.js` l.195 | + `.toLowerCase()` | `useMeineSchichten` — quelles Schichten un salarié peut choisir pour sa demande de carburant |
| `modules/einsatzsteuerung/logic.js` l.46 | + `.toLowerCase()` | `maSuchen` / `idFuerName` — **qui occupe une cellule du plan** |

**Verdict** : sur le champ « nom de cellule de plan », `gleicherName` est
**la minorité**. Les trois répondent à la MÊME question sur le MÊME fait —
ce ne sont pas des concepts distincts (mesuré, § SZENARIEN l.188 ①).
**L'unification n'est PAS faite** : elle décide « qui a droit à quoi » →
**`Q15`**, chez le propriétaire. Mesure du 21.08 : la divergence de casse n'a
**aucun porteur** en production (0 sur 6 noms de cellule, 69 Mitarbeiter).

---

## 21.08 (suite 4) — L'IDENTIFIANT D'UN FIL PRIVÉ DE CHAT

**Fait** : « quel fil privé relie ces deux personnes sur ce Schicht ? »

* **autorité** : `modules/chat/logic.js#direktKonvId` (l.32) —
  `d_${schichtId}_${[slug(nameA), slug(nameB)].sort().join("__")}` ;
* **écrivains** : `chat/repository.js` backend `kv` (`direktOeffnen`) et le
  semis `seedeDemoChat` (l.323) ;
* **déclencheur** : ouverture d'une conversation privée depuis un chat de
  Schicht ;
* **consommateurs** : la clef KV `chat:konv:<konvId>`, l'index
  `state:chatindex`, et — en backend `tables` — la résolution
  `konvUuid` par le marqueur `titel = 'kv:<konvId>'`.

**Ce qui est établi, et c'est une lecture de code, pas un verdict d'écran** :
`slug` (`lib/format.js` l.137) **commence par `clean(s)`**. Donc
`slug("X ") === slug("X")`, et **l'identifiant d'un fil privé ne peut pas se
scinder sur une espace surnuméraire** — les deux participants calculent le
même id des deux bouts. C'est la même garantie que celle du `n°321`, mais
obtenue par une autre voie : ici la normalisation est **dans la fabrique de la
clef**, pas dans la comparaison.

**Ce que cela ne dit PAS** : la clef reste bâtie sur le **nom**, pas sur l'`id`
du salarié. Renommer réellement quelqu'un (autre chose qu'une espace :
`Müller` → `Mueller`) **déplacerait** son fil privé, qui deviendrait
inatteignable sans migration. Ce n'est pas un défaut mesuré — c'est une arête
de lignage à connaître, et elle est du même genre que `Q15`.

**Second point du même tick** : `chat/repository.js#maByNameSafe` (l.341) n'est
appelé que depuis `seedeDemoChat`. Il **ne participe à aucun lignage de
production** — l'autorité « ce nom désigne-t-il le même homme ? » reste
`format.js#gleicherName`, et `lib/lohn.js#maByName` pour « quelle fiche ».

## 22.08 — « QUI EST DANS CETTE VOITURE ? » — AUTORITÉ ET COPIE

**FAIT** : l'identité d'un passager d'un covoiturage.
**SOURCE AUTORITAIRE** : `mitfahrer[].maId` (`state:fahrgemeinschaft`).
**COPIE D'AFFICHAGE, GELÉE** : `mitfahrer[].name`, recopié de
`app:stammdaten.mitarbeiter[].name` par `maName(id)` **au moment du geste**
(`FahrgemeinschaftBereich.jsx` l.141, l.255).
**ÉCRIVAINS** : `einsteigen` (l.120), `aussteigen` (l.134).
**CONSOMMATEURS** : `fgAktualitaet`, `nochGeplantNamen`, `fgAnalyse`,
`planVorschlaege`, `fahrtenOhneSchicht`, `maFgStatusAm`, `fgStatistik` —
**tous indexés par `norm(m.name)`**, donc par la COPIE, jamais par le `maId`.

**CONSÉQUENCE MESURÉE, ET ELLE EST LA LEÇON DU TICK** : renommer une fiche
**ne réécrit pas** les enregistrements déjà posés. Une voiture peut donc porter
`"T14-MA-B "` pendant que le plan porte `"T14-MA-B"` — c'est exactement l'état
`B″`, produit **par l'application elle-même**, sans injection. Les surfaces
tiennent parce que `norm` (`logic.js` l.15, `clean` + `toLowerCase`) rogne
**aux deux bouts**. Sans cela l'analyse aurait compté **cinq** personnes là où
il y en a **quatre**, et le conseil de fusionner deux voitures aurait été faux.

**PAS DE DOUBLE AUTORITÉ ICI** : `maId` décide de l'identité pour les
**commandes** (monter, descendre), `norm(name)` pour les **lectures**. Ce sont
deux usages distincts du même fait, non deux calculs concurrents du même
chiffre. Rien à arbitrer.

### Fait critique — CHARGE HEBDOMADAIRE D'UNE PERSONNE (`Σ h/W`) · établi 22.08

`fait` : minutes nettes planifiées d'une personne sur une semaine.
`source autoritaire` : les cellules `gemeldet`/`abgerechnet` du
`plan:week:<tag>`.
`écrivain` : `setP` → `zellenEntscheidung` (`einsatzsteuerung/logic.js`
l.3058) → `namensPatch` (l.149-158).
`consommateurs` : `weekAuslastung` (`woche.js` l.451) → `auslChip`
(`App.jsx` l.2481) ; `perMA` (`woche.js` l.364) → `Wochen-Übersicht` ;
`wochenMinuten` → `kandidatScore` (`planungsAssistent.js` l.234).

**TROIS PORTES NORMALISENT, ET IL FAUT LES CONNAÎTRE TOUTES LES TROIS** —
mesuré le 22.08 :
1. **à l'écriture** : `namensPatch` l.156-157 canonise vers `e.name` **quand le
   nom résout** vers quelqu'un des Stammdaten ; l.158 stocke **BRUT** sinon ;
2. **à la lecture du plan** : `weekEinsaetze` (`woche.js` l.255) rend un
   `e.name` **déjà `clean`é** — donc toute clé posée en aval l'est aussi ;
3. **au site d'appel** : `nmC` (`App.jsx` l.3625) `clean`e **encore**, et le
   correctif `n°321` pose **et** demande sous `namensSchluessel`.

**CONSÉQUENCE, ET ELLE EST FORTE** : sur cette surface la scission d'identité
par une espace est **structurellement inatteignable**, pas seulement corrigée.
`ruheVerstoesse` (`woche.js` l.525) / `ruheChip` (`App.jsx` l.2524) sont bâtis
sur **exactement** les mêmes trois portes.

⚠ **LA QUATRIÈME PORTE MANQUE, ET ELLE EST NOMMÉE** : `freieKandidaten`
(`planungsAssistent.js` l.281/303) compare un `Set` de noms **`clean`és**
(`busy`) à des noms **BRUTS** (`alle` ← `maNames`, `App.jsx` l.2068) par un
`has()` **exact**. Aucun effet visible aujourd'hui (**0 nom non trimmé sur
69**, et la porte vide la liste de toute façon), donc **rien n'est nommé
défaut** — mais l'arête est tracée ici pour que le prochain balayage la
trouve.
---

## 22.08 — RETEST `P1` l.197 : L'AUTORITÉ DE « CE DOCUMENT EST EXIGÉ »

**FAIT CRITIQUE** : « ce type de document est-il une Voraussetzung ».

 · **SOURCE AUTORITAIRE** : `state:verwaltung.dokumentTypen[].pflicht`. Une
   seule, et le `n°75` l'a voulue ainsi : plus de `Pflicht` par fonction.
 · **ÉCRIVAINS** : `verwaltung/repository.js#dokumentTypSpeichern` (le seul —
   par le formulaire `＋ Typ`/`✎` **et** par le bouton `Pflicht`, qui passe par
   la même commande) et `#standardTypenSicherstellen` (le semis, qui pose
   `pflicht: false` — « rien n'est bloqué d'office »).
 · **LECTEUR UNIQUE DU FAIT** : `verwaltung/logic#istVoraussetzung` — y compris
   depuis l'écran, qui **délègue** au lieu de recopier (l.36). Aucun second
   calcul de ce fait n'existe dans `src/`.
 · **CONSOMMATEURS** : `maPlanbar` → `nichtPlanbar` → écran `WER IST NICHT
   PLANBAR` ; la matrice `DOKUMENTTYPEN` ; `darfEingeplantWerden` → `sperrText`
   → toutes les surfaces de refus de la planification.
 · **`SINGLE_SOURCE` : LEVÉ.** Un seul écrivain, un seul lecteur, et le bouton
   d'écran qui pourrait le contredire lui délègue. Prouvé à l'écran par
   l'aller-retour : la bascule change **la même valeur** que celle qui commande
   le blocage.

**FAIT ADJACENT** : « la catégorie d'un type de document ».
 · **SOURCE** : `state:verwaltung.dokumentTypen[].kategorie`.
 · **AUTORITÉ DE VALIDITÉ** : `logic#DOKUMENT_KATEGORIEN`, **miroir de l'enum
   `public.dokument_kategorie`** — la base est l'autorité de dernier ressort,
   et le catalogue JS n'en est que la copie. C'est précisément l'endroit où le
   `n°324` s'est produit : une valeur écrite qui n'existait dans **ni l'un ni
   l'autre**.
 · **CONSOMMATEURS** : l'affichage (`kategorieLabel`), le verrou médical
   (`istMedizinisch` → accès loggé DSGVO), et l'écriture jumelle en base.
 · ⚠ **CE QUI EN DÉCOULE ET QU'IL FAUT GARDER EN VUE** : une catégorie ramenée
   sur `sonstiges` **sort du verrou médical**. Sur les fiches réparées le 21.08
   (`Aufenthaltstitel`, `Arbeitserlaubnis`) c'est sans conséquence — le semis
   les pose en `schein`, et l'écran les affiche `SCHEIN`. Mais si un jour une
   fiche `medizinisch` naissait avec une catégorie illisible, la réparation la
   ferait passer en `sonstiges`, donc **hors du cadenas**. Aucun cas de ce genre
   n'existe aujourd'hui (six types, zéro hors catalogue) : c'est **écrit comme
   une conséquence connue**, pas nommé défaut, et rien n'a été changé pour
   l'arranger.


## 22.08 — RETEST `P2` l.201 : « CETTE SCHICHT EST-ELLE PRÊTE ? » ET « POURQUOI CET HOMME EST-IL ÉCARTÉ ? »

**Fait critique A — « cet homme peut-il être planifié ce jour-là ? »**
*Autorité* : `einsatzsteuerung#darfEingeplantWerden`, qui rend `{erlaubt, gruende}`.
*Écrivains du fait amont* : `verwaltung` (les cinq `Pflicht` et le régime
`auch_fehlend` — **décision de le propriétaire**), `abwesenheiten`, `schulungen`.
*Passerelle unique* : `planungsAssistent#tuerLage` (depuis le `n°325`), qui
interroge la porte **une seule fois** et rend les deux moitiés.
*Consommateurs mesurés à l'écran le 22.08* : ① le bouton `🧠 Assistent: 0 · ⛔ 69`
· ② le panneau `⛔ Gesperrt: 69 · Dokument 69 · abwesend 1` · ③ le bloc
`🔒 Nicht verfügbar` (qui garde ce que la porte **ne** dit pas : « schon
eingeplant ») · ④ la pastille `⚙` via `personen[].nichtPlanbar` = `sperrText`
du même `gruende`. **Quatre consommateurs, un seul texte de refus.**
*Consommateur écrit mais jamais atteint* : `App.jsx` l.4181 (l'optimiseur).
**`SINGLE_SOURCE` tenu.**

**Fait critique B — « cette Schicht est-elle prête ? »**
*Autorité* : `bereitschaft.js#schichtBereitschaft` — **un seul calcul**, rendant
`{prozent, stufe, offen, checks, blockiert}`.
*Consommateur* : **un seul**, la pastille du `k2-dayh`. Mesuré : `⚙ 60% · KRITISCH`
(mercredi), `⚙ 64% · KRITISCH` (jeudi).
⚠ *Ce que le lignage révèle et que la valeur seule cachait* : le fait **n'est pas
calculé du tout** quand personne n'est nommé (`App.jsx` l.3209). Il n'y a donc
pas deux autorités qui se contredisent — il y a une autorité **muette** au moment
où sa réponse compterait le plus. Ce n'est pas un conflit de lignage, c'est un
**trou** de lignage, et il est consigné comme tel.

**Fait critique C — « ce coût est-il comparable ? »**
*Autorité* : `optimierung#bewertbarkeit`, via `optimierbareSchichten`.
*Valeur mesurée* : **0 comparable sur 23 Schichten**, sur les **onze** semaines de
la production. *Quatre causes*, nommées à l'écran par `reparaturenListe` :
« Kein Kostenmodell für diese Funktion », « Entfernung nicht berechnet », « Kein
Stundensatz hinterlegt », « Keine Unterkunft zugeordnet ». Ce sont des trous de
**Stammdaten**, pas de semaine — d'où leur identité d'une semaine à l'autre.
*Conséquence de lignage* : aucun euro d'économie n'est annoncé nulle part, et
`MONEY` est tenu **par un refus de calculer**, pas par un calcul juste.

---

## TEST 64 (22.08) — « combien est encore dehors » : une seule autorité, quatre lecteurs

**FAIT** : la quantité d'un article encore **dehors** sur une Baustelle donnée.

**SOURCE AUTORITAIRE** : `material/logic.js#artikelStand(artikel, bewegungen)`
→ `stand.jeBaustelle[<baustelle>]`. C'est elle qui décide, et elle est calculée
à partir des mouvements, jamais stockée.

**ÉCRIVAINS** : `repository.js#bewegungBuchen` (Ausgabe / Rückgabe) ·
`#ausgabeStornieren` · `#fehlschlagVerbuchen` · `#uebergabeBestaetigen` ·
`#transferBuchen`. Tous poussent des **écritures compensatoires séparées** ; un
retour n'efface jamais la sortie.

**LECTEURS, ET LE POINT QUI COMPTE — ILS LISENT TOUS LA MÊME** :

| lecteur | où | mesuré le 22.08 |
|---|---|---|
| la **porte** du Storno | `repository.js` l. 580-584 — plafond `Math.min(zahl(alt.menge), draussen)`, refus `Nichts mehr draußen` si 0 | rendu **1** |
| l'**annonce** du Storno | `MaterialVerfolgung.jsx` l. 304 → `logic.js#stornoReichweite` | annoncé **1** (« `P-TEST40-Kegel · 1 Stück · T12-A` ») |
| la **fiche article** | `artikelStand` | `4 draußen` → `3 draußen` |
| l'**aperçu Echtzeit** + KPI | `logic.js#echtzeitUebersicht` | `MENGE DRAUSSEN 4 → 3` |

**CE QUE LA MESURE ÉTABLIT** : l'annonce et la porte ne sont pas deux calculs
qui s'accordent par chance — c'est l'acquis du `n°314` (« l'annonce lit
exactement la même autorité que la porte, calcul pour calcul »), et il est
**re-vérifié vivant** ici : le nombre annoncé dans la boîte (`1`) est le nombre
rendu au Lager (`1`) est le nombre retiré à `draußen` (`4 → 3`).
**Aucune autorité concurrente n'a été trouvée sur ce fait.**

**FAIT VOISIN, AUTORITÉ DISTINCTE, ET IL NE FAUT PAS LES CONFONDRE** : « depuis
quand est-ce dehors » (`seit`) n'est **pas** dérivé de `artikelStand` mais de
l'horodatage des Ausgaben (`seitFuerMenge`). C'est pourquoi le Storno + re-semis
du 22.08 laisse la **quantité** identique (`4 draußen`) tout en déplaçant la
**date** (`seit 21.08` → `seit 22.08`) : deux faits, deux autorités, et le
second est celui qui arme la branche `alter` du `n°308`.

---

## TEST 65 · 22.08.2026 — « combien reste-t-il en route sur CETTE remise ? »

**Le fait.** Une quantité, par mouvement : ce que cette remise-ci a encore
dehors. C'est le fait qui autorise — ou interdit — de rembourser au Lager.

**Autorité unique.** `src/modules/material/logic.js#uebergabeUnterwegsMenge`
(l. 913-919), qui délègue à `#unterwegsAnteile` (l. 881-904). La règle : les
remises **sans réponse** de la Baustelle, servies **de la plus récente à la plus
ancienne**, dans la limite de ce qui est **réellement dehors** selon
`artikelStand().jeBaustelle`. Une remise qui n'obtient rien n'est plus en route :
sa marchandise est rentrée.

**Écrivains du fait source.** `materialRepository.ausgabeBuchen` (crée la remise),
`#uebergabeBestaetigen`, `#rueckgabeBuchen`, `#ausgabeStornieren`,
`#fehlschlagVerbuchen` (la retirent de l'ensemble, chacun par son champ :
`empfangBestaetigt`, `annahme`, `storniert`, `fehlgeschlagen`).

**Consommateurs, mesurés d'accord ce tick — trois, pas deux :**

| # | consommateur | ce qu'il en fait | mesuré |
|---|---|---|---|
| 1 | `logic.js#uebergabeNochUnterwegs` → `MaterialVerfolgung.jsx` l. 931 | décide d'AFFICHER le bouton `⚠ Nicht angekommen` | 0 bouton avant le semis · **1** après · **0** après le Fehlschlag |
| 2 | `MaterialVerfolgung.jsx` l. 937 (`uebergabeUnterwegsMenge` relu **à la seconde du clic**) | ANNONCE la quantité dans la boîte | « SH2 Scheibe · **2** · T12-D-APRES » |
| 3 | `repository.js#fehlschlagVerbuchen` l. 437-439 | PLAFONNE ce qui est remboursé, et refuse si zéro | stock `35 → 37`, soit **+2** exactement |
| 4 | `logic.js#fehlgeschlageneKandidaten` l. 934-939 | filtre la veille des 14 jours (même question, autre délai) | 0 candidat retenu sur un objet de 2 minutes |

**Pourquoi c'est une ligne de lignage et pas une évidence.** Ces quatre lecteurs
ont déjà divergé deux fois dans l'histoire du dépôt : le `n°311` (l'écran offrait
le geste sur des remises dont la marchandise était rentrée — la veille les aurait
bookées seule le 03/04.09.2026, **+4 pièces créées de rien**) et le `n°312` (la
porte remboursait `menge` au lieu du plafond — une remise de 4 dont 2 étaient
rentrées en rendait 4). L'unification est ce qui tient l'invariant `MATERIAL`.
Ce tick la **re-mesure vivante**, à trois lecteurs d'affilée, sur un objet neuf.

**Aucune autorité concurrente détectée.** La quantité de l'écriture d'origine
(`b.menge`) existe et est affichée — mais elle n'est jamais l'autorité du
remboursement, et l'écran nomme l'écart quand il y en a (« ⚠ Nur ein Teil ist
noch draußen », forme `2/4`, acquis `n°314`). Ici `draussen = gesamt = 2` : pas
d'écart, donc pas de phrase — vérifié à l'écran, pas déduit.

## TEST 66 — lignée des faits mesurés le 22.08.2026

* fait **« ce que devient une position quand sa Schicht est annulée »** —
  autorité **`bestandslage.js#stornoKaskade`** (§6.5 du concept) ;
  écrivain : aucun (fonction **pure**, elle ne persiste rien — c'est
  précisément pourquoi « aucune consommation » tient) ;
  déclencheur : le rendu de `App.jsx` l. 6425/6621 à chaque changement de
  `planVerlauf` ; consommateurs : la bannière, la cascade, et les deux
  boutons d'action.
* fait **« un article est-il sous son minimum »** — autorité
  **`#artikelStand(a, bewegungen).imLager` comparée à `a.mindest`** ;
  deux consommateurs mesurés d'accord au chiffre près (`#inventarRadar`
  et `#materialVorschlaege` branche 2). **Pas de seconde autorité** :
  `#nachbestellRadar(bestand, matmin)` existe encore mais n'est le repli
  que lorsqu'il n'y a **pas** d'inventaire (`materialKachel` l. 2144) —
  documenté comme repli, pas comme concurrent.
* fait **« depuis quand cette position est-elle dehors »** — autorité
  **`#seitFuerMenge(ausg, menge)`** (la sortie la plus ANCIENNE qui couvre
  encore ce qui est dehors) ; c'est **la même valeur** que la ligne affiche
  (`seit 20.08.2026`) et que la règle des 7 jours compare — la règle et la
  ligne parlent du même jour, vérifié à l'écran sur les trois positions.
* fait **« quand l'Einsatz est-il fini au plan »** — autorité
  **`#baustelleEnde(weeks, baustelle)`**, fin du dernier jour renseigné ;
  consommateurs mesurés : `#offeneRueckgaben.einsatzVorbei`, la branche
  `ausgeben_geplant` (`ende < now ⇒ continue`), et le texte du Vorschlag,
  qui **cite la date** — `2026-08-20` lue à l'écran.

---

---

## TEST 67 — où dort un homme un jour donné (22.08.2026)

**FAIT CRITIQUE : « quelle maison pour cet homme, ce jour-là ? »**

· **AUTORITÉ UNIQUE** : la table des `belegungen` d'une Unterkunft (`state:unterkunft`), chaque ligne portant `{ wer, von, bis }`. C'est le **seul** endroit où le fait est écrit.
· **ÉCRIVAINS** : `unterkunft/repository.js#belegungSetzen` (bloc `+ einquartieren`, et les deux `input[type=date]` **éditables en place** de la table `WER / VON / BIS` — Wortlaut (45), périodes modifiables après coup).
· **RÈGLE DE LECTURE** : `unterkunft/logic.js#maHausStatus` — la période **couvrante** du jour demandé.
· **CONSOMMATEURS MESURÉS CE TICK, ET ILS SONT DEUX, INDÉPENDANTS** :
  ① la **colonne 🏠 de l'Einsatztabelle** (Kasten déplié, par homme **et** par jour) — rend l'`uuid` de la maison ;
  ② le **compteur `x/y BELEGT` (heute)** de la carte du module, et à travers lui les KPI `KAPAZITÄT GESAMT`, `%  genutzt`, `% leer`.
· **PREUVE QUE L'AUTORITÉ EST BIEN UNIQUE** : la colonne 🏠 n'a **aucune valeur propre** — elle suit `VON` au jour près dans les deux sens (20→19→20), retombe à `—` dès la période restaurée, et la maison **disparaît de la liste d'options** (6 → 5) dès la suppression. Aucun cache, aucune copie, aucune référence orpheline.
· **PREUVE QUE LES DEUX CONSOMMATEURS LISENT LA MÊME RÈGLE — SUR DONNÉES PRÉEXISTANTES, SANS RIEN ÉCRIRE** : trois maisons portaient un occupant **nommé** et une seule le comptait — `P-TEST49-Unterkunft` (occupations `2027-02-01 → 2027-03-31`) **0/4**, `P-TEST51-LEER-OHNE-BAUSTELLE` (`2026-08-19 → 2026-08-19`, révolue) **0/4**, `P-TEST51-TEILBELEGT` (`2026-08-01 → 2026-12-31`) **1/4**.

**DEUX CALCULS QUI SE RESSEMBLENT ET QUI SONT BIEN DEUX FAITS DIFFÉRENTS — TRANCHÉ, PAS BÉNI.**
`LEERSTAND (BEZAHLT, UNBEWOHNT)` (montant) et `% leer (heute)` (pourcentage) semblent dire la même vacance et donnent des réponses incompatibles (2900,00 € contre 88,24 % de 2900). **Ce ne sont pas deux calculs du même fait** : le **montant** vient de `#aufteilungJeBaustelle(...).leerstand.betrag` et couvre **LE MOIS** par imputation aux Baustellen (branche `anteil: 1` `logic.js` l. 825 quand aucune `Zuordnung` n'existe) ; le **pourcentage** vient de `#sollIstLeerstand` et décrit **AUJOURD'HUI** par capacité. La séparation est **délibérée et documentée** dans le code (`UnterkunftUebersicht.jsx` l. 99-103 : « deux chiffres d'argent pour la même vacance finiraient par diverger »). **Aucune double autorité, donc — mais un libellé (« UNBEWOHNT ») qui nomme l'occupation au-dessus d'un montant d'imputation.** Cette question de sens appartient à le propriétaire et se rejouera au **TEST 69**, avec des `Zuordnungen` réelles : c'est la seule configuration où les deux fenêtres peuvent être comparées à armes égales.
---

## TEST 68 — 22.08.2026 · où dort l'homme, et à quel chantier ce lit appartient

**FAIT CRITIQUE : « le logement de X le jour J convient-il à la Baustelle de X
le jour J ? »**

- **AUTORITÉ UNIQUE** : `unterkunft/logic.js#unterkunftPasstZuBaustelle`
  (l. 745-750). Règle entière, lue au code puis **vérifiée à l'écran dans les
  deux sens** : `sienne = unterkunft.baustelle`, `jour = titre du Kasten`,
  **`if (!sienne || !jour) return true`**, sinon `sienne === jour` (comparaison
  `clean().toLowerCase()`).
- **ÉCRIVAINS DU FAIT AMONT** : le module Unterkunft (champ `BAUSTELLE` de la
  fiche) et la planification (titre du Kasten, par jour).
- **LECTEUR UNIQUE EN AVAL** : `App.jsx#hausStufeVon` (l. 2287-2290), qui
  **délègue** — le commentaire l. 2285 le dit : « La règle de comparaison vit
  dans le module (une seule fois, `unterkunftPasstZuBaustelle`) ; on ne la
  réécrit pas ici. » **SINGLE_SOURCE tenu, vérifié.**
- **CONSOMMATEURS D'ÉCRAN MESURÉS CE TICK** : ① la cellule 🏠 de
  l'Einsatztabelle (`App.jsx` l. 3680-3689) — chip visible, bordure, `title` ;
  ② la pastille de l'en-tête de colonne 🏠 (l. 3653-3655) ; ③ la bannière
  `Unterkunft-Fälle` (l. 4322-4334).
- ⚠ **ASYMÉTRIE MESURÉE, NON RÉSOLUE** : ① consomme les **cinq** valeurs de
  `maHausStatus` ; ② et ③ n'en consomment que **deux** (`fehlt`, `pruefung`).
  `andere_baustelle` est donc **visible dans la cellule et invisible dans les
  deux agrégats**. Ce n'est pas une double autorité (le calcul est unique) :
  c'est une **couverture partielle en aval**. Ligne `P2` à la file.

**FAIT : « quel logement couvre cet homme ce jour-là »** — `#maUnterkunftAm`,
inchangé depuis le TEST 67, re-corroboré ici : `P-TEST68-HAUS` couvre le
2026-08-29 et **lui seul** ; après le SETZEN, c'est `P-TEST68-HAUS2` qui le
couvre, **au jour près**, et l'ancienne occupation **n'existe plus**.

---

---

## 22.08 · RETEST `P1` / défaut `n°326` — la dernière Schicht et la Baustelle entière

### DATA-LINEAGE

| fait | autorité | écrivains | déclencheur | consommateurs |
|---|---|---|---|---|
| **« ce jour est la dernière Schicht du Kasten »** | `lib/woche.js#istLetzteSchicht` *(neuve, 22.08)* | — *(fait dérivé, jamais stocké)* | rendu de la carte **et** clic sur `button.wm-del` | ① `App.jsx#delSchicht` (choix de la branche) ② `card().letzte` → `title` + classe `.kaskade` |
| **« combien de Kästen porte ce nom de Baustelle »** | `lib/baustelleCascade.js#baustellenLoeschplan` → `plan.refs.length` | — | ouverture de la boîte de cascade | le chiffre `N Baustellenkasten` affiché, **et** la purge des sidecars |

**DOUBLE AUTORITÉ CONNUE, DÉCLARÉE, NON RÉSOLUE** : « ce jour est planifié » a
**deux** définitions vivantes — `App.jsx#dayActive` l. 1941
(`uhrzeit|kunde|anr|titles[d]`, qui **dessine** la carte) et le prédicat du
geste (`uhrzeit|kunde|anr`). Elles ne sont **pas** le même fait aujourd'hui, et
les rendre identiques changerait l'étendue de la suppression : **c'est une règle
métier**, laissée à le propriétaire (`RETEST-QUEUE`, ligne `P2` du 22.08).


---

## TEST 69 — 22.08 · LES FAITS DE L'UNTERKUNFT ET LEUR AUTORITÉ

**FAIT : « combien de têtes dorment ici ce soir ».**
Autorité **UNIQUE** depuis l'`AUDIT G05` : `unterkunft/logic.js#koepfeAm` —
les `zuordnungen` du logement qui couvrent le jour ; **à défaut**, les
`belegungen` legacy. Écrivains : `unterkunftZuordnungRepository.anlegen/aendern`
et `unterkunftRepository.belegen/freigeben`. Consommateurs mesurés :
`kapazitaetsBilanz` (KPI `KAPAZITÄT`), `auslastungAm`, `auslastungsScore`
(`OPTIMIERUNG`), `verschwendung` (panneau), `belegungsAnzeige` (cartes).
**⚠ `aufteilungJeBaustelle` était un consommateur qui recalculait le fait pour
son compte, sans le repli — c'est le `n°327`. Il lit désormais la même règle.**

**FAIT : « ce que cette maison coûte ce mois-ci ».**
Autorité **UNIQUE** : `monatsKostenAm` / `sollKostenMonat` — le **Vertrag actif**
fait foi (`vertragAktivAm`, qui exclut `Beendet`) ; sinon la fiche
(`kostenMonat`), **bornée par la vie de la maison** (`aktivAb`) et par le terme
(`vertragsEndeAm`). C'est cette borne qui rend **0** pour `P-TEST49-Unterkunft`
au 22.08.2026 alors que sa fiche porte `900` : son contrat commence en **2027**
(`n°150`). Consommateurs : `verschwendung`, `unterkunftImpakt` (`MIETE GESAMT`),
`aufteilungJeBaustelle` (`LEERSTAND`), `kostenAusUnterkunft` (Statistik),
`kostenJeKopf`, `unterkunftZusammenlegung` (l'`ersparnis` proposée).

**FAIT : « la part du loyer payée pour personne » (Leerstand).**
Autorité **UNIQUE après le `n°327`** : `aufteilungJeBaustelle` →
`leerstand.betrag = betragMonat × (1 − nuits-places ÷ (capacité × nuits du
mois))`. Les nuits-places viennent **de la même règle que les têtes**.
Consommateurs : le KPI `LEERSTAND (BEZAHLT, UNBEWOHNT)` et, **uniquement quand
des Zuordnungen existent**, la position `Leerstand` de la Statistik
(`wirkung: nicht_umlegen`, `baustelle: null`). Le panneau `verschwendung` en
donne une **vue par maison** (`leerKostenMonat`) : les deux disent maintenant le
même euro (750,00 € sur `P-TEST51-TEILBELEGT`), et le banc `n327` ④ le garde.

**FAIT : « quand ce contrat finit, et quand il faut le dénoncer ».**
Autorité **UNIQUE** : `vertragsZeitraum` → `vertragsEndeAm` → `vertragsHinweis`
(`n°253`/`n°254`), fenêtre lue au **réglage** (`vertragWarnTage`, `n°255`), et
`kuendigungsDeadline` = `bis − kuendigungsfristTage`. Mesuré : terme
`2026-09-15` « in 24 Tagen », deadline `2026-10-01` « (40 Tage) ».
Consommateurs : `verschwendung` (voix des maisons **sans** contrat saisi),
`vertragsAlarm` (voix de la **collection**), `fristenImBlick` (le KPI, qui
additionne les deux moitiés sans les compter deux fois, `n°256`), la carte du
contrat (`✂ kündbar bis …`).

**FAIT : « ce loyer est-il dû, payé, partiel ou en retard ».**
Autorité **UNIQUE** : `zahlungStatus` — le champ saisi prime **quand c'est une
décision** (`In Klärung`) ; sinon dérivé de `betragSoll`/`betragIst` puis de
`faelligAm` contre le jour. `zahlungDifferenz` en est le reste. Écrivains :
`unterkunftZahlungRepository.planErzeugen` (ids **déterministes**
`uz:<vertragId>:<monat>`, donc rejouables sans doublon) et `.erfassen`
(cumul des acomptes). Consommateurs : la table de la carte du contrat, le
panneau `OFFENE MIETEN` de l'Übersicht, la colonne `MIETE OFFEN` des cartes de
maison, et la valeur **proposée** par la boîte d'encaissement (le **reste**,
mesuré à `400`, pas le Soll).

**FAIT : « comment se nomme cet engagement ».**
Autorité **NEUVE** (`n°328`) : `vertragBezeichnung` / `zuordnungBezeichnung`.
Consommateurs : la **carte** et la **boîte de confirmation** — délibérément les
deux, pour qu'aucune porte ne puisse annoncer autre chose que ce que l'écran
montre —, plus l'**avis** « Unterkunft-Vertrag beendet » du dépôt.
---

## TEST 70 — faits critiques

| fait | source d'autorité | écrivains | déclencheur | consommateurs |
|---|---|---|---|---|
| **échéance TÜV d'un véhicule** | `state:fuhrpark.fahrzeuge[].tuevBis` | `fuhrparkRepository.speichern` (formulaire véhicule) | — | `tuevInfo` (badge, J-30/J-7) · `tuevWartungInfo`/`wartungFaellig` (radar, J-60/J-30) · `fahrzeugNutzungssperre` (Zuordnung, Übergabe/Rückgabe, protokollAnlegen) · `listeFuerAnfrage` (Kraftstoff) · `fahrzeugEinsatzFehler` (Fahrgemeinschaft) |
| **conducteur courant d'un véhicule** | `state:fuhrpark.fahrzeuge[].mitarbeiterId` — **une seule autorité** | `zuordnen` · `zuordnungPeriodeSpeichern` (période **ouverte** seulement) · `protokollAnlegen` | `meldeZuordnung` (avis au nouveau et à l'ancien) | `FahrzeugKarte` · `ZuordnungKarte` · `ProtokollTab` |
| **depuis quand il l'a** | la période **du même homme** couvrant le jour | idem | — | `laufendePeriodeDesFahrers` → `FahrzeugKarte`. **`n°330`** : cette date venait auparavant de `mitarbeiterFuerFahrzeugAm`, une autorité **différente** de celle du nom. Deux sources pour un seul fait : c'est le défaut. |
| **date d'un Ereignis** | `state:fuhrpark.ereignisse[].datum` | `ereignisSpeichern` | — | `ereignisseAngereichert` (tri) · **`ereignisZeitlage`** (prévu/réalisé) · `kostenAusEreignissen` (Statistiker) · `unnoetigeFahrzeuge` (mois courant) |
| **coût d'un véhicule sur le mois** | somme `ereignisse[].kosten` + `kfzKosten[].betrag` du mois | `ereignisSpeichern` · `kfzKostenSpeichern` | — | `unnoetigeFahrzeuge` (**467,50 € vérifié = 347,50 + 120,00**) · `kostenAusEreignissen` |
| **prime d'assurance** | `state:fuhrpark.versicherungen[].beitrag` | `versicherungSpeichern` | — | bandeau `GESAMTE VERSICHERUNGSBEITRÄGE` (**14 491,14 € ↔ 14 579,54 €**, ±88,40 €) |

---

## DATA-LINEAGE — TEST 71

**fait : LE PERMIS D'UN MITARBEITER**
 - autorité : `state:fuhrpark.fuehrerscheine[maId]` (`{nummer, klasse, gueltigBis, privatAuto, geprueftAm, geprueftVon}`)
 - écrivain unique : `fuhrparkRepository.fuehrerscheinSetzen(maId, daten)` — **il n'existe aucun effaceur** : une clé posée ne peut plus être retirée par l'application (constat, pas défaut ; c'est ce qui a laissé vivre les quatre orphelines)
 - interprète unique : `fuhrpark/logic.js#fuehrerscheinStatus(akte, now)` → `{status, label, farbe, fahrbereit, tage}` — **ne porte PAS `gueltigBis`**
 - consommateurs mesurés : `FuehrerscheinPanel` (tableau + compteur) · `ZuordnungKarte` (chip + options + refus) · `FahrzeugProtokollSheet` (ligne d'entrée + bouton) · `repository` ×3 (les trois portes) · `App.jsx` l.3449 (chip de l'assistant) · `fahrgemeinschaft/logic.js#fahrbereitAm` / `#fuehrerscheinPruefen` — **le seul consommateur qui juge le permis AU JOUR DU TRAJET** et non aujourd'hui (audit G04)
 - ⚠ **deux règles pour le même fait** : la Fahrgemeinschaft ne refuse que le périmé, le Fuhrpark refuse aussi l'absent. **Divergence NON tranchée** → `FRAGEN-LE PROPRIÉTAIRE` `Q16` *(numérotée `Q10` jusqu'au 26.08, `n°340`)*.

### Fait critique · « MITARBEITER NICHT PLANBAR » — 22.08.2026 (RETEST `P0`)

 - **Autorité** : `verwaltung/logic.js#maPlanbar` (par TYPE, pas par
   document) et son enveloppe `#nichtPlanbar`. Une seule règle, un seul
   réglage (`#dokumentRegel`).
 - **Écrivains** : le formulaire du `Unterlagenkasten` (dépôt / édition /
   suppression) et les trois boutons de contrôle
   (`✓ geprüft` · `? unklar` · `✕ ungültig`, ce dernier non joué). Chaque
   acte écrit `state:verwaltung` + `state:eventlog` + `state:eventlog_archiv`
   — mesuré : **9 versions consécutives 153 → 161**, verrou optimiste sans
   trou.
 - **Déclencheur** : aucun. Le fait est **recalculé à chaque rendu** par les
   consommateurs — c'est pourquoi il ne peut pas diverger d'un écran à
   l'autre, et pourquoi le `n°334` était un défaut de **nom**, jamais de
   **valeur**.
 - **Consommateurs prouvés à l'écran** : Verwaltung (liste + grille +
   `LÄUFT DEMNÄCHST AB`), GF-Cockpit (tuile + digest), Teamleiter
   (escalade), Lohn (blocage de la libération), Wochenplan
   (`Planungsqualität`), assistant de planification (chip + panneau), porte
   d'écriture `setP`.
 - **Double autorité ? NON** — vérifié : `diagnose/logic.js` compte des
   documents `status === "abgelaufen"`, pas des hommes. Deux faits
   différents qui portaient le même nom ; le `n°334` a séparé les noms.

## FAIT — « DOCUMENT EN FIN DE VIE » (RETEST `P2`, 22.08)

 - **Autorité unique** : `verwaltung/logic.js#laeuftAbListe(maDokumente,
   dokumentTypen, mitarbeiter, now)`. Retient **un exemplaire par
   `personne|type`** — celui dont la couverture va le plus loin (`n°180`) —
   puis ne garde que `status ∈ {laeuft_ab, abgelaufen}`.
 - **Écrivain** : le dépôt d'un document (`Dokumente & Scheine ▸
   Unterlagenkasten ▸ ＋ Dokument hinzufügen`) → `state:verwaltung`.
 - **Déclencheur** : rendu de chaque écran consommateur (aucun événement
   asynchrone) + la notification `dokument_ablauf` de `VerwaltungBereich.jsx`
   l.75.
 - **Consommateurs, et ce que chacun montre** :
   `DiagnoseView` → **deux** compteurs séparés (`laufen ab` / `abgelaufen`,
   ce dernier `KRITISCH`) · `TodoEcke`/`todo` → deux titres · `VerwaltungBereich`
   → une liste détaillée + deux priorités de notification · `GfCockpit` →
   **un** compte, l'union — désormais nommée comme telle (`n°335`).
 - **Double autorité ? NON** — mesuré par différentiel : les quatre surfaces
   bougent ensemble à partir d'UN seul dépôt (`0 → 1`), et reviennent
   ensemble. Le GF n'a jamais recalculé la règle : il lit `dokAb =
   laeuftAbListe(...).length`. Le défaut était **le nom du résultat**, pas un
   second calcul.
 - **À NE PAS CONFONDRE** : `dokLaeuftAb` est aussi une clé de `kennzahlen`
   dans un **Bericht persisté** (`koordination/repository.js` l.340),
   imprimée **telle quelle** à l'écran (`GfCockpit.jsx` l.372). Même mot,
   autre porteur, autre cycle de vie — raison écrite pour laquelle la clé
   n'a pas été renommée.

## FAIT — « LIBELLÉ D'INTERFACE » (RETEST `P2`, 22.08)

 - **Deux autorités, et un ordre qui décide** : `i18n.auto.js` (généré par
   `scripts/complete-i18n.cjs`) est fusionné dans `I18N` à `i18n.js` l.2117 ;
   les blocs `Object.assign` **postérieurs** de `i18n.js` **écrasent** l'auto.
   Une entrée de l'auto peut donc exister et ne jamais s'afficher — mesuré ce
   jour sur `in Bearbeitung` (`i18n.js` l.2236 gagne).
 - **Contrainte structurelle mesurée** : `i18n.doublons.test.js` exige que
   **les cinq langues portent le même jeu de clés**. On n'ajoute ni ne retire
   jamais une clé dans une seule langue.
 - **Lecteur** : `tt(str)` / `ttFor(lang, str)`. `tt` sait aussi traduire
   `TITEL (3)` en gardant le nombre, et `A · B` en traduisant les deux
   morceaux — d'où la forme adoptée par le `n°334` puis le `n°335`.
 - **Gardien** : `src/__tests__/i18n.coverage.test.js` — **n'atteint que**
   les `tt("littéral")` des fichiers `.jsx`. Ni les `.js`, ni les
   `tt(variable)`. Trou nommé et mesuré par le `n°336`.
