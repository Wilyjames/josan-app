# AUDIT-1111 — domaine Flotte (M2.audit-flotte)

Base : prod 32i `coord/train-ecrans-5 @c15b37dde7`, fusionnée par merge dans `m2/audit-flotte-1111`.
Lecture seule : aucun fichier de code n'est corrigé. Ce rapport et les bancs `src/__tests__/audit-flotte-1111/*.rouge.test.js` sont les seules écritures.
Chaque banc est rouge sur 32i. Commande : `TZ=Europe/Berlin npx vitest run src/__tests__/audit-flotte-1111/`.
Toutes les données sont inventées.

## 1. Inventaire (fichiers lus)

| Zone | Fichiers (hors bancs) | Écritures | Lu |
|---|---|---|---|
| Fuhrpark + F-BEDARF | fuhrpark/logic.js, repository.js, hooks.js, kostenAnteil, kfGeld, effizienz, planBedarf, bedarfGlocke, tuevNeu, periodeGrund, tageWort, rufSchluessel, index, suche/* (4), components/FuhrparkBereich, FahrzeugBedarf, FahrzeugProtokollSheet, FuhrparkWaechter ; lib/vorschau/fuhrpark.js | KV `state:fuhrpark` (27 portes, `seriellesRepository`) ; RPC `befaehigung_fuehrerschein_setzen` ; cloches `fz-tuev:*`, `fz-bedarf:*` ; tables `fahrzeuge` et `app_config` (double écriture D5) | 24/24 |
| Kraftstoff calculs | kraftstoff/logic.js, buchhaltung, wochenPrognose (K-PROGNOSE), verbrauchSchaetzung, plausibilitaet, doppelbeleg, km, wegToleranz, ausgabeRueckgabe, zeitOrdnung, geraeteZeit, treffpunkt, navigation, meineWoche(+Reihenfolge), belegSchicht, belegTuer, tankHeld, freigabeQuittung, anforderungSchliessen, fahrerHinweise, vorschlagRegel, startVorschlag, stufeFehler, ocr, schreibZeile, erinnerungRuf, sucheQuellen ; lib/bilanzKraftstoff, lib/bedarfsprognose, maB3/tankBeleg | aucune (fonctions pures) | 33/33 |
| Kraftstoff écritures | kraftstoff/repository.js, hooks.js, index, kfBereiche, leitstandKopf, ordnungMerken, components/* (31) ; maB3/Tank*.jsx (7), KraftstoffEinstieg ; lib/kraftstoffVorladen | KV `state:fuelreq` (seule source ; RPC de double écriture « best-effort » sans garde) ; `state:tankbelegzuordnung` | repository et hooks lus en entier ; les composants à écriture lus en entier, les autres par grep de leurs appels d'écriture (≈ 40/45) |
| Fahrgemeinschaft | fahrgemeinschaft/logic.js, repository.js, fgBereiche, fgSchreibweg, fgTueren1111, glocken, index, indikator, kaskadeRefus, menue, monateZu, szenarien, components/* (7) | KV `state:fahrgemeinschaft`, `_vorschlaege`, `state:fahrgemeinschaften`, `_regeln`, `_probleme`, `_papierkorb` | 20/20 |
| App.jsx (part flotte) | FuelSec (l.12412), KraftstoffView (l.15122), KraftstoffFuelView (l.14983), computeFuel (l.17024) ; lib/geld.js#calcFuelWeek | `state:fuelwk` (porte `darfSchreiben("kraftstoff")`) | 5/5 |
| Serveur | migrations des tables, RPC et policies citées (dernière définition) : 035900, 040100, 040770, 050000, 120000, 152700, 152900, 20261031500200 (D5), 20261103180000, 20261109110100, 20261028030000, 20261111308000 | — | lues pour chaque écriture ci-dessus |

**Total : environ 122 fichiers lus sur 127** (5 petits composants Kraftstoff d'affichage seulement parcourus par grep).

### Droits (client → serveur)
- Fuhrpark : client `torWache("fuhrpark")` + `fuhrparkRechtFehler` ; serveur : clé entière permise à `schreiben.fuhrpark ∪ verwaltung ∪ plan` (20261109110100). Les règles D5 R-F1/R-F2 jouent si `schreib_zeile.fuhrpark = ein`. Le serveur n'a **aucun** verrou de mois clos, de montant, de TÜV ni de permis sur `state:fuhrpark` (NON COUVERT n°7).
- Kraftstoff : client `torWache("kraftstoff", je: lohnabzug*→lohn_abzuege, tankbelegDirekt*→dateien)` + `entscheidungsRechtFehler`, `revisionRechtFehler`, `monatsTor` ; serveur : `app_state_teilrecht` (050000), règle MA (035900 + 120000), triggers 152700 (compte), 152900 (mois de la retenue), `trg_11_tankbeleg_doppel` (120000).
- Fahrgemeinschaft : client `torWache("fahrgemeinschaft")` (master, chefin, einsatzleiter, fuhrpark, fahrgemeinschaft) ; serveur `schreiben.fahrgemeinschaft|verwaltung|plan` ; MA : empfangen, absagen et statut « Problem » seulement (035900).
- `state:fuelwk` : client `darfSchreiben("kraftstoff")` (KraftstoffView.calc, Statistik.computeFuel) ; serveur domaine kraftstoff (20261103160000).

## 2. FAUTES NEUVES (banc rouge sur 32i)

| N° | Gravité | Fichier:ligne | Cause | Banc | Porteur |
|---|---|---|---|---|---|
| F-01 | MAJEURE | src/lib/geld.js:647 (`calcFuelWeek`) | La destination est l'adresse de base du bloc. L'ordre HOTFIX-FLOTTE (Treffpunkt partout, `lib/baustellenOrt.js`) n'y est pas appliqué, alors que l'écran FuelSec l'applique. Les euros écrits dans `state:fuelwk` (Statistik, Cockpit) diffèrent donc de l'écran. | calcfuelweek-treffpunkt-und-verbrauch | A.chef-lib |
| F-02 | MINEURE | src/lib/geld.js:653 | `km2*sd.verbrauch/100` est calculé sans défaut. Verbrauch vidé (App.jsx:12469 écrit "") : l'écran affiche avec 8 l/100, mais 0 l et 0 € sont écrits dans fuelwk. | idem | A.chef-lib |
| K-01 | MAJEURE | kraftstoff/buchhaltung.js:23 ; wochenPrognose.js:217 | `new Date(schichtInfo.datum)` alors que ce champ est un libellé d'écran (`dateLabel` → « 07.10.26 », KraftstoffAnfrage.jsx:496). Il est lu au mois et au jour inversés (2026-07-10) ou Invalid. Le livre et le CSV de la Buchhaltung Kraftstoff perdent presque toutes les demandes liées à une Schicht. Des Schichten différentes sont marquées « doppelt ». La semaine K-PROGNOSE de la Buchhaltung dit Ist 0 quand l'écran K-Prognose dit 60 €. | kraftstoff-rechnungen | M2 (module kraftstoff, M1.c-kraft) |
| K-02 | MINEURE | kraftstoff/meineWoche.js:37 | `kwLabel` prend l'année du dimanche pour le lundi : « 28.12-03.01.27 » donne KW 52 au lieu de KW 53 (semaine dans 7 semaines). Écran TankMa.jsx:172. | idem | M2 |
| K-03 | MINEURE | kraftstoff/logic.js (`mitAutoRecap`, ~1352) | Son propre `belegFehlt` ignore les gardes de `belegFehlt()` (0 €, Belegverlust). Des « Beleg fehlt » rouges s'affichent à tort. | idem | M2 |
| K-04 | MINEURE | kraftstoff/plausibilitaet.js:316 | Le jour du Beleg est coupé en UTC (`slice(0,10)`) : à 00:30 à Berlin, le contrôle ③ compte 2 jours au lieu de 3. | idem | M2 |
| K-05 | MINEURE | kraftstoff/doppelbeleg.js (`datumDe`) | La date du refus Doppelbeleg est en UTC : « am 04.11 » pour un dépôt du 05.11 à 00:30. | idem | M2 |
| K-06 | MINEURE | kraftstoff/logic.js:850 (`belegFehltSeit`) | `jetzt` n'est pas transmis à `belegFehlt` : `belegFehltSeitTagen` et `tankbelegMahnungen` jugent sur l'horloge réelle. Aucun effet en prod aujourd'hui, mais le n°453 promet un `jetzt` rejouable. | idem | M2 |
| K-07 | MINEURE | kraftstoff/logic.js:697 (`ocrBetragAusText`) | Prend le maximum des lignes : SUMME 69,45 / BAR 100,00 donne 100 (proposition OCR seulement). | idem | M2 |
| W-01 | MAJEURE | supabase 20261107152900 (d6) l.86-91 ↔ kraftstoff/repository.js:1921-1955 + lohn/abzugFolgeMonat.js | Partie serveur de P053-1, jamais faite. « Abzug auf Folgemonat buchen » est toujours refusé : « Monat 2026-11 ist abgeschlossen », c'est-à-dire le MAUVAIS mois. La retenue reste « vorgeschlagen » tant que le mois clos n'est pas rouvert. | kraftstoff-schreiben-server (pglite) | chef-serveur-2 |
| W-02 | MAJEURE | 050000 teilrecht `dateien` ↔ kraftstoff/repository.js:3517 (`doppelVersuchMerken`), :897 | Profils du seul domaine `dateien` (fuhrpark, teamleiter, einsatzleiter, lnb, verwaltung, lohn) dans le Postfach : la trace du Doppelbeleg refusé est rejetée (42501) et avalée par `console.warn`. Pas de cloche, rien au Leitstand, la libération ne peut pas être consommée, alors que le texte du refus promet « der Kraftstoff-Manager gibt ihn frei ». | idem | chef-serveur-2 (teilrecht) / M2 (texte) |
| W-03 | MAJEURE · **BLOQUANT TERRAIN** | 040100:557 / 040770:348 (`app_state_eigen_spec` state:fuelreq) ↔ repository.js:3478 (`doppelTor`) | La vue du Mitarbeiter ne contient pas `doppelFreigaben` : un second Tankbeleg libéré au Leitstand ne peut jamais être déposé par le MA (refus 23514). Sa tentative refusée est fusionnée en silence. | idem | chef-serveur-2 |
| W-04 | MAJEURE | 035900:1031 (règle MA `belege`, rest libre) ↔ repository.js:1817-1820 (`belegPruefen`) | Le MA peut réécrire en REST `verbuchtDifferenz` et `betragAusgezahlt` de son propre Beleg « eingereicht ». La Prüfung calcule `delta = neu - verbuchtDifferenz` et efface sa dette (−20 € → 0). C'est le contournement que 152700 devait fermer. | idem | chef-serveur-2 |
| G-01 | MAJEURE | fahrgemeinschaft/repository.js:1811 (`einsteigenPruefen`) ; FahrgemeinschaftBereich.jsx:173 | `maFahrtAm` ne lit que `state:fahrgemeinschaft` : un passager d'une FG confirmée monte dans une autre Fahrt le même jour, et l'onglet « doppelt » dit 0. | fg-G-01 | M2 (module FG) |
| G-02 | MAJEURE | FgVorschlaege.jsx:371 ; repository.js:626 (`mitfahrTextFuer`) ; `fgAlsFahrten` | Un départ « la veille » (`abfahrtVortag`) est annoncé aux hommes « am 20.11 · Abfahrt 22:39 », sans la veille. | fg-G-02 | M2 |
| G-04 | MINEURE | fahrgemeinschaft/logic.js:1048 ; FgStatistik.jsx:191 | Seule l'« Umweg-Grenze (km) » est réglable, mais `umwegMaxMin` = 20 min plafonne à environ 17 km : un réglage à 30 km ne donne aucune proposition pour un détour de 20 km. | fg-G-04 | M2 |
| G-05 | MINEURE | fahrgemeinschaft/logic.js:1114 | Le départ recommandé est calculé en minutes d'horloge : le 29.03.2026, 60 min manquent. | fg-G-05 | M2 |
| G-06 | MINEURE | fahrgemeinschaft/repository.js:1364 | Une Absage sur une FG « Beendet » la remet à « Problem » et sonne l'équipage. | fg-G-06 | M2 |
| G-07a | MINEURE | fahrgemeinschaft/repository.js:1311 | L'heure de la Zusage est écrite en UTC dans le Verlauf (`slice(0,16)`). | fg-G-06-G-07a | M2 |
| G-07b | MINEURE (à trancher) | fahrgemeinschaft/logic.js:1538 | La tuile Statistik ne fait pas la somme des cartes (11,70 € contre 11,52 €). AUD-D13-003 assume un « arrondi une fois », m6 promet « un seul chiffre » : à trancher. | fg-G-07b | M2 |
| R-01 | MAJEURE · **BLOQUANT TERRAIN** | supabase 20261031500200 R-F2 ↔ fuhrpark/repository.js:950-968 (`loeschen`) | Le client archive le véhicule et garde ses coûts (choix F1-2 du 06.11). R-F2 ne lit pas `fahrzeugeArchiv` et refuse : un véhicule qui a une assurance, un leasing ou une panne chiffrée ne peut plus être supprimé. Actif si `schreib_zeile.fuhrpark = ein` (prod-schalter-0311.json le dit ; état actuel de la prod NON VÉRIFIABLE ici). | fuhrpark-R-01-loeschen-server (pglite) | chef-serveur-2 |
| R-02 | MAJEURE (interdiction de rouler) | fuhrpark/repository.js:498 (`zuordnungPeriodeBearbeiten`) | Prolonger une période au-delà de la fin du TÜV est accepté, alors que la création le refuse. | fuhrpark-R-02-R-06 | M2 (module fuhrpark) |
| R-03 | MINEURE | fuhrpark/effizienz.js:348 et 107 | Les jours 1 à 6 du mois, tout véhicule est « erst N Tage im Bestand » et perd son score. | idem | M2 |
| R-04 | MINEURE | fuhrpark/logic.js:1381 (`meinFahrzeug`) | Trie par `ts` alors que `letztesProtokoll` lit l'ordre du tableau. Quand une horloge est décalée, le MA garde une voiture rendue et ses papiers. | idem | M2 |
| R-05 | MINEURE | fuhrpark/planBedarf.js:246-255 (`wochenRueckblick`) | Jugé au dimanche : un TÜV encore valable aujourd'hui est affiché « abgelaufen », et le compte des jours du permis est faux. | idem | M2 |
| R-06 | MINEURE | fuhrpark/repository.js:828 (`versicherungSpeichern`) | Une prime négative ou illisible est acceptée par la porte (l'écran la garde). `panneStatusSetzen({kosten:-7})` présente le même trou. | idem | M2 |

**Compte des fautes neuves : 26.** MAJEURES : 10 (F-01, K-01, W-01, W-02, W-03, W-04, G-01, G-02, R-01, R-02). MINEURES : 16 (dont G-07b à trancher). BLOQUANTES : 0. BLOQUANT TERRAIN : W-03, R-01.

Anciens constats ENCORE PRÉSENTS (banc `anciens-A41bis-H3`), comptés à part dans la section 5 :
- **A#41-bis** (voisin non corrigé de BUGS-947 L16 A#41 / S022-6), MINEURE, App.jsx:12471 : `verbrauchBus:+e.target.value||12`, le champ ne peut ni se vider ni prendre 0. Porteur : A.chef-uniques.
- **REVUE-1111 H3**, MAJEURE, src/lib/rechteKatalog.js:105 : le défaut de `sonder.fuehrerschein_pflegen` n'a pas suivi la migration 20261111308000 (chefin). Au premier démarrage ou hors ligne, la GF est refusée côté client alors que le serveur l'accepte. Porteur : A.chef-lib.

## 3. CONNUES (non refaites)
- **G-03** : « nicht durchgeführt » posé par un Teamleiter ou la Lohn ne retire pas le conducteur de la FG. CONNUE : PR-lohn-f-02, `a/rev-fahrgemeinschaft-1111` commit a90c7e78d2 (« dit que la FG n'a pas suivi, aucun droit élargi »). Le banc `fg-G-03` reste rouge aussi sur cette branche : le choix « signaler sans cascade » est à confirmer par le porteur.
- P053-1 (part client, écran) : CONNUE et en prod. Seule la part serveur (W-01) est neuve.
- Les 8 bancs FG ont aussi été rejoués sur `a/rev-fahrgemeinschaft-1111` (train 33) : tous rouges, donc aucun n'est déjà corrigé là.
- Hors de ma charge (consigne) : hotfix Fuhrpark KW (FahrzeugBedarf.jsx:97-101, A.hotfix-fuhrpark-kw), hotfix Kraftstoff CSS @8bffc0c0ab, s-flotte-33 @4057f35358, datumfeld KraftstoffBuchhaltung @96b068e607 (il ne concerne que l'import DatumFeld, pas K-01).
- M1.ba-05 (même domaine) : au moment du rendu, un seul « pris » au bus (audit-knopf-ohne-grund), sans recouvrement.

## 4. NON COUVERT (aucun banc), avec le risque
1. **Fuhrpark, mois clos et répartition des coûts** : `kostenAnteil` est recalculé en direct. Modifier ou supprimer une Zuordnung, ou décocher Auto, sur un mois clos redistribue les coûts de ce mois entre chantiers. Aucun `monatsWache` sur les périodes.
2. **Fuhrpark, serveur trop large** : un profil Plan ou Verwaltung peut réécrire tout `state:fuhrpark` (coûts d'un mois clos, montants négatifs). Seul le client refuse.
3. **Fuhrpark, écritures partielles** : `tuevNeuEintragen` écrit le TÜV puis l'Ereignis, qui peut échouer. `fuehrerscheinSetzen` passe la RPC puis l'écriture KV, qui peut échouer.
4. **Fuhrpark, hors ligne** : seul le PV dit « Nicht gesendet ». Les autres gestes affichent ✓ même si l'écriture attend dans la file.
5. **bedarfGlocke.js:121** : `bedarfWochen()` est mémorisé sans dépendance de date (passage du dimanche au lundi). **FuhrparkWaechter** : les paliers TÜV ne sont recalculés que sur un changement de données, pas à minuit.
6. **tuevNeuEintragen** : aucune borne de date (une faute de frappe bloque le véhicule).
7. Pas de banc direct pour fahrzeugPositionTeilen, positionsMonat, autoZeilen, fahrzeugDesMa, fahrzeugVorschlaege, fahrzeugAndersBesetzt.
8. **Kraftstoff serveur** : aucun banc pglite pour belegPruefen, belegErgaenzen (trigger 152700 rejoué depuis le vrai client), les 7 portes de retour, la corbeille, les réglages. Doppelbeleg testé seulement par REST hors vue MA.
9. **lohnAbzug sur le mois suivant** : aucun banc serveur (parcours-053 *-schirm est mocké) : c'est ce qui a laissé passer W-01. `lohnabzugAblehnen` refuse aussi un mois clos côté client, alors que d6 accepte le changement de statut seul : la retenue ne peut être ni confirmée ni refusée.
10. **Kraftstoff, branches pures** : `buchhaltung.tagDer` et `wochenPrognose.tagDerAnfrage` avec une date au format d'écran (K-01), `kwLabel` au changement d'année (K-02), `fahrtenEinreichenFehler`, `plausiUmfeldAus`, `notizFuerMa`, `anfrageBetrag`, `buchPosten`, `ausgabenDerWoche`, `begruendungGilt`, `belegZurueckText`, ocr (`erkenne*`).
11. **pauschalKraftstoff.proBaustelle** : la part arrondie n'est pas répartie (10 € sur 3 Kästen = 9,99). Il manque 1 centime.
12. **fahrtenFreigabeFehler** : deux fois le même jour passent (accessible par l'API seulement ; texte « 2 Fahrten » faux).
13. **Écart possible JS/SQL sur les km** : `gesamtKm` arrondit au dixième, la RPC 20261024150000 ne le fait pas. Un centime d'écart est possible, non prouvé.
14. **Fahrgemeinschaft** :
    - la règle §4 « Simulation » ne se déclenche jamais (`e.unbestaetigt` n'est jamais produit, FahrgemeinschaftBereich.jsx:134) ;
    - « wieder aktivieren » ne revérifie ni le permis, ni le véhicule, ni l'actualité ;
    - « Fahrt anlegen », « Aussteigen » et « Bestätigen » sans `einmal` (toast trompeur au second clic) ;
    - `durchgefuehrtSetzen` ne vérifie pas le statut ;
    - sans banc : `fgKaskadeRefusMelden`, `h3ListeSicher`, `fahrtenNach`, `bestaetigungAufheben` sur un mois clos.
15. **Kraftstoff, petit écart d'affichage** : ausgabeRueckgabe.js:148 affiche « Geld zurück » avec le montant freigegeben. Non prouvé faux, puisque `rueckforderungBetrag` dépend du chemin de la Rückzahlung : à relire par le porteur.
16. **Anciens CORRIGÉE-SANS-BANC** (S152-2, S152-6, S012-8) : voir la section 5.

## 5. Anciens audits

### 5a. BUGS-947 (L07, L01/L16, L09) et REVUE-1111/fuhrpark
108 constats Flotte. **102 CORRIGÉE-PROUVÉE**, 3 CORRIGÉE-SANS-BANC, 2 ENCORE PRÉSENTE, 1 REJETÉE, 0 NON VÉRIFIABLE.
Bancs rejoués sur 32i, tous verts : `src/__tests__/bugs947/l07/` (16 fichiers, 217/217) ; `l16-routes-21-33`, `l16-routes-3-30-34-x18`, `lot9-cle-stable-et-cloture`, `relecture-oubli-d-etat-et-refus-muet`, `l16-vivants`, `S030-3` (84/84) ; `l09/S159-managementRepository`, `dateien/n436-…`, `agenten-app-kraftstoff-tag-im-monat-und-renvois`, `fuhrpark/agenten-responsive-fahrten` (61/61). Pour chaque correction, la marque `BUGS-947 <id>` est présente dans le code de 32i : les corrections de bugs947/integration y sont bien.

| Réf | État 32i | Banc ou preuve |
|---|---|---|
| JOSAN-V2-F17 ; S133-2 ; JOSAN-V2-L07, L08, L12 ; S131-4..7 ; S132-1..8 ; S133-3..7 | CORRIGÉE-PROUVÉE | bugs947/l07 : JOSAN-V2-F17, S133-2, S133-7-mois-cloture, S131-S132-ecrans-fg, S131-S133-low-fg, S132-6-S133-3 |
| S134-1..3, S135-1/2/4, S136-1..3/7/8, S137-1..3/6..8, S138-2..4/6/7 ; R1-27 | CORRIGÉE-PROUVÉE | bugs947/l07 : S136-S138-fuhrpark, S136-1-S137-waechter, S134-S136-fuhrpark-low, L07-RELAIS-du-droit |
| S145-1..3/5/8, S146-1..3/5..8, S147-1..3/5/7/8, S148-3/5..7, S149-1..3/5..8, S150-1/3/5 | CORRIGÉE-PROUVÉE | bugs947/l07 : S146-S150-ecrans-kraftstoff, S145-S150-ecrans-kraftstoff-low, L07-VERROUS-second-tour |
| S151-1/2/4/5/7/8, S152-1/3..5/7/8, S153-2/3/5 ; R1-26 | CORRIGÉE-PROUVÉE | bugs947/l07 : S151-S153-kraftstoff, S151-S153-kraftstoff-low |
| L16 A#21, A#34, A#41, A#56, X16 ; L01 S022-6, S012-7, S030-3 ; L09 S159-6 | CORRIGÉE-PROUVÉE | l16-routes-21-33, l16-routes-3-30-34-x18, l16-vivants, lot9-cle-stable-et-cloture, S030-3, agenten-app-kraftstoff-tag-im-monat-und-renvois, l09/S159-managementRepository, n436 |
| S152-2 (betragFinal NaN) | CORRIGÉE-SANS-BANC | kraftstoff/repository.js:1796 ; risque : un NaN reviendrait dans un solde sans banc rouge |
| S152-6 (ordre KV puis RPC) | CORRIGÉE-SANS-BANC | repository.js:2900-2925 ; risque : divergence silencieuse si l'ordre s'inverse |
| S012-8 (total € masqué si km = 0) | CORRIGÉE-SANS-BANC | App.jsx:12499 ; risque : « – » à la place du coût des demandes sans km |
| S134-7 (data-label) | REJETÉE | RAPPORT-L07 S134-7 ; styles.js:5339 `td[data-label]` |
| REVUE-1111 H3 | **ENCORE PRÉSENTE** | rechteKatalog.js:105 ; banc anciens-A41bis-H3 |
| A#41-bis (voisin de A#41) | **ENCORE PRÉSENTE** | App.jsx:12471 ; banc anciens-A41bis-H3 |

Hors Flotte (réfs envoyées à M2) : L08 S110-7, S111-3/5/6/7/8, S112-2/3/5/6/7 ; L13 S199-8, S200-1 ; S030-1, S099-2, S107-2, S117-1, S130-6, R2-28, R2-29 ; **REVUE-1111 H1 encore présent** (App.jsx:6310 « läuft in ${dl} Tagen ab »), H2 corrigé.

### 5b. Autres sources (AUDIT-*, TEST-ULTIME, TEST-FINAL, SIM5, VT2609, BUSINESS, PREUVES, inventaire)
61 constats Flotte relevés (AUDIT-FINDINGS, SICHERHEITSAUDIT, W4-SCHREIBMATRIX, TEST-ULTIME REGISTRE/RETEST/FRAGEN/INVARIANTS, TEST-FINAL, VT2609 app-befunde(-2)/offene-anker, GESAMT-K4, E3–E9, PREUVES-1111, inventaire-zero). Aucun constat Flotte ouvert dans BLOC27B, AUDIT-TRACEABILITY, ARCHITEKTUR-AUDIT, AUDIT-STATE, SIM5 (CONCORDE), E4, E5, E6, revue-1111, 03-AUTH-DROITS.
Bancs existants rejoués sur 32i, tous verts : 52 fichiers, 608 tests.

| Réf | État 32i | Banc ou preuve |
|---|---|---|
| AUDIT-FINDINGS P1-004, P1-010, P1-012 ; SICHERHEITSAUDIT §4.2 | CORRIGÉE-PROUVÉE | interaktion.invalidation-clefs, interaktion.fahrgemeinschaft-fahrzeug, fahrgemeinschaft/erkennung, kraftstoff/ocr-moteur-local |
| REGISTRE n53, n247, n470, n477, n478 ; RESULTATS n°108 ; RETEST n°237, 243, 245, 246, 249, 267, 333, 390, 332 ; Q13, Q15 (+INVARIANTS SINGLE_SOURCE), Q16 | CORRIGÉE-PROUVÉE | bancs n53, n247, n470, n477, n478, n108, n237, n243, n245, n246, n249, n267, n333, n390, n332, n344, n345, n347, n151 |
| VT2609 AB-28, AB-91, AB-99, AB-101 (magasin), AB-102, AB-105, AB-121 + OA-23, AB2-4 | CORRIGÉE-PROUVÉE | S145-S150-ecrans-kraftstoff-low, lot-g-455, audit-2710-8-zuordnung-eine-schlange, S151-S153-kraftstoff, agenten-axe-r15-a5…, ln/tankbeleg-vorschlag-freigeben-verwerfen, audit-fg-12/14 |
| GESAMT-K4 décision 22 ; E3 AUD-D10-306 ; E7 ; E8 ; E9 ; inventaire-zero 32d kf-ordnung | CORRIGÉE-PROUVÉE | c15-e23-bilanz04-hinweis (interrupteur AUS par défaut, état prod non lu), e3-fahrzeuge-aktueller-ma-pglite, e7-g6-013, e8-status-check-12-pglite, e9-g6-013 + e9-status-check-4-pglite, praefixliste |
| W4 « Default lesbar » state:fuelwk | CORRIGÉE-SANS-BANC | mesure MATRICE-RLS-1111.md:530 ; risque : l'écriture de fuelwk par un simple lecteur reviendrait sans banc rouge |
| AB-90 (FahrzeugVorschlag sans sperreFn) | CORRIGÉE-SANS-BANC | FuhrparkBereich.jsx:659 ; risque : écran non couvert (seule la fonction pure l'est) |
| AB-92, AB-93, AB2-2 | CORRIGÉE-SANS-BANC | fuhrpark/repository.js:1060, 645, 802 (preuve faite en scratch, banc non versé) ; risque : Verlauf vide ou cycle de panne non ouvert sans alerte |
| AB-94 (verrou mois clos schichtInfo « 07.10.26 ») | CORRIGÉE-SANS-BANC | kraftstoff/repository.js:296-332 `monatAus` ; risque : la même lecture fausse vit encore ailleurs (voir K-01) |
| AB-95, AB-96, AB-100, AB-104 (atténuée), AB2-1, AB2-8 ; PREUVES S-INDEX-12 | CORRIGÉE-SANS-BANC | LeitstandBelege.jsx:47/376/390, App.jsx:15044, LeitstandBelege.jsx:36, BaustellenPostfach.jsx:455, FuhrparkBereich.jsx:2132, FahrgemeinschaftBereich.jsx:586, kraftstoff/repository.js:422 ; risque : retour silencieux |
| **AB-60** lohnabzugVorschlagen sans garde de droit | **ENCORE PRÉSENTE** · MAJEURE (argent sur salaire) | kraftstoff/repository.js:1866 ; banc anciens-vt2609-flotte-rouges (AB-60) ; porteur M1.c-kraft (module) |
| **AB-98** « Materialbewegung storniert » pour une dette carburant | **ENCORE PRÉSENTE** · MINEURE | verlauf/aktionen.js:1202 ; banc idem |
| **AB-124** Beleg direct du Postfach sans nom | **ENCORE PRÉSENTE** · MINEURE | dateien/logic.js:309 ; banc idem |
| **AB-122** fichier Tankbeleg retiré au LN sans retour | **ENCORE PRÉSENTE** · MAJEURE (pièce d'argent perdue de vue) | ln/managementRepository.js:1063-1093 ; banc source (esquisse) idem |
| **AB2-3** registre §23b FG sans garde de droit au magasin | **ENCORE PRÉSENTE** · MAJEURE | fahrgemeinschaft/repository.js:778, 874, 1186… ; banc anciens-vt2609-flotte-rouges-fg |
| **AB2-6** cas FG clarifié hors des 8 derniers non réouvrable | **ENCORE PRÉSENTE** · MINEURE | FgProbleme.jsx:101 ; banc source (esquisse) |
| **AB-97** Map des pertes : la dernière l'emporte | **ENCORE PRÉSENTE** (latente) · MINEURE | LeitstandBelege.jsx:451 ; NON COUVERT (banc de rendu à écrire) |
| **AB-106** double lecture du Leitstand | **ENCORE PRÉSENTE** (classe D) · MINEURE | KraftstoffAbweichungen.jsx:18 ; sans enjeu chiffré, pas de banc |
| **AB-11 (part FG)** le MA ne voit pas son signalement | **ENCORE PRÉSENTE** · MINEURE | App.jsx:20199-20216 ; NON COUVERT (banc de rendu) ; porteur A.chef-uniques |
| **AB2-0** le MA ne relit ni sa panne ni sa demande de véhicule | **ENCORE PRÉSENTE** · MINEURE | App.jsx:20339 MaFahrzeugPanel ; NON COUVERT ; porteur A.chef-uniques |
| **AB2-5** cloche « conflit carburant » automatique au lieu d'un bouton | **ENCORE PRÉSENTE** (écart fiche ↔ écran, à trancher) | FgNichtOptimiert.jsx:17-26 |
| W4 state:fahrgemeinschaften ; GESAMT-K4 §6a ; AB-103 ; TF-086 | VOULUE | W4-SCHREIBMATRIX-LUECKEN.md:63 ; K1E-03 (b) ; défaut du document ; deux registres voulus |
| RETEST l.237 (TÜV expiré muet sur les écrans comptables) | VOULUE (réserve) | motif n°331, attend le propriétaire |
| RETEST l.60 ; RETEST l.7 ⓐ ; AB2-7 | REJETÉE | RETEST-QUEUE l.60 « prémisse réfutée » ; texte de démo (repository.js:1829) ; « sans conséquence » |
| RETEST l.238 (TÜV expiré FG/Kraftstoff à l'écran) | NON VÉRIFIABLE ICI | preuve d'écran en prod demandée |
| inventaire-zero 32d datumfeld KraftstoffBuchhaltung | CONNUE | @96b068e607, agenten-datumfeld vert |

Compte 5b : CORRIGÉE-PROUVÉE 36 · CORRIGÉE-SANS-BANC 13 · ENCORE PRÉSENTE 11 · REJETÉE/VOULUE 8 · NON VÉRIFIABLE 1 · CONNUE 1 (total 70 lignes de constat ; 61 réfs distinctes, certaines comptent plusieurs constats).
Point d'attention : AB-101, le magasin refuse, mais LeitstandRueckzahlungen.jsx:242-245 montre « Zurückgezahlt » / « Mit Lohn » à des profils qui seront refusés.
Hors Flotte (réfs envoyées à M2) : AUDIT-FINDINGS JOSAN-P1-001, P0-003 ; REGISTRE n92, n89, n251, n244 ; FRAGEN Q7 ; RETEST l.18, 19, 23, 49, 86, 88, 96, 153, 173, 186, 189, 200, 209, 216, 217, 231, 250, 251 ; VT2609 AB-9, AB-11 (part Unterkunft), AB-22, AB-30, AB-70, OA-9, OA-24 ; W4 « Demo laden » (App.jsx:3393) ; GESAMT-K4 G39, G41, G45 ; PREUVES S-INDEX-05 à 11, 13, 14.

### Compte total des anciens audits (5a + 5b)
CORRIGÉE-PROUVÉE 138 · CORRIGÉE-SANS-BANC 16 · ENCORE PRÉSENTE 13 · REJETÉE/VOULUE 9 · NON VÉRIFIABLE 1 · CONNUE 1 — **178 constats lus**.

## 6. Point d'arrêt
Fini. Tous les bancs du dossier `src/__tests__/audit-flotte-1111/` sont rouges sur 32i : 38 cas rouges, plus 3 témoins verts dans les bancs FG (15 fichiers).
FAUTES envoyées au bus pendant l'audit : K-01, W-04, G-01 + G-02, BLOQUANT TERRAIN W-03 et R-01. Le reste est envoyé au bus à la fin, porteur par porteur (section 7).
Rien n'a été corrigé, aucun fichier unique (App.jsx, styles.js, roles.js), aucune migration et aucun fichier BEWEIS/drehbuch n'ont été touchés.

## 7. Envois au bus (RENDU « FAUTE », copie A et M2)
| Porteur | Fautes |
|---|---|
| M1.c-kraft (module kraftstoff) | K-01 (envoyé tôt), K-02..K-07, AB-60 ; AB-98 (verlauf), AB-124 (dateien), AB-122 (ln) pour routage |
| M2.chef-serveur-2 | W-04 (envoyé tôt), W-03 et R-01 (BLOQUANT TERRAIN, envoyés tôt), W-01, W-02 |
| M1.c-flotte (fuhrpark, fahrgemeinschaft, rev-fahrgemeinschaft) | G-01/G-02 (envoyés tôt, copie A.chef-train), G-04..G-07, R-02..R-06, AB2-3, AB2-6 |
| A.chef-lib | F-01, F-02, H3 |
| A.chef-uniques | A#41-bis, AB-11 (part FG), AB2-0 |
| M2 | réfs hors Flotte (5a, 5b) ; REVUE-1111 H1 encore présent |
