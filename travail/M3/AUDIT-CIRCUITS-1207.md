# Audit des 53 circuits (Abläufe) — 07.12 soir — M3
Code prod aedde2f694, Verteilung v2 appliquée (v1, 243). 6 audits Opus en lecture seule. Prod lue (nombres) : chaque profil a ≥ 1 membre actif (statistiker 1, lohn 2, master 2).

## A. Ruptures du SOCLE (tous les circuits) — correction en cours
- S1 Voie moteur Netz : le Vorgang a pour traeger le porteur de la FONCTION ; netz_schritt_ende_meine / netz_schritt_erledigt réservés au traeger/GF → les membres du profil sont sonnés mais ne voient ni ne closent. → m3/netz-schritt-profil-1207 (migration, clé netz:schritt_profil_1207 AUS).
- S2 Profil secondaire (droles) : MeineAblaufSchritte ne lit que drole ; vue Tagesbericht au profil principal seul. → m3/ablauf-sicht-1207 (client, clé tagesbericht:ablauf_sicht_1207).
- S3 La tâche ne dit pas de quoi il s'agit (Anlass) ni où aller (P5 : pas de lien) → même branche : Anlass + ligne « Wo? » texte.
- S4 Les gestes métier ne closent presque jamais l'étape (ENDE_FAKT : ~8 étapes) → vague 2 (faits de fin : fz_protokoll, unterkunft_zugewiesen, tausch_umgesetzt, problem_erledigt, tankbeleg_geprueft…).
- S5 Relances aux parties déjà faites (netz_teile_empfaenger) → vague 2.
- S6 Garde-fous geld/paie/kunde : niveau ≤ 1 → pas de départ ni relance auto ; seulement propositions à la Leitung. Voulu ; à exposer à la propriétaire.

## B. Étapes NON faisables (profil sans écran ou sans droit) — décisions M3
Réattribution via une proposition « Profil-Verteilung v3 » (même mécanique que le lot 3, un geste de la propriétaire, annulable) :
- nichtkonformitaet#3 → qm (4 yeux) ; #4 → teile qm (dokumentieren) + teamleiter (schließen) ; #5 avant #4.
- monatsabschluss_lohn#7 (Lohnjournal → StB) → lohn.
- strafzettel#1 → fuhrpark (verwaltung scanne via teile) ; #4 → fuhrpark.
- material_verlust#4 → verwaltung (conforme au code verschuldet).
- fahrzeug_nehmen#4 → fuhrpark (case Tankkarte du protocole).
- tankbeleg#3 / unterkunft#7 / unterkunft_auszug#4 / fahrzeug#5 (Lexoffice) → hors app, « Erledigt » avec justificatif ; profil verwaltung gardé (titre « in Lexoffice (außerhalb der App) »).
- Étapes master « Buchhaltung » (23) : gardées à master tant qu'il n'y a pas de profil Buchhaltung ; titre « außerhalb der App ». Profil Buchhaltung = chantier L, à proposer.
- tank_beleg_fehlt#2 → kraftstoff (EL n'a pas fuel).
- rechnung_verfolgung#3b → lnb.
- arbeitsunfall#1 partie TL → retirée (le MA déclare lui-même).
- wochenplan_bestaetigung#5 et schicht_tausch#4 (Schichtverfolgung) → einsatzleiter.
- neue_baustelle#1 → « Angebot vorbereiten ; Annahme durch GF » (PM) ; Machbarkeit → PM.
- ust_bwa#3 → lnb ; jahresabschluss#4, steuer_finanzamt#2/#5 → verwaltung.
- Doublons à fusionner : mietmaterial#3/#4, unterkunft#6 dans #5, einsatz_zur_rechnung 1b/2, eingangsrechnung 1/2.
- Garde Lohn (liste fermée, migration) : austritt#1 → verwaltung, neueinstellung#1 après #2 + verwaltung, projekt_controlling#2 → einsatzleiter.

## C. Manques de code (vague 2/3, branches séparées, clé AUS)
- Nachtrag terrain : EL/lnb sans écran ni droit (Mehrleistung melden, Nachweis) — M.
- Auslagen : aucune Antragsart ni signal — L (paie à part).
- LN Offenbach : retour signé sans cloche ni signal → ln_anforderung#3 / einsatz_zur_rechnung ; ln_fehlt serveur ; battement ln_mail_uhr ; mise en service ln-mail (voir DIAGNOSTICS §B) — M.
- Ausgangsrechnungs-Tabelle pour lnb (monter l'import dans LN-Management) — S.
- Unterkunft D1/D2/D3/D5/S1 (DIAGNOSTICS §C) — M.
- fahrzeug_schaden#5 : accident déclaré par le MA (typ panne, schadenArt unfall) non reconnu par abzugArtFuerEreignis — S (clé fuhrpark:bussgeld_abzug).
- wochenplan_bestaetigung : départ au lundi de la semaine EN COURS au lieu de l'envoi du plan — M.
- schicht_tausch : B02 « beendet » clôt l'Ablauf à l'étape 1 — S.
- Wirksamkeit/Ecota/Altfälle/Angebot/Eingangsrechnung : objets absents — L, à prioriser avec la propriétaire.

## D. Ordre
1) socle S1-S3 (en cours) → bancs → relecture → pose. 2) Verteilung v3 (B). 3) S4/S5 + C par domaine, en parallèle.
