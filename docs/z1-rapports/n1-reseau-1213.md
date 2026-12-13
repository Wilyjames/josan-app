# Rapport N1 — réseau (Netz), 13.12.2026

Branche : `z1/n1-reseau-1213` (partie de `z1/zwilling-fusion-1213` @ 43fec33572). Rien posé, rien allumé, aucune base
réelle touchée. Paie : rien touché. Clés interdites : jamais allumées, même dans les bancs (liste `VERBOTEN` de
`src/__tests__/n1-reseau-1213/_sweep-run.mjs`). App.jsx, roles.js, styles.js, AuthGate.jsx : pas touchés.

## En bref

- **241 fonctions réseau EXÉCUTÉES** (238 + les 3 du Relais) sur PGlite (toutes les migrations, droits de production), pour **20 comptes**
  (15 profils Büro, 2 Mitarbeiter, un compte désactivé, un compte sans profil, anon) et **4 jeux d'entrées** (nul, vide,
  hors bornes, extrêmes), toutes les clés lues par les migrations allumées sauf les clés interdites : **18 557 appels**.
- Avant : **80 appels sortaient une erreur SQL brute**, dans 4 fonctions. Après la migration `20261213600100` :
  **0**. Aucun appel au-delà de 1 s (borne 8 s). Anon refusé partout. Aucun compte désactivé / sans profil /
  Mitarbeiter n'obtient de résultat d'une fonction Netz qui écrit.
- **Les 40 tâches planifiées** (cron) jouées sur PGlite, clés éteintes puis allumées : aucune erreur, chacune < 8 s.
- **Côté client, 9 écrans ou chemins** montraient un échec comme « 0 », « Alles erledigt », « Keine … » ou un panneau
  qui disparaît, ou un texte technique brut : corrigés (« Nicht gelesen » + « Erneut laden », chiffre « – »).
- Erreurs connues de serveur-1213 §2 : 22023 (`tagesbericht_auftraege_lesen`) corrigé côté client ; 23514
  (`app_state_eigen_schreiben_eintrag`) : **écrivain trouvé et corrigé à la source** (suite, §5 : le Tankbeleg du
  Mitarbeiter, doublon d'un collègue invisible dans sa part) ;
  coupures de `josan_gedaechtnis_lesen` : reprise propre ; lenteurs `kv_zeilen_lesen` / `app_state_eigen_viele_lesen` :
  rien à alléger côté client (déjà découpé et repris), cause serveur (lot N5).

## 1. Inventaire des fonctions Netz

### 1.1 Serveur (241 fonctions que `authenticated` peut appeler)

« Qui » est **mesuré** : le compte a passé la garde (résultat, ou rejet de validation nommé 22023 / 55000 / PT409 avec
des entrées génériques). « personne » = aucun compte ne passe sans données réelles (clé de stockage existante, Ablauf,
Auftrag, part d'un compte…) : la garde de droit est alors couverte par le banc des parcours permis ou par les bancs
existants du module. La matrice complète par compte est produite par le banc (`N1_MATRIX=<fichier>`).

| famille | fonctions | ce qu'elles font | qui doit pouvoir appeler (mesuré) |
|---|---|---|---|
| `netz_*` lecture (leitstand, cockpit_teil, messung, motor_lesen, leitung_lesen, verteilung_lesen, signal_*_lesen, schutz_*, steuerung_versionen, reglage_versionen, automatik_heute, echt_status, pause_fragt_status, zwilling_verlauf…) | 44 | état du réseau, mesures, versions des réglages, propositions | GF + Administrator ; Leitstand/Cockpit aussi Einsatzleitung ; les autres profils seulement leur part (42501 sinon) ; MA, inactif, sans profil, anon : 42501 |
| `netz_*` écriture (…_anwenden, …_zurueck, …_uebernehmen, motor_*, steuerung_*, schutz_einstufen, stufe3_*, pause_fragt_*, echt_fortsetzen, frist_mindest_*, vorgang_eindeutig_*) | 46 | changer un réglage du réseau avec Grund (3–300), version, simulation ; revenir à une version | GF + Administrator seulement (« … ändert die Geschäftsführung », 42501 pour les 13 autres profils) |
| `netz_schritt_erledigt`, `netz_schritt_ende_*`, `netz_profil_empfang`, `netz_dossier_profil_lesen` | 5 | fermer une étape lancée par le Netz, ses conditions de fin, ce qu'un profil reçoit | 15 Büro (étape inconnue : 22023) ; MA 42501 |
| `tagesbericht_ablauf*`, `tagesbericht_ablaeufe_lesen` | 4 | modèles d'Abläufe, destinataire de l'étape suivante, passage de relais | lire/écrire les modèles : GF + Administrator ; destinataire / relais : la fonction de l'étape (fenêtre heute ± 7) |
| `tagesbericht_*` (Tag, Fristen, Übergabe, Weitergabe, Rückmeldung, Ziele, Auftrag, Vorrat, Herkunft, Dialog, Netz-Vorschläge…) | 80 | le Tagesbericht et ses relais entre Büro | 15 Büro (chacun pour lui ; la Leitung pour tous) ; MA 42501 « gehört zu einem Büro-Konto » ; Datenschutz : 42501 (clé interdite, jamais allumée) |
| `glocke_*` | 13 | envoyer, retirer, lire l'état d'une cloche ; prédicats d'adresse | envoyer : tous les comptes actifs, MA seulement vers la Dispo et lui-même ; inactif/sans profil : 42501 « Kein aktives Profil » |
| `waechter_glocke_recht`, `waechter_uhr_stand` | 2 | droit d'une cloche du Wächter ; état de l'horloge | tous les comptes connectés (lecture) ; `waechter_uhr_ticken` n'est appelé que par le cron (`postgres`) |
| `zwilling_*` (fakten, ereignis, katalog, regler, soll, szenario, autonomie, verteilung, vertretung, meine_ablaeufe, ablauf_kontrolle) | 26 | la file serveur du Zwilling et ses réglages | 15 Büro (« Nur für das Büro » pour MA/inactif/sans profil) ; réglages : GF + Administrator |
| `josan_*` | 7 | mémoire de l'assistant (Verlauf, Favoriten, Wachen), avis « hilfreich » | le titulaire du compte (clé `josan.gedaechtnis` / `josan.lernen`) |
| `kv_zeilen_*`, `app_state_eigen_*` | 39 | lecture/écriture par ligne et « en part » du stockage partagé | tous les comptes connectés, chaque clé selon sa règle de part (sans part : 42501 nommé) |
| `smart_relais_*` (stellen, beantworten, lage) | 3 | le Relais (« Staffelstab ») : la question relayée rangée côté serveur jusqu'à la réponse ; la Lage du profil cible | poser / répondre : 15 Büro + MA (sans texte : 22023 « Antwort fehlt », id inconnu : « Unbekannter Relais ») ; lire la Lage : tous les comptes connectés |
| `push_*` | 7 | abonnement push, essai, couverture | comptes actifs (service inconnu : 22023 nommé) |

Fonctions appelées seulement par le cron (non exécutables par `authenticated`) et jouées par le banc ④ :
`waechter_uhr_ticken`, `netz_perf_weiter`, `push_uhr_ticken`, `erinnerungen_verarbeiten`,
`tagesbericht_auto_erinnerung_1128`, `smart_dauerauftraege_vorbereiten`, `notify_auto_taeglich`, les 33 autres
tâches du dépôt (fuhrpark, material, l1/l2/l3, ln, sicherung, aufbewahrung…).

### 1.2 Client (lectures réseau)

| où | ce qui est lu | état « lu / pas encore lu / échec » |
|---|---|---|
| `src/modules/tagesbericht/repository.js` (`aufruf`, `fehlerAus`) | toutes les RPC `tagesbericht_*` / `netz_*` du module | `{ fehler, code }` allemand ; coupure → `OHNE_NETZ_TEXT` ; déjà juste |
| `netzVorschlaege.js`, `NetzVorschlaege.jsx`, `VerteilungKarte`, `MessungKarte` | propositions, mesure, verteilung | « nicht gelesen » déjà dit |
| `NetzLeitstand.jsx` | `netz_leitstand` | **corrigé** (panne = panneau disparu) |
| `NetzCockpit.jsx` / `netzCockpit.js` | vorschläge, leitung, laufend | **corrigé** (« Alles erledigt 🎉 » et « 0 » sur panne) |
| `MeinZwillingFokus.jsx` | `tagesbericht_mein_zwilling_lesen`, `netz_schritt_ende_meine` | **corrigé** (« Alles erledigt » sur panne et pendant la lecture) |
| `auftragDienst.js`, `AuftraegeBlock`, `AuftraegeLeitung` | `tagesbericht_auftraege_lesen` + todos | **corrigé** (date hors bornes ; todos illisibles devinés) |
| `NotificationBell` / `NotificationCenter` | la cloche | **corrigé** (« Keine Benachrichtigungen » sur panne au premier chargement) |
| `OffenePunkte.jsx` | `tagesbericht_gf_punkte_offen` | **corrigé** (« 0 » et « Keine offenen Punkte » sur panne) |
| `smart/speicher.js` | `josan_gedaechtnis_lesen` | **corrigé** (lecture hors ligne / onglet caché) |
| `lib/kvEigen.js`, `lib/liesZeile.js` | `app_state_eigen_viele_lesen`, `kv_zeilen_lesen` | déjà juste : paquets de 64 / 60, reprise par moitiés sur 57014, repli sur le blob |
| `WochenVorrat`, `MessungKarte`, `heldImmer`, `TeamFuerDich`, `Lage` | divers | déjà juste (état « unbekannt » / « nicht gelesen ») |

## 2. Défauts trouvés en exécutant, et corrections

| # | défaut (trouvé par) | correction (fichier:ligne) | sha |
|---|---|---|---|
| S0 | (trouvé en repassant les bancs) `20261213600100` posait les corps même sans la migration d'origine → `dialog-pglite` ⓪ rouge | garde `to_regprocedure(…) is not null` autour de chaque corps (même fichier) | b272afb38d |
| S1 | `app_state_eigen_id(p_e, '{}')` → 22023 « cannot extract elements from an object » (balayage, 19 comptes) | `supabase/migrations/20261213600100_n1_netz_eingaben_klar.sql:30-50` (spécification non-liste = défaut `[["id"]]`, alternative non-liste sautée ; même rendu pour toute entrée valide) | db1b916619 |
| S2 | `kv_zeilen_liste_text('')` → 22P02 « invalid input syntax for type json » (57 appels) | même fichier `:53-88` (vide = liste vide ; illisible ou pas une liste = 22023 « kv_zeilen: Liste unlesbar ») | db1b916619 |
| S3 | `tagesbericht_faden_gelesen` : la Leitung qui nomme un profil inconnu → 23503 (clé étrangère) | même fichier `:91-133` (22023 « Person unbekannt » avant toute écriture) | db1b916619 |
| S4 | `zwilling_vertretung_setzen(null, …)` → 23502 NOT NULL (`null = any(…)` laissait passer) | même fichier `:136-165` (22023 « Unbekanntes Profil ») — fichier du lot fix3 non touché : redéfinition dans la migration N1, signalée | db1b916619 |
| C1 | 22023 `tagesbericht_auftraege_lesen` (5 le 01.12) : le client envoyait un jour hors de [heute − 60 ; heute + 7] | `src/modules/tagesbericht/auftragDienst.js:16-27` (fenêtre, jour de Berlin) et `:53` (aucun appel hors fenêtre) | d17b0974d5 |
| C2 | todos illisibles → état des Aufträge deviné en silence (`catch { todos = [] }`) | `auftragDienst.js:53-61` (`aufgabenGelesen`), affiché `AuftraegeBlock.jsx:64`, `AuftraegeLeitung.jsx:139` | d17b0974d5 |
| C3 | `NetzLeitstand` : une panne (ou « Neu laden » en panne) faisait disparaître le panneau | `src/modules/tagesbericht/components/NetzLeitstand.jsx:19-45` (55000/42501 : rien ; panne : « nicht gelesen » + Erneut laden ; la dernière lecture reste) | d17b0974d5 |
| C4 | `josan_gedaechtnis_lesen` : 78 coupures en 9 jours (lecture lancée hors ligne / onglet caché) | `src/modules/smart/speicher.js:67-93, 98-101` (`netzBereit`, une seule reprise au retour `online` / `visibilitychange`) | d17b0974d5 |
| C5 | `NetzCockpit` : propositions + décisions illisibles → « Alles erledigt 🎉 », « Wartet auf dich: 0 » ; Abläufe illisibles → « Gerade läuft kein Ablauf » | `src/modules/tagesbericht/netzCockpit.js:326` (`gelesen`), `components/NetzCockpit.jsx:48, 365, 369, 378-381, 414` | 549870183e |
| C6 | `MeinZwillingFokus` : « Abläufe nicht gelesen » ET « Alles erledigt » ; « Alles erledigt » pendant la lecture des étapes du Netz | `src/modules/tagesbericht/components/MeinZwillingFokus.jsx:36-37, 257-268` | 549870183e |
| C7 | cloche : premier chargement en panne → « Keine Benachrichtigungen » | `NotificationBell.jsx:63, 319` (même nombre de lignes : fichier cité par numéro), `NotificationCenter.jsx:28, 363, 500-503` | fee17290cb |
| C8 | `OffenePunkte` : panne → tuile « 0 », pastille « Braucht GF · 0 », « Keine offenen Punkte » | `src/modules/tagesbericht/components/OffenePunkte.jsx:49, 85, 94` ; `WochenVorrat.jsx:129` (texte brut `err.message`) | e2a00664d2 |
| C9 | texte technique brut (« Failed to fetch », PostgREST en anglais) dans 5 chemins d'erreur | `auftragDienst.js:47`, `ablaufRepository.js:119`, `zielgespraechTermin.js:93`, `LernVorschlaege.jsx:43`, `NetzVorschlaege.jsx:92` (`fehlerKlartext`) | 87df5c8f1b |
| — | 23514 `app_state_eigen_schreiben_eintrag` (2 le 07.12) | reproduit : garde de forme `trg_17` / `antraege_form_verstoesse` (20261111429850) ; message allemand nommé, rien d'écrit, client le traduit | 12fe4d0130 |

Banc modifié (justifié) : `src/modules/tagesbericht/__tests__/netz-leitstand-laden.test.jsx` ② figeait « panne : rien
n'est rendu » ; c'est le comportement que le lot N1 doit supprimer (un échec n'est jamais un panneau qui disparaît).
Cas « clé éteinte / pas le droit → rien » gardé ; « panne → nicht gelesen » et « relecture en panne » ajoutés.

Migration : `supabase/migrations/20261213600100_n1_netz_eingaben_klar.sql` (additive, `create or replace` des 4
corps, aucun droit changé, aucune donnée, aucun DELETE) ; inverse
`supabase/rollback/20261213600100_n1_netz_eingaben_klar_inverse.sql` (les corps d'avant, copiés à l'identique).
**Non posée.**

## 3. Bancs (`src/__tests__/n1-reseau-1213/`) et compteurs

| banc | ce qu'il prouve |
|---|---|
| `n1-netz-balayage-pglite.test.js` (+ `_sweep-run.mjs`) | 238 fonctions × 20 comptes × 4 entrées : 0 erreur brute, anon refusé, aucune écriture par MA/inactif/sans profil, < 8 s |
| `n1-netz-ablaeufe-pglite.test.js` | parcours permis : Glocke (bon destinataire, MA→MA rien, retrait, doublon), Ablauf écrit/lu, Leitstand, 40 tâches cron, 600100 |
| `n1-antraege-23514-pglite.test.js` | le 23514 reproduit et traduit |
| `n1-client-lesen.test.js` | fenêtre des Aufträge, todos illisibles, reprise josan_gedaechtnis, aucun texte brut |
| `n1-cockpit-nicht-gelesen.test.jsx`, `n1-mein-zwilling-nicht-gelesen.test.jsx`, `n1-mein-zwilling-netz-panne.test.jsx`, `n1-glocke-nicht-gelesen.test.jsx`, `n1-offene-punkte-nicht-gelesen.test.jsx` | « nicht gelesen » ≠ « 0 » / « Alles erledigt » / « Keine … » |

Résultats (exécutés) :

| lot de bancs | UTC | Europe/Berlin |
|---|---|---|
| balayage (5 tests, 18 557 appels, 241 fonctions) | 5/5 ✓ (270 s) | 5/5 ✓ (275 s) |
| balayage AVANT la migration (même harnais, 238 fonctions) | 80 appels bruts (4 fonctions) | — |
| mes 8 autres bancs (33 tests) | 33/33 ✓ | 33/33 ✓ |
| bancs qui citent les fichiers client touchés (126 fichiers) | 126 fichiers, 2 357/2 357 ✓ | 126 fichiers, 2 357/2 357 ✓ |
| bancs PGlite qui citent les 4 fonctions SQL touchées + échantillon app_state_eigen / kv_zeilen + mes 2 PGlite + 3 bancs migrations (20 fichiers) | 394/394 ✓ | 394/394 ✓ |
| (premier passage : `dialog-pglite` rouge, 34 tests — la migration recréait `tagesbericht_faden_gelesen` dans un monde rejoué SANS la migration du dialogue ; corrigé par une garde d'existence, b272afb38d) | ✓ après | ✓ après |
| familles touchées en cours de travail : Cockpit 854, Mein Zwilling 904, cloche 1 078, tagesbericht touchés 968, WochenVorrat/OffenePunkte 78 | ✓ | — |

## 4. Ce qui reste

1. **23514** : écrivain trouvé (§5). Les deux refus du 07.12 n'ont pas de message en prod : la cause prouvée en
   exécutant est le Tankbeleg (un 23514 que le Mitarbeiter ne peut pas prévoir : il ne voit pas les Belege des
   autres) ; le garde de forme de `state:antraege` (premier passage) reste possible, mais les formulaires le préviennent.
   Proposition maintenue : que le compteur `client_fehler` garde le message du refus.
2. **Glocke** : QM voit aussi la copie destinée à l'Administrator d'une cloche adressée à `dispo:qm` (politique RLS par
   adresse `an`, même contenu). Pas de fuite de contenu ; seul l'état « lu » de l'autre copie est visible. À trancher
   par Z1 (politique `empfaenger_id = auth.uid()` pour les cloches de rôle).
3. **Lenteurs** `kv_zeilen_lesen` / `app_state_eigen_viele_lesen` / `waechter_uhr_ticken` : rien côté client ; c'est la
   charge serveur (lot N5).
4. Le balayage prouve les refus et l'absence d'erreur brute avec des entrées génériques ; pour les ~20 fonctions
   d'écriture qui exigent des données réelles (Auftrag, part, version), le résultat permis repose sur les bancs
   existants de leur module (ablauf-pglite, netz-*-pglite, lot-b-1111…), non rejoués en entier ici.
5. `20261213600100` redéfinit `zwilling_vertretung_setzen` (fichier du lot fix3 `20261213030000` non touché) : si
   fix3 redéfinit la fonction dans une migration plus récente, y reporter la ligne « N1 ».

## 5. Suite du 13.12 (2e message de Z1) — l'écrivain du 23514, les 5 plus lentes

### 5.1 L'écrivain du 23514 : le Tankbeleg du Mitarbeiter

- **Qui écrit** : le Mitarbeiter qui envoie son Tankbeleg (écran Tank → `kraftstoffRepository.belegEinreichen`, ou
  « Beleg nachreichen » → `belegErgaenzen`), par `sSet("state:fuelreq")` → `app_state_eigen_schreiben_eintrag`.
- **Pourquoi** : il lit `state:fuelreq` **en part** (ses Anfragen, ses Transaktionen, SES Belege). Le contrôle des
  doublons du client (`doppelTor` → `einreichDoppel`, `src/modules/kraftstoff/repository.js:3725`) ne compare donc qu'à
  ses propres Belege. Le garde serveur `trg_11_tankbeleg_doppel` (`tankbeleg_doppel_pruefen`) compare à **tous** les
  Belege : même photo, même ticket, même km au même montant — typiquement deux collègues de la même voiture.
  → `23514 « Dieser Tankbeleg wurde bereits eingereicht »`, affiché « Die Eingabe ist ungültig — bitte die Angaben
  prüfen. », sans trace ni cloche pour le Kraftstoff-Manager.
- **Reproduit** (PGlite, vrais droits) : la part lue par la Mitarbeiterin n'a pas le Beleg du collègue ; son envoi par
  la porte « une demande = une ligne » → 23514, rien d'écrit. Et de bout en bout avec le vrai `supabase.js` /
  `storage.js` / `kraftstoffRepository` : sans la correction, le vrai geste tombe sur `23514`.
- **Corrigé à la source**, le garde serveur restant tel quel (rien d'affaibli) :
  - migration `20261213600200_n1_tankbeleg_doppel_vorpruefen.sql` : `kraftstoff_beleg_doppel_vorpruefen(p_beleg)` rejoue
    **le vrai garde à blanc** (sous-transaction toujours annulée) pour SA Transaktion et rend `{doppelt, rang, gegen}` ;
    Transaktion d'un autre 42501, inconnue P0002, candidat illisible 22023, anon refusé. Inverse :
    `supabase/rollback/20261213600200_…_inverse.sql` (retire le droit d'exécution, n'efface rien) ;
  - **garde de l'appelant** : `doppelTor` l'appelle quand la clé est lue en part (`src/modules/kraftstoff/doppelServer.js`,
    tolérant : serveur sans la fonction → comportement d'avant) → même erreur `DOPPELBELEG`, même phrase (« … bereits
    eingereicht (gleicher Kilometerstand und gleicher Betrag). Ist es ein zweiter, echter Beleg, gibt ihn der
    Kraftstoff-Manager mit Grund frei. »), même trace `doppelVersuche` qu'un doublon vu chez lui, **avant** l'écriture ;
  - l'écran : si le refus serveur arrive quand même (course), `fehlerKlartext` dit la phrase claire, plus « ungültig »
    (`src/lib/fehlerKlartext.js`, une ligne ajoutée à la ligne existante des `VORAB`).
- Remarque : la règle « ticket » du garde — voir §6.2 (elle fonctionne ; c'était le banc qui était faux).

### 5.2 Les 5 plus lentes du balayage (moyenne sur 20 comptes × 4 entrées, modèle PGlite, 1535 lignes de catalogue)

| fonction | avant | cause | correction | après |
|---|---|---|---|---|
| `zwilling_regler_lesen` | moy. 649 ms, max 895 | la « matrix » recalculait les 1535 lignes du catalogue pour CHACUN des 15 profils (2 × 15 × 1535 appels) | réécrite : chaque ligne une fois, puis compte par profil ; mêmes fonctions appelées, même sortie | **836 → 154 ms** (×5,4), sortie identique sur 4 états |
| `zwilling_autonomie_lesen` | moy. 120 ms | `zwilling_autonomie_verlauf` parcourt `zwilling_autonomie_messung` pour chaque ligne, sans index — la table grossit à chaque action | index `(katalog_id, am)` | avec 6000 mesures : **1154 → 171 ms** (×6,7), sortie identique |
| `zwilling_katalog_lesen` | moy. 33 ms | construire 1535 objets (le reste < 5 ms) | aucune : rien à gagner à sortie identique | — |
| `app_state_eigen_schreiben`, `app_state_eigen_schreiben_eintrag` | moy. 4 ms | — | aucune : déjà rapides | — |

Migration `20261213600300_n1_zwilling_lesen_schneller.sql` (corps de `zwilling_regler_lesen` + index, garde
d'existence) ; inverse `supabase/rollback/20261213600300_…_inverse.sql` (le corps d'avant à l'identique, l'index retiré,
aucune donnée effacée). **Non posées.** `kv_zeilen_lesen` / `app_state_eigen_viele_lesen` ne sont pas lents sur le modèle
(< 5 ms) : leur lenteur en prod vient du volume (lot N5).

### 5.3 Bancs de la suite

| banc | ce qu'il prouve |
|---|---|
| `n1-tankbeleg-doppel-23514-pglite.test.js` (6) | ① 23514 reproduit ; ② pré-contrôle datei / kmstand → doppelt, autre plein → non, rien d'écrit ; ③ Nachreichen ; ④ droits + inverse ; ⑤ `doppelServerBefund` ; ⑥ phrase claire |
| `n1-tankbeleg-doppel-client-pglite.test.js` (2) | de bout en bout (vrai client) : refus `DOPPELBELEG` avant l'écriture, rien d'écrit ; un autre plein passe |
| `n1-langsam-gleich-pglite.test.js` (3) | égalité avant/après de `zwilling_regler_lesen` (ancien corps rejoué sous un autre nom) sur 4 états + ×3 au moins ; `zwilling_autonomie_lesen` identique avec/sans index, plan par l'index ; inverse |

Rouge puis vert : le banc 23514 dans un monde **sans** `20261213600200` → ②③④⑤ rouges (①, la reproduction, passe dans
les deux) ; le bout-en-bout avec l'ancienne ligne de `doppelTor` → ① rouge (`23514` reçu au lieu de `DOPPELBELEG`).

Résultats (exécutés) :

| lot de bancs | UTC | Europe/Berlin |
|---|---|---|
| bancs qui citent `fehlerKlartext`, `kraftstoff/repository` + tout `kraftstoff/__tests__` (419 fichiers) | 4 879 ✓ + 1 échec attendu | 4 879 ✓ + 1 échec attendu |
| voisins : bancs qui lisent toutes les migrations / rollbacks, bancs Zwilling (`zwilling_regler_lesen`, autonomie), doublons Tankbeleg, droits s2, tous les bancs N1 (38 fichiers) | 332/332 ✓ | 332/332 ✓ |

Écrans : aucun écran ne change de forme (seule la phrase d'un refus) — pas de nouvelle capture.
Glocke adressée à un rôle (RLS) : laissée au lot t6, non touchée.

## 6. Suite du 13.12 (3e message de Z1) — le message des refus, la règle « ticket »

Fusion de `z1/zwilling-fusion-1213` @ 11aa36ead8 (merge signé Z1). **600300 part bien du dernier corps** :
`zwilling_regler_lesen`, `zwilling_autonomie_lesen` et leurs aides (`_stufe`, `_grenze`, `_verlauf`,
`zwilling_zeile_profile`, `zwilling_autonomie_messung`) ne sont redéfinis par aucune migration de la fusion
(05/08/10/11/11.5/11.44/12/14/15.3/17/500610 les appellent seulement) ; banc d'égalité rejoué après la fusion : vert.
Préfixes à 14 chiffres 600100–600400 : libres dans la fusion.

### 6.1 Le compteur `client_fehler` garde le message des refus

- **Avant** : (jour, cible, sqlstate, n), sans message (choix du 30.11) — le 23514 du 07.12 était muet.
- **Maintenant** (migration `20261213600400_n1_client_fehler_meldung.sql`, additive) : colonne `meldung` (le dernier
  message par jour/cible/sqlstate, 120 signes), `client_fehler_meldung_saeubern`, `client_fehler_zaehlen` remplacée
  (« m » facultatif par entrée), lecture neuve `client_fehler_meldungen` (même droit config.write ;
  `client_fehler_uebersicht` inchangée). Inverse : l'ancien corps, le droit de lecture retiré ; colonne et messages
  restent (rien d'effacé).
- **Aucune donnée personnelle, aucun montant** : le nettoyage (serveur, et le même côté client) retire e-mail, uuid,
  texte entre guillemets, nombres et montants, puis applique une **liste blanche** : seuls restent les mots écrits par
  le code dans les messages de refus des migrations (2 479 mots, `src/lib/fehlerWortschatz.js`, générés par
  `scripts/n1-fehler-wortschatz.mjs` depuis les migrations < 600400, la même liste recopiée dans la fonction serveur) ;
  tout autre mot (un nom, une valeur) devient « … ». « Anna Arndt darf nicht » → « … darf nicht ». Un message anglais de
  Postgres (57014) ne passe pas → aucun message (pas de texte technique brut). Seulement pour un vrai SQLSTATE.
- **Client** : `fehlerMerken(ziel, sqlstate, meldung)` ; la réponse PostgREST passe son `message` ; l'envoi porte
  `m`. **Lecture** : la carte Diagnose « Fehler · SQLSTATE » montre, sous chaque ligne, « ↳ Meldung: … ».
- `lib/fehlerZaehler.js` reste **sans import** (garde `interaktion.backup-portee`) : la liste blanche lui est POSÉE par
  `src/supabase.js` (ligne 3, sur la ligne d'import existante — aucune ligne ajoutée, `fehlerWortschatzSetzen`). Sans liste, aucun message ne part
  — c'est exactement ce que vérifie le banc du 30.11 `fehler-zaehler-client.test.js`, **resté intact** (une première
  version le modifiait ; annulée). Ce banc a d'ailleurs montré qu'un premier nettoyage (guillemets + chiffres
  seulement) laissait passer un nom sans guillemets : d'où la liste blanche.
- `vertretung-pglite.test.js` : la liste des migrations y reçoit 600200, 600300, 600400 (comme à chaque fusion).
- **Écran** : la carte Diagnose change (ligne « ↳ Meldung » sous chaque refus) — captures 2560×1080, 1920×1080,
  1440, 390, clair et sombre : `docs/z1-rapports/captures-n1-1213/` (8 fichiers, page de banc
  `src/modules/diagnose/__tests__/browser/client-fehler.html`, script `scripts/n1-captures-client-fehler.mjs`,
  127.0.0.1 seulement). Relues : aucun débordement horizontal (mesuré), aucune erreur de page. Premier essai en 5e
  colonne écarté : à 390 px la date et l'en-tête se coupaient lettre par lettre.

### 6.2 La règle « ticket » du garde `trg_11` « qui ne se déclenche jamais »

- **Prouvé au banc, cause trouvée** : `tankbeleg_doppel_gelesen(t, feld)` vaut **NULL** quand le ticket n'a pas de clé
  `unsicher` (`jsonb_typeof(NULL) = 'array'` → NULL ; `not (NULL and …)` → NULL) ; le miroir client
  (`doppelbeleg.js gelesen`) compte, lui, le champ. Mes tickets de banc n'avaient pas `unsicher`.
- **Pas un défaut réel** : chaque ticket de l'app naît dans `ocrFelderAusText` (kraftstoff/logic.js, depuis le Bloc 16,
  août — avant le garde d'octobre), qui pose **toujours** `unsicher` (tableau, vide si tout est lu) ; aucun autre
  écrivain de `ocrTickets` dans `src/`. Avec `unsicher: []`, la règle « ticket » refuse (écriture réelle 23514
  `(ticket)`), « einkauf » aussi. **Aucune migration.**
- Épinglé : `reseau-n1-tankbeleg-ticket-regel-pglite.test.js` ④ rougit si un ticket naît un jour sans `unsicher` (il faudrait
  alors rendre `tankbeleg_doppel_gelesen` sûre face au NULL : `not coalesce(…, false)`).

### 6.3 Bancs de la suite

| banc | ce qu'il prouve |
|---|---|
| `reseau-n1-client-fehler-meldung-pglite.test.js` (6) | message gardé et nettoyé, netz sans message, précédent gardé ; client hostile nettoyé par le serveur ; lecture config.write / 42501 ; miroir client = serveur + liste blanche identique et régénérable ; inverse ; client (envoi `m`, réponse PostgREST, carte) |
| `reseau-n1-tankbeleg-ticket-regel-pglite.test.js` (4) | ticket et einkauf refusent (OCR réel) ; « unsicher » respecté ; divergence latente épinglée ; l'OCR pose toujours `unsicher` |

### 6.4 Signalé (hors N1)

- **Build** : `r355-css-kommentare-build.test.js` ⑧(3) est rouge sur la fusion `11aa36ead8` **elle-même** (worktree à
  part, sans aucune modification N1) : « assets/ hat 141 Dateien > MAX_ASSETS 140 (public/sw.js) ». N1 n'ajoute aucun
  asset (même 141 sur la branche). À trancher dans la fusion (le lot qui a ajouté le 141ᵉ fichier).
- **Rouges déjà présents sur la fusion `11aa36ead8`** (rejoués dans un worktree sans N1, mêmes 10 échecs) :
  `anciens-39/a1-stamm-konten-404.test.js` (3, `window.__start is not a function`), `t40/t40-regel-graph-rein.test.js`
  (1, un chemin statique vers un module du navigateur), `verwaltung/__tests__/kontoview-team-rollen-laedt-1207.test.jsx` (6).
  Hors N1, à la fusion.
- Fichier partagé touché : `src/supabase.js` (ligne 3 seulement, même nombre de lignes ; la fin du fichier, que des bancs évaluent, est intacte).

### 6.5 Résultats (exécutés)

| lot de bancs | UTC | Europe/Berlin |
|---|---|---|
| 99 fichiers : compteur (fehler-zaehler-1130), Diagnose, tous les bancs N1, `vertretung-pglite`, `interaktion.backup-portee`, bancs qui parcourent les écrans / scripts, bancs `fehlerKlartext` | 842/843 — seul rouge : build 141 > 140 (déjà sur la fusion) | idem |
| 32 bancs qui lisent le texte de `src/supabase.js` | 369/379 — 10 rouges, **identiques sur la fusion sans N1** (§6.4) | idem |
| bancs N1 de la suite : 23514 (6), bout-en-bout client (2), égalité 600300 (3), compteur (6), règle ticket (4) | ✓ | ✓ |
