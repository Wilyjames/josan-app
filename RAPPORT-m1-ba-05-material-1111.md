# RAPPORT — M1.ba-05 · audit métier « matériel et flotte » — branche `m1/ba-05-material-1111`

Base : `origin/coord/train-ecrans-5` @c15b37dde7 (express 32i, en prod). Coordinateur : M1. Ordre : `m1/ba-ordres-1111:ordres-ba/ORDRE-M1.ba-05.md`.
Domaine : Material, Mietmaterial, Kraftstoff, Fuhrpark, Fahrgemeinschaft. Modules : `src/modules/{material,kraftstoff,fuhrpark,fahrgemeinschaft}`.

## 0. Ce qui existait déjà (NE RIEN REFAIRE) — cité, pas refait
- **Material / Mietmaterial** : revue complète M1.c-material (`RAPPORT-m1-c-material-1111.md`, wagons 1–7 fondus) ; décision Mietmaterial (i) Kaution aux profils d'argent, (ii) le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui, (iii) « Baustelle nicht (mehr) im Plan » — codées (`mieteKaution.js`, `mieteEnde.js`). Branche **vivante** `m1/c-material-fix-1111` (34 commits, dernière 22:06Z) : touche 20 fichiers du module (logic, repository, hooks, bewegung, MaterialAktionSheet, MaBereich, Miete, Verfolgung, WocheRecap…) → **je n'écris dans aucun de ces fichiers** ; toute faute qui y tombe est routée à M1.c-material.
- **Kraftstoff** : M1.c-kraft (hotfix K-PROGNOSE, Buchhaltung, wagon 32) ; `m1/c-kraft-knopf-1111` vivante (KraftstoffBuchhaltung.jsx, Wochenprognose.jsx) → non touchés.
- **Fuhrpark** : `RAPPORT-a-rev-fuhrpark-1111.md` (11 écrans à 390/820/1440 propres, P023-D1, P039-1/2, F-BEDARF 1–3 fondus).
- **Fahrgemeinschaft** : `a/rev-fahrgemeinschaft-1111` vivante (15 commits, non fondue : FahrgemeinschaftBereich, FgProbleme, FgVorschlaege, kaskadeRefus, logic, repository) → non touchés ; P039-6 gelé là-bas.
- **Audits parallèles en lecture seule** (M2) : `m2/audit-flotte-1111` (F-01/F-02 `calcFuelWeek` : Treffpunkt ignoré, Verbrauch vide → 0 €, banc rouge posé) et `m2/audit-material-1111` (squelette). Non refaits ici.
- Couverture calculée `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (22:21) : 4 règles sans preuve, dont **3 dans mon domaine** : 523, 525, 554.

## 1. Tableau d'audit — EXIGENCE → écran → verdict

Profils : MA = Mitarbeiter, KF = Kraftstoff, FP = Fuhrpark, MAT = Materialwirtschaft, EL = Einsatzleitung/Dispo, FG = Fahrgemeinschaft, GF/Admin.

| # Wortlaut | Exigence (citation courte) | Profil | Écran / code | Verdict |
|---|---|---|---|---|
| l.10 | « menu dedié au anfrage du carburant… choisir le schicht… adresse de départ » | MA | `kraftstoff/components/KraftstoffAnfrage.jsx:70` | OK |
| (118) | Besonderheit : le MA met aussi sa Startadresse | MA | `KraftstoffAnfrage.jsx:70`, `startVorschlag.js` (V-12) | OK |
| (120) | choisir LIBREMENT son véhicule | MA | `KraftstoffAnfrage.jsx:937` | OK |
| l.40 | Tankbeleg manquant : rappels, PAS de blocage | KF | `kraftstoff/logic.js:814` (étages), `erinnerungRuf.js` | OK |
| l.41 | OCR = Vorschlag validé | KF | `kraftstoff/ocr.js:6` | OK |
| l.54/56 | récap des MA mit Auto, filtre Tag/Woche/Monat, chaque Anfrage → Tankbeleg | KF | `MitAutoRecap.jsx:5` | OK |
| (111) / (34) | Zuordnung Tankbeleg ↔ chantier, manuelle ou Vorschlag de la Schicht, **jamais définitive sans un homme** | KF | `LeitstandZuordnung.jsx:30` | **FAUX → corrigé (F-01)** : sans Vorschlag, `kaesten[0]` était présélectionné ; un clic rattachait l'argent à un chantier que personne n'avait choisi |
| l.131 / (139) | Zuordnung du Tankbeleg **dans un Leistungszeitraum** et **selon l'A-Nummer** | KF | `LeitstandZuordnung.jsx` (choix d'un Kasten + note, pas de von/bis ni A-Nr.) ; le Baustellen-Postfach (`dateien`) a l'Einsatzzeitraum, en texte de note | **INCOMPLET** — exige un champ von/bis dans le sidecar `state:tankbelegzuordnung` (signature `onZuordnen` câblée dans App.jsx) → routé à A (§4) |
| l.94/96 | plusieurs Tankbelege par Kasten avec note ; visibles dans le Baustellenkasten | KF/EL | `LeitstandZuordnung` (note), `kraftstoff/logic.js:1435` (agrégat Kasten) | OK |
| (8) l.205 | Rückzahlung si Schicht storniert / Ausfall / pas allé | KF | `kraftstoff/logic.js:1812` | OK |
| (24) | la différence du Tankbeleg se solde | KF | `kraftstoff/logic.js:626` `saldoAus` | OK |
| (25) | conversation autour du Tankbeleg visible et répondable | KF/MA | `TransaktionsChat.jsx:125` | OK |
| (29) | **le Kraftstoff-Manager a un endroit où il entre l'adresse précise de chaque Baustelle** | KF | **l'écran EXISTE** : `src/legacy/App.jsx` KraftstoffView, onglet « adressen » (je l'avais manqué en ne cherchant que dans le module) ; express 32k le verrouille sans le droit `baustellen.adresse_bearbeiten`, que le rôle `kraftstoff` n'a pas (`src/lib/rechteKatalog.js:136`) | **INCOMPLET (droit)** → E-03 RETIRÉ (revert, doublon) ; seul le droit est routé à A (§4) |
| (416)/(419) | estimation par semaine et par MA, défalcation, seuil | KF/MA | `VerbrauchWoche.jsx:42`, `VerbrauchMeineWoche.jsx:2`, `Wochenprognose.jsx` | OK (voir F-01/F-02 de M2.audit-flotte pour `calcFuelWeek`) |
| (523) ① | dossier par MA, archive par KW, semaine passée **figée** | KF | `KraftstoffBuchhaltung.jsx:25` (par semaine × MA, période réglable, CSV) — calculé à la lecture, rien n'est figé | **INCOMPLET** — « figée » exige une écriture (archive) : non posé, à décider (écriture serveur, compte A) |
| (523) ② | Verbrauch l/100 km par véhicule, prioritaire | FP/KF | `fuhrpark/logic.js:240` | OK |
| (523) ③ | **Kraftstoffpostfach** | KF | n'existait pas (ABDECKUNG : « sans preuve ») | **MANQUANT → construit (E-01)** : onglet « 📥 Postfach » |
| (525) | **Material-Postfach** (chaque profil a son Postfach) | MAT | n'existait pas | **MANQUANT → construit (E-02)** : bloc replié en tête du module |
| (525) | Mein Postfach du MA (Kraftstoff + Material réunis) | MA | absent | **MANQUANT** — hors de mes modules (coque MA, `src/ma`) → signalé à M1/ba-01 |
| (1) | Führerschein-DB, contrôle avant Zuordnung | FP | `fuhrpark/logic.js:877-938` | OK |
| (2)(6) | Übergabe/Abgabe-Protokoll, upload à la Zuordnung | FP | `FuhrparkBereich.jsx:1030` `DOK_ARTEN`, `FahrzeugProtokollSheet.jsx` | OK |
| (5) | Fahrzeug-QR self-service | MA/FP | `FuhrparkBereich.jsx:1348`, `src/lib/qr.js:92` | OK |
| (7)(9) | Fahrzeugpostfach ; menus principaux Protokolle/Postfach/Führerscheine | FP | menu `fzprotokoll`, `fzpostfach`, `fzfuehrerschein` (mesuré au navigateur) | OK |
| (10) | Fahrzeug-Anfrage du MA | MA/FP | `FuhrparkBereich.jsx:1271`, `fuhrpark/repository.js` | OK |
| (11) | le planner voit Führerschein / Privat / Firmenwagen / verfügbar | EL | `src/legacy/App.jsx:7519`, `FahrzeugBedarf.jsx:43` | OK |
| (13) | ADAC par véhicule | FP | `FuhrparkBereich.jsx` (M6), menu `fzadac` | OK |
| l.126 | Zuordnung Fahrzeug↔MA sur période von→bis | FP | `fuhrpark/logic.js:445` | OK |
| (23) | Kraftstoff : Fuhrpark complet en LECTURE | KF | menus `fzliste…fzkosten` présents pour KF (mesuré) ; `WartungTab nurLesen` `FuhrparkBereich.jsx:1534` | OK |
| l.76/78/124 | Fuhrpark = profil à part, menus détaillés, rien de Fuhrpark dans Kraftstoff | FP | 11 menus `fz*` | OK |
| l.60/68 | material du chantier écrit par l'EL dans le Kasten ; MAT lit le Wochenplan | EL/MAT | `material/logic.js:2747` | OK |
| l.128-130 | pas de Kraftstoffkosten dans Material ; PSA = Verwaltung | MAT | (aucune carte Kraftstoff au module, mesuré) | OK |
| l.137 / (555) | Bestandsradar = inventaire réel ; unités | MAT | `radarPlan.js:3`, `lagerBedarf.js:180` ; unités : wagons §17 c-material | OK |
| 524 + décision M1 | Mietmaterial : prix, durée, retour, Kaution, fin de Baustelle | MAT | `MaterialMiete.jsx:44`, `mieteKaution.js:54`, `mieteEnde.js:41` | OK (c-material) |
| (554) | la Schicht du MA dit le statut matériel du jour + unité | MA | lib/MA (hors modules) | hors périmètre → ba-01 |
| (113) | Fahrgemeinschaft intelligente + impact Unterkunft | FG | `fahrgemeinschaft/logic.js:43`, `FgSzenarien.jsx:84` | OK |
| (34) FG | Vorschlag bestätigt par l'homme | FG | `FgVorschlaege.jsx:174` | OK (rev-fahrgemeinschaft vivante) |

## 2. Erreurs vues — balayage au navigateur, local seulement
Méthode : `vite build` (Supabase factice `https://bank.supabase.co`), monde PGlite de la boot-bank (`scripts/r33/boot-bank/welt.mjs`, toutes les migrations, RLS par compte), Chromium, réseau coupé hors 127.0.0.1 et compté. Script : scratchpad `sweep/` (non commité). Profils : material, kraftstoff, fuhrpark, fahrgemeinschaft, einsatzleiter, master, teamleiter, lohn, chefin, verwaltung ; 390×844, 820×1180, 1440×900 ; chaque menu du domaine, chaque Bereich, chaque Reiter (`role=tab`). Relevé : erreurs console, erreurs de page, requêtes ≥ 400, appels hors réseau, débordement horizontal, dates ISO à l'écran, `undefined/NaN/null`, écran vide, temps.

Résultats (chiffres : **810 mesures**, 30 connexions, 10 profils × 3 largeurs) :
- **0** erreur de page, **0** requête en échec, **0** débordement horizontal, **0** date ISO, **0** `undefined/NaN`, **0** écran blanc sur les écrans du domaine.
- Connexion → premier écran : 3,3 s à 5,6 s ; ouverture d'un menu ou d'un Reiter : médiane 1,2 s, max 2,1 s (attente fixe du banc comprise).
- Kraftstoff en lecture sur le Fuhrpark (23) : sous le `fieldset disabled`, seules restent actives les cases de recherche/filtre (mesuré sur les 10 vues `fz*`).
- Les deux Postfächer neufs : ouverts au navigateur (matériel semé : Rückgabe en Prüfung, article sous Mindest, location échue avec Kaution 300 €) à 390 et 1440 : 0 débordement, 0 erreur ; « → Mietmaterial » ouvre bien le Reiter.
- **Constat Kraftstoff** : les Reiter Verbrauch / Navigation / Bericht géocodent les domiciles des MA en direct depuis le navigateur (nominatim.openstreetmap.org, photon.komoot.io) — 3 requêtes par adresse et par passage, ré-émises à chaque changement de Reiter quand elles échouent (variantes « Musterweg 5, Flörsheim-Dalsh » / « Musterweg 5 Flörsheim-Dalsheim »). Hors ligne, rien ne casse (les cases disent « nicht berechnet »). Non corrigé : c'est la chaîne de la maison (`lib/geo.js`, compte A) ; signalé à A (pas de cache négatif, adresses de domicile envoyées à un tiers).
- Limite : le monde de banc porte peu de données Material/Kraftstoff ; les collisions entre deux utilisateurs n'ont pas été jouées au navigateur.

## 3. Fautes trouvées / corrigées / routées
| id | gravité | fichier | défaut | état | banc |
|---|---|---|---|---|---|
| F-01 | MAJEUR (argent) | `kraftstoff/components/LeitstandZuordnung.jsx:55` | sans Zuordnung ni Vorschlag, `kaesten[0]` présélectionné → un clic rattache le Tankbeleg à un chantier non choisi (classe 523 ② / 524 ②) | **corrigé** : `zuordnungVorwahl.js`, ligne « Baustellenkasten wählen … », bouton fermé avec motif | `ba05-zuordnung-ohne-vorschlag-keine-vorwahl` 4 (rouge avant : module absent) |
| E-01 | écran manquant | — | Kraftstoff-Postfach (523 ③) | **construit** : `kraftstoffPostfach.js`, `KraftstoffPostfach.jsx`, Reiter « Postfach » (Bereich « Anfragen & Ausgabe ») | `ba05-kraftstoff-postfach` 4 (rouge avant) ; `kraftstoff-bereiche` : SEGS + postfach (règle exacte gardée) |
| E-02 | écran manquant | — | Material-Postfach (525) | **construit** : `materialPostfach.js`, `MaterialPostfach.jsx`, monté par `MaterialModulKopf.jsx` | `ba05-material-postfach` 5 (rouge avant) |
| E-03 | — | `kraftstoff/components/KraftstoffLeitstand.jsx` | panneau d'adresses posé sous Einstellungen | **RETIRÉ par revert** : l'écran Kraftstoff › Adressen existe déjà dans App.jsx ; il manque seulement le droit | banc retiré avec |
| R-01 | INCOMPLET | sidecar `state:tankbelegzuordnung` / App.jsx | Tankbeleg-Zuordnung sans Leistungszeitraum ni A-Nummer (131, 139) | **routé à A** | — |
| R-02 | INCOMPLET | — | semaines Kraftstoff figées par MA (523 ①) | **routé à A** (écriture d'archive) | — |
| R-03 | constat | `src/lib/geo.js` | géocodage externe ré-émis à chaque Reiter, pas de cache négatif | **signalé à A** | — |
| R-04 | MANQUANT | `src/ma` | « Mein Postfach » du MA (525) | **signalé à M1 (ba-01)** | — |
| K-01 | MAJEUR (argent) | `kraftstoff/buchhaltung.js:23`, `wochenPrognose.js:217` | `new Date(schichtInfo.datum)` sur « 07.10.26 » : mois/jour inversés ou Invalid → Buchhaltung et CSV perdent les demandes liées à une Schicht, faux « doppelt » (faute de M2.audit-flotte) | **corrigé** : `anfrageZeitpunkt` | `ba05-m2-k01-k07` (banc de M2 repris sans `.rouge`) 10 rouges → 10/10 |
| K-02 | mineur | `kraftstoff/meineWoche.js:37` | KW fausse au changement d'année | **corrigé** | idem |
| K-03 | mineur | `kraftstoff/logic.js` `mitAutoRecap` | « Beleg fehlt » sans les gardes de `belegFehlt` (0 €, Belegverlust) | **corrigé** : `belegJagdGeschlossen` | idem |
| K-04 / K-05 | mineur | `plausibilitaet.js:316`, `doppelbeleg.js` | jour coupé en UTC | **corrigé** (jour de Berlin) | idem |
| K-06 | mineur | `kraftstoff/logic.js:850` | `jetzt` non transmis | **corrigé** | idem |
| K-07 | mineur | `kraftstoff/logic.js:697` | OCR prend « BAR 100 » au lieu de « SUMME 69,45 » | **corrigé** (lignes de paiement écartées) | idem |
| R-02 | MAJEUR (interdiction de rouler) | `fuhrpark/repository.js:498` | prolonger une période au-delà du TÜV passait | **corrigé** (allongement seulement ; rendre la voiture passe toujours) | `ba05-m2-r02-r06` 5 rouges → 7/7 |
| R-03 | mineur | `fuhrpark/effizienz.js:107` | jours 1–6 du mois : tout véhicule « erst N Tage im Bestand » | **corrigé** (`neuImMonat`) | idem |
| R-04 | mineur | `fuhrpark/logic.js` `meinFahrzeug` | tri par `ts` ≠ `letztesProtokoll` : le MA garde une voiture rendue | **corrigé** | idem |
| R-05 | mineur | `fuhrpark/planBedarf.js:246` | semaine en cours jugée au dimanche (TÜV « abgelaufen » à tort) | **corrigé** (aujourd'hui) | idem |
| R-06 | mineur | `fuhrpark/repository.js:828`, `panneStatusSetzen` | prime / coût de panne négatifs acceptés par la porte | **corrigé** | idem (dents prouvées) |
| F-02 | MAJEUR (interdiction de rouler) | `fuhrpark/tuevNeu.js` | nouveau TÜV sans borne : « 2017 » pour « 2027 » interdisait aussitôt le véhicule (NON COUVERT n°6 de M2) | **corrigé** : ni passé, ni > 3 ans | `ba05-tuev-neu-grenzen` 2 rouges → 3/3 |
| F-03 | mineur | `fuhrpark/bedarfGlocke.js:19`, `components/FuhrparkWaechter.jsx:104` | cloches TÜV / besoin véhicule figées au jour d'ouverture de l'onglet (NON COUVERT n°5) | **corrigé** : `tagesTakt.js` (`useBerlinTag`), Waechter gardé à 107 lignes | `ba05-tagestakt` 1 rouge → 3/3 |
| F-04 | MAJEUR (argent) | `kraftstoff/logic.js:2232` | Freigabe : le même jour deux fois passait (NON COUVERT n°12) | **corrigé** | `ba05-freigabe-ohne-doppelten-tag` 1 rouge → 2/2 |
| R-05 | constat | `src/legacy/App.jsx:11088` | part pauschal par Kasten arrondie, reste non réparti (1 ct, NON COUVERT n°11) | **signalé à A** (App.jsx) | — |
| — | — | — | G-01…G-07 (fahrgemeinschaft) : fichiers de `a/rev-fahrgemeinschaft-1111` vivante ; F-01/F-02 (`src/lib/geld.js`) ; W-01…W-04, R-01 (serveur) | **non pris** (porteurs nommés par M2) | — |

## 4. Pour A (texte, non écrit par moi)
**Clause 29** — le patch App.jsx:15059 de mon WAGON 1 est ANNULÉ (l'écran Kraftstoff › Adressen existe dans KraftstoffView ; mon panneau était un doublon, retiré). Reste la décision de droit : Wortlaut 29 veut que le Kraftstoff-Manager SAISISSE ces adresses ; aujourd'hui `baustellen.adresse_bearbeiten` (`src/lib/rechteKatalog.js:136`) ne liste pas `kraftstoff` et l'express 32k verrouille donc le champ (« 🔒 Nur lesen »). Proposition : ajouter `"kraftstoff"` aux rôles par défaut + la porte serveur (20261031146100) par migration neuve — droit AJOUTÉ, sans interrupteur. Je peux l'écrire dans ma plage si A le veut.

## 5. Migrations / interrupteurs
Aucune migration (plage 20261111418400–418499 intacte). Aucun interrupteur.

## 6. Bancs (codes nus)
| quand | commande | résultat |
|---|---|---|
| F-01 avant | `npx vitest run …/ba05-zuordnung-ohne-vorschlag-keine-vorwahl.test.js` | 1 fichier rouge (module absent) |
| F-01 après | idem | 4/4, exit 0 |
| E-01 avant / après | `…/ba05-kraftstoff-postfach.test.js` | rouge (module absent) → 4/4 |
| E-01+F-01 | `npx vitest run src/modules/kraftstoff` | 150 fichiers, 1437 tests, 0 rouge |
| E-01+F-01 | 12 bancs voisins (ln, unterkunft, ext15, lauf4, audit-g3, corr-g3, sim5, audit-entscheid, r355, bugs947) + `src/__tests__/design.*` + `design-0311` | 26 fichiers, 627 tests, 0 rouge |
| E-02 avant / après | `…/ba05-material-postfach.test.js` | rouge → 5/5 |
| E-02 | `npx vitest run src/modules/material` + 2 voisins + `design.klassen-existieren` | 157 fichiers, 1723 tests, 0 rouge |
| E-03 avant / après | `…/ba05-kraftstoff-baustellen-adressen.test.js` | 2 rouges → 2/2 |
| K-01…K-07 | `TZ=Europe/Berlin npx vitest run …/ba05-m2-k01-k07.test.js` | 10 rouges → 10/10 |
| K | `npx vitest run src/modules/kraftstoff` + 56 voisins | 208 fichiers, 2212 tests, 0 rouge |
| R-02…R-06 | `npx vitest run …/ba05-m2-r02-r06.test.js` | 5 rouges → 7/7 ; garde panne retirée → 1 rouge (dents) |
| R | `npx vitest run src/modules/fuhrpark` + 109 voisins | 187 fichiers, 2685 tests, 0 rouge |
| merge 32j | ba05-* + kraftstoff-bereiche + fuhrpark | 82 / 806, 0 |
| F-02/F-03/F-04 | bancs ba05-tuev-neu-grenzen, ba05-tagestakt, ba05-freigabe-ohne-doppelten-tag | rouges → 3/3, 3/3, 2/2 |
| F-03 | voisins FuhrparkWaechter/bedarfGlocke (dont k3-fuhrpark-mittel-09 zeilenneutral) | 23 / 549, 0 |
| F | `npx vitest run src/modules/fuhrpark src/__tests__/bugs947/l07` | 96 / 1018, 0 |
| build | `vite build` | exit 0 |
| eslint | fichiers touchés | exit 0 |

## 7. Cycle 22:40Z → (liste de M1)
**Abandon (double prise, M1 22:40Z)** : A7 / W-03 / R-01 appartiennent à M2.chef-serveur-2. Travail déplacé sur `m1/ba-05-a7w03r01-abandon-1111` @a2b0d5f2fc (migrations 20261111418400/410/420 et bancs). Revert sur cette branche. Wagon express …td3w annulé. M2.chef-serveur-2, M2 et A prévenus.

### 7.1 Point 1 — la demande de carburant de bout en bout (navigateur local, monde PGlite boot-bank)
| étape | joué | résultat |
|---|---|---|
| MA › Tank › Neue Anfrage, Schicht non confirmée | 390 px | refus voulu (Bloc 17) ; **E2E-1** « Zur Bestätigung » menait à KW 44 « vorbei », sans bouton ; **E2E-2** « Weiter » remplaçait la raison par « Bitte Schicht wählen. » |
| MA confirme dans le Plan, revient sur Tank | 390 px | **E2E-3** toujours « nicht bestätigt » (cache 30 s de `useMeineSchichten`) |
| assistant ① → ⑤, envoi | 390 px | KA-1 `eingereicht` dans `state:fuelreq` ; **E2E-4** récap « Berechnung folgt (offline eingereicht) » alors qu'on est en ligne (route non trouvée) |
| Disposition (kraftstoff) › Leitstand › Anfragen › Annehmen 25,50 € + Notiz | 1440 px | `angenommen`, transaction écrite, question « Anfrage freigeben? » avant l'argent |
| MA › Beleg senden (photo + 24,90 € + km) | 390 px | `beleg_erhalten`, écart −0,60 € au compte (posé à l'envoi, corrigé à la Prüfung, voulu) |
| Büro › Belege & Geld › Beleg öffnen › Eingabe behalten | 1440 px | Beleg `geprueft`, Anfrage `abgeschlossen` |
| MA hors ligne : envoi | 390 px, réseau coupé au harnais | écriture en file, base vide ; **E2E-5** toast « Anfrage gesendet — die Disposition prüft » et « Meine Anfragen 0 » |
| reconnexion | — | `eingereicht` en base, un seul exemplaire |

Corrigé (banc rouge → vert) : E2E-1/2 `bestaetigungsZiel.js` (ba05-bestaetigungs-ziel 2 → 8/8) ; E2E-3 `refetchOnMount: "always"` (même banc) ; E2E-4 `kmOffen.js` (ba05-km-offen-text 1 → 4/4) ; E2E-5 `offlineWartend.js` (quittance vraie + demande en file visible, `useSyncExternalStore`) (ba05-offline-wartend 3 → 8/8). Commits f494f7eafe, 1e9e00682b.
Constats non corrigés : la fiche STOCKÉE d'une demande sans km dit « offline eingereicht » au Leitstand et chez le MA (texte figé par `lauf4/banc-leser-antr-kraftstoff`, autre porteur) ; la puce « wartet auf Netz » manque dans `maB3/TankMa.jsx` (porteur rev-mab3) ; la couche KV tente un INSERT direct quand `state:fuelreq` n'existe pas (403 RLS puis RPC) : bruit en monde vierge, signalé à A.

### 7.2 Point 4 — KRAFTSTOFF
| id | état | banc |
|---|---|---|
| AB-60 `lohnabzugVorschlagen` sans garde | **corrigé** : `entscheidungsRechtFehler` + relais `entscheidung` du hook + l'écran passe rôle/surcharge | ba05-ab60 2 → 4/4 ; banc M2 anciens-vt2609 AB-60 vert ; L07-RELAIS (rouge entre d20a54d62b et 1e9e00682b) vert |
| AB-98 libellé `bewegung_storniert` | **corrigé** : « Kraftstoff-Kontobewegung storniert » | ba05-ab98 2 → 2/2 |
| periodenKey (fuseau machine) | **déjà corrigé** (logic.js:1063 passe par `berlinTag`) — vérifié sous TZ Los_Angeles / Tokyo / UTC : jour, semaine, mois berlinois | — |
| INVARIANTS l.173 compte orphelin | **corrigé** : `saldenListe` nomme par les Stammdaten, `verwaist` + puce « nicht in den Stammdaten » | ba05-konto-verwaist 3 → 4/4 |

### 7.3 Hors liste
- 3 bancs fuhrpark posaient « aujourd'hui » en UTC : rouges chaque nuit 23–24 Z contre le jour berlinois du dépôt. Corrigés (981dbd2433).
- Reçu de A.chef-uniques : AB-11/AB2-0 (lecture « mes signalements » FG/Fuhrpark côté dépôt, droit serveur prouvé), pris.

### 7.4 Bancs de ce cycle
| quand | commande | résultat |
|---|---|---|
| après E2E-1…4 | kraftstoff + 14 voisins KraftstoffAnfrage | 182 / 2199, 0 |
| après AB-60/98 + offline | kraftstoff + maB3 + verlauf + 241 voisins | 450 / 5865, 0 |
| après merge a6d314d568 | kraftstoff + fuhrpark + material + FG | 442 fichiers, 3 rouges (minuit UTC) → corrigés → verts |
| après l.173 | kraftstoff + 63 voisins | 221 / 2677, 0 |
| eslint | fichiers touchés | 0 |

## 8. POINT D'ARRÊT
- Poussé : `m1/ba-05-material-1111` @c82338057b (contient train-ecrans-5 a6d314d568). WAGON …5qxs à A (E2E 1–4, AB-60, AB-98, minuit fuhrpark).
- À faire, dans l'ordre : WAGON (offline + l.173) ; point 2 MATERIAL (22 fautes de M2, MAJEURES d'abord, bancs `material/__tests__/audit-1111-material-a…e` sur m2/audit-material-1111), puis les 9 anciennes ; point 3 FAHRGEMEINSCHAFT (vérifier d'abord que `a/rev-fahrgemeinschaft-1111` n'a plus de fenêtre vivante) ; AB-11/AB2-0 ; FAUTE TankMa au porteur maB3.
- Note : le trailer de f494f7eafe porte par erreur l'id de session de M1 (pas réécrit : pas de force-push).
