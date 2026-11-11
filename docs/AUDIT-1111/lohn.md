# AUDIT-1111 — domaine LOHN (M2.audit-lohn)

Base : prod `origin/coord/train-ecrans-5` = 32i @c15b37dde7 (branche `m2/audit-lohn-1111`, partie de 9a67ffc849 puis avancée par fusion). Lecture seule du code : ce rapport et des bancs `.rouge` seulement.
Bancs : `src/modules/lohn/__tests__/audit-1111/l01…l30-*.rouge.test.js`, gardés par `LOHN_AUDIT_ROUGE=1` (sans la variable : sautés, ils ne rougissent aucun train). Joués sur 32i : **29 fichiers, 40 tests rouges**, 4 témoins verts (L22 ①, L23 ①, L26 ①, L27 ①) ; sans la variable : 29 fichiers, 44 tests sautés. Les fichiers L01–L20 sont rouges sous `TZ=Europe/Berlin` ET `TZ=UTC` (L19 force Berlin, le fuseau de la prod).
Commande : `LOHN_AUDIT_ROUGE=1 npx vitest run src/modules/lohn/__tests__/audit-1111 --project baenke`.
Données : toutes inventées (« Ma Test », « Ma Eins », « Ma Zwei », Kunde Test). Aucune donnée de prod, aucun geste staging ou prod. L21/L22 jouent sur le harnais local PGlite (`src/__tests__/droits-fuites/_basis.js`), sans réseau.
Non comptées comme fautes : les 7 interrupteurs AUS de `m2/lohn-entscheide-1111` @f430fb0cae et les 14 décisions du propriétaire du 11.11.

## 1. Compte

| | Nombre |
|---|---|
| Fichiers du domaine inventoriés | 120 (88 `.js`, 32 `.jsx`) + `src/modules/ln/speicherFreigabe.js`, `lnMonatSperre.js` |
| Lus en entier, ligne à ligne | 88 `.js` (lib paie, nachweis, vertrag, DATEV, AZK, abzüge, logic, Büro, Prüfassistent, Klärung, Sonderfall, Sammelfreigabe, repository, rechte, hooks) |
| Lus pour leurs écritures et leurs gardes seulement | 32 `.jsx` (ils ont eu une revue complète par M1.c-lohn2 le 11.11 : `RAPPORT-m1-c-lohn2-1111.md`) |
| Fautes NEUVES (banc rouge) | **23** : 3 BLOQUANTES, 12 MAJEURES, 8 MINEURES |
| Fautes d'anciens audits ENCORE PRÉSENTES (banc rouge) | **6** (L25–L30 : 2 MAJEURES, 4 MINEURES) ; L08 est aussi recoupée par VT2609 (E5) |
| CONNUES (pas recomptées) | L06 (M1.c-lohn2 L-3, non fondue) + celles listées §6 |
| QUESTIONS au propriétaire (pas des fautes) | 3 (§5) |
| Hors domaine, routées par M2 | 2 (§7) |

Numérotation : L01–L30 ; une ligne par faute. L06 est CONNUE, L08 est aussi un ancien constat : 29 fautes ouvertes avec banc (23 neuves + 6 anciennes), hors L06 (CONNUE).

## 2. Fautes (banc rouge sur 32i)

Porteur : A.chef-lib = `src/lib` ; A.chef-uniques = App.jsx/roles.js ; chef-serveur-2 = serveur ; M1 = `src/modules/lohn` et `src/modules/ln` (propriétaires M1.c-lohn1 / c-lohn2 / ba-03).

| N° | Gravité | Fichier:ligne | Faute (entrée → obtenu / attendu) | Porteur | Banc |
|---|---|---|---|---|---|
| L14 | BLOQUANTE | src/modules/lohn/nachweis.js:274 → :586/:619 | `mitZuschlag` = contrat de FIN de mois : passage à un contrat `_oz` le 16.10 → le Nachweis signé met à 0 les Zuschläge des jours d'avant (NZ 0 € ; paie 32,50 €). Contredit lib/vertrag.js:74-75 (L-M9). | M1 | l14 |
| L15 | BLOQUANTE | src/modules/lohn/nachweis.js:1225 (`einsatzTageVon` :1139-1149) | une Schicht NON payée (`lohnZaehltNicht`) le 25.12 supprime le Feiertag payé du Vollzeit : 8 h payées ni comme Schicht ni comme Feiertag. `arbeitsTageVon` (:1151) filtre, lui. | M1 | l15 |
| L21 | BLOQUANTE | supabase 20261028020400:91-125 (projection, groupe lohn) + 20261028020000:489 (`still_ergaenzt`) ; écran AzkModusJeMa.jsx:25-27 | la Lohnbuchhaltung pose azkModus / azkAuszahlung / urlaubsentgelt / upRegelAb / vmaAussendienstEur / aussendienst dans `app:stammdaten` : le serveur rend « ok », la version monte, RIEN n'est écrit ; l'écran dit succès. Touche les décisions B, D (et F : `lohngruppeAbrechnung`). master/chefin passent. | chef-serveur-2 (+ écran M1) | l21 (6 rouges) |
| L01 | MAJEURE | src/lib/lnw.js:342-347 (`lnwStunden`) | NZ/FZ du LN calculés avec un sd réduit à `zuschlaege` : Stichtage perdus. `pauseZuschlagAb:"aus"`, 20–04 h : paie NZ 5,625 h, LN 5,5 h ; `lnAbgleichAb:"aus"`, Fronleichnam 2027 : paie sans FZ, LN FZ 7,5 h. | A.chef-lib | l01 (2) |
| L02 | MAJEURE | src/lib/lohn.js:1076 (`netMinutes`) | « 00:00–24:00 » paie 1380 min ; le commentaire :1059-1066 dit qu'une Schicht de 24 h est une saisie fausse = 0 (07:00–07:00 = 0). | A.chef-lib | l02 |
| L03 | MAJEURE | src/lib/lnw.js:303 (`bruttoMinuten`), src/lib/lnwMaterial.js:1049 (`pauseMinuten`) | « 24:00 » refusé alors que la paie l'accepte : ligne LN 16:00–24:00 sans pause ni heures, sans « zu ergänzen » (paie 450 min). | A.chef-lib | l03 |
| L04 | MAJEURE | src/modules/lohn/buero.js:648-660, :947-951 | Konditionen Büro non datées : Fixgehalt « ab 2026-11 » → octobre encore ouvert 160 € → 3 000 €. Contredit bueroPersonal.js:218. | M1 | l04 |
| L11 | MAJEURE | src/modules/lohn/abzugVerfuegbar.js:34 | le « verfügbar » ignore un Vorschuss ancien format (`status:"abgezogen"`, abzugMonat/abzugBetrag) que la paie retient : 1000 au lieu de 600 → double retenue possible. | M1 | l11 |
| L12 | MAJEURE (statistique) | src/modules/lohn/logic.js:1919 (`mindestAusGeld`) | ne passe que `{date, L}` à `mindestJeTag` : Büro 999 de 2 h ou Ausfall bezahlt → plancher 8 h = 90 € dans les Firmenkosten ; paie et DATEV : 0. | M1 | l12 (2) |
| L16 | MAJEURE | src/modules/lohn/nachweisVorlage.js:188-189, nachweisPdf.js:302-316 | PDF signé sans ligne pour l'AZK-Geld « Folgemonat » : Gesamt 1 240 €, lignes 640 €. L'écran (NachweisTab.jsx:448) les a. | M1 | l16 |
| L17 | MAJEURE (option 13wochen) | src/modules/lohn/urlaubsentgelt.js:58-65 | la moyenne 13 semaines compte des Schichten non payées (`lohnZaehltNicht`) : 20,25 €/h au lieu de 15 €/h. | M1 | l17 |
| L18 | MAJEURE | src/modules/lohn/vertragsWochen.js:46 | Soll hebdomadaire au contrat d'AUJOURD'HUI (ignore `vertragVerlauf`) : semaine d'octobre sous Werkstudent → 38,8 h au lieu de 18,5 h. Contredit l'en-tête :6-7. | M1 | l18 |
| L19 | MAJEURE (Berlin) | src/modules/lohn/nachweis.js:312 | nuit du 24./25.10 : Pause imprimée −0,5 h (horloge − temps vécu). Les 8,5 h (décision C AUS) ne sont pas en cause. | M1 | l19 |
| L22 | MAJEURE | G40 20261109110000 (retrait de lohn.select à l'EL) | G40 écrit « la réponse aux Lohnklärungen reste » : l'EL garde `lohnklaerung.antworten` mais ne lit plus `state:lohnklaerung` (ni ligne ni part) ; sa réponse n'atteint aucune ligne, la cloche part. Hypothèse : personne n'a rendu lohn.select à l'EL après G40 (lecture prod à A). | chef-serveur-2 | l22 (2) |
| L23 | MAJEURE | src/modules/lohn/components/NachweisTab.jsx:137-177 | « AZK Vormonat (h) » écrit `state:nachweis` sans garde de mois clos, ni client ni serveur (les 3 autres portes AZK refusent). | M1 (+ serveur : chef-serveur-2) | l23 ② |
| L05 | MINEURE | src/modules/lohn/buero.js:410 (et :220) | `bearbeiten` accepte « 2026-13-05 » (ligne hors de tout mois), `eintragen` « 2026-02-31 ». Le commentaire dit S161-7 corrigé. | M1 | l05 |
| L07 | MINEURE | src/modules/lohn/klaerung.js:519-524, :573-578 | `fragen`/`antworten` acceptés sur un cas `verworfen` (geklaert/freigeben refusent). Voisine de PR-gf-c-09, autre garde. | M1 | l07 |
| L08 | MINEURE | src/modules/lohn/klaerung.js:478 | `anlegen` ouvre un cas dans un mois clos ; `fallVerwerfen` (:711) refuse ensuite de l'écarter. Aussi constat VT2609 (E5). | M1 | l08 |
| L09 | MINEURE | src/modules/lohn/bueroNachweisExcel.js:44 | journée Büro > 9 h : pause 30 au lieu de 45 (document seulement). | M1 | l09 |
| L10 | MINEURE | src/modules/ln/speicherFreigabe.js:34 | « Speicher freigeben » n'efface que `fileId` ; les PDF 2..n (`dateien[]`) d'un LN libéré restent orphelins. | M1 | l10 |
| L13 | MINEURE | src/modules/lohn/stundenlohnTabelle.js:99 | vider un Stundenlohn daté dit « geschlossener Monat » sans mois fermé. | M1 | l13 |
| L20 | MINEURE | src/lib/vertrag.js:104/112 | `vertragWechsel` rétroactif avant un changement existant écrit le contrat d'aujourd'hui sur septembre. Non atteignable par l'écran (App.jsx:14126 passe aujourd'hui). | A.chef-lib | l20 |
| L24 | MINEURE | src/modules/lohn/components/NachweisTab.jsx:196 | `try { await setVormonat } finally` sans catch : refus ou panne d'écriture tus. | M1 | l23 ③ |
| L06 | — | components/BueroKalender.jsx:133 | sd non passé à `kalenderVorschlag`. **CONNUE (M1.c-lohn2 L-3, m1/c-lohn2-1111, non fondue)** — banc gardé pour la preuve. | M1 | l06 |

Fautes d'anciens audits ENCORE PRÉSENTES (détail §4) :

| N° | Gravité | Fichier:ligne | Faute | Réf ancienne | Porteur | Banc |
|---|---|---|---|---|---|---|
| L25 | MAJEURE | src/lib/woche.js:827 (id positionnel) + src/modules/zeitbefund/leser.js:154 (`istFuer`) | l'Ist suit la CASE : case réattribuée → la nouvelle personne payée 660 min au lieu de 480. Le refus L03 ne tient plus (saveIst App.jsx:20612 écrit maId/name). | BUGS-947 L16 A.2/LL480 (= S6) | A.chef-lib + M1 (zeitbefund) | l25 (2) |
| L28 | MAJEURE | supabase 20260912170000_lohn_buero_prozesstabellen.sql:131-134 | `lohn_ma_uuid` par `lower(name)` sans `aktiv` : un homonyme parti gagne contre la fiche active. | GESAMT-K4 G43 | chef-serveur-2 | l28 |
| L26 | MINEURE | src/legacy/App.jsx:16451-16488, :16746 | `toggleAb` ne lit ni `lohnMonatZentralZu` ni `lohnAb[mk].zu` : « abgerechnet » change dans un mois clos. | BUGS-947 S018-7 (partielle) | A.chef-uniques | l26 (2) |
| L27 | MINEURE | src/legacy/App.jsx:4333 | `ROLE_TOPICS[drole] ? … : Object.keys(TOPICS)` : un profil inconnu reçoit le fil « lohn ». | BUGS-947 L01 non fait (routé L16) | A.chef-uniques | l27 |
| L29 | MINEURE | src/modules/lohn/components/BueroTab.jsx:898 | rouvre le mois Büro sans `frage()` (le chantier demande). | VT2609 app-befunde | M1 | l29 |
| L30 | MINEURE | src/modules/lohn/components/LohnabzuegeTab.jsx:501/504 | « abgelehnt » et « überfällig » : même pastille rouge. | VT2609 app-befunde | M1 | l30 |

Aucune faute n'empêche un geste réel du terrain (signer un LN, pointer, Urlaub, Einreichen…) : pas de « BLOQUANT TERRAIN ».

## 3. Écritures et droits (résumé de la table mesurée)

21 écritures du module, sondées sur le harnais PGlite (toutes migrations + droits de prod, 16 clés × 9 profils). Résultat :
- Un MA ne lit aucune clé de paie, ni la sienne ni celle d'un autre : sain.
- Double clic : couvert par la sérialisation et les gardes de doublon (Büro `clientRequestId` + garde de contenu 60 s, Sonderfall idempotent), sauf Klärung `geklaert` (CONNUE PR-lohn-c-03).
- Écriture « ok » muette : L21. Écriture de mois clos sans garde : L23 (et pistes azkkorrektur, azkeinstellungen, buero, sonderfall côté serveur : NON COUVERT).
- Teamleiter : `schreiben.lohn`, `buero`, `lohn_abzuege`, `lohn_export`, `abschluss` côté client, pas `lohn.write` côté serveur — latent (aucun écran Lohn ouvert au TL). Voisin de S-PAIE-02 (CONNUE).

## 4. Anciens audits

Comptes (constats Lohn, état sur 32i) :

| Source | Lus | CORRIGÉE-PROUVÉE | CORRIGÉE-SANS-BANC | ENCORE PRÉSENTE | REJETÉE / VOULUE | NON VÉRIFIABLE |
|---|---|---|---|---|---|---|
| BUGS-947 (L01, L03, L09, L12, L16, clôture, TRAIN-3, ROUTAGE) | 90 / 90 | 53 | 31 | 3 (L25, L26, L27) | 3 | 0 |
| Autres (AUDIT-FINDINGS, TEST-ULTIME, TEST-FINAL, SIM5, VT2609, GESAMT-K4, E3–E9, REVUE-1111, LN-ABGLEICH, LN-5xx…) | 96 constats / 82 lignes | 50 | 10 | 5 (L28, L29, L30, L08, + E1 hors domaine §7) | 11 | 5 |
| **Total** | **186** | **103** | **41** | **8** | **14** | **5** |

(+ 1 « concorde » côté autres ; + 36 rejets de l'audit BUGS-947 partie E, listés, non réexaminés un à un.)

Vérification BUGS-947 : les commits de correction cités par L12 et L01 sont tous ancêtres de 32i, chaque correction relue sur le code actuel ; bancs rejoués sous TZ=Europe/Berlin : `bugs947/l12` + paie de l03 (38 fichiers, 287 tests), paie de l09/l08/l04/l14/l01/l16 (14 fichiers, 218 tests), `l16-x11-umbenennen` (22), 5 voisins (116) : tous verts. Autres sources : `src/modules/lohn/__tests__` (326 fichiers, 3 096 tests) + 31 bancs hors dossier (334 tests) : tous verts.
Corrections PARTIELLES (comptées sans banc) : S164-5 (l'entrée du journal reste écrite si l'écriture asynchrone des Stammdaten échoue), S019-4 (pas de contrôle de droit à l'écran ; garde serveur non vérifiable ici).
S073-6 : « 25:99 » corrigé ; « 20:75 » paie encore un NZ tant que `lohn_revue_lib` est AUS — c'est G5, CONNUE.
NON VÉRIFIABLE ICI : RETEST l.88 et l.89 (compte et données de prod), mesures au centime SIM5 (staging), G38 (fonction serveur `invite`), CHECK serveur `lohn_exporte.art` (E7/E9).

Les tables complètes « réf ancienne → état 32i → banc ou preuve » sont en annexes A et B.

## 5. QUESTIONS au propriétaire (pas comptées comme fautes)

- Q1 · ÜZ « über 8 h netto je Tag » (lnAbgleich, LN-ABGLEICH/KONFORMITAET.md:70, écran « h/Tag ») contre `src/lib/lohn.js:722` qui compte par Einsatz (commentaire K3 l.152-154 : « par Einsatz », voulu). Deux Einsätze 6 h + 4 h le même jour : 0 h ÜZ au lieu de 2 h. Banc prêt hors dépôt (scratch a2-uez-je-tag).
- Q2 · Büro : `buero.js:236/427`, `bueroPlausi.js:46` appellent `netMinutes` SANS date → ancienne table de pause (08:00–14:00 = 5,5 h ; Baustelle même jour 6 h). Décision « pause = table de l'app » : laquelle, la datée ou la maison ? L'Excel Büro (`bueroNachweisExcel.js:44`) suppose la datée.
- Q3 · Büro, nuit du changement d'heure : 7,5 h à l'horloge (Büro) contre 8,5 h vécues (Baustelle, décision C AUS). Même cause que Q2 ; la décision C (horloge dès 01.10) la règle quand A l'allume.

## 6. CONNUES rencontrées (non recomptées)

Büro 07:00–07:00 (décision G) ; Fronleichnam (lib, m2/zero-lohn-lib) ; PR-gf-c-09 ; PR-lohn-c-02 (Freigabe mois clos, variante Sammel) ; PR-lohn-c-03, -c-04 (Klärung) ; P052-1 (korrektur_uhr) ; P052-4 (ligne festsatz) ; P098-5 (gefahr:false) ; P068-F2/F3/F4 ; PR-lohn-l-01 ; S-PAIE-02 ; G5 / `lohn_revue_lib` ; N1 `nachweis_feiertag_vertrag_am`, N2 ; `vertrag_komma` ; S1 `vma_regel_geschlossen` et Z5 (M1.c-lohn1) ; L-3 BueroKalender (M1.c-lohn2). M1.ba-03 (temps et paie) : aucun « pris » sur le bus à 21:50Z, aucune branche.

## 7. Hors domaine — routés par M2 (non traités)

- E1 (MAJEURE, VT2609 app-befunde) : `src/modules/antraege/repository.js:1200` + `timeline.js:222` — après la reprise d'une retenue de Vorschuss, la retenue corrigée est refusée dans le même mois (« fällig erst im Lohn 2026-11 »). Domaine Anträge. Preuve : scratch `vt2609-vorschuss-storno-gleicher-monat.test.js`.
- Lohnbuch (MINEURE, voisin de BUGS-947 L08 S112-8 / L12 S168-3) : `src/modules/dokumentation/buecher/lohn.js:63-64` prête les heures Büro d'un homonyme d'un autre maId. Domaine Dokumentation.

## 8. NON COUVERT (aucun banc) — risque

- `lnOptimierung.js` : `zuschlagStundenOpt` (FZ ganze Schicht dès 01.12.2026), `minijobDeckeln`, VMA Außendienst — montants dès le 01.12 ; 2 bancs seulement importent le fichier. Risque ÉLEVÉ.
- Agrégation par jour des Zuschläge/ÜZ : aucun banc à deux Einsätze le même jour (voir Q1).
- `lnw.js` : `lnwStunden`, `bruttoMinuten`, `endeDatum` sans banc direct (d'où L01, L03).
- `lohn.js` : `gelebteMinuten`, `zuschlagBasisAm`, `pauseMinFor`, état global `setSchichtmodellPausen` (fuite d'état entre calculs possible).
- `lib/dates.js#minutenSeitBasisRoh` dépend du fuseau : en TZ=UTC la nuit du 24./25.10 donne 7,5 h au lieu de 8,5 h. Tout calcul daté hors navigateur allemand (serveur, export, banc CI sans TZ) diverge. Risque MAJEUR si la paie tourne hors Berlin.
- Fériés : 9 nationaux + Fronleichnam (Hessen) ; ni Bayern ni Buß- und Bettag. Juste tant que tout est en Hessen ; rien ne le dit.
- `nachweis.js` : chaîne AZK des mois précédents appelée sans `befund` ; `einsatzMonat`/`azkJournalFuer` si `date` arrive en chaîne ISO UTC (mois décalé).
- `lohnMonatAltRechner` / `einsaetzeAlteRegel` (argent de l'Ausgleich « alte Regel ») : 0 banc.
- `aufstockungSpalte.js`, `AzkModusJeMa.jsx`, `VmaAussendienstFeld.jsx`, `nachweis/AussendienstKnopf.jsx`, `nachweis/stammdatenSchreiben.js` : 0 banc.
- `nachweisGrundzeile.js` : code mort (aucun appelant) ; son banc protège une fonction inutilisée.
- Portes AZK asynchrones (`azk.js`, `azkEinstellungen.js` : fermeture de mois, anti-double-clic 60 s) non rejouées.
- Serveur : aucune garde de mois clos sur azkkorrektur, azkeinstellungen, buero, sonderfall ; Abzüge (`sonstige_antraege`) ; module abschluss ; fichiers de paie (bucket, `meine_lohnabrechnungen`) ; file hors ligne des clés de paie ; tables miroirs (prises de la MATRICE, non rejouées).
- Hors ligne : `bueroNetz.js`/`freigabeNetz.js` affichent seulement ; le rejeu dépend de `lib/storage.js` (non audité ici).
- Monatssperre Büro vs Baustelle : deux verrous séparés ; rien ne vérifie qu'une Freigabe Baustelle respecte le verrou Büro.
- Prüfassistent règle ⑨ (`vertragStunden`, AUS) : unité mois/semaine non vérifiée avant allumage.
- 31 + 10 corrections d'anciens audits sans banc (annexes A et B, état CORRIGÉE-SANS-BANC) : retour possible sans alarme.

## 9. Pistes non vérifiées

`normSd` remet les règles de pause au blob lu (`lohnsaetze.js#lohnTeilGeaendert`) ; Sonderfall posé après une Freigabe ; `sonderfallNamen.umhaengen` écrit `state:lohnfreigabe` hors de la file `LOHN_KONFIG_KEY` ; Kalender Krank/Urlaub sans Antrag n'écrit ni ne paie rien (sans avertissement) ; `bueroRueckfragen` ne voit pas le chevauchement d'une ligne de la veille sur minuit ; `bueroStundenkonto` Soll avec férié sans jour Büro validé ; `bueroAussendienstDatev` Lohnart VMA lue au 1er du mois ; `klaerung.anlegen` dédoublonne par égalité stricte du nom ; Konditionen à `gueltigAb` égal (première de la liste gagne) ; saldo AZK négatif remis à 0 ; aucun contrôle de Mindestlohn légal (12,82 € / 13,90 €) sur le Grundlohn ; deux homonymes peuvent partager une PNr DATEV (`datevPnrPruefliste`) ; numéro de Klärung réservé avant l'écriture (trou possible) ; Konfig et `urlaubsentgelt` non datés (changent les mois clos).

## 10. Inventaire

Table : fichier → lignes → exports → nombre de bancs qui l'importent (annexe C).

## Annexe A — BUGS-947, constats paie (table complète)

### 1. Table

Légende : PROUVÉE = CORRIGÉE-PROUVÉE · SANS BANC = CORRIGÉE-SANS-BANC · PRÉSENTE = ENCORE PRÉSENTE.

### L12 (lohn / antraege-Abzug) — 37 réfs

| Réf | Résumé | État 32i | Banc / preuve |
|---|---|---|---|
| L12 JOSAN-V2-F18 | navigation mois débordait (setMonth sur un 31) | PROUVÉE | l12/JOSAN-V2-F18.test.js (7 : « la navigation par mois ne déborde plus ») |
| L12 S165-3 (HIGH) | Vormonat-Brutto sans kategorienJeMa → faux sauts | PROUVÉE | l12/S165-3.test.js ① + ③ (l'écran passe la carte aux 3 appels) |
| L12 S165-2 | Vormonat = mois de DONNÉES précédent, pas calendrier | PROUVÉE | l12/S165-3.test.js ② |
| L12 S165-5 | mémoire Prüfassistent idem | PROUVÉE (texte source) | l12/S165-3.test.js ③ |
| L12 S161-8 | Büro `pruefen` sans droit ni freigabeSperre | PROUVÉE | l12/S161-8.test.js ① ② (Freigabe verrouille, profil refusé) |
| L12 S161-7 | neuDatum « 1.2.26 » accepté | PROUVÉE | l12/S161-8.test.js (« 1.2.26 est refusé ») |
| L12 S161-5 | mois courant local au lieu de Berlin | PROUVÉE (texte source) | l12/S161-8.test.js (« la source nomme Europe/Berlin ») |
| L12 R1-4 | cloche Büro `ma:` vers vue `lohn` | PROUVÉE | l12/S161-8.test.js R1-4 |
| L12 S163-5 | mois de pure retenue sans page Nachweis | PROUVÉE | l12/S163-5.test.js |
| L12 S166-7 | cas Klärung verworfen encore clarifiable | PROUVÉE | l12/S166-7.test.js |
| L12 R1-5 | cloche Klärung vers `plan` | PROUVÉE | l12/S166-7.test.js R1-5 |
| L12 S167-6 | Abzug pris deux fois (nom + maId) | PROUVÉE | l12/S167-6.test.js |
| L12 S167-8 | 2 Büro le même jour : le 2e perdu au Nachweis | PROUVÉE | l12/S167-8.test.js (« s'additionnent ») |
| L12 S168-3 | lohnZeilenVon tire un homonyme d'un autre maId | PROUVÉE | l12/S168-3.test.js (« le nom ne parle que des lignes ORPHELINES ») |
| L12 S167-1 | dateLabel UTC | PROUVÉE | l12/S168-3.test.js S167-1 |
| L12 S167-3 | sommes non arrondies (0.30000000000000004) | PROUVÉE | l12/S168-3.test.js S167-3 |
| L12 S168-2 | Vormonat 0 € = silence | PROUVÉE | l12/S168-3.test.js S168-2 |
| L12 JOSAN-V2-L15 (routé) | toast Lohnabzug = montant total au lieu du partiel | PROUVÉE | l12/JOSAN-V2-L15.test.js |
| L12 S091-7 | coupe Vorschuss héritée irréversible | PROUVÉE | l12/S091-6-7-S092-4.test.js |
| L12 S092-4 | journal Abzug dit « abgezogen » sur coupe partielle | PROUVÉE | l12/S091-6-7-S092-4.test.js |
| L12 L16-9 (routé) | formation / unbezahlt déduits du Urlaub payé | PROUVÉE | l12/L16-9-urlaubVerbuchen-art.test.js |
| L12 S163-4 | nom de fichier Verlauf = 1 mois, contenu = série | PROUVÉE (texte source) | src/modules/lohn/__tests__/agenten-r01-exportfelder-und-dateiname.test.js (`zeitraum: spanne`) |
| L12 S162-3 | BueroTab : homme sans heures validées sans ligne ; ligne sans maId doublée | SANS BANC | code BueroTab.jsx:364-426 (union buero/erfasst, index `ohneId`). Risque : régression silencieuse du récap Büro (heures non réclamées) |
| L12 S162-8 / S166-1 | pied du tableau = total de tous malgré la recherche | SANS BANC | LohnBereich.jsx:533 `summeGezeigt` + 1273 « Summe (Auswahl) ». Risque : affichage seulement |
| L12 S163-2 | écran brutto ≠ PDF bruttoGerundet | SANS BANC | LohnBereich.jsx:1279. Risque : cents écran/PDF |
| L12 S163-7 / S164-2 | setKonfig relance → unhandled rejection | SANS BANC | LohnBereich.jsx:~2015-2037 (`return false`, plus de `throw`) |
| L12 S164-1 | taux NZ/SZ/FZ sans règle active : rien ne dit pourquoi | SANS BANC | LohnBereich.jsx:2087-2111 (`if(!ziel) return` + jeton ambre, pas de toast par choix Wortlaut 249) |
| L12 S164-4 | VMA satz vide = 0 € accepté | SANS BANC | LohnBereich.jsx:2164-2186 (refus si `!(satz>0)`). Risque : VMA à 0 € posé sans alerte si régression |
| L12 S164-5 | journal écrit avant la règle | SANS BANC (partielle) | LohnBereich.jsx:2047-2066, 2294 : ordre inversé, mais `setStammdaten` n'est pas attendu → un échec asynchrone de la persistance laisse encore l'entrée Verlauf. MINEURE, non prouvée par script |
| L12 S164-6 | Ziel-Wochenstunden : trace avant écriture | SANS BANC | LohnBereich.jsx:2373 (plus de `spur`, trace dans setKonfig) |
| L12 S164-7 | champ % vidé = 0 % stocké | SANS BANC | LohnBereich.jsx:2453 + jeton ambre |
| L12 S165-1 | mois d'atterrissage figé avant l'arrivée des données | SANS BANC | LohnBereich.jsx:390-397 (`mkGewaehlt` dérivé) |
| L12 S165-4 | heuteIso hors deps du mémo | SANS BANC | LohnBereich.jsx:537-542 (`heuteTag` en dep) |
| L12 S165-6 | csv/datev/gesamt sans try/catch | SANS BANC | LohnBereich.jsx:843-924 (`exportFehler`) |
| L12 (banc D-IDEM) | Büro eintragen rejoué sans clef paie 2× | PROUVÉE | l12/buero-eintragen-rejeu-sans-clef.test.js (hors compte audit) |
| L12 n°437 | toast de catch LohnBereich sans type | PROUVÉE | l12/ein-fehler-spricht-nicht-wie-ein-erfolg.test.js (hors compte audit) |

### L03 — part paie (lib/lohn.js, lib/nachweis.js) + routés L16 — 15 réfs

| Réf | Résumé | État 32i | Banc / preuve |
|---|---|---|---|
| L03 S073-3 | Feiertage figés 2026 | PROUVÉE | l03/S073-3.test.js (7) |
| L03 S073-5 | override Ist : ratio net/brut > 1 gonfle les Zuschläge | PROUVÉE | l03/S073-5-S073-7.test.js |
| L03 S073-7 | idem (10 h de nuit pour 4) | PROUVÉE | l03/S073-5-S073-7.test.js |
| L03 S074-3 (= L16 A.2/L192-193) | `\|\|15` mange un 0 voulu (istToleranz, urlaubTage, zielStunden) | PROUVÉE | l03/S046-3-S074-3.test.js + l16/l16-vivants « A.2/L192-193 » |
| L03 S073-6 | « 25:99 » accepté comme fenêtre | PROUVÉE | lib/__tests__/sim5-x18-zuschlag-gelebte-minuten.test.js:152 ; p1.mjs → `{list:[],sum:0}`. NB : « 20:75 » paie encore une NZ tant que `lohn_revue_lib` est AUS (p4.mjs) = G5, déjà au bus (l-revue-c) |
| L03 S073-8 | `null` dans regeln → TypeError | SANS BANC | lohn.js:586,720 `if(!r\|\|!r.aktiv…)` ; p1.mjs : règle null ignorée, NZ calculée |
| L03 S074-1 | normPausen [{h:0}] → [] → pause 0 | SANS BANC | lohn.js:891-895 ; p1.mjs → PAUSE_DEF rendu |
| L03 S074-2 | `\|\|2`/`\|\|8` pour preis/verbrauch | SANS BANC | lohn.js:996 `??` ; p1.mjs → 0 et 0 gardés |
| L03 S075-3 | (lib/nachweis.js matériel) mètres perdus au re-réglage | PROUVÉE | l03/S075-3.test.js |
| L03 S075-4 | zahlVon « 1.234,5 » | PROUVÉE | l03/S071-3-S071-4-S075-4.test.js |
| L03 S068-2 | « 0 h im Lohn » pour 0,004 | PROUVÉE | l03/S068-1-S068-2-S068-3.test.js |
| L16-50 (→L03) | « storniert » minuscule payé | PROUVÉE | l03/L16-50.test.js (8) + l16-vivants A#50 ; p1.mjs (4 casses → lohn:false) |
| L16 A.2/LL480-L4186 + S6 (→L03 REJETE, →L01 NON FAIT) | l'Ist suit la CASE (id positionnel), pas la personne | **PRÉSENTE** | rot-ll480.test.js + p2.mjs (détail §3.1) |
| L03 S124-7 (routé L10) | une case matériel par ligne | REJETÉE | RAPPORT-L03 « Les refus » ② ; banc constat l03/S124-7.test.js |
| L03 refus ③ A.2/LL480 (moitié lib) | garde sur nom dans istEinsatz | REJETÉE (L03) — mais voir PRÉSENTE ci-dessus : l'argument « le relevé ne porte aucun nom » est périmé, saveIst écrit `maId` et `name` depuis (App.jsx:20612) | — |

### L01 (App.jsx, part Lohn) + routés L16 → L01 — 25 réfs

| Réf | Résumé | État 32i | Banc / preuve |
|---|---|---|---|
| L01 S015-1 | suppression d'un taux sur `sd` périmé | PROUVÉE | l01/S015-1.test.js |
| L01 S030-5 | MaGeld : noms en minuscules + « ohne Zuschläge » faux | PROUVÉE | l01/lot10-les-cinq-derniers.test.js ; texte actuel « ohne Abzüge » |
| L16 A.2/L1998 | même note MaGeld | PROUVÉE (= S030-5) | idem |
| L01 S030-6 | Lohn freigeben sans fiche Stammdaten (fail-open) | SANS BANC | App.jsx:16461 « Kein Stammdatensatz — Lohn nicht freigebbar » |
| L01 S012-5 | Urlaub non verbucht sans message | SANS BANC | déplacé : src/modules/abwesenheit/wirkung.js:67 |
| L01 S014-4 | notification Lohn-Datei identique non renvoyée | SANS BANC | App.jsx:13866 id `…:"+fid` |
| L01 S014-8 | logEreignis lohn rejet non géré | SANS BANC | App.jsx:13998 `.catch(…)` |
| L01 S016-3 | setLohn sur fermeture périmée | SANS BANC | App.jsx:14905 `setLohn(p=>…)` |
| L01 S018-6 | Brutto PDF ±1 ct | SANS BANC | App.jsx:16146,16196 `katSum` |
| L01 S018-7 | toggleAb (« abgerechnet ») sans garde mois clos ni droit | **PRÉSENTE (partielle)** | droit ajouté au COCHAGE seul ; aucune garde de mois clos → rot-s018-7.test.js (détail §3.2) |
| L01 S019-4 | « LO setzen ✓ » sans garde | SANS BANC (moitié) | App.jsx:16856 : verrou paie + clôture centrale. Droit d'écriture : pas de `darfLohn` à l'écran (QM lit lohnmonat), garde serveur NON VÉRIFIABLE ici |
| L01 S026-4 | Vorschuss −300 / 0 accepté | SANS BANC | App.jsx:21947 `!(+betrag>0)` |
| L16-16 | Ist 00:00 refusé | PROUVÉE | l16/l16-vivants A#16 (joue la garde) |
| L16-17 | frappe Ist remplacée par valeur périmée | PROUVÉE | l01/l16-17-ist-zeit-frappe.test.js + l16-vivants A#17 |
| L16-54 | Stundenkonto weeks.length×ziel | PROUVÉE | l16-vivants A#54 |
| L16 S1 / A.2/LL4183 | saveIst ressuscite une Ist refusée | PROUVÉE | l01/l16-a2-droits-et-decisions.test.js |
| L16 A.2/LL3063 | filtre « nur OK » sur statut brut | PROUVÉE | l01/l16-a2-droits-et-decisions.test.js ; App.jsx:16319/16437 `statusWirkung(e.status).lohn` |
| L16-47 | seed MA contient loehne + PIN | PROUVÉE | l01/defaut-47-seed-ohne-geheimnisse.test.js (18) — conséquence PIN = décision propriétaire, hors paie |
| L16-48 | DATEV heures ≠ montant | PROUVÉE (déjà corrigé avant 947) | n195-die-stunden-die-man-zahlt, paie-kette-ein-monat-alle-flaechen (verts) |
| L16-49 | PDF Lohnabrechnung idem | PROUVÉE (déjà corrigé) | lib/__tests__/n322-die-lohnabrechnung… |
| L16-18 | NZ dimanche → lundi (heure d'hiver) | PROUVÉE / VOULUE | lib/__tests__/lohn.test.js, r33-lohn-betraege ; règle d'horloge = décision 11.11 (schalter C) |
| L16 A.2/LL238-240 | von==bis = 24 h | PROUVÉE / VOULUE | l16-vivants « netMinutes von==bis rend 0 » ; 07:00–07:00 refusé = décision 11.11 (schalter G) |
| L16 X11 / T11 | renommer détache Zeitbefund (dwKey) | PROUVÉE | l01/l16-x11-umbenennen.test.js (22/22) |
| L16 App.jsx:4349 (L01 NON FAIT) | `ROLE_TOPICS[drole]` inconnu → 6 sujets dont `lohn` | **PRÉSENTE** | rot-role-topics.test.js (détail §3.3) |
| L16 X10 | heures plan / euros Ist | PROUVÉE | famille Lohn/DATEV/PDF : n195, paie-kette ; résidu FinanzenView = X17 (hors paie) |

### Autres lots, part paie — 13 réfs

| Réf | Résumé | État 32i | Banc / preuve |
|---|---|---|---|
| L09 D1 (L15→L09) abrechnungSetzen | rejeu = 2 lignes de décompte | PROUVÉE | l09/abrechnungSetzen-rejeu.test.js |
| L09 S205-5 | minutenZahl(' ') = 0 | PROUVÉE | l09/S205-S206-S207-zeitbefund.test.js |
| L09 S205-6 | euroCent −x.5 arrondi asymétrique | PROUVÉE | idem |
| L09 S205-8 | ist sans von/bis efface le marqueur de paie | PROUVÉE | idem |
| L08 S112-8 | Lohnbuch : `null===null` prête le Büro d'autrui | SANS BANC | dokumentation/buecher/lohn.js:62-64 — **résidu voisin PRÉSENT** (homonyme à maId différent, §3.4) |
| L08 S113-1 | Kennzahlen mois sous libellé semaine | SANS BANC | buecher/lohn.js:83-110 + `sub:"Monatswerte"` |
| L08 S113-2 / S113-3 | ligne null fait planter le Lohnbuch | SANS BANC | buecher/lohn.js:100,121-127 `filter((e)=>e && …)` |
| L08 S112-7 | seuil 0 ignoré | PROUVÉE | l08/LOW-dokumentation.test.js |
| L08 S101-6 | lohnexport.hinterlegen sans overrides | PROUVÉE | l08/MEDIUM-dateien-datencenter.test.js |
| L04 S085-3 | taux / Zusatz supprimés restent en table | PROUVÉE | l04/S085-3.test.js |
| L14 R1-1 | banc familie18 DATEV `>=0` toujours vrai | SANS BANC (banc lui-même corrigé) | src/__tests__/lauf500.familie18.test.js:241 (commentaire, assertion remplacée) |
| CLÔTURE §5.2 | pastille Doppel lit `gemeldet` seul (touche un chiffre de paie) | VOULUE | décision du propriétaire 09.10 « Doppelschicht = GEMELDET ALS » (RAPPORT-L01 l.195-260) ; App.jsx:7779 inchangé |

### Rejetées à l'audit (partie E de TOUS-LES-BUGS) — 36, non réexaminées une à une

REJETÉE (motif écrit dans TOUS-LES-BUGS.md §E) : S073-4, S074-4, S074-5, S074-6, S074-7 (lohnsaetze.js), S075-5, S161-6,
S162-1, S162-2, S162-4, S162-5, S162-6, S162-7, S163-1, S163-3, S163-6, S163-8, S164-3, S164-8, S165-7, S165-8, S166-2,
S166-3, S166-4, S166-5, S166-6, S166-8, S167-2, S167-4, S167-5, S167-7, S168-1, S168-4, R1-6, R1-7, R1-22 ; et côté App
S001-8, S003-6, S018-8, S026-6 (istToleranz `||15` jugé « voulu » à l'époque, depuis corrigé par S074-3).

### Hors défaut : TRAIN-3-DETTES et ROUTAGE-DEPUIS-L11

- TRAIN-3-DETTES : aucune faute de paie ; seulement des citations de bancs (`lohn/buero.js` 279→327, 238) — jouées le 17.10.
- ROUTAGE-DEPUIS-L11 : lot L12 = 3 dettes de lint (`VerwaltungBereich.jsx` purity ×2, `lohn/__tests__/n-buero-papierkorb…test.js:33` no-unused-vars) — pas des fautes.
- « Non faits » de la clôture : L01 = 7 → part paie : A.2/LL480 (PRÉSENTE), App.jsx:4349 ROLE_TOPICS (PRÉSENTE), A.2/L192-193 (fait chez L03, PROUVÉE) ; les 4 autres (X5 Hinweise, X17 Finanzen, T5/X8 ZUGRIFF, A.2/LL954 session par nom, 44 revDate) hors paie. L15 = 3 (012, R2-60, R3-54) : aucun paie. L16 = 65 vivants : part paie = 50, A.2/L192-193, A.2/LL480/S6, 16, 17, 54, S1, LL3063, L1998, 47, X10, X11, 9 → tous corrigés-prouvés SAUF A.2/LL480/S6 (PRÉSENTE) ; T2/X7① (RLS : `state:lohnsaetze`/`lohnkosten` sont protégés, le reste = droits, hors paie).

### 2. Compte par état (constats paie, hors 36 rejets audit et hors 2 bancs « hors compte »)

| État | Nombre |
|---|---|
| CORRIGÉE-PROUVÉE (banc vert rejoué) | 53 (L12 22 · L03 9 · L01/L16 15 · autres 7) — dont L16-18 et LL238-240 aussi VOULUES (décisions 11.11) |
| CORRIGÉE-SANS-BANC (code relu juste, aucun banc) | 31 (L12 15 · L03 3 · L01 8 · autres 5) — dont 2 partielles : S164-5, S019-4 |
| ENCORE PRÉSENTE | 3 (A.2/LL480+S6 MAJEURE, S018-7 partielle MINEURE, App.jsx:4333 ROLE_TOPICS MINEURE) + 1 résidu voisin neuf (Lohnbuch homonyme, MINEURE) |
| REJETÉE / VOULUE | 3 (S124-7 ; refus L03 ③, périmé ; Doppel = décision 09.10) + 36 rejets d'audit listés |
| NON VÉRIFIABLE ICI | 0 constat entier ; seulement la garde serveur derrière S018-7 / S019-4 (`lohn_abrechnungsstand`, RPC du plan) |

Lus / total : **90 / 90** constats paie (37 L12 + 15 L03 + 25 L01/L16 + 13 autres), plus 36 rejets d'audit listés sans réexamen.


## Annexe B — autres anciens audits, constats Lohn (table complète)

### 1. Table

| # | Source + réf | Résumé (1 ligne) | État 32i | Banc / preuve |
|---|---|---|---|---|
| 1 | AUDIT-FINDINGS JOSAN-P0-002 | Le Lohn ne voyait aucun Vorschuss (`liste()` inexistant) | CORRIGÉE-PROUVÉE | interaktion.repository-methodes ; LohnabzuegeTab.jsx:242 `uebersicht()` |
| 2 | AUDIT-FINDINGS JOSAN-P1-004 | Clés d'invalidation `sonstige_antraege` mortes | CORRIGÉE-PROUVÉE | interaktion.invalidation-clefs |
| 3 | AUDIT-STATE JOSAN-P1-004 (marqué OUVERT) | Vorschuss `beantragt` absent de l'onglet Abzüge | CORRIGÉE-PROUVÉE | LohnabzuegeTab.jsx:514 « wartet auf Entscheidung » ; interaktion.repository-methodes |
| 4 | AUDIT-FINDINGS JOSAN-P1-009 | `state:nachweis` (corrections AZK) hors sauvegarde/reset | CORRIGÉE-PROUVÉE | interaktion.backup-portee |
| 5 | AUDIT-FINDINGS JOSAN-P0-003 | Bouton « am 15. abgezogen » : `vorschussAbziehen` non exposé | CORRIGÉE-PROUVÉE | interaktion.repository-surface |
| 6 | AUDIT-FINDINGS JOSAN-P0-004 | Nachweis : Zusatz global au lieu du barème individuel | CORRIGÉE-PROUVÉE | interaktion.nachweis-zusatz |
| 7 | ARCHITEKTUR-AUDIT §16 | LohnMonatView/LohnSaetzeView legacy en double de LohnBereich | REJETÉE/VOULUE | n°241 (RETEST l.49) : deux portes gardées, noms de fichier distincts ; banc n241 |
| 8 | BLOC27B P08 | Campagne Lohn (calcul, AZK, Nachweis, DATEV, Sperre) | CORRIGÉE-PROUVÉE | szenario.27b-P08-lohn |
| 9 | AUDIT-TRACEABILITY n°24 | Lohnabzug vorschlagen/bestätigen/ablehnen + cloches | CORRIGÉE-PROUVÉE | kraftstoff/lohnabzug.test.js, n237 |
| 10 | AUDIT-TRACEABILITY n°37 | Grundlohn individuel par MA | CORRIGÉE-PROUVÉE | stundenlohn/k3-stundenlohn-lohnzeilen-alle-seiten |
| 11 | AUDIT-TRACEABILITY n°114/115 | Übersicht Vorschüsse + ABZUG FÄLLIG (15.) | CORRIGÉE-PROUVÉE | repository-surface ; antraege s30-vorschuss-tor-und-monat |
| 12 | AUDIT-TRACEABILITY §3 | « Fonction réellement exercée » sans effet direct sur le Zusatz | REJETÉE/VOULUE | Décision 11.11 F « Lohngruppe du contrat » (lohn-entscheide.md §1 F) |
| 13 | FRAGEN-WILFRID Q1 | ÜZ : compteur ou majoration | CORRIGÉE-PROUVÉE | n282-die-ueberzeit-gehoert-dem-konto (+ décision B AZK 01.09) |
| 14 | FRAGEN-WILFRID Q3 / RETEST l.28 | Lohnart DATEV fixe et saisissable | CORRIGÉE-PROUVÉE | n292-die-lohnart-hing-an-der-reihenfolge |
| 15 | RETEST l.152 | Lohnart DATEV positionnelle (laNext=8100) | CORRIGÉE-PROUVÉE | n292 ; ZUSCHLAG_DEF lohn.js:146-149 `lohnart` figé |
| 16 | RETEST l.29 / REGISTRE n229 | ÜZ portée en majoration jusqu'aux exports | REJETÉE/VOULUE (rétractée 19.08) | remplacée par n282 (vert) |
| 17 | RETEST l.31 / REGISTRE n223 | Férié non travaillé payé côté chantier | CORRIGÉE-PROUVÉE | n223, n272 (décision 19.08 : chantier = travail réel, Büro = payé) |
| 18 | RETEST l.132 | n°272 cas ③ férié Büro prouvé seulement au banc | CORRIGÉE-PROUVÉE | n272 |
| 19 | RETEST l.134 (P0) | n°275 Stundenzettel lit le plan, la paie l'Ist | CORRIGÉE-PROUVÉE | n275-der-stundenzettel-las-den-plan |
| 20 | RETEST l.136 | n°276 journal AZK Büro jugé contre le contrat chantier | CORRIGÉE-PROUVÉE | n276-das-buerokonto-hatte-zwei-salden |
| 21 | RETEST l.140 | n°277 série PDF mêle Büro et chantier | CORRIGÉE-PROUVÉE | n277-die-serie-mischte-buero-und-baustelle |
| 22 | RETEST l.41 | n°235 solde d'Urlaub = réellement pris | CORRIGÉE-PROUVÉE | verwaltung/n235 |
| 23 | RETEST l.43 | revalidation après n°236 (klaerung, abschluss) | CORRIGÉE-PROUVÉE | n236-die-freigabe-gab-nichts-frei |
| 24 | RETEST l.45 / REGISTRE n237 | Lohnabzug refusé n'arrive pas au MA | CORRIGÉE-PROUVÉE | kraftstoff/n237 |
| 25 | RETEST l.48 | Photo du mois : brut seulement, Abzug après clôture invisible | CORRIGÉE-PROUVÉE | abschluss/n240 |
| 26 | RETEST l.49 | Deux portes DATEV, même nom de fichier | CORRIGÉE-PROUVÉE | n241 |
| 27 | RETEST l.151 | TEST 48 cumuls après retrait clé `uez` | CORRIGÉE-PROUVÉE | n282, n231 |
| 28 | RETEST l.205 (P0) | n°321 nom divergent d'une espace éteint heures/absences | CORRIGÉE-PROUVÉE | lib/n321-der-name-als-schluessel |
| 29 | RETEST l.207 | Bulletin PDF / argent sous nom divergent | CORRIGÉE-PROUVÉE | n321 (famille) |
| 30 | RETEST l.86 (P0) / INVARIANTS « migration qui ferme la paie » | Paie lisible par toute session | CORRIGÉE-PROUVÉE au banc PGlite ; prod NON VÉRIFIABLE ICI | lohn/__tests__/audit/lohndroits-temoins-pglite |
| 31 | RETEST l.88 (P0) | Fermeture de la paie jamais vue à l'écran sous profil non autorisé | NON VÉRIFIABLE ICI | exige un compte prod (RESERVE(compte)) |
| 32 | RETEST l.89 | `state:lohnabschluss`/`bueroabschluss` lecture non discriminée | NON VÉRIFIABLE ICI | RESERVE(donnée) : aucune clôture en prod |
| 33 | INVARIANTS n°231 | Mois clos : photo 709,29 € vs export 759,91 € | CORRIGÉE-PROUVÉE | n231-die-exporttuer-liest-den-abschluss |
| 34 | INVARIANTS n°232 | Le Abschluss n'était pas un diplôme | CORRIGÉE-PROUVÉE | abschluss/n232 |
| 35 | INVARIANTS n°233 | Case Ausfall-bezahlt lue par une seule porte (621,29 vs 558 €) | CORRIGÉE-PROUVÉE | n233 |
| 36 | REGISTRE n113 / n134 / n224 / n230 | Abzüge Lohn-Monat ; Lohn change jamais en silence ; catégories payées ; euro à 2 arrondis | CORRIGÉE-PROUVÉE | n113, n134, n224, n230 |
| 37 | REGISTRE n467 / n469 / n472 / n482 | Ancres des écrans Lohn ; Schulung sans heures ; bouton Freigabe à côté du cadenas ; 5 copies d'arrondi | CORRIGÉE-PROUVÉE | n467, n469, n472, n482 |
| 38 | TEST-FINAL RESULTATS « Question ouverte » | La paie compte des Schichten non eues | CORRIGÉE-PROUVÉE | lib/sim5-ligne3-schicht-confirmee-non-realisee ; NICHT_DURCHGEFUEHRT |
| 39 | TEST-FINAL RESULTATS DÉFAUT 5 | Règle Prüfassistent « sans Durchführung » jamais exécutable | CORRIGÉE-PROUVÉE | pruefassistent.erreichbar, pruefassistent.ziele (pruefassistent.js:115 pose `durchgefuehrt`) |
| 40 | TEST-FINAL RESULTATS DÉFAUT 6 | Date de Schicht reculée d'un jour (UTC) | CORRIGÉE-PROUVÉE | pruefassistent.js:101 `isoDay` ; bancs pruefassistent.* |
| 41 | TEST-FINAL RESULTATS CONSTAT Feiertag | Case Feiertag dormante | CORRIGÉE-PROUVÉE / VOULUE | n223, n272 (règle 19.08) |
| 42 | TEST-FINAL RESULTATS S-071 | Deux écrans, deux salaires (Stichtag connu d'une porte) | CORRIGÉE-PROUVÉE | src/__tests__/audit.lohn.test.js (`istBestandGeschuetzt`) |
| 43 | TEST-FINAL 03-AUTH TF-114 | EL : `lohnauto` en lecture | REJETÉE/VOULUE (remplacée) | G40 Wilfrid 09.11 « l'EL ne voit EN AUCUN CAS les salaires » ; roles.js:279, migration 20261109110000 ; lohndroits-temoins-pglite |
| 44 | TEST-FINAL 03-AUTH TF-119 | Profil lohn : 4 écrans, pas rentab/kosten | CORRIGÉE-SANS-BANC dédié | roles.js:354 (vérifié à la lecture) |
| 45 | SIM5 DECISIONS ligne ③ | Confirmée non réalisée : 3 cas, Ausfall bezahlt sans Zuschläge | CORRIGÉE-PROUVÉE | sim5-ligne3 |
| 46 | SIM5 KORREKTUR-LOHN ABW-LOHN-AUSFALL-BEZAHLT-ZUSCHLAEGE-CASE-01 | La case « Zuschläge einrechnen » viole la règle absolue | CORRIGÉE-PROUVÉE dès 01.10 ; avant = VOULUE (D1 26.10) | d1-ausfall-bezahlt-nie-zuschlaege-ab-oktober ; lohn.js:136-142 |
| 47 | SIM5 KORREKTUR-LOHN ABW-LOHN-CATALOGUE-100SI-01 + ABW-LOHN-MO5-ZUSATZ-INDIVIDUEL-FEST-01 | 100 SI = 0 €, M05 Zusatz faux | REJETÉE (donnée semée, pas code) | RENDU.md « corrigé-donnée » |
| 48 | SIM5 KORREKTUR-LOHN ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01 | Deux écrans, deux nombres d'hommes | REJETÉE (retirée par l'auteur 25.10) | ECARTS.jsonl |
| 49 | SIM5 evidence ABW-LOHNSAETZE-PT409-01 | `lohnsatz_schreiben` 409 `satz_geaendert`, 100 SI ne tient pas | CORRIGÉE-PROUVÉE | kollision/lohnsaetze-tabellenmodus-elision ; lohnsaetze.js:350 `tabelleNachziehen` |
| 50 | SIM5 evidence ORDRE-PAIE-3-PROZENT | Pourcentage du Zuschlag à une seule place | CORRIGÉE-PROUVÉE | sim5-ordre-paie-3-prozent-eine-stelle |
| 51 | SIM5 evidence X05-REFUS-PAIE-CINQ-LANGUES / X05-LOHN-DATEIEN | Refus de paie sans motif / non traduit | CORRIGÉE-PROUVÉE | sim5-x05-refus-der-paie-fuenf-sprachen |
| 52 | SIM5 evidence ORDRE-PAIE-4-CENTIME + paie-uez-azk (A17 0,00 € octobre) | Paie au centime sur le monde SIM5 | NON VÉRIFIABLE ICI | mesures sur données staging (comptes p-rolle-*), absentes ici |
| 53 | SIM5 SOLL-ABGLEICH(-CODE) | Taux, UP, Büro, Pause | CONCORDE (aucun écart) | — |
| 54 | VT2609 app-befunde BueroTab.jsx:376-409 | « ⬇ DATEV (Büro) » sans garde de rôle | CORRIGÉE-SANS-BANC | BueroTab.jsx:140 `darfExportieren`, :516 ; agenten-szenario-14 ne teste pas la garde |
| 55 | VT2609 app-befunde App.jsx LohnMonatView | CSV/DATEV legacy exportés sans contrôle de droit | CORRIGÉE-SANS-BANC | App.jsx:16249 `darfExport`, :16502/:16524/:16685-16687 |
| 56 | VT2609 app-befunde LohnBereich freigeben | Freigabe signée « Lohnbuchhaltung » quel que soit le profil | CORRIGÉE-SANS-BANC (Freigabe) ; Abzüge CORRIGÉE-PROUVÉE | LohnBereich.jsx:785 `freigabeAkteur` (pas de banc) ; parcours-053-1111/abzug-bearbeiter-name |
| 57 | VT2609 app-befunde KlaerungTab « Fall anlegen » | Bouton jamais désactivé | CORRIGÉE-SANS-BANC | KlaerungTab.jsx:292 `disabled` |
| 58 | VT2609 app-befunde klaerung.js | 5 portes sans garde de rôle | CORRIGÉE (garde de session) — sans banc dédié | klaerung.js:766 `torWache("lohn")` ; preuve verte `proofs/vt2609-gardes-session.test.js` |
| 59 | VT2609 app-befunde KlaerungTab STATUS_FARBE | « geklärt » et « freigegeben » même vert | CORRIGÉE-SANS-BANC (distinction) | KlaerungTab.jsx:47-60 ; agenten-form-klaerung-fiche ne teste que l'existence des couleurs |
| 60 | VT2609 app-befunde klaerung.js:541-557 | Asymétrie de verrou de mois (anlegen/geklaert sans) | **ENCORE PRÉSENTE** (MINEURE) | déjà couverte par `audit-1111/l08-klaerung-monat-zu.rouge` (rouge avec LOHN_AUDIT_ROUGE=1) |
| 61 | VT2609 app-befunde LohnBereich vs nachweis.js | FZ « standard » 125 (écran) vs 100 (Nachweis) | REJETÉE/VOULUE | G10 tranché 08.08 (nachweis.js:59-68) ; 125 = règle de paie z-fei |
| 62 | VT2609 app-befunde buero.js | eintragen/pruefen/monatPruefen/konditionSetzen sans garde | CORRIGÉE-PROUVÉE | buero.js:904 `torWache("buero")` ; agenten-buero-kondition-entfernen (refus verwaltung) + preuve verte |
| 63 | VT2609 app-befunde LohnBereich pdf() | Refus « Keine Einsätze » quand il manque la Freigabe | CORRIGÉE-SANS-BANC | LohnBereich.jsx:1718-1724 |
| 64 | VT2609 app-befunde lohn/repository nachweisErzeugt | Aucune trace relisible pour qui remet le Stundenzettel | REJETÉE (« remarque, pas défaut », classe D) | — |
| 65 | VT2609 app-befunde antraege/repository abzugStornieren | Coupe de Vorschuss reprise ne peut plus revenir dans son mois | **ENCORE PRÉSENTE** (MAJEURE) | preuve rouge `proofs/vt2609-vorschuss-storno-gleicher-monat.test.js` |
| 66 | VT2609 app-befunde kraftstoff lohnabzugVorschlagen | Seule porte de retenue sans rôle | CORRIGÉE (garde de session) — sans banc dédié | kraftstoff/repository.js:2988 `torWache("kraftstoff")` ; preuve verte |
| 67 | VT2609 app-befunde BueroTab réouvertures | Büro rouvre au 1er clic, chantier par frage() | **ENCORE PRÉSENTE** (MINEURE) | preuve rouge `proofs/vt2609-buero-oeffnen-frage.test.js` ; BueroTab.jsx:860-869 dit « la question … au pupitre » |
| 68 | VT2609 app-befunde LohnabzuegeTab | « ✕ abgelehnt » et « ⚠ überfällig » même pastille rouge | **ENCORE PRÉSENTE** (MINEURE) | preuve rouge `proofs/vt2609-abzug-chip.test.js` |
| 69 | VT2609 app-befunde-2 abschluss | Réouverture promet une cloche au MA jamais envoyée | CORRIGÉE-PROUVÉE | k3-17-abschluss-dialoge-ehrlich (MonatsAbschluss.jsx:234) |
| 70 | VT2609 app-befunde-2 MonatsAbschluss | « nur die Geschäftsführung kann … öffnen » plus étroit que la porte | CORRIGÉE-PROUVÉE | k3-17-abschluss-dialoge-ehrlich |
| 71 | VT2609 offene-anker einsatzleiter-durch-klaerung-lohn | Fiche disant AKTION_LABEL lohnklaerung_* absent | REJETÉE (fiche fausse, code déjà juste) | verlauf/aktionen.js |
| 72 | GESAMT-K4 G10 | Masque € du Verlauf client seul, vide si `drole` vide | CORRIGÉE-PROUVÉE (Fixgehalt) ; taux horaires derrière AUS n°26 | lohnMaske.js (liste blanche) ; n490-lohnsatz-maske ; serveur `verlauf_ohne_fixgehalt` NON VÉRIFIABLE ICI |
| 73 | GESAMT-K4 G14 | Lohnkosten créées seulement par master/chefin en Statistik | CORRIGÉE-PROUVÉE | b-r33-lohnkosten-ablage-am-lohnmonat ; App.jsx:5878 LohnkostenAblage |
| 74 | GESAMT-K4 G40 | EL lit 9 clés Lohn (Q23) | REJETÉE/VOULUE puis corrigée (G40 09.11) | migration 20261109110000_g40 ; lohndroits-temoins-pglite |
| 75 | GESAMT-K4 G43 | `lohn_ma_uuid` résout par lower(name), ignore `aktiv` | **ENCORE PRÉSENTE** (MAJEURE, serveur) | preuve rouge `proofs/g43-lohn-ma-uuid.test.js` (+ `.mjs`) |
| 76 | GESAMT-K4 G38 | `invite` : 2e compte sur une fiche lit ses PDF de paie | NON VÉRIFIABLE ICI | edge function admin-accounts + décision Inhaber |
| 77 | BUSINESS-AUDIT-20261104 E7/E9 #17 | `lohn_exporte.art` sans CHECK | NON VÉRIFIABLE ICI | CHECK serveur « après mesure » staging |
| 78 | BUSINESS-AUDIT-20261104 E5 | Cloche « Nachweis erzeugt » (tab mort) | CORRIGÉE (✓ dans CIRCUIT.md) | lohn/repository.js:749 ; banc non identifié → CORRIGÉE-SANS-BANC |
| 79 | REVUE-1111 dokumentation audit n°14/15 | buecher/lohn.js « 1 Tagen », « 7.5 h » | CORRIGÉE-PROUVÉE | lot-k6-dokumentation-audit-14-15-16 |
| 80 | REVUE-1111 dokumentation audit n°16 | Beleg en double dans le ZIP | CORRIGÉE-PROUVÉE | dokumentation/repository.js:1484 ; lot-k6-… |
| 81 | LN-ABGLEICH KONFORMITAET « Fehler der App » | Lohn-Monat ne demandait la chaîne AZK que si la probe sans Vormonat voyait un Abbau | CORRIGÉE-PROUVÉE | ln-konformitaet-regeln, ln-abgleich-* (lohn, verts) |
| 82 | LN-ABGLEICH KONFORMITAET LN-OPT ①–⑨ | Pause, NZ 6 h, AZK vortragen, FZ, Werkstudent, VMA 999 | REJETÉE/VOULUE | décisions 09.11 + 11.11 (lohn-entscheide.md A–G) ; ln-optimierung-0911, m2-lohn-entscheide-1111 |

### 2. Compte par état (82 lignes, 96 constats Lohn lus — certaines lignes en regroupent plusieurs)

| État | Lignes |
|---|---|
| CORRIGÉE-PROUVÉE | 50 (dont #30 et #72 avec une part serveur/prod non vérifiable ; #41 et #46 en partie voulues) |
| CORRIGÉE-SANS-BANC | 10 (#44, 54, 55, 56, 57, 58, 59, 63, 66, 78) |
| ENCORE PRÉSENTE | 5 (#60, 65, 67, 68, 75) : 2 MAJEURES, 3 MINEURES, 0 BLOQUANTE |
| REJETÉE / VOULUE | 11 (#7, 12, 16, 43, 47, 48, 61, 64, 71, 74, 82) |
| NON VÉRIFIABLE ICI | 5 (#31, 32, 52, 76, 77) |
| CONCORDE (pas un écart) | 1 (#53) |
| **Total** | **82** |

## Annexe C — inventaire

| fichier | lignes | exports | bancs (fichiers qui l’importent) |
|---|---|---|---|
| src/lib/datevPersonalnr.js | 147 | 11 (datevPnrEingabe, datevPnrGueltig, datevPnr, datevPnrVon, datevPnrSpeichern, datevPnrPruefliste, …) | 6 |
| src/lib/lnAbgleich.js | 162 | 17 (LN_ABGLEICH_AB, LN_ABGLEICH_FELDER, LN_AUS, setLnAbgleichStandard, lnAbgleichStandard, LN_KONFORMITAET_FELDER, …) | 10 |
| src/lib/lnOptimierung.js | 308 | 40 (LN_OPTIMIERUNG_AB, AZK_STANDARD_VORTRAGEN, AZK_MODUS_JE_MA, MINIJOB_REST_INS_AZK, PAUSE_AUS_SCHICHTMODELL, NZ_MAX_6H, …) | 2 |
| src/lib/lnw.js | 1013 | 25 (LNW_LIEST_IST, lnwMitIstzeiten, NICHTS_ZU_MELDEN, HELFER_CODES, HELFER_MARKE, PLANZEITEN_TEXT, …) | 59 |
| src/lib/lnwMaterial.js | 1071 | 48 (VORLAGE, VORLAGEN, AUFTRAGNEHMER, AUFTRAGGEBER_INFRAGO, MATERIAL_MODUS, MATERIAL_MODI, …) | 17 |
| src/lib/lnwPlanEingaben.js | 369 | 18 (schichtSid, PLANFOLGER_OFFEN, PLANFOLGER_STANDARD_TYP, OHNE_KUNDE, kundeFuerPlan, einsaetzeIso, …) | 10 |
| src/lib/lnwStand.js | 434 | 14 (lnwOriginal, STAND_QUELLE, STAND_TEXT, PLAN_ZUKUNFT_TOLERANZ_MS, standInDerZukunft, planStand, …) | 8 |
| src/lib/lnwVordruck.js | 557 | 28 (FWD_ZEILEN_PRO_BLATT, INFRAGO_ZEILEN_PRO_BLATT, INFRAGO_BUERO_HINWEIS, MATERIAL_HINWEIS, TAGE_HINWEIS, FWD_SPALTEN, …) | 29 |
| src/lib/lohn.js | 1484 | 88 (LOHN_KOSTEN_KATEGORIEN, istLohnKosten, lohnMonatSperrtKosten, statusWirkung, AUSFALL_BEZAHLT_ZUSCHLAEGE, AUSFALL_OHNE_ZUSCHLAEGE_AB, …) | 1197 |
| src/lib/lohnarten.js | 79 | 17 (ABZUG_LOHNARTEN, VMA_LOHNART, VMA_BEZEICHNUNG, MINDEST_LOHNART, MINDEST_BEZEICHNUNG, AZK_ABBAU_LOHNART, …) | 16 |
| src/lib/lohnsaetze.js | 1180 | 27 (STAMMDATEN_KEY, LOHNSAETZE_KEY, LOHN_FELDER, lohnTeil, ohneLohnTeil, verschmelzen, …) | 95 |
| src/lib/nachweis.js | 1055 | 45 (KOPF_FELDER, spaltenVorlage, zahlVon, tagVon, vorlageVon, modusVon, …) | 179 |
| src/lib/vertrag.js | 300 | 27 (VERTRAGSARTEN, vertragsart, istVollzeit, istTeilzeit, krankBezahlt, vertragKommaSetzen, …) | 55 |
| src/modules/lohn/abwesenheitHinweise.js | 98 | 3 (krankKetten, krankAbSiebterWoche, urlaubKuerzungUnbezahlt) | 2 |
| src/modules/lohn/abzugBearbeiter.js | 21 | 1 (abzugBearbeiter) | 1 |
| src/modules/lohn/abzugFolgeMonat.js | 46 | 2 (auswegAusMonatsRefus, abzugBestaetigenMitAusweg) | 1 |
| src/modules/lohn/abzugVerfuegbar.js | 41 | 1 (abzugVerfuegbar) | 1 |
| src/modules/lohn/aufstockungSpalte.js | 26 | 3 (aufstockungAn, aufstockungSumme, mitAufstockung) | 0 |
| src/modules/lohn/azk.js | 189 | 9 (AZK_KORREKTUR_KEY, AZK_GRUND_FEHLT, AZK_ZIEL_FEHLT, AZK_STUNDEN_FEHLT, AZK_STUNDEN_MASSLOS, AZK_SCHON_ZURUECK, …) | 6 |
| src/modules/lohn/azkAuszahlungMonat.js | 258 | 10 (azkGuthabenBezahlbarFuer, azkGuthabenBezahlbarSchirm, azkKetteSchirm, einsaetzeJeName, azkAuszahlungJeMa, azkAuszahlungBauer, …) | 24 |
| src/modules/lohn/azkAuszahlungRegel.js | 231 | 16 (AZK_AUSZAHLUNG_AB_STANDARD, AZK_ABBAU_BEZAHLT_STANDARD, AZK_ABBAU_OHNE_GUTHABEN_STANDARD, AZK_AUFBAU_AUSGEZAHLT_STANDARD, azkAuszahlungEinstellungen, azkAuszahlungGilt, …) | 5 |
| src/modules/lohn/azkEinstellungen.js | 187 | 9 (EIN_MONAT_FEHLT, EIN_ZIEL_FEHLT, EIN_LEER, EIN_GRENZEN, EIN_GRUND_FEHLT, EIN_NICHT_GEFUNDEN, …) | 5 |
| src/modules/lohn/azkEinstellungenRegel.js | 208 | 15 (AZK_EINSTELLUNGEN_KEY, ZIEL_STANDARD, TAGESREFERENZ_STANDARD, ARBEITSTAGE_STANDARD, monatOk, AZK_FELDER, …) | 3 |
| src/modules/lohn/azkFolgemonat.js | 107 | 4 (azkFolgemonat, azkEinbehaltGedeckelt, azkFolgemonatGeld, azkSchlussauszahlung) | 3 |
| src/modules/lohn/azkMonatsentscheidRegel.js | 166 | 21 (AZK_ENTSCHEID_ART, ENTSCHEID_FELDER, AUFBAU_WAHL, ABBAU_WAHL, ENTSCHEID_TEXT, AZK_VORSCHLAG_ALT, …) | 2 |
| src/modules/lohn/azkVormonatGrund.js | 121 | 10 (AZK_VORMONAT_GRUND_FEHLT, AZK_VORMONAT_GRUND_STANDARD, azkVormonatAendert, azkVormonatIstGeldquelle, AZK_VORMONAT_FOLGEMONAT_SCHALTER, azkVormonatGrundNoetig, …) | 3 |
| src/modules/lohn/buero.js | 1422 | 35 (BUERO_KEY, BUERO_QK, BUERO_KONFIG_KEY, BUERO_ABSCHLUSS_KEY, BUERO_QUELLEN, seedeDemoBuero, …) | 162 |
| src/modules/lohn/bueroAusgleich.js | 69 | 4 (bueroLohnVoll, bueroStandAlt, bueroAusgleich, bueroMitAusgleich) | 1 |
| src/modules/lohn/bueroAussendienst.js | 52 | 2 (bueroAussendienstDazu, bueroAussendienstDatev) | 1 |
| src/modules/lohn/bueroKalender.js | 397 | 16 (AUSNAHME_ARTEN, GRUND_PFLICHT, TAG_ARTEN, TAG_QUELLEN, EINTRAG_QUELLEN, ART_LABEL, …) | 4 |
| src/modules/lohn/bueroNachweisExcel.js | 165 | 7 (MONATSNAMEN, bueroTagesZeile, bueroNachweisModell, bueroNachweisMappe, bueroNachweisExcelHerunterladen, RASTER_CODES, …) | 3 |
| src/modules/lohn/bueroNachweisPdf.js | 112 | 4 (bueroNachweisPdfZellen, bueroNachweisSeite, bueroNachweisPdfDok, bueroNachweisPdfHerunterladen) | 1 |
| src/modules/lohn/bueroNetz.js | 17 | 2 (BUERO_OHNE_NETZ_TEXT, bueroOhneNetzMelden) | 1 |
| src/modules/lohn/bueroPersonal.js | 470 | 56 (FICHE_FELDER, bueroFicheFehler, bueroFicheFelder, bueroFicheNeu, DISPO_VERZEICHNIS_KEY, dispoProfile, …) | 13 |
| src/modules/lohn/bueroPlausi.js | 132 | 7 (BUERO_STUNDEN_RUECKFRAGE, BUERO_STUNDEN_MAX, bueroNetto, bueroStundenGrenze, bueroRueckfragen, bueroOhneSatzPruefliste, …) | 3 |
| src/modules/lohn/components/AbwesenheitHinweise.jsx | 50 | 3 (KRANK_7_WOCHE_TEXT, UNBEZAHLT_KUERZUNG_TEXT, default) | 3 |
| src/modules/lohn/components/AzkAuszahlungFelder.jsx | 89 | 1 (default) | 2 |
| src/modules/lohn/components/AzkEinstellungen.jsx | 188 | 1 (default) | 4 |
| src/modules/lohn/components/AzkModusJeMa.jsx | 55 | 1 (default) | 0 |
| src/modules/lohn/components/AzkMonatsentscheid.jsx | 121 | 1 (default) | 4 |
| src/modules/lohn/components/BueroKalender.jsx | 437 | 1 (default) | 5 |
| src/modules/lohn/components/BueroPersonal.jsx | 300 | 1 (default) | 15 |
| src/modules/lohn/components/BueroTab.jsx | 1045 | 1 (default) | 35 |
| src/modules/lohn/components/DatevPnrFeld.jsx | 39 | 1 (default) | 2 |
| src/modules/lohn/components/DatevPnrUebernahme.jsx | 105 | 1 (default) | 1 |
| src/modules/lohn/components/EinsatzbereichFeld.jsx | 83 | 2 (BueroHinweis, default) | 2 |
| src/modules/lohn/components/FeiertageListe.jsx | 64 | 1 (default) | 1 |
| src/modules/lohn/components/IstzeitFehltHinweis.jsx | 62 | 2 (tageOhneIstzeit, default) | 3 |
| src/modules/lohn/components/KlaerungTab.jsx | 598 | 1 (default) | 10 |
| src/modules/lohn/components/KonditionenGueltigAb.jsx | 364 | 1 (default) | 6 |
| src/modules/lohn/components/LohnBereich.jsx | 2808 | 3 (vorMonat, verschiebe, default) | 100 |
| src/modules/lohn/components/LohnBetragHinweis.jsx | 25 | 2 (LOHN_BETRAG_HINWEIS, default) | 1 |
| src/modules/lohn/components/LohnSperrenBaustelle.jsx | 45 | 1 (default) | 1 |
| src/modules/lohn/components/LohnabzuegeTab.jsx | 654 | 1 (default) | 17 |
| src/modules/lohn/components/NachweisSammelPdf.jsx | 41 | 1 (default) | 2 |
| src/modules/lohn/components/NachweisTab.jsx | 645 | 1 (default) | 26 |
| src/modules/lohn/components/PruefassistentPanel.jsx | 368 | 1 (default) | 12 |
| src/modules/lohn/components/RechnungsausgangImport.jsx | 41 | 1 (default) | 3 |
| src/modules/lohn/components/SammelFreigabeKnopf.jsx | 58 | 1 (default) | 4 |
| src/modules/lohn/components/SammelRuecknahmeKnopf.jsx | 82 | 1 (default) | 3 |
| src/modules/lohn/components/StundensatzMatrix.jsx | 84 | 2 (StundensatzAbweichungen, default) | 4 |
| src/modules/lohn/components/VertragsWochenstunden.jsx | 100 | 1 (default) | 7 |
| src/modules/lohn/components/VmaAussendienstFeld.jsx | 36 | 1 (default) | 0 |
| src/modules/lohn/components/ZuschlagRegelZusatz.jsx | 89 | 3 (ZuschlagEinheitWahl, UezSchwelle, UezHinweis) | 4 |
| src/modules/lohn/components/ZuschlagSaetze.jsx | 117 | 1 (default) | 6 |
| src/modules/lohn/components/bueroPersonalSchirm.js | 37 | 5 (KONDITIONEN_LIEST, KONDITIONEN_LESEFEHLER, konfigStand, konditionenSperre, fehlerText) | 1 |
| src/modules/lohn/components/klaerungSchirm.js | 36 | 3 (klaerungLeseStand, klaerungZaehler, neuerFrageRuf) | 1 |
| src/modules/lohn/components/nachweis/AussendienstKnopf.jsx | 37 | 1 (default) | 0 |
| src/modules/lohn/components/nachweis/schirmRegeln.js | 67 | 7 (nachweisQuellenStand, NACHWEIS_QUELLEN_TEXT, journalArtText, journalDatum, AZK_KORREKTUR_UNGUELTIG, AZK_KORREKTUR_PFLICHT, …) | 7 |
| src/modules/lohn/components/nachweis/stammdatenSchreiben.js | 5 | 1 (StammdatenSchreiben) | 0 |
| src/modules/lohn/components/sammelRueckfrage.jsx | 36 | 1 (sammelRueckfrage) | 2 |
| src/modules/lohn/components/zahlLesbar.js | 8 | 2 (ZAHL_UNLESBAR, zahlUnlesbar) | 1 |
| src/modules/lohn/components/zuschlagSaetzeSchirm.js | 18 | 2 (ZS_SPERRE, zsSperre) | 1 |
| src/modules/lohn/datevGrundlage.js | 38 | 3 (GRUNDLAGE_OHNE_LOHNARTEN, datevGrundlageZeilen, datevGrundlageCsv) | 4 |
| src/modules/lohn/datevOhnePnr.js | 62 | 3 (datevZeilenOhnePnr, datevOhnePnrListe, datevOhnePnrFragen) | 1 |
| src/modules/lohn/datevPnrUebernahme.js | 179 | 11 (STATUS, normName, namensRang, pnrListeLesen, aktiveFiches, kandidaten, …) | 3 |
| src/modules/lohn/einheit.js | 212 | 6 (LOHN_EINGAENGE, doppelteZustaendigkeiten, lohnMonatKarte, lohnMonatSumme, lohnMonatEinheitlich, lohnDivergenz) | 9 |
| src/modules/lohn/export.js | 101 | 1 (mitarbeiterVerlaufDokument) | 21 |
| src/modules/lohn/farben.js | 51 | 2 (AMBER_LESBAR, FOND_JETON) | 2 |
| src/modules/lohn/freigabeNetz.js | 23 | 4 (FREIGABE_OHNE_NETZ_TEXT, FREIGABE_WARTET_TEXT, istOhneNetz, freigabeKnopfText) | 1 |
| src/modules/lohn/hooks.js | 93 | 4 (LOHN_KONFIG_Q, useLohnKonfig, useLohnVorschauQuellen, useLohnSonderfaelle) | 238 |
| src/modules/lohn/index.js | 39 | 0 () | 82 |
| src/modules/lohn/klaerung.js | 782 | 17 (LOHN_KLAERUNG_KEY, LOHN_KLAERUNG_QK, LOHN_KLAERUNG_STATUS, offeneFaelle, verworfeneFaelle, offeneFaelleImMonat, …) | 48 |
| src/modules/lohn/klaerungNummer.js | 58 | 3 (NUMMER_FRIST_MS, nummerWaehlen, serverNummer) | 1 |
| src/modules/lohn/kollisionText.js | 25 | 2 (istLohnKollision, lohnKollisionText) | 1 |
| src/modules/lohn/konditionen.js | 660 | 30 (KONDITION_ARTEN, KONDITION_ALLE, KONDITION_ART_LABEL, konditionOhneMitarbeiter, KONDITION_ALLE_OHNE_MA, konditionSchluessel, …) | 28 |
| src/modules/lohn/konditionenVorladen.js | 37 | 1 (useKonditionenVorladen) | 1 |
| src/modules/lohn/lnAbgleichVergleich.js | 175 | 2 (lnAbgleichVergleich, lnAbgleichVergleichCsv) | 6 |
| src/modules/lohn/logic.js | 2056 | 63 (LOHN_KONFIG_DEF, normLohnKonfig, PERIODEN, periodeLabel, periodenKey, periodenTitel, …) | 1750 |
| src/modules/lohn/lohnAusgleich.js | 179 | 9 (wiedergeoeffnet, bereitsAusgezahltStand, ausgleichNoetig, abschlussVorher, altRegelAbschluss, auszahlungsStand, …) | 3 |
| src/modules/lohn/lohnMonatQuelle.js | 199 | 16 (lohnEinsaetzeAus, lohnZaehltMarkiert, lohnMonatKonfig, kategorienJeMaBauer, lohnMonatArgumente, ausgleichArgument, …) | 20 |
| src/modules/lohn/lohnMonatRezept.js | 107 | 4 (LOHN_MONAT_LAGER, lohnMonatRechner, lohnMonatZeileRechner, geldMonateVon) | 6 |
| src/modules/lohn/lohnSperrenBaustelle.js | 47 | 4 (LOHNSPERREN_RECHT, OHNE_AKTE_GRUND, kastenEinsaetze, lohnSperrenBaustelle) | 3 |
| src/modules/lohn/meineAbrechnungen.js | 65 | 2 (meineLohnabrechnungen, abrechnungenAnzeigen) | 3 |
| src/modules/lohn/mindestGrund.js | 61 | 10 (MINDEST_GRUND_PFLICHT, MINDEST_GRUND_AB, mindestGrundAb, MINDEST_OHNE_GRUND, MINDEST_GRUND_HINWEIS, mindestGrundPflicht, …) | 3 |
| src/modules/lohn/monatsende.js | 73 | 4 (konstatRueckfrage, konstatZaehlerText, nachweisBaustelleFuer, sammelNachweise) | 9 |
| src/modules/lohn/monatsgrenze.js | 37 | 3 (NACHTSCHICHT_MONATSENDE_TEXT, schichtUeberMonatsende, monatsendeSchichten) | 2 |
| src/modules/lohn/nachweis.js | 1374 | 23 (NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER, NACHWEIS_SAETZE_STANDARD, nachweisSaetze, VMA_STANDARD, zuschlagSatzLabel, vmaRegel, …) | 179 |
| src/modules/lohn/nachweisGrundzeile.js | 32 | 1 (grundlohnZeile) | 1 |
| src/modules/lohn/nachweisPdf.js | 426 | 8 (damierGitter, kopfTitelSchreiben, zeichneSeite, neuesDok, nachweisPdfErzeugen, nachweisLeereVorlagePdf, …) | 16 |
| src/modules/lohn/nachweisQuellen.js | 46 | 2 (NACHWEIS_QUELLEN_KEY, nachweisQuellenLesen) | 3 |
| src/modules/lohn/nachweisSammelPdf.js | 21 | 1 (nachweisSammelPdfErzeugen) | 1 |
| src/modules/lohn/nachweisVorlage.js | 267 | 5 (vmaLabel, mindestLabel, VORLAGE_FARBEN, leereVorlageDaten, nachweisVorlageDaten) | 27 |
| src/modules/lohn/pruefassistent.js | 624 | 15 (PRUEF_VERTRAG_VOLUMEN_SCHALTER, LOHN_PRUEF_REGELN_STANDARD, lohnPruefRegelnMitStandard, lohnZeilenAus, lohnBlocker, lohnAnomalien, …) | 27 |
| src/modules/lohn/rechnungsausgangImport.js | 41 | 3 (IMPORT_RECHT, darfImportieren, registerEinlesen) | 1 |
| src/modules/lohn/rechte.js | 92 | 6 (LOHN_STANDARD, lohnSchreibRollen, darfLohn, rechtEntzogenText, lohnRolleFehler, NUR_SUIVI_ROLLEN) | 31 |
| src/modules/lohn/repository.js | 1140 | 35 (LOHN_KONFIG_KEY, lohnBackend, LOHN_FREIGABE_KEY, LOHN_FREIGABE_QK, FREIGEGEBEN, ZURUECKGENOMMEN, …) | 1785 |
| src/modules/lohn/sammelfreigabe.js | 356 | 3 (SAMMEL_RUECKNAHME_SCHALTER, lohnSammelRepository, freigabeFehler) | 8 |
| src/modules/lohn/sonderfall.js | 146 | 4 (LOHN_SONDERFALL_KEY, SONDERFALL_GRUND_FEHLT, SONDERFALL_TAG_FEHLT, sonderfallRepository) | 5 |
| src/modules/lohn/sonderfallNamen.js | 97 | 3 (sonderfaelleUmhaengen, freigabenUmhaengen, sonderfallNamenRepository) | 2 |
| src/modules/lohn/stundenkontoGutschrift.js | 67 | 2 (abwesenheitsTage, stundenkontoGutschrift) | 1 |
| src/modules/lohn/stundenlohnFeld.js | 26 | 1 (default) | 3 |
| src/modules/lohn/stundenlohnTabelle.js | 176 | 11 (geschlosseneMonate, konditionFuerFeld, stundenlohnWeg, stammdatenHeute, LEEREN_GESCHLOSSEN_TEXT, stundenlohnSetzen, …) | 5 |
| src/modules/lohn/stundensatz.js | 126 | 3 (stundensatzAm, matrixZelle, stundenlohnAbweichungen) | 8 |
| src/modules/lohn/urlaubsentgelt.js | 72 | 3 (URLAUBSENTGELT_WOCHEN, urlaubsentgelt13Wochen, urlaubStundensatz) | 1 |
| src/modules/lohn/useAzkAuszahlung.js | 74 | 7 (AZK_EINSTELLUNGEN_QK, AZK_AUSZAHLUNG_KETTE_QK, AZK_LESEFEHLER_SPERRE_SCHALTER, azkAuszahlungKetteLesen, azkEinstellungenLesen, useAzkAuszahlung, …) | 5 |
| src/modules/lohn/useLohnAusgleich.js | 38 | 1 (useLohnAusgleich) | 1 |
| src/modules/lohn/vertragsWochen.js | 101 | 7 (STUNDENKONTO_STANDARD, wochenstundenEintraege, vertragsWochenstunden, stundenkontoSoll, wochenstundenSetzen, montagVonIsoWoche, …) | 5 |
| src/modules/lohn/vormonatVergleich.js | 15 | 1 (vormonatVergleich) | 1 |
| src/modules/lohn/zuschlagSaetze.js | 294 | 25 (ZUSCHLAG_RECHT, darfZuschlaegeBearbeiten, istSamstagsZuschlag, SAMSTAG_AUS, ZS_NUR_LESEN, ZS_FS, …) | 5 |
