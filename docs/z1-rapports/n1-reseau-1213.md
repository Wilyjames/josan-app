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
  (`app_state_eigen_schreiben_eintrag`) **reproduit** (garde de forme de `state:antraege`), écrivain fautif non trouvé ;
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

1. **23514** : le mécanisme est prouvé (garde de forme de `state:antraege`, clé `antraege.form_check`), mais
   **l'écrivain client qui a envoyé les deux demandes invalides le 07.12 n'est pas identifié** : les formulaires du
   Mitarbeiter (`MaC2Antrag`, `abwesenheitDatumFehler`) et `zeitbefund.abwesenheitEintragen` refusent déjà ces cas.
   Sans le message de prod (règle et id dans le texte du refus), impossible d'aller plus loin. Proposition : que le
   compteur `client_fehler` garde le `constraint` (antraege_form_<regel>) du refus.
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
