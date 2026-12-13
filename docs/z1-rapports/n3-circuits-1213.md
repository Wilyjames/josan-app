# Lot N3 — circuits métier (Z1, 13.12.2026)

Branche `z1/n3-circuits-1213`, partie de `z1/zwilling-fusion-1213` (43fec33572).
Toutes les règles neuves sont sous une clé neuve, **éteinte par défaut**, avec sa fiche dans `docs/schalter/`.

- Aucun calcul de paie n'a été touché : rien sous `src/modules/lohn/**`, `src/lib/lohn*.js` ni `AbwesenheitenView.jsx`.
- Aucune clé interdite n'a été allumée ni utilisée. L'ArbZG n'a pas été traité (hors lot).
- Aucun fichier de `src/App.jsx` n'a été touché, aucun écran n'a été créé ni modifié.
- La cloche « LN akzeptiert » (`abrechenbarGlocke.js`) n'a pas été touchée.
- Migrations : quatre fichiers neufs et additifs, chacun avec son inverse qui n'efface rien. Aucune n'a été appliquée nulle part.

Commits : 42578e617b, 6f7b9a1ba9, a7bbbf67dc, 01230d76c6, 7b3072e348, a0dfe44281, plus le commit de ce rapport.

## Les clés du lot

| clé | constat corrigé | fiche |
|---|---|---|
| `business:lv_verbrauch_alarm_1213` | HAUT 2 : alarme LV sur la consommation | business-lv-verbrauch-alarm-1213.md |
| `business:lv_alarm_server_1213` | HAUT 3 : alarme LV au serveur, job quotidien | business-lv-alarm-server-1213.md |
| `fix:rechnung_bezahlt_eine_quelle_1213` | HAUT 4 : une seule source « payée » | fix-rechnung-bezahlt-eine-quelle-1213.md |
| `business:rechnung_ueberfaellig_1213` | HAUT 5 : relance tant que ni payée ni stornée, règle « Rechnung überfällig » | business-rechnung-ueberfaellig-1213.md |
| `business:rechnung_fehlt_alle_wochen_1213` (+ `business:rechnung_fehlt_fenster_tage`, 90 j par défaut) | HAUT 6 et MOYEN storno | business-rechnung-fehlt-alle-wochen-1213.md |
| `fix:abschluss_ln_dokumente_1213` | HAUT 8 : porte de clôture et LN-documents | fix-abschluss-ln-dokumente-1213.md |
| `business:bg_unfallanzeige_frist_1213` | HAUT 9 : BG-Unfallanzeige sous 3 jours | business-bg-unfallanzeige-frist-1213.md |
| `fix:glocke_prioritaet_zusage_au_1213` | MOYEN : « Zusage aufgehoben » et rappel AU J+3 | fix-glocke-prioritaet-zusage-au-1213.md |

HAUT 1 (ArbZG) : non traité, sur ordre. HAUT 7 (cloche « LN akzeptiert ») : confié à un autre agent.

## Circuit par circuit

### (a) Planung → Einsatz → Ist → LN → LN akzeptiert → Rechnung → Zahlung → enveloppe LV

**Ce qui cassait**
- LV : le reste d'une position ne baissait qu'au paiement. L'alarme venait des semaines trop tard, ou jamais.
- L'alarme ne tournait que dans un navigateur ouvert.
- « Rechnung fehlt » ne regardait que la semaine affichée et ne comptait pas au menu.
- Une facture stornée laissait le RE-Haken : plus aucun signal.
- Une facture échue sortait du signal après 60 jours.
- « Payée » avait deux vérités (Tracker contre Statistik et réseau).

**Corrections**
- `src/modules/projekte/lvVerbrauch1213.js` (neuf) : la consommation compte tous les LN saisis (sans facture, RE offen ou payé), plus le « geleistet » si l'appelant le passe. La famille `lv-verbrauch:` va à `dispo:projektmanager` et `dispo:chefin`, en `wichtig`, ou `kritisch` au-delà du LV.
  - Branchée dans `LvWaechter.jsx:45` et `lvVerbrauchLauf1213.js`.
  - Ajoutée à la file `lv_alarm` dans `useC2Quellen.js`.
- `supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql` : `n3_lv_verbrauch_ticken`, pg_cron quotidien.
  - Mêmes ids, textes et priorités que le navigateur.
  - Retrait sans DELETE, plafond de 500 cloches.
  - Sous la clé serveur, le navigateur se tait.
- `src/modules/ln/rechnungKreis1213.js` (neuf) :
  - `rechnungFehltAlleWochen` : tout Kasten à LN accepté sans RE, dans la fenêtre réglable. Un storno sans facture de remplacement le fait revenir.
  - `rechnungUeberfaelligListe` : compte en jours, sans limite de 60 jours.
  - `rechnregMitZahlung` / `bezahltVon` : la source unique « payée ».
- `src/lib/entscheidungen.js` :
  - `rechnung_fehlt` reçoit `auchSchalter` et `pastilleSchalter` : elle s'allume et compte au menu sous la clé N3.
  - Nouvelle règle `rechnung_ueberfaellig` (chefin, écran `finanzen`, comptée).
- `src/hooks/useC2Quellen.js` : les sources N3, montées seulement sous leur clé et pour un profil qui a l'écran.
- `src/modules/statistik/components/StatistikBereich.jsx:268` (une ligne) + `src/modules/ln/useRechnregEineQuelle1213.js` : la Statistik lit aussi le Zahlungseingang de la Zuordnung.
- `supabase/migrations/20261213200100_netz_n3_rechnung_eine_quelle.sql` : `tagesbericht_netz_ereignisse_rechnung` lit la Zuordnung payée (clé HAUT 4) et lève la borne de 60 jours (clé HAUT 5).

**Bancs**
- `n3-circuits-1213/a-geld-kreislauf.test.js` : 12 tests.
  - Plan, Zeitbefund, puis LN angefordert → eingereicht → akzeptiert.
  - Rechnung fehlt sur une semaine passée, puis fenêtre ; règle chez lnb, comptée au menu « plan ».
  - RE posée → plus rien ; storno → revient.
  - Überfällig à 195 jours, règle chez la chefin, comptée sous « finanzen ».
  - Zahlung : überfällig se tait, Statistik « bezahlt » avec l'encaissé, Tracker à la même date.
  - LV : alarme Verbrauch `wichtig` avant le paiement, `kritisch` au-delà, Nachtrag accordé → plus due. Destinataires = profils réels, badge vérifié par `istOffen`.
- `a-lv-verbrauch-server-pglite.test.js` : 7 tests. AUS, horloge, magasin vide, parité avec le navigateur, destinataires = `glocke_empfaenger`, un fait = une sonnerie, retrait sans DELETE, droits, inverse.
- `a-rechnung-netz-pglite.test.js` : 4 tests. AUS à l'identique, source unique, 100 jours, parité client, droits, inverse = corps de 20261129900900 à l'octet.

**Ce qui reste**
- Le Tracker ne lit pas le seul statut « bez. » du registre sans date (décision E2 : un LN compte au paiement daté).
- La consommation « geleistet sans LN » n'est comptée que si l'appelant la passe : LvWaechter ne la passe pas.
- L'alarme « payée » (`lv-alarm:`) reste au navigateur. Elle sonne toujours après celle de la consommation.
- Le propriétaire de « Rechnung überfällig » (chefin ou Statistiker) reste à trancher. Changer = une ligne.

### (b) Urlaub / Krank → Vertretung / Ersatz → cloches

**Ce qui cassait**
- « Deine Zusage ist aufgehoben » partait au MA en `normal`, rangé info, non compté.
- Le 1er rappel AU (J+3) partait en `normal`, au client comme au serveur.

**Corrections**
- `src/modules/bestaetigung/absenz.js:131` et `src/modules/abwesenheit/logic.js:413` : `wichtig` sous la clé. La table `AU_MAHN_STUFEN` n'est pas modifiée.
- `supabase/migrations/20261213200300_n3_au_prioritaet.sql` : `_au_fehlt_soll` dit la même chose au serveur. Seule la ligne de priorité change, sous la clé.

**Bancs**
- `b-abwesenheit-vertretung.test.js` : 6 tests.
  - Conflit Urlaub ↔ Schicht confirmée.
  - Cloche Einsatzleitung `wichtig`, comptée.
  - Cloche MA : AUS non comptée, AN comptée, se vide à la lecture.
  - Liste des Ersatzleute ; la confirmation de l'absent n'est pas reprise.
  - Rappels AU 3 / 7 / 14 jours, escalade Verwaltung + Lohn, plus rien quand l'AU arrive, aucun mot médical.
- `b-abwesenheit-vertretung-pglite.test.js` : 3 tests. Serveur info → wichtig, parité client, J+7 et J+14 inchangés, droits, inverse.

**Ce qui reste**
- Aucune proposition automatique de remplaçant n'est jouée ici : c'est le lot fix3 (B4).

### (c) Arbeitsunfall → Verbandbuch → déclaration BG

**Ce qui cassait** : aucune règle, aucune cloche, aucun cron pour la BG-Unfallanzeige sous 3 jours.

**Corrections**
- `src/modules/arbeitsunfall/bgFrist1213.js` (neuf).
- Règle `bg_anzeige_frist` dans `entscheidungen.js` : Verwaltung, écran `medizinisch`, comptée. Sa source est lue seulement avec `lesen.verbandbuch` ; un refus se tait.
- `supabase/migrations/20261213200200_n3_bg_frist.sql` : `n3_bg_frist_ticken`, pg_cron quotidien.
  - Verwaltung dès la déclaration (`wichtig`, puis `kritisch` après l'échéance), GF dès J+3 (`kritisch`).
  - Retrait dès que la décision BG est posée.
  - Aucun nom, aucun corps, aucun Hergang, aucun mot « arbeitsunfähig » dans les textes.

**Banc** : `c-arbeitsunfall-bg-pglite.test.js`, 8 tests.
- Cloches de la déclaration sans rien de médical.
- État du Verbandbuch, échéance J+3, routage de la règle et comptage.
- Tick serveur AUS, J+1, J+3, J+4.
- Décision posée par la porte du Verbandbuch → retrait sans DELETE.
- Droits et inverse.

**Ce qui reste**
- Le concept §11 dit que le Fuhrpark reçoit les accidents ; le code a raison de ne pas le faire. C'est le concept à corriger (BAS).

### (d) Material (Bestand, Mindestbestand, Ausgabe)

**Banc** : `d-material-kreislauf.test.js`, 13 tests.
- Bestand → Ausgabe → Rückgabe → defekt → réparé.
- Cloche Mindestbestand `dispo:material`, `wichtig` puis `kritisch` à zéro.
- Cloches des gestes ; file `bestand_niedrig`.
- Serveur `material_bestand_ticken` : parité, mise à jour en place, retrait.

**Ce qui cassait** : rien de cassé trouvé.

**Constat** : la règle de file `bestand_niedrig` ne compte pas au menu (`pastille: false`, voulu par la règle C2).

### (e) Kraftstoff (Anfrage, Auszahlung, Tankbeleg)

**Banc** : `e-kraftstoff-kreislauf.test.js`, 8 tests.
- Demande sans Schicht confirmée : refusée.
- Freigabe → transaction → Beleg « fehlt ».
- Relances 3 / 7 / 14 jours.
- Beleg déposé : la chasse s'arrête.
- Serveur `_ks_beleg_mahnungen_soll` identique au navigateur.

**Constat, non corrigé** : deux cloches qui appellent une action ne comptent jamais au badge.
- « Tankbeleg eingereicht — bitte prüfen » est en info (`kraftstoff/repository.js:816`).
- Le rappel J+3 est en `normal` (`kraftstoff/logic.js:830`).
- Même famille que le MOYEN AU ; à traiter sous une clé si la propriétaire le veut.

### (f) Fuhrpark (Fahrzeug, TÜV, Schaden)

**Banc** : `f-fuhrpark-kreislauf.test.js`, 12 tests.
- Écran TÜV, paliers 60 / 30 / 7 / 0 / abgelaufen, destinataires.
- File `fahrzeug_tuev_laeuft_ab`, comptée.
- Serveur `_fz_tuev_soll` / `fuhrpark_glocken_ticken`.
- Panne : cycle complet ; Unfall.

**Constats, non corrigés**
- `fuhrpark_glocken_ticken` ne retire jamais une cloche TÜV après renouvellement (migration 20261130020000, « aucun retrait »). Seul un navigateur Fuhrpark ouvert range.
- Une panne déclarée laisse le véhicule « verfuegbar » (`fuhrpark/repository.js:1512`) : il reste attribuable sans signal.

### (g) Unterkunft et Fahrgemeinschaft

**Banc** : `g-unterkunft-fahrgemeinschaft-kreislauf.test.js`, 13 tests.
- Einquartieren, lit doublé, capacité, 🏠 par Schicht.
- File `unterkunft_fehlt` (« — » jamais 0 quand une source est muette).
- Places libres ; Planänderung (conducteur ou passager retiré).
- `aktualitaetPruefen`, cloches.

**Ce qui cassait (constaté, non corrigé)**
- La cloche « Unterkunft-Bedarf offen » ne compte que les réservations (Zuordnungen), pas les lits attribués (`unterkunft/logic.js:1431-1434`, `glocken.js:88` ; le serveur aussi : 20261111305000 l.108).
- Scénario : deux personnes logées sans réservation. La cloche dit « 2 ohne Unterkunft », la file ne signale rien.
- La correction existe déjà côté navigateur sous la clé `unterkunft:plan_kreis_1208` (éteinte). Le serveur reste à aligner.
- La cloche est en priorité « warnung », traitée comme info : elle ne compte pas.

### (h) Monatsabschluss (porte de clôture seulement)

**Ce qui cassait** : la porte ne voyait pas les LN-documents. L'écran LN disait « LN liegt vor », la clôture « LN fehlt ».

**Corrections** dans `src/modules/abschluss/logic.js`.
- `lnVorhandenLautBox` reçoit `dokumente`, comme `ln/hooks.js:203`.
- `lnDokumentDeckt` : un LNW accepté au Postfach (règle R9), ou une pièce dérivée du plan rangée sous le Kasten (ou au sid dérivé), couvre la Schicht.
- `abschlussPruefung` reçoit le paramètre `dokumente`, ou lit le cache de la Dokumentenablage par `src/modules/abschluss/lnDokumente1213.js` (chargement paresseux, importé par `abschluss/repository.js:10`).
- Aucun chiffre de paie, aucun autre point de la clôture ne bouge (vérifié par le banc).

**Banc** : `h-monatsabschluss-tor.test.js`, 6 tests.

**Ce qui reste**
- Le Lohn-Monat (`lohn/**`, intouchable) ne passe pas les documents : la porte les lit dans le cache. Si le cache est vide, elle compte comme hier jusqu'au calcul suivant.
- Sans les semaines (clé `ln:vorbereitet_nur_auf_wunsch`), une pièce dérivée est jugée au niveau du Kasten.

## MOYEN de l'audit non traités (et pourquoi)

- **Base de calcul LV affichée sur chaque carte.** C'est un écran : non fait (exigence ultra premium, lot écrans).
- Les trois autres MOYEN laissés en phase 1 sont traités en phase 2 (ci-dessous).

## Phase 2 (demande du coordinateur, 13.12 09:15Z)

Partie de la fusion `z1/zwilling-fusion-1213` @2c2227b8ba (merge fe409d24a7), puis commit c67d96a251.
Toutes les nouvelles règles sont sous une nouvelle clé, **éteinte**, avec sa fiche.
Les migrations sont additives ; chaque inverse a une garde (refus 55000 tant que la clé est AN) et n'efface rien.
Rien sous lohn. App.jsx et AssistentFrage : aucune ligne. Aucun écran créé ni modifié.

| clé | ce qui change | migration | banc |
|---|---|---|---|
| `business:fz_tuev_sortie_1213` | le serveur retire la cloche TÜV d'une échéance réglée (TÜV renouvelé, véhicule retiré ou stillgelegt) ; jamais de DELETE | 20261213200400 | f-fuhrpark-n3-pglite |
| `business:fz_panne_werkstatt_1213` | une panne passe le véhicule `verfuegbar`/`unterwegs` en `werkstatt` ; « erledigt » le rend `verfuegbar`, seulement s'il est encore en werkstatt pour cette panne | — | f-fuhrpark-n3-pglite |
| `fix:ks_glocken_badge_1213` | le rappel Tankbeleg J+3 et « Tankbeleg eingereicht » passent en `wichtig` (comptés) : client, règle serveur, RPC du mode tables | 20261213200500 | e-kraftstoff-n3-pglite |
| `business:stunden_ohne_lv_position_1213` | règle « Stunden ohne LV-Position » pour le Projektmanager (écran Projekte), avec les heures | — | a-stunden-ohne-lv |
| `business:ln_kw_fehlt_alle_modi_1213` | « LN der KW fehlt » au serveur pour les Kästen hors infrago_buero (même règle du jour ; couverture : croix LN, `state:ln` sauf abgelehnt, document né du plan) → lnb + chefin | 20261213200600 | a-ln-kw-fehlt-alle-pglite |
| `business:nachweis_abgelaufen_sperre_1213` | à l'envoi du plan, une Schicht après l'échéance d'un Nachweis ne part pas ; la GF (profil principal chefin/master) peut l'envoyer avec un motif obligatoire, écrit au Verlauf | — | b-nachweis-abgelaufen-sperre |

Points par demande :
1. **Unterkunft** : déjà couvert. La migration 20261208010200 (`_uk_bedarf_soll_kreis`, sous `unterkunft:plan_kreis_1208`) aligne le serveur sur les lits attribués. Son banc `uk-plan-kreis-1208-pglite` est vert. Je n'ai rien dupliqué et je n'ai pas allumé `plan_kreis_1208`.
2. **Fuhrpark, écran** : aucune modification. Le chip de statut existant affiche « Werkstatt » (orange) dès l'écriture ; le besoin du plan et l'Übernahme excluent déjà `werkstatt`. Pas de captures, puisqu'aucun écran n'a changé.
3. **Kraftstoff** : les deux cloches comptent sous la clé, aussi au serveur. Sinon le passage serveur rabaissait J+3 en `info`.
4. **Les trois MOYEN** : faits (trois dernières lignes du tableau). Limites :
   - « LN der KW fehlt » lit le magasin `state:ln` (mode KV) ; en mode tables du LN, la cloche peut sonner à tort ;
   - la garde Nachweis agit à l'envoi du plan, pas à la Bestätigung : une Schicht non envoyée ne se confirme pas.

**Rouge hors lot constaté** (non touché : migration d'un autre lot) : `20261213120000_zwilling_alle_sinne` (fusion) casse deux bancs :
- `netz-motor-2-1201-pglite` ⓪ : corps de `netz_motor_stufe` redéfini sans le marquage attendu ;
- `netz-echt-anwenden-1202-pglite` ① : `netz_echt_frei_tx()` absente dans le monde « sans 000520 », car la migration en dépend.

## Bancs : résultats chiffrés

**Bancs du lot** (`src/__tests__/n3-circuits-1213/`, 11 fichiers, 92 tests) : 92/92 en UTC et 92/92 en Europe/Berlin.

**Bancs qui citent les fichiers touchés** (701 fichiers, choisis par nom de fichier ou de fonction cité), première passe UTC :
- 690 fichiers verts, 3 sautés, 8 rouges. Tests : 9 655 verts, 4 en échec attendu, 205 sautés.
- Les 8 rouges venaient du lot. Ils sont corrigés et repassés au vert :
  - 4 bancs PGlite à monde partiel : la garde d'une migration levait. La migration 200100 prend `netz_` dans son nom, comme ses voisines, et 200300 n'a plus de garde qui lève.
  - 3 bancs lohn qui moquent `storage` : un import tiré par `abschluss/repository.js`. La source des documents est maintenant chargée paresseusement ; aucun banc lohn n'a été modifié.
  - `vertretung-pglite` : la liste des migrations « hors du monde » reçoit mes quatre migrations, selon la convention écrite du banc (« ajout trié »).
- Repasse UTC des 9 fichiers concernés, plus les 15 bancs-gardes des migrations, plus les bancs du lot : tout vert (26 fichiers, 252 tests).

**Passe Europe/Berlin** (724 fichiers : les 701, les 15 bancs-gardes et le lot), sur la tête a0dfe44281 :
- 721 fichiers verts, 3 sautés, **0 rouge**.
- Tests : 10 094 verts, 4 en échec attendu, 31 sautés.

**Ce qui reste rouge** : rien dans le périmètre passé. La suite entière (10 264 fichiers) n'a pas été repassée ici : c'est le lot R.

### Bancs de la phase 2

Liste passée : les bancs qui citent les fichiers touchés, les bancs-gardes des migrations et le lot, soit 1 095 fichiers.

**Passe UTC** :
- 1 089 fichiers verts, 3 sautés, 3 rouges. Tests : 14 090 verts, 4 en échec attendu, 203 sautés.
- Les 3 rouges :
  - `banc-spielen` exige `TZ=Europe/Berlin` par construction : rouge attendu en UTC, vert en Berlin ;
  - `l6-v2-passation-pglite` venait du lot. Son monde est sans 20261130161000, et 200500 y changeait le type de retour. Corrigé : le corps n'est posé que sur la forme de 161000 ;
  - `b4-porte-stellvertretend-pglite` venait du lot. Ce banc lit la fin de `kraftstoff/repository.js`, et mon import ajouté en bas la décalait. Corrigé : l'import est sur la ligne d'import existante. Aucun banc n'a été modifié.
  - Repasse UTC de ces bancs et des bancs Kraftstoff du lot : 4 fichiers, 31 tests, verts.

**Passe Europe/Berlin** (après correctif, tête 8690e40cc0) : 1 092 fichiers verts, 3 sautés, **0 rouge**. Tests : 14 263 verts, 4 en échec attendu, 31 sautés.

Bancs du lot (`src/__tests__/n3-circuits-1213/`) : 16 fichiers, plus `vertretung-pglite`. Ils sont verts en UTC et en Berlin.

## Phase 3 : les quatre manques du contre-audit Q2 (clé `n3:q2_reste_1213`)

Fiche : `docs/schalter/n3-q2-reste-1213.md`. Bancs : `src/__tests__/n3-q2-1213/`. Captures : `docs/z1-rapports/captures-n3-q2-1213/`.

| point | commits | migration |
|---|---|---|
| 1. Une cloche par sujet et par jour | b4eecf2acd, fusion 32236b0a7e | aucune |
| 2. Tausch vérifié (fonction, Nachweis, Einweisung) | 911d4cf2ad, b691782a9f, fusion 4e799f2d2c | aucune |
| 3. Seuils proposés depuis le réel, appliqués seulement après « Ja » | f484c4b268, 3f764ac59a, fusion c747e6ad2b | aucune |
| 4. Prognose gegen Ist | 4f8d177db0, plus la liste vertretung baf139c7d5 | 20261213660000_n3_prognose_ist (inverse : garde la table) |

**Limite acceptée par le coordinateur pour cette pose : le contrôle du Tausch n'a pas de garde côté serveur.**
- Les Anträge de Tausch et leurs décisions s'écrivent dans le blob KV `state:sonstige_antraege`. Le contrôle (fonction, Nachweis, Einweisung) est jugé par le client : à la Zusage du collègue, puis au Genehmigen de la Dispo.
- Un client qui écrirait le blob directement contournerait ce contrôle.
- Le chemin serveur `team_tausch_*` est archivé (migration 20261130230300, droit d'exécution retiré).
- Une garde SQL demanderait de recopier le format compact des semaines et le catalogue des fonctions, soit deux autorités qui divergeraient.

Bancs, UTC puis Berlin :
- bancs du point et bancs qui citent les fichiers touchés : verts ;
- rouges dus à l'environnement : `banc-spielen` exige Berlin, `tl-antraege-schirm` exige `lanceur-sur.sh` ;
- `design.klassen-existieren` : délai dépassé sous charge, vert quand il tourne seul ;
- rouge préexistant de la fusion : `audit-knopf-ohne-grund`, 12 boutons zwillingRegler, aucun de N3.

### Lignes du tableau de C (TABLEAU-FINAL-CONCEPT-1213, @1e48f91784) livrées par N3

Toutes sous la clé `n3:q2_reste_1213`. Bancs dans `src/__tests__/n3-q2-1213/`, verts en UTC et en Europe/Berlin.

| n° | ligne | preuve (banc) | sha |
|---|---|---|---|
| 74 | 5.4 Prévoir : prévision gardée pour être comparée au réel | `4-prognose-ist.test.jsx` (13), `4-prognose-ist-pglite.test.js` (7) ; captures `4-prognose-*` | 4f8d177db0 (+ baf139c7d5) |
| 81 | 5.11 Apprendre : seuils corrigés à partir du réel (proposés, appliqués après « Ja ») | `3-schwellen-vorschlag.test.js`, `3-schwellen-regler.test.jsx`, `3-schwellen-pglite.test.js` (29 au total) ; captures `3-schwellen-*` | f484c4b268, 3f764ac59a (fusion c747e6ad2b) |
| 96 | 6.P5 Anträge : Tausch vérifié (qualification, Nachweis, Einweisung) | `2-tausch-pruefung.test.js` (16), `2-tausch-pruefung-karte.test.jsx` (8) ; captures `2-tausch-*` | 911d4cf2ad, b691782a9f (fusion 4e799f2d2c) |
| 127 | 6.K1 Notifications : regroupées (une par sujet et par jour), triées | `1-glocken-buendel.test.jsx` (13) ; captures `1-glocken-*` | b4eecf2acd (fusion 32236b0a7e) |
| 131 | 6.K5 Diagnose : prévisions contre réel | mêmes bancs que la ligne 74 | 4f8d177db0 |

Fiche : `docs/schalter/n3-q2-reste-1213.md` (9878d248ef).


Lignes attribuées à N3 par C puis livrées (même clé ; 6.T3, ligne 101, retirée de N3 et faite par J2 : z1/j2-josan-1213 @ 4d3066e560) :

| ligne Q2 | ce qui est fait | preuve (banc, UTC et Berlin) | sha |
|---|---|---|---|
| 6.P1 | volet d'impact : lit au mauvais chantier ou resté réservé, Einweisung Pflicht non enregistrée, matériel nominatif (« Schicht besetzen » de l'Einsatztabelle non couvert : App.jsx gelé) | `5-impakt-folgen.test.jsx` ; captures `p1-impakt-*`, `p1-impakt-alt-*` | e68a48b894 (fusion 802c193f8e) |
| 6.T2 | impact au bureau seulement (la suite « wer bearbeitet » est faite par J2) : Schicht, heures, couverture avant/après, 3 remplaçants ; Vorschuss sans montant | `6-einreichen-impakt.test.jsx` ; captures `t2-impakt-*` | e68a48b894 (fusion 802c193f8e) |
| 6.A1 | « Engpass je Träger » (migration 20261213660900, lecture, GF et Admin) | `5-engpass-traeger-pglite.test.js` (8), `5-engpass-traeger.test.jsx` (6) ; captures `a1-engpass-*` | d8d1da6a7b (fusion f0a6ea7886, liste dbd0d03d18) |
| 6.V5 | « Träger ohne Recht » (migration 20261213660700, lecture, GF et Admin, règle de file) | `6-traeger-ohne-recht-pglite.test.js` (9), `6-traeger-ohne-recht-file.test.jsx` (5) ; captures `v5-rechte-*` | d5fe14ff9f (fusion abafcbe0d2, liste 2816399583) |
| 6.T7 | Behinderung du Bautagebuch → candidat Nachtrag `bh:<id>`, la décision reste humaine | `6-behinderung-nachtrag.test.js` (5) ; captures `t7-behinderung-*` | 024e00cf71 (fusion f0a6ea7886) |

Deux régressions des points 1 et 2, trouvées à la vérification et corrigées selon la convention écrite de chaque banc :
- `design.klassen-existieren` : le banc lit maintenant `glockeBuendel1213.css` (19ef6a5718) ;
- `audit-schirm-rendu` : les rendus nus ne tombent plus (34ffa6d5e7).

**6.T2, tarif (décision Z1 13:05 : NON à `rateFor`) :** le classement des remplaçants ne lit plus aucun tarif. `kandidatenBefund` et `kandidatScore` prennent un paramètre `ohneSatz` (faux par défaut : aucun classement existant ne bouge) ; la carte du bureau le passe à vrai, et `rateFor` n'est alors jamais appelé. Preuve : `6-ersatz-ohne-tarif.test.js` (5), un espion sur `rateFor` — appelé sans le paramètre (l'espion entend), jamais avec, ni dans `kandidatenBefund`, ni dans `kandidatScore`, ni sur le chemin complet de la carte. Bancs : 37 fichiers, 519 tests verts en UTC et en Berlin. Sha 81dc577ed6 (ligne 100 réglée).

### A5 = ligne 159 de C (concept ch. 7, manque 1) — l'événement du journal démarre son Ablauf

Le manque, dit par C : un événement du journal (`zwilling_fakten`, portes `zwilling_ereignis_melden` et `zwilling_ausfall_melden`) prévenait les bons profils, mais l'Ablauf de l'étape 6 qui lui correspond se lançait ensuite à la main. Le manque (2), la simulation sur la copie commune, est à HF3.

Ce qui est fait (clé `n3:q2_reste_1213`, migration `20261213661000_n3_ereignis_start.sql`) :
- quand l'événement arrive (ou se rouvre), la porte qui l'écrit pose la proposition « starten » de l'Ablauf correspondant dans la file du Netz. Le moteur du Netz en fait ce qu'il fait de toute proposition, avec les niveaux d'autonomie existants (`netz_motor_stufe`, et « une seule main » quand sa clé est allumée) : au niveau 2 ou plus il démarre seul, en dessous la proposition attend le Ja de la Leitung ;
- la paie reste au niveau 0, jamais automatique. L'Ablauf d'absence (`abwesenheit_ersatz`) est classé paie par le garde existant du Netz : une Schicht découverte ne démarre donc jamais seule son remplacement, elle attend un Ja ;
- un même événement ne lance jamais deux fois la même Kette : table de trace `n3_ereignis_start` (clé fait + geste + Ablauf), plus l'index unique de la file du Netz ;
- le fait fermé ferme la proposition (le moteur lit le groupe « zwilling » dans `netz_motor_ereignisse`) ;
- aucun motif d'absence, aucun type, aucune donnée de santé n'est lu ni écrit. `krankmeldung` et `arbeitsunfall` restent refusés par la porte et ne démarrent rien ;
- clé éteinte : rien ne démarre, les portes et la lage du moteur sont celles d'hier (les trois corps redéfinis = corps en vigueur à l'octet + lignes « -- N3 A5 », prouvé par banc ; l'inverse les rend à l'octet et garde la table).

Correspondance : Neuer Auftrag → `neue_baustelle` ; Baustellenende → `baustellenende` ; Aufnahme → `neueinstellung` ; Nachweis läuft ab → `nachweis_ablauf` ; Schicht ohne Besetzung → `abwesenheit_ersatz` (niveau 0) ; LN abgelehnt → « melden » à l'étape 4 de `ln_anforderung`. **Limites :** `planaenderung` n'a aucun Ablauf au catalogue, donc rien n'est démarré. Aujourd'hui, seuls `planaenderung`, `ln_abgelehnt` et `ausfall` sont émis par l'app ; Neuer Auftrag, Baustellenende, Aufnahme et Nachweis sont acceptés par la porte mais aucun écran ne les émet encore. Leur départ est prêt et prouvé au banc ; il jouera dès qu'ils seront émis. Dans le monde du banc, le moteur tourne en mode test (comme en prod tant que la décision écrite manque) : le départ de niveau 2 y est un geste « würde starten », le Vorgang n'est pas ouvert.

Écran : carte « Vom Ereignis gestartet » sous l'Ablauf-Kontrolle (GF, Administrator, Einsatzleitung par leur profil principal) : chaque événement, son Ablauf, son heure, et où il en est (gestartet, wartet auf Ja, Stufe 0, Ja, Nein, geschlossen) ; « Zu den Vorschlägen » ouvre l'onglet des Abläufe, rien n'est décidé sur la carte.

| preuve | tests |
|---|---|
| `7-ereignis-start-pglite.test.js` (arbre entier des migrations) : AUS, départ, une seule fois, correspondance sans santé, niveaux du moteur, lecture, inverse | 14 |
| `7-ereignis-start-file.test.js` : corps d'hier à l'octet, inverse, additif, plage 6609xx–6619xx | 12 |
| `7-ereignis-start-karte.test.jsx` : porte, mots, écran | 9 |
| captures `a5-ereignis-start-*` (2560, 1920, 1440, 390 ; clair et sombre ; relues, 0 débordement) | 8 |

### A5 suite — les écrans existants émettent leurs événements (SYNC Z1 13:45)

Sous la même clé (`n3:q2_reste_1213`, et seulement si `zwilling:ein_zustand_1213` est allumée, comme la porte elle-même), quatre écrans existants émettent maintenant leur événement par le RPC existant `zwilling_ereignis_melden`. Un module commun, `src/modules/zwillingZustand/n3Emittenten1213.js`, le fait pour les quatre :

| événement | geste qui l'émet | objet (référence hachée, jamais en clair) |
|---|---|---|
| neuer_auftrag | création d'un projet (`projekteRepository.anlegen`, après l'écriture ; le double clic qui rend le même projet n'émet rien) | l'id du projet |
| baustellenende | « Archivieren » d'une Baustelle dans le panneau des Baustellen (la clôture de l'app ; « Zurückholen » n'émet rien) | le nom normalisé de la Baustelle |
| aufnahme | « + Mitarbeiter » (`neuerMitarbeiterMitSpur`, l'unique porte de création de fiche ; le double clic n'émet rien) | l'id de la fiche |
| nachweis_ablauf | chaque pièce de la Vorschau des Nachweise (Verwaltung), avec son échéance en `frist` | l'id du dossier (personne + pièce) |

Ni nom, ni Kunde, ni Projekt-Nr, ni type de pièce, ni motif ne partent. Une seule émission par objet : le poste ne réémet pas, le serveur est idempotent sur l'id du fait, et le départ de l'Ablauf est tracé une fois. Un émetteur ne fait jamais échouer le geste : il n'est pas attendu et ne lève pas. Clé éteinte : rien n'est bâti, aucun appel. La Planänderung reste nommée et n'a pas d'Ablauf. App.jsx : 0 ligne. Dans les quatre fichiers touchés, l'import est ajouté en bas et l'appel sur une ligne existante : aucune ligne du haut ne bouge.

Aucun écran ne change d'aspect (l'émission est silencieuse) ; ce qu'elle déclenche se voit dans la carte « Vom Ereignis gestartet » (captures `a5-ereignis-start-*`).

| banc (UTC et Berlin) | tests |
|---|---|
| `8-emit-modul.test.js` : AUS, bâtisseurs, une fois par objet, panne | 6 |
| `8-emit-neuer-auftrag.test.js` : création réelle d'un projet (magasin de démonstration) | 4 |
| `8-emit-aufnahme.test.js` : création réelle d'une fiche | 4 |
| `8-emit-baustellenende.test.jsx` : clic réel sur « Archivieren » du panneau | 4 |
| `8-emit-nachweis.test.jsx` : le crochet de la Vorschau, et son appel dans l'écran | 3 |

### Ligne 339, suite de t7 — la trace du Verlauf et une seule clé par objet (Z1 14:07)

J'ai fusionné la branche `z1/rouge-t7-1213` dans la mienne (commit de fusion 6f4d371478, sans conflit). La seule correction a été d'ajouter la migration t7 `20261213627100` à la liste triée du banc `vertretung-pglite` (6caffd572e). Les bancs t7 et N3 passent en UTC et en Berlin (32 fichiers, 264 tests).

**(1) La trace dans l'écran de l'objet — e325ceaf43.** L'écran du Zwilling d'un objet, c'est le fil (« Faden ») qu'un fait de la bande ouvre. Sous la clé `n3:q2_reste_1213`, le fil d'une Schicht montre en plus les gestes du Verlauf qui touchent cette Schicht : Einsatzsteuerung, Durchführung et Leistungsnachweise. Le lien est celui de t7, sans changement. Chaque ligne donne l'heure, le module et l'action en allemand. Elle ne donne jamais l'auteur, le détail ni le motif, et au plus 12 lignes sont montrées. Rien sur la paie, les absences, le Zeitbefund, un accident ou une maladie : ces domaines ne sont jamais lus, et un geste dont l'action en parle est écarté. Le fil d'une personne ou d'un projet ne change pas. Clé éteinte : aucune lecture, le fil d'hier à l'octet. Dans `BandReste.jsx`, trois lignes existantes sont complétées et aucune n'est ajoutée ; `App.jsx` : 0 ligne.

**(2) Une seule clé par objet — 0277279288.** Les assistants hachent maintenant la même chaîne que le lien t7 :

| assistant | hier | sous la clé |
|---|---|---|
| Besetzungsabgleich (Projektierung) | la clé nue `semaine\|bloc\|jour` | `schicht:semaine\|bloc\|jour` |
| Ausfall (Schicht découverte) | `semaine\|jour\|b<bloc>:t<jour>:p<poste>` (un fait par poste) | `schicht:semaine\|bloc\|jour` (un fait par Schicht) |
| fait TÜV du Kompass | `fahrzeug:<Kennzeichen>` | `fahrzeug-id:<id>` |
| Panne (Störung) | l'id brut du véhicule | `fahrzeug-id:<id>`, haché |
| Neuer Auftrag (mon émetteur) | `projekt\|<id>` | `projekt:<id>` |

Limites, dites et non contournées :
- Kraftstoff et Fahrgemeinschaft n'ont ni bloc ni jour dans leurs données, et gardent leur clé.
- Les faits du Kompass qui ne portent qu'un sid de Schicht le gardent aussi ; le fil les rattache par le plan (sid → semaine/bloc/jour).
- La Sperrpause garde sa référence (un sid).

| banc / preuve (UTC et Berlin) | tests |
|---|---|
| `9-objekt-schluessel.test.js` : chaque assistant = la référence de `gesteZuObjekt` ; AUS = hier, à l'octet | 12 |
| `9-objekt-verlauf.test.jsx` : la trace dans le fil, sans auteur ; jamais paie ni absence ; AUS = à l'octet ; personne et projet sans trace | 7 |
| voisins (zwillingZustand, zwillingRegler, n3-q2, q5-t7 et les 68 fichiers qui importent les fichiers touchés) | 156 fichiers, 1 826 verts en Berlin ; en UTC, seul `banc-spielen` est rouge, parce qu'il exige le fuseau Berlin |
| captures `339-verlauf-*` (2560, 1920, 1440, 390 ; clair et sombre ; relues ; 0 débordement, 0 nom, 0 geste d'absence) | 8 |

Passe large après la fusion (arbeitsunfall, zwillingRegler, zwillingZustand, koordination, audit-l6, preuves-1111, parcours…, 371 fichiers) : deux rouges, `v3-f2-material-rueckgabe-server-pglite` et `p024-material-schicht-bilanz`. Les deux étaient déjà rouges avant la fusion (vérifié sur le parent `6f4d371478^1`), et je ne touche aucun de leurs fichiers.


### Les deux rouges préexistants (Z1 14:43)

| banc | cause | correction | sha |
|---|---|---|---|
| `v3-f2-material-rueckgabe-server-pglite` | Ma migration 200000 : sa garde exige `_mat_js_s` et `_mat_js_zahl` (de 194100), que ce monde retire exprès. Le monde ne tolère qu'une erreur « does not exist », et la garde lève un autre message. | Avec l'accord de Z1 (voie a), 200000 est ajoutée à la liste `ohne` du banc, comme 202220. Aucune assertion retirée, 200000 n'est pas touchée. | 555aefeb92 |
| `p024-material-schicht-bilanz` | Ce n'est pas une migration. Le banc cherchait un `<select>` « Empfänger », remplacé par `JosanWahl` (audit-fix d630e07714). | Même geste que e4d26d7cca (p094) : clic sur `.jw-knopf`, puis 1re option active non vide. | cb1c0857dd |

Les deux sont verts en UTC et en Berlin (2 fichiers, 25 tests).

### Ligne 24 — le goulot commande, protégé en premier (Z1, priorité après 339)

Le goulot du Soll que le Leitstand mesure déjà (HF2 #47) range aussi d'abord ce qui le sert, dans quatre écrans : l'Ablauf-Kontrolle (classique et premium), « Engpass je Träger » et « Vom Ereignis gestartet ». La puce « Engpass zuerst » le dit. C'est de l'affichage seul. Les maillons 1 et 6 (la paie) ne commandent rien, et un Ablauf d'absence ou de paie n'est jamais avancé. Clé éteinte ou pas de goulot : l'ordre d'hier. Banc `10-engpass-fuehrt` (10 tests) ; captures `24-engpass-*`. Sha : 65c1f92c42.

### Garde transversale de HF2 et son témoin

- Garde ① (accord de Z1) : mes quatre fonctions qui lisent le profil principal de l'appelant sont inscrites avec leur motif, et un témoin les vérifie. Sha : b4fc1b66c6.
- Le témoin est durci (audit t6 15:03). Pour chaque test du profil principal, il exige que ce soit bien l'appelant (`auth.uid()` ou `ich uuid := auth.uid()`), sans lecture glissée entre les deux ; des corps synthétiques prouvent qu'il refuse les faux. Sha : 02853b8306.

### g6-inverse-gardes rouge (Z1 15:22)

Il était vert sur la candidate c3f1920597 et rouge chez moi. Trois causes : mes migrations 200000 et 661000 jouées sans leurs aides dans le monde « SANS » ; 610000 (HF2, arrivée après la candidate) qui redéfinit `zwilling_ablauf_kontrolle` après 120000 ; et 034200 absente de la liste. Correction dans le banc seulement : ces migrations entrent dans la liste de pose, avec leur motif. La liste BLEIBEN nomme les fonctions que les inverses n'effacent pas (les six de 120000, plus `zwilling_hp_hauptprofil` de 610000), et chacune est comparée à l'octet. Aucune assertion retirée ; 5/5 en UTC et à Berlin. Sha : 16e2384f7e.

### Ligne 160 — abandonnée

N1 fait déjà l'escalade Netz et le Relais dans `20261213696200_n1_eskalation_katalog.sql` (branche `z1/n1-reseau-1213`). Rien n'est commité ; le numéro 20261213730900 est rendu à Z1.

### Lignes 19 et 94 — une Krankmeldung démarre la chaîne de remplacement, sans motif

- **Avant**, une Krankmeldung ne prévenait personne tant qu'aucun poste n'ouvrait le Wochenplan.
- **Maintenant (clé `n3:q2_reste_1213`)**, un déclencheur serveur suit chaque écriture de `state:antraege` (migration `20261213731400_n3_krank_ausfall.sql`). Il réagit à une Krankmeldung dès sa création ou son accord, et à un Urlaub ou un « abwesend » à leur accord seulement, comme le pont du poste. Ainsi le fait ne trahit pas le type d'absence.
- **Pour chaque Schicht découverte**, d'aujourd'hui à la fin de l'absence et hors Schicht stornée, il écrit un seul fait « ausfall ». Ce fait :
  - porte le même id que celui du poste (clé t7 hachée, hachage vérifié contre `kurzHash`) ;
  - a pour titre « Schicht ohne Besetzung · date » ;
  - a pour seul contenu « Ausfall · fehlt von–bis ».
- **Puis la chaîne existante démarre** : `n3_ereignis_start` pose « starten abwesenheit_ersatz ». Le niveau est 0 : le moteur classe l'absence côté paie, donc la Leitung dit Ja, il ne démarre jamais seul.
- **Rien ne sort** : ni type, ni motif, ni nom, ni maId. Le mot « krank » n'est écrit dans aucune ligne : ni la file, ni la trace, ni la file du Netz. `rechte:gesundheit_lesen_katalog_1122` reste éteinte, et la garde 42501 sur « krankmeldung » est intacte.
- **Hors de la paie** : `AbwesenheitenView.jsx` et lohn* ne sont pas touchés ; aucune table de paie n'est lue.
- **Aucune panne ne bloque l'écriture** de l'absence.
- **Clé éteinte** : la fonction rend à sa première ligne, sans rien lire.
- **L'inverse** refuse sous la clé AN. Sinon il rend le déclencheur muet et n'efface rien.
- **Limite dite** : une Krankmeldung « eingereicht » part avant son accord, alors qu'un Urlaub attend le sien (c'est la demande de Z1). L'heure du fait peut donc laisser deviner une Krankmeldung, mais rien dans le contenu ne la nomme.
- **Banc** `12-krank-ausfall-pglite` (14 tests). Il vérifie :
  - Krankmeldung ⇒ un Ausfall sans motif ;
  - une seule fois, même après accord ou réécriture ;
  - le comportement de l'Urlaub ;
  - les 18 comptes : rien de « krank », ni nom ni maId lisible ;
  - la garde 42501 ;
  - les droits ;
  - les pannes ;
  - clé AUS ⇒ rien ;
  - l'inverse.
- **Registre des déclencheurs de `app_state`** (`c-eventlog-stand` ⑤) : 129 → 130, le mien est vérifié par son nom. La liste de vertretung-pglite est complétée.
Sha : 0daa9b9efd.

**Captures des lignes 19/94** (demande de Z1, clé AN) : `captures-n3-q2-1213/19-ausfall-*`, à 390, 1440, 1920 et 2560 px, en clair et en sombre, plus une capture clé AUS ; toutes relues.
- **Scène** `n3-krank-ausfall`. Ses trois faits sont ceux que 731400 a écrits dans PGlite et que `zwilling_fakten_lesen` a rendus à l'Einsatzleitung. On y voit deux écrans :
  - Bestätigungen, avec le panneau de F5b (les remplaçants) ;
  - la file de l'Einsatzleitung, avec trois cartes « Schicht ohne Besetzung · date » et la ligne « Ausfall · fehlt 15.12.2026–18.12.2026 ».
- **Aucun motif visible** : la Krankmeldung de la scène porte le motif inventé « Grippe (erfunden) », et ni lui ni « krank » n'apparaissent.
- **Contrôles du script**, aux 9 vues : pas de défilement horizontal, ni `<select>`, ni champ date, ni texte technique, ni erreur console.
- **Clé AUS** : la file est vide de ces faits.
- **Où les captures ont été prises** : F5b n'est pas dans cette branche. Elles l'ont été dans un arbre temporaire de `z1/zwilling-fusion-1213`, avec la scène copiée telle quelle. Sur cette branche, la scène dit que le panneau F5b est absent au lieu de l'inventer.
- **Défaut de la file trouvé à la relecture**, déjà là avant pour tout fait d'événement du serveur : l'écran écrivait « blitz » (le nom de l'icône) et « Verantwortlich null ». C'est corrigé sur deux lignes existantes d'Entscheidungsfeld (« ⚡ », « noch niemand ») ; 15 bancs d'Entscheidungsfeld sont verts.
- **Deux rouges déjà présents sur le HEAD poussé**, sans lien avec ce geste et non touchés :
  - `ma-chat-sprache-ui` (AudioAufnahme) ;
  - `k1676-aktionen` (le code de Verlauf `zwilling_profil_traeger` de HF2, sans libellé).

Sha : 4711b5269b.

**Audit t6 (Q7x) sur 731400 — falsification fermée.**
- **La faille** : le déclencheur identifiait la personne par `coalesce(mitarbeiterId, maId)`, alors que la garde d'écriture du Mitarbeiter ne juge que `maId` et le nom. Un Mitarbeiter pouvait donc écrire sa Krankmeldung avec `mitarbeiterId` = un collègue, et des Ausfall naissaient sur les Schichten de ce collègue.
- **La correction**, dans la migration (posée nulle part) :
  - une entrée dont `maId` et `mitarbeiterId` sont présents et différents est écartée ;
  - la personne est identifiée par `maId` d'abord ;
  - le nom ne sert que si aucun identifiant n'est présent.
- **Statuts** : une Krankmeldung compte aussi en `beantragt`, `in_pruefung`, `pruefung` et `rueckfrage`, que la garde de forme accepte. Avant, une Krankmeldung déclarée « beantragt » par un Mitarbeiter était ignorée.
- **Témoin ⑦** : le compte Mitarbeiter écrit la variante falsifiée par `app_state_eigen_schreiben`. La porte la laisse passer, et aucun fait n'apparaît. La même Krankmeldung, honnête, donne le fait de sa propre Schicht seulement. Le témoin est rouge sur l'ancien corps.
- **Bancs** : 12-krank-ausfall 16/16 ; avec les voisins, 40 fichiers et 359 tests, verts en UTC et à Berlin.

**Suite (C, Q7x) — l'identité de l'appelant.**
- **Faille restante** : une sonde a montré une variante que la correction précédente laissait passer. Une Krankmeldung **sans** `maId`, avec `mitarbeiterId` = un collègue, passe la garde d'écriture du Mitarbeiter et faisait encore naître des Ausfall chez ce collègue.
- **Correction** : quand c'est un Mitarbeiter qui écrit, l'absence ne compte que si son identifiant est celui de l'appelant (`profiles.mitarbeiter_id`). Le bureau garde la règle d'avant.
- **Témoin** : il est rouge sur le corps précédent (2fc9f730ec) et vert sur le nouveau. La Krankmeldung honnête d'un Mitarbeiter donne toujours le fait de sa Schicht.
- **Bancs** : 12-krank-ausfall 17/17 ; avec les voisins et les mondes de droits, 56 fichiers et 566 tests.
  - En UTC, tout est vert.
  - À Berlin, un seul rouge, le banc de performance `b1-kosten-perf` (médiane sous 100 ms), dans la passe en parallèle. Relancé seul, il est vert deux fois.
