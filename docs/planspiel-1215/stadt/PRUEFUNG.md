# Stadt 3D — banc « rien ne manque » (PRUEFUNG)

Généré par `scripts/planspiel-1215/stadt-pruefen.cjs` le 2026-12-15 05:46 UTC. Base : `inventar/inventar.json` (914 éléments, 706 interactions dont 183 Drähte, 21 scénarios, 11 hiérarchies, 70 phases, 61 mots).
Couches présentes : kern, kette, netz, wechsel, zeit (fichiers : schicht-kern.js, schicht-kette.js, schicht-netz.js, schicht-wechsel.js, schicht-zeit.js). Ids dans la ville : 1147 (cliquables : 1143).

## Résumé

**Éléments 635/914 · interactions 378/706 · scénarios 7/21 · hiérarchies 5/11 · phases 39/70 · mots obligatoires 21/30 · comptes 26/27 · erreurs console 0 · débordement aucun · plan 2D 2 ids absents · FPS 1440 1.5.**

Comment un élément est « trouvé » : (id) l'id d'inventaire est cité dans un info() ; (table) table de correspondance du banc ; (code) un code du nom (snake_case, Glied n, Korrektur n, code d'assistant) est le dernier segment d'un id ; (texte) les mots du nom se lisent dans un même info() ou une même étiquette. Une interaction est trouvée si ses deux bouts sont trouvés et reliés (bezug d'une couche, ou un même pas de scénario), ou si son id / son texte est dans une Wechselwirkung. « texte » est une preuve faible : à confirmer à l'œil.

## 1. Contrôles techniques

| Contrôle | Attendu | Trouvé | État |
|---|---|---|---|
| Erreurs de console (5 pages) | 0 | 0 | OK |
| Ids cliquables avec info().satz | 1143 | 1143 | OK |
| Ids cliquables dans le registre (element-motor.json construit, 1198 entrées) | 1143 | 1143 | OK |
| Plan 2D : tous les ids placés | 1145 | 1145 (dont 26 paie sans lien) | OK |
| Débordement horizontal 1440 dunkel | 0 | 0 | OK |
| Débordement horizontal 1440 hell | 0 | 0 | OK |
| Débordement horizontal 390 hell | 0 | 0 | OK |
| Débordement horizontal 390 dunkel | 0 | 0 | OK |
| FPS moyen 1440 (après 6 s, sur 3 s, swiftshader logiciel) | ≥ 30 visé | 1.5 | LENT (rendu logiciel) |
| Meshes et lignes dans la scène | < 3000 visé | 2721 (? 1 · kern 679 · kette 837 · netz 902 · wechsel 91 · zeit 211) | OK |
| ZS.STAT (fusion des maillages immobiles par kern.js) | — | {"vorher":2435,"meshes":2215,"zeichnungen":2721} | info |
| Clic sur une Wechselwirkung → panneau | ouvert | ww.1014 ouvert | OK |

## 2. Comptes

| Élément | Attendu | Trouvé | État |
|---|---|---|---|
| Glieder g1…g7 | 7 | 7 | OK |
| Bedingungen bed.* | 8 | 8 | OK |
| Funktionen fn.* | 17 | 17 | OK |
| Abläufe abl.* | 53 | 53 | OK |
| Signale sig.* | 46 | 46 | OK |
| Starter start.* | 8 | 8 | OK |
| Profile prof.* (15) | 15 | 15 | OK |
| Module mod.* (+ mod.konzept) | 72 | 73 | MANQUE |
| Bereiche ber.* | 9 | 9 | OK |
| Katalog 1535 (kat) | 1535 | 1535 | OK |
| Organe org.* | 7 | 7 | OK |
| Anschlüsse anschl.* | 7 | 7 | OK |
| Fähigkeiten faehig.* | 12 | 12 | OK |
| Assistenten as.* | 184 | 184 | OK |
| Handlungsketten kette.* | 10 | 10 | OK |
| Ereignisse ev.* | 8 | 8 | OK |
| Umsetzungsschritte schritt.* | 8 | 8 | OK |
| Korrekturen korr.* | 15 | 15 | OK |
| Zoomstufen [data-zoom] | 5 | 5 | OK |
| Sichten | 3 | 3 | OK |
| Pläne | 3 | 3 | OK |
| Ausnahmen aus.<n> | — | 17 | info |
| Verteilregeln kat.regel.* | 11 | 11 | OK |
| Autonomie auto.* | 5 | 5 | OK |
| Phasen phase.* | — | 19 | info |
| Schutz schutz.* | — | 4 | info |
| Wechselwirkungen ww.* | — | 122 | info |

## 3. Éléments de l'inventaire, par famille

| Famille · groupe | Attendu | Trouvé | id/table/code | texte | État |
|---|---|---|---|---|---|
| Regelkreis · Soll | 11 | 5 | 4 | 1 | MANQUE 6 |
| Regelkreis · Abweichung | 9 | 6 | 3 | 3 | MANQUE 3 |
| Regelkreis · Ist | 5 | 2 | 0 | 2 | MANQUE 3 |
| Regelkreis · Regler | 2 | 2 | 2 | 0 | OK |
| Regelkreis · Hebel | 6 | 2 | 2 | 0 | MANQUE 4 |
| Regelkreis · Störungen | 17 | 11 | 7 | 4 | MANQUE 6 |
| Regelkreis · Vorsteuerung | 7 | 3 | 0 | 3 | MANQUE 4 |
| Regelkreis · Beobachter | 5 | 4 | 4 | 0 | MANQUE 1 |
| Regelkreis · Totzeit | 5 | 3 | 3 | 0 | MANQUE 2 |
| Regelkreis · Frische | 4 | 1 | 0 | 1 | MANQUE 3 |
| Regelkreis · Fristen | 9 | 1 | 1 | 0 | MANQUE 8 |
| Regelkreis · Soll-Rang | 8 | 6 | 2 | 4 | MANQUE 2 |
| Regelkreis · Engpass | 3 | 1 | 1 | 0 | MANQUE 2 |
| Regelkreis · Kacheln | 7 | 6 | 2 | 4 | MANQUE 1 |
| Kette der Stunde · Kette | 2 | 1 | 0 | 1 | MANQUE 1 |
| Kette der Stunde · Glieder | 7 | 7 | 7 | 0 | OK |
| Kette der Stunde · Teilstufen | 3 | 1 | 1 | 0 | MANQUE 2 |
| Kette der Stunde · LV-Hülle | 3 | 3 | 1 | 2 | OK |
| Kette der Stunde · Baustellen/Schichten | 8 | 0 | 0 | 0 | MANQUE 8 |
| Kette der Stunde · Anzeigen | 3 | 2 | 1 | 1 | MANQUE 1 |
| Kette der Stunde · Wochenplan | 4 | 1 | 0 | 1 | MANQUE 3 |
| Bedingungen · Bedingungen | 15 | 9 | 9 | 0 | MANQUE 6 |
| Ausnahmen/Optionen · File | 3 | 2 | 1 | 1 | MANQUE 1 |
| Ausnahmen/Optionen · Zuordnung | 2 | 2 | 2 | 0 | OK |
| Ausnahmen/Optionen · Ausnahmen | 4 | 3 | 1 | 2 | MANQUE 1 |
| Ausnahmen/Optionen · Optionen | 5 | 2 | 2 | 0 | MANQUE 3 |
| Handlungsketten · Mechanik | 11 | 2 | 1 | 1 | MANQUE 9 |
| Handlungsketten · Ketten | 14 | 10 | 7 | 3 | MANQUE 4 |
| Handlungsketten · Schritte | 36 | 36 | 34 | 2 | OK |
| Josan-Netz · Struktur | 1 | 1 | 0 | 1 | OK |
| Josan-Netz · Funktionen | 19 | 18 | 10 | 8 | MANQUE 1 |
| Josan-Netz · Träger | 3 | 1 | 1 | 0 | MANQUE 2 |
| Josan-Netz · Aufgaben | 1 | 1 | 0 | 1 | OK |
| Josan-Netz · Signale | 60 | 49 | 48 | 1 | MANQUE 11 |
| Josan-Netz · Drähte | 4 | 0 | 0 | 0 | MANQUE 4 |
| Josan-Netz · Abläufe | 62 | 56 | 52 | 4 | MANQUE 6 |
| Josan-Netz · Lebendes | 15 | 3 | 1 | 2 | MANQUE 12 |
| Josan-Netz · Stufen | 7 | 2 | 2 | 0 | MANQUE 5 |
| Josan-Netz · Eskalation | 3 | 2 | 0 | 2 | MANQUE 1 |
| Josan-Netz · Einstellungen | 12 | 3 | 1 | 2 | MANQUE 9 |
| Josan-Netz · Blockaden | 3 | 3 | 1 | 2 | OK |
| Josan-Netz · Motor 15 min | 9 | 1 | 1 | 0 | MANQUE 8 |
| Josan-Netz · Rechnen | 15 | 3 | 0 | 3 | MANQUE 12 |
| Josan-Netz · Bildschirme | 19 | 2 | 0 | 2 | MANQUE 17 |
| Profile · Profile 15 | 15 | 15 | 4 | 11 | OK |
| Profile · Profile Terrain | 4 | 4 | 1 | 3 | OK |
| Profile · Zustände | 4 | 1 | 0 | 1 | MANQUE 3 |
| Profile · Vertretung | 5 | 2 | 2 | 0 | MANQUE 3 |
| Profile · Bildschirme | 5 | 1 | 0 | 1 | MANQUE 4 |
| Profile · Ziele | 53 | 48 | 35 | 13 | MANQUE 5 |
| Katalog & Verteilung · Katalog | 7 | 3 | 1 | 2 | MANQUE 4 |
| Katalog & Verteilung · Verteilung | 8 | 4 | 3 | 1 | MANQUE 4 |
| Katalog & Verteilung · 11 Regeln | 11 | 7 | 0 | 7 | MANQUE 4 |
| Autonomie · Stufen | 5 | 5 | 2 | 3 | OK |
| Autonomie · Skala | 5 | 3 | 2 | 1 | MANQUE 2 |
| Autonomie · Eine Hand | 2 | 1 | 1 | 0 | MANQUE 1 |
| Autonomie · Selbstständigkeit | 2 | 1 | 1 | 0 | MANQUE 1 |
| Autonomie · Autopilot | 10 | 4 | 1 | 3 | MANQUE 6 |
| Autonomie · Garde-fous | 3 | 0 | 0 | 0 | MANQUE 3 |
| Autonomie · Josan | 1 | 0 | 0 | 0 | MANQUE 1 |
| Regler · Seite | 6 | 3 | 0 | 3 | MANQUE 3 |
| Regler · 10 Reiter | 10 | 6 | 2 | 4 | MANQUE 4 |
| Regler · Stellschrauben | 3 | 0 | 0 | 0 | MANQUE 3 |
| Regler · Simulation | 18 | 10 | 1 | 9 | MANQUE 8 |
| Organe/Anschlüsse/Assistenten · 7 Organe | 8 | 7 | 0 | 7 | MANQUE 1 |
| Organe/Anschlüsse/Assistenten · Zeichen-Organe | 2 | 2 | 2 | 0 | OK |
| Organe/Anschlüsse/Assistenten · 7 Anschlüsse | 7 | 5 | 2 | 3 | MANQUE 2 |
| Organe/Anschlüsse/Assistenten · Nicht verbunden | 5 | 1 | 0 | 1 | MANQUE 4 |
| Organe/Anschlüsse/Assistenten · Gemeinsames | 1 | 1 | 1 | 0 | OK |
| Module · Module | 11 | 4 | 1 | 3 | MANQUE 7 |
| Module · 9 Bereiche | 9 | 9 | 9 | 0 | OK |
| Module · 67 Verhalten | 67 | 67 | 66 | 1 | OK |
| Schalter · Schalter | 6 | 4 | 1 | 3 | MANQUE 2 |
| Ebenen/Dimensionen/Phasen · Planspiel-Rahmen | 17 | 3 | 1 | 2 | MANQUE 14 |
| Ebenen/Dimensionen/Phasen · 12 Fähigkeiten | 12 | 7 | 0 | 7 | MANQUE 5 |
| Ebenen/Dimensionen/Phasen · Zeit | 8 | 4 | 1 | 3 | MANQUE 4 |
| Ebenen/Dimensionen/Phasen · Objekte (Plan C) | 11 | 3 | 0 | 3 | MANQUE 8 |
| Ebenen/Dimensionen/Phasen · Einheiten | 1 | 1 | 1 | 0 | OK |
| Ebenen/Dimensionen/Phasen · Rechte | 1 | 0 | 0 | 0 | MANQUE 1 |
| Ebenen/Dimensionen/Phasen · Bildschirme | 1 | 1 | 0 | 1 | OK |
| Ebenen/Dimensionen/Phasen · Messwahrheit | 1 | 1 | 0 | 1 | OK |
| Ebenen/Dimensionen/Phasen · Dimensionen SMART | 1 | 1 | 0 | 1 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (STI) | 23 | 23 | 23 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (SIM) | 7 | 7 | 7 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (VOR) | 4 | 4 | 4 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (SIM/SIN) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (HAN) | 10 | 10 | 10 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (SIN) | 28 | 28 | 28 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (SIN/STI) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (REG) | 4 | 4 | 4 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (GED) | 10 | 10 | 10 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (STI/GED) | 3 | 3 | 3 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (GED/HAN) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (VSL) | 18 | 18 | 18 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (STÖ/VSL) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (VOR/STI) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (VOR/VSL) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (SIM/VOR) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (VSL/SIN) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (SIN/VSL) | 1 | 1 | 1 | 0 | OK |
| Organe/Anschlüsse/Assistenten · Assistenten (STI/VOR) | 1 | 1 | 1 | 0 | OK |

## 4. Interactions de l'inventaire, par groupe (Drähte regroupés)

| Groupe | Attendu | Trouvé | État |
|---|---|---|---|
| Regelkreis: Soll-Abstieg | 15 | 9 | MANQUE 6 |
| Regelkreis: Ist-Messung | 16 | 11 | MANQUE 5 |
| Regelkreis: geschlossene Schleife (K ch. 2) | 7 | 3 | MANQUE 4 |
| Störung → … → Profil (Krankmeldung) | 24 | 9 | MANQUE 15 |
| Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt | 17 | 11 | MANQUE 6 |
| Vorsteuerung | 7 | 3 | MANQUE 4 |
| Beobachter · Totzeit · Frische | 10 | 6 | MANQUE 4 |
| Regelung (Schleife schließen) | 5 | 3 | MANQUE 2 |
| Fristen | 5 | 0 | MANQUE 5 |
| Profil, Kacheln, Tempo, Lernen | 8 | 3 | MANQUE 5 |
| Kette: Bedingungen, Ausnahmen, Module | 19 | 8 | MANQUE 11 |
| Handlungsketten | 19 | 12 | MANQUE 7 |
| Netz: Struktur | 17 | 1 | MANQUE 16 |
| Netz: Starten (134 startet) | 11 | 4 | MANQUE 7 |
| Netz: Melden, weitergeben, schließen | 9 | 0 | MANQUE 9 |
| Netz: Eskalation | 8 | 3 | MANQUE 5 |
| Netz: Steuern, sehen, messen, lernen | 29 | 4 | MANQUE 25 |
| Katalog → Profile (Verteilung) | 28 | 15 | MANQUE 13 |
| Abwesenheit → Vertretung / Träger | 6 | 2 | MANQUE 4 |
| Profilschleife: Ziel → Regel → Fakt → Ist | 8 | 0 | MANQUE 8 |
| Regler: Simulationen | 15 | 2 | MANQUE 13 |
| Autonomie → wer handelt | 14 | 5 | MANQUE 9 |
| Anschlüsse: Assistenten ↔ Schleife | 43 | 27 | MANQUE 16 |
| Module (Kap. 6): Wechselwirkungen in den Vierteln | 24 | 22 | MANQUE 2 |
| Ein Klick verbindet (Planspiel) | 7 | 2 | MANQUE 5 |
| Drähte (183) | 183 | 64 | MANQUE 119 |
| Starter (8, Server ohne Browser) | 8 | 5 | MANQUE 3 |
| Signal → Funktion (Register) | 38 | 38 | OK |
| Ablauf → Funktionen (Schritte) | 53 | 53 | OK |
| Ablauf → Glied/Bedingung (Zuordnung P §5) | 53 | 53 | OK |

## 5. Scénarios, hiérarchies, phases, mots

| Item | Attendu | Trouvé | État |
|---|---|---|---|
| S-001 Montag 05:40 — Sipo krank (Ledermuseum) — Abnahmetest in der Übungswel | 1 | « Montag 05:40 » | OK |
| S-002 Propagation 1 — Krankmeldung | 1 | « Warum? und harte Fälle · LN zu spät » | OK |
| S-003 Propagation 2 — Planänderung | 1 | « Die 8 Ereignisse » | OK |
| S-004 Propagation 3 — Neuer Auftrag (bereits angenommen, nie ‚können wir ihn | 1 | — | MANQUE |
| S-005 Propagation 4 — Baustellenende | 1 | « Montag 05:40 » | OK |
| S-006 Propagation 5 — Aufnahme einer neuen Person | 1 | — | MANQUE |
| S-007 Propagation 6 — Nachweis / TÜV / Führerschein läuft ab | 1 | « Die 8 Ereignisse » | OK |
| S-008 Propagation 7 — LN im Rücklauf abgelehnt | 1 | — | MANQUE |
| S-009 Propagation 8 — Arbeitsunfall (Alarm direkt oben bei der GF) | 1 | — | MANQUE |
| S-010 Kaskade Arbeitsunfall im Netz (Prod-Probe 28.11, schlimmster Fall) | 1 | — | MANQUE |
| S-011 Variante ohne Verwaltung | 1 | — | MANQUE |
| S-012 ‚Was wäre, wenn‘ des Netzes | 1 | — | MANQUE |
| S-013 Vertretung eines abwesenden Titulars | 1 | — | MANQUE |
| S-014 Eskalation einer verspäteten Etappe (tank_beleg_fehlt#1, Frist 2 T) | 1 | — | MANQUE |
| S-015 Frist im Regler ändern (Nachweis-Vorwarnung 30 → 45 T) | 1 | — | MANQUE |
| S-016 ‚Warum?‘ und harte Fälle | 1 | « Warum? und harte Fälle · LN zu spät » | OK |
| S-017 2. Testfall: neue Baustelle + 2 Ausfälle + Panne + fehlendes Bett (nur | 1 | — | MANQUE |
| S-018 LN fehlt | 1 | « Montag 16:00 → 17:00 » | OK |
| S-019 Störung melden: Sperrpause entfällt | 1 | — | MANQUE |
| S-020 Wochenplan ⟳ Zwilling | 1 | — | MANQUE |
| S-021 Kleine tägliche Flüsse | 1 | — | MANQUE |
| EB-01 Regelkreis-Zoom: 4 Geschwindigkeiten + langsame Schleife + Alarmkanal | 1 | 1 | OK |
| EB-02 Organisationsachse | 1 | 0 | MANQUE |
| EB-03 Blockaden-Leiter | 1 | 1 | OK |
| EB-04 Soll-Kaskade (Abstieg) und Abweichung (Aufstieg) | 1 | 0 | MANQUE |
| EB-05 Herkunft eines Soll (6 Ränge) | 1 | 0 | MANQUE |
| EB-06 Portées der Fristen/Schalter | 1 | 0 | MANQUE |
| EB-07 Autonomie: zwei Skalen übereinander | 1 | 0 | MANQUE |
| EB-08 Teilstufen eines Glieds (Beispiel LN, Glied 5) | 1 | 0 | MANQUE |
| EB-09 Autopilot-Domänen | 1 | 1 | OK |
| EB-10 Verteilungsebenen | 1 | 1 | OK |
| EB-11 Ansichten / Pläne / Schirme / Reife | 1 | 1 | OK |
| Phasen · chronologie | 11 | 9 | MANQUE 2 |
| Phasen · umsetzung | 8 | 8 | OK |
| Phasen · audit | 2 | 0 | MANQUE 2 |
| Phasen · korrektur | 15 | 15 | OK |
| Phasen · netz | 9 | 0 | MANQUE 9 |
| Phasen · planspiel | 5 | 0 | MANQUE 5 |
| Phasen · schicht | 19 | 7 | MANQUE 12 |
| Phasen · spaeter | 1 | 0 | MANQUE 1 |
| Mots obligatoires (pflicht) dans la page ou un info() | 30 | 21 | MANQUE 9 |
| Interdits / forme / règles (31) | — | — | à vérifier à l'œil |

## 6. Couche wechsel — interactions entre quartiers

Candidats : 165 · dessinés ici : 122 · déjà reliés par une autre couche (non redessinés) : 43 · un bout absent de la ville : 0.

| ww | Inventaire | Wechselwirkung | De → vers | État |
|---|---|---|---|---|
| ww.1 | I060 | Kettenschritt → Kompass | kette.abwesenheit → zw.tuerme | dessinée |
| ww.2 | I073 · I050 | Ablauf ergänzt Kette · Abwesenheit | abl.abwesenheit_ersatz → kette.abwesenheit | chez kette |
| ww.3 | I073 · I052 | Ablauf ergänzt Kette · Neuer Auftrag | abl.neue_baustelle → kette.neuer_auftrag | chez kette |
| ww.4 | I073 · I053 | Ablauf ergänzt Kette · Baustellenende | abl.baustellenende → kette.baustellenende | chez kette |
| ww.5 | I073 · I054 | Ablauf ergänzt Kette · Aufnahme | abl.neueinstellung → kette.aufnahme | chez kette |
| ww.6 | I073 · I055 | Ablauf ergänzt Kette · Audit-Probe | abl.audit_probe → kette.audit_probe | chez kette |
| ww.7 | I073 · I056 | Ablauf ergänzt Kette · Nachweis | abl.nachweis_ablauf → kette.erneuerung_nachweis | chez kette |
| ww.8 | I073 · I057 | Ablauf ergänzt Kette · TÜV | abl.fahrzeug → kette.erneuerung_tuev | chez netz |
| ww.9 | I073 · I058 | Ablauf ergänzt Kette · Führerschein | abl.fuehrerschein_kontrolle → kette.erneuerung_fuehrerschein | chez kette |
| ww.10 | I073 · I059 | Ablauf ergänzt Kette · Material | abl.material_qr → kette.erneuerung_material | chez netz |
| ww.11 | I077 | Vorschläge des Netzes → Geschäftsführung | zw.tuerme → prof.chefin | dessinée |
| ww.12 | I075 · I107 | Eskalation → Geschäftsführung | esk → prof.chefin, prof.teamleiter | dessinée |
| ww.13 | I013 · Z9 | Engpass ordnet die Abläufe | g3 → abl.wochenplan_bestaetigung | chez kette |
| ww.14 | I160 · P12 | Wirkung vor Speichern | mod.plan → bed.unterkunft, bed.fahrt, bed.material, bed.einweisung, lv | dessinée |
| ww.15 | I163 | Krankmeldung startet die Ersatz-Kette | mod.abwesenheiten → kette.abwesenheit | dessinée |
| ww.16 | I166 · Z3 | Problem im Chat → Störung | mod.msgs → rk.stoerung | dessinée |
| ww.17 | I170 | Unterweisung nicht gelesen → Eingewiesen rot | mod.schulungen → bed.einweisung | dessinée |
| ww.18 | I171 | Bautagebuch → Nachtrag | mod.berichte → prof.projektmanager | dessinée |
| ww.19 | I172 | Aufgabe aus einer Abweichung | mod.koord → rk.vergleich | dessinée |
| ww.20 | I174 · L14 | LV-Wächter → Nachtrag | lv → abl.nachtrag | dessinée |
| ww.21 | I174 | LN freigegeben → LN-Abruf-Vorschlag | g5 → prof.projektmanager | dessinée |
| ww.22 | I175 | Sicherungsplan → Vorplanung | mod.projekte → g2 | dessinée |
| ww.23 | I176 · I119 | Tankbeleg → Kraftstoff-Profil | mod.fuel → prof.kraftstoff | dessinée |
| ww.24 | I177 | Schaden → Fahrten neu | mod.fzereignis → bed.fahrt, bed.fahrzeug | dessinée |
| ww.25 | I178 | Material folgt dem Plan | mod.material → bed.material | dessinée |
| ww.26 | I179 | Unterkunft folgt dem Plan | mod.unterkunft → bed.unterkunft | dessinée |
| ww.27 | I180 | Eintritt → Aufnahme-Kette | mod.stamm → kette.aufnahme | dessinée |
| ww.28 | I181 | Dokument schließt die Anfrage | mod.datencenter → bed.person_regel | dessinée |
| ww.29 | I182 | Nichtkonformität ↔ Ursache | mod.abweichungen → g4 | dessinée |
| ww.30 | I143 | Erfahrung → Machbarkeit, Ketten | as.U4 → kette.neuer_auftrag | dessinée |
| ww.31 | I145 | Unterkunft, Fahrt, Material, LV → Planungsassistent | bed.unterkunft → as.P2 | dessinée |
| ww.32 | I148 · E140 | LN-Prüfscore, Postfach-Radar → Glied 5 | as.LN1 → g5 | chez kern |
| ww.33 | I150 | Befunde → Bedingungen | org.sinne → bed.fahrt, bed.unterkunft, bed.material, bed.kraftstoff | dessinée |
| ww.34 | P14 · E218 | Autopilot Planung | as.P14 → g2 | chez kern |
| ww.35 | I117 | Dauerauftrag bereitet vor | as.J12 → g5 | dessinée |
| ww.36 | I118 | LN-Versand montags 08:00 | as.LN5 → g5 | chez kern |
| ww.37 | I103 | Relais (Staffelstab) | as.J16 → prof.einsatzleiter | dessinée |
| ww.38 | I104 | Zuständig → wer erhält | as.J15 → prof.teamleiter | dessinée |
| ww.39 | I102 | Kompass verteilt | as.S1 → prof.einsatzleiter | dessinée |
| ww.40 | I102 | Band „Josan denkt mit“ verteilt | as.S3 → prof.einsatzleiter | dessinée |
| ww.41 | I102 · E164 | „Meine Schritte“ verteilt | mod.mein_zwilling → prof.einsatzleiter | dessinée |
| ww.42 | I102 | Netz-Motor verteilt | fn.einsatzleitung → prof.einsatzleiter | chez netz |
| ww.43 | I020 | Soll straffen oder ersetzen | rk.ziel → prof.chefin | dessinée |
| ww.44 | I030 | Rang 1 · Leitung setzt das Soll | prof.chefin → rk.ziel | dessinée |
| ww.45 | I031 | Rang 2 · Vertrag → Soll | lv → rk.ziel | dessinée |
| ww.46 | I032 | Rang 3 · Fristen → Soll | bed.person_regel → rk.ziel | dessinée |
| ww.47 | I010 | Vorsteuerung → Ersatz | rk.vorsteuerung → kette.abwesenheit | dessinée |
| ww.48 | I009 | Störung trifft Person in Regel | rk.stoerung → bed.person_regel | chez kette |
| ww.49 | I115 · E263 | Historie hebt die Stufe | auto.4 → prof.chefin | dessinée |
| ww.50 | I130 | Schicht → laufende Abläufe | bs.A → abl.wochenplan_bestaetigung | dessinée |
| ww.51 | I167 | Einreichen → Büro | prof.mitarbeiter → mod.abwesenheiten | dessinée |
| ww.52 | I169 | „Kann nicht mitfahren“ | prof.mitarbeiter → mod.fahrgemeinschaft | dessinée |
| ww.53 | I173 | Plan + Durchführung → LN | mod.ln → g5 | dessinée |
| ww.54 | I183 · I053 | Baustellenende → Lehren | kette.baustellenende → as.U4 | dessinée |
| ww.55 | I036 · I122 | Frist durchspielen | rk.ziel → g3 | chez kern |
| ww.56 | I099 | Regel 9 → Cockpit | kat.regel.9 → prof.cockpit | chez kern |
| ww.57 | I100 | Regel 10 · Terrain meldet ans Büro | prof.sakra → prof.lnb | dessinée |
| ww.1002 | I-0002 | steigt ab (gesamtAbgeleitet, Rang 4) | rk.ziel → g1 | chez kern |
| ww.1003 | I-0003 | Form des erlaubten Verlusts (Rang 6) | rk.ziel → g1 | chez kern |
| ww.1006 | I-0006 | plan_bestaetigt / ln_3t → Fristen (Rang 3) | soll.rang.3 → g3 | chez kern |
| ww.1008 | I-0008 | erster nicht leerer Rang gewinnt, … | soll.rang.1 → g1 | chez kern |
| ww.1014 | I-0014 | Ziel ohne frische Messung wird abgelehnt | g3 → rk.hebel | dessinée |
| ww.1021 | I-0021 | LV-Abrufe (Mengen), begrenzt durch Glied 5 | rk.beobachter → g7 | chez kern |
| ww.1049 | I-0049 | an das Glied gehängt, das er löst ; = … | sig.schicht_problem → g3 | dessinée |
| ww.1053 | I-0053 | Karte an das Profil (v-Profile) ; … | kat → ver.master.chefin | dessinée |
| ww.1061 | I-0061 | Stufen 60/30/7 T, Frist nachweis 30 T → … | stoer → sig.pflicht_vor_einsatz | dessinée |
| ww.1066 | I-0066 | Rückgaben · Ende Buchungen · letzte LN · … | stoer → bed.material | dessinée |
| ww.1067 | I-0067 | Akte + Nachweise · PSA · Einweisung · … | stoer.aufnahme → prof.verwaltung | chez kern |
| ww.1068 | I-0068 | Erneuerung · ab Datum nicht planbar | stoer → prof.verwaltung | dessinée |
| ww.1070 | I-0070 | GF: Alarm direkt · Fuhrpark+Verwaltung: … | rk.alarm → prof.fuhrpark | dessinée |
| ww.1072 | I-0072 | Sperrpause entfällt | rk.stoerung → prof.projektmanager | dessinée |
| ww.1073 | I-0073 | Panne | rk.stoerung → prof.fuhrpark | dessinée |
| ww.1077 | I-0077 | Ablauf gestartet | stoer → fn.fuhrpark_uebergabe | dessinée |
| ww.1078 | I-0078 | Ablauf gestartet | stoer.aufnahme → fn.personal_lohn | dessinée |
| ww.1079 | I-0079 | Ablauf + ‚Dokument anfordern automatisch‘ … | stoer → abl.nachweis_ablauf | dessinée |
| ww.1081 | I-0081 | schließt sich mit der Quelle oder wenn … | rk.vorsteuerung → ev.krank | dessinée |
| ww.1082 | I-0082 | Horizont 28 T (1–90): künftige blockierte … | bed.gleis → sig.pflicht_vor_einsatz | dessinée |
| ww.1089 | I-0089 | Schätzung + Spanne (geschätzt) | rk.beobachter → g4 | chez kern |
| ww.1091 | I-0091 | Plan bestätigt + Abrufe + Quote → … | rk.beobachter → g7 | chez kern |
| ww.1093 | I-0093 | geht NIE hinein (Filter ‚nicht gezählt‘) | rk.beobachter → luecke | dessinée |
| ww.1099 | I-0099 | neue Messung: kleiner → wirkt ; 0 → … | luecke → kat | dessinée |
| ww.1116 | I-0116 | REGEL_GLIED: Bedingungsregeln lösen Glied … | sig.pflicht_vor_einsatz → g2 | dessinée |
| ww.1117 | I-0117 | katalogWirkung: ein Bedingungs-Profil … | sig.pflicht_vor_einsatz → g4 | dessinée |
| ww.1118 | I-0118 | verschiedene Stunden (einmal gezählt) | sig.pflicht_vor_einsatz → zw.leitstand | dessinée |
| ww.1128 | I-0128 | beste Aktion (Zeile ≥ 3) läuft selbst: … | verh.band_handeln → g5 | dessinée |
| ww.1140 | I-0140 | Aufgabe → unterkunft_geprueft | kette.abwesenheit.5 → sig.unterkunft_fehlt | dessinée |
| ww.1145 | I-0145 | Frist in 30 T, die eine Schicht berührt → … | stoer → kette.erneuerung_nachweis | dessinée |
| ww.1146 | I-0146 | Etappe 2: EL sichert die Schichten | kette.erneuerung_nachweis → sig.pflicht_vor_einsatz | dessinée |
| ww.1147 | I-0147 | Baustelle → Glied 1 ; posten_eroeffnen → … | kette.neuer_auftrag → sig.material_nicht_bereit | dessinée |
| ww.1149 | I-0149 | konto_einladen löscht konto_fehlt ; … | kette.aufnahme → aus.17 | dessinée |
| ww.1160 | I-0160 | bleibt ein NAME, nie geroutet | sig.abwesenheit_offen → g6 | dessinée |
| ww.1172 | I-0172 | antrag_neu + Art → Starter Server | kette.erneuerung_nachweis → auf.verwaltung.1 | dessinée |
| ww.1179 | I-0179 | Annehmen der GF → bestehender Start → … | weiche.projekt_altlasten_steuer → rk.alarm | dessinée |
| ww.1193 | I-0193 | Stufe 4 Geschäftsführung (+5 WT) | esk → rk.alarm | dessinée |
| ww.1205 | I-0205 | fliegende Karte ‚Wartet auf dich‘ → … | weiche.projekt_altlasten_steuer → rk.alarm | dessinée |
| ww.1207 | I-0207 | gefiltert: GF alles, EL Planung, … | blk → rk.alarm | dessinée |
| ww.1221 | I-0221 | Vorschlag des Netzes in Schicht-Stunden … | verh.aushang_vor_schicht → rk.hebel | dessinée |
| ww.1222 | I-0222 | Zuordnung Ablauf → Glied / Bedingung … | auf.verwaltung.1 → g1 | dessinée |
| ww.1227 | I-0227 | profile[] je Berechnung | kat → prof.teamleiter | dessinée |
| ww.1228 | I-0228 | Zeile ‚cockpit‘ entfaltet sich in 15 … | prof.cockpit → rk.alarm | dessinée |
| ww.1229 | I-0229 | geht an die vom Fakt betroffene Person | kat → prof.mitarbeiter | dessinée |
| ww.1233 | I-0233 | Ereignis warnt auf einen Schlag die … | stoer.krank → bed.unterkunft | chez kern |
| ww.1238 | I-0238 | verteilungNeuLesen sofort, sonst 5 Min. | kat → ev.krank | dessinée |
| ww.1241 | I-0241 | Stunden, Abwesenheit, Geld eines MA → … | kat.regel.3 → g6 | dessinée |
| ww.1252 | I-0252 | Antrag (Urlaub, Vorschuss, Krank) → … | prof.mitarbeiter → rk.alarm | dessinée |
| ww.1253 | I-0253 | Delegation: ‚Fakt: Delegieren / … | prof.teamleiter → auf.einsatzleitung.2 | dessinée |
| ww.1256 | I-0256 | Zeilen gehen für den Tag zur Vertretung … | kat.regel.11 → prof.teamleiter | dessinée |
| ww.1278 | I-0278 | ≤ 3 Einstellungen je Profil | zw.regler → ver.master.chefin | dessinée |
| ww.1284 | I-0284 | der Zwilling meldet | lv → rk.alarm | dessinée |
| ww.1296 | I-0296 | LN-Versand jeden Montag 08:00 (+ volle … | as.LN5 → g5 | chez kern |
| ww.1298 | I-0298 | Fakten dieses Browsers (≤ 1/Min., wenn … | zw.kompass → ev.krank | dessinée |
| ww.1299 | I-0299 | Fakt → Titular-Profil(e), Vertretung, nur … | kat → ver.master.chefin | dessinée |
| ww.1300 | I-0300 | lesen die File | as.VW8 → ev.krank | dessinée |
| ww.1301 | I-0301 | ln_pruefscore → File (lnb, qm), nicht in … | as.LN1 → ev.krank | dessinée |
| ww.1302 | I-0302 | ln_fehlt → Verlust Glied 5 (Optionen ‚LN … | as.LN2 → g5 | chez kern |
| ww.1303 | I-0303 | lohn_pruefung (geschützt): Typ + Rolle, … | as.L1 → ev.krank | dessinée |
| ww.1304 | I-0304 | kraftstoff_plausibilitaet → File ; NICHT … | as.KS1 → ev.krank | dessinée |
| ww.1305 | I-0305 | fahrgemeinschaft_problem (Personen × 8 … | as.FG4 → ev.krank | dessinée |
| ww.1306 | I-0306 | unterkunft_fehlt (× 8 Std. geschätzt) → … | as.U2 → sig.unterkunft_fehlt | dessinée |
| ww.1307 | I-0307 | unterkunft_leerstand → File | as.U3 → ev.krank | dessinée |
| ww.1308 | I-0308 | bestand_niedrig → Bedingung Material … | as.M1 → sig.material_nicht_bereit | dessinée |
| ww.1309 | I-0309 | statistik_massnahme → File (0 Std.) | as.ST3 → ev.krank | dessinée |
| ww.1310 | I-0310 | Notation (Zahlen) → File (EL) | as.NO1 → ev.krank | dessinée |
| ww.1311 | I-0311 | besetzung_abweichung → File (Rollen × … | as.PR2 → ev.krank | dessinée |
| ww.1312 | I-0312 | planung_funktion_offen / … | as.P2 → ev.krank | dessinée |
| ww.1313 | I-0313 | lv_alarm → Glied 7 + Rang-Achse LV | rk.alarm → g7 | dessinée |
| ww.1314 | I-0314 | Pflichten nicht gedeckt → File (nicht … | as.VW4 → ev.krank | dessinée |
| ww.1317 | I-0317 | Soll der Abdeckung (Glied 2) | g1 → as.P2 | dessinée |
| ww.1318 | I-0318 | Plan gesendet → sie rechnen neu … | as.P13 → verh.fuhrpark_plan | dessinée |
| ww.1319 | I-0319 | Unterkunft/FG sehen den VORGESCHLAGENEN … | g2 → as.FG1 | dessinée |
| ww.1331 | I-0331 | Antwort mit Kette, Bedingungen, Engpass | g1 → as.J3 | dessinée |
| ww.1339 | I-0339 | Etappe … | as.Z14 → prof.teamleiter | dessinée |
| ww.1342 | I-0342 | Antwortgewohnheiten → riskante … | verh.bestaetigung_risiko → g3 | dessinée |
| ww.1343 | I-0343 | geplant vs festgestellt → nur … | verh.durchfuehrung_abgleich → g4 | dessinée |
| ww.1346 | I-0346 | Plan ↔ Check-in ↔ LN ↔ gemeldete Stunden … | verh.zeitbefund_abgleich → g6 | dessinée |
| ww.1348 | I-0348 | Einreichen (Krank/Urlaub/Unfall) → sieht, … | prof.mitarbeiter → rk.alarm | dessinée |
| ww.1349 | I-0349 | MA-Nachweise: vor Ablauf gewarnt + … | as.VW1 → prof.mitarbeiter | dessinée |
| ww.1352 | I-0352 | Bautagebuch Behinderung → Projekt … | as.PJ3 → g1 | chez kern |
| ww.1353 | I-0353 | Aufgabe aus einer Abweichung → zur … | as.T3 → sig.kette_schritt_wartet | dessinée |
| ww.1354 | I-0354 | Plan + Durchführung → LN vorbereitet → … | verh.ln_vorbereitet_geprueft → g5 | dessinée |
| ww.1355 | I-0355 | LV-Wächter 25 % → lv_alarm → (L14) … | rk.alarm → fn.ln_ausgang | dessinée |
| ww.1356 | I-0356 | SiPla-PDF → Bedarf … | as.PR1 → g2 | dessinée |
| ww.1361 | I-0361 | Eintritt → Aufnahme-Kette ; Austritt → … | verh.stamm_nachweis_ein_austritt → kette.aufnahme | dessinée |
| ww.1364 | I-0364 | Lehre geschlossen → kehrt zurück, wenn … | as.Z15 → verh.material_bestand | dessinée |
| ww.1565 | I-0565 | Signal ln_abgelehnt landet bei der … | stoer.ln_abgelehnt → fn.ln_ausgang | dessinée |
| ww.1604 | I-0604 | Ablauf speist dieses Glied / diese … | abl.altfall_klaerung → g1 | chez kette |
| ww.1607 | I-0607 | 1:ln_ausgang(3 WT) | kette.audit_probe → fn.ln_ausgang | dessinée |
| ww.1612 | I-0612 | Ablauf speist dieses Glied / diese … | abl.ausschreibung_angebot → g1 | chez kette |
| ww.1616 | I-0616 | Ablauf speist dieses Glied / diese … | fn.fuhrpark_uebergabe → g4 | dessinée |
| ww.1618 | I-0618 | Ablauf speist dieses Glied / diese … | fn.bilanz_eingang → g7 | dessinée |
| ww.1620 | I-0620 | Ablauf speist dieses Glied / diese … | abl.einsatz_zur_rechnung → g7 | chez kette |
| ww.1634 | I-0634 | Ablauf speist dieses Glied / diese … | fn.material_logistik → g7 | dessinée |
| ww.1648 | I-0648 | Ablauf speist dieses Glied / diese … | abl.monatsabschluss_lohn → g6 | chez kette |
| ww.1650 | I-0650 | Ablauf speist dieses Glied / diese … | fn.ln_ausgang → g1 | dessinée |
| ww.1660 | I-0660 | Ablauf speist dieses Glied / diese … | abl.problem_baustelle → g4 | chez kette |
| ww.1662 | I-0662 | Ablauf speist dieses Glied / diese … | abl.projekt_controlling → g1 | chez kette |
| ww.1664 | I-0664 | Ablauf speist dieses Glied / diese … | abl.projekt_wochenstatus → g1 | chez kette |
| ww.1670 | I-0670 | Ablauf speist dieses Glied / diese … | abl.qualitaet_baustelle → g4 | chez kette |
| ww.1672 | I-0672 | Ablauf speist dieses Glied / diese … | abl.rechnung_verfolgung → g7 | chez kette |
| ww.1674 | I-0674 | Ablauf speist dieses Glied / diese … | abl.schicht_tausch → g2 | chez kette |
| ww.1678 | I-0678 | Ablauf speist dieses Glied / diese … | abl.steuer_finanzamt → g7 | chez kette |
| ww.1680 | I-0680 | Ablauf speist dieses Glied / diese … | abl.storno_ausgangsrechnung → g7 | chez kette |
| ww.1700 | I-0700 | Ablauf speist dieses Glied / diese … | abl.urlaub_antrag → g2 | chez kette |
| ww.1704 | I-0704 | Ablauf speist dieses Glied / diese … | fn.personal_lohn → g6 | dessinée |
| ww.1706 | I-0706 | Ablauf speist dieses Glied / diese … | abl.wochenplan_bestaetigung → g3 | chez kette |

## 7. Manques, par couche (avec suggestion)

### kern — 150 point(s)

- élément E-0003 « Soll je Bedingung (0 Std. blockiert erlaubt oder Wert der Leitung bedingung:<k>) » (Soll ; dessin prévu : Grüne Soll-Marke an jeder Schranke der Unterstation)
- élément E-0004 « Soll je Profil (soll_h, budget_h) » (Soll ; dessin prévu : Goldener Faden vom Gleis-Soll zum Stellwerk des Profils)
- élément E-0005 « Soll-Kaskade Monat → Projekt/Woche → Profil/Tag → Schicht/Stunde » (Soll ; dessin prévu : Soll fällt von Gleis zu Gleis der 4 Geschwindigkeiten)
- élément E-0006 « Soll-Gesten: Übernehmen · Abgeleiteten Wert nehmen · Ersetzen · enger stellen » (Soll ; dessin prévu : Hand der Leitung dreht das Zifferblatt)
- élément E-0007 « Soll-Bewertung: erreichbar · gehalten → Vorschlag enger (+2 Pkt) · nie erreicht (8 Wo.) » (Soll ; dessin prévu : Pfeil ‚enger‘ und Stempel ‚nie erreicht‘ am Schild)
- élément E-0011 « Strecke = Unternehmen (Josan GmbH) » (Soll ; dessin prévu : Die ganze Stadt ist die Regelstrecke)
- élément E-0015 « Gewicht der Profile (Verlust + Blockade über Soll / Summe) · ‚Dein Gewicht in der Gesamtsc » (Abweichung ; dessin prévu : Waagen am Turm, eine je Profil)
- élément E-0018 « Exakte Summe aller Abweichungen in Stunden über alle Ebenen » (Abweichung ; dessin prévu : Gepunktete Sammelleitung vom Profil zum Gesamtgraben)
- élément E-0019 « Drill · Warum? · Faden · Effekt (Glied → Projekt → Profil → Aktion) » (Abweichung ; dessin prévu : Lupe auf jeder Gare, roter Faden zum Objekt)
- élément E-0021 « Ist (gemessen, nie eingetippt) » (Ist ; dessin prévu : Volles Licht auf dem Bahnsteig)
- élément E-0022 « Weg einer Schicht je Glied: ja · offen · nein · null » (Ist ; dessin prévu : Ein Wagen mit 8 Lichtpunkten, den man verfolgen kann)
- élément E-0023 « Messzustände: gemessen · noch nicht erfasst · nicht gemessen · nicht gelesen · ohne Quelle » (Ist ; dessin prévu : Voll / schraffiert orange / grau / grau gepunktet / transparent)
- élément E-0029 « ZIEL_HEBEL (Hebel je Ziel) + ‚ohne Hebel wird kein Ziel gesetzt‘ » (Hebel ; dessin prévu : Hebel hängt am Ziel-Zifferblatt)
- élément E-0030 « GLIED_VIEW (Hebel je Glied): 1 projekte · 2 plan · 3 unbest · 4 durchfuehrung · 5 ln · 6 l » (Hebel ; dessin prévu : Weiche von jeder Gare zum Modul-Viertel)
- élément E-0031 « QUER-Wirkung je Domäne (hilft / belastet) » (Hebel ; dessin prévu : Grüne/rote Pfeile von der Option zu den Gares)
- élément E-0033 « Eine Hand, die exakt das Simulierte ausführt » (Hebel ; dessin prévu : Gepunktete goldene Hand zwischen Probebahnhof und Gleis)
- élément E-0038 « Krankmeldung (geschützt, nie Motiv, nie Name) » (Störungen ; dessin prévu : Blauer Blitz auf das Haus des Mitarbeiters)
- élément E-0039 « Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘, gehasht) » (Störungen ; dessin prévu : Blitz trifft eine Schicht, sie wird rot)
- élément E-0041 « Planänderung (nach ‚Plan senden‘ ; ‚Planen ist still — senden ist dein Klick‘) » (Störungen ; dessin prévu : Blitz aus dem Pfiff ‚Plan senden‘ zu 5 Depots)
- élément E-0042 « Ereignis Neuer Auftrag (bereits angenommen) » (Störungen ; dessin prévu : Blitz auf Gare 1)
- élément E-0046 « Ereignis LN abgelehnt (Rücklauf) » (Störungen ; dessin prévu : Blitz auf Gare 5)
- élément E-0049 « Sperrpause-Änderung automatisch erkannt (ohne Geste) » (Störungen ; dessin prévu : Gepunkteter Blitz)
- élément E-0053 « Vorausblick: abdeckung4Wochen · ablaufGegenPlan · lvBisEnde · ungewoehnlich » (Vorsteuerung ; dessin prévu : Leuchtturm auf dem Hügel, Strahl vor den Zug, transparent)
- élément E-0054 « Prognose ‚vom Fakt zur Prognose‘ + zwilling_vorausblick_fakten (< 5 Wochen: zu_wenig_verla » (Vorsteuerung ; dessin prévu : Transparenter Strahl)
- élément E-0055 « Antizipation: was Autopiloten (Planung, Ressourcen, Geld) und Netz-Motor schon gestartet h » (Vorsteuerung ; dessin prévu : Blau gepunktete Abzweigung vor dem Turm (Konzept-Ergänzung))
- élément E-0057 « Optimierung (Fähigkeit 8): bester Ersatz + Fahrt + Bett + Fahrzeug » (Vorsteuerung ; dessin prévu : Gepunktetes leeres Feld)
- élément E-0062 « Pauschale 8 Std. je Fall ‚geschätzt‘ (20 Regeln ; entfällt unter fix:stundenkette_wahrheit » (Beobachter ; dessin prévu : Transparente Lichter hinter der Schranke)
- élément E-0066 « ‚Tempo des Regelkreises‘ / TotzeitKlar (‚älteste wartet 79,5 Tage — über Grenze (3 Tage)‘) » (Totzeit ; dessin prévu : Uhr wird rot, Faden zum Fernrohr)
- élément E-0067 « Totzeit je Geschwindigkeit (Wochen · 7–14 T · 1–3 T · Minuten) » (Totzeit ; dessin prévu : Gepunktete Uhren auf den 4 Gleisen)
- élément E-0069 « Frische der Profilschleife 30 Min.: frisch · veraltet · stumm (‚Quelle antwortet nicht‘) · » (Frische ; dessin prévu : Durchgestrichener Lautsprecher bei stummer Quelle)
- élément E-0070 « Alter der Ausnahmen: seit heute / seit gestern / seit n Tagen (warn ≥ 3) » (Frische ; dessin prévu : Kreidezahl am Wagen)
- élément E-0071 « Neulesen: File alle 2 Min. · Echtzeit-Broadcast ‚zwilling‘ (500 ms) · Fristen 10 Min. » (Frische ; dessin prévu : Welle vom Abfahrtstafel zu allen Posten)
- élément E-0072 « Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnung, veraltet) × 3 Por » (Fristen ; dessin prévu : Einstellbare Uhren mit 3 Rasten)
- élément E-0073 « Ziel-Fristen: entscheidung_2t 2 WT · blockiert_2t 2 T · plan_bestaetigt 2 T · abwesenheit_ » (Fristen ; dessin prévu : Uhren an den Gares)
- élément E-0074 « Vorwarnung abfahrt 72 Std. (Dringlichkeit vor Schichtbeginn) » (Fristen ; dessin prévu : Uhr an der Schranke)
- élément E-0075 « Netz-Relance erinnerung 1 · vertretung 2 · leitung 3 · gf 5 WT ; aufgabe_eskalation 24 Std » (Fristen ; dessin prévu : Treppe aus 4 Glocken)
- élément E-0076 « nachweis 30 T · nachtrag 14 T · veraltet/messung 24 Std. » (Fristen ; dessin prévu : Uhren)
- élément E-0078 « Frist-Rejeu vor dem Speichern: FristDurchspielen, FristRejeu, zwilling_hebel_rejeu (28 T)  » (Fristen ; dessin prévu : Geisterzüge der letzten 4 Wochen)
- élément E-0079 « Fristen aus Dokumenten (Nachweis, TÜV, Vertrag): nicht regelbar, nur Vorlauf der Warnung » (Fristen ; dessin prévu : Fest verschraubte Uhr)
- élément E-0080 « Konzept-Beispiele: AU fehlt 3/7/14 T · Ablauf veraltet 30 T · Ersatz bestätigen 2 Std. » (Fristen ; dessin prévu : Halb gepunktete Uhren)
- élément E-0087 « gedeckelt: Soll eines Glieds ≤ Soll des vorigen » (Soll-Rang ; dessin prévu : Kleine Kette zwischen Nachbarschildern)
- élément E-0088 « HERKUNFT der Ablauf-Ziele: von der Leitung · aus dem Verlauf · Ausgangswert · aus dem Abla » (Soll-Rang ; dessin prévu : Etikett am Ziel)
- élément E-0090 « Held-Satz: ‚„X“ liegt am weitesten unter seinem Soll: − n Std.‘ / ‚Die Kette hält: keine S » (Engpass ; dessin prévu : Großes Banner über der Linie)
- élément E-0091 « Knappe Ressource zuerst geschützt (qualifizierte Sakra) » (Engpass ; dessin prévu : Gepunkteter Schutzschild)
- élément E-0092 « Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) » (Kacheln ; dessin prévu : Große Glasfront des Turms)
- élément E-0146 « Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, betroffen, anzahl, vera » (File ; dessin prévu : Fähnchen auf der Abfahrtstafel)
- élément E-0151 « ausnahmenDeckel = max(beauftragt, geplant) — ‚höchstens die Stunden der Woche‘ » (Ausnahmen ; dessin prévu : Zeichen ≤ am Wagen)
- élément E-0153 « Optionen: 2–3 echte Türen ; 1. = ‚Jetzt lösen‘ (Tür des Kompass) ; sonst ‚In die Aufgabenl » (Optionen ; dessin prévu : 2–3 Fahrkarten an jedem Wagen)
- élément E-0156 « Wirkung einer Option (direkt / bedingungen / quer) — ‚Wirkt auf Geplant, Durchgeführt · be » (Optionen ; dessin prévu : Grüne/rote Pfeile von der Karte)
- élément E-0157 « Autonomie-Meldung: Option des Zwillings gewählt = ausgefuehrt, andere = korrigiert » (Optionen ; dessin prévu : Stempel auf der Karte, Zähler an der Zeile)
- élément E-0539 « 11 Felder: id, d, m, b, e, fr, a (Auslöser), h, art, v (Zielprofile), eig » (Katalog ; dessin prévu : volles Licht)
- élément E-0540 « 91 Zeilen eig (‚von der Inhaberin gewählt‘ ; 64/91 richtig, 79/91 auf ein Profil genau) ·  » (Katalog ; dessin prévu : 91 Wagen mit Krone)
- élément E-0542 « 77 Quell-Module (m) ; am meisten: notifications 146 · tagesbericht 74 · kraftstoff 65 · ln » (Katalog ; dessin prévu : volles Licht)
- élément E-0543 « Anker (zwilling_anker): 46 Regeln · 53 Modelle · 36 Ketten-Schritte (+12 ohne Schritt) · 7 » (Katalog ; dessin prévu : Eingangsgleise des Rangierbahnhofs)
- élément E-0546 « zwilling_katalog_verlauf (zeile / vertretung ; vorher, nachher, Grund, von_profil) » (Verteilung ; dessin prévu : volles Licht)
- élément E-0548 « Verteilungsregel 2: Anderswo betroffene Profile (Material für LN, Unterkunft bei Planänder » (11 Regeln ; dessin prévu : Weichenhebel im Rangierbahnhof)
- élément E-0552 « Verteilungsregel 6: Administrator (System + Organisation Koordination) » (11 Regeln ; dessin prévu : Weichenhebel im Rangierbahnhof)
- élément E-0556 « Verteilungsregel 10: Terrain (MA/Sakra behalten ihre Akte ; Gemeldetes geht ins Büro) » (11 Regeln ; dessin prévu : Weichenhebel im Rangierbahnhof)
- élément E-0557 « Verteilungsregel 11: Vertretung (Titular abwesend → Vertretung für den Zeitraum, dann zurü » (11 Regeln ; dessin prévu : Weichenhebel im Rangierbahnhof)
- élément E-0558 « 4 Verteilmechanismen nebeneinander: Kompass · Band ‚Josan denkt mit‘ · ‚Meine Schritte‘ (f » (Verteilung ; dessin prévu : 4 parallele Kartenbahnen in 4 Farben (nicht verschmolzen))
- élément E-0560 « Rückbau der alten Karten (Etappe 8) » (Verteilung ; dessin prévu : Gepunktet)
- élément E-0562 « Geschützter Fakt (Paie, Abwesenheit) → nur seine Titulare » (Verteilung ; dessin prévu : Versiegelte graue Karte)
- élément E-0569 « Netz 0–3 → eine Skala: 0 Aus → 1 · 1 Vorschlagen → 2 · 2 Auto mit Einspruch → 4 · 3 Auto → » (Skala ; dessin prévu : Doppelte Legende 1–5 ↔ 0–3)
- élément E-0572 « Verlauf nötig (28 T): Stufe 3 = ≥ 10 Ausführungen, ≤ 10 % korrigiert ; Stufe 4 = ≥ 30, ≤ 5 » (Skala ; dessin prévu : Treppe 1→4 an der Zeile)
- élément E-0575 « Netz-Auto-Geste, deren Zeile nicht Stufe 4 ist → fällt auf ‚wartet auf Ja‘ zurück » (Eine Hand ; dessin prévu : Hand zieht sich zurück, Karte fliegt)
- élément E-0576 « Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 ; Lohn immer 1 ; 10  » (Selbstständigkeit ; dessin prévu : Großer Schieber am GF-Stellwerk)
- élément E-0578 « Autopilot-Leser: ‚alles läuft von allein, außer der Lohn‘ — autopilot_stufe(d) ≥ 4 handelt » (Autopilot ; dessin prévu : Depotchef)
- élément E-0579 « Autopilot-Domäne netz: Netz (Abläufe ≥ 4) » (Autopilot ; dessin prévu : Goldene Hand im Viertel)
- élément E-0580 « Autopilot-Domäne plan: Planung (‚Heute automatisch erledigt: n‘ ; Tausch bleibt menschlich » (Autopilot ; dessin prévu : Goldene Hand im Viertel)
- élément E-0581 « Autopilot-Domäne terrain: Terrain (Eskalation an die GF) » (Autopilot ; dessin prévu : Goldene Hand im Viertel)
- élément E-0584 « Autopilot-Domäne res: Ressourcen (FG-Analyse, nach 24 Std. Einspruch) » (Autopilot ; dessin prévu : Goldene Hand im Viertel)
- élément E-0586 « Autopilot-Domäne komm: Kommunikation (‚was heute von allein lief‘) » (Autopilot ; dessin prévu : Goldene Hand im Viertel)
- élément E-0588 « 6 Garde-fous Stufe 1 max.: Entscheidungen über eine Person · Paie · Unterschriften · was z » (Garde-fous ; dessin prévu : Schlösser)
- élément E-0589 « Lexoffice nie automatisch, auf keiner Stufe » (Garde-fous ; dessin prévu : Rotes Schloss am Kabel nach Lexoffice)
- élément E-0590 « Startverteilung Netz (Q-A 30.11): Stufe 3 für Erinnerungen und beobachtete Schlüsse, 2 für » (Garde-fous ; dessin prévu : volles Licht)
- élément E-0591 « 18 Josan-Aufträge (plan-schreiben, ersatz-suchen, verfuegbarkeit-fragen, ln-vorbereiten, m » (Josan ; dessin prévu : Kran Josans (Hand grau → golden je nach Zeile))
- élément E-0594 « Reiter Glieder (bremst am meisten ; Ist vs Soll, Erreichbar, Stellschrauben GLIED_PARAMETE » (10 Reiter ; dessin prévu : Fenster im Regler-Turm)
- élément E-0595 « Reiter Fristen (5 Arten × 3 Portées × 3 Einheiten ; Durchspielen vor Speichern) » (10 Reiter ; dessin prévu : Fenster im Regler-Turm)
- élément E-0597 « Reiter Vergleich (6 Sorten, A / B nebeneinander, Urteil, Heute/A/B) » (10 Reiter ; dessin prévu : Fenster im Regler-Turm)
- élément E-0598 « Reiter Selbstständigkeit (Verteilung auf 5 Stufen ; ‚Für Fachleute: jede Zeile einzeln‘) » (10 Reiter ; dessin prévu : Fenster im Regler-Turm)
- élément E-0604 « SollZiele (Soll je Regelkreis: zugelassene Fälle, Startwert 0 ; 8 Bedingungen in Std./Woch » (Seite ; dessin prévu : volles Licht)
- élément E-0605 « Erweitert (5 Netz-Karten: Signal-Regler, Kanal, Eskalation, Funktion, Schritt-Steuerung) » (Seite ; dessin prévu : volles Licht)
- élément E-0607 « Refus in Klartext (55000 ‚Der Regler ist gerade ausgeschaltet.‘, 23P01, 42501, PT409, 0A00 » (Seite ; dessin prévu : volles Licht)
- élément E-0608 « GLIED_PARAMETER: 2 ← Dringlichkeit 72 Std., Plan 2 T vorher bestätigt · 3 ← plan_bestaetig » (Stellschrauben ; dessin prévu : Drehräder an jeder Gare)
- élément E-0609 « ‚wirkt auf‘ (Pearson ≥ 0,5 auf ≥ 4 gemeinsamen Wochen, sonst ‚angenommen‘) — ‚hängt zusamm » (Stellschrauben ; dessin prévu : Kabel zu den nachgelagerten Gares, Dicke = Korrelation, transparent we)
- élément E-0610 « Querwirkung gemessen (Übertragungsrate Glied g → j) » (Stellschrauben ; dessin prévu : volles Licht)
- élément E-0612 « Simulationssorte: Personal fällt aus (‚drei Sipo krank‘) » (Simulation ; dessin prévu : Gleis im Probebahnhof)
- élément E-0617 « Simulationssorte: Machbarkeit der Woche » (Simulation ; dessin prévu : Gleis im Probebahnhof)
- élément E-0619 « Simulationssorte: Neue Baustelle (‚übernehmen‘ öffnet ‚Neues Projekt‘) » (Simulation ; dessin prévu : Gleis im Probebahnhof)
- élément E-0621 « Szenario (zwilling_szenario: speichern → Entwurf / Training → annehmen / übernehmen / verw » (Simulation ; dessin prévu : volles Licht)
- élément E-0624 « Hebel-Rejeu (28 T) · Woche nachspielen » (Simulation ; dessin prévu : Geisterzüge)
- élément E-0625 « Durchspielen: Zeitschieber zeichnet die Kette Woche für Woche neu (4 Wochen), alt vs neu » (Simulation ; dessin prévu : Zwei Geisterzüge)
- élément E-0626 « Knopf der bestehenden Geste erscheint, wenn das Ergebnis passt (Frist einstellen, Vertretu » (Simulation ; dessin prévu : Knopf neben der Simulation)
- élément E-0628 « ‚Übernehmen‘ = exakt das Simulierte » (Simulation ; dessin prévu : Halb gepunktet)
- élément E-0638 « ~90 Bausteine (Konzept, Familien) / 184 Zeilen (Inventar 6, jeder sichtbare Baustein) » (7 Organe ; dessin prévu : volles Licht)
- élément E-0640 « Anschluss 2: Alle Sinne schreiben ein (Fakt trägt stunden, geschaetzt) » (7 Anschlüsse ; dessin prévu : Brücke voll + Teil gepunktet)
- élément E-0643 « Anschluss 5: Eine Hand (eine Autonomieskala) » (7 Anschlüsse ; dessin prévu : Brücke/Kabel voll)
- élément E-0646 « Zwei Welten noch sichtbar: Netz-Leitstand neben Zwilling-Leitstand ; Ziele Tagesbericht/La » (Nicht verbunden ; dessin prévu : Zweiter kleiner Turm mit Passerelle)
- élément E-0648 « Simulatoren abseits: Fachfragen Simulieren/Vergleichen, Planungsassistent Was wäre wenn/Ve » (Nicht verbunden ; dessin prévu : Kleine gepunktete Maquetten)
- élément E-0649 « Publizierte Fakten außerhalb der Stunden der Kette: Plausibilität, FG-Probleme, Leerstand, » (Nicht verbunden ; dessin prévu : Graues Licht zum Turm)
- élément E-0650 « Isolierte Assistenten in ihrem Modul (Klärung, Büro-Plausi, Vormonatsvergleich, LN-Optimie » (Nicht verbunden ; dessin prévu : Häuser mit gepunktetem Kabel)
- interaction I-0007 « Median der 4 besten von 12 Wochen (Rang 5) + ‚erreichbar‘ » (Regelkreis: Soll-Abstieg) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0011 « ‚alle Bedingungen in Ordnung‘ → 0 Std. blockiert erlaubt » (Regelkreis: Soll-Abstieg) — bout(s) introuvable(s) : E-0003
- interaction I-0012 « Monat (Std.) → Projekt/Woche → Profil/Tag → Schicht/Stunde (‚wie viele Schichten » (Regelkreis: Soll-Abstieg) — bout(s) introuvable(s) : E-0005
- interaction I-0034 « handeln (menschliche Geste oder Motor, je nach Stufe) » (Regelkreis: geschlossene Schleife (K ch. 2)) — bout(s) introuvable(s) : E-0011
- interaction I-0035 « Ereignisse der Module (Plan, Bestätigung, Durchführung, LN, Ist-Zeit, Dokumente, » (Regelkreis: geschlossene Schleife (K ch. 2)) — bout(s) introuvable(s) : E-0011, E-0021
- interaction I-0038 « Abweichung jedes Profils steigt in Std. zur Gesamtabweichung » (Regelkreis: geschlossene Schleife (K ch. 2)) — bout(s) introuvable(s) : E-0004, E-0018
- interaction I-0040 « Abwesenheit auf bestätigter Schicht → ‚noch unsicher‘ + Fakt Ausfall (gehasht, o » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0038, E-0039
- interaction I-0041 « unqualifizierte Abwesenheit → ‚Abwesenheit ungeklärt‘ (geschützt) » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0038
- interaction I-0050 « nach Regel gruppiert, Stunden im Spiel » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0146
- interaction I-0051 « 2–3 Optionen, jede eine Katalogzeile » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0153
- interaction I-0052 « nach Wirkung auf die Schleife sortiert (Engpass ×2, Last −½) » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0153, E-0156
- interaction I-0054 « 3 Ersatzleute sortiert, bestätigte Schichten unberührt » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0039
- interaction I-0059 « Ereignis geht in die Historie (nie gelöscht) → Vorausblick-Fakten » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0054
- interaction I-0083 « macht einen Fakt ‚dringend‘ (Sortierung) » (Vorsteuerung) — bout(s) introuvable(s) : E-0074
- interaction I-0086 « Störung → Regler → Handlung, bevor das Ist abweicht » (Vorsteuerung) — bout(s) introuvable(s) : E-0038, E-0055
- interaction I-0092 « echte Messung ersetzt die Schätzung » (Beobachter · Totzeit · Frische) — bout(s) introuvable(s) : E-0021
- interaction I-0096 « ‚seit n Tagen‘ (warn ≥ 3) » (Beobachter · Totzeit · Frische) — bout(s) introuvable(s) : E-0070
- interaction I-0101 « Spur (zwilling_regler_verlauf + logEreignis) » (Regelung (Schleife schließen)) — bout(s) introuvable(s) : E-0072, E-0006, E-0576
- interaction I-0105 « Variante auf 4 Wochen / 28 T gespielt → ‚n von m zu spät · x % fristgerecht‘ » (Fristen) — bout(s) introuvable(s) : E-0072, E-0078
- … et 30 de plus (voir pruefung.json)

### kette — 66 point(s)

- élément E-0100 « KetteKopf (Fries mit Pfeilen oben im Leitstand, in Prod) » (Kette ; dessin prévu : Kopf der Linie im Turm)
- élément E-0109 « LN-Fakten (Prüfscore, Postfach-Radar): warum Stunden nicht nachgewiesen sind » (Teilstufen ; dessin prévu : Zettel am Postamt)
- élément E-0110 « Implizite Teilstufen: Schicht geplant → versendet → bestätigt → durchgeführt ; Zeitbefund- » (Teilstufen ; dessin prévu : Feine Striche zwischen den Gares)
- élément E-0114 « Baustelle / Projekt mit LV-Positionen (je Baustelle: ja, offen, −Verlust) » (Baustellen/Schichten ; dessin prévu : Quartier-Bahnhof je Baustelle)
- élément E-0115 « Schicht (1 Schicht = net/60 Std., Weg 1..7) » (Baustellen/Schichten ; dessin prévu : Wagen mit goldenen Lichtern)
- élément E-0116 « Ist · noch nicht erfasst · Verlust · Soll (Legende je Glied) » (Baustellen/Schichten ; dessin prévu : Voll / schraffiert / fällt in den Graben / goldener Strich)
- élément E-0117 « Kachel ‚Angekommen‘ (bis „Nachgewiesen“ · 87 %) » (Baustellen/Schichten ; dessin prévu : Zähler am Ende der Linie)
- élément E-0118 « Zeitraum / Stand (‚KW 49–50 · 07.12.–15.12.2026‘, ‚Stand 08:14 Uhr‘, Bedingungen ‚KW 51 –  » (Baustellen/Schichten ; dessin prévu : Bahnhofsuhr)
- élément E-0119 « Pfeile zwischen Gliedern mit Verlust + Ursache (‚− 12 Std. seit Bestätigt‘) » (Baustellen/Schichten ; dessin prévu : Zahl auf der Böschung über dem Graben)
- élément E-0120 « Bilanz-Schluss: hält · Nachtrag nötig (Toleranz 5 %) + Deckel Std./Woche » (Baustellen/Schichten ; dessin prévu : Rückkabel vom Wasserturm zur Gare 1, grün/rot)
- élément E-0121 « Automatische Korrektur des Plans durch die Bilanz » (Baustellen/Schichten ; dessin prévu : Gepunktete Rückleitung zum Plan)
- élément E-0122 « Kette-Reste-Karte (Ampeln #15, Vertrag #26, LN-Schritte #30, Quelle/Stand #54) » (Anzeigen ; dessin prévu : Schild unter der Linie im Turm)
- élément E-0126 « ⟳ (ein Tag eines Kastens) » (Wochenplan ; dessin prévu : Kleine Blase um ein Feld)
- élément E-0127 « ⟳ Zwilling aktiv · N stumm (keine Benachrichtigung bis fertig) » (Wochenplan ; dessin prévu : Glocken stumm in der Blase)
- élément E-0128 « ✓ Zwilling fertig — ‚N Person(en) benachrichtigt — nur was sich geändert hat‘ » (Wochenplan ; dessin prévu : Blase platzt, Karten nur an geänderte Personen)
- élément E-0138 « Zustände: blockiert (Std.) · Fälle (ohne Stundenbezug) · in Ordnung · nicht gemessen (‚Kei » (Bedingungen ; dessin prévu : Schranke unten rot / Ampel orange mit Zähler / grün / gepunktet)
- élément E-0139 « faktTrifft — ‚dieser Fakt blockiert diese Schicht‘ (sid ; Baustelle+Tag(+Person) ; betroff » (Bedingungen ; dessin prévu : Blauer Faden vom Fakt zu den Lichtern der Schicht)
- élément E-0140 « Stunden einmal: eine Schicht von 2 Bedingungen blockiert = 8 Std., nicht 16 » (Bedingungen ; dessin prévu : Ein Wagen, zwei Schranken (Doppelschloss))
- élément E-0141 « ‚Geprüft an N geplanten Schichten (KW…)‘ · ‚nächste 4 Wochen‘ » (Bedingungen ; dessin prévu : Zählschild an der 28-Tage-Schiene)
- élément E-0142 « Verwaltungs-Bedingungen ohne Stunden: Tankbelege an Lexoffice, Rechte, Datenqualität » (Bedingungen ; dessin prévu : Graue Nebengleise)
- élément E-0143 « System: fehlende Rechte · Kraftstoff: ‚Tankgeld-Anfrage blockiert‘ ohne genannte Schicht » (Bedingungen ; dessin prévu : Gepunktete Schranken)
- élément E-0158 « Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, vorbedingungen, bedi » (Mechanik ; dessin prévu : Zug = Dossier, Wagen = Schritt)
- élément E-0160 « Freigabe protokolliert (von, Rolle, am, Rang) — ‚Ohne ausdrückliches Ja wird dieser Schrit » (Mechanik ; dessin prévu : Schranke ‚wartet auf Ja‘ vor jedem Wagen ; Ja = Lochung)
- élément E-0161 « SCHRITT_STAND: offen · zu_genehmigen · erledigt · fehlgeschlagen · blockiert » (Mechanik ; dessin prévu : Farbe des Wagens)
- élément E-0162 « KETTE_STAND: vorbereitet · teilweise · erledigt · abgebrochen ; Abbrechen / Schritt wieder » (Mechanik ; dessin prévu : Farbe der Lok)
- élément E-0163 « SCHRITT_REFUS: ohne_freigabe, falsche_rolle, vorbedingung_offen, basis_veraendert, vorgaen » (Mechanik ; dessin prévu : Rotes Schild am Wagen)
- élément E-0164 « Unumkehrbare Tore (Nachricht, Version, Kunde, Einladung) — ‚eine gesendete Nachricht und e » (Mechanik ; dessin prévu : Tor mit rotem Schloss)
- élément E-0165 « dossierAbschluss: Dossier zu nur, wenn jeder bedingungCode beobachtet wahr ist (nicht gele » (Mechanik ; dessin prévu : Fragezeichen bis Licht zurückkommt)
- élément E-0167 « Kette veraltet (> 30 T ohne Bewegung, Liste nur lesen) » (Mechanik ; dessin prévu : Abgestellter grauer Zug)
- élément E-0168 « Gemeinsames Ja (SAMMEL_JA_ERLAUBT = false) » (Mechanik ; dessin prévu : Gepunkteter Sammelknopf)
- élément E-0170 « Garde-fous abwesenheit: ① Bestätigung des Abwesenden geht nicht über ② Unterschriften nich » (Ketten ; dessin prévu : Mauer zwischen Zug und Tresor Gare 6 ‚keine Lohnfolge‘)
- élément E-0171 « Ersatz abgelehnt → nächster Kandidat » (Ketten ; dessin prévu : Weiche zum nächsten Kandidaten)
- élément E-0181 « Erneuerung-Vorschläge (ein Dokument, das in 30 T abläuft, schlägt seine Kette vor) » (Ketten ; dessin prévu : Fahrplan-Aushang)
- élément E-0182 « Konzept-Ketten ohne ketteDefinition: LN abgelehnt im Rücklauf · Arbeitsunfall · Planänderu » (Ketten ; dessin prévu : Gepunktete Züge)
- élément E-0472 « Ziel-Zustände: erreicht · Abweichung · nicht gemessen · noch nicht messbar (nie ‚erreicht‘ » (Zustände ; dessin prévu : Ampel grün / rot / grau / gepunktet)
- élément E-0473 « SCHWELLEN (‚im Takt‘ vs verspätet) » (Zustände ; dessin prévu : volles Licht)
- élément E-0474 « 3 Aktionen max., nach freigegebenen Stunden — ‚Jetzt zuerst‘ » (Zustände ; dessin prévu : 3 Jetons am Stellwerk)
- élément E-0476 « Vertretung-Vorschlag: master→chefin, chefin→teamleiter, teamleiter↔einsatzleiter, statisti » (Vertretung ; dessin prévu : Gepunktete Bypässe ‚Vorschlag‘)
- élément E-0477 « Träger / Hauptprofil: (a) Konten der Inhaberin → (b) Hauptprofil drole → (c) Nebenprofile  » (Vertretung ; dessin prévu : Silhouetten im Stellwerk)
- élément E-0479 « Titulare in der Regler-Matrix (zwilling_regler_titulare) » (Vertretung ; dessin prévu : volles Licht)
- élément E-0481 « Mein Regelkreis (Meine Ziele, Zustand, Glied/Bedingung, Stunden, ‚Jetzt zuerst‘) » (Bildschirme ; dessin prévu : Fenster des Profils)
- élément E-0482 « ZwillingAccueil (‚Dein Gewicht in der Gesamtschleife‘ + ‚Was bei dir liegt‘) » (Bildschirme ; dessin prévu : Großes Begrüßungsschild)
- élément E-0483 « MaZwilling (Bande ‚Heute‘: nächste Schicht, eine nächste Aktion, Meine Schicht, Meine Aufg » (Bildschirme ; dessin prévu : Wartehäuschen an jeder Tram-Haltestelle)
- élément E-0484 « StimmeGesamt (Josan-Knopf auf Schirmen ohne Bande) » (Bildschirme ; dessin prévu : Kiosk)
- élément E-0488 « Ziel chefin.notenpunkte — ‚Jeder Notenpunkt aus Fakten binnen 2 Werktagen entschieden (auc » (Ziele ; dessin prévu : Kleine Ampel am Stellwerk)
- élément E-0503 « Ziel lohn.au_3t — ‚Keine fehlende AU nach 3 Tagen (Gesundheitsdaten nicht gelesen)‘ (Ist:  » (Ziele ; dessin prévu : Kleine Ampel am Stellwerk)
- élément E-0504 « Ziel lohn.vorschuss_2t — ‚Vorschüsse binnen 2 Werktagen‘ (Ist: Vorschuss-Anträge) » (Ziele ; dessin prévu : Kleine Ampel am Stellwerk)
- élément E-0536 « Zielzahl: 47 Startziele + 7 EXTRA_ZIELE + 2 Trennungen (hier 51 eindeutige ids) » (Ziele ; dessin prévu : volles Licht)
- élément E-0537 « 15 Server-Messungen zwilling_messung_q_* (Ziele außerhalb der File: au_3t, vorschuss, scha » (Ziele ; dessin prévu : volles Licht)
- interaction I-0028 « erklärt offen/nein (Prüfscore, ln_fehlt), ohne das Ist zu ändern » (Regelkreis: Ist-Messung) — bout(s) introuvable(s) : E-0109
- interaction I-0037 « ‚Nachtrag nötig‘ + Deckel Std./Woche für die nächsten Wochen (angezeigt, nicht g » (Regelkreis: geschlossene Schleife (K ch. 2)) — bout(s) introuvable(s) : E-0120
- interaction I-0045 « blockiert die Schicht(en) » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0139, E-0115
- interaction I-0046 « geplante Stunden einmal gezählt → ‚blockiert n Std.‘ » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0115
- interaction I-0047 « ungedeckt in der Vergangenheit → Verlust (nicht geplant / unbestätigt / nicht du » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0115
- interaction I-0133 « Diff vorher/nachher: nur geänderte Zellen mit gesendetem Plan → Glocke ; Bestäti » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0128
- interaction I-0138 « Absage → nächster Kandidat » (Handlungsketten) — bout(s) introuvable(s) : E-0171
- interaction I-0142 « zugewiesene Etappe wird Aufgabe / Kompass-Fakt des Trägers (Art ‚antwort‘) → Mei » (Handlungsketten) — bout(s) introuvable(s) : E-0158
- interaction I-0144 « nie eine Lohnfolge (Garde-fou ③) » (Handlungsketten) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0150 « Stichprobe, Lücken schließen (Datencenter), Nachweis-Paket ; Verwaltungsbedingun » (Handlungsketten) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0151 « Kette > 30 T ohne Bewegung gelistet, nur lesen » (Handlungsketten) — bout(s) introuvable(s) : E-0167
- interaction I-0258 « Nachbar des Fachs vorgeschlagen (‚Vorschlag‘) → eine Geste → zwilling_vertretung » (Abwesenheit → Vertretung / Träger) — bout(s) introuvable(s) : E-0476
- interaction I-0265 « 15 Server-Messungen → Ziele außerhalb der File ; Minimalgeste schließt eine Mess » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0537, E-0536
- interaction I-0268 « alle erreicht → ‚Alles erledigt — dein Glied hält.‘ (sonst nie) » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0472
- interaction I-0333 « Kette des MA → Band + Tiroir » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0483
- scénario S-013 « Vertretung eines abwesenden Titulars » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })
- scénario S-020 « Wochenplan ⟳ Zwilling » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })


### netz — 153 point(s)

- élément E-0238 « Abteilungen (rollen-tragend): master, lnb, einsatzleiter, lohn, verwaltung, material, qm,  » (Funktionen ; dessin prévu : 9 Viertel + Brachland)
- élément E-0239 « Titular (haupt) einer Funktion » (Träger ; dessin prévu : Silhouette auf dem Bahnsteig)
- élément E-0240 « Vertretung D1 je Funktion (Rang 1..n, ‚Kann nicht vertreten‘) + Übergabe » (Träger ; dessin prévu : Nummerierte Silhouetten hinter dem Vorsteher ; durchgestrichen = kann )
- élément E-0243 « Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) — 33 zugeordnet · 5 ohne » (Signale ; dessin prévu : 46 benannte Signaltürme)
- élément E-0244 « Leben eines Signals: neu → in_arbeit → erledigt / verworfen (mit Motiv) ; id <typ>:<objekt » (Signale ; dessin prévu : Farbe des Turmlichts)
- élément E-0291 « Server-Signale adac_laeuft_ab, miete_ende (Tick) » (Signale ; dessin prévu : Zwei kleine Türme mit ‚?‘)
- élément E-0292 « Kanal-Dubletten (Glocke, TodoEcke, Material, Postfach) — 17 Paare, ‚Auch gemeldet‘ eingekl » (Signale ; dessin prévu : Doppelte Glocke eingeklappt)
- élément E-0294 « 12 Familien → Kanäle (Glocke, File/Kompass, Tagesbericht, TodoEcke, Postfach, Radar …) ; e » (Signale ; dessin prévu : volles Licht)
- élément E-0295 « Auslöser (Schutz-Klassen): 46 Regeln + ~77 Glocken-Typen + D2-Fakten + Kalender + Kette +  » (Signale ; dessin prévu : Kleine Säulen auf den Bahnsteigen)
- élément E-0296 « Quellen-Sorten: regel · glocke · ereignis · frist · kalender · kette · ende · schritt » (Signale ; dessin prévu : 8 Säulenformen)
- élément E-0297 « Glocken-Typen als Auslöser (77 Drähte glocke:) » (Signale ; dessin prévu : Kleine Glocken-Säulen)
- élément E-0298 « Kalender: wöchentlich / monatlich / Quartal / halbjährlich / jährlich (1. Werktag RP) — 10 » (Signale ; dessin prévu : Zifferblatt-Säulen)
- élément E-0299 « Ereignisse D2 (Server-Fakten nach Gruppe: fuhrpark, rechnung, verwaltung, projektierung, p » (Signale ; dessin prévu : D2-Kästen)
- élément E-0302 « VORRAT (Regel → Funktion → Aufgabe) + Wochenvorrat ‚Vorschläge aus dem Cockpit‘ » (Signale ; dessin prévu : Verteilerkasten)
- élément E-0303 « Drähte (Verbindungen) — startet 134 · meldet 41 · beendet 8 ; Quellen glocke 77 · ende 24  » (Drähte ; dessin prévu : 183 Weichengleise : grün = startet, fein = meldet zu einem Bahnsteig, )
- élément E-0304 « Entscheidungen D1 der Inhaberin: 160 Verbindungen (149 ‚ja / Stufe 1‘, 11 ‚ja / Stufe 0‘ P » (Drähte ; dessin prévu : Haken an jedem Gleis)
- élément E-0305 « 9 Verbindungen von der Inhaberin am 30.11 eingeschaltet (welche: in der App lesen) » (Drähte ; dessin prévu : Die übrigen gepunktet / ‚Vorschlag‘)
- élément E-0306 « Konzept-Verbindungen N §12: startet L1–L19 (+22 erzeugte Signale), meldet M1–M18, Fristen  » (Drähte ; dessin prévu : halb gefüllt)
- élément E-0361 « Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) » (Abläufe ; dessin prévu : 251 Bahnsteige)
- élément E-0362 « Anker Schritt → Aufgabe (aufgabe_id, Titel, Ähnlichkeit ≥ 0,5/0,75) — 81/227 sicher am 28. » (Abläufe ; dessin prévu : Nicht verankerte Bahnsteige gepunktet)
- élément E-0363 « Teil (parallele Teile einer Etappe je Profil) » (Abläufe ; dessin prévu : Gegabelter Bahnsteig, ‚?‘)
- élément E-0364 « Profil-Empfänger (Etappe an ein PROFIL ; erster schließt ; leeres Profil → GF) » (Abläufe ; dessin prévu : Karte an ein ganzes Stellwerk)
- élément E-0365 « Fusion Q-F Modell ↔ Kette: 27 Zeilen (8 mit Kette, 19 ‚ohne Kette‘) » (Abläufe ; dessin prévu : U-Bahn unter verschmolzenen Linien ; 19 gepunktet)
- élément E-0366 « Endbedingungen ENDE_FAKT: 12 Glocke (Client) / 21 Server » (Abläufe ; dessin prévu : Goldene Sensoren an den Bahnsteigen)
- élément E-0369 « Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erledigt · abgebrochen » (Lebendes ; dessin prévu : Zug, beleuchteter Kopfwagen = laufende Etappe)
- élément E-0370 « Schritt-Aufgabe (todo kette:<dossier>:folge_<nr>) — offen · erledigt · storniert · ‚wartet » (Lebendes ; dessin prévu : Karte am Bahnsteig)
- élément E-0371 « Vorgang (vom Motor verfolgte Etappe) — offen / geschlossen (erledigt, fakt_da, signal_weg, » (Lebendes ; dessin prévu : volles Licht)
- élément E-0372 « Aktion des Motors: starten / schliessen / weitergeben / erinnern — vorgeschlagen, wartet,  » (Lebendes ; dessin prévu : Goldene Hand bei ausgefuehrt)
- élément E-0374 « Lage des Durchlaufs (Glocken, Dossiers, Kadenzen, D2-Fakten) — aus / nichts / neu » (Lebendes ; dessin prévu : volles Licht)
- élément E-0376 « Glocke netz_motor (eine je Geste und Empfänger ; erlischt, wenn der Fakt weg ist) » (Lebendes ; dessin prévu : volles Licht)
- élément E-0377 « Auftrag GF → Funktion (Frist, Quittung): offen → übernommen → erledigt » (Lebendes ; dessin prévu : Fliegende Karte mit Siegel GF)
- élément E-0378 « Josan im Tagesbericht (Auftragsbuch → Zeilen am Abend vorgeschlagen) » (Lebendes ; dessin prévu : halb gefüllt)
- élément E-0380 « Frist D5 (wiederkehrend je Aufgabe: monatlich, wöchentlich, Quartal) — fällig / erledigt » (Lebendes ; dessin prévu : Kalender-Säule)
- élément E-0381 « Aufgabe-Eskalation (Koordination): 24 Std. ohne Antwort → Absender + GF (kritisch) » (Lebendes ; dessin prévu : halb gefüllt)
- élément E-0382 « Lern-Vorschlag Tagesbericht G3 (Text 3 Tage / 28 wiederholt → feste Aufgabe) » (Lebendes ; dessin prévu : Buch ohne Faden (isoliert))
- élément E-0383 « ‚Das Netz lernt‘ (Frist = Median ≥ 5 Fälle, Eskalationsstufen, verschiebbare Etappe → Entw » (Lebendes ; dessin prévu : Archivregal)
- élément E-0384 « Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 Automatisch ; ‚Alle » (Stufen ; dessin prévu : Hebel 0–3 am Pult)
- élément E-0385 « STUFE_FREIGEGEBEN = 1 (Kern/edge schlägt nur vor ; der Server-Motor ehrt 2/3) » (Stufen ; dessin prévu : volles Licht)
- élément E-0386 « SCHUTZ (Kern): paie → 0 · person → 2 · geld → 1 · kunde → 1 · unumkehrbar → 1 » (Stufen ; dessin prévu : Schlösser an den Gleisen)
- élément E-0388 « Schutz-Klassen (art, element → paie/plan/person/signatur/kunde/geld/unumkehrbar/frei + md5 » (Stufen ; dessin prévu : volles Licht)
- élément E-0390 « Motor-Einstellungen: testmodus, einspruch_stunden 24, stufe_max 3, Stufen {erinnerung 1, v » (Stufen ; dessin prévu : Regler am Depot)
- élément E-0392 « Geschützte Etappe (paie, geld, kunde …): nur Erinnerung und Leitung » (Eskalation ; dessin prévu : Stufen 2 und 4 zugemauert)
- élément E-0394 « Signal-Schwelle (Wartezeit 0–168 Std. vor Autostart) » (Einstellungen ; dessin prévu : volles Licht)
- élément E-0396 « Signal-Kanal: Glocke / Digest (7 Uhr) / still + Ruhezeiten ; Eskalation ≥ 3 klingelt immer » (Einstellungen ; dessin prévu : halb gefüllt)
- élément E-0397 « Höchstlast je Funktion (n Etappen-Starts je Werktag) » (Einstellungen ; dessin prévu : halb gefüllt)
- élément E-0398 « Schritt-Steuerung (Reihenfolge, Klasse, Endbedingung, Automatik je Geste) » (Einstellungen ; dessin prévu : halb gefüllt)
- élément E-0400 « Steuerung (Zentrale): Entwurf + Motiv → Simulieren (4 Wochen) → Übernehmen → Versionen → Z » (Einstellungen ; dessin prévu : Pult der Zentrale)
- élément E-0401 « Testmodus / Echtbetrieb (alles simuliert vs echt) » (Einstellungen ; dessin prévu : Schlüssel am Pult)
- élément E-0402 « Pause ‚fragt vorher‘ (⏸ Deckel 1, ▶ stellt wieder her) » (Einstellungen ; dessin prévu : Pausenknopf)
- élément E-0403 « Verteilung / Entlastung Einsatzleitung (18 feste Träger-Wechsel ; Profil-Verteilung v2/v3) » (Einstellungen ; dessin prévu : halb gefüllt)
- élément E-0404 « Mindest-Frist / Vorgänger (ein Dossier im Vorsprung eskaliert nicht) » (Einstellungen ; dessin prévu : halb gefüllt)
- élément E-0409 « Edge netz-vorschlaege (liest Lage + D2 + Karte → netzLauf → Vorschläge) alle 15 Min. (pg_n » (Motor 15 min ; dessin prévu : Lichtpuls alle 15 Min. durchs Netz)
- élément E-0410 « netz_motor_ticken ⓐ Start ⓑ beobachten ⓒ beobachtet schließen ⓓ verschwundenen Vorschlag s » (Motor 15 min ; dessin prévu : Herzschlag des Depots)
- élément E-0411 « netz_motor_ausfuehren (Geste ausführen ; RELAIS zum Träger des Tages der nächsten Etappe) » (Motor 15 min ; dessin prévu : Goldene Hand übergibt den Stab)
- élément E-0412 « netz_motor_stufe / netz_motor_schutz (effektive Stufe, Garde-fous Server) » (Motor 15 min ; dessin prévu : volles Licht)
- élément E-0413 « netz_motor_fakt_da (true / false / null — nie bei null schließen) » (Motor 15 min ; dessin prévu : volles Licht)
- élément E-0415 « Benachbarte Crons: zwilling-kette-woche-mahnen (6:23 Werktage), smart-dauerauftraege, tage » (Motor 15 min ; dessin prévu : Kleine Uhren am Depot)
- élément E-0416 « 6 Gesten des Motors: Ablauf starten · automatische Gesten · Endbedingung beobachten · Rela » (Motor 15 min ; dessin prévu : Goldene Hände am Zug)
- élément E-0417 « Migrationen Netz/Zwilling/Tagesbericht-G (~153, davon ~110 *_netz_*) » (Motor 15 min ; dessin prévu : volles Licht)
- élément E-0419 « netzPruefen — 12 Befunde (nicht_gelesen, schritt_funktion_fehlt, signal_funktion_fehlt, si » (Rechnen ; dessin prévu : volles Licht)
- élément E-0420 « verdrahten (Signal folgt seiner Aufgabe = Träger des TAGES ; 11 DRAHT_BEFUND ; FNV-Fingera » (Rechnen ; dessin prévu : volles Licht)
- élément E-0421 « verdrahtungDiff (was hat sich bewegt) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0422 « stufeVon (Einstellung ↓ SCHUTZ ↓ STUFE_FREIGEGEBEN, mit Gründen) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0423 « reaktion (für EINEN Fakt: melden / starten / beenden ; nie 2 Abläufe für dasselbe Objekt) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0424 « draehteMitEntscheidung (vorgeschlagen ∧ ja = geltend ; verwaist) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0425 « netzLauf (ein Edge-Lauf: Lage → Vorschläge Stufe ≤ 1) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0426 « netzStand (Stand jedes Dossiers + Last je Funktion {offen, ueberfaellig, wartet}) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0427 « simuliereSignal (datierte Kaskade, Tiefe 6, ausfall, unter, kapazitaet → zeitlinie, blocki » (Rechnen ; dessin prévu : Geisterzug mit Datum)
- élément E-0428 « ausfallWirkung (fehlt die Funktion: blockierende Etappe je Ablauf + Anzahl dahinter) » (Rechnen ; dessin prévu : Linie erstarrt hinter dem Blitz)
- élément E-0429 « ausfuehrendeKette (Ablauf → ausführende Kette) » (Rechnen ; dessin prévu : volles Licht)
- élément E-0431 « Messung des Netzes (echte Dauer je Etappe/Funktion, Anteil pünktlich, Engpässe, automatisc » (Rechnen ; dessin prévu : Pulsierende Gare (Funktion))
- élément E-0433 « NetzCockpit (Tagesberichte · Team): Wartet auf dich, Läuft gerade, Probleme ; ‚Lohn entsch » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0434 « CockpitFuenf ‚Einstellungen des Netzes‘ (5 Karten) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0435 « NetzLeitstand (Ampeln, 4 Motive, 5 Ebenen, Messungen 90 T) + Cockpit/Profil-Verteilung » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0436 « NetzVorschlaege (Annehmen / Verwerfen) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0437 « NetzLeitung (Ausführen / Ablehnen / Nicht mehr verfolgen) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0438 « NetzVerbindungen (183 Verbindungen: Ja / Nein / Zurücknehmen) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0439 « NetzSteuerung (Zentrale) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0440 « NetzSchutzEinstufung / -Liste » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0441 « NetzRegelTest » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0442 « NetzSchrittErledigt (‚Erledigt‘ des Trägers) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0443 « NetzQvLesen / NetzCockpitLesen » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0444 « MeineAblaufSchritte (Mein Tagesbericht) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0445 « AblaufVerwaltung / QeAnlegen » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0447 « AblaeufeNeu (Reiter ‚Entscheidungen & Abläufe‘) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0449 « Fristen, LernVorschlaege, Signale (Tagesbericht) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0450 « netzBerichtDruck (Bericht des Netzes drucken) » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0451 « Kopfzeile der Ablauf-Ansicht: Läuft gerade · Wartet auf dich · Probleme · Der Zwilling mac » (Bildschirme ; dessin prévu : Haus/Schalter im Netz-Viertel)
- élément E-0662 « MODUL_KARTE 72 Schirme in 9 Bereichen: Planung 9 · Abläufe & Koordination 4 · LN & Projekt » (Module ; dessin prévu : volles Licht)
- élément E-0663 « 4 Paie-Schirme schutz:‚lohn‘ — ‚Nur der Fortschritt… Keine Rechnung, kein Lohnbetrag.‘ » (Module ; dessin prévu : Geschlossene Fensterläden)
- élément E-0664 « 10 Schirme öffnen einen Simulator (‚Was wäre wenn? — im Planungsassistenten‘ / ‚— im Netz‘ » (Module ; dessin prévu : volles Licht)
- élément E-0665 « Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, beste Aktion, ‚Was h » (Module ; dessin prévu : Leuchtband an jeder Fassade)
- élément E-0666 « 6 Gesten auf jedem Punkt: Band · Wirkung vor Speichern · Sortierung nach Wirkung · ‚Warum? » (Module ; dessin prévu : 6 Knöpfe an jeder Fassade)
- élément E-0670 « Außerhalb des Bildes: Navigation, Hülle, Suche, Tutorials, Geräte-Rechte » (Module ; dessin prévu : volles Licht)
- élément E-0738 « Was nicht existiert, erscheint nirgends (keine Rechnungsmahnung, keine externe Buchhaltung » (Module ; dessin prévu : volles Licht)
- élément E-0739 « Schalter-Manifest: 1019 vom Code gelesene Schlüssel (PE nennt 1017) » (Schalter ; dessin prévu : Schalttafel im Keller des Turms ; Schicht ‚Schalter‘ (an = voller Punk)
- élément E-0743 « Regel: jeder Schlüssel AUS = App von gestern, nur ‚an‘ schaltet ein ; keine Liste der in P » (Schalter ; dessin prévu : Kleiner Schalter an jedem Element (P(clé)))
- interaction I-0129 « Satz Kap. 6 ‚fait‘ nur wenn alle Verhalten codiert + montiert + Schlüssel an, so » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0665
- interaction I-0153 « gehört zu » (Netz: Struktur) — bout(s) introuvable(s) : E-0238
- interaction I-0154 « trägt (KANTE.TRAEGT) » (Netz: Struktur) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0155 « Regel D1 (Titular anwesend → kleinster Rang) » (Netz: Struktur) — bout(s) introuvable(s) : E-0239, E-0240
- interaction I-0158 « führt (VORRAT-Routing) » (Netz: Struktur) — bout(s) introuvable(s) : E-0243
- interaction I-0159 « folgt seiner AUFGABE → Funktion von HEUTE ; Befund signal_umgezogen » (Netz: Struktur) — bout(s) introuvable(s) : E-0243
- interaction I-0161 « Schritt n → getragen von Funktion » (Netz: Struktur) — bout(s) introuvable(s) : E-0361
- interaction I-0162 « Anker fest/titel/vorschlag → Aufgabe » (Netz: Struktur) — bout(s) introuvable(s) : E-0361, E-0362
- interaction I-0163 « meldet ABGELEITET (gleiche Aufgabe) » (Netz: Struktur) — bout(s) introuvable(s) : E-0243, E-0361
- interaction I-0164 « ergänzt / Fusion Q-F (Kettenschritt ↔ Etappe) » (Netz: Struktur) — bout(s) introuvable(s) : E-0365
- interaction I-0165 « verdoppelt (17 Paare) → ‚Auch gemeldet‘ » (Netz: Struktur) — bout(s) introuvable(s) : E-0292, E-0243
- interaction I-0166 « ja/nein + Stufe → geltend » (Netz: Struktur) — bout(s) introuvable(s) : E-0304, E-0303
- interaction I-0167 « deckelt die Stufe » (Netz: Struktur) — bout(s) introuvable(s) : E-0388, E-0384
- interaction I-0170 « Regel → startet (23 Drähte, Vorschlag wenn die File läuft) » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0243
- interaction I-0171 « Glocke (Typ + Objekt) → startet (77) » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0297
- interaction I-0174 « Kalender → startet (10), 1. Werktag » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0298
- interaction I-0176 « offene Etappe → Unter-Ablauf (U01–U17) ; Ende des Unter-Ablaufs → Mutter ‚erledi » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0361
- interaction I-0178 « ein Ablauf je Objekt (nie zweimal derselbe) » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0423
- interaction I-0180 « Stufe ≥ 2 nach Schwelle und Einspruch 24 Std. ; Stufe 3 sofort → Start durch den » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0369
- interaction I-0181 « meldet R01–R41 → Etappe ablauf#n des Dossiers desselben Objekts » (Netz: Melden, weitergeben, schließen) — bout(s) introuvable(s) : E-0243, E-0361
- interaction I-0182 « beobachteter Schluss (Stufe 3) » (Netz: Melden, weitergeben, schließen) — bout(s) introuvable(s) : E-0366, E-0371
- interaction I-0183 « ‚Erledigt melden und an ‹Funktion› weitergeben‘ (Relais per Geste, sonst ‚wartet » (Netz: Melden, weitergeben, schließen) — bout(s) introuvable(s) : E-0370, E-0361
- interaction I-0184 « weitergeben: klingelt beim Träger des Tages der nächsten Funktion » (Netz: Melden, weitergeben, schließen) — bout(s) introuvable(s) : E-0411
- … et 33 de plus (voir pruefung.json)

### zeit — 75 point(s)

- élément E-0745 « Planspiel = Reiter der Zwilling-Steuerung » (Planspiel-Rahmen ; dessin prévu : Rahmen des Bildes)
- élément E-0747 « 3 Pläne eines Graphen: A ‚Die Stunde‘ (Kette + 8 Bedingungen + Regelkreis) · B ‚Die Organi » (Planspiel-Rahmen ; dessin prévu : 3 Ebenen übereinander)
- élément E-0748 « Umschalter ‚Netz / Abhängigkeiten‘ » (Planspiel-Rahmen ; dessin prévu : gepunktet (Konzept, nicht programmiert))
- élément E-0749 « Ansicht ‚Abläufe‘ (dasselbe Bild, gefiltert) » (Planspiel-Rahmen ; dessin prévu : gepunktet (Konzept, nicht programmiert))
- élément E-0751 « Register ‚Element → Motor‘ (jedes Element liest seinen Motor) ; Bänke ‚nichts fehlt‘ / ‚ni » (Planspiel-Rahmen ; dessin prévu : gepunktet (Konzept, nicht programmiert))
- élément E-0753 « Geteilte Ressourcen: eine Person einmal pro Tag gezählt (Korrekturen 1–3) » (Planspiel-Rahmen ; dessin prévu : volles Licht)
- élément E-0754 « Telefon 390 / Büro 1440, hell und dunkel, Inter » (Planspiel-Rahmen ; dessin prévu : gepunktet (Konzept, nicht programmiert))
- élément E-0755 « 5 Fragen auf jedem Punkt: Was ist vorgesehen? Was ist gemacht? Welche Belege? Was fehlt? W » (Planspiel-Rahmen ; dessin prévu : halb gefüllt)
- élément E-0756 « Lebendes Baustellen-Dossier: Auftrag → Planung → Konstat → LN → Freigabe → Rechnung → Zahl » (Planspiel-Rahmen ; dessin prévu : halb gefüllt)
- élément E-0757 « LN-Zustände (V): Entwurf, zu ergänzen, gesendet, zurück erhalten, unterschrieben, abgelehn » (Planspiel-Rahmen ; dessin prévu : halb gefüllt)
- élément E-0758 « 3 Lesarten des Postfachs: Zu bearbeiten · Nach Zeitraum · Abdeckung ; Baustellen-Postfach  » (Planspiel-Rahmen ; dessin prévu : halb gefüllt)
- élément E-0759 « Kompass je Rolle: Sakra, LN-Manager, Einsatzleitung, Verwaltung/Fuhrpark, Geschäftsführung » (Planspiel-Rahmen ; dessin prévu : halb gefüllt)
- élément E-0760 « Nachweis-Paket (friert Baustelle + Zeitraum ein) » (Planspiel-Rahmen ; dessin prévu : volles Licht)
- élément E-0761 « Regeln des lebenden Unternehmens: eine Autorität je Fakt ; Unwissen sichtbar ; Plan, Konst » (Planspiel-Rahmen ; dessin prévu : volles Licht)
- élément E-0765 « Fähigkeit 4: Vorhersehen (sofort: [P]) » (12 Fähigkeiten ; dessin prévu : Stufe einer Leiter)
- élément E-0767 « Fähigkeit 6: Empfehlen (in freigegebenen Std.: [P]) » (12 Fähigkeiten ; dessin prévu : Stufe einer Leiter)
- élément E-0771 « Fähigkeit 10: Nachspielen und beweisen » (12 Fähigkeiten ; dessin prévu : Stufe einer Leiter)
- élément E-0772 « Fähigkeit 11: Lernen (‚Noch zu wenig Verlauf‘) » (12 Fähigkeiten ; dessin prévu : Stufe einer Leiter)
- élément E-0773 « Fähigkeit 12: Antworten und ausbilden » (12 Fähigkeiten ; dessin prévu : Stufe einer Leiter)
- élément E-0774 « Zeitfenster Jetzt (Minute: Netz-Motor, Fakten, Kette des Tages) » (Zeit ; dessin prévu : Stufe auf dem Zeitschieber unter der Karte)
- élément E-0776 « Zeitfenster Vorschau 1–365 T (Bedarfsprognose, Wochenprognose Kraftstoff) » (Zeit ; dessin prévu : Stufe auf dem Zeitschieber unter der Karte)
- élément E-0780 « Zeitfenster Verlauf / Faden des Objekts (‚was war bekannt, von wem, wann‘) » (Zeit ; dessin prévu : Stufe auf dem Zeitschieber unter der Karte)
- élément E-0781 « Zeitfenster Montag 05:40 → 05:52 (Übungswelt, Schritt für Schritt) » (Zeit ; dessin prévu : Stufe auf dem Zeitschieber unter der Karte)
- élément E-0782 « Objekt LV-Position — hängt an g1 » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0784 « Objekt Person (gezählt, nie benannt) — hängt an b_person » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0786 « Objekt Unterkunft / Bett — hängt an b_unterkunft » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0787 « Objekt Material / Artikel — hängt an b_material » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0789 « Objekt Tankbeleg / Karte — hängt an b_kraftstoff » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0790 « Objekt Antrag — hängt an g2 » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0791 « Objekt Konto / Rechte — hängt an b_system » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0792 « Objekt Monat — hängt an g6 » (Objekte (Plan C) ; dessin prévu : Kleines gezähltes Piktogramm)
- élément E-0794 « Rechte: bestehende Rechte + RLS ; GF alles, EL Planung, jede Abteilung ihren Teil ; Admin  » (Rechte ; dessin prévu : volles Licht)
- interaction I-0367 « Klick auf ein Element → öffnet den Schirm, wo es lebt (und zurück) » (Ein Klick verbindet (Planspiel)) — bout(s) introuvable(s) : E-0751
- scénario S-011 « Variante ohne Verwaltung » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })
- scénario S-015 « Frist im Regler ändern (Nachweis-Vorwarnung 30 → 45 T) » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })
- scénario S-017 « 2. Testfall: neue Baustelle + 2 Ausfälle + Panne + fehlendes Bett (nur lesen, oh » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })
- scénario S-019 « Störung melden: Sperrpause entfällt » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })
- scénario S-021 « Kleine tägliche Flüsse » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })
- phase PH-002 « 30.11 » (chronologie) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-009 « 13.12 » (chronologie) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-020 « Audit A » (audit) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-021 « Audit B » (audit) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-037 « Netz-Etappe 0 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-038 « Netz-Etappe 1 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-039 « Netz-Etappe 2 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-040 « Netz-Etappe 3 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-041 « Netz-Etappe 4 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-042 « Netz-Etappe 5 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-043 « Netz-Etappe 6 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-044 « Netz-Etappe 7 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-045 « Netz-Etappe 8 » (netz) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-046 « Planspiel 0 » (planspiel) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-047 « Planspiel A » (planspiel) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-048 « Planspiel B » (planspiel) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-049 « Planspiel C » (planspiel) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-050 « Planspiel D » (planspiel) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-051 « Nachhol-Schicht q1Konzept/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-052 « Nachhol-Schicht q2/, q2rest/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-054 « Nachhol-Schicht q5t7/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-056 « Nachhol-Schicht r36/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-058 « Nachhol-Schicht leitstand/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-059 « Nachhol-Schicht leitstandPremium/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-060 « Nachhol-Schicht kettePremium/, ketteReste1214/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-061 « Nachhol-Schicht messung/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-062 « Nachhol-Schicht conceptReste/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-063 « Nachhol-Schicht verhalten/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-066 « Nachhol-Schicht grenzenL7/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-069 « Nachhol-Schicht eineSeite/, eineSeiteRueckbau/, ablaeufeNeu/, cockpitFuenf/ » (schicht) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- phase PH-070 « später » (spaeter) — suggestion : borne phase.* / korr.* / schritt.* avec info()
- hiérarchie EB-02 « Organisationsachse » non lisible dans la ville
- hiérarchie EB-04 « Soll-Kaskade (Abstieg) und Abweichung (Aufstieg) » non lisible dans la ville
- hiérarchie EB-05 « Herkunft eines Soll (6 Ränge) » non lisible dans la ville
- hiérarchie EB-06 « Portées der Fristen/Schalter » non lisible dans la ville
- hiérarchie EB-07 « Autonomie: zwei Skalen übereinander » non lisible dans la ville
- hiérarchie EB-08 « Teilstufen eines Glieds (Beispiel LN, Glied 5) » non lisible dans la ville


### wechsel — 95 point(s)

- interaction I-0001 « setzt den Anteil (bestätigen / ersetzen) » (Regelkreis: Soll-Abstieg) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0010 « Soll × Glied 1 = Stunden ; Differenz = erlaubter Verlust » (Regelkreis: Soll-Abstieg) — bout(s) introuvable(s) : E-0004
- interaction I-0015 « 4 Wochen gehalten → ‚enger stellen‘ (+≤ 2 Pkt) ; 8 Wochen nie erreicht → Signal » (Regelkreis: Soll-Abstieg) — bout(s) introuvable(s) : E-0007
- interaction I-0019 « LN akzeptiert/unterschrieben/abgeleitet → ja, sonst offen ; Etappen verteilen Gl » (Regelkreis: Ist-Messung) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0024 « offen = weder Verlust noch Ist (‚noch nicht erfasst‘) » (Regelkreis: Ist-Messung) — bout(s) introuvable(s) : E-0116, E-0023
- interaction I-0025 « ungelesene Quelle → ‚nicht gemessen‘, nie 0 » (Regelkreis: Ist-Messung) — bout(s) introuvable(s) : E-0023, E-0138
- interaction I-0027 « ketteSumme: Summe der Projekte ; Frische = älteste » (Regelkreis: Ist-Messung) — bout(s) introuvable(s) : E-0114, E-0092
- interaction I-0039 « meldet sich krank in der App » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0038
- interaction I-0044 « sid / Baustelle+Tag / betroffen / Person » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0146, E-0139
- interaction I-0056 « Ersatz vorschlagen / Ersetzen (Stufe 3 ‚nach Ja‘) → Plan → ‚Plan senden‘ » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0041
- interaction I-0057 « was sich für sie ändert ; Projekt rechnet LV-Verbrauch neu » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0041
- interaction I-0062 « Person ohne Konto → konto_fehlt je Schicht → Bedingung System in Std. → master » (Störung → … → Profil (Krankmeldung)) — bout(s) introuvable(s) : E-0791
- interaction I-0063 « EL: Schicht + Ersatzoptionen · Lohn: Abwesenheit [G] · FG: Fahrt neu · Unterkunf » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bout(s) introuvable(s) : E-0038
- interaction I-0064 « was sich ändert ; LV-Verbrauch neu » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bout(s) introuvable(s) : E-0041
- interaction I-0065 « Soll + LV · Personalbedarf · Vorbereitung · Bettenbedarf » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bout(s) introuvable(s) : E-0042
- interaction I-0069 « Korrektur · Nachfassen · Abweichung erfasst · Wirkung auf Hülle » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bout(s) introuvable(s) : E-0046
- interaction I-0071 « Schicht entdeckt » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bout(s) introuvable(s) : E-0039
- interaction I-0074 « sofort direkt, mit Glocke » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0084 « Gesten (Erinnerungen, Abläufe) laufen selbst, Stufe 2–4 mit Einspruch → Spur » (Vorsteuerung) — bout(s) introuvable(s) : E-0578, E-0410
- interaction I-0085 « Netz-Auto auf Zeile < 4 → ‚wartet auf Ja‘ » (Vorsteuerung) — bout(s) introuvable(s) : E-0575
- interaction I-0087 « Median, P90, Wartende » (Beobachter · Totzeit · Frische) — bout(s) introuvable(s) : E-0115
- interaction I-0095 « Lesung > 30 Min. oder stumme Quelle → ‚veraltet‘ / ‚Quelle antwortet nicht‘ » (Beobachter · Totzeit · Frische) — bout(s) introuvable(s) : E-0069, E-0481
- interaction I-0098 « ‚Hebel starten‘ → läuft, Startlücke gemerkt » (Regelung (Schleife schließen)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0102 « zwilling_frist_setzen (Portée Firma/Projekt/Profil) » (Fristen) — bout(s) introuvable(s) : E-0072
- interaction I-0103 « wirksame Frist (präziseste Portée) für: Schritte der Abläufe, Vorwarnung, Ziele, » (Fristen) — bout(s) introuvable(s) : E-0072, E-0536
- interaction I-0104 « ‚im Takt‘ vs verspätet » (Fristen) — bout(s) introuvable(s) : E-0073, E-0472
- interaction I-0107 « Ziele erreicht/Abweichung, 3 Aktionen nach Stunden » (Profil, Kacheln, Tempo, Lernen) — bout(s) introuvable(s) : E-0481
- interaction I-0108 « Gewicht je Profil (‚120 von 200 Std Lücke · KW 50‘) » (Profil, Kacheln, Tempo, Lernen) — bout(s) introuvable(s) : E-0138, E-0015
- interaction I-0112 « Karte ‚neues Soll vorgeschlagen‘ (nie allein angewendet) » (Profil, Kacheln, Tempo, Lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0119 « blockiert_h → Gewicht des Bedingungs-Profils » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0015
- interaction I-0120 « Klick öffnet die Ansicht des Moduls (onGehZu: plan, unbest, dokumente, unterkunf » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0153
- interaction I-0124 « gefiltert nach Schirm und Profil, nach Stunden → Anzahl, schlimmster, beste Akti » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0665
- interaction I-0125 « legt den Stand ab (ZwillingStimme, ImpaktVorschau) » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0665
- interaction I-0126 « ‚Warum?‘ baut die Ursachenkette bis zur Schicht und ihrem Stand in der Kette » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0665, E-0019
- interaction I-0127 « ‚Was wäre wenn?‘ auf Kopie (heute / simuliert) » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0665
- interaction I-0131 « hält alle Benachrichtigungen zurück (‚N stumm‘) » (Kette: Bedingungen, Ausnahmen, Module) — bout(s) introuvable(s) : E-0127
- interaction I-0134 « öffnet ‚Ersatz vorbereiten‘ (Vorschau: Schritte, Wirkung, Rechte, Unumkehrbares  » (Handlungsketten) — bout(s) introuvable(s) : E-0038, E-0039
- interaction I-0143 « Zeile ≥ 3: vom einzigen Ja gedeckt ; ≥ 4: allein → zwilling_autonomie_verlauf » (Handlungsketten) — bout(s) introuvable(s) : E-0158
- interaction I-0156 « Abwesenheit (Fenster, Status, ‚Kann nicht‘) macht abwesend → Wechsel zur Vertret » (Netz: Struktur) — bout(s) introuvable(s) : E-0038, E-0239
- interaction I-0157 « zwilling_verteil_profile → Träger des Netzes » (Netz: Struktur) — bout(s) introuvable(s) : E-0477
- interaction I-0168 « Katalogzeile ankert Modell/Regel/Glocke/Ereignis → Empfängerprofile » (Netz: Struktur) — bout(s) introuvable(s) : E-0543, E-0243, E-0297
- interaction I-0169 « Recht zu schließen: Träger ODER Profil der Zeile ODER Vertretung ; nie Paie/Geld » (Netz: Struktur) — bout(s) introuvable(s) : E-0361
- interaction I-0175 « Start einer Kette → startet ‚Ergänzung‘ (9) » (Netz: Starten (134 startet)) — bout(s) introuvable(s) : E-0158
- interaction I-0189 « erlischt, wenn ihr Fakt weg ist » (Netz: Melden, weitergeben, schließen) — bout(s) introuvable(s) : E-0376
- interaction I-0195 « Digest 7 Uhr / still / Ruhezeiten ; Eskalation ≥ 3 klingelt immer » (Netz: Eskalation) — bout(s) introuvable(s) : E-0396
- interaction I-0197 « Aufgabe 24 Std. ohne Antwort → Absender + GF (kritisch) » (Netz: Eskalation) — bout(s) introuvable(s) : E-0381
- interaction I-0198 « Stufe je Ablauf/Etappe/Signal/Geste → gedeckelt (Schutz, stufe_max, netz:stufen_ » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0384
- interaction I-0203 « Domäne Abläufe ≥ 4 → Netz-Autopilot » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0576, E-0384
- interaction I-0206 « Stufe 1 / Einspruch Stufe 2 → Ausführen / Ablehnen / Nicht mehr verfolgen » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0372
- interaction I-0209 « offene Etappen des Netzes in die eine File kopiert → Kompass / Lage / Band » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0371
- interaction I-0212 « vorbereitet bei Fälligkeit (15 Min.) → ‚wartet_auf_ja‘ → Konto Ja/Nein » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0216 « Vorschlag → annehmen → neue feste Aufgabe der Funktion » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0382
- interaction I-0223 « Regelsignale speisen die Bedingungen (System ← keine) » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0243
- interaction I-0224 « echter Ablauf vs Modell, ‚Warum?‘ → Ablauf-Kontrolle » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0369
- interaction I-0225 « ‚Schritte fristgerecht‘ (Ist 4 Wo., Soll, erreichbar) → Frist der Etappe » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0361
- interaction I-0226 « zwilling-kette-woche-mahnen (6:23 Werktage) » (Netz: Steuern, sehen, messen, lernen) — bout(s) introuvable(s) : E-0415
- interaction I-0230 « Regel / Netz-Signal → dieselbe Zeile (anker art regel) » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0243, E-0543
- interaction I-0231 « Modell / Kettenschritt (modell, kette#n) → Zeile → Profil der Etappe » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0158, E-0543
- interaction I-0234 « Paie/Abwesenheit nur an Titulare » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0562
- interaction I-0236 « eig-Zeile: nur GF darf ändern » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0540
- interaction I-0239 « Zeile → Fachprofil (Kraftstoff → Kraftstoff, LN → LNB, Planung → EL) » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0240 « anderswo betroffene Profile (Material für LN, Unterkunft bei Planänderung, FG be » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0548
- interaction I-0242 « Autoritätsentscheidungen (Urlaub, Krank, Vorschuss, Abzug, Kontingent, Strategie » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0244 « System (Rechte, Konten, Daten, Einstellungen) → Admin » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0552
- interaction I-0248 « MA/Sakra behalten ihre Akte ; Gemeldetes geht ans Büro » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0556
- interaction I-0250 « Kompass, Band, Meine Schritte, Abläufe-Motor entscheiden getrennt (parallel geze » (Katalog → Profile (Verteilung)) — bout(s) introuvable(s) : E-0558
- interaction I-0254 « eine Benachrichtigung je Ereignis und Profil, gruppiert, erlischt allein, wenn d » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0255 « alle Konten abwesend → Profil ‚abwesend‘ (tagesbericht_fenster) » (Abwesenheit → Vertretung / Träger) — bout(s) introuvable(s) : E-0239
- interaction I-0259 « Konten der Inhaberin > Hauptprofil > Nebenprofile > ohne Hauptträger » (Abwesenheit → Vertretung / Träger) — bout(s) introuvable(s) : E-0477
- interaction I-0261 « Ziel → Liste der Regeln » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0536
- interaction I-0262 « der Browser misst → Fakt <regel>:<key> (Titular, Frist, Schlussbedingung) » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0115, E-0790, E-0787, E-0146
- interaction I-0264 « Fakten je Regel → erreicht / Abweichung ; nicht erhaltene Regel auf der ganzen F » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0472
- interaction I-0266 « Fakt trägt Stunden oder 8 Std. geschätzt (einmal gezählt) » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0062, E-0481, E-0015
- interaction I-0267 « Aktion nennt ihre Katalogzeile → echte Geste des Moduls » (Profilschleife: Ziel → Regel → Fakt → Ist) — bout(s) introuvable(s) : E-0474
- interaction I-0271 « annehmen: GENAU das Simulierte (PT409 wenn Basis geändert) » (Regler: Simulationen) — bout(s) introuvable(s) : E-0621, E-0072
- interaction I-0276 « n Personen einer Funktion aus dem Plan → Geplant/Bestätigt vorher/nachher, Schic » (Regler: Simulationen) — bout(s) introuvable(s) : E-0612
- interaction I-0277 « Stunden/Schichten entfernt, Personen frei, LV, Unterkunft, Fahrzeuge » (Regler: Simulationen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0280 « 5 Netz-Karten wie sie sind » (Regler: Simulationen) — bout(s) introuvable(s) : E-0605, E-0396, E-0397, E-0398
- interaction I-0282 « Zeitschieber zeichnet die Kette Woche für Woche (4 Wo.) alt vs neu » (Regler: Simulationen) — bout(s) introuvable(s) : E-0625
- interaction I-0285 « bezifferte Optionen » (Autonomie → wer handelt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0286 « vom gemeinsamen Ja gedeckt (Josan-Auftrag, Kette, Band handeln) » (Autonomie → wer handelt) — bout(s) introuvable(s) : E-0158
- interaction I-0290 « übersetzt 1/2/4/4 » (Autonomie → wer handelt) — bout(s) introuvable(s) : E-0384, E-0569
- interaction I-0291 « Wahl 1–5 global/Bereich + ‚Ja, so einstellen‘ → alle Aktionszeilen außer Paie un » (Autonomie → wer handelt) — bout(s) introuvable(s) : E-0576
- interaction I-0322 « Stufe 1–5 je Domäne (Lohn = 1) → gemeinsamer Leser » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0576, E-0578, E-0580, E-0584, E-0586, E-0581, E-0384
- interaction I-0323 « Zeile eb9e8e1432 ‚Vom Server vorbereitet‘ Stufe 4 → ohne Warten » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0327 « Fakten ‚angenommen und erledigt‘ + bestätigtes Ist → Gerettete Stunden » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0330 « Gewicht, beste Aktion, ‚Warum?‘ » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0484, E-0482
- interaction I-0332 « in der Lage montiert (ein Empfang) » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0334 « zwei Stimmen nebeneinander (‚Josan denkt mit‘ und Zwilling-Band) » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0665
- interaction I-0335 « zwei Leitstände nebeneinander (Netz und Zwilling) » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0435, E-0092
- interaction I-0337 « Josan liest/handelt auf Planungsassistent, Erfahrung, Ketten, Relais » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0158
- interaction I-0338 « Entscheidungs-File nährt 10 Abnehmer » (Anschlüsse: Assistenten ↔ Schleife) — bout(s) introuvable(s) : E-0665, E-0158
- interaction I-0351 « Checkliste/Unterweisung/Aushang ungelesen → Bedingung rot vor der Schicht » (Module (Kap. 6): Wechselwirkungen in den Vierteln) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0363 « NK ↔ Ursache ; Wirksamkeit gemessen (kehrt die Abweichung wieder?) » (Module (Kap. 6): Wechselwirkungen in den Vierteln) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0370 « Faden des Objekts: die ganze Geschichte einer Person, Schicht, eines Projekts » (Ein Klick verbindet (Planspiel)) — bout(s) introuvable(s) : E-0780


### toutes — 9 point(s)

- mot obligatoire « eingestellt vs ausgeführt (nur mit Spur) ; ‚765 Katalogeinträge, heute » introuvable (Autonomie (Korrektur 12))
- mot obligatoire « vorgeschlagen / ausgeführt / geprüft getrennt » introuvable (Hebel (Korrektur 10))
- mot obligatoire « gleicher Nenner ; sagen, was gezählt wird (Posten, Blöcke, Stunden) » introuvable (Abdeckung (Korrektur 7))
- mot obligatoire « 4 gebraucht, 2 frei — 2 fehlen ; Singular ‚1 Person‘ » introuvable (Machbarkeit Material)
- mot obligatoire « die Ruhezeit wird innerhalb der Kalenderwoche geprüft » introuvable (Machbarkeit (Korrektur 15))
- mot obligatoire « „Bestätigt“ bremst die Kette am stärksten » introuvable (Form des Engpasses)
- mot obligatoire « von der Inhaberin gewählt / Vorschlag ; alle Profile im Cockpit » introuvable (Katalog)
- mot obligatoire « Lücke = beauftragt minus das letzte gemessene Glied; was noch nicht er » introuvable (Kette)
- mot obligatoire « Lohn entscheidest immer du / Lohn bleibt immer bei dir. » introuvable (Netz, Selbstständigkeit)


## 8. Captures

- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-1440-dunkel.png`
- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-1440-abhaengigkeiten.png`
- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-1440-wechsel-panel.png`
- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-1440-plan.png`
- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-1440-hell.png`
- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-390-hell.png`
- `/tmp/claude-0/s/821304058325/scratchpad/pruefer/lauf/stadt-390-dunkel.png`
