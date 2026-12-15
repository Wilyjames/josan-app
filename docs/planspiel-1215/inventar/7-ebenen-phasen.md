# Inventaire 7 — Ebenen, Dimensionen, Phasen du Zwilling (pour UNE image interactive)

Lecture seule, 15.12.2026, dépôt `/home/user/josan-app` @ `26dba996dc`.
Sources : `scratchpad/z/KONZEPT-ZWILLING-1213.md` (= K), `PLANSPIEL-KONZEPT-1215-EXISTANT.md` (= P), `AUFTRAG-Z1-1213.md` (= A),
`REGELN-UND-WERKZEUGE-1213.md`, `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` (= N), `docs/z1-audits/*`, `docs/schalter/*`,
`src/modules/zwillingRegler/*`, `docs/planspiel-1215/*` (maquette V2.1 « carte ferroviaire » déjà existante),
`travail/DOK/REPRISE-COORDINATION-1215.md` §5 (dans git, commit `08d34bed27`) pour les 15 corrections.

Portée : la STRUCTURE qui traverse Regelkreis, Kette, Netz, profils, assistants (traités par les inventaires 1-6).
Règle de l'image (P §0) : elle ne dessine que ce que le jumeau sait ; « nicht gemessen », « nicht gelesen », « geschätzt »
sont dits ; ce qui n'est pas programmé est en POINTILLÉ.

---

## A. Tous les NIVEAUX (hiérarchies et zooms)

Le Zwilling n'a pas UNE hiérarchie mais **onze échelles** qui se croisent. L'image doit les rendre toutes trouvables.

### A1. Zoom « Regelkreis » — 4 vitesses + 1 boucle lente + 1 canal direct (K §12, P §4)

| Niveau | Rythme | Ce qui est réglé | Leviers | Temps mort | Code / état |
|---|---|---|---|---|---|
| Unternehmen | mois | Soll général : part des heures commandées qui arrivent au bilan | GF, Strategie, Kontingent | semaines | `ketteSumme` ; maillons 6/7 « nicht gemessen » → vitesse non calculable (audit B pt 6) — PARTIEL |
| Projekt | semaine | Kette d'un projet, enveloppe LV, preuve à temps | Nachtrag, répartition fonctions, relance Rücklauf | 7–14 j | Kette par chantier ; Soll LV Offenbach (`projekte/sollLvGruppen1212.js`) — PARTIEL |
| Profil | jour | maillon ou condition du profil (K ch. 11) | actions du profil, Vertretung, délégation | 1–3 j | `etape4/profilRegelkreis.js` « Mein Regelkreis » (`zwilling:profil_regelkreis_1213`) — PARTIEL (objectifs fixes, 8 h/fait) |
| Schicht | heure | une heure : couverte, confirmée, conditions vertes | Ersatz, relance, véhicule, Fahrgemeinschaft | minutes | Ersatz-Optionen (`verhalten/`), Planungsassistent — PARTIEL |
| 5e boucle lente « apprend » | mois | compare prévisions/réel, corrige seuils, propose nouveau Soll | — | — | `leitstand/lernen.js`, `zwilling:lernen_1203/komplett_1204`, Stufe 5 (`stufe5/`) — PARTIEL |
| Canal d'alarme direct | immédiat | Arbeitsunfall / risque sécurité → GF, sans passer par les niveaux | — | 0 | Ablauf `arbeitsunfall` ; émetteur d'événement absent (audit B pt 2) — MANQUE côté file |

### A2. Axe organisation (P §4, N §3, §9)

`Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal`

| Niveau | Nombre | Source |
|---|---|---|
| Unternehmen | 1 | — |
| Abteilung (= profil-porteur de fonction) | 10 profils portent les 17 fonctions | `src/lib/zwilling/katalogModelle-1204.gen.json#funktionen` (champ `abteilung`) |
| Funktion | 17 (2 sans profil : `projekt_altlasten_steuer`, `ausschreibung_qm`) | idem ; titulaire, Vertretung, porteur du jour (règle D1 `tagesbericht_traeger_am`) |
| Ablauf (modèle) | 53 | idem `modelle` |
| Schritt | ~227 étapes (export 28.11 : 48 Abläufe) ; chaque étape : fonction, délai, condition de fin, action, niveau, garde-fou | N §5, P §5 |
| Aufgabe | 178 ouvertes au 28.11 | N sources |
| Signal | 46 (+ 8 démarreurs) | `src/lib/zwilling/netzKern.gen.json` |
| Liens | startet (signal→Ablauf), meldet (fin→signal), ergänzt (Ablauf→Kette du code) | N §3, §12 (L1–L19, M1–M18) |

Fil unique (N §3) : `FAIT → SIGNAL → FONCTION (porteur du jour) → AUFGABE → (ABLAUF → étapes → fin → SIGNAL → ABLAUF suivant)`.

### A3. Échelle des blocages (N §9 « poste de pilotage »)

`Schritt → Ablauf → Funktion → Abteilung → Unternehmen` (5 niveaux), avec **4 motifs toujours nommés** :
en retard · pas de porteur ce jour-là · attend un humain · attend un fait. Couleurs : vert avance / orange en retard / rouge bloqué.
Escalade par paliers : rappel → remplaçant → Leitung → GF (`zwilling:eskalation_1204`, `…_verantwortung_1204`).

### A4. Cascade du Soll (K §3, §4 ; `stundenKette.js` l.136-141)

Descente : `Soll général (1 phrase) → Glied (7) → Bedingung (8) → Profil (15) → Aktion (catalogue)`.
Remontée de l'écart : `action → profil → projet → maillon → écart général` (drill-down K §3 ; absent jusqu'à profil/action, audit A pt 16).

Origine d'un Soll, 6 rangs (code `SOLL_QUELLEN`) :

| Rang | key | Label UI | État |
|---|---|---|---|
| 1 | leitung | Von der Leitung festgelegt | FAIT (`zwilling_soll_setzen`), table vide en prod |
| 2 | vertrag | Aus dem Vertrag (LV) | PARTIEL (Soll LV 4 projets Offenbach) |
| 3 | frist | échéances connues | PARTIEL |
| 4 | gesamt | Aus dem Gesamt-Soll abgeleitet | PARTIEL (maillons 5–7) |
| 5 | historie | Bester gehaltener Wert (4 meilleures / 12 sem.) | `null` si < 4 semaines |
| 6 | start | Startwert des Konzepts (ch. 11) | utilisé presque partout |

### A5. Portées des Schalter / Fristen (K §4)

Trois portées : **Unternehmen → Projekt/Kunde → Profil** (« la plus précise l'emporte »), table `zwilling_frist`
(5 sortes : délai d'objectif, délai d'étape, rythme de relance, avance d'alerte, seuil de retard).
Clés : `zwilling:fristen_portee_1213`, `zwilling:fristen_wirken_1213`, `zwilling:f2b_fristen_1213`, `zwilling:grenzen_l7_1213`.
Les Schalter `read_from` eux-mêmes sont globaux (app_config), plus les domaines autopilot (A8).

### A6. Autonomie : deux échelles superposées (K §14, N §6)

| Zwilling (K §14) | Rôle humain | Netz (N §6) | Exemple |
|---|---|---|---|
| — | — | 0 · Aus | rien |
| 1 Opérateur | informe | 1 · Vorschlagen | enveloppe LV qui s'épuise |
| 2 Partenaire | options chiffrées | 1 · Vorschlagen | Nachtrag |
| 3 Valideur | exécute après « Ja » | (« Ja » des Aufträge Josan) | Ersatz, envoi LN |
| 4 Superviseur | exécute seul dans limites | 2 · Auto mit Einspruch / 3 · Auto | relance confirmation |
| 5 Observateur | ajuste ses seuils | — | heure de relance (`zwilling:stufe5_1213`, serveur `zwilling_stufe5`) |

Garde-fous : niveau 1 max pour personne, paie, signature, client, argent sortant, irréversible ; Lexoffice jamais auto.
Netz en prod : `netz:echt_alles_1202` (Stufe 3 pour tous, Lohn Stufe 1), `netz:geld_stufe1_1204`, `netz:paie_schritt_1204`,
`netz:kunde_stufe3_1204`, `netz:stufe3_vorschlag_1204`, `netz:pause_fragt_1204` (« alles fragt vorher »), `netz:testmodus_1201`.
Écart (audit A pt 5) : `zwilling_autonomie_darf` appelée par personne → pas « une seule main » (pointillé).

### A7. Sous-étapes d'un maillon — exemple LN (maillon 5)

`vorbereitet → buero → freigegeben → versendet → (korrektur | abgelehnt) → unterschrieben → akzeptiert`
(`supabase/migrations/20261213631500_zwilling_messung_ln_stufen.sql` l.71, clé MESURE `zwilling:messung_alles_1213`).
Les autres maillons ont leurs sous-états implicites : Schicht geplant → versendet → bestätigt → durchgeführt ; Zeitbefund
Freigabe (6, « nicht gemessen », paie intouchable) ; LV-Verbrauch (7, `lvAlarmeTracker`, « nicht gemessen »).

### A8. Domaines de l'autopilote (fiche `zwilling-autopilot-1214.md`)

Clé maîtresse `zwilling:autopilot_1214` × `autopilot:<domaine>_1214` : `netz`, `plan`, `terrain`, `ln`, `geld`, `res`, `verw`, `komm`.
Jamais de domaine « paie ». `autopilot:geld_1214` reste AUS (Lexoffice).

### A9. Niveaux de distribution (K §10)

`catalogue (1535 lignes) → règle (11 règles de distribution) → profil(s) cible(s) (15 + mitarbeiter + sakra + cockpit 76 lignes)
→ titulaire → Vertretung (si absent) → canal (Glocke / Digest / silencieux)`.
4 mécanismes coexistent (Kompass, bande « Josan denkt mit », « Meine Schritte », moteur des Abläufe) — étape 8 ne retire que le Kompass.

### A10. Les deux couches « vue »

- Trois vues du Planspiel : **Ausnahmen** (Leitstand) · **Mein Teil** (Mein Zwilling) · **Regler** (P §1).
- Trois plans du graphe : **A Die Stunde** (Kette + 8 conditions + Regelkreis) · **B Die Organisation** (profils, fonctions, Abläufe, liens) · **C Die Dinge** (objets) (P §2).
- Trois écrans (K §15) : Leitstand · Mein Zwilling · Regler ; + bande Zwilling sur chaque écran de module.

### A11. Maturité / capacités (K §5)

12 capacités en échelle (voir → répondre/former) ; 8 « optimiser » sans brique (pointillé). 6 gestes par écran.
7 organes (sens, prévision, propositions, simulation, mains, mémoire, voix/visage), 7 raccordements (1 ein_zustand
inachevé, 4 et 5 pointillé ; 2, 3, 6, 7 ont leur clé — `docs/planspiel-1215/ECARTS.md`).

---

## B. Toutes les DIMENSIONS

### B1. Temps

| Fenêtre | Où dans le code | Remarque |
|---|---|---|
| Vorwoche (semaine passée, rejouée) | `leitstand/ausnahmen.js#ZEITRAEUME` key `vorwoche` | « Die vergangene Woche, nachgespielt » |
| Diese Woche (jours clos jusqu'à hier) | key `woche` + HOTFIX 14.12 ③ | le lundi rien n'est « perdu » |
| Nächste Woche (vorschau) | key `naechste` | « geplant und bestätigt — noch nichts ist fällig » |
| Semaine close quelconque | `freieWoche` (Z1 Q2 l.80) | curseur libre |
| Jetzt (minute présente) | Netz motor, Fakten, Kette du jour | état vivant |
| +4 semaines (28 j) | `etape6/vorausblick.js#abdeckung4Wochen` ; conditions sur 4 semaines (`bedingungsEinsaetze`) | Vorausblick, Abdeckung KW |
| Vorschau 1–365 j | organe « prévision » (K §7) | Bedarfsprognose, Wochenprognose Kraftstoff |
| Rejeu 4 dernières semaines | `zwilling:rejeu_reglage_1203`, `rejeu_global_1204`, `netz:zwilling_verlauf_1201`, Regler « Durchspielen » | effet d'un réglage avant de valider |
| Historique 12 semaines | Soll rang 5 | médiane 4 meilleures |
| Mois | Monatsabschluss, boucle Entreprise, boucle lente | |
| Temps mort par boucle | K §2 (minutes → semaines) | non mesuré (audit A pt 16) |
| Lundi matin 05:40 → 05:52 | K §16, P §6 Übungswelt | scénario de référence pas à pas |
| Verlauf (fil de l'objet) | `zwilling:verlauf_ehrlich_1213`, Verlauf/Rückgängig | « ce qui était connu, par qui, quand » |

### B2. Organisation
15 profils (`src/lib/roles.js#DROLE_LABEL`) + Mitarbeiter + Sakra + « Cockpit » ; 17 fonctions ; titulaire / Vertretung /
porteur du jour / absences ; personnes **comptées, jamais nommées** (une fois par jour : correction 1).
Charge par profil (lignes reçues, K §10) : GF 275, Einsatzleitung 264, Lohn 190, Mitarbeiter 186, Teamleiter 170,
Verwaltung 148, Admin 141, Material 132, QM 114, LN 111, Fuhrpark 101, Kraftstoff 100, Unterkunft 82, PM 70,
Fahrgemeinschaft 56, Statistiker 22, Sakra 22.

### B3. Objets (P §2 Plan C ; K §8 Celonis)
Schicht · Baustelle/Projekt · LV-Position · LN · Person (id) · Fahrzeug · Unterkunft/Bett · Material/Artikel · Nachweis/Dokument ·
Tankbeleg · Antrag · Ablauf-Dossier (Vorgang). Une Schicht relie personne, chantier, position LV, LN, heures.
État code : `zwilling_fakten` n'a jamais rempli véhicule, logement, position LV (audit A, M4.2) → ces liens en pointillé.

### B4. Unités
Heures (Kette, conditions avec `stunden: true`) · jours et étapes (Abläufe, jamais convertis en heures, P §5) ·
unités propres : Tankbelege/€ (Kraftstoff, `stunden:false`), droits/comptes (System, `regeln: []` → « nicht gemessen ») ·
nombre de lignes (catalogue) · points (Notation) · € seulement Kraftstoff/Vorschuss (« unbekannt » au lieu de 0,00 € : correction 9).
Paie : jamais de montant ; Lohn-Prüfassistent = type d'anomalie + rôle.

### B5. Droits / rôles
Droits existants + RLS ; `authorize('dateien.select')` (LN stages) ; GF voit tout, Einsatzleitung la partie planning,
chaque Abteilung sa partie (N Q-V) ; Admin ne peut pas réécrire une ligne `eig` (audit A pt 13) ; Übung ne juge personne.

### B6. Domaines
9 Bereiche (K §9, `stadt.json#bereiche`) : Planung 180 · Terrain 161 · Abläufe & Koordination 215 · LN & Projekte 163 ·
Geld 132 · Ressourcen 162 · Verwaltung & Konformität 178 · Kommunikation & Smart 231 · Wochenplan & Zentrale 113 (= 1535).
Modules : 73 (concept) / 72 (`etape5/modulKarte.js#MODUL_KARTE`) / 77 valeurs `m` / « 82 » — écart à trancher (ECARTS.md).
Domaines autopilot (A8) : 8.

### B7. Écrans
Leitstand (Lage GF/Admin) · Mein Zwilling (bureau + MA « Dein Stand ») · Regler (Übersicht, Vergleich, Fristen, Autonomie,
Verteilung) · Cockpit des Abläufe · Entscheidungen & Abläufe · bande Zwilling par module · Übungswelt · Frage an Josan ·
Planspiel (onglet de Zwilling-Steuerung, clé `concept:planspiel_1215`).

### B8. Vérité de la mesure (dimension transversale)
gemessen · geschätzt (observateur, transparence) · nicht gemessen · nicht gelesen · erfunden (maquette) · « zu prüfen » (correction 13).

---

## C. Toutes les PHASES (construction), avec état et clés

### C1. Chronologie

| Date | Phase | Contenu | Clés principales |
|---|---|---|---|
| 28.11 | Netz concept V1 | 5 briques, registre signaux, routage, moteur 0–3, Steuerung, jumeau | — (`ablaufNetz.js`) |
| 30.11 | Décisions Q-A…Q-R | niveaux 2/3 ouverts, fusion modèles/Ketten, Q-V | — |
| 01.12 | Netz étapes 4–8 | moteur, Stufen, Leitstand, Steuerung, testmodus, Echtbetrieb, verlauf | `netz:motor_1201`, `netz:stufen_1201`, `netz:leitstand_1201`, `zwilling:leitstand_1201`, `netz:steuerung_1201`, `zwilling:steuerung_1201`, `netz:testmodus_1201`, `netz:echtbetrieb_freigabe`, `netz:zwilling_verlauf_1201`, `netz:leitung_entscheid_1201` |
| 02.12 | Netz réel | Stufe 3 pour tous, cockpit, perf, schutz, QE | `netz:echt_alles_1202`, `netz:echt_anwenden_1202`, `netz:cockpit_1202`, `netz:perf_1202`, `netz:schutz_erweitert_1202`, `netz:draht_qe_1202`, `netz:qe_saisie_1202`, `netz:vorschlaege_folgen_1202` |
| 03.12 | Lots L/R/M | apprendre, rejeu, mesure, Was wäre, QV | `zwilling:lernen_1203`, `zwilling:rejeu_reglage_1203`, `zwilling:messung_1203`, `zwilling:was_waere_1203`, `zwilling:qv2_entlastung_1203`, `netz:qv_vorschlaege_1203` |
| 04.12 | Lots T/G/S/P (« 1204 ») | catalogue 1204, fusion Kette, escalade, signaux uniques, Verteilung, Regler de fonction/signal/étape | `zwilling:katalog_1204`, `zwilling:kette_fusion_1204`, `zwilling:eskalation_1204`, `…_verantwortung_1204`, `zwilling:gleichlauf_signal_weg_1204`, `zwilling:rejeu_global_1204`, `zwilling:was_waere_komplett_1204`, `zwilling:lernen_komplett_1204`, `zwilling:signal_regler_1204`, `zwilling:signal_schwelle_1204`, `zwilling:schritt_steuerung_1204`, `zwilling:funktion_regler_1204`, `zwilling:steuerung_tempo_1204`, `zwilling:verteilung_1204`, `netz:signal_einmal(_kanaele)_1204`, `netz:signal_kanal_1204`, `netz:regel_server_1204`, `netz:schritt_ende_1204`, `netz:kette_start_d2_1204`, `netz:geld_stufe1_1204`, `netz:paie_schritt_1204`, `netz:kunde_stufe3_1204`, `netz:stufe3_vorschlag_1204`, `netz:pause_fragt_1204`, `netz:cockpit_alle_1204`, `netz:verteilung_1204`, `netz:antrag_art_1204`, `netz:urlaub_storno_ende_1204`, `netz:signale_server_plan_1204` |
| 05–08.12 | Mein Zwilling, profils | Mein digitaler Zwilling (bureau, MA), admin, profil-lots 1–3, fokus, dossier | `zwilling:mein_zwilling_1205`, `zwilling:mein_zwilling_ma_1205`, `zwilling:admin_voll_1205`, `netz:zurueck_garde_1205`, `netz:audit_bild_1205`, `netz:profil_empfang_1206`, `netz:profil_teile_1206`, `netz:profil_verteilung_1207`, `netz:schritt_profil_1207`, `zwilling:mein_fokus_1208`, `zwilling:mein_profil_schritte_1208`, `zwilling:ma_erweitert_1208`, `netz:ende_fakten_1208`, `netz:frist_mindest_1208`, `netz:vorgang_eindeutig_1208`, `netz:vorschlag_eindeutig_1208`, `netz:dossier_profil_aktuell_1208`, `netz:audit_fix_1208` |
| 13.12 | **Concept Zwilling 1213 + mission Z1** (8 étapes) | voir C2 | voir C2 |
| 13.12 | Audits A/B + contre-audits Q1–Q6 + fixes | 217 + 180 points | voir C3, C4 |
| 14.12 | « concept reste » / autopilote / HF-TEXTE | Kette dans Leitstand, impact avant enregistrer, Dispo nach Stunden, LV-Wächter, autopilote | `concept:kette_im_leitstand_1214`, `concept:leitstand_kette_reste_1214`, `concept:impakt_vor_speichern_1214`, `concept:dispo_nach_stunden_1214`, `concept:verhalten_rest_1214`, `concept:faden_premium_1214`, `concept:ziel_hebel_klick_1214`, `concept:band_premium_reste_1214`, `concept:geplant_im_band_1214`, `concept:konto_ohne_akte_1214`, `concept:lv_waechter_1214`, `concept:plan_unterkunft_1214`, `concept:zeitbefund_ln_1214`, `zwilling:autopilot_1214` + `autopilot:{plan,res,geld,komm,verw,…}_1214`, `zwilling:leitstand_reste_1214`, `zwilling:ablaeufe_neu_1214`, `zwilling:cockpit_fuenf_offen_1214`, `zwilling:uploads_verbunden_1214`, `hotfix:*_1214` |
| 15.12 | 15 corrections + Planspiel | voir C5, C6 | `hotfix:*_1215`, `hotfix:kette_kopf_1215`, `concept:planspiel_1215` |

### C2. Les 8 étapes de la mise en œuvre (K §17, A §4) — dossier, clé, état audit

| Étape | Contenu | Dossier code | Clé | État (audit A/B) |
|---|---|---|---|---|
| 1 | Catalogue = table de distribution unique, Vertretung, fin du masquage argent | `stand.js`, `laden.js`, `anker.js`, `schliessen.js`, `ueberall.js` | `zwilling:katalog_verteilung_1213` (+ `eine_verteilung`, `katalog_ueberall`, `schliessen_katalog`, `verteilung_sofort`) | PARTIEL : 130/1535 lignes pilotent ; `zwilling_verteilung` appelée par aucun écran ; Vertretung vide en prod |
| 2 | Un seul état : file serveur + événements reliés aux objets | `src/modules/zwillingZustand/` | `zwilling:ein_zustand_1213` (+ `alle_sinne`, `uploads_verbunden_1214`) | PARTIEL : 2/10 assistants publient ; Planänderung/Krank/Unfall sans émetteur ; journal vide en prod |
| 3 | Boucle générale : Kette 7 maillons + 8 conditions + goulot ; Soll/Ist auto | `stundenKette.js`, `stundenKetteLaden.js`, `kettePremium/`, `ketteReste1214/`, `messung/` | `zwilling:stundenkette_1213`, `fix:stundenkette_wahrheit_1213`, `zwilling:kette_premium_1213`, `zwilling:messung_alles_1213` | PARTIEL : maillons 1/6/7, conditions passées seulement, Soll = Startwert |
| 4 | 15 profils comme maillons/conditions | `etape4/` | `zwilling:profil_regelkreis_1213`, `fix:nur_hauptprofil_1213` | PARTIEL : objectifs fixes, pas de poids, 14/47 non mesurables |
| 5 | Zwilling dans chaque module + assistants (bande, impact, tri, Warum) | `etape5/`, `verhalten/`, `impaktMehr/`, `vorSpeichern/`, `premium/` | `zwilling:modul_band_1213`, `zwilling:modul_verhalten_1213`, `zwilling:impakt_mehr_1213`, `zwilling:was_waere_ueberall_1213`, `zwilling:band_handeln_1213`, `concept:impakt_vor_speichern_1214` | PARTIEL/MANQUE : ch. 6 = 1 F / 18 P / 20 M |
| 6 | Prévoir, détecter, contrôler le déroulé | `etape6/` (`vorausblick.js`, `kontrolle.js`) | `zwilling:ablauf_kontrolle_1213` | PARTIEL : `lvBisEnde`, `ungewoehnlich` non montés ; Netz seul contrôlé |
| 7 | Regler : Fristen, simulateur commun, autonomie unique, entraînement | `etape7/`, `leitstand/`, `reglerPremium/`, `eineSeite/`, `stufe5/`, `selbst/`, `uebung/` | `zwilling:regler_1213`, `zwilling:regler_premium_1213`, `zwilling:regler_eine_seite_1213`, `zwilling:stufe5_1213`, `zwilling:vorwoche_uebung_1213`, `zwilling:fristen_wirken_1213` | PARTIEL ; autonomie par ligne FAIT ; simulateur commun pointillé |
| 8 | Retrait de l'ancien (cartes, 4 mécanismes) | `etape8/`, `eineSeiteRueckbau/` | `zwilling:alt_rueckbau_1213`, `zwilling:eine_seite_rueckbau_1213` | PARTIEL : chemin Kompass seulement |

### C3. Couches de rattrapage 13.12 (dossiers `zwillingRegler/`)

| Dossier | Origine | Clé |
|---|---|---|
| `q1Konzept/` | contre-audit Q1 (RegelSchleife, 4 MANQUE) | `zwilling:q1_konzept_1213`, `zwilling:q1_regelschleife` |
| `q2/`, `q2rest/` | Q2 ch. 5-6 (Neue Baustelle, Frist-Rejeu, Vergleich) | `zwilling:q2_konzept_1213`, `hotfix:neue_baustelle_paar_1215` |
| `q3/` | Q3 ch. 7-8 (organes, Netz-Wirkung, Notation/Material im Rang) | `zwilling:q3_konzept_1213`, `zwilling:notation_im_rang_1213` |
| `q5t7/` | Q5 lot t7 | `zwilling:q5_t7_1213` |
| `q6/` | Q6 ch. 15-17 (Wirkung, Netz-Reiter, sim_absicht) | `zwilling:q6_konzept_1213`, `hotfix:wirkung_datum_1215` |
| `r36/` | raccordements 3 et 6 | `zwilling:raccord_36_1213`, `zwilling:ort_im_rang_1213`, `zwilling:bilanz_gemessen_1213` |
| `raccord7/` | raccordement 7 « une voix » | `zwilling:raccord_7_1213` |
| `leitstand/` | corrections audit B (ch. 11-15) | `zwilling:leitstand_voll_1213` |
| `leitstandPremium/` | Leitstand premium + Kette en tête | `zwilling:leitstand_premium_1213`, `zwilling:leitstand_reste_1214`, `hotfix:kette_kopf_1215` |
| `kettePremium/`, `ketteReste1214/` | Kette premium, restes | `zwilling:kette_premium_1213`, `concept:leitstand_kette_reste_1214` |
| `messung/` | « tout objectif est mesuré » + manifeste 1019 Schalter | `zwilling:messung_alles_1213` |
| `conceptReste/` | lots C16 / C-reste (PLAN-PROFOND §2) | `zwilling:concept_reste_1213`, `concept:faden_premium_1214` |
| `verhalten/` | fix 5 audit A pt 7 (comportements réels) | `zwilling:modul_verhalten_1213`, `concept:verhalten_rest_1214` |
| `vorSpeichern/` | impact avant enregistrer | `concept:impakt_vor_speichern_1214` |
| `uebung/` | Übung Vorwoche | `zwilling:vorwoche_uebung_1213` |
| `grenzenL7/` | limites L7 | `zwilling:grenzen_l7_1213` |
| `premium/`, `reglerPremium/` | rendu premium | `zwilling:premium_ueberall_1213`, `zwilling:digzw_premium_1213` |
| `selbst/`, `stufe5/` | autonomie niveau 5, autopilote | `zwilling:stufe5_1213`, `zwilling:autopilot_1214` |
| `eineSeite/`, `eineSeiteRueckbau/`, `ablaeufeNeu/`, `cockpitFuenf/` | Regler sur une page, réglages Netz | `zwilling:regler_eine_seite_1213`, `zwilling:eine_seite_rueckbau_1213`, `zwilling:ablaeufe_neu_1214`, `zwilling:cockpit_fuenf_offen_1214` |

### C4. Audits (état de vérité)

| Audit | Périmètre | FAIT | PARTIEL | MANQUE | autres | total |
|---|---|---|---|---|---|---|
| A `konzept-A-1213.md` | ch. 1-8 + mission | 25 | 130 | 48 | 2 hors-portée, 12 en cours | 217 |
| B `konzept-B-1213.md` | ch. 9-17, profils, catalogue | 57 | 87 | 31 | 3 HP, 2 EC | 180 |

Audit A par chapitre (F/P/M) : ch.1 2/10/0 · ch.2 0/7/4 · ch.3 4/16/6 · ch.4 4/12/4 · ch.5 0/15/2 · ch.6 1/18/20 · ch.7 2/16/9 (+6 EC) · ch.8 3/3/2 · mission 9/33/1.
Verdict : « le Zwilling mesure et montre plus qu'il ne régule ». Prod : toutes clés AN, mais `zwilling_vertretung`, `_fakten`,
`_autonomie`, `_frist`, `_soll` ont 0 ligne (audit B).

### C5. Les 15 corrections (REPRISE-COORDINATION-1215 §5 ; état dans `docs/planspiel-1215/adapter.js#KORREKTUR`)

| # | Défaut | Clé | État |
|---|---|---|---|
| 1 | personne comptée dans plusieurs fonctions | `hotfix:machbarkeit_paar_1215` | in Basis |
| 2 | nuit réservée → séjour « GEDECKT » | idem | in Basis |
| 3 | stock non déduit entre lignes | idem | in Basis |
| 4 | corrélation Q6 par position | `hotfix:wirkung_datum_1215` | in Prod |
| 5 | jours libres = équipe (Neue Baustelle) | `hotfix:neue_baustelle_paar_1215` | in Prod |
| 6 | 8 h → 16 h | `hotfix:stunden_einmal_1215` | in Prod |
| 7 | couverture −53 vs « 6 offen machbar » | — | offen |
| 8 | Lage/Ziele fenêtres différentes | `hotfix:lesbar_1215` | teilweise |
| 9 | Kraftstoff 0,00 € | `hotfix:lesbar_1215` | teilweise |
| 10 | « Hebel starten » crédité sans preuve | — | offen |
| 11 | rapports 43/176 ; « Alles erledigt » | `hotfix:lesbar_1215` | in Arbeit |
| 12 | autonomie 661/104 | `hotfix:lesbar_1215` | teilweise |
| 13 | 280,5/211,5 h → « 69 Std. zu prüfen » | — | offen |
| 14 | réponse tardive sous nouvelle date | — | offen |
| 15 | heure d'été / repos dimanche-lundi | — | offen |

### C6. Netz : ses propres étapes (N §14)
0 noyau (fait) · 1 registre signaux · 2 liens validés · 3 catalogue unifié · 4 registre/routage serveur · 5 moteur
(fin observée, relais, escalade) · 6 Steuerung (versions, simulation, retour) · 7 poste de pilotage · 8 jumeau (test réglage, apprendre).
Toutes livrées sous clés 1201–1208 (C1).

### C7. Planspiel (P §14) et maquette
0 = 15 corrections · A maquette avec la propriétaire · B socle (schéma, zoom, 3 plans, registre élément→moteur, bancs
« rien ne manque » / « rien de nouveau ») · C présent, Und wenn, capacités, modules, profils, téléphone · D comparaison,
captures, clé `concept:planspiel_1215`. Maquette V2.1 carte ferroviaire existe : `docs/planspiel-1215/` (`stadt.js`,
`stadt.json`, `karte.js`, `COUVERTURE.md` 24 contrôles verts ; restent ◐ : éléments du Regelkreis sur la carte, Mitarbeiter/Sakra,
compteurs objets, arcs perturbations/anticipation, boucles profil, journal).

### C8. Ce qui est retiré / jamais programmé (P §15 ; pointillé)
Simulateur unique sur copie de la minute · une seule main · table de distribution unique · fin du « un seul état » · retrait anciennes cartes ·
écarts tous en heures additionnés · effets croisés · prévision immédiate · détection nouvelle · optimisation (capacité 8) ·
recommandation en heures débloquées · mesure de l'effet d'un geste. Décisions : pas de moteur de faisabilité, pas d'engagement de service, pas de « peut-on prendre un Auftrag ».

---

## D. Comment l'IMAGE rend chaque niveau / dimension / phase trouvable

### D1. Grammaire (une seule, partout)

| Signe | Sens | Source |
|---|---|---|
| lumière dorée | une heure de sécurisation qui avance sur la Kette | `ketteSumme` |
| train | un dossier (Ablauf en cours) sur son trajet de fonctions | Netz `netzStand` |
| lumière qui monte vers la tour | un signal (fait → signal → Regler) | 46 signaux |
| éclair bleu | perturbation (Krank, TÜV, panne, Nachweis) | Fakten / Ketten |
| carte volante | décision envoyée à un profil (catalogue → profil) | `zwilling_verteilung` |
| main dorée | action que le jumeau fait seul (niveau 4/Netz 2-3, autopilote) | `netz_motor_aktionen`, trace |
| gare qui pulse | goulot (« bremst am stärksten ») | `engpass` |
| transparence | estimé (« geschätzt », observateur) | — |
| pointillé | concept non programmé | C8, MANQUE de l'audit |
| gris | « nicht gemessen » / « nicht gelesen » | maillons 6/7, System |

### D2. Les niveaux → ZOOM (molette ou 4+1 boutons, jamais un autre écran)

- **Zoom 1 Unternehmen** : la ville entière ; la ligne principale = 7 gares (maillons) ; la tour de contrôle (Regler) au centre ;
  8 quartiers-conditions sous la voie ; la boucle Regelkreis = périphérique (Soll → Σ → Regler → actionneurs → entreprise → Ist,
  observateur en voie de retour, perturbations entrant de l'extérieur, anticipation en voie de dérivation).
- **Zoom 2 Projekt / Abteilung** : un chantier (gare de quartier) ou un bâtiment d'Abteilung ; enveloppe LV en réservoir.
- **Zoom 3 Profil / Funktion** : le bâtiment s'ouvre : fonctions = quais, titulaire/Vertretung/porteur du jour = silhouettes comptées.
- **Zoom 4 Ablauf / Schritt** : le trajet d'un train, chaque arrêt = étape (délai, condition de fin, action, niveau, garde-fou).
- **Zoom 5 Schicht / Aufgabe / Signal** : une heure dorée isolée, ses 8 conditions en feux.
- **Sous-niveaux de gare** : cliquer « Nachgewiesen » déplie les 8 sous-étapes LN en petits quais.
- **Blocages** : un train rouge montre son motif (4 icônes) et remonte l'échelle Schritt→…→Unternehmen par halo.
- **Cascade du Soll** : panneau de signalisation sur chaque gare avec son rang d'origine (1–6) ; la lumière Soll descend
  du sommet de la tour vers gares → quartiers → bâtiments.
- **Portées** (Unternehmen/Projekt/Profil) : 3 cercles concentriques autour d'un réglage dans la tour.
- **Autonomie** : chaque main dorée porte un chiffre 1–5 ; légende double (Zwilling 1–5 ↔ Netz 0–3) ; garde-fous = cadenas (niveau ≤ 1), banque Lohn grisée sans lien.

### D3. Les dimensions → CURSEUR et CALQUES

- **Curseur du temps** (barre sous la carte) : Vorwoche (rejeu) · Diese Woche · Jetzt · Nächste Woche · +4 semaines (transparence croissante) ·
  « Rejeu 4 Wochen » (deux trains fantômes : ancien / nouveau réglage) · Lundi 05:40→05:52 (mode Übung, pas à pas).
- **Calques à cocher** : Organisation (bâtiments/profils) · Netz (voies des Abläufe, arcs startet/meldet/ergänzt) · Objets
  (véhicules, lits, matériel, Nachweise comme petits pictos comptés) · Distribution (cartes volantes, 4 mécanismes en 4 couleurs de pistes) ·
  Schalter (1019 interrupteurs, allumés = point plein) · Concept (217 points d'audit : plein FAIT, demi PARTIEL, pointillé MANQUE) ·
  Assistants/organes (7 organes, 7 raccords plein/pointillé) · Unités (heures en or ; jours/étapes en argent ; € et droits en gris-bleu).
- **Domaines** : les 9 Bereiche = 9 quartiers colorés (`--abt-*`), modules = bâtiments (72/73).
- **Vues** : 3 boutons Ausnahmen / Mein Teil (filtre profil) / Regler.

### D4. Les phases → « chemin des phases » autour de la ville

Un boulevard circulaire (la ligne de construction) qui fait le tour de la ville, avec une borne par phase, dans l'ordre C1 :
Netz 1128 → 1201 → 1202 → 1203 → 1204 → 1205-08 → Concept 1213 (8 bornes = étapes 1–8) → Audits A/B → Q1…Q6, raccords, fixes →
1214 concept-reste / autopilote → 1215 corrections 1–15 → Planspiel 0/A/B/C/D → (pointillé) C8 « plus tard ».
Chaque borne : clé(s), état (plein = in Prod/FAIT · demi = PARTIEL/teilweise · pointillé = offen/MANQUE), et un fil qui la relie
aux bâtiments qu'elle a construits (ex. borne Étape 3 → ligne principale ; borne 1204 → voies du Netz ; borne corr. 13 → gare 3 « zu prüfen »).
Cliquer une borne allume dans la ville tout ce qu'elle a apporté ; cliquer un élément de la ville montre sa borne de naissance.

### D5. Contrôle « rien n'oublié » (pour le designer)
Chaque ligne de A, B, C doit avoir sur l'image : (1) un emplacement, (2) un signe de la grammaire, (3) un état (plein/demi/pointillé/gris),
(4) un lien vers son écran d'origine et sa source. Le banc existant `scripts/planspiel-1215/couverture.cjs` est la base pour compter.
