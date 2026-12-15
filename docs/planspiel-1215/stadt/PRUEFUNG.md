# Stadt 3D — banc « rien ne manque » (PRUEFUNG)

Généré par `scripts/planspiel-1215/stadt-pruefen.cjs` le 2026-12-15 06:26 UTC. Base : `inventar/inventar.json` (914 éléments, 706 interactions dont 183 Drähte, 21 scénarios, 11 hiérarchies, 70 phases, 61 mots).
Couches présentes : kern, kette, netz, wechsel, zeit (fichiers : schicht-kern.js, schicht-kette.js, schicht-netz.js, schicht-wechsel.js, schicht-zeit.js). Ids dans la ville : 1320 (cliquables : 1316).

## Résumé

**Éléments 914/914 · interactions 625/706 · scénarios 21/21 · hiérarchies 11/11 · phases 70/70 · mots obligatoires 27/30 · comptes 27/27 · erreurs console 0 · débordement aucun · plan 2D complet · FPS 1440 1.6.**

Comment un élément est « trouvé » : (id) l'id d'inventaire est cité dans un info() ; (table) table de correspondance du banc ; (code) un code du nom (snake_case, Glied n, Korrektur n, code d'assistant) est le dernier segment d'un id ; (texte) les mots du nom se lisent dans un même info() ou une même étiquette. Une interaction est trouvée si ses deux bouts sont trouvés et reliés (bezug d'une couche, ou un même pas de scénario), ou si son id / son texte est dans une Wechselwirkung. « texte » est une preuve faible : à confirmer à l'œil.

## 1. Contrôles techniques

| Contrôle | Attendu | Trouvé | État |
|---|---|---|---|
| Erreurs de console (5 pages) | 0 | 0 | OK |
| Ids cliquables avec info().satz | 1316 | 1316 | OK |
| Ids cliquables dans le registre (element-motor.json construit, 1373 entrées) | 1316 | 1316 | OK |
| Plan 2D : tous les ids placés | 1320 | 1320 (dont 30 paie sans lien) | OK |
| Débordement horizontal 1440 dunkel | 0 | 0 | OK |
| Débordement horizontal 1440 hell | 0 | 0 | OK |
| Débordement horizontal 390 hell | 0 | 0 | OK |
| Débordement horizontal 390 dunkel | 0 | 0 | OK |
| FPS moyen 1440 (après 6 s, sur 3 s, swiftshader logiciel) | ≥ 30 visé | 1.6 | LENT (rendu logiciel) |
| Meshes et lignes dans la scène | < 3000 visé | 2981 (? 1 · kern 745 · kette 935 · netz 972 · wechsel 90 · zeit 238) | OK |
| ZS.STAT (fusion des maillages immobiles par kern.js) | — | {"vorher":2599,"meshes":2382,"zeichnungen":2982} | info |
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
| Module mod.* (+ mod.konzept) | 72 | 72 | OK |
| Bereiche ber.* | 9 | 9 | OK |
| Katalog 1535 (kat) | 1535 | 1535 | OK |
| Organe org.* | 7 | 7 | OK |
| Anschlüsse anschl.* | 7 | 7 | OK |
| Fähigkeiten faehig.* | 12 | 12 | OK |
| Assistenten as.* | 184 | 184 | OK |
| Handlungsketten kette.<code> | 10 | 10 | OK |
| Ereignisse ev.* | 8 | 8 | OK |
| Umsetzungsschritte schritt.* | 8 | 8 | OK |
| Korrekturen korr.* | 15 | 15 | OK |
| Zoomstufen = 4 Geschwindigkeiten [data-zoom] | 4 | 4 | OK |
| Blicke (ZS.BLICKE) | 3 | 3 | OK |
| Pläne | 3 | 3 | OK |
| Ausnahmen aus.<n> | — | 17 | info |
| Verteilregeln kat.regel.* | 11 | 11 | OK |
| Autonomie auto.* | 5 | 5 | OK |
| Phasen phase.* | — | 19 | info |
| Schutz schutz.* | — | 4 | info |
| Wechselwirkungen ww.* | — | 121 | info |

## 3. Éléments de l'inventaire, par famille

| Famille · groupe | Attendu | Trouvé | id/table/code | texte | État |
|---|---|---|---|---|---|
| Regelkreis · Soll | 11 | 11 | 10 | 1 | OK |
| Regelkreis · Abweichung | 9 | 9 | 6 | 3 | OK |
| Regelkreis · Ist | 5 | 5 | 3 | 2 | OK |
| Regelkreis · Regler | 2 | 2 | 2 | 0 | OK |
| Regelkreis · Hebel | 6 | 6 | 6 | 0 | OK |
| Regelkreis · Störungen | 17 | 17 | 13 | 4 | OK |
| Regelkreis · Vorsteuerung | 7 | 7 | 4 | 3 | OK |
| Regelkreis · Beobachter | 5 | 5 | 5 | 0 | OK |
| Regelkreis · Totzeit | 5 | 5 | 5 | 0 | OK |
| Regelkreis · Frische | 4 | 4 | 3 | 1 | OK |
| Regelkreis · Fristen | 9 | 9 | 9 | 0 | OK |
| Regelkreis · Soll-Rang | 8 | 8 | 4 | 4 | OK |
| Regelkreis · Engpass | 3 | 3 | 3 | 0 | OK |
| Regelkreis · Kacheln | 7 | 7 | 3 | 4 | OK |
| Kette der Stunde · Kette | 2 | 2 | 2 | 0 | OK |
| Kette der Stunde · Glieder | 7 | 7 | 7 | 0 | OK |
| Kette der Stunde · Teilstufen | 3 | 3 | 3 | 0 | OK |
| Kette der Stunde · LV-Hülle | 3 | 3 | 1 | 2 | OK |
| Kette der Stunde · Baustellen/Schichten | 8 | 8 | 8 | 0 | OK |
| Kette der Stunde · Anzeigen | 3 | 3 | 2 | 1 | OK |
| Kette der Stunde · Wochenplan | 4 | 4 | 4 | 0 | OK |
| Bedingungen · Bedingungen | 15 | 15 | 15 | 0 | OK |
| Ausnahmen/Optionen · File | 3 | 3 | 2 | 1 | OK |
| Ausnahmen/Optionen · Zuordnung | 2 | 2 | 2 | 0 | OK |
| Ausnahmen/Optionen · Ausnahmen | 4 | 4 | 2 | 2 | OK |
| Ausnahmen/Optionen · Optionen | 5 | 5 | 5 | 0 | OK |
| Handlungsketten · Mechanik | 11 | 11 | 10 | 1 | OK |
| Handlungsketten · Ketten | 14 | 14 | 11 | 3 | OK |
| Handlungsketten · Schritte | 36 | 36 | 34 | 2 | OK |
| Josan-Netz · Struktur | 1 | 1 | 0 | 1 | OK |
| Josan-Netz · Funktionen | 19 | 19 | 11 | 8 | OK |
| Josan-Netz · Träger | 3 | 3 | 3 | 0 | OK |
| Josan-Netz · Aufgaben | 1 | 1 | 0 | 1 | OK |
| Josan-Netz · Signale | 60 | 60 | 59 | 1 | OK |
| Josan-Netz · Drähte | 4 | 4 | 4 | 0 | OK |
| Josan-Netz · Abläufe | 62 | 62 | 58 | 4 | OK |
| Josan-Netz · Lebendes | 15 | 15 | 13 | 2 | OK |
| Josan-Netz · Stufen | 7 | 7 | 7 | 0 | OK |
| Josan-Netz · Eskalation | 3 | 3 | 1 | 2 | OK |
| Josan-Netz · Einstellungen | 12 | 12 | 10 | 2 | OK |
| Josan-Netz · Blockaden | 3 | 3 | 1 | 2 | OK |
| Josan-Netz · Motor 15 min | 9 | 9 | 9 | 0 | OK |
| Josan-Netz · Rechnen | 15 | 15 | 12 | 3 | OK |
| Josan-Netz · Bildschirme | 19 | 19 | 17 | 2 | OK |
| Profile · Profile 15 | 15 | 15 | 5 | 10 | OK |
| Profile · Profile Terrain | 4 | 4 | 1 | 3 | OK |
| Profile · Zustände | 4 | 4 | 4 | 0 | OK |
| Profile · Vertretung | 5 | 5 | 5 | 0 | OK |
| Profile · Bildschirme | 5 | 5 | 4 | 1 | OK |
| Profile · Ziele | 53 | 53 | 40 | 13 | OK |
| Katalog & Verteilung · Katalog | 7 | 7 | 5 | 2 | OK |
| Katalog & Verteilung · Verteilung | 8 | 8 | 7 | 1 | OK |
| Katalog & Verteilung · 11 Regeln | 11 | 11 | 4 | 7 | OK |
| Autonomie · Stufen | 5 | 5 | 2 | 3 | OK |
| Autonomie · Skala | 5 | 5 | 4 | 1 | OK |
| Autonomie · Eine Hand | 2 | 2 | 2 | 0 | OK |
| Autonomie · Selbstständigkeit | 2 | 2 | 2 | 0 | OK |
| Autonomie · Autopilot | 10 | 10 | 7 | 3 | OK |
| Autonomie · Garde-fous | 3 | 3 | 3 | 0 | OK |
| Autonomie · Josan | 1 | 1 | 1 | 0 | OK |
| Regler · Seite | 6 | 6 | 4 | 2 | OK |
| Regler · 10 Reiter | 10 | 10 | 6 | 4 | OK |
| Regler · Stellschrauben | 3 | 3 | 3 | 0 | OK |
| Regler · Simulation | 18 | 18 | 9 | 9 | OK |
| Organe/Anschlüsse/Assistenten · 7 Organe | 8 | 8 | 1 | 7 | OK |
| Organe/Anschlüsse/Assistenten · Zeichen-Organe | 2 | 2 | 2 | 0 | OK |
| Organe/Anschlüsse/Assistenten · 7 Anschlüsse | 7 | 7 | 4 | 3 | OK |
| Organe/Anschlüsse/Assistenten · Nicht verbunden | 5 | 5 | 4 | 1 | OK |
| Organe/Anschlüsse/Assistenten · Gemeinsames | 1 | 1 | 1 | 0 | OK |
| Module · Module | 11 | 11 | 8 | 3 | OK |
| Module · 9 Bereiche | 9 | 9 | 9 | 0 | OK |
| Module · 67 Verhalten | 67 | 67 | 66 | 1 | OK |
| Schalter · Schalter | 6 | 6 | 3 | 3 | OK |
| Ebenen/Dimensionen/Phasen · Planspiel-Rahmen | 17 | 17 | 15 | 2 | OK |
| Ebenen/Dimensionen/Phasen · 12 Fähigkeiten | 12 | 12 | 5 | 7 | OK |
| Ebenen/Dimensionen/Phasen · Zeit | 8 | 8 | 5 | 3 | OK |
| Ebenen/Dimensionen/Phasen · Objekte (Plan C) | 11 | 11 | 8 | 3 | OK |
| Ebenen/Dimensionen/Phasen · Einheiten | 1 | 1 | 1 | 0 | OK |
| Ebenen/Dimensionen/Phasen · Rechte | 1 | 1 | 1 | 0 | OK |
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
| Regelkreis: Soll-Abstieg | 15 | 15 | OK |
| Regelkreis: Ist-Messung | 16 | 15 | MANQUE 1 |
| Regelkreis: geschlossene Schleife (K ch. 2) | 7 | 5 | MANQUE 2 |
| Störung → … → Profil (Krankmeldung) | 24 | 19 | MANQUE 5 |
| Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt | 17 | 16 | MANQUE 1 |
| Vorsteuerung | 7 | 4 | MANQUE 3 |
| Beobachter · Totzeit · Frische | 10 | 9 | MANQUE 1 |
| Regelung (Schleife schließen) | 5 | 5 | OK |
| Fristen | 5 | 3 | MANQUE 2 |
| Profil, Kacheln, Tempo, Lernen | 8 | 6 | MANQUE 2 |
| Kette: Bedingungen, Ausnahmen, Module | 19 | 14 | MANQUE 5 |
| Handlungsketten | 19 | 17 | MANQUE 2 |
| Netz: Struktur | 17 | 13 | MANQUE 4 |
| Netz: Starten (134 startet) | 11 | 11 | OK |
| Netz: Melden, weitergeben, schließen | 9 | 8 | MANQUE 1 |
| Netz: Eskalation | 8 | 7 | MANQUE 1 |
| Netz: Steuern, sehen, messen, lernen | 29 | 20 | MANQUE 9 |
| Katalog → Profile (Verteilung) | 28 | 20 | MANQUE 8 |
| Abwesenheit → Vertretung / Träger | 6 | 5 | MANQUE 1 |
| Profilschleife: Ziel → Regel → Fakt → Ist | 8 | 2 | MANQUE 6 |
| Regler: Simulationen | 15 | 11 | MANQUE 4 |
| Autonomie → wer handelt | 14 | 9 | MANQUE 5 |
| Anschlüsse: Assistenten ↔ Schleife | 43 | 30 | MANQUE 13 |
| Module (Kap. 6): Wechselwirkungen in den Vierteln | 24 | 22 | MANQUE 2 |
| Ein Klick verbindet (Planspiel) | 7 | 4 | MANQUE 3 |
| Drähte (183) | 183 | 183 | OK |
| Starter (8, Server ohne Browser) | 8 | 8 | OK |
| Signal → Funktion (Register) | 38 | 38 | OK |
| Ablauf → Funktionen (Schritte) | 53 | 53 | OK |
| Ablauf → Glied/Bedingung (Zuordnung P §5) | 53 | 53 | OK |

## 5. Scénarios, hiérarchies, phases, mots

| Item | Attendu | Trouvé | État |
|---|---|---|---|
| S-001 Montag 05:40 — Sipo krank (Ledermuseum) — Abnahmetest in der Übungswel | 1 | « Montag 16:00 → 17:00 » | OK |
| S-002 Propagation 1 — Krankmeldung | 1 | « Warum? und harte Fälle · LN zu spät » | OK |
| S-003 Propagation 2 — Planänderung | 1 | « Die 8 Ereignisse » | OK |
| S-004 Propagation 3 — Neuer Auftrag (bereits angenommen, nie ‚können wir ihn | 1 | « Die 8 Ereignisse » | OK |
| S-005 Propagation 4 — Baustellenende | 1 | « Montag 16:00 → 17:00 » | OK |
| S-006 Propagation 5 — Aufnahme einer neuen Person | 1 | « Die 8 Ereignisse » | OK |
| S-007 Propagation 6 — Nachweis / TÜV / Führerschein läuft ab | 1 | « Die 8 Ereignisse » | OK |
| S-008 Propagation 7 — LN im Rücklauf abgelehnt | 1 | « Die 8 Ereignisse » | OK |
| S-009 Propagation 8 — Arbeitsunfall (Alarm direkt oben bei der GF) | 1 | « Die 8 Ereignisse » | OK |
| S-010 Kaskade Arbeitsunfall im Netz (Prod-Probe 28.11, schlimmster Fall) | 1 | « Kaskade Arbeitsunfall im Netz (schlimmster Fall) » | OK |
| S-011 Variante ohne Verwaltung | 1 | « Variante ohne Verwaltung » | OK |
| S-012 ‚Was wäre, wenn‘ des Netzes | 1 | « ‚Was wäre, wenn‘ des Netzes » | OK |
| S-013 Vertretung eines abwesenden Titulars | 1 | « Vertretung eines abwesenden Titulars » | OK |
| S-014 Eskalation einer verspäteten Etappe (tank_beleg_fehlt#1, Frist 2 T) | 1 | « Eskalation einer verspäteten Etappe » | OK |
| S-015 Frist im Regler ändern (Nachweis-Vorwarnung 30 → 45 T) | 1 | « Frist im Regler ändern (Nachweis-Vorwarnung 30 → 45 T) » | OK |
| S-016 ‚Warum?‘ und harte Fälle | 1 | « Warum? und harte Fälle · LN zu spät » | OK |
| S-017 2. Testfall: neue Baustelle + 2 Ausfälle + Panne + fehlendes Bett (nur | 1 | « 2. Testfall: neue Baustelle + 2 Ausfälle + Panne + fehlendes Bett (nur lesen, ohne Machbarkeits-Motor) » | OK |
| S-018 LN fehlt | 1 | « Montag 16:00 → 17:00 » | OK |
| S-019 Störung melden: Sperrpause entfällt | 1 | « Störung melden: Sperrpause entfällt » | OK |
| S-020 Wochenplan ⟳ Zwilling | 1 | « Wochenplan ⟳ Zwilling » | OK |
| S-021 Kleine tägliche Flüsse | 1 | « Kleine tägliche Flüsse » | OK |
| EB-01 Regelkreis-Zoom: 4 Geschwindigkeiten + langsame Schleife + Alarmkanal | 1 | 1 | OK |
| EB-02 Organisationsachse | 1 | 1 | OK |
| EB-03 Blockaden-Leiter | 1 | 1 | OK |
| EB-04 Soll-Kaskade (Abstieg) und Abweichung (Aufstieg) | 1 | 1 | OK |
| EB-05 Herkunft eines Soll (6 Ränge) | 1 | 1 | OK |
| EB-06 Portées der Fristen/Schalter | 1 | 1 | OK |
| EB-07 Autonomie: zwei Skalen übereinander | 1 | 1 | OK |
| EB-08 Teilstufen eines Glieds (Beispiel LN, Glied 5) | 1 | 1 | OK |
| EB-09 Autopilot-Domänen | 1 | 1 | OK |
| EB-10 Verteilungsebenen | 1 | 1 | OK |
| EB-11 Ansichten / Pläne / Schirme / Reife | 1 | 1 | OK |
| Phasen · chronologie | 11 | 11 | OK |
| Phasen · umsetzung | 8 | 8 | OK |
| Phasen · audit | 2 | 2 | OK |
| Phasen · korrektur | 15 | 15 | OK |
| Phasen · netz | 9 | 9 | OK |
| Phasen · planspiel | 5 | 5 | OK |
| Phasen · schicht | 19 | 19 | OK |
| Phasen · spaeter | 1 | 1 | OK |
| Mots obligatoires (pflicht) dans la page ou un info() | 30 | 27 | MANQUE 3 |
| Interdits / forme / règles (31) | — | — | à vérifier à l'œil |

## 6. Couche wechsel — interactions entre quartiers

Candidats : 166 · dessinés ici : 121 · déjà reliés par une autre couche (non redessinés) : 45 · un bout absent de la ville : 0.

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
| ww.43 | I020 | Soll straffen oder ersetzen | rk.ziel → prof.chefin | chez kette |
| ww.44 | I030 | Rang 1 · Leitung setzt das Soll | prof.chefin → rk.ziel | chez kette |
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
| ww.58 | I102 · K Kap. 10 | Ein einziger Verteilmotor (statt vier) | kat → prof.teamleiter | dessinée |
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

### kern — 22 point(s)

- interaction I-0034 « handeln (menschliche Geste oder Motor, je nach Stufe) » (Regelkreis: geschlossene Schleife (K ch. 2)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0035 « Ereignisse der Module (Plan, Bestätigung, Durchführung, LN, Ist-Zeit, Dokumente, » (Regelkreis: geschlossene Schleife (K ch. 2)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0041 « unqualifizierte Abwesenheit → ‚Abwesenheit ungeklärt‘ (geschützt) » (Störung → … → Profil (Krankmeldung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0054 « 3 Ersatzleute sortiert, bestätigte Schichten unberührt » (Störung → … → Profil (Krankmeldung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0059 « Ereignis geht in die Historie (nie gelöscht) → Vorausblick-Fakten » (Störung → … → Profil (Krankmeldung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0083 « macht einen Fakt ‚dringend‘ (Sortierung) » (Vorsteuerung) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0086 « Störung → Regler → Handlung, bevor das Ist abweicht » (Vorsteuerung) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0113 « Übertragungsrate einer gewonnenen Stunde g → nachgelagerte Glieder » (Profil, Kacheln, Tempo, Lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0123 « übergibt die File (null = nicht gelesen) » (Kette: Bedingungen, Ausnahmen, Module) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0220 « Stufe 5 passt allein 3 Schwellen an (aufgabe_eskalation, nachtrag, nachweis) » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0232 « Glocke dispo:<profil> → Profile der Zeile heute » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0260 « Szenario ‚vertretung‘: Zeilen ohne Empfänger, Last je Profil vorher/nachher » (Abwesenheit → Vertretung / Träger) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0263 « veröffentlicht (deterministische id) → File → je Profil (Katalog + Vertretung) » (Profilschleife: Ziel → Regel → Fakt → Ist) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0270 « Fristen angekreuzt (bis 20) → heute vs simuliert je Modell » (Regler: Simulationen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0288 « schreibt seine Frist neu (Median, begrenzt) → Verlauf ‚von_profil zwilling‘ → Rü » (Autonomie → wer handelt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0315 « Rang der Kandidaten nach Wirkung (unterkunftFehlt, fahrtNachPlanaenderung, mater » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0316 « Achse ‚Notation‘ (Schlüssel aus: HR-Entscheidung) » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0325 « außerhalb der Skala » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0328 « Score, Lücken, schwächste Baustelle → Lage (Radar kurz) » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0336 « unverstandener Satz → pseudonymisiert → umformuliert ‚Verstanden als: …‘ ; nie e » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0369 « ‚Warum?‘ → Ursachenkette bis zum ersten Ereignis (LN verspätet ← Unterschrift fe » (Ein Klick verbindet (Planspiel)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0371 « Herkunft: jede Zahl → Tabelle, Datum, Filter » (Ein Klick verbindet (Planspiel)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()


### wechsel — 59 point(s)

- interaction I-0019 « LN akzeptiert/unterschrieben/abgeleitet → ja, sonst offen ; Etappen verteilen Gl » (Regelkreis: Ist-Messung) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0044 « sid / Baustelle+Tag / betroffen / Person » (Störung → … → Profil (Krankmeldung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0062 « Person ohne Konto → konto_fehlt je Schicht → Bedingung System in Std. → master » (Störung → … → Profil (Krankmeldung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0074 « sofort direkt, mit Glocke » (Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0085 « Netz-Auto auf Zeile < 4 → ‚wartet auf Ja‘ » (Vorsteuerung) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0095 « Lesung > 30 Min. oder stumme Quelle → ‚veraltet‘ / ‚Quelle antwortet nicht‘ » (Beobachter · Totzeit · Frische) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0103 « wirksame Frist (präziseste Portée) für: Schritte der Abläufe, Vorwarnung, Ziele, » (Fristen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0104 « ‚im Takt‘ vs verspätet » (Fristen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0112 « Karte ‚neues Soll vorgeschlagen‘ (nie allein angewendet) » (Profil, Kacheln, Tempo, Lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0119 « blockiert_h → Gewicht des Bedingungs-Profils » (Kette: Bedingungen, Ausnahmen, Module) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0120 « Klick öffnet die Ansicht des Moduls (onGehZu: plan, unbest, dokumente, unterkunf » (Kette: Bedingungen, Ausnahmen, Module) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0126 « ‚Warum?‘ baut die Ursachenkette bis zur Schicht und ihrem Stand in der Kette » (Kette: Bedingungen, Ausnahmen, Module) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0131 « hält alle Benachrichtigungen zurück (‚N stumm‘) » (Kette: Bedingungen, Ausnahmen, Module) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0143 « Zeile ≥ 3: vom einzigen Ja gedeckt ; ≥ 4: allein → zwilling_autonomie_verlauf » (Handlungsketten) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0152 « kette_schritt_wartet » (Handlungsketten) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0156 « Abwesenheit (Fenster, Status, ‚Kann nicht‘) macht abwesend → Wechsel zur Vertret » (Netz: Struktur) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0157 « zwilling_verteil_profile → Träger des Netzes » (Netz: Struktur) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0168 « Katalogzeile ankert Modell/Regel/Glocke/Ereignis → Empfängerprofile » (Netz: Struktur) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0169 « Recht zu schließen: Träger ODER Profil der Zeile ODER Vertretung ; nie Paie/Geld » (Netz: Struktur) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0189 « erlischt, wenn ihr Fakt weg ist » (Netz: Melden, weitergeben, schließen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0195 « Digest 7 Uhr / still / Ruhezeiten ; Eskalation ≥ 3 klingelt immer » (Netz: Eskalation) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0198 « Stufe je Ablauf/Etappe/Signal/Geste → gedeckelt (Schutz, stufe_max, netz:stufen_ » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0203 « Domäne Abläufe ≥ 4 → Netz-Autopilot » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0206 « Stufe 1 / Einspruch Stufe 2 → Ausführen / Ablehnen / Nicht mehr verfolgen » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0209 « offene Etappen des Netzes in die eine File kopiert → Kompass / Lage / Band » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0212 « vorbereitet bei Fälligkeit (15 Min.) → ‚wartet_auf_ja‘ → Konto Ja/Nein » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0216 « Vorschlag → annehmen → neue feste Aufgabe der Funktion » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0224 « echter Ablauf vs Modell, ‚Warum?‘ → Ablauf-Kontrolle » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0226 « zwilling-kette-woche-mahnen (6:23 Werktage) » (Netz: Steuern, sehen, messen, lernen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0230 « Regel / Netz-Signal → dieselbe Zeile (anker art regel) » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0231 « Modell / Kettenschritt (modell, kette#n) → Zeile → Profil der Etappe » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0236 « eig-Zeile: nur GF darf ändern » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0239 « Zeile → Fachprofil (Kraftstoff → Kraftstoff, LN → LNB, Planung → EL) » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0240 « anderswo betroffene Profile (Material für LN, Unterkunft bei Planänderung, FG be » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0248 « MA/Sakra behalten ihre Akte ; Gemeldetes geht ans Büro » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0254 « eine Benachrichtigung je Ereignis und Profil, gruppiert, erlischt allein, wenn d » (Katalog → Profile (Verteilung)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0261 « Ziel → Liste der Regeln » (Profilschleife: Ziel → Regel → Fakt → Ist) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0262 « der Browser misst → Fakt <regel>:<key> (Titular, Frist, Schlussbedingung) » (Profilschleife: Ziel → Regel → Fakt → Ist) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0264 « Fakten je Regel → erreicht / Abweichung ; nicht erhaltene Regel auf der ganzen F » (Profilschleife: Ziel → Regel → Fakt → Ist) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0266 « Fakt trägt Stunden oder 8 Std. geschätzt (einmal gezählt) » (Profilschleife: Ziel → Regel → Fakt → Ist) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0267 « Aktion nennt ihre Katalogzeile → echte Geste des Moduls » (Profilschleife: Ziel → Regel → Fakt → Ist) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0271 « annehmen: GENAU das Simulierte (PT409 wenn Basis geändert) » (Regler: Simulationen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0276 « n Personen einer Funktion aus dem Plan → Geplant/Bestätigt vorher/nachher, Schic » (Regler: Simulationen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0277 « Stunden/Schichten entfernt, Personen frei, LV, Unterkunft, Fahrzeuge » (Regler: Simulationen) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0285 « bezifferte Optionen » (Autonomie → wer handelt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0286 « vom gemeinsamen Ja gedeckt (Josan-Auftrag, Kette, Band handeln) » (Autonomie → wer handelt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0290 « übersetzt 1/2/4/4 » (Autonomie → wer handelt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0291 « Wahl 1–5 global/Bereich + ‚Ja, so einstellen‘ → alle Aktionszeilen außer Paie un » (Autonomie → wer handelt) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0323 « Zeile eb9e8e1432 ‚Vom Server vorbereitet‘ Stufe 4 → ohne Warten » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0327 « Fakten ‚angenommen und erledigt‘ + bestätigtes Ist → Gerettete Stunden » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0330 « Gewicht, beste Aktion, ‚Warum?‘ » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0332 « in der Lage montiert (ein Empfang) » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0334 « zwei Stimmen nebeneinander (‚Josan denkt mit‘ und Zwilling-Band) » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0335 « zwei Leitstände nebeneinander (Netz und Zwilling) » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0337 « Josan liest/handelt auf Planungsassistent, Erfahrung, Ketten, Relais » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0338 « Entscheidungs-File nährt 10 Abnehmer » (Anschlüsse: Assistenten ↔ Schleife) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0351 « Checkliste/Unterweisung/Aushang ungelesen → Bedingung rot vor der Schicht » (Module (Kap. 6): Wechselwirkungen in den Vierteln) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0363 « NK ↔ Ursache ; Wirksamkeit gemessen (kehrt die Abweichung wieder?) » (Module (Kap. 6): Wechselwirkungen in den Vierteln) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()
- interaction I-0370 « Faden des Objekts: die ganze Geschichte einer Person, Schicht, eines Projekts » (Ein Klick verbindet (Planspiel)) — bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()


### toutes — 3 point(s)

- mot obligatoire « gleicher Nenner ; sagen, was gezählt wird (Posten, Blöcke, Stunden) » introuvable (Abdeckung (Korrektur 7))
- mot obligatoire « 4 gebraucht, 2 frei — 2 fehlen ; Singular ‚1 Person‘ » introuvable (Machbarkeit Material)
- mot obligatoire « die Ruhezeit wird innerhalb der Kalenderwoche geprüft » introuvable (Machbarkeit (Korrektur 15))


## 8. Captures

- `/tmp/stadt-pruefen/stadt-1440-dunkel.png`
- `/tmp/stadt-pruefen/stadt-1440-abhaengigkeiten.png`
- `/tmp/stadt-pruefen/stadt-1440-wechsel-panel.png`
- `/tmp/stadt-pruefen/stadt-1440-plan.png`
- `/tmp/stadt-pruefen/stadt-1440-hell.png`
- `/tmp/stadt-pruefen/stadt-390-hell.png`
- `/tmp/stadt-pruefen/stadt-390-dunkel.png`
