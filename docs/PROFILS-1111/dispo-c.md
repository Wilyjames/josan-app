# PROFIL Einsatzleitung / Dispo · axe C = COLLISIONS (M2.p-dispo-c)

Joué EN LOCAL seulement, sur la candidate du train 30 (`origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09) :
build de prod (`vite build`, staging factice `https://bank.supabase.co`, `VITE_MA_SCHLANK=aus`), monde de banc PGlite
(`scripts/r33/boot-bank/welt.mjs`, toutes les migrations + seed, `TZ=UTC`), Supabase doublé (`pgrest.mjs`),
Chromium Playwright, réseau coupé hors 127.0.0.1 (requêtes étrangères comptées : 0).

## Le pilote (`scripts/profils-1111/dispo-c-lib.mjs`)
- Comptes : `p-rolle-einsatzleiter@bank.test` (Disponent A), un SECOND Einsatzleiter ajouté au monde par le pilote
  (Disponent B, inventé), `p-rolle-mitarbeiter@bank.test` (Mitarbeiter, téléphone 390×844).
- Plusieurs contextes Playwright sur LA MÊME base ; deux pages d'un même contexte = deux onglets du même compte.
- Relais temps réel : après chaque écriture, les lignes changées de `app_state_signal` et des tables de
  `src/data/realtimeTabellenKarte.js` sont annoncées en `postgres_changes` à tous les sockets joints
  (le pilote des parcours laissait le temps réel muet).
- Portes sur les requêtes : `vor` (retenue avant le serveur), `nach` (le serveur a écrit, la réponse attend),
  `verlust` (le serveur a écrit, la réponse est perdue : le client croit à une panne).
- Après chaque scénario : lignes comptées en base hors RLS (tables, `app_state.version`, `updated_at`).

## Écran × scénario × résultat
Arrêt ordonné à 04:21Z (AVENANT 3, jauge d'usage) : chaque groupe a rendu ce qui était prouvé ; « non joué » est dit groupe par groupe.

### Groupe plan — Wochenplan / Einsatzsteuerung

| écran | scénario | geste exact | écritures comptées | verdict |
|---|---|---|---|---|
| Wochenplan KW 46 | (a) P091-1 à deux Disponenten ① | A « Soll › 100 SI › Speichern » (Kasten 0) ; B (écran périmé, temps réel coupé) Uhrzeit du même Kasten lundi, puis d'un autre Kasten | A 1 × plan_woche_schreiben_zeile ok ; B 2 × ok ; `sl` en plan_bloecke.kasten ET copie KV ; Uhrzeiten en schichten ET KV | sans faute |
| Wochenplan | (a) ② ordre inverse | B Uhrzeit (Kasten 1) ; A (écran périmé) « Soll › 300 SAS » | 1 + 1 ok ; Soll + Uhrzeit en table et KV ; Soll de ① gardé | sans faute |
| Wochenplan | (a) ③ Spur/Zeile | B Uhrzeit (Kasten 0 mardi) ; A (écran périmé) « ＋ Früh › Schichten anlegen » | `sp`=F et `zl` en table et KV, 2 blocs → 2, Uhrzeit de B gardée | sans faute |
| Wochenplan | (a) ④ ligne neuve | B Uhrzeit (jeudi) ; A (écran périmé) « ＋ Spät › Schichten anlegen » | 2 → 3 blocs, 1 ligne neuve même Zeile `sp`=S (table et KV), départ garde F/zl/Soll | sans faute |
| Démarrage Dispo | (b) deux comptes au même instant | A et B se connectent ensemble | 4 documents nés (pas 8) ; 5 dokument_setzen dont 1 refusé `kollision` ; 1 ligne par clé KV, 0 id en double | sans faute (2 lancements) |
| Démarrage Dispo | (b) deux onglets du même compte | onglet 2 chargé pendant le démarrage de l'onglet 1 | 4 documents nés ; 7 dokument_setzen dont 3 refusés `kollision` ; clés KV 1 ligne | sans faute (2 lancements) |
| Wochenplan | (c) même Kasten, champs différents, fenêtre lecture→écriture, porte (W1) | A Adresse du Kasten 0, B Uhrzeit lundi ; les 2 écritures retenues avant le serveur, A lâchée d'abord | A ok ; B `kasten_geaendert`, 0 rejeu ; base : Uhrzeit de B ABSENTE ; écran de B revenu à 07:00-15:00 ; « prochain enregistrement » de B (Hinweis) : 0 écriture | **FAUTE PR-dispo-c-05** |
| Wochenplan | (c) idem SANS porte (W2) | 6 tours : A Treffpunkt, B Uhrzeit, Tab au même instant | 4 tours sur 6 perdent une saisie (3 × B, 1 × A refusés `kasten_geaendert`) | **FAUTE PR-dispo-c-05** |
| Wochenplan | (c) deux Kästen différents, porte (W3) | A Uhrzeit Kasten 0, B Uhrzeit Kasten 1 | 2 × ok, aucun refus, tables = KV | sans faute |
| Wochenplan | (c) même Kasten MÊME champ (Z1) | A Uhrzeit lundi 06:00-14:00, puis B (écran périmé) 08:30-16:30 | A 1 × ok ; B 0 écriture ; base = valeur de A ; chez B la porte « GLEICHZEITIGE ÄNDERUNGEN IM PLAN — Deine Eingabe / Eingabe aus einer anderen Sitzung / Gespeichert ist derzeit » ; « Meine behalten » → 1 écriture ok, base = valeur de B, porte vide | sans faute (le premier gagne, le perdant le SAIT et tranche) ; 2 lancements |
| Wochenplan | (c) l'un supprime la Schicht que l'autre édite (Z2) | A « × › OK, Schicht löschen » (Kasten 0 jeudi) ; B (écran périmé) change son Uhrzeit | A 1 × ok ; B 0 écriture ; Schichten avec Uhrzeit 7 → 6 → 6 ; chez B porte des conflits « Deine Eingabe 10:00-18:00 / andere Sitzung (leer) » | sans faute ; 2 lancements |
| Wochenplan › Plan senden | (c) deux envois au même instant (Z4) | A et B « Plan an alle senden (4) › Senden » ensemble | 4 Mitteilungen neuves, 4 hommes, max 1 par homme, 4 cloches, state:msgs v50 → 51 | sans faute (1 lancement à 4 hommes, 1 à 1 homme) |
| Wochenplan › Plan senden | (c) l'un publie pendant que l'autre modifie (Z3) | la copie envoyée de A retenue à la porte ; B change une Uhrzeit ; porte lâchée | saisie de B en table et KV ; copie de A refusée `kasten_geaendert`, DITE : toast err « Plan gesendet, aber die Sendekopie wurde nicht gespeichert: … » | pas de perte de saisie ; effet de PR-dispo-c-05 (copie non rejouée, les hommes restent « veraltet ») ; 2 lancements |

**Non joué, et pourquoi**
- (d) temps réel pendant un Kasten ouvert avec saisie en cours ; réponse lente / perdue sur plan_woche_schreiben_zeile ; file hors ligne rejouée à deux onglets
  (la sonde dispo-c-plan-echtzeit-langsam.mjs est prête mais non lancée).
- Double envoi (double clic / Entrée ×2) sur « ＋ Schicht », « Schichten anlegen », « Soll › Speichern », « Woche kopieren », « Plan senden ».
- Déplacer une personne ou une Schicht ; stornieren (et Dispo + Mitarbeiter sur la même Schicht) ; tauschen ; « Woche kopieren » à deux Disponenten
  (lu dans le code seulement : App.jsx:2666, garde `kopierRef` locale au navigateur — rien de prouvé) ; Wochen-Übersicht ; Wochenbilanz ;
  Einsatzsteuerung (src/modules/einsatzsteuerung hors planSenden) ; Cockpit.
- Relecture des relevés CHEFS-1111/groupe-1…7.md pour l'anti-répétition de PR-dispo-c-05.

### Groupe zeit — Bestätigungen · Durchführung · Zeiterfassung (Dispo + Mitarbeiter)

| Écran | Scénario | Geste exact | Écritures comptées | Verdict |
|---|---|---|---|---|
| MA Plan (390×844) × Dispo board Bestätigungen | 7 — même Schicht (Fr), MA libéré d'abord | MA « Bestätigen » ∥ Dispo « Rückmeldung erfassen › ✕ » + Grund ; portes sur state:conf2 | conf2 : MA 1×201 ; Dispo 1×400 (23505, clé née entre-temps) puis rejeu → 0 écriture ; version null→1→1 ; 1 entrée `bestaetigt` ; retour `validiert`, `uebersprungen:[Fr]` | sans faute — la Dispo lit « 0 Schichten übernommen · 1 übersprungen (neuere Entscheidung gilt) » |
| idem | 7 — même Schicht (Sa), Dispo libérée d'abord | idem, ordre inverse | conf2 : Dispo 1×200 (v2 = abgelehnt + Grund) ; MA 409 puis rejeu 200 (v3 = bestaetigt) ; 1 entrée | **FAUTE PR-dispo-c-06** |
| idem | 2/7 — Schichten différentes de la même ligne conf2 (MA Do, Dispo So) | même instant | conf2 v3→4→5 ; Do `bestaetigt` (app) et So `abgelehnt` (stellvertretend, Grund) présents tous les deux | sans faute |
| MA Plan × Dispo Wochenplan (fiche du jour) | 7 — Dispo DÉPLACE (Fr 08:00-16:00 → 10:00-18:00) pendant que le MA confirme (écriture conf2 du MA retenue, libérée après) | MA « Bestätigen » ; Dispo champ Uhrzeit + Tab | plan : 1× plan_woche_schreiben_zeile 200 ; conf2 : 1×201, 1 entrée `bestaetigt` empreinte 08:00-16:00 | sans faute — règle de la maison (maDesign2/plan/Plan.jsx:410) : l'écran du MA dit « 🕒 Uhrzeit geändert: 08:00 – 16:00 → 10:00 – 18:00 · Bestätigung bleibt gültig » ; carte Dispo « ✓ 1/1 » |
| idem | 7 — Dispo STORNIERT (Sa) pendant que le MA confirme | MA « Bestätigen » ; Dispo statut « Storniert » (+ boîte « Grund für diesen Status? », motif) | plan : 1×200, table schichten.status = storniert ; conf2 : 1×200, entrée `bestaetigt` restée sous le storno ; cloche storno : 1 | sans faute (note) — la carte du MA passe à « Storniert » et il reçoit la cloche ; mais il a d'abord lu le toast « Schicht bestätigt ✓ » pour une Schicht DÉJÀ stornée en base : ni le magasin ni le serveur ne rejugent le statut du jour à l'arrivée de la réponse |
| idem | 5/7 — MA HORS LIGNE confirme (So), la Dispo déplace à 12:00-20:00, retour du réseau | setOffline(true) → « Bestätigen » → Dispo Uhrzeit → setOffline(false) | rejeu : conf2 1×200 (1 entrée, pas 2) ; plan 1×200 | sans faute — même marque « Uhrzeit geändert … Bestätigung bleibt gültig » ; (le toast « Schicht bestätigt ✓ » s'affiche hors ligne, avant toute écriture) |

**Non joué, et pourquoi**
- Ist-Zeit : Dispo valide (« Freigeben », Durchführung › Zeiterfassung) pendant que le MA saisit/corrige (« Zeiten erfassen ») — SEULEMENT exploré : le MA écrit `state:ist` (app_state_eigen_schreiben, p_version = CAS) + `state:zeitbefunde` ; « Freigeben » renvoie von/bis LUS À L'ÉCRAN de la Dispo (Zeiterfassung.jsx:384-391, `von: z.ist.von, bis: z.ist.bis, abgleich: IST_MARKE_OK`) : soupçon NON PROUVÉ qu'un écran en retard valide — et réécrive — une heure que le MA vient de corriger. Les aides (maIst, zeAuf, zeZeile, zeTun, istStand) sont écrites dans dispo-c-zeit-welt.mjs mais n'ont PAS été éprouvées ; à jouer en priorité.
- Durchführungs-Board (✓ Durchgeführt / ✗ Nicht durchgeführt / « Alle offenen … bestätigen »), Präsenz-Kontrolle (anwesend/abwesend, Situation bestätigen, Kontrolle abschließen), Zeiterfassung (Speichern, Präsenz, Durchführung, Korrektur, Klärung, Planzeiten übernehmen, Kasten durchgeführt, Rücknahme), Wochenbilanz : aucun scénario joué.
- Board Bestätigungen : double clic ✓/✕, deux Disponenten sur la même ligne, deux onglets, réponse perdue (`verlust`) entre warueck « erfasst » → conf2 → warueck « validiert » (chaîne de 3 écritures non atomique, vue au journal), file hors ligne Dispo, « Ganze Woche », « Alle erinnern », Ablehnung korrigieren, Rückgängig : non joués.
- MA × Dispo : suppression de Schicht/Zeile (renumérotation des clés positionnelles b:t:p de conf2) pendant une confirmation : non joué.
- Observation hors axe, non creusée : Zeiterfassung.jsx porte un ancre `ze-abr-euro` (l.1509) — vérifier que l'Einsatzleitung ne voit aucun montant.

### Groupe antrag — Anträge · Abwesenheiten · Entscheidungen · Aufgaben · Notation · cloche

| écran | scénario | geste exact | écritures comptées | verdict |
|---|---|---|---|---|
| Anträge (Krank, state:antraege) | 2 Disponenten, même instant | A « Bestätigen › Ja, bestätigen », B « Ablehnen › motif › Ablehnen », clics lancés ensemble | atelier : v32→v33, 1 écriture 200 + 409 ×2 chez A, toast « „Anträge“: Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert », 1 Verlauf, 1 message MA → correct. Sonde E1 : v32→v34, DEUX écritures 200, 2 décisions au Verlauf, personne prévenu, 1 seul message MA | **instable** : correct quand les écritures se chevauchent vraiment, sinon = P025-F7 |
| Anträge (Krank) | double clic | double clic « Ja, bestätigen » | 1 écriture (v+1), 1 message MA, 1 Verlauf (atelier + sonde E2) | sans faute |
| Anträge (Krank) | décalé, boîte de refus de B ouverte | B ouvre « Antrag ablehnen? » + motif ; A confirme ; B valide | genehmigt → abgelehnt ; toast B « Antrag abgelehnt » ; Verlauf `antrag_abgelehnt(eingereicht→abgelehnt)` alors que l'état était genehmigt ; MA reçoit ✅ puis ❌ (atelier + sonde E3) | **FAUTE déjà connue P025-F7, encore là** |
| Anträge (Krank) | réponse lente (porte nach sur l'écriture de A) | A confirme, réponse retenue | 1 écriture ; B voit GENEHMIGT par le temps réel avant la réponse de A (atelier) | sans faute |
| Anträge (Krank) | réponse perdue (porte verlust) | A confirme, réponse coupée | 1 écriture (v40→v41), rejeu → 409 ×3, 1 message MA, 1 Verlauf, pas de toast d'erreur (atelier + sonde E4) | sans faute |
| Anträge (Krank) | hors ligne + rejeu | A hors ligne confirme (rien à l'écran, rien en base) ; B refuse ; A revient | abgelehnt → genehmigt au retour ; le motif du refus reste sur la ligne confirmée ; Verlauf `antrag_genehmigt(eingereicht→genehmigt)` ; MA reçoit ❌ puis ✅ ; A non prévenu (atelier + sonde E5) | **FAUTE, même cause que P025-F7 (variante hors ligne, preuve nouvelle)** |
| Anträge › ☎ Abwesenheit erfassen | double clic « ☎ Erfassen » | | 1 ligne, 1 message ; 2 toasts : « Erfasst — gilt sofort… » puis « … bereits erfasst — ein Tag zählt nie zweimal » (atelier) | sans faute (2e toast déroutant, cosmétique) |
| ☎ Abwesenheit erfassen | 2 Disponenten, même absence, même instant | A et B, même personne, mêmes jours | 1 ligne (v43→v44), 1 message ; le perdant lit « bereits erfasst », son formulaire reste ouvert (atelier) | sans faute |
| ☎ Abwesenheit erfassen | temps réel, formulaire ouvert | A a un formulaire rempli ; B saisit une autre absence ; A enregistre | saisie de A intacte ; les 2 lignes en base (v45→v46) (atelier) | sans faute |
| ☎ Abwesenheit erfassen | réponse perdue | | 1 ligne, 1 message (atelier) | sans faute |
| Anträge › Schicht-Tausch (state:sonstige_antraege) | Dispo + Mitarbeiter | A « Zurückziehen (Dispo) » + motif ; le MA valide ensuite « Antrag zurückziehen » + son motif | 1 écriture (v1→v2), 1 Verlauf `antrag_entfallen` ; le MA lit « ↩ Antrag zurückgezogen » alors que rien n'est écrit et que son motif est jeté (la carte montre le motif de la Dispo) (atelier) | sans faute de donnée ; remarque mineure (toast du MA) |
| Meine Aufgaben › System-Vorschlag | 2 Disponenten « ＋ Übernehmen » même instant | | 1 tâche (state:koordination v1, clientRequestId `auto:unbest`), 1 écriture (atelier) | sans faute |
| Aufgabe (panneau) | même instant, champs différents | A « Starten », B « Zuweisen › Abteilung › Bestätigen » | v4→v6, statut ET Abteilung survivent, 2 Verlauf ; le panneau de B reste sur l'ancien état (tâche sortie de sa liste) (atelier) | sans faute (panneau périmé : mineur, vu 1 fois) |
| Aufgabe (panneau) | formulaire ouvert, même champ | B a « Blockieren » + motif ouvert ; A « Erledigen › Bestätigen » ; B valide | erledigt → blockiert, `erledigtAm` effacé, B non prévenu ; le Verlauf dit vrai (`erledigt→blockiert`) et le panneau de B montrait la ligne « → erledigt » ; la saisie de B a survécu au temps réel (atelier) | à décider (transition permise par `aufgabeStatusFehler`) — noté mineur, pas de n° |
| Notation › Stellungnahme erfassen | double clic « Speichern » | | 1 Stellungnahme (clientRequestId), toast ×2 (atelier) | sans faute |
| Notation › Schuldfrage | 2 Disponenten, même instant | A « ⚠ Verschulden festgestellt », B « ✓ kein Verschulden » | state:notation v1→v3, 2 écritures 200, les 2 toasts de succès ; base = verschuldet + malus −5 ; l'écran de B affiche encore « kein Verschulden » ~20 s après ; 2 Verlauf `schuldfrage_entschieden` (atelier, 1 fois) | **FAUTE ANTRAG-1 (vue 1 fois, à rejouer — non routée)** |
| Cloche | « Alle als gelesen markieren » A et B même instant | | state:notifstatus : POST 201 (B), POST 400 doublon puis PATCH 200 (A) ; 1 clef, v2 (atelier) | sans faute |
| Cloche | A « Zur Kenntnis genommen » ligne 1, B « ⏰ 24 h » ligne 2 | | les deux marques survivent (v6) (atelier) | sans faute |

**Non joué, et pourquoi**
- Arrêt ordonné avant : sondes dépôt pour ☎ Abwesenheit, Tausch, Aufgaben, Notation, cloche ; banc vitest rouge d'ANTRAG-1 (vue 1 fois, à rejouer — non routée) ; second lancement de la sonde ; connexion simultanée de A et B sur un monde neuf (écritures de démarrage : `state:unterkunft_entscheidungen` avec id aléatoire, 4 Ausgangsdokumente, `state:anschlaege`) ; deux onglets du même compte ; file hors ligne rejouée deux fois.
- Mitarbeiter retire / modifie sa Krankmeldung ou son Urlaub pendant la décision : aucun geste à l'écran MA (schalter `abwesenheit:selbstrueckzug` absent de `read_from` → AUS).
- Décision Urlaub : l'Einsatzleitung ne la prend pas (« ⏳ Entscheidung: Geschäftsführung… »).
- Abwesenheiten : écran en lecture seule pour ce profil (pas de modifier / supprimer) ; la saisie passe par ☎ sur Anträge, le retrait par « → stornieren / → offen » (même porte que P025-F7, non rejoué à part).
- Tausch genehmigen / ablehnen à deux Disponenten : il faut la Zusage d'un second Mitarbeiter (compte à créer ; l'aide `zweiterMa` est écrite, jamais lancée).
- Entscheidungen : `/entscheidungen` renvoie l'Einsatzleitung sur la Lage ; les cartes « Jetzt erledigen » ne font que naviguer, rien à écrire.

### Groupe objekt — Fahrgemeinschaften · Unterkunft · Fuhrpark (lecture seule) · Material

| Écran | Droit | Source |
|---|---|---|
| Fuhrpark (Auto ↔ Mitarbeiter, Übergabe-Protokolle, Fahrzeugpostfach, Führerscheine, ADAC, TÜV & Wartung, Ereignisse, Fahrten je Fahrzeug) | **lecture seule** — `FUHRPARK_SCHREIBT = ["master","chefin","fuhrpark"]` (roles.js:1071) ; l'écran pose `<fieldset disabled>` + « Nur-Lese-Zugriff » (FuhrparkBereich.jsx:2296, 2337-2345) | vérifié à l'écran : voir §1 |
| Fahrgemeinschaften | écrit — `fahrgemeinschaft: standard [master, chefin, einsatzleiter, fuhrpark, fahrgemeinschaft]` (roles.js:1311) | joué |
| Unterkunft | écrit — roles.js:1310 | joué (Unterkünfte) |
| Material / Material-QR | écrit — `MATERIAL_SCHREIBT` (roles.js:930) | à jouer |
| Baustellen-Postfach, Datencenter | à vérifier | à jouer |
| # | Scénario | Geste exact | Écritures comptées | Verdict |
|---|---|---|---|---|
| F1 | 1 double envoi | double clic « Anlegen » | 1 Fahrt, version +1, 1 PATCH, 1 ligne Verlauf | sans faute (serrure `einmal`) |
| F2 | 2 deux Disponenten | A et B, au même instant : même véhicule, même jour, 06:30, deux conducteurs | 2 Fahrten avec le même `fahrzeugId` ; B rejoué par le magasin (2 PATCH) ; les deux toasts « Fahrt angelegt ✓ » | **FAUTE PR-dispo-c-01** |
| F3 | (règle, sans course) | A : 2e Fahrt du même conducteur, même jour, même heure | 2 Fahrten du même `fahrerId`, toast « ✓ » | **FAUTE PR-dispo-c-02** |
| F4 | 2 deux Disponenten | dernière place : A fait monter ma5, B ma6, même instant | 1 passager ; B lit « Kein freier Platz — Auto ist voll. » ; temps réel A→B ≈ 0,5 s | sans faute |
| F5 | 2 + 3 formulaire ouvert | « Fahrt bearbeiten » ouvert chez A et B ; A met 07:15 et enregistre ; B (formulaire resté ouvert, champ heure encore « 06:00 ») change le conducteur et enregistre | en base : heure revenue à 06:00, conducteur de B ; toast B « Fahrt geändert ✓ » ; A rien | **FAUTE PR-dispo-c-03** |
| F6 | 1 double envoi | double clic « Speichern » (Fahrt bearbeiten) | version +2, 2 PATCH, 2 lignes « fahrt_geaendert », 2 toasts | **FAUTE PR-dispo-c-04** (mineur) |
| F7 | 4 réponse perdue | « Anlegen », réponse du PATCH perdue (serveur a écrit) | le magasin rejoue seul : 1 Fahrt, formulaire vidé, 1 toast | sans faute |
| F8 | 5 hors ligne + 6 deux onglets | réseau coupé, « Anlegen » ; B crée une Fahrt ; retour réseau | hors ligne : rien en base, AUCUN toast, file vide (le geste attend sa lecture) ; au retour : 1 Fahrt de A + 1 de B | sans faute de donnée (le geste attend sans le dire : pas de toast ni de bandeau pendant ≥ 4 s — noté, pas compté) |
| F9 | 6 deux onglets | dernière place, deux hommes, deux onglets de A | 1 passager ; l'autre onglet lit « Kein freier Platz » | sans faute |
| # | Scénario | Geste exact | Écritures comptées | Verdict |
|---|---|---|---|---|
| R1 | 4 réponse lente + 2 deux Disponenten | FG : A « Einsteigen » (Fahrt 1), sa lecture du Monatsabschluss retenue ; B « Einsteigen » (Fahrt 2) → v2 ; l'écran de A montre le passager de B ; la réponse arrive | PATCH de A `version=eq.2` → 200, v3 ; en base Fahrt 1 : 1 passager, Fahrt 2 : **0** (celui de B effacé) ; 2 toasts « Eingestiegen ✓ » | **FAUTE PR-dispo-c-08 (BLOQUANT)** |
| R2 | idem | Unterkunft : A « Einquartieren » maison 1 retenu ; B « Einquartieren » maison 2 | PATCH de A `version=eq.2` → 200 ; maison 2 : **0** séjour ; 2 toasts « Belegt ✓ » | **FAUTE PR-dispo-c-08** |
| # | Scénario | Geste exact | Écritures comptées | Verdict |
|---|---|---|---|---|
| U1 | 1 double envoi | double clic « Einquartieren » | 1 séjour, version +1, 1 PATCH, 1 Verlauf (`clientRequestId`) | sans faute |
| U2 | 2 deux Disponenten | maison de 1 Platz : A loge ma2, B loge ma3, même instant | 2 séjours sur 1 Platz ; 2 toasts « Belegt ✓ … » ; carte « Voll 1/1 belegt » (2 hommes dedans) | **FAUTE PR-dispo-c-09** |
| U3 | 2 deux Disponenten | le même lit B1, deux hommes, même instant | 2 séjours dans B1 ; le perdant lit « ⚠ Bett B1 ×2 … » (warn) | sans faute (règle 15 de la maison : le lit en double avertit, ne refuse pas — le perdant est prévenu) |
| U4 | 2 + 3 formulaire ouvert | « Ändern » ouvert chez A et B ; A met Plätze 9 et enregistre ; B (champ Plätze resté « 4 ») change l'adresse et enregistre | en base Plätze = 4 (la valeur de A perdue), adresse de B ; toast B « Unterkunft geändert ✓ · 2 Feld(er) » ; Verlauf `felder:[adresse, plaetze]` | **FAUTE PR-dispo-c-10** |
| U5 | 1 double envoi | double clic « Speichern » (Ändern) | version +2, 2 PATCH, 2 lignes « geaendert », 2 toasts | **FAUTE PR-dispo-c-11** (mineur) |
| U6 | 2 deux Disponenten | le même homme : A maison 3, B maison 4, même instant | 2 séjours ; le perdant lit « ⚠ schläft dieselben Nächte auch hier · … — zweimal Miete für denselben Kopf » | sans faute (prévenu ; la maison avertit) |
| U7 | 4 réponse perdue | « Einquartieren », réponse perdue, formulaire déjà refermé | rejeu du magasin, 1 séjour (clé d'idempotence) | sans faute |
| U8 | 1 double envoi | double clic « ↩ auszieht heute » | version +2, 2 PATCH, 2 lignes « freigegeben », 2 toasts | **FAUTE PR-dispo-c-11** (mineur, même cause) |
| U9 | 6 deux onglets | le même homme dans la même maison depuis deux onglets, même instant | 2 séjours ouverts du même homme, 2 toasts « Belegt ✓ » | **FAUTE PR-dispo-c-09** (2e face) |
| U10 | 5 hors ligne | réseau coupé, « Einquartieren » (ligne « ⏳ Wird gespeichert … », aucun toast, file vide) ; B loge un autre homme ; retour réseau | run 1 et essai isolé : le séjour de B **effacé** (PATCH de A `version` fraîche, valeur lue du miroir) ; run 2 : les deux séjours présents | **intermittent — c'est PR-dispo-c-08** par le chemin « lecture tombée → miroir » (storage.js:491-499) |
| U11 | témoin sans course | A seul : 2e homme dans la maison de 1 Platz ; puis le même homme une 2e fois | « Voll 3/1 belegt », 3 toasts « Belegt ✓ » | confirme PR-dispo-c-09 : la règle manque, la course n'y est pour rien |

**Non joué, et pourquoi**
(à compléter)

### Groupe komm — Team / Chat · Schwarzes Brett · WhatsApp · Koordination

| Écran | Scénario (geste exact) | Écritures comptées | Verdict |
|---|---|---|---|
| Team › fil Mitarbeiter (MaFaden, `state:msgs`) | S1 Entrée ×2 ; double clic « Senden » | 1 PATCH par message, 1 message en base chacun | joué, sans faute |
| idem | S2 deux Disponenten écrivent au même Mitarbeiter (A retenu avant le serveur, B passe, A relâché) | A : PATCH → `[]` (CAS refusé) ; B : PATCH → version+1 ; en base A=0, B=1 | **FAUTE PR-dispo-c-07** (3 passes) |
| idem | S3 Dispo + Mitarbeiter (compte MA, téléphone) au même instant | Dispo : PATCH → `[]` ; MA : rpc 200 ; en base Dispo=0, MA=1 | **FAUTE PR-dispo-c-07** (2 passes) |
| idem (côté téléphone du Mitarbeiter) | S6 le MA envoie un 1er message, la Dispo (fil ouvert) le marque « lu », le MA envoie le 2e ≥ 5 s plus tard | MA : `app_state_eigen_schreiben` 200 puis 409 PT409 (et `…_zeile` 409) ; 1er = 1 en base, 2e = 0 | **FAUTE = PR-ma-c-01 + PR-ma-c-02** (4 passes, interrupteur eigen_zeile AUS et EIN) |
| idem | S7 réponse lente (1re réponse retenue, 2e message tapé) | 2 PATCH, 2 messages | joué, sans faute |
| idem | S4 réponse PERDUE après écriture, puis message suivant | PATCH (perdue, écrit v+1), PATCH `[]`, PATCH ok ; 1 + 1 en base, aucun toast | joué, sans faute sur 2 passes sur 3 ; 1re passe : message suivant 0 en base 4 s après, sans toast — NON CONCLU (non reproduit, voir « non joué ») |
| idem | S5 « hors ligne » + 2 onglets | 1 PATCH, 1 message | NON VALABLE : `ctx.setOffline` ne coupe pas les requêtes routées du banc (le message était en base PENDANT la coupure) — à rejouer avec une vraie coupure |
| Team › « Ganzes Team » (rpc `dispo_gruppe_senden`) | D Entrée ×2 + double clic ; L réponse lente + 2e Entrée + clic ; V réponse perdue puis Entrée | D : 1 appel / 1 ligne chacun ; L : 1 appel, 1 ligne ; V : 2 appels MÊME id (ddb680ae), 1 ligne, toast « Keine Verbindung zum Server … », saisie gardée | joué, sans faute (id client stable `stabileId`, serveur idempotent) |
| Team › « Alle Mitarbeiter » (rpc `team_alle_senden`) | D, L, V | D : 1 ligne chacun ; L : 1 ; V : 2 appels même id, 1 ligne (`on conflict (id) do nothing`) | joué, sans faute |
| Team › fil 1:1 Dispo ↔ Dispo (rpc `dispo_nachricht_senden`, `state:dispomsgs`) | D, L, V | D : 1 message chacun ; L : 1 ; V : 1 appel (perdu), au rejeu le dépôt retrouve l'id (« wiederholung »), 1 message | joué, sans faute |
| Team › « Ganzes Team » à deux | Z1 A et B envoient au même instant (A retenu) | A=1, B=1, ordre « B puis A » | joué, sans faute |
| Team › ligne « Schwarzes Brett » | clic | ouvre Team › Anfragen (« Wähle eine Anfrage aus. ») | bloqué par P047-F1 (= P027-6 = P067-1), ENCORE LÀ sur cet arbre |
| Verwaltung & System › Stammdaten | ouverture | bandeau « Sie können hier ändern: Parameter, Mitarbeiter. Nur lesen: E-Mail-Adressen, Funktionen, Betriebsregeln, Sperrregel für Nachweise, Rechte. » ; roles.js:279 commente « LECTURE » | relevé seulement — aucun geste d'écriture joué |

**Non joué, et pourquoi**
- (b) Schwarzes Brett : publier / modifier / retirer / lu, deux Disponenten, double clic « Veröffentlichen », brouillon sous temps réel — écran injoignable (P047-F1) ; le dépôt `src/modules/anschlaege/repository.js` n'a pas été lu.
- (d) WhatsApp : sonde ÉCRITE (`dispo-c-komm-whatsapp.mjs`, W1-W6) mais JAMAIS menée à terme (interrompue par l'arrêt, aucune mesure). Piste à vérifier, NON prouvée : `src/legacy/App.jsx:13024` `const gesendet=()=>setWaState({...waState,[curKey]:new Date().toISOString()});` réécrit toute la carte `state:wa` depuis l'image de l'écran (même forme que PR-dispo-c-07) — deux Disponenten marquant deux Mitarbeiter différents devraient se heurter.
- (c) Koordination : aucune sonde. Lu seulement : `src/modules/koordination/repository.js` écrit par `seriellesRepository` avec relecture fraîche et `clientRequestId` (création), garde anti-double Entrée sur le commentaire (TeamleiterBereich.jsx:915-927) — à jouer : double clic « Zuweisen », deux Disponenten sur la même carte (statut contre commentaire, statut contre statut), réponse perdue.
- Team à deux, fil 1:1 : Z2 (A → B et B → A croisés) et Z3 (« lu » pendant l'arrivée) ont rendu 0/0 en base alors que les messages étaient à l'écran — résultat NON CONCLU, probablement un défaut de la sonde (la passe de contrôle a été interrompue) : ne PAS le compter comme faute. Z4 (brouillon de B) : la saisie de B est restée, mais le message de A n'est pas arrivé chez B en 20 s (le banc ne relaie pas le canal du groupe) → non valable.
- Hors ligne (tous écrans) : `ctx.setOffline` ne coupe pas les requêtes routées du pilote ; les mesures « O » / S5 / W5 ne valent rien. À rejouer avec une route qui coupe (`route.abort("internetdisconnected")` posée dans la sonde).
- S4 (réponse perdue, fil Mitarbeiter) : une passe sur trois a montré le message SUIVANT absent de la base 4 s après, sans toast ; non reproduit ensuite (2 passes vertes). À rejouer plusieurs fois avant de conclure.
- Mitteilungen, Qualitätsmanagement (« Abweichung erfassen »), Protokoll & Archiv (« Senden » d'une Dokumentation), Verwaltung & System (Parameter, Mitarbeiter), Mein Konto, Postfach / Anträge / Anforderungen de Team, Baustellen-Chat (`chat:konv:*`), groupes créés (« Neue Gruppe »), « Dringend », deux onglets du même compte : non joués.
- Aucun banc vitest écrit : les deux causes sont dans des composants (MaFaden.jsx, DispoFaden.jsx, App.jsx) et une fonction SQL, pas dans une lib pure.

### Suite du passage (seul, 09:10–09:30Z)

| écran | scénario | geste exact | écritures comptées | verdict |
|---|---|---|---|---|
| Wochenplan | temps réel pendant la frappe, AUTRE champ (E1) | A tape une Uhrzeit sans quitter ; B enregistre le Treffpunkt du même Kasten | les deux en base, frappe de A intacte | sans faute |
| Wochenplan | temps réel pendant la frappe, MÊME champ (E2) | A tape 11:11-19:19 ; B enregistre 12:12-20:20 ; A quitte le champ | base = 11:11-19:19, aucune porte, aucun toast | **PR-dispo-c-13** (2 lancements) |
| Wochenplan | réponse lente (E3) | réponse de l'Uhrzeit retenue, seconde saisie | 2 écritures, 2 valeurs | sans faute |
| Wochenplan | réponse perdue (E4) | serveur écrit, client coupé | 1 valeur, aucune ligne en double, panne dite | sans faute |
| Wochenplan › Woche kopieren | deux Disponenten au même instant (K1) | les deux cliquent | 1 semaine, index sans doublon ; B : « Nicht gespeichert … neu geladen werden » | sans faute |
| Wochenplan › Woche kopieren | écran périmé (K2) | A copie et modifie la copie ; B copie à son tour | saisie de A intacte ; B refusé et prévenu | sans faute |
| Wochenplan › Woche kopieren | double clic (K3) | | 1 semaine | sans faute |
| WhatsApp | double clic (W1) ; même Mitarbeiter à deux (W3) ; réponse perdue (W4) ; temps réel (W6) | | 1 marque chaque fois | sans faute |
| WhatsApp | deux Disponenten, deux Mitarbeiter (W2) | même instant | 1 marque sur 2, A prévenu | **PR-dispo-c-14** (2 lancements) |
| Zeiterfassung › Freigeben | écran périmé (banc pur) | correction d'un collègue puis « Freigeben » | ancienne heure écrite « ok » | **PR-dispo-c-12** |
| Notation › Schuldfrage | deux décisions contraires (ANTRAG-1) | | le dernier gagne | non retenue : réversible par conception (D1 17.10) |
