# RÉSULTAT DE L'AUDIT — part de M5 (A, M1, M5 ; branches m1/ m2/ a/ m4/)
Tri fait par M5 le 14.11 à 06:00Z, sur les fichiers poussés à cette heure-là. Lecture seule. Doublons retirés (même branche et même fonction, ou même ordre). Rien n'a été posé.

## 0. LECTURE RAPIDE (pour le propriétaire)
1. **Ce qui est en prod** : la majorité. Environ la moitié des fonctions des branches, et plus de 6 ordres sur 10 ont leur preuve en prod.
2. **Ce qui attend seulement le train 39** : les ordres « PAS EN PROD, au 39 » sont écrits et rangés dans le 39, mais pas encore posés. **Poser le 39 en règle une grosse part.**
3. **Ce qui est hors prod ET hors 39** : les fonctions « À REPRENDRE » (axe 1, section 2, rangées par branche) et les ordres « PAS EN PROD, sur une branche » (axe 2, section 4). Ce sont les vrais oubliés. Il faut les réécrire sur la tête d'aujourd'hui.
4. **Ce qui n'a jamais été écrit** : les ordres « PAS EN PROD, jamais écrit » (section 4, ligne « (jamais écrit) »).
5. **Écart à corriger** : les migrations 433070 et 433080 sont en base (staging et prod) mais absentes du dépôt de prod. Elles n'existent que sur a/d8-1114.
6. Refusé par le propriétaire, donc à ne pas livrer : AD-4, vidéo, 030100, T45, R1 et les autres déjà dits.

## 1. En bref
- **Branches** : 974 fonctions distinctes jugées.
  - DÉJÀ en prod : **532**
  - À REPRENDRE : **427**
  - DÉJÀ au 39 seulement (pas encore en prod) : **13**
  - REFUSÉ PROPRIÉTAIRE : **2**
  - 127 branches portent au moins une fonction À REPRENDRE.
- **Ordres** : 4730 ordres distincts jugés.
  - EN PROD (preuve) : **2861**
  - autre (conduite, sans verdict) : **702**
  - PAS EN PROD, sur une branche : **590**
  - PAS EN PROD, au 39 : **430**
  - PAS EN PROD, jamais écrit : **77**
  - PAS EN PROD, aucun code attendu (ordre de conduite / docs) : **60**
  - REFUSÉ PROPRIÉTAIRE : **10**
- **Branches citées par des ordres PAS EN PROD et absentes de la découpe des branches** : 104. Elles relèvent des lots de M3 ou de M4 (m3/, coord/, fix/, feat/), ou sont à ajouter.

## 2. À REPRENDRE — par branche (axe 1)

### a/ba11-e1-1111 (1)
- É1 (DÉFAUT 1 de M1.ba-11) : la porte du planning `torBestaetigt` suit la règle de la paie (`statusFuer`) quand `aktuelleVersion ≠ v`, derrière l'interrupteur AUS `lohn:bestaetigt_ein_richter` — *Côté paie DÉJÀ au 39 : src/modules/lohn/bestaetigtRichter.js:29 (`BESTAETIGT_EIN_RICHTER_SCHALTER`), qui attend `bestaetigtEinRichterQuelleSetzen` de lib/woche.js ; clé déjà dans src/lib/echtzeitKarte*

### a/chef-uniques-magold-1111 (1)
- sous-titre du bouton or « QR-Code scannen » sans opacity:.75 (contraste [montant] → [montant]:1 de jour) — *39 : src/styles/ma-app.js:738 porte encore « opacity:.75 ». 1 ligne remplacée + le bloc W3_MA du générateur palette-zu-modul (banc mq2-generator-regen ⑤). Écran : app MA, bouton or. Pas de clé.*

### a/corr-g3-divers-1111 (3)
- P064-02 : un brouillon Miete ouvert avant la modif d'un autre onglet ne l'écrase plus — *absent PROD et 39. src/modules/material/miete.js:69 MIETE_FEHLER + `veraltet` (+1) ; mieteGesten.js:35 entwurfAus garde `stand` (+1) ; repository.js:3306 refuse si stand ≠ geaendertAm/createdAt (+1). *
- P064-06 : le geste Freigabe/Ablehnung zurücknehmen NOMME l'article — *PROD et 39 MaterialVerfolgung.jsx:668 montrent maName · menge+einheit · baustelle, sans le nom de l'article. Mettre `a.name` en tête (1 ligne). Jeton material (M4). Écran Material › Verfolgung*
- Radar : « 1 offener Vorschlag » au singulier — *PROD MaterialVerfolgung.jsx:895 garde le pluriel seul. 1 ligne + entrée i18n. Jeton material (M4). Écran Material › Verfolgung*

### a/d8-1114 (5)
- D8 ① 433070 : schicht_version_sync, schicht_storno_benachrichtigen, presence_genehmigt_pruefen sans zuweisungen sous read_from[d8:ohne_zuweisungen] — *supabase/migrations/20261113433070_d8_e1_schichten_presence_ohne_zuweisungen.sql (146 l.) absente du 39 et de la prod (git grep « d8:ohne_zuweisungen » = 0 sur les deux). Dépend : ETAT-CIBLE.json (con*
- D8 ③ 433080 : push_nicht_stoeren_lage sans zuweisungen (même clé) — *20261113433080_d8_e3_push_nicht_stoeren_ohne_zuweisungen.sql (74 l.), absente 39/prod. Ordre : après 433070.*
- D8 ⑥ 433090 v2 : zuweisungen à l'arrêt pour les clients sous AUS (garde trg_000_d8_zu, laisse passer pg_trigger_depth()>1) — *20261113433090_d8_e6_zuweisungen_zu.sql (78 l.), absente 39/prod (« trg_000_d8_zu » = 0). Clé d8:zuweisungen_zu AUS.*
- D8 décision 4 : 433100 buero_tag_nicht_doppelt relu sur schicht_zeilen.gemeldet_mitarbeiter_id (clé d8:buero_zeile…) — *20261113433100_d8_buero_tag_schicht_zeilen.sql (79 l.), absente 39/prod ; la fonction buero_tag_nicht_doppelt existe dans le 39 (7 fichiers) dans sa forme d'avant.*
- D8 décision 4 : 433110 ArbZG serveur relu sur schicht_zeilen.gemeldet_mitarbeiter_id — *20261113433110_d8_arbzg_schicht_zeilen.sql (150 l.), absente 39/prod. Les 5 : relecture A.mig, staging puis prod (M4).*

### a/g13-demo-1112 (2)
- G13 (a) : sous AN de planung:globale_demo_kv, la Globale Demo garde le plan au KV (préfixe demo:) — *39 : src/data/repositories/planung.js sans g13DemoImKv (git grep G13*
- G13 (b), sans AUS : la garde d'activation de la Globale Demo compte le défaut d'équipe du plan (carte sans « planung » = tables) — *39 : src/modules/demo/global.js sans g13PlanungKarte. +21 lignes (1 remplacée + bloc). Effet : refuse d'allumer la démo tant que le plan lit les tables. Écran : allumage Globale Demo.*

### a/hotfix-ecrans-bureau-1111 (1)
- HOTFIX-ECRANS bureau lot 3 : champs (input.inp, select.inp, w-betrag) et petits gestes (ca-btn.ca-sm, qmu-btn, btn-dark.sm, btn-addp, dc-blick-tab, btn-wa.sm, sx-link, drow.klickbar) à 44 px — *39 : src/styles/bueroEcrans.js sans le bloc « lot 3 » (git grep input.inp.w-betrag / .dc-blick-tab = 0 ; seul .ca-btn.ca-sm a min-width l.46). +4 lignes. Écran : Dokumentation, Löhne, Kosten, Statisti*

### a/kennzahlen-vorlauf-1112 (1)
- JA7 : Kennzahlen « vorlauf », le pire cas = le plus PETIT délai — *39 : src/lib/audit/kennzahlen.js:83 « schlechtester: sortiert[n - 1] » (le plus grand). 3 lignes remplacées (l.64 param schlechtestesEnde, l.83, l.183). src/lib → jeton M4. Écran : Kennzahlen (Auditma*

### a/kontrollen-wer-purge-1111 (1)
- purge des noms en clair des champs « wer » de la table FAKTEN (scripts/v10/lauf4/kontrollen.mjs) et des fichiers de jour du Drehbuch — *Part script : scripts/v10/lauf4/kontrollen.mjs — 55/73 (69cd1fec33) et 50/63 (15a7aab4b7) des lignes que la purge remplace sont ENCORE au 39 : les noms y sont toujours. Reprendre la purge sur la tête *

### a/l-audit-lohn-1111 (5)
- L01 (308afcaa53) : le calcul des heures du LN (lnwStunden → stundenDerRegeln) passe toutes les Stammdaten à zuschlaegeFuer, pour que les Stichtage pauseZuschlagAb / lnAbgleichAb jouent comme dans la paie — *src/lib/lnw.js (jeton src/lib) : 39:351 porte encore `zuschlaegeFuer({ zuschlaege: { ...Z, regeln } }…)` ; +1/−1 ; fichier bougé sur le 39 (+31/−16) mais ligne cible identique. Banc src/modules/lohn/_*
- L02 (abaee12276) : une Schicht « 00:00–24:00 » vaut 0 minute (au lieu de 1380) dans netMinutes, derrière un interrupteur — *src/lib/lohn.js (jeton src/lib) : 39:1078 `if(d===0)return 0` sans cas 1440 ; +11/−1 (lecteur lohnSchalterLeserSetzen/lohnSchalterAn ajouté en fin de fichier) ; src/data/backendFlag.js +2 (pose du lec*
- L03 (07a5099bea) : bruttoMinuten (LN) et pauseMinuten (Material) acceptent « 24:00 » = 1440 comme la paie — *src/lib/lnw.js 39:306 et src/lib/lnwMaterial.js 39:1054 refusent encore h=24 (jeton src/lib) ; +2/−2 ; fichiers bougés (+31/−16, +9/−9), lignes cibles identiques. Banc l03-lnw-bis-2400.rouge.test.js +*
- L20 (de725e7285) : un changement de contrat rétroactif écrit dans le Verlauf le contrat en vigueur la veille (vertragAm(ma, bis)) au lieu de celui d'aujourd'hui, derrière un interrupteur — *src/lib/vertrag.js (jeton src/lib) : 39:112 écrit encore `{ bis, vertrag: alt }` ; +11/−1 ; fichier bougé (+22/−3) : le 39 importe déjà `schalterAn as uovSchalterAn` de ../data/backendFlag.js (ligne 1*
- Rapport du lot 1 + patch L25 proposé non posé (e902337549, bdba06a317) : le relevé Ist suit la personne (istGehoertZu dans zeitbefund) — *RAPPORT-a-l-audit-lohn-1111.md (+17, puis +7/−8) et docs/AUDIT-1111/a-l-audit-lohn-L25-zeitbefund.patch (+80) absents du 39. Le patch L25 n'est pas posé au 39 (src/modules/zeitbefund/adapter.js:196 `z*

### a/l-audit-lohn-2-1111 (9)
- L01 (308afcaa53, même sha) — *idem ligne l-audit-lohn-1111 L01.*
- L02 (abaee12276, même sha) — *idem ligne l-audit-lohn-1111 L02.*
- L03 (07a5099bea, même sha) — *idem ligne l-audit-lohn-1111 L03.*
- L20 (de725e7285, même sha) — *idem ligne l-audit-lohn-1111 L20.*
- Rapport lot 1 + patch L25 (e902337549, bdba06a317, mêmes sha) — *idem ligne l-audit-lohn-1111 rapport.*
- ⑦ suite (0751ae2d5d) : gelebteMinuten (minutes vécues pour NZ/SZ) à l'heure murale de Berlin — *src/lib/lohn.js (jeton src/lib) : 39:1403-1412 lit encore `nullpunkt.setHours(0,0,0,0)` (heure de la machine) ; +24/−3 (fonction gelebteBerlin + import ligne 2). Dépend de datesSchalterAn/MINUTEN_BERL*
- ⑧ (831494a5ef) : bancs de comportement lnOptimierung (Stichtag, FZ ganze Schicht, minijobDeckeln, VMA Außendienst), aucune faute de code — *banc seul : src/lib/__tests__/audit-1111/lot2-08-lnoptimierung-verhalten.test.js +122, absent du 39 ; à rejouer sur le 39 (lnOptimierung, lohn.js ont bougé). Pas de code, pas d'interrupteur.*
- ⑨ (98ebe55af2) : bancs de comportement lohn.js (pauseMinFor, pauses globales, zuschlagBasisAm, gelebteMinuten), aucune faute de code — *banc seul : src/lib/__tests__/audit-1111/lot2-09-lohn-ohne-bank.test.js +94, absent du 39 ; à rejouer sur le 39 (lohn.js +16/−16).*
- Rapport lot 2 + patch ⑩ proposé non posé (22c04da55e) : la Rentabilität arrondit les lignes Lohn comme la paie (geldLinie) — *RAPPORT-a-l-audit-lohn-1111.md +19 et docs/AUDIT-1111/a-l-audit-lohn-P10-gf-rundung.patch (+86) absents du 39. Patch non posé au 39 : src/modules/statistik/logic.js:814 `lohnCt += ct(eur)` sans geldLi*

### a/l-audit-lohn-3-1111 (3)
- audit ⑩ (ba-07 F8) : la Rentabilität arrondit chaque ligne Lohn comme la paie (geldLinie) — *39 : src/modules/statistik/logic.js:814 « lohnCt += ct(eur) » sans geldLinie. 2 lignes remplacées (import l.? + 814). Change un CHIFFRE affiché (pas la paie) : décider la clé (M4). Écran : Statistik ›*
- audit ⑩ : la Rentabilität dit « inkl. VMA » quand son Lohn inclut le VMA versé (lohnVmaCt) — *39 : logic.js sans lohnVma ; src/modules/statistik/components/StatistikBereich.jsx (cellule Lohn) sans la mention. +3 l. logic.js, 1 l. remplacée StatistikBereich (conflit à blanc sur ce fichier).*
- audit ⑩ : CSV de la Rentabilität, colonne « davon VMA » en dernier, seulement si un VMA est versé — *39 : src/modules/statistik/logic.js:1814 (return [kopf.join(";")…] sans rentabilitaetCsvMitVma). +17 l. (fonction) + 1 l. remplacée. Export CSV.*

### a/l-audit-mix-1111 (7)
- F-01/F-02 calcFuelWeek : les euros de la semaine rejoignent l'écran, derrière un interrupteur AUS (flotte:fuelwk_treffpunkt) ; carte temps réel — *39 : src/lib/geld.js (3/3 anciennes, 0/19 nouvelles) ; src/lib/echtzeitKarte.js (0/1). Jeton src/lib. Clé AUS. Conflit à blanc sur echtzeitKarte.js.*
- T-01 : l'année ISO de l'adresse sur le calendrier de Berlin (kwSegment) ; copies privées d'isoJahr retirées (lnw.js, bedarfsprognose.js) — *39 : src/lib/navigation/adresse.js (6/6 anciennes), lnw.js (6/6), bedarfsprognose.js (7/7 ; conflit à blanc).*
- aup-pj-01 / VT2609 #15 : le renommage d'une Baustelle garde ses coordonnées vérifiées, l'adresse du Kasten suit — *39 : src/lib/adresseUmbenennen.js (4/4 et 1/1 anciennes), baustellen-adresse.js (1/9 nouvelles).*
- aup-pj-02 adresseZerlegen : une ville n'est plus prise pour un pays — *39 : src/lib/baustellen-adresse.js (1/1 ancienne).*
- T-05 Dauerauftrag « verpasst » ; T-06 lesehilfe.datumAus ; T-07 fachfragen (KW sans année) ; T-12 titres des manuels en allemand — *39 : src/lib/assistent/dauerauftraege.js (1/1), lesehilfe.js (3/3), fachfragen.js (2/2) + faktenraum.js (3/3) + dates.js (0/2), handbuchIndex.js (2/2). Écran : Assistent.*
- F-PLAN-04/05 Checkliste (année de l'annexe Personal ; « vollständig » sans jour à livrer) — *39 : src/lib/checkliste.js (1/1, 1/1 anciennes).*
- F-PLAN-11 zuweisungAvise : l'avis nomme le premier JOUR travaillé — *39 : src/modules/einsatzsteuerung/planStille.js (1/1 ancienne, 0/10 nouvelles).*

### a/l-f47-f94-1111 (1)
- F94 : « chefin » dans le STANDARD du catalogue (rechteKatalog.js + migration 20261111404700 update rechte_katalog.standard) — *Absent de la prod et du 39 : src/lib/rechteKatalog.js:105 `standard: ["master", "fuhrpark"]` (commentaire « GF ajoutée à tort », contraire à la décision n° 30) ; 404700 jamais posée. Travail : 1 ligne*

### a/l-perf-1111 (2)
- C1b : le préchargement Kraftstoff part après `load` et au premier vrai repos (requestIdleCallback sans délai forcé), plus au démarrage — *absent de PROD et du 39 : src/lib/kraftstoffVorladen.js:5 lance encore `Promise.resolve().then(lade)` ; App.jsx:4352 garde `imLeerlauf(…, 4000)`. Travail : src/lib/imLeerlauf.js +17 (export `nachDemSt*
- C4 : la veille de version (`installiereVersionswache`) s'installe après le chargement du document, garantie par la frist d'imLeerlauf — *absent de PROD et du 39 : src/main.jsx:172 appelle encore `installiereVersionswache()` au démarrage. Travail : src/lib/imLeerlauf.js +17 (export `nachDemLaden`), src/main.jsx +11/−1 (ligne 172 remplac*

### a/l-refus-10-1111 (2)
- H3 : `sonder.fuehrerschein_pflegen` — la Geschäftsführung (`chefin`) dans le standard client, comme le serveur (migration 20261111308000, DECISIONS-1111 n° 30) — *Serveur DÉJÀ : supabase/migrations/20261111308000_gf_fuehrerschein_pflegen.sql:2 (au 39 et au manifeste de prod). Manque le client : src/lib/rechteKatalog.js (+1/-1 : `standard: ["master", "fuhrpark",*
- G13 : banc rouge VOULU — la Globale Demo écrit dans les vraies tables du plan — *Banc seul (src/__tests__/l-refus-10/g13-globale-demo-plan-tabellen.rouge.test.js, +63), absent au 39 (21 % des lignes, des en-têtes communs). Le défaut qu'il nomme (démo globale → tables plan_*) reste*

### a/l-refus-7-1111 (1)
- ba04-7 : plus de 403 attendu à la 1re écriture d'une clé « à part » neuve (src/supabase.js, `app_state_lesbar` d'abord) — SANS interrupteur — *Même fonction que a/l-refus-9-1111 (sa version sous AUS, plus récente) : une seule reprise, par la version de l-refus-9 (ligne suivante). `setDirektPart` / `direktUeberPart` : ABSENTS au 39.*

### a/l-refus-9-1111 (1)
- ba04-7 : plus de 403 attendu à la 1re écriture d'une clé « à part » neuve, derrière l'interrupteur AUS `ecrire:direkt_part` — *src/supabase.js (+33, en fin de fichier : enveloppe de `SUPABASE_SPEICHER.set`, `direktPartAn`, `direktUeberPart`) — ABSENT au 39 ; dépend de `eigenSchreiben`, `eigenGelesen`, `intentKlient`, `readFro*

### a/l-refus-g13-1111 (1)
- mêmes deux fonctions que a/l-refus-10-1111 (H3 et G13 : commits 792f33edc6 et 6d919c9e43, identiques) — *Une seule reprise pour les deux branches : voir les deux lignes a/l-refus-10-1111 ci-dessus.*

### a/l-revue-b-1111 (14)
- n°48 : une correction qui ne nomme pas sa ligne ne corrige plus la première (zeilenIndex) — *39 : src/lib/dokument/korrektur.js et objekt.js gardent l'ancien code (2/2 et 4/4 anciennes lignes présentes, zeilenIndex absent). +23/+35 l. src/lib → jeton M4. Écran : Dokumente › Korrektur.*
- n°49 : le même nom, écrit autrement, n'est plus un autre responsable de collecte — *39 : src/lib/dokument/ablage.js garde l'ancienne recherche du Sammelverantwortlicher (4/4 anciennes lignes). +29 l.*
- n°39/n°41 : interrupteur AUS commun dokumente:schon_unterwegs_streng (schonUnterwegsStreng.js, ablage.js, kontrolleErfassenTuer.js) — *39 : src/lib/dokument/schonUnterwegsStreng.js absent ; git grep schon_unterwegs_streng = 0. +56 l. (neuf) + 2 l. ablage.js + 2 l. kontrolleErfassenTuer.js. Clé AUS + fiche.*
- n°50 : le retour garde l'attribution du premier retour — *39 : src/lib/dokument/ablage.js (ligne « am: new Date().toISOString(), von: akteurPerson(von) » encore là). +23 l.*
- n°51 : le placeholder est remesuré quand la vraie police du poste arrive (schriftenAbwarten) — *39 : src/lib/feldPassung.js sans schriftenAbwarten (2/2 anciennes lignes). +55 l.*
- n°52 : après une fermeture voulue, le refus du canal suivant se dit (défaut n°342) — *39 : src/lib/kanalstatus.js sans le bloc n°52. +28 l. Temps réel.*
- n°53 : un nom qui est le début d'un autre n'arrête plus la frappe — *39 : src/lib/feldVorschlaege.js garde « (alle*
- n°54 : la garde sur `dataset` tombe, le balayage des droits retrouve l'appel (torWache littéral) — *39 : src/lib/feldPassung.js (3/4 anciennes lignes) ; src/lib/dokument/ablage.js 1 l. +11 l.*
- n°55 : une heure n'est pas un nom (herkunft.js, siehtNachUhrzeitAus) — *39 : src/lib/herkunft.js (ancienne ligne présente, siehtNachUhrzeitAus absent). +29 l.*
- n°57 : un rôle inconnu n'est pas l'original (register.js, rohRolle) — *39 : src/lib/dokument/register.js (2/2 anciennes lignes). +32 l.*
- n°59 : deux instants ne se comparent pas comme du texte (acceptation gardée à tort) — *39 : src/lib/dokument/vertrauen.js:1187 compare encore `txt(a.am) > angenommenAm` (chaînes). +35 l. Faux vert du §3.6.*
- n°58 : une immatriculation cherchée dans un nom ne rend plus les papiers d'un autre véhicule (kennzeichenGrenze) — *39 : src/lib/dokument/suche.js:153 n'a que anrGrenze ; la ligne « frei.toUpperCase().replace(/\s+/g, "").includes(t.wert) » est encore là. +37 l.*
- P100-11 : la copie passwortFehlerText est retirée de kontenFehler.js (une seule source : fehlerKlartext) — *39 : src/lib/kontenFehler.js:162 exporte encore passwortFehlerText (20/20 anciennes lignes). −25/+11 l. Lecteurs de passwortFehlerText à rejouer.*
- PR-verw-l-04 (banc de mesure planFolger) ; ext21 papierkorb ⑧ (le compteur d'appels juge, pas le temps) — *bancs seulement (184ebf276d, 0b19f8ea76, 2ddb18cae1), aucun fichier d'app.*

### a/mod-tutorial-1111 (1)
- mod-tutorial 19 à 21 : WIP — rapport, causes des 12 chapitres mesurées, patch d'essai NON appliqué à src/lib — *aucun fichier d'app dans ces commits ; le reste (13 chapitres : fuhrpark, verwaltung, teamleiter, lohn, statistiker, projektmanager…, seiten.js) est à écrire sur la tête du jour (RAPPORT de la branche*

### a/off-l-03-lib-1112 (1)
- off-l-03 part 3 : les LECTURES voient le réseau mort (netzTot.js ; storage.js ohneNetzJetzt ; supabase.js sans reprises sous EIN) — *39 : src/data/netzTot.js absent ; src/lib/storage.js:461 ohneNetzJetzt = navigator.onLine seul ; src/supabase.js l.60 sans netzTot. +51 l. (fichier neuf) + 2 lignes remplacées (src/lib → jeton) + 1 (s*

### a/perf-plan-2-verlauf-1111 (1)
- perf-plan-2 : … aussi quand le `von` de la lecture entière est ANTÉRIEUR (Wochenplan : +1 ms → 2 × verlauf_seite) et quand elle a une borne `max` ≥ — *src/lib/verlaufTabelle.js:163 à élargir (la branche : +16 l., boucle sur LESEN_IM_FLUG, filtre am >= von, troncature → lecture propre). src/lib → jeton. Banc ed46264dcd (rouge sur la prod 33).*

### a/rev-chat-1111 (6)
- rev-chat 19/20 (K1-K3) : Alle Mitarbeiter et groupes — la saisie tapée pendant l'envoi reste, un texte corrigé part sous un nouvel id d'envoi, le fil ouvert se relit (30 s, retour d'onglet) — *absent PROD et 39 (pas de wiederLesen.js, pas d'entwurfFuer/alleSeit/alleDeltaMischen). Nouveau src/modules/chat/wiederLesen.js (+57) ; alleKanal.js +42 (entwurfFuer, alleSeit, alleDeltaMischen, à côt*
- rev-chat 24 (S-KOMM-22) : en mode tables, message d'un auteur supprimé compté non lu — *PROD et 39 src/modules/chat/repository.js:880 gardent `.neq("autor_id", uid)` (écarte autor_id NULL). Remplacer par `.or(\`autor_id.is.null,autor_id.neq.${uid}\`)` (1 ligne) + banc. Jeton src/modules/*
- rev-chat 25 (V-09) : Gesendet — sans résultat, la 3e étape dit « Ergebnis », pas « Erledigt » — *PROD et 39 src/modules/chat/gesendetAnsicht.js:48 `res \*
- rev-chat 26 (V-04) : en-tête de fil à 390 px, sous-titre d'Abteilung sur 2 lignes, « Zurück » garde son nom accessible — *absent PROD et 39. components/MaChatSchichten.jsx +8/−3 (KOPF_ZWEI_ZEILEN, title, cfh-zurueck) + __vorschau__/VAbteilungFilKopf.jsx +11 + CSS cfh-zurueck-t. Même fichier que L1 ci-dessous : à poser en*
- rev-chat 27 (V-03) : monde palette DEV — un fil Team annoncé montre ses messages du seed — *absent PROD et 39 (pas de mitPaletteFaden). src/modules/chat/repository.js +17/−3 (import dynamique paletteLaden, qui existe : src/modules/maTeamB1/paletteLaden.js). Aucun effet en production. Jeton s*
- rev-chat 31 (L1 lenteur) : ChatFil garde ses 300 bulles pendant la frappe (useMemo), gestes ✎/🗑/Speichern par useCallback — 19 → 0,3 ms par frappe — *PROD et 39 MaChatSchichten.jsx n'ont que tageJeFaden/konvIds en useMemo (:90, :100) ; sageRefus, speichereKorrektur, zieheZurueck pas en useCallback. components/MaChatSchichten.jsx +180/−89 + banc rev*

### a/rev-koordination-1111 (2)
- L2-1 : « Verknüpfen » ne renvoie plus titre ni porteur d'un écran périmé — *39 : src/modules/koordination/logic.js garde l'ancien code (4/4 anciennes lignes). +2 l. BerichtLeser.jsx. Écran : Koordination › Bericht.*
- PR-gf-c-05 : un geste par élément (sous-tâches, pièces jointes) appliqué à la tâche relue — *39 : src/modules/koordination/components/TeamleiterBereich.jsx (7/7 anciennes), repository.js (5/5), schirmRegeln.js (5/23 nouvelles). +6/+12/+26 l.*

### a/rev-lib-1111 (1)
- F16 : une version d'Audit-Mappe nomme la personne, jamais son e-mail — *absent PROD et 39 : src/data/repositories/auditMappe.js:90 garde `akteurPerson(von) \*

### a/rev-mateam-1111 (1)
- t-mateam 15 : sonde alle-faeden-breiten (15 fils × 390/820/1440, débordement) — *39 : src/modules/maTeamB1/werkzeug/alle-faeden-breiten.cjs absent. 46 l., outil de mesure navigateur (pas de code d'app, aucun écran) : à verser seulement avec son enveloppe de banc navigateur (règle *

### a/tl-l-02-lib-1112 (1)
- tl-l-02 : 4 portes de lecture STABLES dans la fraîcheur (chat_faden_bilanz, chat_ungelesen_tabellen, waechter_uhr_stand, betriebsdaten_zaehlen) — *39 : src/lib/frische.js:108 LESE_NAMEN sans ces 4 noms (git grep = 0 dans frische.js). 1 ligne remplacée, src/lib → jeton. Écran : Kommunikation › Team (relectures).*

### a/u-app1-1111 (1)
- F5 (lot D) — le refus d'un champ sensible, la fusion et l'avis discret à l'autre personne s'affichent ; interrupteur AUS = aucune requête — *absent PROD et 39. src/legacy/App.jsx : 1 import + 1 useEffect (écoute FELD_MERGE_EREIGNIS → toast feldKonfliktText / feldMergeHinweise), en remplacement de lignes (règle App.jsx). DÉPEND de src/lib/f*

### a/u-app1-adrfelder-1111 (1)
- aup-pj-01 : au renommage d'une Baustelle, `baustellenAdrFelder` (lat/lon/geprüft) suit le nom avec le texte, sous la garde W3 (App.jsx PlanEdit) — *src/legacy/App.jsx (+2/-2 : import `adressSchluessel` l.33 ; ligne `umzug` de PlanEdit, l.8771 sur la branche) — ABSENT au 39 (App.jsx n'importe pas `adressSchluessel`). La lib est là : src/lib/bauste*

### a/u-app1-ba02-26-1111 (1)
- VT2609 #26 : la ligne du Zahlen-Cockpit ouvre les Stammdaten sur la personne (goto garde le nom, `startSuche`, champ en vue) — *src/legacy/App.jsx (+5/-5 : `Dispo` état `stammSuche`, `<Stammdaten key startSuche>`, `goto` du cockpit, signature de `Stammdaten` avec `startSuche` AU MILIEU — 9b305af964 —, `useState(startSuche)`) —*

### a/u-app1-ba07-f9-1111 (1)
- BA07-F9 : Monat & Statistik montre l'Ist à côté du plan (heures seules, aucun montant) — *Module DÉJÀ : src/modules/statistik/istStunden.js:24 (`istStundenJeMitarbeiter`). Manque l'écran : src/legacy/App.jsx (+6/-6 : import istStunden.js l.583, `MonatView` props `ist`/`befund` l.12527 au 3*

### a/u-app1-f-1111 (2)
- L-PERF-C2 ① : huit semeurs de démo (dateien, verwaltung, unterkunft, fahrgemeinschaft, buero, statistik, lohn, …) chargés à la demande au lieu du bundle de départ — *src/legacy/App.jsx (+10/-10, imports statiques → import() à la demande ; `demoSpaetFertig` ABSENT au 39 ; `seedeDemoStatistik` encore importé en statique, App.jsx:584). Banc transposé src/modules/maDe*
- L-PERF-C2 ② : Plan, Stunden (maDesign2) et SchichtDetail par `faul()` comme leurs voisins — *src/legacy/App.jsx (+2/-2) — au 39 SchichtDetail est encore importé en statique (App.jsx:348). `faul` existe (src/AuthGate.jsx:90). Bancs transposés : src/lib/__tests__/b4-der-schirm-ruft-die-drei-tue*

### a/u-app1-j-1111 (1)
- lot j : le rappel WhatsApp nomme la section PARAMETER (et non ZUGRIFF) — *39 : src/legacy/App.jsx:15296 dit encore « Stammdaten → ZUGRIFF änderbar » (2 occurrences sur la ligne). 1 ligne remplacée, jeton App.jsx (M4). Écran : rappel WhatsApp à la Chefin.*

### a/u-app1-lotc-fusion-1111 (1)
- a6e93ad66f F5 (lot D) : quand deux personnes changent la même ligne, l'écran dit le refus d'un champ sensible, la fusion faite, et envoie un avis discret à l'autre personne — *Absent du 39 ET de la tête de la branche : la branche l'a retiré elle-même en 08a2360c98 (« restes de lot-d exclus du 31 »). Fichiers : src/legacy/App.jsx (2 lignes : import de `FELD_MERGE_EREIGNIS, f*

### a/u-app1-wochejahr-1111 (1)
- train 34 : `addWeek` demande confirmation (année + KW) pour une semaine à plus de 12 mois, sans bloquer, derrière un interrupteur read_from — *src/legacy/App.jsx (+5/-5 dans `addWeek`, App.jsx:2598 au 39) — garde ABSENTE au 39 ; fiche docs/schalter/plan-woche-jahr-garde.md (+22) ; bancs src/__tests__/u-app1-wochejahr-1111/woche-jahr-garde.te*

### a/u-app3-archiv-1112 (2)
- plan.woche_archivieren, option B : vrai geste d'archivage de semaine (migration 20261111429970, refus `woche_archiviert`, verrou des lectures KV) — *Serveur DÉJÀ par un autre lot : supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql (+ 20261112431170_m2_t21_archivierte_woche_schreibschutz.sql, 20261113432890_a2m_plan_woche_archiv_gar*
- archivage, part App : bouton « Woche archivieren » sur la ligne de semaine (droit `plan.archivieren`), garde de l'année derrière l'interrupteur — *src/legacy/App.jsx (+5/-5 : import `wocheArchivAn` de planung.js, garde de l'année dans la saisie de semaine, toast) — ABSENT au 39 ; `planWocheArchiv` n'est importé par AUCUN écran au 39. Droit `plan*

### a/u-app3-c-1111 (13)
- BA-05 VT2609 AB2-0 : « mes signalements » Fuhrpark (meineMeldungen / meineMeldungenLesen) — *39 : src/modules/fuhrpark/meineMeldungen.js absent. +41 l. (neuf). Droit serveur déjà prouvé (PGlite). Écran : app MA (via la part App ci-dessus).*
- BA-05 VT2609 AB-11 : « mes signalements » Fahrgemeinschaft (meineFgMeldungen) — *39 : src/modules/fahrgemeinschaft/meineMeldungen.js absent. +23 l. (neuf).*
- BA-05 FG AUDIT-1111 G-01, G-02, AB2-3 — *39 : src/modules/fahrgemeinschaft/repository.js (11/12 anciennes lignes), FahrgemeinschaftBereich.jsx (1/1). Conflit à blanc sur repository.js.*
- BA-05 FG G-04, G-05, G-06, G-07a, AB2-6 ; G-07b (tuile Statistik FG = somme des cartes) ; G-02 suite (heure confirmée sur la carte Fahrt) — *39 : src/modules/fahrgemeinschaft/logic.js (5/5, 5/5, 1/1 anciennes lignes), components/FgProbleme.jsx (2/2), repository.js (2/4).*
- BA-05 décisions M1 du 12.11 : mitarbeiter-1 (B), mitarbeiter-2 (B), material-7 (A, Team = même Baustelle) — *39 : src/modules/material/bestandslage.js (2/2), components/MaterialLage.jsx (4/4), MaterialMaBereich.jsx (5/5) ; src/modules/material/maWorte.js absent.*
- BA-05 material : RETEST l.218 Echtzeit storniert/fehlgeschlagen trouvables (echtzeitHistorie) — *39 : src/modules/material/logic.js porte 5/13 lignes ; MaterialVerfolgung.jsx (3/3 anciennes) et MaterialScan.jsx (1/1) sans la part écran.*
- BA-05 material-6 : verbrauch30Je (consommation 30 jours par article) et UNE source pour verbrauch30 (App.jsx l.15776) — *39 : src/modules/material/bestandslage.js 3/12 lignes ; src/legacy/App.jsx garde l'ancien calcul (1/2). Jeton App.jsx.*
- BA-05 décision M1 A2 : repère « Verbrauch ohne Ausgabe » pour le Lager — *39 : src/modules/material/logic.js 7/10 lignes ; MaterialVerfolgung.jsx sans l'affichage (1/1 ancienne).*
- BA-05 Teilannahme « fehlt » : motif du MA lu dans Ausgabe·Rückgabe, reliquat gesperrt (interrupteur) ; la cloche du Lager reçoit restFehlt — *39 : src/modules/material/ausgabeRueckgabe.js (1/17 nouvelles), repository.js (7/7 et 1/1 anciennes). Clé AUS de la branche.*
- BA-05 VT2609 material-1 : droit Material de inventarFeld derrière material_inventarfeld_recht (AUS) — *39 : src/modules/material/hooks.js (1/1), repository.js (2/2 anciennes). Clé AUS. Réduit un droit → interrupteur obligatoire (déjà prévu).*
- u-app3-c L28 : toggleAb écrit l'id de LA fiche (par étages comme le serveur), refuse sans fiche ou entre homonymes, derrière read_from — *39 : src/legacy/App.jsx (toggleAb, l.16451 de la branche) sans le changement. Jeton App.jsx. Clé AUS.*
- u-app3-c material-4 (bandeau ANNULLIERT = semaine affichée) et part App de material-6 — *39 : src/legacy/App.jsx, 6/6 anciennes lignes. Jeton App.jsx.*
- audit material : E1 les rappels onPlanMengeAendern écrivent le TOTAL ; D7 MaterialLage reçoit une … (df83823715) — *39 : src/legacy/App.jsx, 5/5 anciennes lignes. Jeton App.jsx. Touche des quantités (Material, pas la paie).*

### a/u-app3-d-1111 (6)
- RETEST-216 / VT15 (6d65f7ae7d partie plan, 1f2e70e3de partie plan, fb8081f37b version finale) : la Bereitschaft d'une Schicht reçoit les conducteurs possibles (gens de la Schicht sans auto, planifiables, présents) — *src/legacy/App.jsx (jeton) : 39:10174 `ersatzKandidaten:ersatz,unterkunftFrei:ukFrei,` sans fahrerKandidaten ; net +1/−1 (version fb8081f37b, variables `leute`/nichtPlanbar/abwesend présentes au 39 ve*
- A#41-bis (1f2e70e3de partie flotte, banc 6d65f7ae7d) : le champ « Verbrauch Bus » peut être vidé (ne revient plus de force à 12) — *src/legacy/App.jsx (jeton) : 39:12471 `verbrauchBus:+e.target.value\*
- T-02 (1f2e70e3de partie mot de passe, banc 6d65f7ae7d, garde typeof 98336c0623) : mot de passe de 10 caractères minimum dans PasswordModal et MaProfil, derrière un interrupteur — *partiel DÉJÀ au 39 (10 fixe, sans interrupteur) : src/AuthGate.jsx:975, src/modules/ma-profil/ProfilMaquette.jsx:251, src/modules/rechte/neuesPasswort.js:17. Reste src/legacy/App.jsx (jeton) 39:3602 (*
- T-08 (4352c08980, transpositions c8a86d3e27, ordre des props 98336c0623) : la session MA porte maId (6 points d'entrée) et l'écran MA retrouve la fiche par id, repli par nom — *src/legacy/App.jsx (jeton) : 39:1073, 1075, 1240, 1246, 1263, 1288 (setSession sans maId), 39:3292 (`<MA …>` sans maId, à placer APRÈS konto), 39:19530 (signature MA), 39:19580 (`const me=maByName(dat*
- AV-18 (e3eb223f02, transposition fc74dc5859) : le journal (Verlauf) du profil Verwaltung montre aussi le domaine stammdaten — *src/legacy/App.jsx (jeton) : 39:3826 `verwaltung:["verwaltung","antraege","dateien"],` ; +1/−1. Banc av-18-verwaltung-journal-stammdaten.test.js +14 ; transposition src/__tests__/agenten-bau-app-ronde*
- Rapports du wagon d (9b8da0351c, 9f8c307907, 0dd2199f1e) — *RAPPORT-a-u-app3-d-1111.md (+28, +4/−3, +1/−1) absent du 39 (le 39 a RAPPORT-a-u-app3-1111.md et RAPPORT-a-u-app3-b-1111.md seulement).*

### a/u-app3-e-1111 (5)
- ① Kraftstoff : bandeau des lectures en échec (FG, Tankbeleg-Zuordnung) — *39 : src/legacy/App.jsx:15039 (rf-kraft sans kfLeseFehler). 1 ligne remplacée, jeton App.jsx. Écran : Kraftstoff.*
- ① MA : l'avertissement Tankbelege dit « konnte nicht gelesen werden » au lieu de se taire — *39 : src/legacy/App.jsx:19521 (if(!lnFehlt.length&&!belege.length)return null, sans fqFehler) ; +1 ligne d'affichage dans le même composant. Jeton App.jsx. Écran : app MA, accueil.*
- ③ RETEST l.223 : abandonner le motif de Storno remet l'ancien statut, derrière read_from["plan:storno_grund_pflicht"] (AUS) — *39 : src/legacy/App.jsx:9307 (altStatus sans altRoh) et :9357 (grund=… sans retour). git grep storno_grund_pflicht = 0. 2 lignes remplacées + fiche docs/schalter. Clé AUS. Écran : Wochenplan, statut d*
- ④ ZertPflege : supprimer un Nachweis pose une question (gefahr) et laisse une trace stammdaten/nachweis_entfernt — *39 : src/legacy/App.jsx:17664 (edp-del → setQualis direct, sans frage) ; src/modules/verlauf/aktionen.js sans « nachweis_entfernt » (libellé du journal, +2 l.). 1 ligne App.jsx (jeton) + 2 l. aktionen*
- ⑤ bancs de garde sans code (S018-5 esc/sichereUrl, S020-6, A#28 waState) — *bancs seulement (087a7334f5), aucun fichier d'app ; à rejouer sur la tête du jour avant de les verser.*

### a/u-app3-f-1111 (2)
- S2 client : le verlaufAkteur d'un compte de BUREAU porte maId (account.mitarbeiter_id) — *39 : src/legacy/App.jsx:1351 (…email:account?.email*
- F-BA02-02 : PlanEdit passe statusVon au PlanungsPanel (Planungsassistent) — *39 : src/legacy/App.jsx:11322 (<PlanungsPanel falteK="assistent" … gewichte={gewichte} sans statusVon). 1 ligne remplacée, jeton. Écran : Planungsassistent. Conflit à blanc sur un banc (r33-signatur-j*

### a/u-app3-fzteam-1112 (1)
- fzteam : la lecture FG/fuhrpark entre dans la carte temps réel (echtzeitKarte.js) — *39 : src/lib/echtzeitKarte.js sans la ligne de la branche (0/1). Carte générée : node scripts/echtzeit-karte.mjs sur la tête du jour (w2-datenschicht P04).*

### a/u-app3-g-1111 (4)
- S2 client (53cb8e8e40, transpositions 0e4af47478) : le verlaufAkteur d'un compte de bureau porte maId = account.mitarbeiter_id — *src/legacy/App.jsx (jeton) : 39:1351 `…email:account?.email\*
- F-BA02-02 (2ede5eb58c banc, 0dcabc49b1) : PlanEdit passe statusVon au PlanungsPanel (le Planungsassistent voit les refus de la semaine) — *src/legacy/App.jsx (jeton) : 39:11322 `<PlanungsPanel … gewichte={gewichte}` sans statusVon ; +1/−1. Côté module déjà prêt : src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:68 `statusVon = n*
- 477-7.3 (cbb04f096b banc, d8fbcf8232, 797de48837) : kontoId = account.id dans les quatre kontext d'AssistentFrage et dans ein.relais du PlanungsPanel (la réponse va au compte qui a demandé) — *src/legacy/App.jsx (jeton) : 39:5971, 39:6165, 39:11215, 39:19985 (kontext sans kontoId), 39:11349 (`relais:…{profil:drole\*
- Rapports des wagons f et g (0dbc1186ec, a4a9a61f25, ed232b8017) — *RAPPORT-a-u-app3-f-1111.md (+17) et RAPPORT-a-u-app3-g-1111.md (+23, +4/−6) absents du 39.*

### a/u-app3-h-1111 (4)
- wagon h · AB-11/AB2-0 part App : « Meine Meldungen » en lecture seule dans MEIN FAHRZEUG et MEINE FAHRGEMEINSCHAFT — *39 : src/legacy/App.jsx, 6/6 anciennes lignes présentes (l.20188/20336/20340/20450 de la branche), imports l.438/468. Jeton App.jsx. Dépend des modules fuhrpark/meineMeldungen.js et fahrgemeinschaft/m*
- wagon g · 477-7.3 : kontoId = account.id dans les quatre kontext d'AssistentFrage et dans ein.relais ; PlanEdit reçoit account — *39 : src/legacy/App.jsx, 6/6 anciennes lignes présentes. Jeton App.jsx. Écran : Planungsassistent.*
- wagon f · F-BA02-02 (statusVon) et S2 client (maId) — *mêmes commits que a/u-app3-f-1111 (0dcabc49b1, 53cb8e8e40) : voir ces lignes.*
- wagon h : carte echtzeit refaite (lecture FG dans chat:bilanz) — *39 : src/lib/echtzeitKarte.js (0/1). À régénérer par le script sur la tête du jour.*

### a/u-app3-t51w1-1112 (1)
- T51 W1 : pastille Projekt·Los du Kasten et facette « Projekt » du filtre du Wochenplan — *39 : les composants EXISTENT (src/modules/projekte/components/EinsatzProjektChip.jsx, ProjektFacette.jsx) mais App.jsx ne les monte pas (git grep EinsatzProjektChip/F.projekt dans App.jsx = 0). 6 lign*

### a/w1-verlauf-lib-1112 (1)
- W1 perf : une seule lecture du Verlauf à l'ouverture du Wochenplan — porte serveur `verlauf_seite_brut` (migration 20261112431200) + src/lib/verlaufTabelle.js replié (l.1-288 sur place, neuf en fin) — *src/lib/verlaufTabelle.js (+79/-17, forme s-lib37 déjà respectée) — 8 % retrouvé au 39 ; `verlauf_seite_brut` n'existe au 39 que dans docs/schalter/verlauf-lohn-verdeckt.md et un banc d'un autre lot. *

### m1/ba-01-eslint-profil-1112 (1)
- retirer `nwSendetRef`, une ref jamais lue (zéro rouge eslint) — *Fichier src/modules/ma-profil/ProfilMaquette.jsx l.132 du 39 (la ref y est encore, seule occurrence). Changement : enlever `nwSendetRef = useRef(false), ` de la ligne. Taille : 1 ligne remplacée. Dépe*

### m1/ba-01-ma-39-1113 (1)
- V-19 à 1440 : la section PSA dépliée vient à l'écran (saut « instant » après la mise en page ; MaPlan ne recentre plus la carte si abschnitt = psa) — *Absent du 39 : Plan.jsx:541 (scrollIntoView sans behavior, synchrone) et MaPlan.jsx:77 (recentrage smooth sans condition). Travail = 2 commits sur la tête du 39 : 99e7663909 et 24ddf42099. Plan.jsx 1 *

### m1/ba-02-avis-tag-1111 (1)
- Plan senden (Einsatzsteuerung) : l'avis d'affectation envoyé au Mitarbeiter pointe sur son premier JOUR de la semaine (tri par tag, puis Kasten, puis ligne), plus sur son premier Kasten (un homme planifié vendredi Kasten — *Absent du 39 : `src/modules/einsatzsteuerung/planStille.js:72-73` fait `[...je.values()].map((alle) => { const e = alle[0];` sans tri ; le seul appelant `planSenden.js:457` ne trie pas non plus. Trava*

### m1/ba-02-dispo-1111 (3)
- BA07-F6 : le bandeau « Unvollständig gezählt » nomme la source par le libellé de son menu (plus la clé brute « dokumente ») — *Fichiers : src/modules/koordination/quelleLabel.js (neuf, 21 lignes) ; Entscheidungsfeld.jsx. Sur le 39 : import en haut (près de la ligne 44) ; ligne 719 `unvollstaendig.join(", ")` → `quellenSchweig*
- F-BA02-03 (a) : au téléphone, le dépliant « Plan senden » s'ouvre seul quand quelqu'un attend son plan — *Même travail que ba-02-plan-gesendet-1111 (même commit, ce9ae2dead = 40b030c75c) : voir plus bas.*
- F-BA02-03 (b) : signal « Plan noch nicht gesendet (n) » qui mène au bouton — *Même travail que ba-02-plan-gesendet-1111 : voir plus bas.*

### m1/ba-02-f6-quelle-1111 (1)
- Écran Entscheidungen : le bandeau « Unvollständig gezählt — mindestens eine Quelle schweigt: … » nomme la source muette par le libellé de son menu (ANSICHT_LABEL, traduit) au lieu de sa clé brute (« dokumente » devient « — *Absent du 39 : `Entscheidungsfeld.jsx:719` fait encore `unvollstaendig.join(", ")`, et `src/modules/koordination/quelleLabel.js` n'existe pas. Travail : (1) créer `src/modules/koordination/quelleLabel*

### m1/ba-02-plan-gesendet-1111 (2)
- F-BA02-03 (a) : au téléphone, le dépliant « Plan senden » s'ouvre seul quand quelqu'un attend son plan — *Fichier : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx. Sur le 39 : ligne 74 `<DispoFalte … zahl={n \*
- F-BA02-03 (b) : signal « 📨 Plan noch nicht gesendet (n) » qui ouvre le dépliant et amène au bouton — *Fichier : PlanSendenKnopf.jsx. Sur le 39 : ajouter `useSendeLage` + `export function PlanNichtGesendetHinweis` avant la ligne 27, et remplacer lignes 38-40 par `useSendeLage`. Taille : ~40 lignes. Dép*

### m1/ba-03-paie-1111 (33)
- L17 : la moyenne 13 semaines de l'Urlaubsentgelt ne compte que les Schichten payées — *Fichier `src/modules/lohn/urlaubsentgelt.js` : ajouter la clé et la lecture en tête (l.28), puis sauter `e.lohnZaehltNicht` dans la boucle de la moyenne (l.57). +6 −1. Aucune dépendance, pas de migrat*
- L18 : le Soll de la semaine se lit au contrat en vigueur cette semaine-là — *Fichier `src/modules/lohn/vertragsWochen.js` : import `maVertragAm` + clé (l.22), `vertragMitVolumen(maVertragAm(ma, tag))` (l.46). +5 −2. `maVertragAm` existe dans le 39 (lib/vertrag.js). Interrupteu*
- L19 : la Pause imprimée du Nachweis = durée vécue moins le net (la nuit du changement d'heure ne donne plus −0,5 h) — *Fichier `src/modules/lohn/nachweis.js` : import (l.25), calcul `pause:` (l.307). +3 −3, lignes constantes. Interrupteur AUS `lohn:nachweis_pause_gelebt`. Écran : Lohn › Nachweis (PDF).*
- L14/L15 : Zuschläge du Nachweis au contrat du jour ; une Schicht non payée n'efface plus le Feiertag payé — *Fichier `src/modules/lohn/nachweis.js` : import (l.34), `mitZuschlag` (l.274), ligne `zs` (l.307), `gearbeitet` du Feiertag (l.1225). +4 −4. Interrupteurs AUS `lohn:nachweis_zuschlag_vertrag_tag`, `lo*
- L23/L24 : « AZK Vormonat (h) » refuse un mois clos ; l'échec d'écriture se dit (toast) — *Fichier `src/modules/lohn/components/NachweisTab.jsx` : import (l.8), garde mois clos (l.138), toast d'échec (l.196). +3 −3. Interrupteur AUS `lohn:azk_vormonat_monat_zu` (L24 sans interrupteur). Écra*
- L04 : une Kondition Büro porte son mois d'effet ; le Lohn-Monat Büro lit la condition du mois — *Fichiers : nouveau `src/modules/lohn/bueroDatiert.js` (41 l., absent du 39) ; `src/modules/lohn/buero.js` import (l.18), `konditionSetzen` → `konditionDatieren` (près l.654), `bueroLohnMonat` → `konfi*
- L05 : une date Büro doit être un vrai jour du calendrier (2026-02-31 refusé) — *Fichiers : `src/modules/lohn/bueroDatiert.js` (`bueroEchtesDatum`, même fichier que L04) ; `src/modules/lohn/buero.js` `anlegen` (l.220) et `bearbeiten` (l.410). +2 −2. Pas d'interrupteur. Dépend du f*
- L07/L08 : Klärung : `antworten` refusé sur un cas verworfen ; `anlegen` refusé dans un mois clos — *Fichier `src/modules/lohn/klaerung.js` : `anlegen` (l.478, après le contrôle du Grund) et `antworten` (l.573, après « Fall nicht gefunden »). +2. `monatVerriegelt` existe dans le 39 (l.455). Pas d'int*
- L16 : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran et le Gesamt les compte — *Fichier `src/modules/lohn/nachweisVorlage.js` : import + clé (l.32), lignes AZK (l.189). +2 −2. Interrupteur AUS `lohn:nachweis_pdf_azk_folgemonat`. Écran : Lohn › Nachweis (PDF).*
- AB-122 : la pièce retirée d'un Tankbeleg au LN-Management peut revenir (« ↩ Wiederherstellen ») — *Fichiers : `src/modules/ln/managementRepository.js` méthode `tankbelegDateiWiederherstellen` après `tankbelegDateiLoeschen` (l.1063) ; `src/modules/ln/hooks.js` hook après `tankbelegDateiLoeschen` (l.*
- L12 : la Statistik ne compte plus de plancher 8 h pour un jour Büro 999 ou un Ausfall payé — *Fichier `src/modules/lohn/logic.js` : `A.rows.push` passe l'Einsatz `e` (l.1928). +1 −1. `mindestJeTag` existe déjà. Pas d'interrupteur (la paie ne change pas). Écran : Statistik (Firmenkosten).*
- L21 (AZK-Aufbau) : après écriture, l'écran relit app:stammdaten et dit « NICHT gespeichert » si la valeur n'y est pas — *Fichiers : nouveau `src/modules/lohn/stammdatenRueckleser.js` (35 l., absent du 39) ; `src/modules/lohn/components/AzkModusJeMa.jsx` import (l.16), écriture + relecture (l.25). +33 −3. Dépend de `mind*
- L21 (5 autres sites) : AZK-Auszahlung, Urlaubsentgelt, UP-Regel ab, VMA Außendienst, Außendienst-Knopf écrivent puis relisent (toast rouge si rien n'est écrit) — *Fichiers : `src/modules/lohn/azkAuszahlungRegel.js` (l.64, 195, 203) ; `components/AzkAuszahlungFelder.jsx` (l.60, 71, 82) ; `components/LohnBereich.jsx` import (l.134), Urlaubsentgelt (l.2057), UP-Re*
- L09 : Excel Büro, plus de 9 h = 45 min de pause — *Fichier `src/modules/lohn/bueroNachweisExcel.js` (l.44). +1 −1. Pas d'interrupteur. Écran : Lohn › Büro (export Excel).*
- L10 : « Speicher freigeben » efface aussi les PDF 2..n du LN libéré (sauf ceux qu'un autre LN garde) — *Fichier `src/modules/ln/speicherFreigabe.js` `lnFreigabeDateien` (l.34). +1 −1. Pas d'interrupteur. Écran : LN-Management (Speicher freigeben).*
- L13 : vider un Stundenlohn daté sans mois clos ne dit plus « geschlossener Monat » — *Fichier `src/modules/lohn/stundenlohnTabelle.js` : `stundenlohnWegMitGrund` (l.64, 79), message (l.89 et suivantes). +4 −4. Garder `stundenlohnWeg` public (correctif 902e1ed477). Pas d'interrupteur. É*
- L29 : rouvrir le mois Büro demande une confirmation — *Fichier `src/modules/lohn/components/BueroTab.jsx` : action « Monat wieder öffnen » (bouton l.887, le `try {` qui suit). +1 −1. Pas d'interrupteur. Écran : Lohn › Büro.*
- L30 : Vorschuss « abgelehnt » en pastille grise (« überfällig » garde le rouge) — *Fichier `src/modules/lohn/components/LohnabzuegeTab.jsx` (l.501). +1 −1. Pas d'interrupteur. Écran : Lohn › Lohnabzüge.*
- L11 : le disponible d'une retenue lit le Vorschuss ancien format comme la paie (plus de double retenue) — *Fichier `src/modules/lohn/abzugVerfuegbar.js` : clé + lecture (l.14), boucle `abzuege` (l.34). +10 −1. Interrupteur AUS `lohn:abzug_verfuegbar_altformat` (fiche lohn-ba03-l11.md). Écran : Lohn › Lohna*
- AF-15 : une lecture tombée des Vorschuss-Anträge affiche « ? » et un avis, plus « (0) Keine Vorschuss-Anträge » — *Fichier `src/modules/lohn/components/LohnabzuegeTab.jsx` : titre (l.461), avis (l.473). +2 −2. Pas d'interrupteur. Écran : Lohn › Lohnabzüge.*
- L25 : le relevé Ist suit la personne, pas la case (un relevé nommé n'est rendu qu'à cette personne) — *Fichiers : `src/modules/zeitbefund/adapter.js` import (l.34), `zb.ist` (l.196), `istGehoertZu` en fin de fichier (après l.496) ; `src/modules/zeitbefund/leser.js` import (l.50), clé de cache (l.93), l*
- AB-ZB1 : la décision du Lohn-Manager (Stunden abrechnen) atteint le Lohn-Monat même si l'Einsatz de la paie n'a pas de sid — *Fichier `src/modules/zeitbefund/adapter.js` : lecture du sidecar (l.395), `zusatzOhneSid` en fin de fichier (après l.496). +~12. Interrupteur AUS `zeitbefund:abrechnung_ohne_sid` (fiche zeitbefund-ba0*
- AB-ZB2 : double tap sur « Abrechnen » = une seule écriture — *Fichier `src/modules/zeitbefund/components/Zeiterfassung.jsx` : `speichernGesperrt` (l.1451) et son bouton (l.1637). +2 −2. Pas d'interrupteur. Écran : Zeiterfassung.*
- Geste 2 : mois clos + profil sans droit de correction tardive → « Alle anwesend », « Planzeiten übernehmen », « Kasten durchgeführt » grisés avec la raison — *Fichiers : `src/modules/zeitbefund/spaeteKorrektur.js` `spaetGesperrt` après `grundNachAbschluss` (fin, l.46) ; `Zeiterfassung.jsx` import (l.81), `kastenZu` (l.320), trois boutons (l.978 à 990). +20 *
- Lignes de la Zeiterfassung : Präsenz, Ist, Freigeben, Durchführung, Korrektur grisés dans le même cas — *Fichier `Zeiterfassung.jsx` : passage `spaetSperre` (l.1014), signature de `ZeiterfassungZeile` (l.1075), textes de refus (l.1111 à 1124), bouton (l.1281). +~8 −~8. Dépend de `spaetGesperrt` (ligne ci*
- « Lohn freigeben » d'une ligne lit avant le clic mois clos, Klärung ouverte, Schicht sans Satz ; « Freigabe zurücknehmen » grisé dans un mois clos — *Fichiers : nouveau `src/modules/lohn/freigabeVorab.js` (32 l., absent du 39) ; `LohnBereich.jsx` import (l.90), prop `vorab` (l.1233), signature `FragmentRow` (l.1315), bouton Freigabe (l.1387 à 1405 *
- « VMA-Regel speichern » lit le droit `lohn.saetze_pflegen` et dit pourquoi il est grisé — *Fichier `LohnBereich.jsx` bouton `lohn.vma.speichern` (l.2556, sans test de droit dans le 39). +2 −2. `vmaRechtText` existe (lohn/repository.js l.402), `darfLohnsaetzePflegen` aussi (lib/lohnsaetze.js*
- LN « RE setzen ✓ » grisé dans un mois clos — *Fichier `src/modules/ln/components/LnManagementView.jsx` : import `lnMonatAusKey` (l.38), `reMonatZu` (l.185), bouton (l.683). +3 −3. `useGeschlosseneMonate` existe (ln/lnMonatSperre.js l.59). Pas d'i*
- LN-Dossier « Phase setzen / zurücknehmen » lit lui-même les mois des jours touchés — *Fichier `src/modules/ln/components/LnDossier.jsx` : import (l.54), `zielMonate` + `monatZu` (l.149), texte (l.214). +4 −4. `phaseZielTage` existe (ln/dossierPhase.js l.15). Pas d'interrupteur. Écran :*
- Klärung (Lohn) : « Fall anlegen », « verwerfen », « Verwerfen zurücknehmen », « Entscheidung zurücknehmen » grisés dans un mois clos — *Fichier `src/modules/lohn/components/KlaerungTab.jsx` (l.7, 175, 256, 292, 505, 542, 572). +7 −7. Dépend de `useGeschlosseneMonate`. Pas d'interrupteur. Écran : Lohn › Klärung.*
- Konditionen (Gültig ab) : « Speichern » et « Version zurücknehmen » grisés quand le mois est clos — *Fichier `src/modules/lohn/components/KonditionenGueltigAb.jsx` (l.61, 121, 144, 287, 324). +6 −6. Dépend de `useGeschlosseneMonate`. Pas d'interrupteur. Écran : Lohn › Konditionen.*
- BA06-B5 (écran) : un Urlaub sans compte dit « ein Konto ohne Anspruch wird angelegt » et le toast « Urlaubskonto neu angelegt, Anspruch fehlt » — *Fichiers : `src/modules/abwesenheit/urlaubGenehmigung.js` (l.60, 72) ; `src/modules/abwesenheit/wirkung.js` (l.81). +3 −2. Dépend de `kontoNeu` rendu par `urlaubVerbuchen` (ba-06-buero, ligne BA06-B5 *
- ba04-8 : la Krankmeldung ouverte par la Durchführung (krank-df) se marque storniert quand le constat est corrigé — *Fichiers : `src/modules/abwesenheit/repository.js` méthode `ausDurchfuehrungErledigen` dans `kv` (avant `zeilenSchreiber`, l.255 ; `frischeListe` l.62 et `monatZuFuer` l.288 existent) ; `src/modules/a*

### m1/ba-04-chantier-1111 (19)
- F1 : la section SOLL suit le projet ouvert (elle gardait les valeurs du projet d'avant) — *Fichier : src/modules/projekte/components/ProjekteBereich.jsx. Sur le 39 : ligne 838 `<section className="sec">` → ajouter `key={"soll:" + projekt.id}`. Taille : 1 ligne. Dépendances : aucune. Interru*
- F2 : un champ SOLL traversé sans saisie n'écrase plus ce qu'un collègue vient d'écrire (comparaison à la valeur au focus) — *Fichiers : src/modules/projekte/feldWert.js (neuf, 40 lignes : fokusMerken, feldGeaendert, nurGeaendert, zahlWort) ; ProjekteBereich.jsx. Sur le 39 : import ligne 37 ; onFocus/onBlur gardés aux lignes*
- F3 : un seul Nachtrag LV en cours par Los (le second clic doublait la Menge-NT) — *Fichiers : src/modules/projekte/lvNachtragTuer.js (neuf, 25 lignes) ; LvLosePanel.jsx. Sur le 39 : import après ligne 19 ; garde avant `const v = nachtragVorschlagAusLos(s);` (39 : ligne 200, le fichi*
- F5 : « Bearbeiten » d'un Nachtrag n'envoie que les champs changés — *Fichier : ProjekteBereich.jsx (NachtragBearbeiten). Sur le 39 : lignes 1170 (`setF` → garder `_start`) et 1193 (`nachtragAendern` → `nurGeaendert(...)`). Taille : 4 lignes. Dépendances : feldWert.js (*
- F6 : « Rechnungen erkennen an » (Rechnungsschlüssel du Los) n'écrit qu'au changement — *Fichier : LvLosePanel.jsx. Sur le 39 : import ligne 12 ; input lignes 153-154 (onFocus fokusMerken, onBlur feldGeaendert). Taille : 3 lignes. Dépendances : feldWert.js. Interrupteur : aucun. Écran : P*
- F7 : le PDF du projet dit que l'Ist est corrigé à la main — *Fichier : src/modules/projekte/export.js. Sur le 39 : après la ligne 89 (`}),` fin du tableau de projektDokument), ajouter le textBlock « Das Ist wurde von Hand korrigiert … ». Taille : 1 ligne. Dépen*
- F8 : la Verlängerung ne compte plus les Schichten à venir — *Fichiers : src/modules/projekte/logic.js ; ProjekteBereich.jsx. Sur le 39 : logic.js ligne 93 (param `heute`) et 105 (`if (heute && iso > heute) continue;`) ; ProjekteBereich.jsx ligne 231 (passer `he*
- F9 : « 1 liegt seit mindestens N Tagen » (singulier et durée réelle) — *Fichier : src/modules/projekte/nachtrag.js. Sur le 39 : ligne 312. Taille : 1 ligne. Interrupteur : aucun. Écran : Projekte › Nachträge (Übersicht).*
- F10 : « über 1 Los » au singulier dans l'alarme LV — *Fichier : src/modules/projekte/lvLose.js. Sur le 39 : ligne 269. Taille : 1 ligne. Interrupteur : aucun. Écran : cloche LV / Projekte.*
- F12 : un numéro porté seulement par des Schichten stornées n'est plus proposé comme projet — *Fichier : src/modules/projekte/logic.js. Sur le 39 : ligne 569 (unbekannteNummern, sauter `status === "Storniert"`). Taille : 1 ligne. Interrupteur : aucun. Écran : Projekte › « ➕ » numéros inconnus.*
- F11 : singulier/pluriel juste (« 1 Schicht », « 2 Nachträge offen », « 1 Baustelle ») — *Fichiers : feldWert.js (zahlWort) ; ProjekteBereich.jsx. Sur le 39 : lignes 96-97, 539, 544, 595, 817, 950. Taille : 7 lignes. Dépendances : feldWert.js. Interrupteur : aucun. Écran : Projekte (liste,*
- H2 : la cloche LV repose une alarme qui revient dans la même session — *Fichiers : src/modules/projekte/lvGesendet.js (neuf, 8 lignes) ; LvWaechter.jsx. Sur le 39 : import ligne 23, appel `gesendetBereinigen(gesendet.current, soll)` ligne 41. Taille : 10 lignes. Interrupt*
- E1 : erreur console « whitespace text nodes cannot be a child of <tr> » à l'ouverture d'un projet — *Fichier : ProjekteBereich.jsx. Sur le 39 : ligne 874, retirer l'espace entre `<th />` et `{CODES.map`. Taille : 1 ligne. Interrupteur : aucun. Écran : Projekte › SOLL (grille).*
- F13 : les deux champs Budget refusent un montant négatif à l'écran — *Fichier : ProjekteBereich.jsx. Sur le 39 : lignes 472 et 843, ajouter `min={0}` au ZahlFeld. Taille : 2 lignes. Dépendances : garde côté repository routée ailleurs (non faite ici). Interrupteur : aucu*
- W1577 : chaque Baustelle d'une KW dépliée porte « 📥 Postfach » vers le Baustellen-Postfach — *Fichier : ProjekteBereich.jsx. Sur le 39 : ligne 955 (après le span 🛠), bouton `zuSchirm("postfach", bst.key, …)` ; zuSchirm existe déjà dans le 39 (ligne 200). Taille : 1 ligne. Interrupteur : aucun.*
- D1 : le livre « Projektmanagement » de la Dokumentation lit titel/pnr (il écrivait « Budget undefined ») — *Fichier : src/modules/dokumentation/buecher/projekte.js. Sur le 39 : ligne 26. Taille : 2 lignes. Interrupteur : aucun. Écran : Dokumentation › Projektmanagement › Inhalt anzeigen.*
- L1 : le Lohnbuch ne prête plus les heures Büro ni la Freigabe d'un homonyme (autre maId) — *Fichier : src/modules/dokumentation/buecher/lohn.js. Sur le 39 : lignes 54 (gleichePerson + freigabeVon) et 64 (bueroVon). Taille : 3 lignes. Interrupteur : aucun. Écran : Dokumentation › Lohnbuch.*
- H3 : un « Krank gemeldet » corrigé ou repris en Durchführung le dit à la Verwaltung (cloche « Krankmeldung prüfen ») — *Fichiers : src/modules/durchfuehrung/krankZurueck.js (neuf, 27 lignes) ; durchfuehrung/repository.js. Sur le 39 : import ligne 34 ; appel `krankZurueckMelden(...)` en tête de la ligne 352 (`vorherEint*
- A1 : « Öffnen in Lohn-Monat → » de l'Abschluss ouvre le mois affiché (il ouvrait le mois courant) — *Fichier : src/modules/abschluss/components/MonatsAbschluss.jsx. Sur le 39 : ligne 352 (une ligne plus bas que la branche), `goto("lohnauto", { tab: "monat", monat })`. Taille : 1 ligne. Banc p068-d3 à*

### m1/ba-04-t01-ohne-netz-1112 (1)
- Photo hors ligne : la déclaration part sans photo et dit « Das Foto konnte ohne Netz nicht gespeichert werden » (FOTO_SPAETER_TEXT) — *Raison : le 39 a retiré toute photo de la feuille (FAUTE-ARBEITSUNFALL-01, ArbeitsunfallMelden.jsx:48-52, `fotoDatei: null`), en attendant la garde serveur ; la migration 20261113432250_fix_arbeitsunf*

### m1/ba-05-a7w03r01-abandon-1111 (3)
- F-02 : un nouveau TÜV saisi dans « TÜV & Wartung » est refusé s'il est passé ou à plus de 3 ans — *Absent du 39 et de la PROD : `src/modules/fuhrpark/tuevNeu.js` du 39 passe de `:25` (fin du bloc « Datum nicht erkannt ») directement à `try`. Ajouter 12 lignes après `tuevNeu.js:26` sur le 39 (`berli*
- F-03 : les cloches TÜV et « braucht ein Fahrzeug » changent de jour à minuit de Berlin (onglet resté ouvert) — *Absent du 39 et de la PROD (`tagesTakt.js` n'existe pas ; `bedarfGlocke.js:19` appelle `bedarfWochen()` sans jour, dépendances `:21` ; `components/FuhrparkWaechter.jsx:24,104` sans `tag`). Travail : n*
- F-04 : une Freigabe de trajets refuse le même jour donné deux fois (sinon payé deux fois) — *Absent du 39 et de la PROD : `src/modules/kraftstoff/logic.js:2238-2244` sur le 39 (`fahrtenFreigabeFehler`, boucle sans `Set`). +3 lignes (Set `gesehen` + message « Freigegebene Fahrten: jeder Tag nu*

### m1/ba-05-material-1111 (32)
- F-02 nouveau TÜV (boîte « TÜV & Wartung ») : refuse une date passée et une date à plus de 3 ans — *Fichier src/modules/fuhrpark/tuevNeu.js. Sur le 39 : dans `tuevNeuEintragen`, après le refus « Datum nicht erkannt » (l.21-24), ajouter `heute = berlinTag(now)`, `grenze = heute + 3 ans`, deux refus a*
- F-03 les cloches TÜV et « braucht ein Fahrzeug » changent de jour à minuit de Berlin (onglet resté ouvert) — *Fichiers : src/modules/fuhrpark/tagesTakt.js (nouveau, 34 lignes, absent du 39), bedarfGlocke.js, components/FuhrparkWaechter.jsx. Sur le 39 : bedarfGlocke.js l.19-21 (ajouter `tag` au calcul et aux d*
- F-04 une Freigabe ne paie pas deux fois le même jour (même schichtId) — *Fichier src/modules/kraftstoff/logic.js. Sur le 39 : `fahrtenFreigabeFehler` (l.2232), dans la boucle après l.2238-2240 : un Set `gesehen`, refus « Freigegebene Fahrten: jeder Tag nur einmal. ». Taill*
- E2E Tank ① « Zur Bestätigung » mène à une Schicht que le MA peut confirmer (la refusée, sinon la première à venir), et la confirmation est relue à chaque ouverture — *Fichiers : src/modules/kraftstoff/bestaetigungsZiel.js (nouveau, 23 lignes), components/KraftstoffAnfrage.jsx, hooks.js. Sur le 39 : KraftstoffAnfrage.jsx l.206 (état `abgelehnt`), l.446 (texte d'erre*
- E2E Tank ② le récap km dit « Route nicht gefunden — die Disposition berechnet die km » en ligne, « offline eingereicht » seulement hors ligne — *Fichiers : src/modules/kraftstoff/kmOffen.js (nouveau, 8 lignes), components/KraftstoffAnfrage.jsx l.1047 (`kmOffenText(navigator.onLine)`). Taille : ~10 lignes. Interrupteur : aucun. Écran : MA › Kra*
- Tank hors ligne : la quittance dit « Offline gespeichert … », la demande en file reste visible « ⏳ wartet auf Netz » dans Meine Anfragen — *Fichiers : src/modules/kraftstoff/offlineWartend.js (nouveau, 39 lignes), hooks.js, components/KraftstoffAnfrage.jsx, components/MeineAnfragen.jsx. Sur le 39 : hooks.js l.8 (useSyncExternalStore), `us*
- AB-60 proposer un Lohnabzug exige le droit de décision Kraftstoff (porte + relais) — *Fichiers : src/modules/kraftstoff/repository.js, hooks.js, components/LeitstandBelege.jsx. Sur le 39 : repository.js l.1866 (`rolle`, `schreibRechte` + `entscheidungsRechtFehler`, défini l.263) ; hook*
- AB-98 le Verlauf nomme « Kraftstoff-Kontobewegung storniert » (seul le Kraftstoff émet `bewegung_storniert`, repository.js:2232) — *Fichier src/modules/verlauf/aktionen.js l.1213 (1 ligne). Dépendances : aucune. Interrupteur : aucun. Écran : Verlauf*
- INVARIANTS l.173 : le compte carburant prend son nom dans les Stammdaten ; un id inconnu est marqué « nicht in den Stammdaten » — *Fichiers : src/modules/kraftstoff/logic.js, components/LeitstandBelege.jsx, components/KraftstoffLeitstand.jsx. Sur le 39 : logic.js `saldenListe` l.1004 (paramètre `mitarbeiter`, carte des noms, cham*
- C4 le badge « unter Mindest » compte le disponible (comme le tableau), pas le Bestand brut — *Fichiers : src/modules/material/matBereiche.js l.41-42 (réécrire `artikelUnterMindest(inventar, bewegungen)` avec `lagerInventar`) ; components/MaterialModulKopf.jsx l.28 (passer `mat.bewegungen`). Ta*
- C5 sur une Ausgabe, la liste Ausgabe·Rückgabe nomme le receveur, pas le Lager — *Fichier src/modules/material/ausgabeRueckgabe.js l.101 (1 ligne + commentaire). Interrupteur : aucun. Écran : Material › Ausgabe · Rückgabe*
- D1 une Baustelle = sa clé `normName` (« T12-C » = « t12-c ») dans le stand et les retours ouverts — *Fichier src/modules/material/logic.js. Sur le 39 : `artikelStand` l.1009 (table `kleNorm`), `offeneRueckgaben` l.2099 (filtre par `normName`). Taille : ~5 lignes. Interrupteur : aucun. Écran : Materia*
- D2 la jambe de départ d'un transfert n'est pas « defekt » au Lager — *Fichier src/modules/material/logic.js l.1113 (condition). Taille : 2 lignes. Interrupteur : aucun. Écran : Material › Lager (defekt)*
- D3 la fin d'un Einsatz lit le titre du jour (`titles[d]`), pas le premier du bloc — *Fichier src/modules/material/logic.js. Sur le 39 : `baustelleEnden` l.1914, `baustelleEnde` l.1944-1945 ; ajouter `titelDesTages`. Taille : ~5 lignes. Interrupteur : aucun. Écran : Material › Baustell*
- D4 Wochenrückblick : le Verlust solde la paire sortie/retour (10 sortis, 2 perdus, 8 rendus = 0 ouvert) — *Fichier src/modules/material/wochenRueckblick.js l.91 et l.94. Taille : 3 lignes. Interrupteur : aucun. Écran : Material › Wochenrückblick*
- D6 Baustellen-Sicht : un instant se lit au jour de Berlin (retour à 00:30 = le jour même) — *Fichier src/modules/material/baustellenSicht.js l.171 (`berlinTag`). Taille : 4 lignes. Interrupteur : aucun. Écran : Material › Baustellen (filtre von/bis)*
- A6 « Material nicht erhalten » : une sortie annulée, fehlgeschlagen ou seulement planifiée ne ferme pas le manque — *Fichiers : src/modules/material/nichterhalten.js (l.195-196, 235 et boucle, 270, 281-285, 297-304 : paramètre `now`, import `berlinTag`), repository.js l.560 (`now: new Date()`). Taille : ~24 lignes. *
- A1 un retour ne ressuscite pas ce qui a été consommé (8 sortis, 6 consommés : retour max 2) — *Fichiers : src/modules/material/logic.js `rueckgabeStand` l.1313 (et l.955 `artikelStand(..., { verbrauch })`), `rueckgabeFehler` l.1326 (paramètre `opt`) ; repository.js l.955 (passer `{ verbrauch: S*
- E1 une Ausgabe faite depuis la vorgabe réécrit le TOTAL du plan (plan 10, 8 dehors, 3 de plus → 11), seulement sur la Baustelle de la vorgabe — *Fichiers : src/modules/material/logic.js (`geplanteAusgabe` l.965 : champ `planMenge` ; nouvelle `planMengeNachAusgabe`), components/MaterialAktionSheet.jsx l.222-223 (+ imports), components/MaterialM*
- E2 la veille des 14 jours (Fehlschlag automatique « System ») ne tourne que pour un rôle qui peut écrire le Material — *Fichier src/modules/material/components/MaterialVerfolgung.jsx, dans l'effet qui commence avant l.161 : `if (!darfIchSchreiben) return;` (`darfIchSchreiben` existe l.97). Taille : 2 lignes. Interrupte*
- B1 la contre-sortie `transfer_strittig` : hors de la veille des 14 jours ; son Fehlschlag se note sans rembourser le Lager ; il se lève sans contre-écriture — *Fichiers : src/modules/material/logic.js `fehlgeschlageneKandidaten` l.1487-1494 (filtre `quelle !== "transfer_strittig"`) ; repository.js `fehlschlagVerbuchen` (l.1385, `rueck` l.1438 et audit/sSet q*
- B2 pas de Storno sur une Ausgabe déjà fehlgeschlagen (sinon double remboursement) — *Fichier src/modules/material/repository.js `ausgabeStornieren` après l.1729. Taille : +2 lignes. Interrupteur : aucun. Écran : Material › Verfolgung (Storno)*
- B3 corriger une Annahme : le reliquat se plafonne à ce que la sortie a encore dehors — *Fichier src/modules/material/repository.js `annahmeKorrigieren` (l.2237), remplacer l.2320 par le calcul plafonné (`stornoStand`). Taille : ~9 lignes. Interrupteur : aucun. Écran : Material › Verfolgu*
- B4 corriger un Verlust/Schaden : pas plus que ce qui reste dehors ; le Bestand suit la correction — *Fichier src/modules/material/repository.js `bewegungMengeKorrigieren` (l.2129), après l.2200 + l'écriture `sSet` qui suit. Taille : ~10 lignes. Interrupteur : aucun. Écran : Material › Verfolgung (Men*
- B5 lever le Fehlschlag d'un transfert : refus si les pièces de la ligne strittig sont déjà rentrées au Lager — *Fichier src/modules/material/repository.js `fehlschlagAufheben` (l.1500, après le calcul de `strittigZurueck`). Taille : ~7 lignes. Dépendance : B1. Interrupteur : aucun. Écran : Material › Verfolgung*
- A2 Verbrauch : le plafond « mehr verbraucht als ausgegeben » cherche la Baustelle par `normName` — *Fichier src/modules/material/repository.js `verbrauchBuchen` l.408-410. Taille : ~8 lignes. Interrupteur : aucun. Écran : MA › Mein Material (Verbrauch)*
- A3/A4 une écriture liée (jambe de transfert, contre-écriture de Storno/Fehlschlag) ne se supprime pas seule — *Fichier src/modules/material/repository.js `bewegungLoeschen` l.1178 (deux refus après `monatSperrePruefen`). Taille : ~6 lignes. Interrupteur : aucun. Écran : Material › Verfolgung (Buchung löschen)*
- A5 vider le journal garde dans le Bestand ce qui a été consommé et vide aussi `verbrauch` — *Fichier src/modules/material/repository.js `bewegungenLeeren` l.1213. Taille : ~12 lignes. Interrupteur : aucun. Écran : Material › Einstellungen (journal zurücksetzen)*
- C3 Defekt erledigen (verschrotten/reparieren) : une pièce se traite entière — *Fichier src/modules/material/repository.js `defektErledigenRoh` après l.3101. Le 39 n'a plus `mengeGanzFehler` à cet endroit, il emploie `stueckGanzFehler(artikel, m)` (l.931, l.2488) : écrire avec lu*
- E3 transfert : ce qu'une Rückgabe en Prüfung réserve ne se transfère pas — *Fichier src/modules/material/repository.js `transferBuchen` l.1643 : ajouter le refus « Für diese Menge läuft bereits eine Rückgabe-Prüfung » entre le contrôle `draussen` et `stueckRestFehler` (le 39 *
- L06 §10 les articles du catalogue de base ont une date stable (plus « aujourd'hui » à chaque lecture) — *Fichier src/modules/material/repository.js `mitStammdaten` l.283 (+ constante). Taille : 2 lignes. Dépendance : le banc src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js est inversé dans l*
- S-066 n°19 refuser une Rückgabe exige un motif, aussi à la porte — *Fichier src/modules/material/repository.js `rueckgabeEntscheiden` (l.1873), après l.1894. Taille : 1 ligne. Interrupteur : aucun. Écran : Material › Rückgabe-Prüfung*

### m1/ba-05-suite-1111 (22)
- material-1 : `inventarFeld` exige le droit Material — *Fichiers : `src/modules/material/repository.js` import `schalterAn` (l.47), `inventarFeld` kv (l.830) et façade (l.2826), clé en fin de fichier ; `src/modules/material/hooks.js` (l.57). +10 −3. Interr*
- Teilannahme « fehlt » (1) : le motif du MA est lu sur la sortie et sur la contre-écriture (« 1 fehlt laut MA: … ») — *Fichier `src/modules/material/ausgabeRueckgabe.js` : `annahmeWort` + `FEHLT_LAUT_MA` avant `materialAusgabeRueckgabe` (l.83), meta des deux côtés (près l.111). +~23. Affichage, sans interrupteur. Écra*
- Teilannahme « fehlt » (2) : le reliquat déclaré manquant rentre gesperrt jusqu'à décision du Lager ; la cloche reçoit `restFehlt` — *Fichier `src/modules/material/repository.js` : `uebergabeBestaetigen` (l.1229, `strittig` l.1308, `quelle` l.1319), contrôle de retrait (près l.1554), correction (`korrStrittig` l.2331, `quelle` l.233*
- A2 : un Verbrauch sans sortie est accepté mais le Lager voit « Verbrauch ohne Ausgabe » — *Fichiers : `src/modules/material/logic.js` `verbrauchOhneAusgabe` (lit `verbrauchUeberDraussen`, l.1053) et champ dans le retour qui porte `ohneAusgabe` (l.2219) ; `components/MaterialVerfolgung.jsx` *
- material-6 : consommation 30 jours par article (`verbrauch30Je`) — *Fichier `src/modules/material/bestandslage.js` (fonction neuve, +20). Le branchement dans `src/legacy/App.jsx` (l.15776 lit `a.verbrauch30`, jamais rempli) n'est pas fait (FAUTE à A dans le rapport). *
- RETEST l.218 : Echtzeit « storniert » / « fehlgeschlagen » trouvables (`echtzeitHistorie`, hors de la somme draußen) — *Fichiers : `material/logic.js` fonction neuve `echtzeitHistorie` ; `MaterialVerfolgung.jsx` import (l.34), liste filtrée (l.871). +~22 −2. Sans interrupteur. Écran : Material › Echtzeit.*
- material-13 : le mois clos se dit avant la boîte « Menge korrigieren » — *Fichier `MaterialVerfolgung.jsx` : import `abschlussRepository` (l.34 zone), `mengeKorrigieren` (l.711). +~2 −1. Sans interrupteur. Écran : Material › Verfolgung.*
- material-9 : l'anti-double-scan survit à la fermeture de la feuille — *Fichier `src/modules/material/components/MaterialScan.jsx` (`useRef` l.34 → constante de module). +4 −1. Sans interrupteur. Écran : Material › Scan.*
- G-01 : la FG confirmée du jour compte pour `einsteigen` et pour « doppelt » — *Fichiers : `src/modules/fahrgemeinschaft/repository.js` import `fgAlsFahrten` (l.13), `einsteigenPruefen` (l.293) ; `components/FahrgemeinschaftBereich.jsx` `doppelFahrer` (l.173). +2 −2. `fgAlsFahrte*
- G-02 : la cloche dit « Abfahrt … am TT.MM.JJJJ (Vortag) » ; la carte Fahrt d'une FG porte l'heure confirmée — *Fichiers : `fahrgemeinschaft/repository.js` import `berlinTagPlus` (l.12), texte (l.625) ; `fahrgemeinschaft/logic.js` `fgAlsFahrten` (l.1677). +3 −3. Sans interrupteur. Écran : cloche MA, Fahrten.*
- AB2-3 : le registre §23b (bestätigen, ablehnen, statusSetzen) garde le droit — *Fichier `fahrgemeinschaft/repository.js` : imports (l.11, 18), helper après `fahrgemeinschaftRechtFehler` (l.104), `bestaetigen` (l.778, 780), `ablehnen` (l.843), `statusSetzen` (l.1186). +~8 −6. L'im*
- G-04 : la limite en minutes ne coupe plus sous la « Umweg-Grenze (km) » réglée — *Fichier `fahrgemeinschaft/logic.js` (l.1048). +1 −1. Sans interrupteur. Écran : Fahrgemeinschaft › Vorschläge.*
- G-05 : le départ recommandé se calcule en instants de Berlin (nuit du changement d'heure) — *Fichier `fahrgemeinschaft/logic.js` : import de dates.js (l.230), `roh/tageVorher/t` (l.1114 à 1116). +3 −3. `berlinInstant`, `berlinTeile`, `berlinTageDiff` existent (lib/dates.js l.448, 437, 468). S*
- G-06 : une Absage sur une FG « Beendet » est refusée avec son motif — *Fichier `fahrgemeinschaft/repository.js` `mitfahrtAbsagen` (l.1331, ligne « nicht gefunden » l.1335). +1 −1. Sans interrupteur. Écran : Fahrgemeinschaft (MA).*
- G-07a : l'heure de la Zusage au Verlauf est celle de Berlin — *Fichier `fahrgemeinschaft/repository.js` (l.1311) + helper `berlinMinute` (avec AB2-3). +1 −1. Sans interrupteur. Écran : Verlauf.*
- AB2-6 : au-delà de 8 cas clarifiés, « alle geklärten Fälle zeigen » — *Fichier `fahrgemeinschaft/components/FgProbleme.jsx` : import `useState`, état, bouton (l.101). +3 −3. Sans interrupteur. Écran : Fahrgemeinschaft › Probleme.*
- AB2-0 : « mes signalements » Fuhrpark (`meineMeldungen`, `meineMeldungenLesen`) — *Fichier neuf `src/modules/fuhrpark/meineMeldungen.js` (+47, absent du 39). Lecture seule, droit serveur existant (pas de migration). Affichage dans App.jsx non fait (FAUTE à A dans le rapport). Sans i*
- AB-11 (FG) : « mes signalements » Fahrgemeinschaft (`meineFgMeldungen`) — *Fichier neuf `src/modules/fahrgemeinschaft/meineMeldungen.js` (+26, absent du 39). Lecture seule, projecteur `fg_probleme` existant (pas de migration). Affichage dans App.jsx non fait. Sans interrupte*
- G-07b : la tuile Statistik FG = somme des cartes affichées — *Fichier `fahrgemeinschaft/logic.js` (l.1538, bloc `if (regeln)`). +5 −5. `ersparnisAnzeige` existe (l.1688). Le banc AUD-D13-003 est réécrit par la branche. Sans interrupteur. Écran : Statistik (Fahrg*
- mitarbeiter-1 : une seule phrase « Grund … Pflicht », dite avant l'envoi pour la réception partielle — *Fichiers : neuf `src/modules/material/maWorte.js` (+10) ; `components/MaterialMaBereich.jsx` import, texte (l.268), infobulle (l.360), gardes (l.369 et la réception partielle). +~6 −~5. Sans interrupt*
- mitarbeiter-2 : la consigne « Prüfe Foto… » s'allume en orange tant que la photo n'est pas ouverte — *Fichier `MaterialMaBereich.jsx` (l.233). +1 −1. Sans interrupteur. Écran : MA › Material (Übergabe).*
- material-7 : « Team » = même Baustelle ; choix « Für Baustelle » ; positions libérées (`freigeworden`) pour le réemploi — *Fichiers : `material/bestandslage.js` (`imTeam`, l.219 et le `grund`) ; `components/MaterialLage.jsx` (signature l.32, état, liste). +~25 −~6. Le passage de `freigeworden` depuis App.jsx n'est pas fai*

### m1/ba-06-buero-1111 (3)
- BA06-B4 étape 1 : le Nachweis-Paket dit la période réellement couverte quand le Zeitraum dépasse le Kasten — *Fichiers : neuf `src/modules/datencenter/paketZeitraum.js` (`kastenZeitraumHinweis`, absent du 39) ; `src/modules/datencenter/components/DatencenterNachweisPaket.jsx` import (après l.26), avis après l*
- BA06-B4 étape 2 : case « alle Wochen dieser Baustelle im Zeitraum » : le paquet prend tous les Kästen de la Baustelle dans la période — *Fichiers : `paketZeitraum.js` (`kaestenImZeitraum`) ; `DatencenterNachweisPaket.jsx` état + `zielKaesten` (après `gewaehlt`, l.37), `ziele:` (l.49 : le 39 envoie encore un seul Kasten), case à cocher *
- BA06-B5 (porte) : `urlaubVerbuchen` rend `kontoNeu` quand il crée le compte de congés — *Fichier `src/modules/verwaltung/repository.js` : retour de `urlaubVerbuchen` (l.2249, `S` est lu avant l'écriture). +1 −1. Sert l'écran BA06-B5 de ba-03 (urlaubGenehmigung.js, wirkung.js). Pas d'inter*

### m1/ba-10-transversal-1111 (1)
- E4 ZahlFeld (champ nombre partagé ; écrans qui écoutent onGueltig : Kraftstoff-Einstellungen, WegToleranz, AZK-Einstellungen, AZK-Monatsentscheid, BüroPersonal, Nachweis, ZuschlagSätze, TankBlattBeleg…) : une frappe lisi — *Absent du 39 : `src/components/ZahlFeld.jsx:49` (onFocus sans mémoire de la valeur d'avant), `:59` (seul `if (r.p !== null)`, pas de branche `else`), `:66-68` (blur illisible sans `onGueltig(true)`). *

### m1/ba-13-t05-1112 (4)
- « Tag nachmelden » : le Mitarbeiter déclare un jour travaillé non planifié (date, Baustelle, heures, motif) → Antrag `nachmeldung`, cloche Einsatzleitung, décide la Dispo — *Fichiers : src/modules/zeitMeldung/logic.js (neuf, 151 lignes) ; src/modules/zeitMeldung/ZeitMeldung.jsx (neuf, 88 lignes) ; src/modules/maDesign2/stunden/Stunden.jsx (+29/-4 ; sur le 39 : signature l*
- « Reklamieren » : le Mitarbeiter réclame une heure d'un mois clos ou corrigée par le Lohn → Antrag `reklamation`, cloche Lohn — *Mêmes fichiers et même patch App.jsx que la ligne au-dessus (reklamationPayload, ReklamierenForm). Interrupteur : zeit:nachmeldung_reklamation. Écran : MA › Stunden › feuille d'un jour.*
- « Zeiten bestreiten » : contester une Ist saisie par un autre (Sakra ou Dispo), cloche au Lohn et au Sakra (ma:<id>) ou à l'Einsatzleitung — *logic.js (fremdErfasst, bestreitenGlocken) + Stunden.jsx + patch App.jsx (filtre `glockeAuch` dans submit, 39 près de la ligne 19751) + banc compagnon t05-app-glocken.test.js (dans le patch). Interrup*
- « Meine Meldungen » (liste des demandes du MA) et décision au bureau (Nachmeldung → Dispo, Reklamation → Lohn) — *ZeitMeldung.jsx (MeineMeldungen) ; patch App.jsx (filtre des Anträge visibles : 39 lignes 4315 et 13342 ; darfEntscheiden : 39 ligne 13167). Interrupteur : zeit:nachmeldung_reklamation. Écran : MA › S*

### m1/ba-14-t07-1112 (1)
- Bußgeld : le conducteur à la date lit l'heure DÉCLARÉE du protocole (`zeitpunkt`, T08) avant l'heure de saisie (`ts`) — *Fichier : src/modules/fuhrpark/bussgeld.js. Sur le 39 : ajouter `protMs` après la ligne 77 ; remplacer `tsMs(x.ts)`/`tsMs(p.ts)` par `protMs(...)` lignes 111, 112 et 122. Taille : 5 lignes. Dépendance*

### m1/ba-18-d5-mig-39-1113 (2)
- Migration 20261113432940 : droit d'écriture de `state:wa_ohne` (liste des cellules sans destinataire à l'envoi), le même que state:wa ; le MA ne la lit pas — *Absente du 39 et de la PROD : aucun `'state:wa_ohne'` dans `app_state_schreibmatrix_ergaenzung` (le lecteur serveur existe déjà : `20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql:284` sur le*
- Migration 20261113432950 : `mitarbeiter_umbenennen` renomme aussi les listes `state:wa_ohne` (nouvelle fonction `wa_ohne_umbenennen_karte`, droits service_role seul) — *Absente du 39 et de la PROD : pas de `wa_ohne_umbenennen_karte` ; la dernière définition de `mitarbeiter_umbenennen` sur le 39 est `20261112418520_ba09_umbenennen_warueck_verwaltung.sql`, celle dont p*

### m1/ba-18-t03-v2-1113 (1)
- T03 : le signalement Unterkunft du MA devient un CAS (`state:unterkunft_probleme`, photo facultative, « Meine Meldungen » chez le MA, « Gemeldete Probleme » au bureau avec Übernehmen → in Bearbeitung → Erledigt, réponse  — *Ce n'est PAS le refus « R1 unterkunft » : sur coord/bus-1111, R1 unterkunft = « R1 avis unterkunft réinjectés » (cc/M1/20261113T191933Z-M1_ba-24-M4-v8fr.md:69), une réparation de données. Absent du 39*

### m1/ba-19-t38r16-1113 (1)
- T38/R16 R2 (migration 20261113432380) : la purge de rétention S2 n'est plus vue comme une cassure de la chaîne d'audit (art « purge », sceau commun reprise/purge, `audit_kette_pruefen` contrôle à partir du dernier sceau) — *Absente du 39 et de la PROD : aucun `art = 'purge'`, ni `audit_kette_siegel_inhalt`, ni `audit_kette_purge_kopf` dans `supabase/migrations` ; sur le 39, `s2_aufbewahrung_purgen` est encore celle de `2*

### m1/ba-21-T05-37-1113 (1)
- T05 : Heures du Mitarbeiter — « Tag nachmelden » (jour travaillé hors plan, décidé par la Dispo) et « Reklamieren » (ligne d'un mois clos ou corrigée, envoyée au Lohn, pièce jointe facultative), plus la liste « Meine Mel — *Absent du 39 et de la PROD : pas de src/modules/zeitMeldung, aucun « nachmeldung/Reklamieren » dans src. **Fichiers :** (1) créer src/modules/zeitMeldung/logic.js (126 l.) et ZeitMeldung.jsx (86 l., a*

### m1/ba-22-d5-39-1113 (7)
- Interrupteur client `mae:client` (read_from, AUS par défaut) qui porte tout le lot D5 — *Fichier neuf src/modules/bestaetigung/maeClient.js (13 l.). Absent du 39 et de la PROD (`git grep mae:client` : rien). Pas de fiche docs/schalter/ sur la branche : il faut en écrire une. Toutes les li*
- « Plan senden » exact par cellule : liste des cellules orphelines `state:wa_ohne`, reçu par cellule, homonymes, « ohne Akte », marques « nicht gesendet » / « Änderung nicht gesendet » au Wochenboard et au Kasten, bouton  — *Sur la tête du 39 : planSenden.js (+497/−23 : personenKanon, waGesendet, waSicht, waOhneLaden/Schreiben, nichtGesendeteSchichten, versandUnvollstaendig, waSendeHinweis), PlanSendenKnopf.jsx (+31/−6), *
- Lecture des Urlaub-Freigaben avec état (« wird geprüft » / « Prüfung nicht möglich »). Si la session meurt pendant la lecture, l'erreur est inscrite. Dans le doute, un Urlaub n'écarte personne. Exclusion affichée dans la — *Nouveau src/modules/verwaltung/urlaubFreigabenLesen.js (63) ; verwaltung/hooks.js (+13/−1) ; src/lib/sitzung-tot.js : compteur sitzungTotMeldungen (3 l. remplacées, jeton src/lib) ; partie `pruefung`/*
- Le renommage d'un Mitarbeiter emporte aussi `state:wa_ohne`, côté client et côté serveur — *Client : src/lib/bugs947/umbenennen.js (6 l. remplacées, jeton src/lib), nouveau verwaltung/waOhneUmhaengen.js (38), App.jsx 1 ligne (mitarbeiterUmbenennen). Serveur : le dernier mitarbeiter_umbenenne*
- Bestätigung par maId : la Schicht d'une personne est trouvée par maId d'abord, le nom ensuite. « Ganze Woche bestätigen » écrit une fois par nom de CELLULE. Le retrait et la réponse se font sous le nom de la cellule. Le  — *bestaetigung/hooks.js (+28/−16, werFuer), logic.js (+43/−4, gehoertZu), repository.js (4 l. remplacées, antwortRechtFehler(name,maId)), bestaetigung/befehle.js (wocheNachZellenBestaetigen, antwortProj*
- Journal des refus : un ordre refusé (droits, contrôle, écriture) écrit `bestaetigung_verweigert` au Verlauf, avec un code de motif seulement — *src/lib/befehle.js (5 l. remplacées, jeton src/lib), nouveau verlauf/ablehnungProtokoll.js (19), bestaetigung/befehle.js (MOTIVE, ablehnungsMotiv, ablehnung ~40 l.). Absent du 39 (`bestaetigung_verwei*
- « (Letzte) Erinnerung gesendet am … » sous chaque nom de la liste WhatsApp — *Serveur déjà là : la RPC bestaetigung_erinnerungen_woche est au 39 (20261106150200…sql:370). Client à reprendre : nouveaux bestaetigung/erinnerungenWoche.js (65) et components/ErinnerungVermerk.jsx (9*

### m1/c-antraege-1111 (2)
- PR-gf-c-10 un refus motivé ne se rouvre pas (`abgelehnt → pruefung`) sans motif — *Fichier src/modules/antraege/repository.js. Sur le 39 : `antragBearbeiten`, après l.568-569 (refus Rückfrage sans notiz), ajouter `if (a.status === "abgelehnt" && status === "pruefung" && !clean(notiz*
- PR-gf-c-16 un Tausch déjà accordé et rejoué (après collision) relance le balayage « entfallen » des autres Tausch de la même case — *Fichier src/modules/antraege/repository.js. Sur le 39 : l.515-516 (`return a;` de la décision déjà prise) → avant le retour, si `tausch` + `genehmigt` + `schichtSchluessel(a.schichtRef)`, appeler `ant*

### m1/c-lohn2-1111 (3)
- L-1 Nachweis (Lohn) : si une source du Stundenzettel n'a pas pu être lue (`unlesbar` non vide), l'écran passe à l'état « fehler » (pas de Stundenzettel imprimé en silence) et le bandeau NOMME les sources tombées (« Nicht — *Absent du 39 : `src/modules/lohn/components/nachweis/schirmRegeln.js:20-21` ne lit pas `unlesbar` ; `nachweisUnlesbarNamen` n'existe nulle part. La porte de c-lohn1 est déjà là (`src/modules/lohn/nach*
- L-2 Sammelfreigabe (Lohn) : le bouton « tout freigeben » compte comme non libéré un homme dont la Freigabe est périmée (passe la ligne de paie à `istFreigegeben`) — *Absent du 39 : `src/modules/lohn/components/SammelFreigabeKnopf.jsx:33` appelle `istFreigegeben(freigaben, monat, k.mitarbeiterId)` sans 4e argument. Dépendances déjà sur le 39 : `repository.js:166` (*
- L-3 Büro-Kalender (Lohn) : la proposition de calendrier reçoit les Stammdaten `sd` (jours fériés calculés de la maison) — *Absent du 39 : `src/modules/lohn/components/BueroKalender.jsx:134` (`vorhandene: eintraege });` sans `sd`) et `:142` (dépendances du useMemo sans `sd`). `kalenderVorschlag` accepte déjà `sd` sur le 39*

### m1/e7-qcm-1113 (5)
- K26.7d + K26.7c : la projection Dispo de `state:notation` (profils sans menu Notation) devient un résumé, sans détail par personne ni texte de Stellungnahme. C'est un retrait de vue — *Serveur seul : 20261113432970 (146 l., numéro > 432960, libre sur le 39). Point de départ toujours valable : pas de nouvelle eigen_spec notation au 39 après 20261107132500 et 20261111309000. Comprend *
- K27.6b : le serveur refuse (42501) de changer ou supprimer un Notenpunkt existant sans le droit `sonder.note_korrigieren` — *Serveur seul : 20261113432980 (103 l., trigger trg_19_app_state_notation_korrektur, fonction neuve, aucun nom pris au 39). Clé `notation:note_korrigieren_server`, fiche notation-note-korrigieren-serve*
- W1D.1 : le serveur refuse (P0001) deux lignes de `state:buero` qui se chevauchent (même maId, même jour) — *Serveur seul : 20261113432990 (124 l., v2 upsert comprise). Touche les heures de bureau de la paie, mais ni `kvs:lohnsaetze` ni le prorata AD-4 : pas de refus propriétaire. Clé `lohn:buero_ueberlappun*
- K1 S1/S1.b : une session est MA aussi selon le type de compte. Le serveur refuse (rechte_setzen → 42501) de donner au rôle mitarbeiter un droit hors catalogue — *Serveur seul : 20261113433010 (172 l.). Bases toujours les dernières au 39 : app_state_ma_sitzung = 20261103120000, rechte_setzen = 20261028030000. À poser avant 433050. Clé `ma:schutz_kontoart`, fich*
- K3 04-1 « Meine Dokumente » : le MA voit le nom et le fichier de SES pièces déposées par la Verwaltung, dans un bloc de la carte « Meine Nachweise » — *Serveur : 20261113433050 (104 l., RPC meine_dokumente, REVOKE anon). Client : nouveau ma-profil/meineDokumente.js (40), ProfilMaquette.jsx +17 (bloc dans pf-nachw, 39 : ProfilMaquette.jsx:451). Ces in*

### m1/lohn-algo-okt-1111 (4)
- Büro-Stunden (Lohnbüro, saisie et correction d'un jour de bureau, plus la pré-question Plausi) : les heures nettes se calculent avec la date de la ligne, donc avec la règle de pause du jour (depuis le 01.09.2026 : 5 h sa — *Absent du 39 : `src/modules/lohn/buero.js:236` `netMinutes(von, bis)` et `:427` `netMinutes(neuVon, neuBis)` ; `src/modules/lohn/bueroPlausi.js:43` (`bueroNetto` sans `datum`), `:46`, `:60`. `netMinut*
- Nachweis (Lohn) : une Schulung d'un seul jour daté un samedi ou un dimanche compte (UP), au lieu d'être sautée — *Absent du 39 : `src/modules/lohn/nachweis.js:1165` (`jeTag = (von, bis, f)` sans 4e paramètre) et `:1170` (`if (wd === 0 \*
- Nachweis (Lohn) : un jour férié avant la date d'entrée ou après la date de sortie du Mitarbeiter n'est plus compté — *Absent du 39 : `src/modules/lohn/nachweis.js:1224` ne teste que le week-end. Travail : ajouter le test `ma.eintritt` / `ma.austritt` sur cette ligne : 1 ligne. Change un calcul de paie ; pas d'interru*
- Module de référence `stundenzettelRegel.js` (règle des Stundenzettel réglable, défaut = comportement prod, et `stundenzettelPruefen` qui liste les saisies contraires) — *Absent du 39 (aucun `stundenzettelRegel` dans src). N'est importé par aucun écran ni aucun calcul de la branche : il ne change rien à l'exécution, il ne sert que les bancs. Travail : ajouter le fichie*

### m1/rendu-38-austritt-1113 (1)
- Migration 20261113432360 : le Stundenlohn d'un MA retiré (`mitarbeiter_entfernt`) est masqué côté serveur (RPC `verlauf_details_maske` et lecture directe `verlauf_direkt_verdeckt`) pour qui n'a pas `lohn.betraege_lesen` — *Absente du 39 et de la PROD : pas de `verlauf_austritt_satz_maske_an` dans `supabase/migrations` ; les deux fonctions sont celles de `20261111304000` et `20261111304200` ; `verlauf_ohne_betraege` (`20*

### m2/a2-droits-1113 (4)
- A2-droits-02 : le miroir `STATE_GANZ_RECHTE["state:verwaltung"]` suit la lesematrix de la migration B2 20261106120500 (`dokumente.medizinisch.select`). Le banc k4 « quelle-fehlt-lesematrix » lit la dernière ligne de tout — *Absent : PROD et T39 ont encore `src/lib/kvLeseRecht.js:65` = `["verwaltung.daten_lesen", "schreiben.abschluss"]`. Fichiers : src/lib/kvLeseRecht.js (1 ligne + 2 lignes de commentaire), src/__tests__/*
- A2-droits-04 : le menu attend la table des droits. Interrupteur `rechte:menue_erst_nach_tabelle`, AUS par défaut. Si la lecture échoue ou si la table est vide : le menu standard (jamais un menu vide). — *Absent : aucune trace de `menue_erst_nach_tabelle`, `rechteLesungFehlt` ni `setMenueSchalterLeser` dans PROD ni dans T39. `src/lib/rechteSpeicher.js:124` est encore `if (!menue) return null;` (PROD et*
- A2-droits-05 : une panne réseau ne ferme plus un domaine pour toute la session (le recul s'arrête au dernier palier). Un refus « kein_recht » tombe quand la table des droits change (`rechteGeaendert`, `istNetzAusfall`, ` — *Absent : `src/lib/recht-gedaechtnis.js:107` a encore `rueckschlagMerken(bereich, jetzt = Date.now())` sans `{ netz }` (PROD et T39). Pas de `rechteGeaendert` ni de `ausRecht`. `src/lib/lohnsaetze.js:3*
- A2-droits-06 : mettre « Kein » (ou « Lesen ») sur tous les modules d'un domaine d'écriture partagé retire le domaine. Interrupteur `rechte:modul_kein_gemeinsam`, AUS. — *Absent : `src/lib/rechteModule.js:114` est encore `andere.filter((x) => x.schreibt.includes(b) && schreibModus(x, hat))` (PROD et T39). Pas de `MODUL_KEIN_GEMEINSAM_SCHALTER`. `src/modules/rechte/Modu*

### m2/a2-droits-min37-1113 (4)
- A2-droits-02 (même contenu : merge de fca815c8fa sur 3bba51ba4b, un ancêtre de la prod ; `git diff 3bba51ba4b 7b1149a1ea` = les mêmes 15 fichiers, ligne pour ligne). — *Même preuve d'absence et même travail que la ligne a2-droits-02 ci-dessus. Reprendre une seule des deux branches.*
- A2-droits-04 (même contenu). — *Comme a2-droits-04 ci-dessus.*
- A2-droits-05 (même contenu). — *Comme a2-droits-05 ci-dessus.*
- A2-droits-06 (même contenu). — *Comme a2-droits-06 ci-dessus.*

### m2/a2-droits-verlauf-1113 (1)
- 432360 : le Stundenlohn d'un MA retiré (event mitarbeiter_entfernt) se tait côté serveur pour qui n'a pas lohn.betraege_lesen, sous une clé À LUI — *Migration 20261113432360_a2_verlauf_austritt_stundenlohn.sql (84 l., numéro A.mig, libre dans le 39) ; redéfinit verlauf_details_maske et verlauf_direkt_verdeckt depuis 304000 / 304200, qui sont toujo*

### m2/a2-durch-a1-1114 (1)
- Stammdaten (A1) : si la lecture des comptes échoue à l'ouverture (admin-accounts 404), aucun toast n'est lancé par-dessus l'écran (il cachait « Baustelle → Büro umstellen » à 390 px). L'échec se lit à sa place (role=stat — *Absent : il n'y a pas de `stamm-konten-fehler` en PROD ni en T39. T39 src/modules/stammdaten/StammdatenSchirm.jsx:557 lance toujours `toast&&toast(e.message,"warn")` et :1193 `!einladbare.length&&!kon*

### m2/a2-partiels-mineures-1113 (1)
- 14 : « Kette abbrechen » aussi sur un dossier ouvert SANS oui (`ketteAbbrechbar` rend toujours vrai sur une chaîne ouverte) — *Le 39 a choisi l'autre réponse à la même faute : le dossier sans oui ne compte plus dans « läuft » (`src/lib/ketten/ketteKompass.js:155,159`, clé `ketten.vorbereitet_nicht_laeuft` AUS) mais ne s'inter*

### m2/a2-plan-09-nacht-1113 (2)
- FAUTE-A2-plan-09 : règle de nuit légale ArbZG (Nachtzeit 23–6 h Berlin, Nachtarbeit > 2 h, journée de nuit > 8 h jugée sur la moyenne 4 semaines ou mois civil, sans défaut de période) — mesure, jugement, carte `arbzgMap( — *Absent du 39 et de la prod (aucun `arbzg_nacht` ; 39 `src/lib/arbzg.js:583-585` dit encore « Nachtarbeit nicht bewertet: Regel nicht gewählt »). Fichiers sur le 39 : `src/lib/arbzg.js` (+~90 l., fusio*
- FAUTE-A2-plan-14 : « Kästen neu zuordnen » — quand un duplicata est écrit à une autre place que prévue (cas « anders »), retrouver sa place réelle (`kopieStelle`) et avancer d'un rang les magasins des Kästen suivants (LN — *Absent du 39 : `src/lib/duplikationFrisch.js:159` rend encore « anders » sans `stelle` ; pas de `src/lib/duplikatNeuZuordnen.js` ; pas d'aktion `kasten_neu_zugeordnet` dans `src/modules/verlauf/aktion*

### m2/a2-plan-14-1113 (1)
- A2-plan-14 « Kästen neu zuordnen » : quand « Kasten duplizieren » finit en « anders » (un autre poste a écrit entre-temps), on retrouve la copie par ses sids (`kopieStelle`). Après une question à l'écran, LN, chat, conf2 — *Absent : aucun `duplikat_neu_zuordnen`, `kopieStelle`, `duplikatNeuZuordnen` ni `kasten_neu_zugeordnet` dans PROD ni dans T39. `src/lib/duplikationFrisch.js:159` rend encore `{ ok:false, grund:"anders*

### m2/a2-stamm-39-1114 (1)
- Stammdaten 390 px (A2) : les tableaux FUNKTIONEN, DOPPELFUNKTIONEN et KOMBINATIONEN passent en cartes sur mobile (`ts-karten`, `tbl-karten`, `data-lbl` sur chaque cellule). — *Absent : T39 src/modules/stammdaten/StammdatenSchirm.jsx:820, :867 et :923 sont encore `<div className="table-scroll"><table className="tbl">` (et `data-anker="stammdaten.kombinationen"` sans `ts-kart*

### m2/a6-erloes-karten-39-1113 (1)
- A6 : ErloesSchirm sous AUS (une seule carte par jour), Schichten et Geldeingang en cartes à 390 px, liste entière (maxHeight none) — sous EIN c'est déjà fait par ErloesMehrfach — *src/modules/ln/components/ErloesSchirm.jsx l.94 (table Schichten : ts-karten + tbl-karten), l.103-107 (data-lbl sur 5 cellules), l.120-129 (Geldeingang : enveloppe et data-lbl sans condition `mehrfach*

### m2/audit-parcours-1111 (2)
- T-14 : l'Audit-Mappe ne promet plus de remettre Umfang et Lücken au Datencenter (texte faux corrigé, sans interrupteur) — *Dans PROD et T39, l'ancienne phrase est toujours là : T: src/modules/audit/components/AuditMappe.jsx:520 (« Die Mappe übergibt ihren Umfang und ihre Lücken… »), P: même ligne. À reprendre : remplacer *
- Parcours guidé de l'Audit-Mappe en six pas (Umfang, Baustellen, Nachweise übernehmen, Lücken, Korrekturen zuweisen, Prüfmappe), cadre `rahmen` dans le magasin, indicateurs (`AuditKennzahlen`) au pas 6 et dans la QM-Übers — *Absent de PROD et T39 (`parcours_gefuehrt`, `rahmenSetzen`, AuditParcours.jsx, parcours.js, AuditKennzahlen.jsx introuvables). Fichiers : src/modules/audit/parcours.js (neuf, 397 l.), src/modules/audi*

### m2/audit-parcours-2-1111 (2)
- T-14 (mêmes changements que la ligne audit-parcours-1111 ; commits a7cdcac720…6f766ad568 ré-signés sur la même base ba579f7185, `git diff origin/m2/audit-parcours-1111 origin/m2/audit-parcours-2-1111` est vide : même arb — *Doublon exact d'audit-parcours-1111 : il faut reprendre UNE seule des deux branches. Travail identique : AuditMappe.jsx:520 et mappePdf.js:74 sur T39, ~3 l.*
- Parcours guidé en six pas `audit:parcours_gefuehrt` (même arbre qu'audit-parcours-1111) — *Doublon exact : même travail que la ligne audit-parcours-1111 (~1 270 l., 7 fichiers). Ne reprendre qu'une fois.*

### m2/design-stamm5-1112 (1)
- design-stamm-5 : dans StammdatenSchirm, 2 × `fontSize:13` deviennent `var(--fs-md)`, et les 3 champs Kraftstoff en lecture seule passent de `<input type="number">` à `ZahlFeld` (virgule allemande). On lève les dispenses  — *Absent : PROD et T39 ont encore `src/modules/stammdaten/StammdatenSchirm.jsx:772,774,776` en `<input className="inp" type="number" … readOnly disabled` et l.1111, 1113 en `style={{fontSize:13}}`. `T36*

### m2/design-stamm5-refus-1112 (1)
- design-stamm-5 (même contenu que 1e3993190c + 79fcbc6bb5). — *Même preuve d'absence et même travail que la ligne design-stamm-5 ci-dessus. Reprendre une seule des deux branches.*

### m2/fautes-app-1112 (3)
- off-l-03 ②③ : réseau mort avec `onLine` vrai, la garde de démarrage ne vide plus la session ; l'interrupteur `start_wache_netz_tot` se lit hors ligne (`schalterAnGemerkt`, `GEMERKTE_SCHALTER`). — *Le code est DÉJÀ en PROD : src/AuthGate.jsx:632 et :669 (`notausgangRef.netzTot = true`), src/components/StartWache.jsx:17 (`schalterAnGemerkt`, `start_wache_netz_tot`), src/data/backendFlag.js:386 (`*
- off-l-03 part 3 : quand une requête vient de tomber sans réponse (`src/data/netzTot.js` : `netzTotMelden`, `netzTotJetzt`, `ohneNetz`), les lectures ne se rejouent plus 3 fois et servent tout de suite le miroir. Même int — *Absent : src/data/netzTot.js n'existe ni dans PROD ni dans T39. Pas de `netzTotSchalterSetzen`. `src/lib/storage.js:461` (T39) = `ohneNetzJetzt=()=>…navigator.onLine===false` seulement. La branche ne *
- off-c-01 : fiche et preuve par profil pour `offline_leiste:halt_online` (code déjà en prod). — *Le code est DÉJÀ en PROD : src/components/OfflineLeiste.jsx:45 (`HALT_ONLINE_SCHALTER`) et :302 (même chose dans T39). Manquent dans PROD et T39 : docs/schalter/offline_leiste-halt_online.md (58 l.) e*

### m2/fautes-app-nw-1112 (3)
- off-l-03 ②③ (même contenu). — *Code DÉJÀ en PROD (mêmes preuves) ; seule la fiche docs/schalter/start_wache_netz_tot.md manque. Reprendre depuis une seule des deux branches.*
- off-l-03 part 3 netzTot (même contenu). — *Comme la ligne off-l-03 part 3 de fautes-app.*
- off-c-01 halt_online fiche et banc (même contenu). — *Comme la ligne off-c-01 de fautes-app.*

### m2/filtre-nav-1112 (1)
- Outil du bus filtre-transitif : suit aussi les SOUS-PROCESSUS (spawn / exec / execFile / fork / execa, constantes, path.join, it.each / for…of, enveloppes, scripts .sh), + son banc 10/10 — *Absent du bus vivant coord/bus-1111 : sa travail/outils/filtre-transitif.mjs fait 33 lignes (md5 b0cb5e60 ; dernier commit 45a1a6676, 13.11). On n'y trouve ni execFile, ni path.join, ni it.each, ni « *

### m2/fix-lohnexport-typ-1111 (2)
- Le fichier « Gesamt » du Lohn-Monat est rangé comme un CSV (et plus sous le type inconnu « GESAMT », que la table `lohn_exporte` refuse sans un mot) ; il a sa propre clé (variante `gesamt`) : il ne remplace pas le CSV du — *Absent en PROD et au 39 : `src/modules/dateien/lohnexport.js:132` (`exportTyp`) n'a pas de cas `gesamt`, `:205` (`exportSchluessel`) n'a pas de variante ; `exportSpur("gesamt"` existe bien dans `LohnB*
- Un export dont le type n'est pas dans la liste du serveur ne disparaît plus en silence : `console.warn`, retour `typAusserListe`, et l'écran affiche un toast rouge (`lohnExportMeldung`) ; un dépôt en panne se dit aussi. — *Absent en PROD et au 39 : pas de `exportTypBekannt` ni de `lohnExportMeldung` ; `lohnexport.js:431` est toujours `catch { return null; }` ; `LohnBereich.jsx:258` affiche seulement `ersetztText`. Trava*

### m2/fix-nach-versand-client-1111 (1)
- Quand l'interrupteur serveur `read_from["schicht:nach_versand_streng"] = "an"` est allumé, le client juge comme le serveur : une Schicht ajoutée après l'envoi n'est plus confirmable par le MA, même une fois son jour pass — *Côté serveur DÉJÀ en PROD et au 39 (`supabase/migrations/20261111430000_schicht_nach_versand_auch_vergangen.sql:42` et `:71`), côté client ABSENT : aucun `nachVersandNurLesen` / `NACH_VERSAND_TEXT` da*

### m2/fix-plan-1111 (4)
- F-PLAN-01 : la case Plansperre (écran « PLANSPERRE — JE FUNKTION ») se pose sur le type de document ÉCRIT au magasin, pas sur la copie périmée de l'écran (deux postes ouverts n'effacent plus la case de l'autre) — *Absent du 39 et de la prod (aucun `zelleAufStand` / `nurZelle`). Fichiers sur le 39 : `src/modules/verwaltung/plansperreFunktion.js` (+27 l., `zelleAufStand` après `typMitStufe`), `src/modules/verwalt*
- F-PLAN-02 : la Lage Plansperre compte l'homme sans fonction comme Helfer, comme la porte (`mitStandardFunktion`) — *Absent : 39 `src/modules/verwaltung/plansperreLage.js:11` filtre encore sans `mitStandardFunktion`. Conflit : le 39 a changé l'import l. 4 (`funktionenWirksam as funktionenVon`, interrupteur funktion.*
- F-PLAN-08 : quand le plan refuse, le retour arrière de la Zuordnung d'une Rechnung rend l'état d'avant tel quel (Zeitraum, auteur, sans 2e cloche) — *Absent : 39 `src/modules/ln/rechnungInsPlan.js:56` rappelle encore `rechnungRepository.bestaetigen` ; pas de `zuruecksetzen` dans `src/modules/ln/rechnungRepository.js`. Travail : +19 l. (`zuruecksetz*
- T-04 : kiFluss envoie à l'IA le jour de Berlin, pas le jour UTC — *Absent : 39 `src/modules/assistent/kiFluss.js:111` a encore `toISOString().slice(0, 10)`. Conflit d'import (le 39 a changé les imports) : ajouter `import { berlinTag } from "../../lib/dates.js"` et re*

### m2/fix-plansperre-client-1111 (1)
- Côté client, le refus Plansperre `nicht_planbar` des TABLES (RPC `plan_woche_schreiben`, serveur 20261111429900) : phrase allemande `PLAN_TABELLEN_REFUS.nicht_planbar`, `rejeuGrund` le classe `erneut: false` (jamais « Er — *Absent du 39 et de la prod : `git grep nicht_planbar` ne trouve rien dans `src/data/repositories/planung.js`, `src/modules/papierkorb/logic.js`, `src/supabase.js`. Le serveur, lui, est déjà là : `supa*

### m2/fix-plansperre-client-2-1111 (1)
- Ce qui précède + F2 : le refus `nicht_planbar` de la voie KV (42501, hint `plan.sperre_serveur`, posé par 20261111429950 ③) rendu avec la même phrase et le même code, `erneut: false` (`istNichtPlanbar`, `nichtPlanbarAusK — *Fichiers sur le 39 : `src/data/repositories/planung.js` (≈ +85 : l.98 et l.159 `&& !lokalerFlagNurOhneTeam()`, l.493 clé `nicht_planbar`, l.1458 ligne `istNichtPlanbar` dans `rejeuGrund` (39 l.1456-14*

### m2/fix-verw-2-1111 (7)
- AV-08 : le nom masqué d'un type médical (« Pflichtuntersuchung ») n'est plus réécrit dans le registre (WeakMap de l'original, entmaskiert à l'écriture) — *Absent du 39 (grep entmaskiert/merkeOriginal : 0). Fichiers sur le 39 : src/modules/verwaltung/medizinOriginal.js (neuf, 29 l.), medizinSicht.js:31 import + :50 merkeOriginal, plansperreFunktion.js:50*
- AV-16 (côté module) : prédicat darfMitarbeiterEntfernen = la porte de la cascade (domaine verwaltung), pour le bouton « × » des Stammdaten ; la porte reste fermée au Teamleiter — *Absent du 39. Fichiers : src/modules/verwaltung/mitarbeiterEntfernenDarf.js (neuf, 20 l.) + src/modules/verwaltung/__tests__/av16-mitarbeiter-entfernen-darf.test.js (25 l.). Dépendance : le branchemen*
- AV-19 : la pièce retirée garde le motif et l'auteur (geloeschtVon / geloeschtGrund) et la corbeille les montre — *Absent du 39. src/modules/verwaltung/repository.js:922 (ajouter `geloeschtVon: wer, geloeschtGrund: g`), components/VerwaltungBereich.jsx:1432 (chip « entfernt · durch … · motif »). ~2 lignes + banc a*
- AV-20 : une seconde livraison PSA se signale (schonGeliefert), pas de second upsert kosten_positionen, l'écran ne dit plus « gebucht » — *Absent du 39. repository.js:3225 (`return { ...b, schonGeliefert: true }`), :3575 (`&& !neu.schonGeliefert`), VerwaltungBereich.jsx:2743 (toast « Schon geliefert — nichts erneut gebucht », texte i18n *
- AV-22 : une pièce Pflicht passée à « geprueft » sonne chez l'Einsatzleitung et le Lohn (sans nom de type, id déterministe) — *Absent du 39. src/modules/verwaltung/freigabeMelden.js (neuf, 26 l.) ; repository.js:242 import, :1276 `maName = null` dans la déstructuration (conflit : ligne AV-05 du 39, ajouter seulement maName), *
- AV-23 : la cloche d'échéance J-7 (et moins) passe en « hoch », J-30 reste « wichtig » (posé au point d'envoi du lot) — *Absent du 39 : repository.js:2666 pose encore `prioritaet: weg ? "hoch" : "wichtig"`. Fichiers : src/modules/verwaltung/ablaufPrioritaet.js (neuf, 22 l.), repository.js:242 import + :2708 `melde(ablau*
- AV-18 : le journal propre de la Verwaltung ne lit pas le domaine « stammdaten » (mitarbeiter_entfernt) — *src/legacy/App.jsx:3826 `verwaltung:["verwaltung","antraege","dateien"]` (ajouter "stammdaten", 1 ligne) ; banc av-18-verwaltung-journal-ohne-stammdaten.rouge.test.js (20 l.) absent du 39. Dépendance *

### m2/hotfix-ln-zeitraum-1111 (4)
- Réglage du LN-Zeitraum par Baustelle (Stammdaten `lnZeitraeume` : Tag, ganze Baustelle, KW, 2 Wochen, Monat, 2 Monate, frei), puis découpe de la LN-Vorbereitung et des Checklisten par période (une Checkliste couvre toute — *Absent de PROD et T39 (`git grep lnZeitraum` ne trouve rien). Fichiers : src/lib/lnZeitraum.js (neuf, ~250 l. de 339 : normalisation, `lnZeitraumPerioden`, libellés), src/modules/ln/components/LnZeitr*
- Interrupteur `ln:auf_kommando` (AUS) : sous EIN, le Wochenplan ne fait plus naître de LN ni de Checkliste, la naissance passe par le bouton de la personne — *Absent de PROD et T39 (`git grep auf_kommando`/`keineGeburt`/`planFolgerAufKommando` ne trouve rien). Fichiers : src/lib/dokument/planFolger.js (`planFolgerAufKommando`, bilan `ohneKommando`, ~+20), s*
- Zuordnung (Tankbeleg, LN, Rechnungsnummer) sur tout le Leistungszeitraum d'une Baustelle, sur plusieurs semaines, mois ou années, par les portes existantes — *Absent de PROD et T39 (`kaestenImLeistungszeitraum`/`zieleImLeistungszeitraum` introuvables). Fichiers : src/modules/ln/leistungszeitraumZuordnung.js (neuf, 90 l. : `tankbelegImLeistungszeitraum`, `re*
- Ménage : archivage logique, sur confirmation, des LN et Checklisten nés automatiquement et jamais utilisés, interrupteur `ln:menage` (AUS) + inventaire en lecture — *Absent de PROD et T39. Fichiers : src/lib/dokument/menage.js (neuf, 42 l.) + `menageInventar`/`automatischErzeugt`/`benutztGruende` dans src/lib/lnZeitraum.js (~60 l.). ~100 l. Clé : `read_from["ln:me*

### m2/josan-ja7-rp-1112 (1)
- JA7, volet « bande » : les Vorwarnungen aussi dans la bande (Beifahrer) de l'écran visé, max 3, sans doublon — *Sur le 39 la bande ne reçoit rien : `vorwarnZeilen` n'est passé qu'à la Lage (`src/legacy/App.jsx:5683`) ; `beifahrerFuer(...)` de `Dispo` (App.jsx, autour de la l. 5213) n'a pas de Vorwarnungen. La b*

### m2/koepfe-schluessel-1112 (1)
- ketten-500 banc (2a32e48fef) : bancs du filtre 431340 corrigés — fiche MA sous la vraie clé `app:stammdaten` (lue par app_state_ma_akte), témoin ④ « le nom de la MA est lu » (f-60), compte 96 cas, + matrice 16 profils av — *Absent du 39 : src/__tests__/m2-ketten-500-1112/ketten-filter-vorher-pglite.test.js:52 pose encore `setzen("stammdaten", …)` (le nom de la MA n'est pas lu : le banc vert du 39 ne prouve pas le chemin *

### m2/l-audit-mix-39-1113 (6)
- VT2609 #15 : au renommage d'une Baustelle dans le Wochenplan, l'adresse posée seulement sur le Kasten (`block.addr`) suit le nouveau nom (elle n'était pas dans le carnet `baustellenAdr`). — *Absent : il n'y a pas de `kastenAdresse` dans T39 src/lib/adresseUmbenennen.js. T39 :30-40 ne lit que `buch[a]`. Travail : dans src/lib/adresseUmbenennen.js, `adresse = clean(buch[a]) \*
- aup-pj-01 : au renommage d'une Baustelle, les coordonnées vérifiées (lat/lon/geprueft) ne sont plus perdues. (a) Le renommage trouve la clé du carnet comme la lecture la trouve (`adressSchluessel`, sans tenir compte de l — *Absent : il n'y a ni `adressSchluessel` dans T39 src/lib/adresseUmbenennen.js, ni `felderGleicherAdresse` dans T39 src/. T39 src/lib/baustellen-adresse.js:137 rend « leer » / relit le texte sans cherc*
- aup-pj-02 : `adresseZerlegen` ne prend plus une ville pour un pays (exemple « Rue 5a, Werk 2, Ville » : le dernier mot ne devient pays que s'il y a une PLZ avant lui). — *Absent : il n'y a pas de `plzDrin` en T39. La condition de T39 src/lib/baustellen-adresse.js:91 n'a pas `&& plzDrin(teile.slice(0, -1))`. Travail : 1 ligne remplacée + `plzDrin` en fin de fichier (3 l*
- T-05 Daueraufträge : « verpasst » ne compte que les échéances vraiment passées (arrondi vers le bas, avec une tolérance d'1 h pour les changements d'heure). Avant, un retard fantôme s'affichait dans HeuteReiter. — *Absent : T39 src/lib/assistent/dauerauftraege.js:260 `Math.round((nun.getTime() - faelligAb) / schritt)`. Travail : remplacer par `Math.floor((… + 3600000) / schritt)` (1 ligne) et ajouter la note en *
- T-01 kwSegment : l'année ISO de l'adresse « kwNN-AAAA » se lit sur le calendrier de Berlin (`isoJahr` de dates.js) et plus sur l'horloge de l'appareil. À l'ouest de UTC, le 29.12.2025 donnait « kw1-2025 ». — *Absent : T39 src/lib/navigation/adresse.js:47 garde sa copie privée `function isoJahr(montag)`, qui lit les champs locaux. La version de Berlin existe déjà : T39 src/lib/dates.js:76 `export function i*
- T-06 Lesehilfe `datumAus` : chaque forme « n.n » du texte est jugée, pas seulement la première. Une heure dans « von 7.10 bis 16.00 » n'est plus lue comme le 7 octobre ; « vom 1.10 bis 5.10 » reste une plage de jours. — *Absent : il n'y a ni `ersteDatumsform` ni `istZeitspanne` en T39. T39 src/lib/assistent/lesehilfe.js:138-141 ne juge que le premier résultat de `exec`. Travail : remplacer ces 3 lignes par l'appel `er*

### m2/l-revue-b-39-1113 (14)
- n°48 : une correction qui ne nomme pas sa ligne (`zeile` vide/null/false) ne corrige plus la ligne 0 — juge unique zeilenIndex, refus `unbekannte_zeile` — *Absent du 39 (grep zeilenIndex : 0). src/lib/dokument/korrektur.js:50, :238 + note en fin ; src/lib/dokument/objekt.js:850-851 (dokumentZelle), :890-891 (zelleSetzen) + zeilenIndex en fin (~30 l.). ~5*
- n°49 : le même nom écrit autrement (espaces, casse) n'est plus un autre responsable de collecte — gleicherName aux deux endroits de `versenden` — *Absent du 39 : src/lib/dokument/ablage.js:57 (import gleicherName), :1933 (`toLowerCase()` encore là), :1956 (`===` encore là) + notes en fin. ~3 lignes d'app + banc l-revue-b-derselbe-name-ist-kein-a*
- Interrupteur commun `dokumente:schon_unterwegs_streng` (AUS par défaut) sur n°39 (korrigieren → version suivante pour une pièce partie) et n°41 (kontrolleErfassen refuse `schon_unterwegs`) — *Au 39 n°39/n°41 sont ACTIFS sans interrupteur : src/lib/dokument/ablage.js:874 `if (istUnterwegs(dok))`, kontrolleErfassenTuer.js:81 `if (istUnterwegs(alt)) return { refus … }`. Après fusion, AUS = cr*
- n°50 : le retour (« Zurückgemeldet von ») garde l'auteur et l'heure du premier retour de la version, même si une ligne est signée après — *Absent du 39 : src/lib/dokument/ablage.js:469 (`am: …, von: akteurPerson(von)` encore là) + rueckmeldungUrheber en fin. ~5 lignes d'app + banc l-revue-b-wer-zurueckgemeldet-hat-bleibt-wer-es-tat.test.*
- n°51 : le placeholder est remesuré quand la vraie police arrive (schriftenAbwarten : loadingdone / fonts.ready, une fois, seulement si `status === "loading"`) — *Absent du 39 (grep schriftenAbwarten : 0). src/lib/feldPassung.js:205, :211 + fonctions en fin (~57 l.). Bancs : l-revue-b-der-platzhalter-wird-mit-der-echten-schrift-gemessen.test.js (127), feldpassu*
- n°54 : la garde morte sur `dataset` tombe, les 3 réglages de police se lisent par getAttribute (clé de cache identique) ; la partie « commentaire » de n°54 est annulée par 9a17bb3528 — *src/lib/feldPassung.js:144-147 (schriftGeneration lit encore `w.dataset`). 4 lignes. Banc : audit-gesten-und-gardes ③ (au 39). Pas d'interrupteur.*
- n°52 : après une fermeture voulue d'un canal temps réel, le refus du canal suivant de même nom se dit (le carnet `gesagt` rouvre) — *Absent du 39 : src/lib/kanalstatus.js:109-110 (kanalAbsichtlichSchliessen) + code en fin (~29 l.). Banc l-revue-b-der-naechste-kanal-darf-auch-sprechen.test.js (109). Pas d'interrupteur, rien à l'écra*
- n°53 : un nom qui est le début d'un autre (« Ost » / « Ost 2 ») n'arrête plus la frappe — istVollstaendigeWahl attend si une proposition continue le texte — *Absent du 39 : src/lib/feldVorschlaege.js:35-40. ~38 lignes. Bancs : l-revue-b-ein-name-der-anfang-eines-anderen-ist.test.js (104) ; fixture DÉCLARÉE changée dans src/__tests__/l-revue-b-1111/pr-dispo*
- n°55 : une heure (« 06:00 ») n'est pas un nom dans herkunft (`von` de Durchführung) — fin de « Erfasst von 06:00 » — *Absent du 39 : src/lib/herkunft.js:34 + garde en fin (~27 l.). Banc l-revue-b-eine-uhrzeit-ist-kein-name.test.js (64). Pas d'interrupteur. Écran : board Bestätigung, mention « Erfasst von ».*
- n°57 : un rôle de fichier inconnu n'est plus rangé comme « original » (casse pliée, inconnu → null ; absent reste original) — *Absent du 39 : src/lib/dokument/register.js:172, :175 (normDatei) + code en fin (~33 l.). Banc l-revue-b-eine-unbekannte-rolle-ist-nicht-das-original.test.js (56). Pas d'interrupteur. Note du commit :*
- n°59 : deux instants (Z / +01:00) ne se comparent plus comme du texte — une acceptation ne cache plus une demande de correction postérieure — *Absent du 39 : src/lib/dokument/vertrauen.js:1185, :1187 (`txt(a.am) > angenommenAm`) + code en fin (~32 l.). Banc l-revue-b-eine-annahme-haelt-keine-spaetere-korrektur-auf.test.js (87). Pas d'interru*
- n°58 : une immatriculation cherchée dans un nom ne rend plus les papiers d'un autre véhicule (frontières, espace optionnel, corps unique mitGrenzen) — *Absent du 39 (grep mitGrenzen : 0) : src/lib/dokument/suche.js:152-153 (anrGrenze), :194 (`includes` nu) + code en fin (~35 l.). Banc l-revue-b-ein-kennzeichen-ist-nicht-der-anfang-eines-anderen.test.*
- PR-verw-l-04 : banc de mesure — une naissance du planFolger lit le catalogue au plus une fois — *src/lib/dokument/__tests__/l-revue-b-geburt-liest-den-katalog-hoechstens-einmal.test.js (136), absent du 39. Aucun code d'app.*
- ext21 papierkorb ⑧ : le banc juge au compteur d'appels (pg_stat_get_xact_function_calls) au lieu du temps ; `/* global process */` retiré — *src/__tests__/ext21/papierkorb-pglite.test.js (+79/-20) : au 39 la version à bornes de temps. Aucun code d'app ; aucune assertion retirée (le cas compte +1/+0/+1).*

### m2/lohn-entscheide-1111 (8)
- (A) NZ plafonnée à 6 h par Schicht à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_nz6h` — *Absent de PROD et T39 (`git grep entscheide_1111` ne trouve rien ; T: src/lib/lnAbgleich.js:153 a seulement le champ `nachtDeckelAb` au 01.12). Fichiers : src/lib/lnOptimierung.js (+3 : `NZ_DECKEL_6H`*
- (B) Le solde AZK constitué reste au compte (« vortragen ») à partir du 01.09.2026, interrupteur `lohn:entscheide_1111_azk_konto` — *Absent de PROD et T39. Aucun code propre : c'est le standard `azkVortragenAb: "2026-09-01"` de `LN_OPT_FELD_STANDARD` (src/lib/lnAbgleich.js, ~3 l.), plus le socle commun. Écran : Lohn › AZK.*
- (C) Changement d'heure : on paie l'heure d'horloge (bis − von − Pause) et non le temps vécu, pour les Schichten à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_uhrzeit` — *Absent de PROD et T39 (`uhrzeitStattGelebtAb` introuvable). Fichiers : src/lib/lohn.js (~+15 : `uhrzeitStattGelebt`, `UHRZEIT_AB_SD`, `netMinutes`, `gelebteMinuten`, `setSchichtmodellPausen`/`schichtm*
- (D) VMA Außendienst (code 999) à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_vma999_okt` — *Absent de PROD et T39 (le champ `vmaAussendienstAb` existe avec le standard 01.12 ; le standard du 01.10 sous interrupteur manque). ~2 l. dans `LN_OPT_FELD_STANDARD` + socle commun.*
- (E) Werkstudent sans Zulagen à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_werkstudent_okt` — *Absent de PROD et T39 (même cas : `werkstudentOhneZulagenAb` reste au 01.12). ~2 l. + socle commun.*
- (F) La Lohngruppe du contrat paie toutes les heures (et non la fonction de la Schicht) à partir du 01.10.2026, interrupteur `lohn:entscheide_1111_lohngruppe_vertrag` — *Absent de PROD et T39 (`lohngruppeVertragAb`/`satzFunktionAm`/`lohngruppeAbrechnung` introuvables). Fichiers : src/lib/lnOptimierung.js (~+35 : `LOHNGRUPPE_VERTRAG`, `lohngruppeVertragVon`, `satzFunkt*
- (G) Büro : une ligne « 07:00–07:00 » (Beginn = Ende) est refusée à la porte, même avec un nombre d'heures tapé, interrupteur `lohn:entscheide_1111_beginn_ende` — *Absent de PROD et T39 (`bueroBeginnGleichEnde` introuvable). Fichiers : src/modules/lohn/bueroPlausi.js (+8), src/modules/lohn/buero.js (+2 lignes, eintragen et bearbeiten). ~10 l. Dépend de la ligne *
- Refus Büro « Keine Stunden » : quand Beginn = Ende, le message dit la cause (« Beginn = Ende (07:00–07:00) zählt 0 h — Uhrzeit prüfen »), sans interrupteur (commit 38ee7bc655 ; la partie Fronleichnam 2026 de ce commit ne — *Absent de PROD et T39 (`bueroKeineStundenText` introuvable). Fichiers : src/modules/lohn/bueroPlausi.js (+12), src/modules/lohn/buero.js (2 lignes). ~14 l. Texte i18n neuf : « Beginn = Ende », « zählt*

### m2/off-l-04-35-1112 (1)
- Au build seulement, la garde des 12 s (`public/boot-wache.js`) est mise en ligne dans `dist/index.html`, pour qu'elle existe hors ligne juste après la 1re visite (le service worker ne porte pas de .js) ; le build s'arrêt — *Absent en PROD et au 39 : pas de `scripts/lib/boot-wache-inline.mjs`, pas de `bootWacheInline` dans `vite.config.js`, une seule empreinte `sha256-` dans `public/_headers` ; `index.html:81` cite toujou*

### m2/preuve-34-ensemble-1112 (1)
- off-l-03 part 3 : Wi-Fi sans Internet (`onLine` vrai) — `src/data/netzTot.js` retient « la dernière requête est tombée sans réponse » (30 s), `ohneNetz()` ; sous l'interrupteur, `ohneReprisesHorsLigne` (supabase.js) ne r — *Absent du 39 et de la prod (`git grep netzTot` : seulement la propriété `notausgangRef.netzTot` d'AuthGate). À poser : `src/data/netzTot.js` (63, nouveau), `src/data/backendFlag.js` 1 ligne en fin de *

### m2/rouges-p4-39-1114 (1)
- 2 vrais rouges des lecteurs du 39 : préfixe « josan:arbeitsunfall:warten: » (file d'attente T01, src/modules/arbeitsunfall/warteschlange.js:14, déjà dans le 39) absent de la liste blanche Diagnose ; épingle n297 qui ne c — *src/modules/diagnose/sammler.js l.67 (ERLAUBTE_PREFIXE, 1 ligne remplacée) ; src/lib/__tests__/n297-das-wort-sagte-abmelden-und-meldete-niemanden-ab.test.js l.190 (épingle réécrite, déclarée, aucune a*

### m2/s-koord-d3-39-1113 (1)
- D3 / T1 : garde de la koordination côté serveur (aufgaben_garde) — défait en UNE migration le revert cbe1cb245d du 39 — *Migration 20261113432920_t1_koord_aufgaben_garde.sql (234 l., numéro A.mig, libre dans le 39 : entre 432910 et 432930), clé AUS read_from « koordination:aufgaben_garde ». src/lib/rechteKatalog.js l.19*

### m2/s-lohn04-paie-1113 (19)
- É1 (M1.ba-11 défaut 1) : la porte du planning `torBestaetigt` refuse « bestätigt » quand `aktuelleVersion ≠ v`, comme `statusFuer` de la paie — *Le 39 a déjà la moitié paie : `src/modules/lohn/bestaetigtRichter.js:[montant]` (clé `lohn:bestaetigt_ein_richter`, « an », AUS) et l. 19-26 qui attend EXACTEMENT ce commit (« a/ba11-e1-1111 @f64f2b9738 »*
- L14/L15 : Zuschläge du Nachweis au contrat du jour ; une Schicht non payée n'efface plus le Feiertag payé — *Absent du 39. `src/modules/lohn/nachweis.js` (hunks 39 l. 25, 34, 274, 307, 312), clés `lohn:nachweis_zuschlag_vertrag_tag` et `lohn:nachweis_feiertag_unbezahlte_schicht`, AUS ; fiche `docs/schalter/l*
- L19 : la Pause imprimée du Nachweis = durée vécue − net (nuit du changement d'heure juste) — *Absent. `src/modules/lohn/nachweis.js` (l. 1225), clé `lohn:nachweis_pause_gelebt` AUS, fiche dans `lohn-ba03-l14-l15.md`, banc `ba03-l19-pause-zeitumstellung.test.js`. ~5 l. Écran : Nachweis PDF, sem*
- L11 + AF-15 : le disponible d'une retenue lit le Vorschuss ancien format comme la paie (plus de double retenue) ; une lecture tombée des Vorschüsse se dit — *Absent. `src/modules/lohn/abzugVerfuegbar.js:[montant]`, `src/modules/lohn/components/LohnabzuegeTab.jsx:461,473,501`, clé `lohn:abzug_verfuegbar_altformat` AUS, fiche `lohn-ba03-l11.md`, bancs `ba03-l11-*
- ba04-8 : porte `abwesenheitTor.ausDurchfuehrungErledigen` + `krankAusDurchfuehrungZuruecknehmen` — la Krankmeldung « krank-df » ouverte par la Durchführung est stornée quand la Durchführung est reprise — *Absent (39 crée `krank-df` `src/modules/abwesenheit/ausDurchfuehrung.js:26` sans retour). `ausDurchfuehrung.js:[montant]` + `src/modules/abwesenheit/repository.js:246` (+33 l., porte neuve → `src/diagnose*
- L17 + L18 : moyenne 13 semaines de l'Urlaubsentgelt sur le seul payé ; Soll hebdomadaire lu au contrat de la semaine — *Absent. `src/modules/lohn/urlaubsentgelt.js:[montant],59`, `src/modules/lohn/vertragsWochen.js:[montant]`, clés `lohn:urlaubsentgelt_nur_bezahlt` et `lohn:wochenstunden_vertrag_am` AUS, fiche `lohn-ba03-l17.m*
- L23/L24 : « AZK Vormonat (h) » refuse un mois clos comme les 3 autres portes AZK ; l'échec d'écriture se dit — *Absent. `src/modules/lohn/components/NachweisTab.jsx:8,138,196`, clé `lohn:azk_vormonat_monat_zu` AUS (fiche `lohn-ba03-l17.md`), banc `ba03-l23-l24-…`. ~6 l. Écran : Lohn › Nachweis, mois clos.*
- L04 : une Kondition Büro porte son mois d'effet (`abMonat`, précédente dans `frueher`) ; le mois Büro lit la condition de CE mois — *Absent. `src/modules/lohn/buero.js:18,220,410,654,934,1233` (fichier cité par numéro de ligne : la branche le garde à ses numéros, à revérifier au registre Gate Sweep sur le 39) + nouveau `src/modules*
- L05/L07/L08 : date Büro = vrai jour du calendrier ; fragen/antworten refusés sur une Klärung verworfen ; pas de cas neuf dans un mois clos — *Absent. `bueroDatiert.js` (même fichier que L04), `src/modules/lohn/klaerung.js:480,577`, banc `ba03-l05-l07-l08-…`. Pas d'interrupteur. ~10 l. Écran : Lohn › Klärung.*
- L09/L10/L13 : Excel Büro, plus de 9 h = 45 min de pause ; « Speicher freigeben » efface aussi les PDF 2..n du LN libéré ; tableau Stundenlohn — *Absent. `src/modules/lohn/bueroNachweisExcel.js:44`, `src/modules/ln/speicherFreigabe.js:34`, `src/modules/lohn/stundenlohnTabelle.js:64-103`, banc `ba03-l09-l10-l13-mineures.test.js`. Pas d'interrupt*
- L12 : la statistique Firmenkosten ne compte plus de plancher 8 h pour un jour Büro 999 ou un Ausfall bezahlt (comme la paie) — *Absent. `src/modules/lohn/logic.js:1928` (1 ligne : l'Einsatz voyage dans la ligne), banc `ba03-l12-mindest-aus-geld.test.js`. Pas d'interrupteur. Écran : Statistik › Firmenkosten.*
- L21 : AZK-Aufbau je MA et 5 autres réglages (azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst) relisent `app:stammdaten` avant de dire « gespeichert » — *Absent. Nouveau `src/modules/lohn/stammdatenRueckleser.js` (35 l.) ; `AzkModusJeMa.jsx:13-27`, `azkAuszahlungRegel.js:64,195-205`, `AzkAuszahlungFelder.jsx:60-82`, `VmaAussendienstFeld.jsx:8-25`, `nac*
- L16 : le PDF signé du Nachweis porte les lignes AZK « Folgemonat » de l'écran — *Absent. `src/modules/lohn/nachweisVorlage.js:32,189`, clé `lohn:nachweis_pdf_azk_folgemonat` AUS, banc `ba03-l16-…`. ~4 l. Écran : Nachweis PDF.*
- AB-122 : la pièce d'un Tankbeleg retirée au LN-Management revient (porte `tankbelegDateiWiederherstellen`, second clic sans écriture) — *Absent. `src/modules/ln/managementRepository.js:1109`, `src/modules/ln/hooks.js:953,1339`, `src/modules/ln/components/LnManagementView.jsx`, porte neuve (gate-sweep et matrice JOSAN-V2-001 régénérés a*
- L29/L30 : rouvrir le mois Büro demande confirmation ; « abgelehnt » pastille grise — *Absent. `src/modules/lohn/components/BueroTab.jsx:897`, `LohnabzuegeTab.jsx`, banc `ba03-l29-l30-…`. ~6 l. Écran : Lohn › Büro, wieder öffnen.*
- L25 : le relevé Ist suit la PERSONNE, pas la case — *Absent. `src/modules/zeitbefund/adapter.js`, `src/modules/zeitbefund/leser.js:[montant],158`, clé `zeitbefund:ist_folgt_person` AUS, fiche `zeitbefund-ba03-l25.md`, banc. Écran : Zeiterfassung, échange de*
- BA06-B5 : un Urlaub sans compte ne dit plus « Kein Urlaubskonto » puis « vom Konto abgezogen » (aperçu, question et toast disent qu'un compte sans Anspruch est créé) — *Absent. `src/modules/abwesenheit/urlaubGenehmigung.js:[montant]`, `src/modules/abwesenheit/wirkung.js:81`, épingle `k3fix-w1e-urlaub.test.js:219` suivie, banc `ba03-ba06b5-urlaubskonto-neu.test.js`. Texte*
- AB-ZB1/AB-ZB2 : « corriger une heure d'un MA » sans sid ne casse plus la décision du Lohn ; double tape « abrechnen » — *Absent. `src/modules/zeitbefund/adapter.js:34,196,395,498`, `Zeiterfassung.jsx`, clé `zeitbefund:abrechnung_ohne_sid` AUS (AB-ZB2 sans clé), fiche `zeitbefund-ba03-abzb1.md`, 2 bancs. Écran : Zeiterfa*
- « Actif puis refusé » + Geste 2 : le refus de la porte se dit avant le clic (boutons grisés avec la phrase) — Zeiterfassung mois clos (`spaetGesperrt`), « Lohn freigeben » / « Freigabe zurücknehmen » (`freigabeVorab.js`) — *Absent. Nouveaux `src/modules/lohn/freigabeVorab.js` (32 l.), `src/modules/zeitbefund/spaeteKorrektur.js:48` (+9) ; `Zeiterfassung.jsx` (~30 l.), `LohnBereich.jsx` (~20 l.), `LnManagementView.jsx`, `L*

### m2/s-wagons37b-gemeldet390-38-1113 (1)
- Train 38, wagon 36 : « Gemeldet als » à 390 px. Sous 420 px, l'équipe du Kasten passe en grille de deux colonnes (dispo.js ⑥). `.nwahl-refus` est borné (`min-width:0; max-width:min(22rem,80vw,calc(100vw - 118px))`). — *Absent : `src/styles.js:14305` (PROD et T39) est encore `overflow-wrap:break-word;max-width:min(22rem,80vw)}`. `src/styles/refonte/dispo.js` s'arrête aux règles l.248–250, sans `@media (max-width:420p*

### m2/t14-union-archiv-1112 (1)
- Côté client (`planung.js`) : une semaine archivée ne revient plus par `plan:index` (listWeeks, writeIndex depuis un écran resté ouvert) ni par la copie KV (readWeek, wochenLesen) ; le refus `woche_archiviert` s'affiche e — *Partiel en PROD et au 39 : `src/data/repositories/planung.js:638` filtre déjà `deleted_at` pour la liste lue dans les tables, mais `:1154` (listWeeks) et `:1159` (`writeIndex(tags)`) ne filtrent rien,*

### m2/train33-candidat-1111 (10)
- n°48 Dokumente : une correction qui ne nomme pas sa ligne ne corrige plus la première ligne de la feuille (juge unique `zeilenIndex`, refus `unbekannte_zeile`) — commit fef3c4043a — *Absent : prod et 39 lisent encore `Number(a.zeile)` (src/lib/dokument/korrektur.js:238 sur 86cba9abef et 536a7f2678) et `Number(zeile)` (src/lib/dokument/objekt.js:850 et :890, mêmes lignes sur les de*
- n°49 Dokumente › Versenden : le même nom écrit autrement (casse, espaces doublés) retrouve son candidat et n'est plus un « autre » responsable de collecte (pas de PDF ni de ligne « gesendet » pour rien) — commit 28cc5c52 — *Absent : src/lib/dokument/ablage.js:1933 (`toLowerCase()`) et :1956 (`===`) identiques sur prod et 39. Travail sur le 39 : importer `gleicherName` de lib/format.js, remplacer les deux comparaisons (~6*
- n°50 Dokumente › Rückmeldung : une signature ajoutée après le retour ne change plus l'auteur ni l'heure du retour (« Zurückgemeldet von » reste celui du premier retour de cette version) — commit 05b33b77f8 — *Absent : src/lib/dokument/ablage.js:469 `am: new Date().toISOString(), von: akteurPerson(von)` sur prod et 39 (fonction `rueckmeldungVorbereiten` l.424 sur le 39). Travail sur le 39 : 3 lignes de code*
- Interrupteur commun `dokumente:schon_unterwegs_streng` (AUS par défaut) : éteint, `korrigieren` reprend le critère « distribué » (pièce seulement marquée envoyée = corrigée en place) et `kontrolleErfassen` ne refuse plus — *Absent : src/lib/dokument/schonUnterwegsStreng.js n'existe ni sur prod ni sur le 39 ; src/lib/dokument/ablage.js:874 `if (istUnterwegs(dok))` et src/lib/dokument/kontrolleErfassenTuer.js:81 refus sans*
- n°51 Champs : le placeholder est remesuré une fois quand la vraie police du poste finit de charger (`schriftenAbwarten`, plus de texte coupé ni de forme courte à tort jusqu'au F5) — commit e6cce2e057 — *Absent : aucun `schriftenAbwarten` ni écoute `loadingdone`/`fonts.ready` dans src/lib/feldPassung.js sur prod et 39 (seul le refus de cache R71 l.118 existe). Travail sur le 39 : ~19 lignes de fonctio*
- n°52 Temps réel : après une fermeture voulue du canal, le refus du canal suivant de même nom s'écrit de nouveau en console (le carnet `gesagt` rouvre) — commit dd037a0bca — *Absent : src/lib/kanalstatus.js:107-111 `kanalAbsichtlichSchliessen` sans `gesagt.delete(name)` sur prod et 39 (le carnet ne rouvre qu'au SUBSCRIBED, l.183). Travail sur le 39 : 1 ligne de code + ~27 *
- n°53 Saisie avec propositions : un nom qui est le début d'un autre (« Ost » / « Ost 2 ») n'est plus jugé ni écrit pendant la frappe — commit 44bd1e7a45 — *Absent : src/lib/feldVorschlaege.js:40 `some(... === t.toLowerCase())` sur prod et 39 (fonction `istVollstaendigeWahl` l.37 du 39). Travail sur le 39 : 4 lignes de code + ~25 de commentaire. Aucune dé*
- n°54 (partie 2) ablage.js : le commentaire avant l'appel `torWache` ne cite plus l'appel littéral (le balayage des droits retrouvait le commentaire) — commit f1c278c20d — *Absent : src/lib/dokument/ablage.js:2370 sur le 39 garde « ne lit qu'un `torWache("…")` littéral ». Nécessaire seulement si n°49/n°50 (ou l'interrupteur) sont repris, car ce sont leurs lignes qui dépl*
- Notifications (zéro rouge 477 ⑦) : `faecherBasis` ne replie le profil « au milieu » de l'id que juste après le préfixe ; `aufgabe:<id>:<rôle>:status` n'est plus fusionné entre rôles — commit 7a56cb9a5d — *Absent : src/modules/notifications/repository.js:2309 `if (id.includes(mitte)) return id.replace(mitte, ":")` sur prod et 39. Travail sur le 39 : remplacer par 2 lignes (`kopf = id.indexOf(":")` + `st*
- Statistik (PR-dispo-l-04) : `useFirmenErgebnisse` garde ses 4 derniers résultats hors du montage — rouvrir le Cockpit ne refait plus le Gewinn des 12 semaines — commit 93df3adfe7, SORTI du candidat par 515fb69762 — *Absent de la tête de branche, de la prod et du 39 (aucun `ergebnisGemerkt` dans src/modules/statistik/useFirmenErgebnisse.js sur 86cba9abef ni 536a7f2678). Travail sur le 39 : ~30 lignes dans useFirme*

### m2/verw-c-38-1113 (1)
- T40 voie (B) étapes 3-4 : graphe de la règle pur (schalterKarte.js, geoNaehe.js, planbarkeitMelder.js, akteurKarte.js, 21 imports coupés) — posé 584d72310f puis REVERT DÉCLARÉ 429842c723 sur la branche — *La branche ne l'apporte pas (revert net) et le 39 ne l'a pas : src/lib/schalterKarte.js, geoNaehe.js, planbarkeitMelder.js absents du 39 et de la prod ; seuls les patchs sont rangés au 39 : docs/PATCH*

### m2/zero-abschluss-journal-1111 (1)
- journaux de clôture append-only : policies RESTRICTIVE « for update » sur monatsabschluss_verlauf et buero_abschluss_verlauf, derrière read_from[lohn.abschluss_journal_nur_anfuegen]=ein (AUS = prod) — *Absent de la prod et du 39 (seule monatsabschluss_verlauf_kein_loeschen, prod 20260912350000_k5_abschluesse_folgen_ihrer_materie.sql:55, interdit le DELETE ; rien contre l'UPDATE). Fichier : 1 migrati*

### m2/zero-authgate-1111 (1)
- AuthGate ne lit plus `profiles` quand le client n'a plus de session (évite le refus 42501 anonyme en prod) ; le refus local suit la voie du 401. — *Absent en PROD et au 39 : `src/AuthGate.jsx:604` lit `profiles` sans garde `sitzungDa`. Le wagon dont elle dépend (`deb4d2ee94`) est déjà dans PROD ; `sitzungDa` existe (`src/data/sitzungsPoll.js:105`*

### m2/zero-ein-fix-stunden-1111 (1)
- 428600 : sous read_from[stunden_ohne_plan_write]=ein, le Disponent (material / kraftstoff / fuhrpark) qui porte une fiche est jugé comme un Mitarbeiter sur les six clés d'heures (app_state_stunden_fiche_eigen, service_ro — *Absent de la prod et du 39 (app_state_stunden_fiche_eigen introuvable ; la clé stunden_ohne_plan_write existe : prod 20261111111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql, 20261111111*

### m2/zero-g38-pdf-1111 (1)
- G38 : une fiche, un compte — trigger trg_08 sur profiles + garde de la paie au compte lié, derrière read_from[konto.eine_fiche_ein_konto] (AUS) — *Absent de la prod et du 39 (seule la garde A5 plus ancienne : prod 20261107135000_a5_eigene_ids_belegte_akte.sql:42 app_state_profil_akte_belegt, que le constat de G38 dit insuffisante quand le compte*

### m2/zero-g42-spiegel-alarm-1111 (1)
- G42 : alarme agrégée des erreurs kv_spiegel_fehler (une cloche dispo:chefin, pg_cron horaire ; nombre, heures, domaines, sqlstates, jamais la valeur), derrière read_from[kv.spiegel_fehler_alarm] — *Absent de la prod et du 39 (kv_spiegel_fehler n'est qu'écrit et compté : prod 20261027010800_kvs_notifstatus.sql:113, :169 ; aucune alarme). Fichier : 1 migration NEUVE (~183 lignes : kv_spiegel_fehle*

### m2/zero-lohn-l-01-1112 (1)
- Le chemin Lohn (`lohnEinsaetzeAus`) ne redéplie plus tout le plan à chaque appel (8 fois par ouverture) : cache par `data`, même paie. — *Absent en PROD et au 39 : `src/modules/lohn/lohnMonatQuelle.js:53` appelle encore `allEinsaetze(data)`. PROD a déjà un cache prêt mais non branché : `src/lib/woche.js:982` `allEinsaetzeGemerkt` (cache*

### m2/zero-lohn-lib-1111 (1)
- Lohnbüro (Büro-Erfassung) : quand on saisit « 07:00–07:00 » (début = fin), le refus explique maintenant la cause (« Beginn = Ende (…) zählt 0 h — Uhrzeit prüfen ») au lieu de « Keine Stunden — von/bis oder Stundenzahl an — *Absent : `bueroKeineStundenText` ne se trouve ni en PROD ni en T39. T39 garde l'ancien texte en src/modules/lohn/buero.js:237 (eintragen) et :429 (bearbeiten). Travail : ajouter `bueroKeineStundenText*

### m2/zero-n2-push-1111 (1)
- Push serveur : le lien profond `/?notif=<id>` encode l'id (`encodeURIComponent`). Un id fabriqué à partir d'un nom de Baustelle qui contient « + & # » se relit alors tel quel à l'ouverture, et le bon avis s'ouvre. Cela v — *Absent : PROD et T39 supabase/functions/push-dispatch/index.ts:91 `url: "/?notif=" + n.id` et :186 `url: "/?notif=" + id`. Côté front, rien à changer : T39 src/modules/notifications/logic.js:609 lit a*

### m2/zero-p077-2-team-retour-1111 (1)
- au téléphone, le geste Retour (Android / bouton du navigateur) ferme le fil ouvert et reste dans Team (pushState marqué kommFaden + écoute popstate) — *Absent de la prod et du 39 (aucun kommFaden ; le seul popstate de prod src/modules/dispoteam/komm/KommTeam.jsx:961 sert à ouvrir une cible, pas à fermer le fil). Fichier : src/modules/dispoteam/komm/K*

### m2/zero-plan-woche-archiv-1112 (1)
- Client : sous EIN, une semaine archivée ne revient ni par plan:index (listWeeks, writeIndex) ni par la copie KV `plan:week:<tag>` (readWeek, wochenLesen) ; texte « Diese Woche ist archiviert… » pour le refus `woche_archi — *Absent du 39 : `src/data/repositories/planung.js` n'a ni `archivKvSperre` ni `ohneArchiv` ; `PLAN_TABELLEN_REFUS` (l. 490) n'a pas `woche_archiviert`. Trou réel : T21 (402100 l. 147-158) ne retire pas*

### m2/zero-pr-dispo-l-04-1111 (9)
- PR-dispo-l-04 (fb45682837, qui remplace 93df3adfe7 retiré du train 33 par 515fb69762) : Cockpit et Kosten & Erlöse, rouvrir l'écran sans rien changer ne refait plus ni buildGeld ni le Gewinn des 12 semaines. Mémoire hors — *Absent de la prod et du 39 : aucun `ergebnisGemerkt` ni `PR-dispo-l-04` dans src. Fichier : src/modules/statistik/useFirmenErgebnisse.js. Sur le 39, ce fichier est identique au parent de fb45682837 (s*
- n°48 (fef3c4043a) : une correction de Leistungsnachweis qui ne nomme pas sa ligne n'écrit plus la première ligne. Elle est refusée avec `unbekannte_zeile`, et une seule règle `zeilenIndex` est partagée. — *Absent (aucun `zeilenIndex` dans src en prod ni au 39). Sur le 39 : src/lib/dokument/korrektur.js:238 (`Number(a.zeile)`) et src/lib/dokument/objekt.js:850 et :890 (`Number(zeile)`) passent par `zeile*
- n°49 (28cc5c5245) : au versenden d'un document, le même nom écrit autrement (casse, espaces) est le même responsable de collecte. Le candidat est retrouvé avec son motif, et on ne tire plus de PDF pour rien. — *Absent : sur le 39, src/lib/dokument/ablage.js:1933 compare encore avec `toLowerCase()` sans `gleicherName`, dans `versenden` (l.1888). Taille : +29/-4 dans ablage.js, plus le banc l-revue-b-derselbe-*
- n°50 (05b33b77f8) : un retour de document refait après une signature tardive garde l'auteur et l'heure du premier retour. La fiche ne nomme plus le signataire de la ligne comme celui qui a rendu le document. — *Absent : sur le 39, src/lib/dokument/ablage.js:2272 passe encore `von: u.von \*
- Interrupteur commun `dokumente:schon_unterwegs_streng` (61e23f0860) : la règle élargie « la pièce est-elle partie ? » de n°39 et n°41 passe sous un interrupteur AUS par défaut. Éteint, `korrigieren` reprend la seule marq — *Le 39 a n°39 et n°41 sans interrupteur : src/lib/dokument/ablage.js:874 `if (istUnterwegs(dok))` et src/lib/dokument/kontrolleErfassenTuer.js:81 `if (istUnterwegs(alt))`, mêmes lignes en prod. À poser*
- n°51 (e6cce2e057) : le placeholder d'un champ est remesuré quand la vraie police arrive (`schriftenAbwarten`). Le texte long n'est plus coupé, et la forme courte ne reste plus à tort. — *Absent (aucun `schriftenAbwarten` dans src en prod ni au 39). Fichier src/lib/feldPassung.js : `usePasstPlatzhalter`, qui ne mesure que dans le ResizeObserver, l.73 au 39. Taille : +55/-2, plus le ban*
- n°52 (dd037a0bca) : après une fermeture voulue d'un canal temps réel, le refus du canal suivant de même nom est de nouveau écrit à la console : le carnet `gesagt` rouvre. — *Absent : sur le 39, src/lib/kanalstatus.js:107 `kanalAbsichtlichSchliessen` ne vide pas `gesagt`, qui ne se rouvre qu'au retour (l.183). Taille : +28 dans kanalstatus.js, plus le banc l-revue-b-der-na*
- n°53 (44bd1e7a45) : un nom qui est le début d'un autre (« Ost » et « Ost 2 ») ne déclenche plus le jugement et l'écriture pendant la frappe. On attend la sortie du champ ou Entrée. Le vrai choix dans la liste juge tout d — *Absent : sur le 39, src/lib/feldVorschlaege.js:37 `istVollstaendigeWahl` rend vrai dès que le texte égale une proposition (fichier de 41 lignes, 72 sur la branche). Taille : +34/-3, plus le banc l-rev*
- n°54, part 2 (f1c278c20d) : le commentaire avant la garde déclarée de dokumentAblage ne cite plus `torWache("…")`, pour que le balayage des droits retrouve l'appel réel. — *Sur le 39, src/lib/dokument/ablage.js:2370 cite encore `torWache("…")`. À reprendre uniquement avec n°49, n°50 et l'interrupteur (leurs lignes en plus font élire le commentaire). Taille : 1 ligne pour*

### m2/zero-pr-ma-f-03-1111 (1)
- PR-ma-f-03 : le Retour (geste Android, bouton du navigateur) ferme la feuille MA ouverte (Heute-Panel, Einreichen, Suche, Blatt maB3/maDesign2, scanner Material, panneau des Meldungen) au lieu de quitter l'onglet — *Le crochet existe déjà (T: src/modules/maB3/rueckTaste.js:21 `useRueckTaste`, P: même ligne) mais il n'est branché que sur MaterialMa `altZu` (T: src/modules/maB3/MaterialMa.jsx:40). Tous les autres b*

### m2/zero-pr-ma-f-05-1111 (1)
- Team MA : le mot « stellen » du bouton Antrag se retire jusqu'à 389 px (la date de la tête était coupée entre 360 et 389 px) — *Absent de la prod et du 39 (seule la règle à 359 px : prod src/styles/ma-app.js:1456 `@media (max-width:359px){… .mx-einr-zus{display:none}}` ; 39 même ligne). Fichier : src/styles/ma-app.js:1456 — 1 *

### m2/zero-pr-off-f-01-1111 (1)
- Hors ligne (Service Worker) : les vraies pages HTML de public/ (Datenschutz, Impressum, App installieren/Download) ne sont plus copiées sous « /index.html ». Avant, une fois copiées là, elles remplaçaient l'app hors lign — *Absent : il n'y a pas d'`EIGENE_SEITEN` en PROD ni en T39. T39 public/sw.js:459 copie encore toute page HTML fraîche sous /index.html, sans exception. Les pages sont toujours là en T39 : public/datens*

### m2/zero-pr-off-f-04-1111 (1)
- Hors ligne (Service Worker) : à l'installation d'une nouvelle version, la nouvelle coquille (« / », « /index.html ») n'entre au cache qu'une fois que tous les /assets/ qu'elle nomme y sont. Sinon l'ancienne coquille, com — *Absent : il n'y a ni `schaleDateienDa` ni `SCHALE_URLS` en PROD ni en T39. T39 public/sw.js:119 `if (res && res.ok) await c.put(u, await sauber(res));` remplace la coquille sans condition. Travail : a*

### m4/hotfix-zentrale-390-1114 (1)
- Bande Zentrale au téléphone (≤ 390 px) : la section .zentrale porte ueberlauf, voile collant vers le bleu de la bande (::before/::after) au lieu du masque, bagues de la scène remises à zéro ; « Notation & Stellungna… » n — *Absent : sur la prod et le 39, ref={ueberlauf} n'est que sur la <nav> (ZentraleBand.jsx:67), pas sur la <section> (l.58), et aucune règle « .zentrale:is([data-ueberlauf…]) » dans zentraleBand.css (23 *

### m4/r-paie-a7-39-1114 (1)
- A7 : le <dl> du bloc Entwurf d'AuftragKarte (« Entwurf — so nicht möglich ») reçoit ses règles .jab dl/dt/dd (grille libellé · valeur, dd sans retrait de 40 px) — *Absent : « .jab dl{ » absent de src/styles/refonte/assistenz.js sur la prod et sur le 39. Fichiers : src/styles/refonte/assistenz.js (+8, à la fin du bloc, après « fin ANKER-css-seite-lage », l.365), *

### m4/r-paie-d14-39-1113 (8)
- L01 : lnwStunden passe le sd entier à zuschlaegeFuer (Stichtage pauseZuschlagAb / lnAbgleichAb), sous clé AUS lohn:lnw_zuschlaege_wie_paie — *Absent : 0 occurrence de la clé sur la prod, sur le 39 et sur D13. Fichiers : src/lib/lnw.js (3+/3-, remplacements), src/lib/lohn.js (constante repliée sur une ligne existante), docs/schalter/lohn-lnw*
- L02 : netMinutes 00:00–24:00 = 0, sous clé AUS lohn:netminutes_24h_null — *Absent (0 sur prod / 39 / D13). src/lib/lohn.js (même ligne que C·uhr, 0 ligne en plus), docs/schalter/lohn-netminutes-24h-null.md (+35), banc l02 (+32). Dépendances : D13. Clé AUS lohn:netminutes_24h*
- L03 : bruttoMinuten / pauseMinuten acceptent « 24:00 » = 1440, sous clé AUS lohn:lnw_bis_2400 — *Absent (0 / 0 / 0). src/lib/lnw.js, src/lib/lnwMaterial.js (2+/2-), docs/schalter/lohn-lnw-bis-2400.md (+30), banc l03 (+25). Dépendances : D13. Clé AUS lohn:lnw_bis_2400. Écran : Leistungsnachweis.*
- L20 : vertragWechsel rétroactif écrit vertragAm(ma, bis), sous clé AUS lohn:vertragwechsel_rueckwirkend ; lecteur vertragSchalterLeserSetzen (aucun import de backendFlag, cycle cassé) — *Absent (0 / 0 / 0). src/lib/vertrag.js (2+/2-, ligne L20 repliée), docs/schalter/lohn-vertragwechsel-rueckwirkend.md (+38), bancs l20 (+16) et lohn-buero-vertrag-verlauf (+2). Dépendances : D13. Clé A*
- ⑦ : minutenSeitBasisRoh et gelebteMinuten à l'heure murale de Berlin, quel que soit le fuseau, sous clé AUS lohn:minuten_seit_basis_berlin (décision C uhrzeitStattGelebt passe devant) — *Absent (0 / 0 / 0). src/lib/dates.js (3+/3-, 739 lignes, repli 0 ligne), src/lib/lohn.js, src/data/backendFlag.js (1+/1-, 403 lignes), docs/schalter/lohn-minuten-seit-basis-berlin.md (+35), bancs lot2*
- ⑩ : la Rentabilität arrondit chaque ligne Lohn comme la paie (geldLinie), dit « inkl. VMA » quand le Lohn inclut le VMA versé, et le CSV porte « davon VMA » en dernière colonne ; sous clé AUS lohn:rentabilitaet_wie_paie — *Absent (0 / 0 / 0). src/modules/statistik/logic.js (23+/6-), src/modules/statistik/components/StatistikBereich.jsx (1+/1-, data-anker du 39 gardé), docs/schalter/lohn-rentabilitaet-wie-paie.md (+30), *
- Bancs de garde lot 2 ⑧ ⑨ (comportement de lnOptimierung et de lohn.js : aucune faute de code) + garde de cycle d14-zyklus-backendflag + l01b normSd (un 0 voulu reste 0) — *Absents de la prod et du 39 (fichiers neufs). src/lib/__tests__/audit-1111/lot2-08 (+122), lot2-09 (+94), d14-zyklus-backendflag (+18), src/modules/lohn/__tests__/audit-1111/l01b (+15). Aucun code d'a*
- Rapport et patchs NON posés : L25 zeitbefund, P10 gf-rundung — *Absents de la prod et du 39 : RAPPORT-a-l-audit-lohn-1111.md, docs/AUDIT-1111/a-l-audit-lohn-L25-zeitbefund.patch (+65), …-P10-gf-rundung.patch (+77). Ce sont des propositions écrites, pas du code pos*

### m4/r-paie-ld7-39-1113 (1)
- L-D7 v2 : migration 20261113433000, droit lohn.freigabe_brutto_lesen donné à tous les porteurs de lohn.select à la pose (forme AUS, arrêt si une ligne est en place) ; kvEigen.js l.26 lit state:lohnfreigabe sous ce droit — *Absent : migration 433000 absente de la prod et du 39 ; « freigabe_brutto_lesen » absent de src/lib/kvEigen.js sur les deux. Fichiers : supabase/migrations/20261113433000_ld7_lohnfreigabe_brutto_recht*

## 3. DÉJÀ au 39 seulement (il faut le 39 pour qu'ils arrivent en prod)
- a/rev-dateien-1111 : REV 14 : vignettes du Postfach lues à l'entrée en vue (fotoBeiSichtLaden, sichtBeobachten) ; P016-F5 : un dépôt de LN / rattacher une Rechnung ne crie plus « Keine Berechtigung » au T ; P023-F4 : « Dokument hinzufügen » nomme les seules pièces offertes (hinzufuegenSatz)
- a/rev-unterkunft-1111 : PR-dispo-c-09 : occupation d'une place (platzBelegung) ; PR-dispo-c-10 : changement d'Haus jugé contre la base (hausAenderungGegenBasis) ; PR-dispo-c-10 : avertissement « soi-même » (selbstWarnung) ; PR-dispo-c-11 : geste d'Haus une seule fois (einmal)
- m1/ba-01-edge-version-1112 : AUS-03 le texte brut d'Auth/Postgres va au journal du serveur, plus au navigateur ; FUNKTION_VERSION montée après AUS-02..05
- m2/noms-v3-1112 : 5df6259963 : gate-sweep.json et scripts/v10/lauf4/kontrollen.mjs gardent leur texte (sourc ; 2825378576 : 9 fichiers dont le CHEMIN portait un nom sont renommés ; f922e1e6ac : réparer l'identifiant cassé du banc s10 (« LE PROPRIÉTAIRE » en deux mots = e
- m2/q6-je-konto-1112 : Q6 : droits par compte (rechte_je_konto, 432720) — version antérieure + régénérations du 3

## 4. Ordres PAS EN PROD, sur une branche (axe 2)
- **(branche non nommée)** (283) : 13 FAUTES App.jsx 001–025 au porteur ; conflits lot-c × train 33 ; décision de banc PR-off-l-04 ; 15 fichiers de bancs rouges sur la prod 32q, porteurs à nommer (a à h) ; 326 komm:anfragen_nur_mit_recht remise à aus en prod (20:22Z) ; 307 et 334 restent an ; 429910, T45, ZF-m4
- **(jamais écrit)** (77) : .jg-root déborde à la connexion ; A#5/X5 côté App.jsx : l'écrivain pose hinweisSchluessel et passe hinweiseStabilisieren au chargement ; A2-droits-03 partie 2 : libellé rechte_katalog, texte seul ; A7 : OUI MARCHE écran complet en local, sur @f2599a7644 (express 33a), AUS puis EIN
- **a/train39b-1113** (24) : 39 D4 : rueckzahlung-garde (ex-201000) sous AUS ; A2-ma-19 : zeiten:ist_offen_bis_antwort (jeton App.jsx n°2 du 39) ; A3-01 : merge du 37 @3bba dans la branche, manifeste en UNION ; A3-lib-02 bedarfsprognose
- **m1/ba-03-paie-1111** (13) : DECISIONS doubles prises : L14/L15 = wagon M1.ba-03 (M2 relit) ; AV-06 = M1.ba-06 ; A7/W-03/R-01 = M ; L12 mindestAusGeld (plancher 8 h en statistique) et mineures L05, L07–L10, L13, L24, L29, L30 ; Paie ba-03/ba-03b (L04, L11, L14–L19, L21, L23, AB-122) sous AUS lohn:* ; SYNCHRO M1 07:00Z : 6 défauts propriétaire pris (ba-01/02/04/05/11), paie FZ+Q4 → ba-11, Unterkunft,
- **m1/e7-qcm-1113** (10) : 14 migrations d'avant le train 1 à reprendre (432970 v2, 432980, 432990 v2…) ; E1–E4 : E2 clos ; E1 et E3 commandes staging ; E4 script lecture seule ; E7 432980 voie (a) : extension du banc c15-e21 (garde T12 en tête, 2 mutants), sans borne montée ; E7 : tri des 32 migrations pré-train 1 (14 à reprendre) ; meine_dokumente écart confirmé
- **a/d8-1114** (9) : 433070 (D8 étape 3 ①) : relecture OUI @df80cc1961, posée en base 03:23Z/03:24Z ; PLAN D8 zuweisungen → schicht_zeilen ; ordre 0-1-3-6 ; étape 3 une famille E par migration sous AUS ; TOUT ALLUMER (seule condition le visuel CSS), gel 39 à 08:00Z ; bascule zuweisungen → schicht_zeilen (étapes 0, 1, 3 ①)
- **a/l-revue-b-1111** (8) : P100-11 : retirer la copie orpheline passwortFehlerText (kontenFehler.js) et son banc ; PR-verw-l-04 : au démarrage, Fuhrpark/Kraftstoff ne relisent plus tout state:dokumente (8 Mo) ; PR-verw-l-04 : banc « une naissance lit le catalogue au plus une fois » ; RENDU : FAUTE PR-verw-l-04 Fuhrpark/Kraftstoff relisent state:dokumente (8 Mo) au démarrage
- **m2/fautes-app-1112** (6) : FAUTE off-l-03 ② : StartWache efface la session (réseau mort, onLine vrai) — PATCH AuthGate.jsx l.63 ; P052-4 : nachweis.js 1374 lignes — m2/fautes-app-nw-1112 @f8b8e63c4b ; Wagon fautes-app @fe198c06f2 pour le 35 — p052-1/p082/p085 : monde du banc à la valeur de prod (READ ; off-l-03 PRÊTE-AUS (navigateur : AUS rouge, EIN vert) — parts 2 et 3 à poser
- **a/chef-uniques-fzteam35-1112** (6) : ORDRE fzteam : le Teamleiter voit les véhicules de son équipe (roles.js) ; fzteam (Teamfahrzeuge) au 36 : prendre @5c040ea241, migrations 431250/431260 ; fzteam : vue « Fahrzeuge meines Teams » (App.jsx:3470, roles.js, fuhrpark:team_sicht) ; fzteam35 : refusion sur la base 36, OUI d'A.mig pour 431250/431260
- **m2/filtre-nav-1112** (5) : FILTRE NAVIGATEUR étendu aux sous-processus (spawn/exec…) : m2/filtre-nav-1112 @f020af9521 — refaire ; Verdicts lot it.fails (détail chez M1) ; filtre navigateur étendu aux sous-processus (spawn/exec…), refaire le tri avant tout vitest ; filtre navigateur étendu aux sous-processus : refaire le tri avant tout vitest
- **m1/ba-01-ma-1111** (5) : 33 rejeu local : Ganze Woche, Stunden, Vorschüsse MARCHE ; pointer hors ligne MARCHE + LIB-1 restant ; FAUTE BA01-APP-2 : LN hors ligne — refus honnête mais bandeau « wird später gesendet » contradictoir ; WAGON 3 ba-01 @5037a88db2 : merge 32l + banc F-PLAN-09 vert ; WAGON 4 ba-01 @07f79b99d2 : T-02b plancher mot de passe Profil MA
- **m1/ba-05-suite-1111** (5) : FAUTE App.jsx material-4 (bannière storno semaine) + material-6 (verbrauch30) ; RENDU : RENDU wagon c : m1/ba-05-suite-1111 @92fdf5a147 — lignes réparées, reste w2 (carte, FAUTE A. ; RENDU : wagon c VERT : m1/ba-05-suite-1111 @9986eb4bb4 (carte régénérée) ; WAGON m1/ba-05-suite-1111 @5c61dcd6d2
- **a/mig-1111** (5) : FILE-35 FINALE : V-A 49 (d32280f5) et V-B 47 (e0a1fa7c), sondes validées, app_state 95 ; 431350 tien ; FILE-35 FINALE VC39 (VC40 − 402170) : 39, md5 cecea6a9, app_state 94, sonde 137/0 ; ETAT-CIBLE incha ; FILE-35 FINALE VF = tête @41c74544b2 : 39 migrations, md5 5ac3d69c, app_state 93, sonde 132/0 ; t12  ; FILE-35 v2 (52, sans 418630 ni 431250) + sondes-35 v2 : a/mig-1111 @8e214c246d — app_state 82→97
- **a/l-audit-mix-1111** (4) : F-PLAN-11 : l'avis d'affectation doit nommer le PREMIER JOUR de l'homme (Schichten rangées par jour, ; L'avis d'affectation pointe le premier JOUR de la semaine du MA (tri par jour) ; l-audit-mix + train 33 @d2c7aba6e7 (dates.js union), propre, 5668 verts ; l-audit-mix FINAL @2c0d64cc2 vérifié vert, 14 fautes, AUS flotte:fuelwk_treffpunkt
- **m2/fix-plansperre-client-2-1111** (4) : Plansperre côté client : le drapeau local v2:read_from ne doit plus primer sur la décision d'équipe  ; RENDU Plansperre client 2 @b7cd07dc23 (remplace @52fd805ddb) : drapeau local (interrupteur AUS) + KV ; supabase.js:1061 (nicht_planbar) VALIDÉ sur m2/fix-plansperre-client-2 @b7cd07dc23 ; supabase.js:1061 : teilRueckfall laisse passer nicht_planbar
- **m1/ba-06-buero-1111** (4) : CORRECTIF WAGON m1/ba-06-buero-1111 → @8f10f63a1e (fusionnée sur 32q) ; WAGON m1/ba-06-buero-1111 @30acf0350d — BA06-B3 Papierkorb + recherche Hausbegriffe (datencenter), g ; WAGON m1/ba-06-buero-1111 @507bf01d02 — BA06-B3/B4 (mois exportable)/B5 ; WAGON m1/ba-06-buero-1111 @84668920e2 — + BA06-B4 Nachweis-Paket dit la période couverte
- **a/kontrollen-wer-purge-1111** (4) : Noms kontrollen : 1 vraie personne (98 occ.) purgée @15a7aab4b7 ; démo reste ; 1 reste dans gate-swe ; RECTIFICATIF kontrollen-purge : nouvelle tête @49e6753522, merge-tree propre sur candidat 8ccb1e3112 ; gate-sweep : prénom corrigé à la source @699c227900, refabriqué (ERZEUGEN=1 + kontrollen) ; kontrollen.mjs : 264 « wer » purgés par rôle @d24af7c216 ; ~2000 autres noms = décision A
- **m2/chef-profils-2-1111** (4) : ALERTE : 77 scripts navigateur sans aucun garde (css-mobil, maquette, r363, recette…) — liste docs/A ; ALERTE : MESURÉ — le proxy de l'env contourne MAP ~NOTFOUND ; lanceur-piège @ae25ab8cac capte tout ( ; RENDU garde websocket du banc M2 link-kopieren-recht-browser @7636e6a0a4 : 4/4, tentatives sortantes ; SYNCHRO M2
- **m2/zero-plan-woche-archiv-1112** (4) : 429970 SORT du 34 (doublon de 402100) ; extension proposée 431170 : refus d'écrire une semaine archi ; Collisions de fonctions en route pour le 34 : 431140 seule ; FAUTE plan_woche_archivieren (429970×40 ; Copie : archivage semaine — droit plan.archivieren demandé à A.chef-lib ; rouge rollen-inventar sur  ; RENDU WAGON 20261111429970 (provisoire) archivage de semaine @37dc2b14dc
- **a/u-app3-fzteam-1112** (4) : ORDRE fzteam : le Teamleiter voit les véhicules de son équipe (roles.js) ; fzteam : vue « Fahrzeuge meines Teams » (App.jsx:3470, roles.js, fuhrpark:team_sicht) ; migration 431250 : Numéro + relecture : migration fzteam 20261112431250 (catalogue ansicht.fzteam +  ; migration 431260 : 420700 Q6 : OUI ou numéro neuf (md5 4dc7b28a) ; 431250/431260 inchangées
- **m1/ba-02-avis-tag-1111** (3) : L'avis d'affectation pointe le premier JOUR de la semaine du MA (tri par jour) ; WAGON EXPRESS F-PLAN-11 avis d'affectation au bon jour — m1/ba-02-avis-tag-1111 @07776d297c ; WAGON EXPRESS m1/ba-02-avis-tag-1111 RETIRÉ (doublon de 047fe30ce)
- **m1/ba-18-t03-v2-1113** (3) : Sortie d'usine : state:unterkunft_probleme dans KOMPLETT_LEEREN (demo/global.js) et BACKUP_KEYS (bac ; migration 432590 : OUI chef-38 : 432210 → 432600, après t03 432590 ; vue uk (lnb dans unterkunft)
- **a/l-audit-lohn-3-1111** (3) : RENDU EXPRESS l-audit-lohn lot 3 relu : GF = paie ([montant] + VMA à part), a/l-audit-lohn-3-1111 @49da ; RENDU EXPRESS l-audit-lohn lot 3 relu : GF = paie (montant + VMA à part), a/l-audit-lohn-3-1111 @49d ; l-audit-lohn ⑩ tête finale a/l-audit-lohn-3-1111 @1128782475 (+ CSV davon VMA)
- **a/kennzahlen-vorlauf-1112** (3) : a/kennzahlen-vorlauf-1112 @76bc1ee8f3 pour le train ; kennzahlen vorlauf.schlechtester corrigé : a/kennzahlen-vorlauf-1112 @76bc1ee8f3 (s5 l.170 déclarée) ; kennzahlen.js : vorlauf.schlechtester rend le MEILLEUR cas (19 au lieu de -3)
- **a/l-refus-10-1111** (3) : G13 : la Globale Demo écrit encore dans les vraies tables du plan ; H3 @54fd6106fd vérifié vert, remplace 792f33edc6 ; RENDU EXPRESS l-refus-10 H3 : chefin dans fuehrerschein_pflegen (ajout), @792f33edc6 ; question migr
- **m2/audit-plan-1111** (3) : F-PLAN-04 : année de l'annexe Personal lue sur von seulement ; FAUTE VT15 App.jsx:10169 : passer fahrerKandidaten à schichtBereitschaft (patch prêt, banc rouge par ; FAUTE audit-plan : ancien RETEST l.216 Bereitschaft sans fahrerKandidaten (App.jsx:10169)
- **m2/audit-transverse-1111** (3) : FAUTE MAJEURE T-02 : src/legacy/App.jsx:3602 — plancher mot de passe 10 seulement dans AuthGate.jsx: ; FAUTE MAJEURE T-08 : src/legacy/App.jsx:1073,1075,1240,1246,1263,1288 — session MA = nom seul ; la v ; T-01 : kwSegment lit l'année en heure locale
- **m2/fix-nach-versand-client-1111** (3) : planSenden nach Versand : m2/fix-nach-versand-client-1111 @6578e2aa0a (AUS = prod), bancs 14 rouges→ ; planSenden.js:230 : sous schicht:nach_versand_streng, une case ajoutée après l'envoi n'est plus conf ; pris par M2.reste-partiel : section B RESTE-NON-FAIT (8 doutes) — bancs de preuve, branche m2/reste-
- **m3/css-balayage-1111** (3) : Noms poussés : commentaire dans noms.mjs @2bdbb4f645 (corrigé @b6f8eb18bd) + fond ancien dans docs/  ; constat CSS sur périmètres exclus (hotfix Fuhrpark KW .kf-lt-*, material, kraftstoff) — mesure seule ; jeton styles.js pris (m3/css-styles-1111) ; balayage-matrice = audit complet en 5 fenêtres, couvertu
- **m3/perf-double-1111** (3) : FAUTE perf lecture double (ligne puis part en série) — supabase.js + kvEigen + eigenVorab, patch col ; RENDU FAUTE lecture double : banc joint, à poser avec le patch ; perf-double au 35 : porteur A.chef-lib (src/lib + supabase.js) ou JETON à M3 ; banc et patch prêts
- **m2/b1-eigen-viele-1112** (3) : RENDU WAGON b1 ⑥ (maj) @2286952074 : 429990 provisoire, AUS, écritures du plan OK, EIN vs AUS sous c ; RENDU WAGON b1 ⑥ final @5ea97ed221 (431160, AUS, union T14+T21 deux ordres verte) ; RENDU WAGON b1 ⑥ m2/b1-eigen-viele-1112 @9eddacbbb9 (migration 429980 provisoire)
- **m2/schalter-fiches-1112** (3) : RENDU fiches d'interrupteurs M2 : 52/56 OK, 51 prêtes à allumer, tableau @409b624819 ; Tableau des fiches : smart-f3 3/3 OK, 58/59 OK, 54 prêtes (@4731af432d) ; Tableau des fiches mis à jour : +4 contrôlées, 55/59 OK, 53 prêtes (@ea6fee190c)
- **m1/ba-05-a7w03r01-abandon-1111** (3) : migration 418400 : 39 ba-05-material : trois numéros neufs (ex-418400/418410/418420) ; migration 418410 : 37 : 5 migrations M1 sous 432110 (418410, 418460, 418640, 418470, 418630) — numér ; migration 418420 : OUI demandé : bloc ausstehend 20261112418420 (T03) au manifeste — m1/ba-01-manife
- **m1/ba-01-manifest-418420-1112** (3) : migration 418420 : OUI demandé : bloc ausstehend 20261112418420 (T03) au manifeste — m1/ba-01-manife ; migration 420600 : 420600/420800 jamais posées ? (train 37, smart-ki) ; migration 420800 : 420600/420800 jamais posées ? (train 37, smart-ki)
- **m1/rendu-38-austritt-1113** (3) : migration 432360 : 20261113432360 prête : m2/a2-droits-verlauf-1113 @a6d57c459e, md5 a239b9dc ; migration 432780 : copie répartition complément (…m94z) : notiz 432910 porté par ba-24, austritt 432 ; stundenlohn de mitarbeiter_entfernt masqué côté serveur
- **m2/a2-droits-verlauf-1113** (3) : migration 432360 : 20261113432360 prête : m2/a2-droits-verlauf-1113 @a6d57c459e, md5 a239b9dc ; migration 432780 : copie répartition complément (…m94z) : notiz 432910 porté par ba-24, austritt 432 ; stundenlohn de mitarbeiter_entfernt masqué côté serveur
- **m3/r2-purge-38-1113** (3) : ORDRE fzteam : le Teamleiter voit les véhicules de son équipe (roles.js) ; migration 432790 : 432790 (R2 purge) avant 432800…432960 du 39 : renuméroter > 432960 ? ; migration 433130 : 433130 posé (git mv, md5 inchangé), manifeste renommé, vergleich 0, ⑤ + purge_kop
- **m3/vitesse-w1-1112** (3) : RENDU W1-VITESSE @369125c248 : verlauf_seite 2 → 1 au Wochenplan, bancs verts, masque 431350 inchang ; W1-VITESSE : nouvelle tête @68cb6ea2c9 (35 @a5949920d9), bancs verts ; copie RENDU W1-VITESSE @6340651d29 à M2.chef-36
- **m2/josan-g3-1112** (2) : Josan G3 : types d'Antrag par Josan, sous josan.antrag_arten ; RENDU 35 : lib G3 a/g3-lib-1112 @02c25e87c1 (avec le PATCH App de A.chef-uniques, josan.antrag_arten
- **a/g3-lib-1112** (2) : Josan G3 : types d'Antrag par Josan, sous josan.antrag_arten ; RENDU 35 : lib G3 a/g3-lib-1112 @02c25e87c1 (avec le PATCH App de A.chef-uniques, josan.antrag_arten
- **m2/fix-plansperre-client-1111** (2) : RENDU Plansperre client 2 @b7cd07dc23 (remplace @52fd805ddb) : drapeau local (interrupteur AUS) + KV ; planung.js : PLAN_TABELLEN_REFUS connaît nicht_planbar, pas de rejeu ; livré avant l'EIN de plan.spe
- **m1/ba-15-g20-1112** (2) : G20 : seconde Meldung NK, migration 432270 (nk_zweite_meldung) ; G20 trg_14_nk_zweite_meldung (418630) et acte de registre c-eventlog
- **a/u-app3-t51w1-1112** (2) : RENDU : RENDU T51 W1 : FAUTE F1-F6 posée, a/u-app3-t51w1-1112 @1f3e342e65 ; T51 : pastille Projekt/Los, calcul tracker, statut, Alarm-Zentrale
- **a/w1-verlauf-lib-1112** (2) : PATCH verlaufTabelle.js, interrupteur verlauf.ein_lesen (W1) ; W1 : une seule verlauf_seite au Wochenplan, porte verlauf_seite_brut (431200), AUS
- **a/l-f47-f94-1111** (2) : F94 : migration 20261111404700 GF Führerschein standard + rechteKatalog ; H3 : sonder.fuehrerschein_pflegen sans chefin dans rechteKatalog (après 20261111308000)
- **a/zero-rouge-1112** (2) : ZÉRO ROUGE : inventaire de tous les rouges dans docs/ZERO-ROUGE-1112.md (branche a/zero-rouge-1112), ; ZÉRO ROUGE : inventaire docs/ZERO-ROUGE-1112.md puis correction, train 34 à 0
- **m2/audit-flotte-1111** (2) : F-01 : calcFuelWeek sans Treffpunkt (passer par baustellenOrt) ; FAUTE App.jsx (audit Flotte) : A#41-bis Verbrauch Bus ne se vide pas ; AB-11 FG et AB2-0 retour MA a
- **m2/audit-lohn-1111** (2) : FAUTE audit-lohn L26 L27 : App.jsx (abgerechnet mois clos S018-7, ROLE_TOPICS repli) ; L01 : lnwStunden sans les Stichtage (passer le sd entier)
- **a/u-app3-d-1111** (2) : RENDU : RENDU wagon d (a/u-app3-d-1111) ; VT15 App.jsx:10169 : fahrerKandidaten = les gens de la Schicht (wagon d de A.u-app3)
- **a/u-app3-h-1111** (2) : RENDU : RENDU wagon h ; Wagon h : AB2-0 MEIN FAHRZEUG + AB-11 MEINE FAHRGEMEINSCHAFT, « Meine Meldungen » en lecture seule
- **m1/ba-05-material-1111** (2) : ANNULATION wagon express R-01 (…td3w) : double prise, M2.chef-serveur-2 le porte — branche @024761c7 ; WAGON ba-05 @981dbd2433 : E2E Tank (3 fautes), AB-60, AB-98, bancs minuit fuhrpark
- **a/l-audit-lohn-1111** (2) : FAUTE L25 zeitbefund (paie) : patch prêt (a/l-audit-lohn-1111 docs/AUDIT-1111/…L25…patch), derrière  ; RENDU EXPRESS l-audit-lohn lot 1 relu : a/l-audit-lohn-1111 @e902337549 ; L01, L03, L02 (AUS lohn:ne
- **a/l-audit-lohn-2-1111** (2) : RENDU EXPRESS l-audit-lohn : L20 (AUS) + lot 2 (Berlin AUS, 31 bancs) ; 3 AUS à allumer ; conflit av ; l-audit-lohn : fondre a/l-audit-lohn-2-1111 @22c04da55e seule (contient lot 1 + L20)
- **m1/ba-09-komm-1111** (2) : M1.ba-09 fini @0790a53245 ; interrupteurs AUS à basculer : e19, e23, komm:tl_ohne_dispo_faden, antra ; copie : TERRAIN liste M1 00:13Z, aucun bloquant (@18ec12258e)
- **m2/chef-preuves-1111** (2) : SYNCHRO M2 07:00Z : 3 fenêtres à jour, dist supprimé partout, 10 RENDUS WAGON faits, union 429100/42 ; ZÉRO ROUGE : les 47 rouges du rejeu DELTA-33 (4 dans la prod, 43 bancs hors prod dont 38 [M2])
- **m1/ba-11-fz-1112** (2) : FZ Q1-Q3 : liste de l'app = seule source ; aucune date en dur ; MAIS minuit = règle ⑤ (jour de début ; INFRACTION navigateur déclarée : ba-11 vitest statistik sans garde (Chromium local, 0 URL distante) 
- **m1/t03-1112** (2) : T03 PARTIEL @b38ad03b14 m1/t03-1112 — bloqué rouge sur backup.js (porteur ?) + numéro de migration ; cc : FAUTE backup.js:279 envoyée à A.chef-lib (T03)
- **m1/t10-1112** (2) : T10 Kaution/Schlüssel/Protokoll — m1/t10-1112 @9f2c7fae89 (33b, 0/7, mt propre, 0 signature) ; pris par M1.ba-01 : T42
- **m3/css-navfaden-1112** (2) : INFRACTION navigateur déclarée par M3.audit-gf (08:21–08:31Z, sans env -u ni piège, N non imprimé) — ; RENDU WAGON W8-navfaden @f14222bbc0 : fil d'Ariane 17,8 → 24 px souris, doigt inchangé, assets 135, 
- **a/chef-uniques-t38-klassen-1112** (2) : migration 418410 : 37 : 5 migrations M1 sous 432110 (418410, 418460, 418640, 418470, 418630) — numér ; migration 418470 : 37 : 5 migrations M1 sous 432110 (418410, 418460, 418640, 418470, 418630) — numér
- **a/chef-uniques-t35-verbunden-1112** (2) : migration 418410 : 37 : 5 migrations M1 sous 432110 (418410, 418460, 418640, 418470, 418630) — numér ; migration 418470 : 37 : 5 migrations M1 sous 432110 (418410, 418460, 418640, 418470, 418630) — numér
- **a/chef-uniques-q6-app-1112** (2) : Q6 PATCH App.jsx posé : a/chef-uniques-q6-app-1112 @b75dc72b6c (remplace @6bc2c0a588) ; l.289 partag ; migration 420700 : 420700 Q6 : OUI ou numéro neuf (md5 4dc7b28a) ; 431250/431260 inchangées
- **m2/a2-partiels-fix-1113** (2) : migration 432300 : 432300 : md5, empreinte, AUS identique 16 profils, anon — pour OUI final ; part state:dokumente kontrolle_vorbereiten (FAUTE-A2-partiels-06)
- **a/u-app1-lotc-fusion-1111** (2) : lotc (123 signatures) : nouvelle branche propre, sans force-push ; lotc-fusion : trancher backendFlag.js et files.js
- **a/u-app3-c-1111** (2) : RENDU : RENDU wagon c sur la 33b ; Wagon c : a/u-app3-c-1111 @838c19044a (avec/après m1/ba-05-suite), 20 rouges triés, 0 à c
- **m2/audit-verwaltung-1111** (2) : FAUTE AV-06 (roles.js urlaubkonto) + AV-16 (App.jsx bouton entfernen) ; FAUTE AV-18 : journal Verwaltung sans domaine stammdaten (App.jsx:3825)
- **m2/audit-material-1111** (2) : FAUTE App.jsx Material (anciens audits) : bandeau Storno toutes semaines (15508), verbrauch30 jamais ; FAUTE App.jsx Material : E1 onPlanMengeAendern écrase le total du plan ; D7 MaterialLage multiplié p
- **a/u-app1-f-1111** (2) : INFO : L-PERF-C2 poussé : a/u-app1-f-1111 @1aa186de10 — rejoue ta mesure ; L-PERF-C2 f @806a725da7 (32q fusionnée) : lecteurs 12920 verts ; 6 rouges, tous rouges aussi sur la 
- **m3/t36-w1-37-1113** (1) : T36 W1 : SpeicherView sort d'App.jsx dans src/modules/dateien/SpeicherView.jsx
- **m2/fix-lohnexport-typ-1111** (1) : Le fichier Gesamt se range en CSV ; un type hors liste ne tombe plus sans message
- **m2/verw-c-38-1113** (1) : verw-c 01/02/08 : constats renommés hors collecte (.rouge.constat.js), interrupteurs AUS
- **m2/a2-partiels-mineures-1113** (1) : mineures A2-partiels classes A et B : corrections sur m2/a2-partiels-mineures-1113
- **m2/a2-plan-09-nacht-1113** (1) : a2-plan-09-nacht : OUI src/lib (jeton n°9)
- **m1/a2-gestes-drehbuch-38-1113** (1) : 2 gestes du 03.12 « monat-zu » avec des id RÉELS du monde de banc (proposition, posée au gel)
- **m1/a3-lib-38-1113** (1) : a3-lib : App.jsx l.362, 4392-4394, 6039/6043/6064 (kundeEntscheidung, weeks) ; épingle audit1011 l.3
- **m1/ba-13-t06-37-1113** (1) : absents du 38 → 39 : ba-13-t06-37 (MaUrlaubAenderung.jsx)
- **m1/ba-20-t48-v2-1113** (1) : T48 Bautagebuch : bouton BautagebuchKnopf dans HeuteHeld.jsx sous doku:bautagebuch AUS (T48 v2)
- **m1/a2-ma-fix-1113** (1) : wagon a2-ma : 22 fautes AUDIT2 dont A2-ma-03 (2e Vorschuss du jour refusé, App.jsx l.19726)
- **m2/s-wagons37b-1113** (1) : T18 retiré du 37 par revert (401800/401810/401820 jamais posées), wagon au 38
- **m2/s-lohn04-paie-1113** (1) : wagon paie s-lohn04 : rouge neuf lauf4/liens ④⑦⑧⑩ (589 portes au lieu de 587), registre à relancer
- **m3/t50-38-1113** (1) : RENDU T50 au 38 : m3/t50-38-1113 @24e8426128 (1317/1319, 0 sortie) + voie (i) @6e517939a5 à trancher
- **a/rev-rechte-1111** (1) : rev-rechte sort du 31, remonte au 32 sans rôles nommés en dur dans 303000
- **m2/verw-c-konflikt-1112** (1) : verw-c-08 : verrou optimiste Fahrzeug (fuhrpark)
- **m1/ba-01-ma-propre-1112** (1) : MARCHE : m1/ba-01-ma-propre-1112 @d6037fbe43 (MaHeute, MaHeuteTor, heuteBasis… 14 fichiers)
- **m1/ba-01-eslint-profil-1112** (1) : eslint ProfilMaquette.jsx : nwSendetRef retiré
- **m2/zero-lohn-l-01-1112** (1) : lohn-l-01 : cache par data sur le chemin Lohn
- **a/l-revue-a-1111** (1) : R24-01 baustelleCascade : patch prêt, « attend a/l-f12 »
- **a/R24-01-baustelleCascade-attend-a-l-f12.patch** (1) : R24-01 baustelleCascade : patch prêt, « attend a/l-f12 »
- **m2/audit-unterkunft-projekte-1111** (1) : aup-pj-01 : au renommage, baustellenAdrFelder (lat/lon/geprueft) reste sous l'ancien nom
- **m1/ba-08-admin-1111** (1) : WAGON EXPRESS ba-08 : Passwort vergessen? @6b6097f911 (+ WAGON 1 @38733cc9fc)
- **m1/ba-10-transversal-1111** (1) : WAGON ba-10 n°2 : T-09 SitzungsWache, T-10 OfflineLeiste, T-11 Grenze, E4 ZahlFeld, P089 renommé — m
- **m1/ba-04-chantier-1111** (1) : WAGON 3 RENDU m1/ba-04-chantier-1111 @0e9e7fe4dd (Lohnbuch homonyme, H3 krank, A1 Lohn-Monat)
- **m3/css-cibles-1111** (1) : WAGON W5-cibles CSS (zones tactiles de la coquille) m3/css-cibles-1111 @b26f00f934 — modules seuls, 
- **a/l-refus-9-1111** (1) : Train 34 : ba04-7 derrière AUS ecrire:direkt_part, a/l-refus-9-1111 @4ed5efa71b (remplace 2232965db2
- **m3/css-cibles-modules-1111** (1) : WAGON W5b-cibles-modules CSS m3/css-cibles-modules-1111 @9cf262fa10 — modules seuls, derrière 0, mer
- **m1/ba-02-f6-quelle-1111** (1) : WAGON EXPRESS BA07-F6 la source muette des Entscheidungen par son libellé — m1/ba-02-f6-quelle-1111 
- **a/perf-plan-2-verlauf-1111** (1) : perf-plan-2 verlaufTabelle @78bc3693bc : banc rouge→vert, + repli de borne ; propre sur prod 33
- **a/u-app1-adrfelder-1111** (1) : SYNCHRO A.chef-uniques
- **m2/zero-g10-verlauf-maske-1111** (1) : RENDU WAGON 429910
- **m2/zero-g42-spiegel-alarm-1111** (1) : RENDU WAGON 429920
- **m2/zero-abschluss-journal-1111** (1) : RENDU WAGON 429943
- **m2/p-dispo-f-1111** (1) : Navigateur M2 : source des 39 trouvée (2 bancs dispo-f executablePath) ; 1 sonde node lancée 06:50Z 
- **m1/ba-01-edge-version-1112** (1) : WAGON 34 : edge-version @cb8c4f9dbd (FUNKTION_VERSION + registre, fiche uri_allow_list) — dépend d'A
- **m3/audit-buero-1111** (1) : complément noms : m3/audit-buero-1111 @d06a20d60b (buero.json refusé par la porte)
- **m2/reste-partiel-1112** (1) : RENDU WAGON preuve m2/reste-partiel-1112 @489c58e7e3 : 8 doutes de la section B = FAITS (8 bancs, 67
- **m2/fix-p085-push-premisse-1111** (1) : Déclarations : réécritures p085 (prémisse), p011/p081 (lancement) ; rouge caché par skip ; 3 bascule
- **a/ba11-e1-1111** (1) : ba-11 É1 : a/ba11-e1-1111 @f64f2b9738, propre, AUS lohn:bestaetigt_ein_richter (source injectée), 6/
- **m2/fix-harnais-p011-p081-1111** (1) : p011/p081 joués verts N=0 ; r35 rouge de charge à router ; union T14×2056 prouvée ; question QM/leço
- **m1/ba-13-t05-1112** (1) : RENDU WAGON T05 (2) m1/ba-13-t05-1112 @edf999fc08 — + contestation d'une Ist saisie par un autre
- **m2/t14-union-archiv-1112** (1) : FAUTE auteur de commit sur 2 merges (t15, preuve union)
- **m2/t38-1112** (1) : T38 : pas à moi (M2.fautes-serveur) — R9 déjà fait @72a637c9c7
- **m1/ba-01-ma-browser-1112** (1) : MARCHE — banc navigateur MA hors ligne → en ligne → Ganze Woche bestätigen @49a7860988 (3/3, N=0, he
- **m1/ba-14-p099-garde-1112** (1) : RENDU WAGON p099 garde @1fcd8a1663 — headless-shell, WS coupés, N=0
- **a/rev-koordination-1111** (1) : RENDU 4/4 stammdaten.loehne_entfernen_lohn=ein : 21 profils sur 33b, N=0 partout, 0 régression, requ
- **a/rev-koordination** (1) : 4 rouges de profils déjà corrigés hors 33b (têtes à prendre au 34) ; P064-01 PRÊT-AUS (N=0)
- **m1/ba-14-p099b-garde-1112** (1) : RENDU WAGON p099b garde @ccb337ef04 — 3 bancs Unterkunft/FG, N=0
- **m1/ba-15-t48-1112** (1) : RENDU T48 nouvelle tête @e6a6d68f52 — migration 20261112418470 (renommée, commit neuf)
- **m2/p-off-l-1112** (1) : Branches propres : m2/p-off-l-1112 @135cc50cde, m2/p-tl-l-1112 @89d09be835 — anciennes -1111 à ne pl
- **m2/p-off-l-1111** (1) : 21 branches de profils refaites propres : liste ancien -1111 → neuf -1112 (0 signature, auteur M2, c
- **m1/ba-01-36-1112** (1) : migration 418420 : OUI demandé : bloc ausstehend 20261112418420 (T03) au manifeste — m1/ba-01-manife
- **m1/a3-lib-ki-1113** (1) : migration 420600 : 420600/420800 jamais posées ? (train 37, smart-ki)
- **m2/q6-je-konto-1112** (1) : migration 420700 : 420700 Q6 : OUI ou numéro neuf (md5 4dc7b28a) ; 431250/431260 inchangées
- **m1/ba-04-arbeitsunfall-36-1112** (1) : migration 420800 : 420600/420800 jamais posées ? (train 37, smart-ki)
- **a/chef-uniques-t38r16-36-1112** (1) : migration 431360 : T38+R16+431360 pour le 36 : @1f509ab365, feld-merge-klassen 4/4, m02 vert, 50 ver
- **a/chef-uniques-t38-klassen36-1112** (1) : migration 431360 : T38+R16+431360 pour le 36 : @1f509ab365, feld-merge-klassen 4/4, m02 vert, 50 ver
- **m2/koepfe-direkt-1112** (1) : migration 431370 : wocheArchivieren IDEMPOTENCE → vert @e5ce9728b7 (garde schon client ; serveur 431
- **m2/koepfe-schluessel-1112** (1) : migration 431390 : P1 koepfe : 2 numéros pour 431380 (af6f5f93) puis 431390 (d1e30d60), pose conditi
- **m2/fuehrerschein-maske-1112** (1) : migration 431500 : Numéro pour une migration NEUVE fuehrerscheine (vue réduite TL/EL sous AUS), prop
- **m2/fuehrerschein-tl-el-1112** (1) : migration 431500 : Numéro pour une migration NEUVE fuehrerscheine (vue réduite TL/EL sous AUS), prop
- **m1/t04-fix-37-1113** (1) : migration 432200 : FILE-37 v10 : 432200 sort (T03 v2 au 38)
- **m1/pt409-37-1113** (1) : migration 432200 : FILE-37 v10 : 432200 sort (T03 v2 au 38)
- **m1/ba-19-t38r16-1113** (1) : migration 432380 : copie — T38/R16 R2 432380 @b909d071fb : OUI
- **coord/lohn-mineurs** (1) : numéro neuf pour 20261107155100 (D1 L-D7)
- **m2/a2-droits-d6app-1114** (1) : D6 : RPC ist_person_zuordnen + droit sonder.ist_person_zuordnen
- **m1/ba-02-plan-gesendet-1111** (1) : F-BA02-03 : monter PlanNichtGesendetHinweis dans App.jsx (« Plan noch nicht gesendet » au téléphone)
- **a/u-app1-material46-1111** (1) : train 34 : FAUTES App.jsx material-4 (bandeau MATERIAL-AUSGANG ANNULLIERT filtré sur la semaine) et 
- **a/rev-durchfuehrung-1111** (1) : FAUTE P055-F3 : passer objekt:"Antrag" dans App.jsx
- **m1/ba-15-t48-train35-1112** (1) : T48 Bautagebuch (418470) : préfixe bautagebuch: au relevé, trois écrans VIDE_PAR_DESSEIN
- **m1/ba-15-t48-c502-1112** (1) : T48 Bautagebuch (418470) : préfixe bautagebuch: au relevé, trois écrans VIDE_PAR_DESSEIN
- **m1/t02-1112** (1) : T02 : lever liens ⑧ ; lancer ba-18/19/20 pour le 37
- **m2/fix-ein-tage-date-1111** (1) : RENDU p025/f4 ein-tage date fixe : m2/fix-ein-tage-date-1111 @44d6c23ebc, 2 bancs seulement, verts à
- **m2/fix-plansperre-client-2** (1) : supabase.js:1061 (nicht_planbar) VALIDÉ sur m2/fix-plansperre-client-2 @b7cd07dc23
- **m2/fix-link-kopieren-garde-1111** (1) : RENDU garde websocket du banc M2 link-kopieren-recht-browser @7636e6a0a4 : 4/4, tentatives sortantes
- **m2/fix-p021-build-env-1111** (1) : ZÉRO ROUGE : p021 banc réparé @2b2922e919 (279→134 assets, N=0) ; reste la faute de l'app P021 Cockp
- **m2/wagon-p050-konto-1111** (1) : WAGON preuve p050-konto (m2/wagon-p050-konto-1111 @c793b72154)
- **m1/ba-04-t01-ohne-netz-1112** (1) : T01 file hors ligne : WAGON séparé m1/ba-04-t01-ohne-netz-1112 @9764b937e2, terrain MARCHE N=0
- **m1/ba-05-suite** (1) : Wagon c : a/u-app3-c-1111 @838c19044a (avec/après m1/ba-05-suite), 20 rouges triés, 0 à c
- **m3/perf-mesure-1111** (1) : ligne de base vitesse RELATIVE du 34 (avant = @ed6b4c7ad0), pour mesurer les wagons de la même façon
- **a/off-l-03-lib-1112** (1) : off-l-03 part 3 posée : a/off-l-03-lib-1112 @1bf1659c11 (35)
- **m2/css-wm-tage-leiste-1112** (1) : RENDU WAGON 35 · css-wm-tage-leiste @1b823c8592 (PATCH styles.js chez A.chef-uniques)
- **m3/css-glocke-1112** (1) : WAGON 35 W10-glocke — m3/css-glocke-1112 @0510cea356, 8/8 sous piège N=0
- **m2/outil-nz0r-1112** (1) : WAGON 35 nz0r — m2/outil-nz0r-1112 @acfb64d932, v10.oeil 0/3 → 3/3 sous piège N=0
- **m2/fautes-app-nw-1112** (1) : P052-4 : nachweis.js 1374 lignes — m2/fautes-app-nw-1112 @f8b8e63c4b
- **m2/smart-union-c502-1112** (1) : RENDU WAGON 35 : union SMART m2/smart-union-c502-1112 @9c03195c94 (c502, 98/0, 170/170 verts, 6 migr
- **m1/ba-02-t06-train35-1112** (1) : t06 train35 correctif @97525b8d2e
- **m1/ba-12-nach32-train35-1112** (1) : 35 komm : NACH_32.push 418520 @f5fe6a1d01 — mitarbeiter_umbenennen réglé ; w4 reste rouge sur edge_d
- **m1/audit-ba14-1112** (1) : FAUTE-SICHT-03 (mineure) : homonymes rangés sous Mes Anträge ; correctif hors src/modules (App.jsx +
- **m2/zero-p081-1-banc-1111** (1) : FAUTE App.jsx : 14 fautes des parcours 076–100 encore en prod 59df7dbdb8 (P076-F1/F3, 086-1, P077-1,
- **m2/audit-komm-1111** (1) : FAUTE MINEURE MT-c4 : App.jsx:21419 ancien MaChat hors ligne « sieht es sofort » — banc rouge
- **m2/zero-preuve-gf-c-12-profils-1111** (1) : FAUTE W3 App.jsx:8771 renommer Kasten → adresse, verrou droit avant EIN 428800
- **m1/t51-w1-1112** (1) : T51 W1 : App.jsx F1–F6, pastille projet/Los et facette, AUS projekte:nachtrag_tracker
- **a/chef-uniques-ba07-c502-1112** (1) : ba07-07 : même commit sur une branche tirée de l'union c502
- **m1/ba-15-t48-36-1112** (1) : T48 Bautagebuch : sort deux fois par revert déclaré
- **a/u-app3-f-1111** (1) : RENDU : RENDU wagon f
- **a/rev-lib-1111** (1) : INFO : SANS WAGON : 050-F5 (format.js:243) verte sur a/rev-lib-1111 ade6744356, hors du train 30
- **a/l-perf-1111** (1) : RENDU : FAUTE PR-ma-l-01 MA : 2 228 Ko gzip de code avant le Plan (budget 600) — chunk-plan / MaSchl
- **m4/hotfix-zentrale-390-1114** (1) : bande Zentrale à 390
- **m2/a2-droits-a8-1114** (1) : notiz_eng : 403 en console sous EIN
- **m2/a2-plan-14-1113** (1) : a2-plan-14
- **coord/bus-1111** (1) : suite D14 sous piège : un Chromium sortait par un intermédiaire (93 tentatives refusées) ; exclure l

## 5. Branches citées seulement par les ordres (absentes de la découpe de M5)
- a/R24-01-baustelleCascade-attend-a-l-f12.patch
- a/chef-uniques-ba07-c502-1112
- a/chef-uniques-fzteam35-1112
- a/chef-uniques-q6-app-1112
- a/chef-uniques-t35-verbunden-1112
- a/chef-uniques-t38-klassen-1112
- a/chef-uniques-t38-klassen36-1112
- a/chef-uniques-t38r16-36-1112
- a/g3-lib-1112
- a/l-revue-a-1111
- a/mig-1111
- a/rev-durchfuehrung-1111
- a/rev-koordination
- a/rev-rechte-1111
- a/train39b-1113
- a/u-app1-material46-1111
- a/zero-rouge-1112
- coord/bus-1111
- coord/lohn-mineurs
- m1/a2-gestes-drehbuch-38-1113
- m1/a2-ma-fix-1113
- m1/a3-lib-38-1113
- m1/a3-lib-ki-1113
- m1/audit-ba14-1112
- m1/ba-01-36-1112
- m1/ba-01-edge-version-1112
- m1/ba-01-ma-1111
- m1/ba-01-ma-browser-1112
- m1/ba-01-ma-propre-1112
- m1/ba-01-manifest-418420-1112
- m1/ba-02-t06-train35-1112
- m1/ba-04-arbeitsunfall-36-1112
- m1/ba-05-suite
- m1/ba-08-admin-1111
- m1/ba-09-komm-1111
- m1/ba-11-fz-1112
- m1/ba-12-nach32-train35-1112
- m1/ba-13-t06-37-1113
- m1/ba-14-p099-garde-1112
- m1/ba-14-p099b-garde-1112
- m1/ba-15-g20-1112
- m1/ba-15-t48-1112
- m1/ba-15-t48-36-1112
- m1/ba-15-t48-c502-1112
- m1/ba-15-t48-train35-1112
- m1/ba-20-t48-v2-1113
- m1/pt409-37-1113
- m1/t02-1112
- m1/t03-1112
- m1/t04-fix-37-1113
- m1/t10-1112
- m1/t51-w1-1112
- m2/a2-droits-a8-1114
- m2/a2-droits-d6app-1114
- m2/a2-partiels-fix-1113
- m2/audit-flotte-1111
- m2/audit-komm-1111
- m2/audit-lohn-1111
- m2/audit-material-1111
- m2/audit-plan-1111
- m2/audit-transverse-1111
- m2/audit-unterkunft-projekte-1111
- m2/audit-verwaltung-1111
- m2/b1-eigen-viele-1112
- m2/chef-preuves-1111
- m2/chef-profils-2-1111
- m2/css-wm-tage-leiste-1112
- m2/fix-ein-tage-date-1111
- m2/fix-harnais-p011-p081-1111
- m2/fix-link-kopieren-garde-1111
- m2/fix-p021-build-env-1111
- m2/fix-p085-push-premisse-1111
- m2/fix-plansperre-client-2
- m2/fuehrerschein-maske-1112
- m2/fuehrerschein-tl-el-1112
- m2/josan-g3-1112
- m2/koepfe-direkt-1112
- m2/outil-nz0r-1112
- m2/p-dispo-f-1111
- m2/p-off-l-1111
- m2/p-off-l-1112
- m2/q6-je-konto-1112
- m2/reste-partiel-1112
- m2/s-wagons37b-1113
- m2/schalter-fiches-1112
- m2/smart-union-c502-1112
- m2/t38-1112
- m2/verw-c-konflikt-1112
- m2/wagon-p050-konto-1111
- m2/zero-g10-verlauf-maske-1111
- m2/zero-p081-1-banc-1111
- m2/zero-preuve-gf-c-12-profils-1111
- m3/audit-buero-1111
- m3/css-balayage-1111
- m3/css-cibles-1111
- m3/css-cibles-modules-1111
- m3/css-glocke-1112
- m3/css-navfaden-1112
- m3/perf-double-1111
- m3/perf-mesure-1111
- m3/r2-purge-38-1113
- m3/t36-w1-37-1113
- m3/t50-38-1113
- m3/vitesse-w1-1112

## 6. Ce qui n'est pas lu
- inbox/A (la boîte du coordinateur A, 1 356 messages) : retirée de chez M5, elle est lue par le compte M4 (…wyl8).
- passation/A : passée au compte M4. Les 131 lignes déjà écrites par M1.ba-18 sont comptées ici.
- Branches : les 183 sont toutes citées. Les fenêtres arrêtées à 06:00Z ont noté en tête de leur fichier ce qu'elles n'ont pas tranché.
- Les ordres « autre (conduite, sans verdict) » sont des RENDU ou des INFO sans ordre de code. Ils ne demandent rien à poser.
- Ces chiffres sont après dédoublonnage automatique. Un même travail peut encore figurer une fois dans l'axe 1 et une fois dans l'axe 2.
