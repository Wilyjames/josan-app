# V2 · Rapport T-B — L4 Recherche par objectif (jumeau inversé)

Branche `reprise/v2-t-b-1216` (base `reprise/v2-socle-1216` + kern de R-A fusionné). Dossier `src/modules/v2/ziel/`. Clé `concept:v2_ziel_1216`, livrée **AUS**.

Lignes lues : 1800/1800 (concept V2 en entier, par tranches de 200). CONTRAT.md lu en entier (103 lignes). `docs/sync/SYNC-AUTRE-COMPTE.md` lu sur `origin/reprise/sync-autre-compte`.

## ADAPTATION

| Ce que dit le concept | Ce que l'app a vraiment (fichier:ligne) | Ce qu'on fait |
|---|---|---|
| 8.1 Mandat (objectif, engagements protégés, leviers, contraintes, robustesse, destinataires) | Aucun objet « mandat » dans l'app. Le comparateur prend une seule hypothèse à la fois (`reglerPremium/VergleichPremium.jsx:216` → `neueBaustelleSimulieren`). | `mandat.js` lit les 6 champs. Une valeur manquante devient une **hypothèse visible** (`annahmen`) ou une **question ciblée** (`fragen`). Aucun stockage. |
| 7.2 / 7.6 Affectation commune, retour sur un choix temporaire | `lib/zwilling/machbarkeit.js:328` (contrôle par bloc), `projektierung/besetzungVorschlag.js:123`, `einsatzsteuerung/wochePruefen.js`. **Les trois importent supabase de façon transitive** (vérifié avec `kern/__tests__/reinheit.js` : `lib/rechte.js`, `lib/arbzgSchreiben.js`). | Le moteur pur ne peut pas les importer (CONTRAT §1). `suche.js` fait une recherche exhaustive avec retour arrière, sur des slots (poste, véhicule, nuitée, unité). Les règles métier détaillées entrent par `pruefer` (interface R-B/R-C, ci-dessous). C'est la raison du recalcul. |
| 7.7 Nouveau chantier, date négociable, jours dispersés | `q2/neueBaustelle.js:25` (`freieTage` cumule les jours libres) et `q2/neueBaustellePaar.js:29` (`teamFenster`, sous `hotfix:neue_baustelle_paar_1215`). `neueBaustellePaar.js:12` importe `data/backendFlag.js` → supabase. | `termin.js` applique la même idée (équipe entière à la même date) sans importer ces fichiers. Chaque départ est testé séparément. Les jours-personnes restent une indication à part. |
| Scénarios et calcul mixte | `leitstand/simulator.js:312` (`simulierenGemischt`), qui importe `kette`, `wochePruefen`, `machbarkeit` et `ukBedarf`. Il n'est pas pur. | On le garde pour le **direct** (« que se passe-t-il si… »). L4 est l'**inverse** : `zielSuche` énumère les variantes. Pour brancher l'existant, un lecteur `lesen/` pourra convertir une sortie du simulateur. Ce n'est pas fait : il n'y a aucun écran (R-D). |
| Pré-plan 4 semaines | `conceptReste/vorplan.js:79` (`vorplanNeueBaustelle`). Seul fichier pur de la liste. | Pas utilisé : il travaille par fonction et par semaine, pas sur des créneaux simultanés. Il reste la vue rapide « 30 jours » (13.1). |
| 7.8 Logement : lit par nuit, aucune API | `unterkunft/ukBedarf.js:110` `externeSuche` (ÉTEINTE). `unterkunft/entscheidung.js:772` `suchLinks` et `:789` `suchFiche`. `unterkunft/logic.js:192` `hausKonflikte`. | Le lit est un créneau par nuit (`kern.nacht(D)`) : chaque nuit est vérifiée. Un lit non confirmé donne une **tâche** `bett_bestaetigen`. Un lit introuvable donne `bett_suchen`, avec le verdict `zu_bestaetigen` et le texte « Suche mit suchLinks/suchFiche; Josan bucht nie selbst ». `externeSuche` n'est jamais appelée. Les occupations existantes (`hausKonflikte`) entreront par `pruefer.bett` (R-C). |
| 9.3 Coûts 320/400/90/55 € | Prix réels **existants** : (1) `unterkunft_entscheidungen.daten` (jsonb, migration `20261027000200…:37`), avec le prix par nuit = `kostenEuro ÷ naechte` (`unterkunft/erfahrung.js:38`), sinon `angebot.preisProNachtEuro` (`unterkunft/entscheidung.js:1053`), et l'annulation `angebot.stornoEuro`. (2) `unterkuenfte.kosten_monat` (migration `20260912190000…:116`) : un coût mensuel déjà engagé. **Aucune** table ni colonne de prix pour le renfort externe ou la location de véhicule. | `lesen/preise.js` lit seulement ces champs et rend `{ betrag, quelle }`. Le lit d'un logement enregistré n'a pas de coût marginal déduit (`betrag:null`, `gebunden`). Le renfort et la location donnent « nicht gemessen ». Les prix du ch. 09 n'existent que dans `__tests__/_kapitel09.js` (`quelle: "Testdaten"`). |
| 6.3 Gain marginal et gain combiné | Le score des leviers (`q1Konzept/wirkung.js`) est une pondération, pas un recalcul. | `gewinn.js` recalcule les heures de **service prêt** avant et après, avec la même recherche que les variantes. |
| 7.5 « optimal » interdit sans preuve | — | Le mot n'est jamais produit (un test le vérifie). `vollstaendig:true` dit seulement que toutes les affectations ont été énumérées (plafond `LIMIT` = 20 000). |
| Faisabilité personnel et ressources détaillée (repos ArbZG, conducteur, Lager) | Branches `reprise/v2-r-b-1216` et `reprise/v2-r-c-1216` **absentes** au moment du lot. | Interface locale `pruefer.{person,fahrzeug,bett,artikel}` documentée dans `schnittstelle.js`. Sans pruefer, chaque verdict porte « Daten fehlen: Personal- und Ressourcenprüfung (R-B/R-C) » et ne peut jamais être « bereit ». |
| Socle `kern` | Présent sur `reprise/v2-r-a-1216` (4d7d1bfab1). | **Fusionné** dans ma branche (merge, sans modification). Tous mes fichiers importent `../kern/index.js`. Pas de `vertrag.local.js`. |

## Ce qui est fait

Fichiers (moteurs purs, aucun `.jsx`, aucun montage) :

- `schnittstelle.js` : formes d'entrée (Engagement = kern Bedarf + `fest`, `fahrzeuge`, `betten`, `artikel` ; Ressource = kern Ressource + `eigenschaften.{funktionen, zulaessig, hebel, bestaetigt, kosten, plaetze}`), interface `pruefer`, `HEBEL`.
- `suche.js` : `slotsVon`, `passt`, `alleLoesungen` (exhaustive, symétries supprimées, slots les plus rares d'abord, 1 ressource × 1 instant), `blockade`, `engpass` (le créneau qui manque vraiment), `serviceMinuten`.
- `mandat.js` : `mandatLesen`.
- `varianten.js` : `zielSuche(mandat, zustand)` et le comparateur `rang` (ordre 8.2). Sorties :
  - les variantes « Bestehende Zusagen halten » / « Sparsam » / « Robust » ;
  - `abgelehnt` avec motif (engagement ferme violé avec son solde, couverture égale mais plus cher ou moins de réserve, levier non admis) ;
  - `folgen` sur les autres chantiers, `entscheidendeAnnahmen`, `offenePosten`, `maximum` et ses concessions ;
  - `suchAuftraege`, les verdicts kern par engagement, `kopie:true`.
- `kosten.js` : `kostenVon` (total partiel = partiel), `mehrkosten`, `mandatPruefen`, `rueckzug` (repli et coût évitable, deux scénarios si les frais d'annulation sont inconnus).
- `gewinn.js` : `gewinnRechnen` (gain seul ou combiné, exposition unique, dernière condition).
- `termin.js` : `terminSuche` (R40/R41).
- `probe.js` : `belastungsprobe` (9.4 : retrait d'une ressource, engagement refusé, changement de prix ou de confirmation).
- `lesen/preise.js` : lecteurs de prix existants, en lecture seule, sans requête.

Recettes couvertes (attendu = obtenu, `__tests__/ziel.test.js`) :

| Recette | Attendu (concept) | Obtenu |
|---|---|---|
| R12 | P0 320 €, P1 465 €, P2 545 € ; 145 € marginaux distincts du total | 320 / 465 / 545 ; `mehrGegenReferenz` +145 € (P1), +225 € (P2) ; équipes conformes au tableau 9.3 |
| 9.2 | 32 Std. ferme, 48 Std. avec C ; sans renfort, A ou B découvert | 32 / 48 Std. ; sans renfort : référence `nicht_moeglich`, « Höchstens 32 Std. von 48 Std. nachgewiesen », concession « Weitere Hebel zulassen » |
| R13 | S1 retiré : 720 € / 865 € | 720 / 865 |
| 9.4 E-A | P0 et P1 périmés, 400 €, P2 +145 € / +225 € | `veraltet` = référence et sparsam ; 400 ; 545 = +145 / +225 |
| R15 / 9.4 V-L | P1 et P2 inapplicables, V-R reste à B | `veraltet` = sparsam et robust ; V-R → B ; « C: es fehlt gleichzeitig ein Fahrzeug… » |
| 9.4 V-R | B non couvert jusqu'à preuve d'une autre solution | B `nicht_moeglich` (« Kein zulässiger Kandidat für ein Fahrzeug ») ; maximum A+C |
| 9.4 C refusé | dépendances de C abandonnées, A+B préservés, dépense signalée | référence 320 € ; abandonnés : Bett-C1, Bett-C2, R-C, S2, V-L ; V-L 90 € signalé |
| 9.4 lit + équipement | exposition unique 16 Std., le lit seul ne rend pas l'équipe prête | voir R10 |
| R14 | variante conditionnelle, pas de « bereit » | `zu_bestaetigen` (« E-A ist noch nicht bestätigt ») ; « bereit » seulement si tout est confirmé, pruefer branché et sources lues ; une source « nicht gelesen » rétrograde |
| R19 | lit 70 € : +15 €, 480 €, mandat | 480 ; `gegenVorher` +15 ; +160 contre le plan sans C ; « Mandat um 10 € überschritten » ; P2 560 € ; E-A et V-L restent confirmés |
| R60 | plafond 470, repli 320 ou 410, poursuite +160 ou +70 | 320 / 160 (annulation gratuite), 410 / 70 (90 € dus) ; « Stornokosten nicht gemessen: V-L » |
| R40 | 2 jours-personnes, 0 Std. sur 16 | 2 / 0 / 16 ; « 1 von 2 » par jour |
| R41 | lundi possible, mardi seul sans solution, plan inchangé | lundi 16 Std. ; restreint au mardi : aucun départ ; `planUnveraendert` ; entrée gelée non modifiée |
| R10 | 0 / 0 / +16 | 0 / 0 / 16 ; recommandation « kombination » ; il faut les deux mesures |
| 6.3 ligne 4 | +4 Std. sur deux sites, écarté si les 12 Std. sont fermes | rejeté : « Verletzt die feste Zusage NB. Rechnerisch +4 Std., trotzdem ausgeschlossen. » |
| 8.2 doublons | deux variantes identiques ne sont pas deux alternatives | renfort interchangeable au même prix : une seule variante ; robuste = sparsam : non dupliquée, avec une note |
| R02 | même résultat si l'on inverse l'ordre | mêmes variantes et mêmes signatures |
| 8.1 | valeur manquante → hypothèse ou question | 5 hypothèses, 4 questions nommées ; la recherche tourne quand même |

## Tests

- `TZ=UTC npx vitest run src/modules/v2/ziel` : **49/49**.
- `TZ=Europe/Berlin npx vitest run src/modules/v2/ziel` : **49/49**.
- Pureté (`__tests__/reinheit.test.js`, avec l'aide du kern de R-A) : chaque fichier, imports transitifs compris, reste dans `v2/kern` et `v2/ziel`. Ni supabase, ni réseau, ni stockage. Aucun `.jsx`.
- Kern de R-A, non modifié : ses tests restent verts.

## Build

- `VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x npm run build` : vert, **137** fichiers sous `dist/assets` (≤ 140).
- Aucune référence au lot dans `dist` (0 occurrence de `zielSuche` ou de `v2_ziel_1216`) : aucun écran n'importe le module.
- **`dist/assets` identique octet pour octet** au build de la base `reprise/v2-socle-1216` (comparaison sha256). Seuls `ocr/*` et `sw.js` diffèrent, à cause de l'étape pré-build de `npm run build` face au `vite build` nu de la base.
- Hôtes de prod dans `dist` : des chaînes `*.supabase.co` et `josan-cockpit.de` sont **déjà présentes dans la base** (listes de garde ou liens existants) et sont identiques avant et après. Ce lot n'en ajoute aucun. `dist` supprimé.
- `src/legacy/App.jsx` : 22520 lignes, intouché.

## Clé

`concept:v2_ziel_1216` = constante `SCHALTER` dans `index.js`, livrée AUS. Clé AUS = app identique à l'octet : aucun import depuis un écran, `dist/assets` identique. **Pas d'enregistrement** dans `docs/schalter/` ni dans les fichiers générés : aucun chemin de l'app ne lit la clé avant l'écran de R-D. REPRISE l'enregistrera avec l'écran.

## Données manquantes (aucune table créée, aucune migration)

1. Prix d'un **renfort externe** (E-A et E-B du concept) : aucune table ni colonne → « nicht gemessen ».
2. Prix d'une **location de véhicule** et ses conditions d'annulation : aucune table ni colonne → « nicht gemessen » ; `rueckzug` montre les deux cas.
3. **Coût marginal d'un lit** dans un logement déjà enregistré : seul `unterkuenfte.kosten_monat` (au mois) existe → aucun coût par nuit déduit.
4. État « **confirmé** » d'un devis, d'un renfort ou d'une location : aucune source unique → champ d'entrée `bestaetigt` (défaut implicite : non confirmé, sauf s'il est fourni).
5. **Engagement ferme** (`fest`) et **indivisibilité** par type de prestation (19.1) : pas de source établie → champ d'entrée. Indivisible par défaut (décision R-A, `kern/vertrag.js`).
6. **Plafond de mandat** (`kostenObergrenze`) et **perturbation de référence** : pas de stockage → mandat d'entrée.

## Décisions prises

- Kern de R-A **fusionné** (merge sans conflit), pas de copie locale.
- Moteur **recalculé** au lieu d'importer machbarkeit, simulator ou besetzungVorschlag : ils tirent supabase de façon transitive (preuve par `reinheit`).
- Ordre 8.2 appliqué tel quel. La réserve = nombre de ressources libres encore admissibles sur au moins un poste d'un engagement protégé. Les coûts connus passent avant le nombre de coûts inconnus.
- « Robuste » = variante à volume maximal qui **tient sans changement** face aux perturbations du mandat (ressource absente du plan). Sans perturbation dans le mandat : pas de variante robuste, plus une question.
- Deux variantes sont « identiques » si elles ont la même signature : engagements couverts, total ou partiel, dépendances non confirmées.
- Verdict `bereit` impossible tant que R-B et R-C ne sont pas branchés (`pruefer`). C'est volontaire : on évite un faux « prêt » (18.6).
- Verdikt.id = `hash(engagementId|segment|"ziel")` : le même engagement a le même id dans toutes les variantes, comme le veut le contrat.
- Un logement est un créneau par nuit, et non une réservation qui chevauche le séjour (essai 3).
- Taille bornée : 10 engagements au plus par recherche (au-delà : refus explicite) et 20 000 affectations par sous-ensemble (au-delà : `vollstaendig:false`).

## Questions pour REPRISE, R-A à R-D (sans attendre)

- **R-B / R-C** : publiez `pruefer.person(r, e, slot)` et `pruefer.{fahrzeug,bett,artikel}` → `{ ok, grund?, unsicher? }`. Ou bien dites quelle forme vous exposez : j'aligne `schnittstelle.js`.
- **R-A** : faut-il un code `GRUND` commun pour « nicht bestätigt » ? J'utilise `NICHT_BESTAETIGT` en local.
- **R-D** : l'écran « variantes » peut afficher directement `zielSuche(...).satz`, `varianten[*].{titel, volumen.text, kosten.text, mehrGegenReferenz.text, mandat.text, folgen, abhaengigkeiten}`, `abgelehnt[*].motiv`, `mandat.fragen` et `suchAuftraege`.
- **REPRISE** : pour les prix (renfort, location), voulez-vous une colonne (migration) ou faut-il rester sur « nicht gemessen » ?

V2 PRÊT T-B 1fca69c515

---

# Vague 2 — rejeu C9 (17.12.2026)

La vague 2 de T-B (16.12, 04:36–04:55) n'avait **aucun commit** : tout était resté dans l'arbre de travail, perdu à la coupure.
Rejouée depuis `reprise/recup-historique-1217` (actions.jsonl, dans l'ordre) sur la base `52cf193b35` :

- fusions, toutes sans conflit : r-a `8865ff3eb3`, socle `6871e6ccc0`, r-b `307762086e`, r-c `fb183280b1` ; outil de lecture intégrale repris de `reprise/lecture-integrale-1216` ;
- code de la vague 2 en un seul commit (aucun commit d'origine à reproduire) : `rbPruefer`, `suche`/`varianten` découpés, indexés et mémoïsés, `lesen/wocheEntpacken`, `lesen/realZustand`, `pruefen`, `strategie`, `__tests__/vague2.test.js`, `scripts/v2-ziel/perf.mjs`, `scripts/v2-ziel/rejeu.mjs` ;
- non rejoués : les sondes `zz-tmp`/`zz-probe` (effacées par la session elle-même), les profils CPU, le diagnostic de chaîne paie (`r2.mjs`).

## Défaut laissé ouvert à la coupure, corrigé

`rejeu.mjs --essai` (monde inventé, 4 semaines, 800 Kästen, 186 ouverts) rendait **33 postes ouverts et aucun renfort placé**.
Deux causes :

1. `suche.passt` confiait au juge R-B (`rbPruefer.person`) le renfort fictif, qui n'est pas au format R-B → « R-B kennt diese Person nicht ». Correctif : R-B ne juge que ses personnes ; un renfort fictif reste « à confirmer » (jamais sûr).
2. Chacun des 33 engagements était soluble seul, mais perdu en groupe : un slot libre prenait une personne tenue au plan sur un autre engagement encore ouvert. Correctif : en mode plan réel (`planFest`), tout poste tenu au plan réserve sa personne dans la couche de base de la recherche ; seule sa propre place lui reste.

Après correctif : 800/800 couverts, 0 poste ouvert, 7 renforts « Betrag nicht gemessen », recherche 53 ms (avant : 98 ms). Banc ajouté dans `vague2.test.js`.

Bancs `src/modules/v2` : 422/422 en UTC et à Berlin. Clé `concept:v2_ziel_1216` toujours AUS ; aucun écran n'importe `v2/ziel`.
