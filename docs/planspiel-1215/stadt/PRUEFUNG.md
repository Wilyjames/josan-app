# Planspiel-Maquette — banc « rien ne manque » (PRUEFUNG)

Généré par `scripts/planspiel-1215/stadt-pruefen.cjs` le 2026-12-15 13:12 UTC. Base : `inventar/inventar.json` (914 éléments, 706 interactions dont 183 Drähte, 21 scénarios, 11 hiérarchies, 70 phases, 61 mots).
Couches présentes : essenz, kern, kette, netz, verbindung, wechsel, zeit (fichiers : schicht-essenz.js, schicht-kern.js, schicht-kette.js, schicht-netz.js, schicht-stell.js, schicht-verbindung.js, schicht-wechsel.js, schicht-zeit.js). Ids dans la ville : 1320 (cliquables : 1316).

## Résumé

**Éléments 914/914 · interactions 706/706 · scénarios 21/21 · hiérarchies 11/11 · phases 70/70 · mots obligatoires 30/30 · comptes 27/27 · erreurs console 0 · débordement aucun · plan 2D complet · FPS 1440 0.0.**

Comment un élément est « trouvé » : (id) l'id d'inventaire est cité dans un info() ; (table) table de correspondance du banc ; (code) un code du nom (snake_case, Glied n, Korrektur n, code d'assistant) est le dernier segment d'un id ; (texte) les mots du nom se lisent dans un même info() ou une même étiquette. Une interaction est trouvée si ses deux bouts sont trouvés et reliés (bezug d'une couche, ou un même pas de scénario), ou si son id / son texte est dans une Wechselwirkung. « texte » est une preuve faible : à confirmer à l'œil.

## 0. La preuve par la vue 2D (celle que la Chefin voit)

**Passage de la preuve de la 3D à la 2D (15.12., décision REPRISE).** Jusqu'à la V15, l'inventaire était prouvé sur la ville 3D. La Chefin a écarté la 3D ; elle n'est plus montrée. Le banc a mesuré les deux vues côte à côte une dernière fois (3D : 914/914 · 706/706 ; 2D : 914/914 · 706/706 en 390 et en 1440), puis la 3D a été retirée du banc. Son code reste dans le dépôt, sans bouton ; `--3d` la mesure encore si besoin.

Depuis la V16, la preuve d'inventaire porte sur le dessin 2D (décision REPRISE) : un élément compte s'il est listé dans « Alles » (domaine → famille) et que son schéma s'ouvre par un clic ; une interaction compte si le dessin 2D la montre (id cité dans un élément ouvrable, lien dans « Alle Verbindungen » d'un schéma, étape d'un Szenario joué, code du Draht, ou texte). Les éléments de paie sont listés, grisés, sans lien (règle).

| Mesure | 390 | 1440 | Attendu |
|---|---|---|---|
| Éléments de l'inventaire atteints et ouvrables | 914 | 914 | 914 |
| Interactions de l'inventaire montrées | 706 | 706 | 706 |
| … dont par :  | schéma 326 · szenario 14 · texte 35 · id 331 | schéma 326 · szenario 14 · texte 35 · id 331 | — |
| Scénarios jouables (Blickwinkel « Szenarien ») | 21 (16 listés) | 21 (16 listés) | 21 |
| Ids listés dans « Alles » | 1320 (8 domaines, 65 familles) | 1320 (8 domaines, 65 familles) | 1320 |
| Schémas ouverts par clic, puis refermés | 1290 · refermés 1290 | 1290 · refermés 1290 | tous sauf paie |
| Paie : listée, grisée, sans lien | 30 | 30 | — |
| Recherche « ersatz » : résultats | 32 | 32 | > 0 |
| Réglages et gestes (« Einstellen ») ouverts par clic | 1270 (15 thèmes, 77 groupes) | 1270 (15 thèmes, 77 groupes) | 1270 |
| … réglés puis enregistrés · refusés par une règle · sous cadenas | 860 · 151 · 259 | 860 · 151 · 259 | somme = tous |
| … annulés un par un (« Rückgängig ») ; reste dans le moteur de l'exercice | 860 ; reste 0 | 860 ; reste 0 | reste 0 |
| Erreurs de console | 0 | 0 | 0 |
| Débordement horizontal | 0 | 0 | 0 |

## 1. Contrôles techniques

| Contrôle | Attendu | Trouvé | État |
|---|---|---|---|
| Erreurs de console (5 pages) | 0 | 0 | OK |
| Ids cliquables avec info().satz | 1316 | 1316 | OK |
| Ids cliquables dans le registre (element-motor.json construit, 1373 entrées) | 1316 | 1316 | OK |
| Débordement horizontal 1440 dunkel | 0 | 0 | OK |
| Débordement horizontal 2D 390 | 0 | 0 | OK |
| Débordement horizontal 2D 1440 | 0 | 0 | OK |
| fps à mesurer sur machine réelle (GPU) — vérifié à l'intégration (décision REPRISE) ; ici, une animation fautive s'arrête seule, sans erreur | ≥ 30 à 1440 | à mesurer | OUVERT |
| Ville 3D | — | plus montrée ni mesurée (code conservé ; option --3d pour la mesurer) | info |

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
| Regelkreis: Ist-Messung | 16 | 16 | OK |
| Regelkreis: geschlossene Schleife (K ch. 2) | 7 | 7 | OK |
| Störung → … → Profil (Krankmeldung) | 24 | 24 | OK |
| Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt | 17 | 17 | OK |
| Vorsteuerung | 7 | 7 | OK |
| Beobachter · Totzeit · Frische | 10 | 10 | OK |
| Regelung (Schleife schließen) | 5 | 5 | OK |
| Fristen | 5 | 5 | OK |
| Profil, Kacheln, Tempo, Lernen | 8 | 8 | OK |
| Kette: Bedingungen, Ausnahmen, Module | 19 | 19 | OK |
| Handlungsketten | 19 | 19 | OK |
| Netz: Struktur | 17 | 17 | OK |
| Netz: Starten (134 startet) | 11 | 11 | OK |
| Netz: Melden, weitergeben, schließen | 9 | 9 | OK |
| Netz: Eskalation | 8 | 8 | OK |
| Netz: Steuern, sehen, messen, lernen | 29 | 29 | OK |
| Katalog → Profile (Verteilung) | 28 | 28 | OK |
| Abwesenheit → Vertretung / Träger | 6 | 6 | OK |
| Profilschleife: Ziel → Regel → Fakt → Ist | 8 | 8 | OK |
| Regler: Simulationen | 15 | 15 | OK |
| Autonomie → wer handelt | 14 | 14 | OK |
| Anschlüsse: Assistenten ↔ Schleife | 43 | 43 | OK |
| Module (Kap. 6): Wechselwirkungen in den Vierteln | 24 | 24 | OK |
| Ein Klick verbindet (Planspiel) | 7 | 7 | OK |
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
| Mots obligatoires (pflicht) dans la page ou un info() | 30 | 30 | OK |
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

## 8. Captures

- `/tmp/stadt-pruefen/stadt-1440-dunkel.png`
- `/tmp/stadt-pruefen/zweid-1440.png`


## 9. Couverture par chapitre du concept v3

Source : `travail/DOK/REPRISE-1215/concepts/PLANSPIEL-GRAPHIQUE-VIVANT-1215.md` (coord/bus-1111). Statuts : **bewegt** = programmé, plein et animé ; **gestrichelt** = prévu, « noch nicht programmiert » ; **fehlt** = absent, avec la raison.

| Chapitre | Dessiné par |
|---|---|
| 1 | B |
| 2 | B (anneau, Beobachter, anticipation) · A (règles 1–4 sur la Kette) |
| 3 | A |
| 4 | A |
| 5 | B (capacités) · E (gestes) |
| 6 | C |
| 7 | B |
| 8 | B — Vorbilder, nicht dargestellt (décision REPRISE) |
| 9 | C |
| 10 | A (cartes, règles, Vertretung) · D (4 mécanismes, moteur unique en pointillé) |
| 11 | A |
| 12 | D |
| 13 | C |
| 14 | B |
| 15 | D (Blicke, matrice) · E (caméra, boutons) |
| 16 | D |
| 17 | C |
| Annexe | B |
| §A, §C, §F | E (et chaque couche pour ses éléments) |

| Fichier | bewegt | gestrichelt | fehlt |
|---|---|---|---|
| kapitel-A.md | 37 | 8 | 2 |
| kapitel-B.md | 22 | 13 | 2 |
| kapitel-C.md | 15 | 4 | 3 |
| kapitel-D.md | 22 | 10 | 2 |
| kapitel-E.md | 44 | 3 | 2 |

(Les nombres comptent les mentions dans chaque fichier ; le détail point par point suit.)

### 9.A

#### Kapitel A — Kette & Profile (Agent A · schicht-kette.js, motor-kette.json)

Concept de référence : VIVANT-1215 (v3), chapitres 2 (règles 1–4 sur la Kette), 3, 4, 10, 11, et §F pour la gare, le signal de voie, le bâtiment de profil, le quai et la carte.
Statuts :
- **bewegt** : programmé dans le code, dessiné plein ou animé.
- **gestrichelt** : prévu par le concept, « noch nicht programmiert ».
- **fehlt** : absent, avec la raison.

« grau » veut dire : programmé, mais la Übungswelt ne le mesure pas (« nicht gemessen » / « nicht gelesen »). Ce n'est jamais un faux 0.

#### Ch. 2 — les 4 règles, dessinées sur la Kette

| Point du concept | Ids | Statut |
|---|---|---|
| Règle 1 : pas d'objectif sans mesure fraîche. Cadran grisé « Messung zu alt ». | `frische.g1..g5`, `frische.g7` : anneau doré « Grenze 24 Std. » autour de chaque horloge lue ; gris et « Messung zu alt » si la mesure est veraltet. | bewegt. Code : `stundenKette.js#frische`, FRISCH_STUNDEN 24, sous la clé Q1. En W11, g1–g3 sont frisch ; g4, g5 et g7 n'ont pas de mesure (horloge grise). |
| Règle 2 : chaque Soll est relié par un fil à au moins un levier, sinon il est barré. | `soll.g2..g7` : fil doré vers `hebel.*`, trouvé par REGEL_GLIED puis par l'objectif qui porte un levier. `soll.g6` : barré, car la paie n'a pas de levier. `ziel.*` sans levier : barrés (déjà dessiné). | bewegt |
| Règle 3 : le temps mort est mesuré (sablier). | `totzeit.g*` (déjà dessiné) | grau : le code `conceptReste/totzeit.js` existe, mais la Übungswelt ne le mesure pas. |
| Règle 4 : le goulot commande et pulse. | `g3` (anneau « eng »), `luecke.g3`, `kette.abweichung` | bewegt |
| Beobachter, lumières fantômes. | `beobachter.g4..g7` | grau (geschätzt, nicht gelesen) |

#### Ch. 3 — la boucle générale

| Point du concept | Ids | Statut |
|---|---|---|
| Les 7 gares : nom, profil, module, Soll, Ist. | `g1..g7`, `soll.g*`, `frische.g*` | bewegt. `g6` est grise, sans lien. `g4`, `g5` et `g7` ne sont pas mesurées. |
| La phrase du Soll général. | `rk.ziel` (couche kern) | ailleurs (agent B) |
| Bilanz renvoie un fil vers Beauftragt. | `bilanz.schluss` (gris : « wartet auf Abrufe ») ; `bilanz.korrektur` | `bilanz.schluss` : bewegt (gris). `bilanz.korrektur` : gestrichelt, car la correction automatique du plan est seulement affichée. |
| Les heures circulent en lumières dorées, avec la perte sur chaque tronçon. | lumières de `g2..g5`, `luecke.g3`, `luecke`, `schicht` | bewegt |
| Les 8 conditions sont des signaux reliés au bâtiment de leur profil. | `bed.*` et leurs câbles | bewegt. `bed.system` : gestrichelt (aucune règle ne la mesure). |
| « n Std. blockiert » au signal. | Étiquette `bed.*` : « blockiert: nicht gemessen » | grau. Décision de REPRISE : le code compte les cas, pas les heures en W11. |
| Le fait bloque la Schicht (faktTrifft). | `fakt.trifft`, `schicht` | bewegt |
| Le Soll descend, par des fils, vers chaque signal et chaque bâtiment. | `kette.sollfaden`. Les fils vers les gares sont dessinés par la couche kern (`rk.ziel`). | bewegt (profilSollAusGesamt, Soll des conditions sous clé) |
| L'écart remonte. | `kette.abweichung` (Einsatzleitung → tour, 69 Std.) ; écart des gares : couche kern (`rk.vergleich`) | bewegt |
| Les écarts s'additionnent : un clic descend de l'écart à la gare, au projet, au profil, puis à l'action. | `innen("g3")` : Baustelle A, Baustelle C → Einsatzleitung → « Bestätigung nachfassen » ; `warum(luecke)` | bewegt. Le montant par projet de g3 s'affiche « wird korrigiert (Korrektur 13) ». |
| Effets croisés d'une action (remplaçant → Unterkunft, LV). | `kreuz.ersatz` | gestrichelt |
| Effets croisés entre les maillons (querwirkung). | `kreuz.glieder` | grau. Programmé, mais pas d'historique en W11. |
| Une seule liste de priorités : 3 cartes au plus par bâtiment. | `karte.<profil>` (14) | bewegt (profilRegelkreis : aktionen.slice(0,3)). Les cartes sont remplies avec ce que W11 lit (Engpass, conditions ouvertes). Les autres places restent vides et grises, « nicht gelesen ». |
| Ce qui ne se traduit pas en heures (Kraftstoff, System). | `bed.kraftstoff` (« 7 Belege ohne Betrag »), `bed.system` | bewegt / gestrichelt |
| Mécanique des Handlungsketten. | `kette.*`, `kette.*.n`, `kette.weiche`, `kette.mauer`, `kette.veraltet`, `kette.sammelja` | bewegt. Le gemeinsames Ja (`kette.sammelja`) est gestrichelt, car SAMMEL_JA_ERLAUBT = false. |
| Les chaînes du concept sans ketteDefinition. | `kette.konzept` | gestrichelt |
| Wochenplan ⟳ Zwilling (scénario S-020). | `wochenplan.zwilling`, scénario « Wochenplan ⟳ Zwilling » | bewegt |

#### Ch. 4 — Soll et Ist sans saisie, les Fristen

| Point du concept | Ids | Statut |
|---|---|---|
| Ist avec pastille de fraîcheur ; une valeur trop vieille est grisée. | `frische.g*` | bewegt (voir règle 1) |
| Origine du Soll : l'échelle des 6 rangs. | `soll.g*` (rang 6 allumé) ; escalier `rk.ziel` (couche kern) | bewegt |
| Bestätigen / Ersetzen ouvre le Regler. | `soll.g*` → oeffnen « Regler · Ziele » | bewegt |
| Flèche « resserrer » sur un Soll tenu 4 semaines. | Cône gris sur `soll.g2..g5`, `soll.g7` | grau. Programmé (`sollBewertung.vorschlag`, ReglerF2b « enger möglich »), mais pas déclenché : W11 a moins de 4 semaines. |
| Un Soll jamais atteint porte sa cause principale. | fakten de `soll.g*` | grau. Programmé (`q2/hauptursache.js`), pas déclenché : moins de 8 semaines. |
| Fristen sur l'objectif. | `innen(prof.*)` → « Fristen » (FRISTEN_KATALOG objektiv) | bewegt |
| Fristen sur chaque étape d'Ablauf. | `frist.schritt` ; horloges du quai dans `innen(prof.*)` | bewegt |
| Relances (cloches). | `frist.relance` : Bestätigung 1 et 3 Tage ; AU 3, 7, 14 Tage ; Netz | bewegt (F2B) |
| Avance des alertes, en ombre portée. | `frist.vorlauf.person_regel` (30 Tage), `frist.vorlauf.fahrzeug` (60, 30, 7 Tage) | bewegt (Q1, F2B) |
| Seuil « veraltet », en poussière. | `kette.veraltet` (plus de 30 Tage sans mouvement, liste en lecture seule) | bewegt (`lib/ketten/veraltet.js`) |
| L'anneau des 3 portées. | `frist.portee` + interrupteur | bewegt. La clé `zwilling:fristen_portee_1213` est éteinte. |
| Les échéances de document sont des cadenas. | Cadenas de `bed.person_regel` et `bed.fahrzeug`, ombre `frist.vorlauf.*` | bewegt |

#### Ch. 10 — qui reçoit quoi

| Point du concept | Ids | Statut |
|---|---|---|
| Chaque carte dit sa règle au survol. | `karte.*` : fakten « Regel n · … » | bewegt |
| La taille du bâtiment suit la charge. | `prof.*` | bewegt |
| Les 76 lignes du Cockpit. | `prof.cockpit` | bewegt |
| La Vertretung : aller et retour (scénario S-013). | `ver.*`, scénario « Vertretung eines abwesenden Titulars » | bewegt (vorschlag + zwilling_vertretung_setzen) |
| Les 4 mécanismes de distribution. | Déjà dans `schicht-wechsel.js` (I102 : Kompass, Band, Meine Schritte, Netz-Motor) et `kat.regel.*` (kern) | ailleurs. Je ne les ai pas redessinés. |
| Le moteur unique de distribution. | — | ailleurs (kern et wechsel) |
| Les étapes d'argent, visibles sous le cadenas des droits. | `verteilung.geldschritte` | gestrichelt. Aujourd'hui, « Meine Schritte » masque les étapes de Lohn et de Geld. |

#### Ch. 11 — les 15 boucles de profil

| Point du concept | Ids | Statut |
|---|---|---|
| La boucle sur le toit (Soll → Ist → écart, origine). | `ziel.*` et l'anneau du toit ; `innen(prof.*)` → « Dach » | bewegt. L'Ist n'est pas lu en W11. |
| Les leviers en boutons sur la façade. | `hebel.*` | bewegt |
| Où l'Ist est mesuré : un fil vers le module. | — | fehlt. `stadt.json` ne relie pas un objectif à un module. Le lien est seulement dans le texte de `infoBasis`. |
| Le poids : l'épaisseur du fil. | `gewicht.<profil>` (13) | Épais pour le profil qui tient l'Engpass (bewegt). Les autres sont fins et gris, « nicht gelesen » : l'adaptateur ne fournit pas `gewicht`. |
| Le quai : les trains rangés par heures en jeu, chacun avec son horloge. | `innen(prof.*)` → « Bahnsteig » (Abläufe de ses Funktionen, Frist de l'étape) | Les trains et les horloges sont bewegt. Le rang par heures en jeu est grau (« nicht gemessen »). |
| 3 cartes « Wartet auf dich » au plus ; « Alles erledigt » seulement si c'est vrai. | `karte.*` | bewegt |
| À la fenêtre : le titulaire, la Vertretung et le porteur du jour, comptés. | `innen(prof.*)` → « Fenster », 3 silhouettes | Vertretung : bewegt. Porteur du jour : grau, nicht gelesen. |
| Les 2 profils du terrain. | `prof.mitarbeiter`, `prof.sakra`, `ma.band` (MaZwilling) | bewegt |

#### §F — premier clic (`innen`)

- **Gare** (`g1..g7`) : la perte se ramifie par projet, puis par profil, puis par action. On voit aussi :
  - le Soll et son origine ;
  - l'Ist et sa fraîcheur ;
  - les signaux qui la bloquent ;
  - les heures arrêtées, en rouge.
- **Bâtiment** (`prof.*`, `karte.*`) : la façade s'ouvre. Dedans : le toit, la fenêtre, l'entrée avec ses cartes, les leviers, les Fristen, le quai, et les fils vers sa gare ou son signal.
- **Signal de voie** (`bed.*`) : les heures bloquées (« nicht gemessen ») et les Schichten touchées (« nicht gelesen »). On voit aussi la cause, et les fils vers le bâtiment et vers la gare.
- Les autres ids n'ont pas de vie intérieure. `warum`, `verlauf` et `undWenn` répondent pour tous les ids. `undWenn` renvoie aux simulateurs `uw.1` à `uw.4`.


### 9.B

#### Kapitel B — Turm, Ring, Organe, Hände (Agent B, 15.12.)

Quelle : `VIVANT-1215.md` (v3) Kap. 1, 2, 5, 7, 8, 14, Anhang, §F. Datei : `schicht-kern.js`, `motor-kern.json`.
Status : **bewegt** = programmiert (Code geprüft), **gestrichelt** = im Konzept, noch nicht programmiert, **fehlt** = nicht gezeichnet (Grund).
Jedes id unten hat `info().kapitel / ebene / programmiert / oeffnen`, `warum(id)`, `verlauf(id)` ; `innen()` für Turm, Ring-Stationen, Pavillons, Hände.

#### Kap. 1 — Die Idee
| Punkt | ids | Status |
|---|---|---|
| Der Turm ist der Zwilling-Regler | `zw.tuerme`, `zw.kompass`, `zw.netz` | bewegt |
| Der Turm atmet mit dem Motor (Welle je Lauf) | `motor.uhr` (Welle am Fuß + Leuchten der Türme im Takt der Uhr) | bewegt (Takt pg_cron 15 Min. ; letzter Lauf : nicht gelesen) |
| Eine Schleife, Profile, Module, Organe, Karten, Ausbreitung, Regler | andere Schichten (Kette, Netz) + `org.*`, `aus.*`, `sicht.regler` | bewegt |

#### Kap. 2 — Der Regelkreis (Ring, 6 Stationen)
| Punkt | ids | Status |
|---|---|---|
| Ring um den Turm, Soll → Σ → Regler → Stellglieder → Unternehmen → Ist | `ring`, `ring.soll`, `ring.sigma`, `ring.regler`, `ring.stell`, `ring.unternehmen`, `ring.ist` | bewegt (goldene Lichter) |
| Rückweg über den Beobachter | `ring.beobachter`, `rk.beobachter` | bewegt, blau gestrichelt + durchsichtige Stunden (= geschätzt) |
| Σ : Abweichung, Farbe | `ring.sigma` (69 Std. aus `A.kette().luecke`) | bewegt |
| Σ : Tendenzpfeil | `ring.sigma` | grau : „nicht gemessen“ (nur eine Woche Übungswelt) |
| Σ : Prognose | `ring.sigma` | gestrichelt (Konzeptvorgabe) |
| Störungen = blaue gestrichelte Blitze von außen | `rk.stoerung`, `stoer.*` | bewegt |
| Vorsteuerung (Störung → Regler, vor dem Ist) | `rk.vorsteuerung` | bewegt, teilweise (Sofort-Vorhersage fehlt im Code) |
| Geschätzte Stunden durchsichtig | `ring.beobachter`, `rk.beobachter` | bewegt |
| Soll-Treppe, Vergleich, Hebel, Alarm | `rk.ziel`, `soll.rang.*`, `rk.vergleich`, `rk.hebel`, `rk.alarm` | bewegt (schon vorher da) |
| 4 Regeln auf der Kette | Agent A | — |

#### Kap. 5 — 12 Fähigkeiten
| Punkt | ids | Status |
|---|---|---|
| 12 Lichter am Turm | `faehig.1` … `faehig.12` | bewegt (an / zum Teil) |
| Optimieren | `faehig.8` | gestrichelt (kein Optimierer im Code) |
| Ungewöhnliches erkennen | `faehig.5` | gestrichelt (stadt.json : „nein“) |
| Rest von Vorhersehen | `faehig.4` | gestrichelter Halo um ein orangenes Licht |
| Zwilling-Band, Wirkung vorab, nach Wirkung sortiert | Agent E (Seite) | — |

#### Kap. 7 — Organe und Anschlüsse
| Punkt | ids | Status |
|---|---|---|
| 7 Pavillons mit ihren echten Bausteinen als Fenster | `org.sinne`, `org.voraus`, `org.vorschlag`, `org.sim`, `org.haende`, `org.gedaechtnis`, `org.stimme`, 184 `as.*` | bewegt |
| Zwei Welten = Zwillingstürme, Anschluss 1 | `anschl.1` | **bewegt, voll** : im Code an (zustand.js, zwilling:ein_zustand_1213). Das Konzept wollte gestrichelt : der Code gilt. |
| 7 Brücken (voll wenn fertig, sonst halb gestrichelt) | `anschl.1` … `anschl.7` (zwischen den Türmen + Bogen jedes Pavillons zum Turm) | 1 und 3 voll ; 2, 4, 5, 6, 7 halb gestrichelt |
| Isolierte Assistenten ohne Draht | `as.*` mit `programmiert: false` | gestrichelt, kein Draht ; verbundene haben Draht (voll / gestrichelt bei „teilweise“) |
| Ungelesene Gedächtnisse = Draht durchgeschnitten | `org.gedaechtnis`, `as.J18 J19 S9 S2 P4 U4 N12` | gestrichelt (durchgeschnittener grauer Draht) |
| Simulatoren mehrfach | `org.sim`, `as.J7 P6 P9 K2 PJ4 PR5 KS7` | gestrichelt |
| „heute / verbunden“ beim Überfahren | `info().fakten` von `org.*` und `as.*` | bewegt |
| Feder der KI neben der Stimme (formuliert nur um) | `ki.feder` | bewegt (bewusst außerhalb, hinter smart.kein_modell) |

#### Kap. 8 — Vorbilder
ch.8 = Vorbilder, nicht dargestellt (Entscheidung REPRISE : kein Name, kein Logo). Die Verhaltensweisen bleiben dort, wo sie hingehören : Beobachter (`rk.beobachter`, `ring.beobachter`), Fahrkarten-Optionen (`aus.*.*`), eine Hand für Simulation und Ausführung (`org.sim`, E-0033 zum Teil).

#### Kap. 14 — Autonomie je Aktion
| Punkt | ids | Status |
|---|---|---|
| Jede Hand trägt eine Lehre mit 5 Kerben | `hand.<Katalogzeile>` (16 Zeilen = 18 Aufträge + Dauerauftrag), `ap.<domäne>` (8 Autopilot-Domänen) | bewegt : gold bis Startstufe, grün = Stufe, ab der sie handelt |
| Kerbe 5 | `auto.5` | gestrichelt (nur 3 Zeilen, sonst Refus 0A000) |
| Netz-Entsprechung (0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch, 3 Auto, Ja) | `info().fakten` jeder Hand | bewegt (Migration 20261213140000) |
| Verlauf : Ausführungen, Korrekturen, Fehler | `hand.*`, `ap.*`, `auto.verlauf` | „nicht gemessen“ (zwilling_autonomie_messung ist in der Übungswelt leer) |
| Heutige Stufe | `hand.*`, `ap.*` | „nicht gelesen“ (kommt vom Server) |
| Spur jeder Aktion im Gedächtnis | `hand.spur` | bewegt (zwilling_eine_hand_spur) |
| Lohn | `hand.0b90588354` | grau, ohne Link, Stufe 1 |
| Lexoffice nie automatisch | `ap.geld` (rotes Schloss) | bewegt (Schutz) |

#### Anhang — Katalog
| Punkt | ids | Status |
|---|---|---|
| Beim Überfahren einer Hand : Bereich, Modul, Fenster, Entscheidung/Aktion, Auslöser, wer heute, Zielprofile, Wahl der Inhaberin / Vorschlag | `hand.*` | bewegt — Wortlaut aus KATALOG-1213.json (16 Zeilen in der Schicht, weil der Adapter nur Zählungen liefert) |
| 1535 Zeilen | `kat`, `kat.dom.*` (Instancing) | bewegt (schon vorher) ; Hände gruppiert, nicht 1535 Objekte |

#### §F — Klicks
| Klick | innen() | Öffnen |
|---|---|---|
| Turm `zw.tuerme` / `ring` | großer Ring + Tafel : Gesamt-Soll, Σ, 12 Fähigkeiten, letzter Motor-Lauf (nicht gelesen) | Lage › Leitstand |
| `ring.soll` | goldene Fäden zu g1…g7 mit Startwerten | Zwilling-Steuerung › Ziele |
| `ring.sigma` | Abweichung, Engpass, Tendenz (nicht gemessen) | Lage › Leitstand |
| `ring.regler` | 10 Reiter (Stellschrauben) | Zwilling-Steuerung |
| `ring.stell` | Fäden zu allen aktiven Händen | Zwilling-Steuerung › Selbstständigkeit |
| `ring.ist` | Messung und Stand je Glied | Zwilling-Steuerung › Glieder |
| Pavillon `org.*` | Fenster aller Bausteine + Brücke zum Turm | Lage › Zwilling |
| Hand `hand.*`, `ap.*` | Zeile, Lehre, Verlauf | Josan-Assistent · Auftrag / Selbstständigkeit (Lohn : nichts) |

#### Inventar (PRUEFUNG.md §7, kern)
Die E-ids stehen in `info().fakten` unter „Inventar E-…“ (Tabelle `INV` in `schicht-kern.js`). Nicht gezeichnet, nur genannt : E-0005 (Soll-Kaskade, Agent D), E-0015 (Gewicht je Profil), E-0022 (Weg einer Schicht), E-0067 (Totzeit je Geschwindigkeit), E-0071, E-0072…E-0080 (Fristen : Agent D / Reiter Fristen), E-0091 und E-0057 (noch nicht programmiert).


### 9.C

#### Kapitel C : chapitres 6, 9, 13 et 17, et le §F pour mes éléments

Agent C, couche `netz`, fichiers `schicht-netz.js` et `motor-netz.json`. Ils sont générés par `scratchpad/netz/gen.py` et `gen_motor.py` à partir de `vorlage.js`.

Statuts :
- **bewegt** : programmé dans le code, l'élément est plein et bouge ;
- **gestrichelt** : prévu par le concept, « noch nicht programmiert » ;
- **fehlt** : absent, avec la raison.

Chaque statut a été vérifié dans `src/` le 15.12.

#### Ch. 6 — Le Zwilling dans chaque module

| Point du concept | Ids | Statut |
|---|---|---|
| Les 9 quartiers avec leurs modules | `ber.1`…`ber.9`, `mod.<view>` (72) | bewegt. Les Bereiche viennent du code (MODUL_KARTE) : Planung, Abläufe & Koord., LN & Projekte, Geld, Ressourcen, Verwaltung & Konf., Kommunikation & Smart, Leitung, Zwilling. Le concept a « Terrain » et « Wochenplan & Zentrale » à la place de « Leitung » et « Zwilling ». |
| Chaque module a sa lampe et sa phrase | 1 InstancedMesh de lampes par Bereich (id `ber.n`) ; phrase = `info(mod.*).satz` (MODUL_KARTE) | bewegt. Lampe dorée = phrase « fait », orange = « geplant », grise = Lohn, bleue = vue du Zwilling. Les lampes pulsent. |
| Exemples « 4 Bestätigungen gefährdet », etc. | — | fehlt : ce sont des chiffres vivants. La maquette n'a que la phrase de MODUL_KARTE, pas de compteur en direct. |
| Le quartier Terrain (Mitarbeiter-App) à part | `ter` (devant, hors du boulevard, x 58..99, z 72.6..81.4) | bewegt |
| Ses 7 modules (Heute / Mein Zwilling, Einreichen, Profil·Nachweise, Kraftstoff-Anfrage, Fahrgemeinschaft, Checkliste·Unterweisung·Aushang, Arbeitsunfall·Bautagebuch) | `ter.heute`, `ter.einreichen`, `ter.nachweise`, `ter.tank`, `ter.fg`, `ter.aushang`, `ter.unfall` | bewegt pour les 7, tous derrière une clé : `ma:zwilling_einfach_1213`, `zwilling:raccord_7_1213`, `zwilling:modul_verhalten_1213`, `n3:q2_reste_1213`. Fichiers : maKette.js, wasPassiertJetzt.js, nachweisFolgen.js, TankPlanVorschlag.jsx, absageWeiter.js, aushangVorSchicht.js, alarmZwilling.js. |
| Les employés en points, comptés, jamais nommés | `ter.punkte` (1 InstancedMesh, 33 points) | bewegt. Ce sont les personnes ayant une Schicht le Mo 14.12. dans l'Übungswelt W11 (A 15, B 9, C 9 ; 6 + 2 non confirmées, en orange). Source : commentaire des 3 Kästen dans `scripts/planspiel-1215/zahlen.mjs`. |
| « Kann nicht mitfahren » fait monter une lumière et recompose la Fahrgemeinschaft | `ter.fg`, `ter.licht` | bewegt : la lumière monte vers `zw.tuerme` et le point change de groupe. Le code : fgAbsagen → mitfahrtAbsagen → meldeTeilnehmer, puis VERHALTEN.fahrgemeinschaft_plan. Les groupes de 3 dessinés sont un **exemple** : l'Übungswelt n'a pas de Fahrgemeinschaften. |
| Les 2 profils du terrain dans le quartier Terrain | `prof.mitarbeiter`, `prof.sakra` (couche kette) | fehlt chez moi : ils appartiennent à l'agent A, qui les dessine à x 2..8, z ≈ 29. Ils sont reliés par `bezug("ter")`. |

#### Ch. 9 — L'app telle qu'elle est

| Point du concept | Ids | Statut |
|---|---|---|
| Chaque quartier montre son nombre de lignes (décisions, actions, alertes) | Étiquette de `ber.n` et de `ter`, plus les `fakten` « Katalog (Kap. 9) » | bewegt. Le total vient de `A.katalog().nachDomaene` (champ **d** du catalogue, pas **v**). La répartition par type vient de KATALOG-1213.json (champs d × art), comptée par gen.py. Les chiffres du code sont **identiques** au concept : Planung 180 (64/71/45), Terrain 161 (31/63/67), Abläufe 215 (71/130/14), LN 163, Geld 132, Ressourcen 162, Verwaltung 178, Kommunikation 231, Zentrale 113. |
| « Wochenplan & Zentrale » | Affiché sur `ber` « Leitung » | gestrichelt : c'est une proposition. Le code n'a pas de Bereich « Zentrale ». Le Bereich « Zwilling » n'a pas de domaine dans le catalogue. |
| Un clic sur un quartier ouvre son catalogue | `oeffnen` de `ber.*` et `ter` vers la route de `kat.dom.<d>` (/mein_zwilling, Verteilung) | bewegt. `bezug` relie aussi `kat.dom.<d>` de la couche kern. |
| Le petit pont gardé vers Lexoffice, « nie automatisch » | `lex.bruecke` (de `mod.fuel` à travers le boulevard, cadenas, socle « Lexoffice » en pointillé) | La Freigabe à la main est programmée (LexofficeStatus, `lexoffice_nie_automatisch` = true, migr. 20261214160200). Le pointillé du pont et du socle dit seulement « dehors, jamais automatique ». Aucune autre couche ne dessinait ce pont : vérifié avec grep, `schicht-wechsel.js` n'a qu'une carte Tankbeleg. |
| Ce que l'app ne fait pas est absent | `lex.bruecke` (E-0738) | bewegt : rien d'autre n'est dessiné. |

#### Ch. 13 — La propagation

| Point du concept | Ids | Statut |
|---|---|---|
| Les 8 événements allument chacun leurs bâtiments | `ev.krank` … `ev.unfall` : des arcs fixes de l'événement vers chaque `prof.*` (via `ZS.wo`) | Voir le détail ci-dessous. |
| Ce sont les 10 chaînes qui bougent ; le reste est en pointillé | Arc bleu plein = profil porteur d'une étape de la chaîne liée (table KETTE_TR, src/lib/ketten/*.js). Arc gris en pointillé = pas couvert. Arc rouge = alarme. | **Krank** (kette abwesenheit) : Einsatzleitung, Fahrgemeinschaft, Unterkunft pleins ; Lohn et LN-Management en pointillé. **Planänderung** : aucune chaîne, tout en pointillé (la « Wirkung vor dem Speichern » montre seulement l'effet). **Neuer Auftrag** : tout plein. **Baustellenende** : Material, Unterkunft, LN pleins ; Projektmanager en pointillé (le code donne la clôture au Teamleiter). **Aufnahme** : Verwaltung plein ; Material (PSA), QM et Lohn en pointillé. **Nachweis/TÜV/FS** : tout plein (Vorsteuerung programmée, smart.vorschau_kette). **LN abgelehnt** : aucune chaîne, tout en pointillé, Sakra compris (pris dans le tableau du concept). **Arbeitsunfall** : alarme GF pleine (VERHALTEN.arbeitsunfall_gf_alarm) ; le reste est en pointillé, avec la mention « nur über Netz-Ablauf » quand le Netz-Ablauf arbeitsunfall le porte. |
| Vorsteuerung (anticipation) | `innen(ev.*)` : trait bleu vers `rk.vorsteuerung` | Plein seulement pour `ev.ablauf`, en pointillé pour les 7 autres. |
| « Und wenn? » : deux fantômes côte à côte | `undWenn(ev.*)` → `geister` [A, B] (simulateurs `uw.n` de la couche zeit) ; `innen(ev.*)` dessine les 2 sphères fantômes | bewegt. Pour `ev.aufnahme`, le fantôme B est en pointillé : il n'y a pas de second simulateur. L'association événement → simulateur est une proposition. |
| « übernehmen » ouvre l'écran existant | `undWenn(ev.*).uebernehmen` {label, route} + l'étiquette « übernehmen → … » dans innen | bewegt (route existante, par exemple /plan, /projekte, /dokumente, /lage, /ln) |
| Le simulateur commun unique | `sim.ereignisse` : fils en pointillé de chaque événement vers `uw.kopie` | gestrichelt : l'Anschluss 4 est « teil ». `uw.kopie` n'a pas été modifié. |
| Scénarios S-002…S-009, S-010, S-012, S-014 | `netz.ereignisse` (8 étapes nommées comme l'inventaire), `netz.unfall` (« Kaskade Arbeitsunfall im Netz »), `netz.waswaere`, `netz.eskalation` | bewegt |

#### Ch. 17 — Mise en œuvre

| Point du concept | Ids | Statut |
|---|---|---|
| Les 8 étapes en chemin autour de la ville, pleines si faites | `schritt.1`…`schritt.8`, avec `schritt.weg` (côté est) | 1 et 3 pleins (« an ») ; 4 à 7 en pointillé orange (« teil ») ; 2 et 8 en pointillé, `programmiert: false` (« nein »). Source : stadt.json#konzept.schritte. |
| La base existante (53 modèles, ~90 briques, mesure des délais, rejeu de 4 semaines, 10 chaînes, Soll LV Offenbach) | `basis.1`…`basis.6` (pierres dorées sur le boulevard nord) | bewegt |
| Garde-fous : la paie, la trace, seul l'existant est mesuré, chaque clé a sa fiche | `schutz.1`…`schutz.4` (portes avec cadenas) | bewegt. Schutz 4 est en réalité partiel : 61 Schalter n'ont pas de fiche (`schalter.ohneFiche`). |
| Limites en pointillés honnêtes : heures, effets croisés, prévision, anomalies, optimisation | `grenze.1`…`grenze.5` (à l'horizon nord, près de `phase.spaeter`) | gestrichelt |

#### §F — Mes éléments au clic

| Élément | innen | warum / verlauf / undWenn |
|---|---|---|
| Train `dossier.*` | Sa ligne : étapes passées en cubes verts, étape en cours (horloge, porteur « nicht gelesen », motif), étapes suivantes en pointillé. Arcs depuis les starters et signaux qui l'ont lancé, et vers les Abläufe qui suivent. | warum : dossier → motif → fonction → Ablauf → starter/signal. verlauf : les étapes. undWenn : `uw.6`. |
| Lumière `sig.*` | Chemin vers la tour, et les Abläufe qu'elle a lancés | verlauf : neu → in_arbeit → erledigt / verworfen |
| Quartier `ber.*`, `ter` | Anneau-lampe sur chaque module, plus un tableau des phrases (lampe, phrase, « x von y Verhalten programmiert ») | — |
| Éclair `ev.*` | Ce qu'il frappe (plein ou pointillé, avec « Kette / nur Netz-Ablauf / noch nicht programmiert »), la Vorsteuerung, 2 fantômes, « übernehmen », le simulateur commun en pointillé | warum : ev → rk.stoerung. verlauf : 4 temps. undWenn : complet. |
| Élément en pointillé | `programmiert: false`, sans `oeffnen` | — |

Pour tous mes ids, `info()` donne `kapitel`, `ebene`, `programmiert`, `oeffnen` (depuis le registre) et `fakten` « Inventar » (les ids E-…/I-… du banc).

#### Liste du contrôleur (V8)

153 manques avant ; 0 manque « netz » au banc après (copie locale du banc : PRUEFUNG.md n'a pas été réécrit).

- Les 122 Drähte sont cités (ids I-…) dans `weiche.*` et `abl.*`.
- Le moteur 15 min, le pult, le calcul, l'apprentissage et les 17 écrans du Netz sont dans `netz.motor`, `netz.pult`, `netz.rechnen`, `netz.lernen` et `netz.schirme` (la Netz-Zentrale, à l'ouest).
- `mod.konzept73` est renommé `mod.konzept`.
- Les places 2D `netz.fahrplan` et `netz.abh` sont ajoutées.


### 9.D

#### Kapitel D — Zeit, vier Geschwindigkeiten, Blicke, Montagmorgen (Kap. 12, 15, 16 und §F)

Agent D · Dateien : `schicht-zeit.js`, `motor-zeit.json`, `schicht-wechsel.js` (nur `info()` : kapitel / ebene / programmiert).
Statut : **bewegt** = im Code programmiert, bewegt sich · **gestrichelt** = im Konzept, noch nicht programmiert · **fehlt** = nicht gezeichnet (Grund).
Alle Status wurden im Code geprüft (Pfad in `info().datei` / `funktion`).

#### Kap. 12 — Die vier Geschwindigkeiten, das Lernen, der Alarm

| Punkt des Konzepts | Ids | Statut |
|---|---|---|
| 4 Geschwindigkeiten = 4 Zooms (Unternehmen · Monat, Projekt · Woche, Profil · Tag, Schicht · Stunde) | `zeit.v.unternehmen`, `zeit.v.projekt`, `zeit.v.profil`, `zeit.v.schicht` (Ringe am Takt-Turm) ; `zeit.zoom.*` (vier Eck-Rahmen in der Stadt : ganze Stadt · Linie der Baustelle B · Gebäude Einsatzleitung · Zug einer Schicht) ; `zeit.achse` | bewegt (q5t7/tempo.js, Schlüssel `zwilling:q5_t7_1213`) |
| Jeder Zoom zeigt Rhythmus und Totzeit | Etiketten der Ringe und der Rahmen (Totzeit = grauer Bogen) | bewegt ; die Totzeit selbst : nicht gemessen (grau) |
| Alte Zoom-Stufen → Geschwindigkeit | `ZS.TEMPO[i].stufen` : Stadt = 1, Baustelle = 2, Gebäude = 3, Zugfahrt und Stunde = 4 und 5 | — (für Agent E) |
| Der Soll fällt von einer Geschwindigkeit zur nächsten | `zeit.soll.1` (Monat → Woche), `zeit.soll.2` (Woche → Tag), `zeit.soll.3` (Tag → Stunde) | bewegt (`sollKaskade`, Schlüssel q5_t7) |
| Fünfte, langsame Schleife | `rk.lernen` (Schicht Kern, nicht neu gezeichnet) ; mein Band `zeit.lernband` vom Monats-Ring zum Ring | bewegt (`lernenMonat`, `monatsLernen`) ; schlägt vor, entscheidet nicht |
| Alarmkanal direkt zur GF | `rk.alarm` (Schicht Kern) ; bei mir nur ein Schild am Turm, das `rk.alarm` öffnet | bewegt (bei B) — nicht doppelt gezeichnet |

#### Kap. 15 — Die drei Blicke und die Einstellung auf einer Seite

| Punkt des Konzepts | Ids / Funktion | Statut |
|---|---|---|
| Blick Leitstand : Kamera auf der Kette, die Kette der Woche und ihr Engpass, 4 Kacheln, Ausnahmen nach Stunden, je Profile + Optionen + Knopf | `ZS.BLICKE.leitstand` (licht : g1–g7, Engpass, `kachel.*`, `aus.n` mit Optionen `aus.n.k`, Zeitregler) | bewegt (ausnahmen.js : nach Stunden sortiert, 2–3 Optionen) |
| „Eine Meldung ohne Aktion wird nicht gezeigt“ | — | gestrichelt im Text : der Code blendet sie nicht aus, er gibt ihr „In die Aufgabenliste“ als Option (ausnahmen.js:82) |
| Zeitregler : eine Woche nachspielen oder die Vorschau | `zeit.regler`, `zeit.vorwoche`, `zeit.woche`, `zeit.naechste` | bewegt |
| Blick Mein Zwilling : Kamera auf ein Gebäude, Ziele, Gewicht, höchstens 3 Aktionen | `ZS.BLICKE.mein` (licht : `prof.p`, `ziel.p.n`, 3 `hebel.p.n`, Vertretung, `matrix.p`) | bewegt |
| Blick Regler : ein Ziel berühren → alle Stellschrauben leuchten | `ZS.reglerZiel(id)` (gN, `ziel.p.n` oder `rk.ziel`) | bewegt |
| … mit der Wirkung auf 4 Wochen (Durchspielen) | `zeit.rueckblick`, `zeit.geist.kw47…50`, `uw.5` | bewegt (rejeuReglage, FristDurchspielen) ; Übungswelt : nicht nachgespielt |
| … Querwirkungen gestrichelt | `zeit.quer` (blau gestrichelt vom Engpass zu den nächsten Gliedern, Unterkunft, LV) | gestrichelt (Raten gemessen in lernen.js#querwirkung, Wirkung einer Einstellung nicht durchgerechnet) |
| Einstellung auf einer Seite : Träger, Vertretung, Ziele, Stufe je Profil | `matrix`, `matrix.<profil>` (15 Zeilen, Südost) ; `ZS.matrixZeile(p)` für den Hover im Zoom Unternehmen ; `innen(matrix.p)` legt die Zeile über das Gebäude | bewegt (Regler › Übersicht, EineSeite) ; Träger : gezählt, in der Übungswelt nicht gelesen ; Stufe : je Katalogzeile (Start 1–2, Lohn 1) |
| Hover der Matrix direkt auf `prof.*` | — | fehlt bei mir : `prof.*` gehört Agent A, der Tooltip Agent E (`ZS.matrixZeile` ist bereit) |

#### Kap. 16 — Der Montagmorgen

Szenario `montag` (« Montag 05:40 → 05:52 (Kap. 16) »), genau die Tabelle des Konzepts. Knopf `zeit.montag` (▶ auf dem Zeitband, Mo 14.12.).

| Zeit | Ids | Statut |
|---|---|---|
| 05:40 Krankmeldung in der Mitarbeiter-App, Baustelle B (erfunden), Blitz, Licht zum Turm | `prof.mitarbeiter`, `kat.dom.terrain`, `bs.B`, `stoer.krank`, `ev.krank` ; blitz + signal | bewegt (impakt.js#abwesenheitsImpakt) |
| 05:40 Wirkung : Zug rot vor Bestätigt, LN-Wagen orange, Fahrgemeinschaft, Bett frei, Lohn erhält die Abwesenheit | `g3`, `luecke.g3`, `g5`, `bed.fahrt`, `bed.unterkunft`, `prof.lohn` (grau) ; `zustand` | bewegt (LN : Schlüssel q6_konzept) ; Lohn grau, ohne Link |
| 05:41 drei Geisterzüge am Bahnsteig der Einsatzleitung, bestätigte Schichten mit Schloss | `zeit.montag.ersatz` (nur bei diesem Schritt sichtbar), `kette.abwesenheit`, `rk.vorsteuerung` | bewegt (ersatzFuerAusfall, ersatzKandidaten ≤ 3) |
| 05:43 eine einzige Karte, Option A | karte `zw.tuerme` → `prof.einsatzleiter`, `aus.1.*` | gestrichelt im Text : die *eine* Karte ist Konzept ; im Code : Ausnahme mit 2–3 Optionen |
| 05:44 alles zugleich nach Ja | hand `kette.abwesenheit.1`, karten an Ersatz, Fahrgemeinschaft, Unterkunft ; hand `g5` gestrichelt | bewegt ; LN nachtragen : gestrichelt |
| 05:52 Bestätigung, grün, Gedächtnis, fünfte Schleife | signal `kette.abwesenheit.2`, `g3` → ok, `org.gedaechtnis`, `rk.lernen`, `zeit.lernband` | bewegt (grün erst bei der nächsten Messung) |

Das Szenario `kette.montag0540` der Kette (Agent A) doppelt diesen Morgen mit anderen Schritten : **zurückziehen** empfohlen.

#### §F — ein Punkt der Zeitleiste

| Punkt | Ids | Statut |
|---|---|---|
| Vorwoche | `ZS.ZEITPUNKTE.vorwoche` (KW 50, Geisterzug, Übungswelt) | bewegt (Übung mit der Vorwoche) |
| Rückblick / Durchspielen | `ZS.ZEITPUNKTE.rueckblick` | bewegt |
| diese Woche / nächste Woche | `ZS.ZEITPUNKTE.woche`, `.naechste` | bewegt |
| ▶ spielt den Montag | `ZS.ZEITPUNKTE.montag = { szenario: "montag" }` | bewegt (Übungswelt, nichts übernommen) |

#### Dazu (Prüfstand, Liste „zeit“)

- 31 Phasen : Leitern am Boden in der Südost-Ecke (`zeit.ph.*`, `zeit.leiter`, Ebene Umsetzung) — Netz-Etappen 0–8 (fertig), Audits + Nachhol-Schichten 13.12. (fertig / teilweise), Planspiel 0–D (B–D gestrichelt), „später“ (gestrichelt).
- Szenarien S-011, S-015, S-017, S-019, S-021 als `s011` … `s021` ; `blicke` (die drei Blicke nacheinander).
- Hierarchien EB-01, 02, 04–08 und die Elemente E-07xx in den `fakten` (Spalte „Inventar“).
- Gesten : `warum`, `verlauf`, `undWenn`, `innen` für meine Ids.


### 9.E

#### Kapitel E — Interactions et scène (§A, §C, §F, gestes du ch. 5 côté page)

Agent E, 15.12. Fichiers : `stadt/kern.js`, `stadt/seite.js`, `stadt/stadt.css`, `index.html`, `adapter.js` (et `bauen.mjs` copie `katalog-1213.json`, à la demande de l'agent B).
Statuts : **bewegt** = programmé et vérifié dans la maquette · **gestrichelt** = dessiné, mais il manque la donnée ou la couche · **fehlt** = absent (raison).

#### §A — La scène

| Point du concept | Où (ids, API) | Statut |
|---|---|---|
| Ville vue d'en haut, crème et or, clair le jour | `ZS.thema(true)` : fond et brouillard crème, sol et ballast éclaircis, lumières claires ; étiquettes `--zs-*` lisibles (encre foncée, halo crème) | bewegt |
| Sombre le soir | `ZS.thema(false)` : la ville sombre d'avant | bewegt |
| Suit le thème + bouton jour / soir | `prefers-color-scheme` (écoute du changement) ; bouton « Abend / Tag » en coin, pose `data-theme` sur `<html>` | bewegt |
| Les éléments gardent leurs couleurs (demande de la propriétaire) | seul le décor change (`ZS.boden`, ballast des `gleis`) ; couleurs d'Abteilung intactes | bewegt |
| Au centre la tour, autour la ligne circulaire, plus loin les profils et les modules | disposition des couches A–D (pas E) | — (couches) |
| Tout en bas, la frise du temps | `#zs-zeit` (scénarios des couches) ; ▶ joue le scénario d'id `montag` | bewegt |
| Dans un coin, bouton discret **Ebenen** | `.zs-ecke [data-pop=ebenen]`, 10 interrupteurs | bewegt |
| Dans un coin, bouton discret **Blick** (Leitstand, Mein Zwilling, Regler) | `.zs-ecke [data-pop=blick]`, `ZS.blick(name)` ; caméra par `schicht.blick` → `ZS.BLICKE` (agent D) → défaut kern ; « Einstellung » si D la fournit | bewegt |
| 4 vitesses = 4 zooms, chacun affiche son rythme | Unternehmen · Monat, Projekt · Woche, Profil · Tag, Schicht · Stunde ; caméra `ZS.TEMPO[i].kamera()` si présente | bewegt |
| La flèche du Soll d'un zoom à l'autre | « ↓ Soll » entre deux boutons (masquée à 390 faute de place) | bewegt |
| Chaque zoom affiche son temps mort | `ZS.TEMPO[i].totzeit()` dans l'infobulle du bouton (« bis zur Messung ») ; pas sur le bouton (mot interdit sur les tuiles) | bewegt |
| Grammaire du mouvement | légende « Die Sprache der Stadt » (inchangée) ; nouvel effet `rueck` (arc bleu + lumières qui remontent) | bewegt |
| Téléphone : le même graphique, qu'on agrandit du doigt | 3D par défaut à 390 si WebGL et sans reduced-motion ; pinch testé (distance 50,8 → 28,3) ; appui long = menu | bewegt |
| Immobile si l'appareil le demande | reduced-motion → plan 2D par défaut, caméra sans vol, « Warum? » sans pas à pas ; garde-fou fps < 30 inchangé | bewegt |
| Plan 2D sans chevauchement à 390 | noms placés sans collision (dessus, dessous, droite, gauche) ; mesuré : 30 noms, 0 chevauchement | bewegt |

#### §C — Les Ebenen

| Ebene | Préfixes (sans `info().ebene`) | Défaut | Statut |
|---|---|---|---|
| Kette & Bedingungen | `g1..g7` `g5.s*` `bed.` `bs.` `luecke` `lv` `beobachter.` | an | bewegt |
| Abläufe (trains) | `abl.` `dossier.` `zug` `kette.` `fn.` `weiche.` `auf.` `start.` `esk` `blk` `netz` | an | bewegt |
| Signale & Störungen | `sig.` `ev.` `blitz` `stoer` | an | bewegt |
| Verteilung | `prof.` `ver.` `karte` `ziel.` `hebel.` `aus` | an | bewegt |
| Autonomie | `aut.` `auto.` `hand` `kat` | aus | bewegt |
| Fristen | `frist` `glocke` `frische.` `totzeit.` | aus | bewegt |
| Organe & Anschlüsse | `org.` `as.` `br.` `anschl` `uw.` | aus | bewegt |
| Module | `ber.` `mod.` `verh.` `schalter` | aus | bewegt |
| Lernen | `rk.lernen` `zeit.` `lernen` | aus | bewegt |
| Umsetzung | `schritt.` `schutz.` `phase.` `korr.` `audit.` `boulevard` | aus | bewegt |
| toujours visible | `zw.` `rk.` `faehig.` `regler.` `kachel.` `motor.` `soll.` `sicht.` `plan.` `ww.` | — | bewegt (choix : la tour reste au centre) |

Mesuré (couches du 15.12, 07:30) : 192 étiquettes visibles avec les 4 Ebenen par défaut, 471 avec les 10, 408 sans « Kette », `g3` masquée quand « Kette » est éteinte. `info().ebene` d'une couche l'emporte sur le tableau.

#### §F — Les clics

| Point | Où | Statut |
|---|---|---|
| 1er clic : la caméra s'approche | `ZS.zoom(3, wo, ≥20)`, ou cadrage devant `innen` (`ZS.innenRahmen`), `info().kameraAbstand` = minimum | bewegt |
| … l'élément montre sa vie intérieure | `schicht.innen(id, gruppe, ctx)` de chaque couche ; anneau doré au sol toujours | bewegt (le contenu vient des couches A–D) |
| … tout ce qui est relié s'allume, le reste s'estompe | `ZS.fokus(bezug(id))` | bewegt |
| … rien ne quitte le graphique | carte discrète dans la scène (plus de panneau plein écran) | bewegt |
| Bouton doré « Öffnen » → l'écran existant | `info().oeffnen` ou registre (`schirm, route, komponente`) ; affiché, rien d'exécuté | bewegt |
| Échap ou clic dans le vide : un niveau en arrière | pile `S.stapel` (avec la caméra de chaque niveau) ; menu → geste → écran → élément | bewegt |
| « Kein Zugriff » | `A.zugriff(rollen, profil du Blick)` — règle dans `adapter.js` ; testé : Blick Mein Zwilling (Einsatzleitung) sur `g3` → Kein Zugriff | bewegt |
| Le graphique ne montre à chacun que ses droits | le profil du Blick règle seulement « Öffnen » ; la ville entière reste visible | gestrichelt (il faudrait les droits réels de l'app) |
| Élément en pointillé : chapitre + « noch nicht programmiert », sans bouton | `info().programmiert === false` + `info().kapitel` | bewegt |
| Panneau « Zahlen im Register 1215 » (reprise) | gardé dans la carte, repliable | bewegt |
| Clavier : Entrée = 1er clic puis Öffnen, Échap = retour, Maj+F10 / Menü = menu | `tasten()` dans seite.js ; testé | bewegt |
| Ligne par ligne du tableau §F (bâtiment, gare, signal, tour, station, pavillon, train, lumière, carte, main, quartier, objet, employé, éclair, frise) | mécanique commune ici ; le contenu intérieur de chaque sorte est dans `innen()` des couches | voir kapitel-A…D |
| Point de la frise du temps → la ville montre ce moment | frise existante (scénarios), `ZS.ZEITPUNKTE` de D pas encore relié à des boutons | gestrichelt |

#### Gestes du ch. 5 (côté page)

| Geste | Où | Statut |
|---|---|---|
| Bande Zwilling (état, prévision, meilleure action) | infobulle + carte : `info().zustand`, `prognose`, `besteAktion` | bewegt où la couche les donne ; sinon rien (pas de faux texte) |
| Au survol : le chiffre, sa source, son heure | infobulle : 2 faits + « aus: `quelle` (ou écran du registre) · Stand `stand` (ou heure de l'Übungswelt) » ; aussi au doigt et au focus | bewegt |
| Aperçu d'impact | survol / focus ≈ 0,7 s d'un levier → `bezug` s'allume | bewegt |
| Tri par effet | côté couches (quais) | — (couches A, D) |
| « Warum? » | `schicht.warum` → chemin à rebours, pas à pas, effet `rueck` + `signal` ; repli `bezug` | bewegt (repli tant qu'une couche ne répond pas) |
| « Und wenn? » | `schicht.undWenn` → ville fantôme `ZS.geist`, puis « Im Simulator öffnen » (registre, défaut `uw.kopie`) | bewegt |
| Fil de l'objet « Verlauf » | `schicht.verlauf` → petite frise ; repli « Noch kein Verlauf gelesen. » | bewegt |
| Menu au clic droit, appui long (≈ 500 ms), clavier | testé à 1440 (clic droit) et 390 (appui long CDP) | bewegt |
| Matrice du ch. 15 au survol d'un bâtiment en zoom Unternehmen | `ZS.matrixZeile(p)` (agent D) dans l'infobulle | bewegt |

#### Fehlt / à faire ailleurs

- `A.gewicht(profil)` : prêt, mais `daten.json` n'a pas encore `gewichte` (il faut que `scripts/planspiel-1215/zahlen.mjs` appelle `profilSollAusGesamt` du code). Aujourd'hui `null` = « nicht gelesen ».
- Droits réels par utilisateur : la maquette prend le profil du Blick.


## 10. Abweichungen — le code fait foi (décision REPRISE), avec un repère « Konzept: … » sur l'élément

| Élément | Concept v3 | Code (dessiné) |
|---|---|---|
| `anschl.1` · raccordement 1 (les deux mondes) | en pointillé | en plein : relié (zustand.js, `zwilling:ein_zustand_1213`) |
| `zeit.montag` · lundi 05:43 | une seule carte vers l'Einsatzleitung | une exception avec 2 à 3 options (ausnahmen.js) |
| `sicht.leitstand` · Blick Leitstand | une alerte sans action n'est pas montrée | elle reste visible, avec « In die Aufgabenliste » (ausnahmen.js:82) |
| `ber.*` « Leitung » et « Zwilling » | Bereiche « Wochenplan & Zentrale » et « Terrain » | Bereiche du code (MODUL_KARTE) ; le Terrain est un quartier à part (`ter`) |
| ch. 8 | les grands groupes (références) | Vorbilder, nicht dargestellt — aucun nom ni logo de marque |
| `A.gewicht` · poids d'un profil | une épaisseur de fil | lu par le même moteur (profilSollAusGesamt), mais sans valeur d'or au registre Z : affiché « nicht gelesen » |

## 11. Vue d'ouverture en dessin 2D (V15)

Contrôle séparé : `scripts/planspiel-1215/essenz-pruefen.cjs`. Le banc reprend cette section telle quelle à chaque passage ; ses chiffres viennent du dernier passage de `essenz-pruefen.cjs`.

Décisions de la propriétaire appliquées dans la V15 : la ville 3D n'est plus proposée dans la maquette (« une catastrophe ») — le bouton est retiré, le présent banc y accède encore par `ZS.ganzeStadt(true)` pour mesurer l'inventaire ; « Alles » ne montre plus tout d'un coup (« trop d'information auf einmal »).

Huit Blickwinkel, un seul à la fois : Stunden, Störungen, Abläufe, Zwilling handelt, Mein Zwilling, Signale, Alles, Regelkreis. Chaque étape écrit l'état des éléments sous leur nœud ; les étapes où le Zwilling agit attendent « Ja » ou « Nein ». Un clic sur un élément ouvre son schéma : d'abord seulement les familles de ses liens (tirés de `bezug()` des couches), une famille s'ouvre à la demande ; « Alle n Verbindungen » et « Fenster der App » restent disponibles.
« Alles » est progressif : huit domaines autour du Zwilling ; un domaine choisi montre ses liens réels vers les autres (comptés dans `bezug()`), ses familles puis ses éléments dans le panneau ; un champ de recherche trouve un élément parmi tous.

| Contrôle | 390 | 1440 |
|---|---|---|
| Parcours joués (1 Stunden, 8 Störungen, 53 Abläufe, 10 Handlungsketten, 11 Profile, 46 Signale, 1 Regelkreis) | 130 | 130 |
| Étapes jouées | 695 | 695 |
| Réponses « Ja » données | 61 | 61 |
| Erreurs console | 0 | 0 |
| Débordement horizontal de la page | non | non |
| « Alles » : domaines / familles ouvertes / éléments listés | 8 / 65 / 1320 | 8 / 65 / 1320 |
| « Alles » : liens entre domaines affichés (somme sur les 8 choix) | 56 | 56 |
| Recherche « ersatz » : éléments trouvés, le premier ouvre son schéma | 32, oui | 32, oui |
| Schéma de la halte 3 : familles de liens | 8 | 8 |
| « Fenster der App » depuis le schéma → fiche « Bahnhof 3 · Bestätigt » | oui | oui |

Les 1320 éléments sont ceux de `ZS.PLATZ` (tous les ids placés dans la ville) ; chacun a une fiche `info()`.
Non mesuré : fluidité sur machine réelle (rendu logiciel ici) — OUVERT. Le banc de la ville 3D a été relancé sur la V14 : vert.

### V16 (15.12.) — la preuve passe à la vue 2D

- Nouveau Blickwinkel « Szenarien » : les 16 scénarios de `ZS.SZENARIEN` (qui couvrent les 21 de l'inventaire) se jouent pas à pas dans le dessin 2D ; chaque étape liste les éléments qui participent, chacun s'ouvre en schéma.
- Les commandes de la ville 3D au-dessus du dessin (Plan, « 3D-Stadt / Stadtplan », « Netz / Abhängigkeiten ») ne sont plus montrées ; le texte d'en-tête décrit la vue 2D. Le code 3D reste dans le dépôt.
- Banc : voir §0. 2D 390 et 1440 : éléments 914/914 · interactions 706/706 (schéma 326 · id 331 · texte 35 · Szenario 14) · scénarios 21/21 · 1320 ids listés, 1290 schémas ouverts et refermés par clic, 30 éléments de paie grisés sans lien · console 0 · débordement 0.
- `essenz-pruefen.cjs` : 130 déroulés, 695 étapes, 61 « Ja », 0 erreur, aux deux tailles.
- OUVERT : fluidité sur une machine réelle, jamais mesurée ici (rendu logiciel).

### V17 (15.12.) — le dessin devient un instrument de réglage

Demande de la Chefin : le schéma ne doit pas être seulement une lecture, mais l'outil qui règle le jumeau ; tous les paramètres doivent être accessibles derrière le dessin.

- **D'où viennent les réglages.** Trois agents ont relu en entier les inventaires de la nuit (`inventar/1…7`, `INVENTAR.md`, `inventar.json`, `motor-*.json`) et en ont tiré trois relevés : `stadt/einstellungen-1.json` (Regelkreis, Kette, Regler : 223), `-2.json` (Netz, Profile, Katalog, Selbstständigkeit : 761), `-3.json` (Organe, Module, Zeit, Schalter : 286). Le code n'a été ouvert que pour combler un trou précis (valeur de départ, borne, texte de refus). `scripts/planspiel-1215/stell-bauen.mjs` les fusionne dans `stadt/schicht-stell.js`. Les consignes et les opérations des premiers dessins sont résumées dans `stadt/VORARBEIT.md`.
- **Blickwinkel « Einstellen ».** 1270 réglages et gestes, par thème → groupe → réglage, avec recherche. Un clic sur une gare, un service ou la tour montre ce qui s'y règle et ce qui agit dessus. Pour chaque réglage : valeur du moteur, valeur de départ, portée (Firma / Projekt / Profil), règles, qui a le droit, écran de l'app, nom dans le moteur, ids d'inventaire.
- **Le moteur de l'exercice** (`ZS.MOTOR`) applique les règles relevées : bornes, droits par rôle (texte de refus réel), cadenas (paie, Lexoffice, valeurs fixes, concept non programmé), plafond du Soll d'une gare par la précédente, Netz : motif de 3 à 300 signes puis « Simulieren » puis « Übernehmen ». Chaque changement entre au Verlauf (vorher → nachher, qui, pourquoi) et s'annule.
- **Limite dite à la Chefin.** Dans la maquette, un réglage change le moteur de l'exercice, pas l'application. Le concept v3 (règle D.4) disait « rien ne s'exécute dans le graphique » ; la Chefin demande maintenant que le réglage sur le schéma écrive dans le moteur : c'est une décision pour la production, signalée à REPRISE.
- **Gestes « Warum? / Und wenn? / Verlauf »** sur chaque schéma d'élément, lus dans les couches des premières versions. Dans « Alles », le chiffre d'une ligne entre deux domaines ouvre les liens un par un.
- **Banc (§0)**, 390 et 1440 : éléments 914/914 · interactions 706/706 · scénarios 21/21 · réglages 1270/1270 ouverts par clic (860 réglés, enregistrés puis annulés ; 151 refusés par une règle ; 259 sous cadenas ; reste 0 dans le moteur de l'exercice) · console 0 · débordement 0.
- **Trous connus (non inventés).** Les noms allemands affichés des 53 Abläufe, 17 Funktionen, 251 étapes et 46 signaux ne sont pas dans le dépôt : la maquette montre le code, avec la mention « nicht belegt ». L'état réel des clés en production n'est pas lisible : « nicht gelesen ». La colonne « simuliert » n'est pas calculée dans l'Übungswelt.
- OUVERT : fluidité sur une machine réelle ; Zeitregler (Vorwoche / Woche / nächste) pas encore branché sur des boutons en 2D.

### V18 (15.12.) — « Läuft allein » : les 5 niveaux sur le dessin, tous les Abläufe en circulation

- **Demande de la Chefin.** Voir les 5 niveaux d'autonomie ; voir comment tout roule seul, tous les Abläufe reliés, selon le niveau réglé ; régler sur le dessin ; voir l'effet ; moins chargé ; compréhensible sans être expert.
- **Nouvel angle « Läuft allein ».** Une jauge à 5 crans sur la tour du Zwilling, avec un mot simple par cran (meldet nur · schlägt vor · fragt dich · macht selbst · lernt dazu) et la phrase de l'app dessous. Les 10 Bereiche au pied du dessin, chacun avec ses 5 crans (« wie überall » ou sa propre Stufe). Lohn : cadenas, Stufe 1, pas de réglage. Les deux clés « Autopilot » et « Autopilot · Netz » en interrupteurs. Rien n'est enregistré sans « Ja, so einstellen » (règle de l'app). Stufe 5 : refus réel « Stufe 5 ist noch nicht freigegeben. ».
- **Circulation.** Un dossier par Ablauf (53, erfunden), sur ses vraies étapes, Abteilungen et délais. Règle lue dans l'app : dès Stufe 4 le Bereich agit seul, à 3 il prépare et attend un Ja, jusqu'à 2 il propose. Compteurs : étapes sans toi, en attente, libérées par toi. Un « Ja » se donne dossier par dossier. Clic sur une Abteilung : ce qui y attend et les Abläufe qui y passent. Clic sur un point : le trajet du dossier.
- **Honnêteté.** Tant que les deux clés sont éteintes, le point est en pointillé et l'état dit « liefe allein · Autopilot aus ». Ce qui a été exécuté aujourd'hui dans l'app : « nicht gelesen ». Lohn n'est pas joué : le dossier y reste gris un moment, sans bouton.
- **Simplification tenue pour l'exercice.** Le niveau d'une étape d'Ablauf = Stufe du Bereich « Abläufe & Netz », sinon la Stufe générale. Les Stufen 0–3 du Netz par Ablauf et les butées par ligne ne sont pas jouées ici (elles restent dans « Einstellen »).
- **Régler sur le schéma.** Le schéma d'un bâtiment porte une bande « Hier einstellen » : jusqu'à 4 réglages simples, − / +, refus du moteur affiché, suite affichée (« Mitgezogen », « Wirkt auf »), « Rückgängig ».
- **Entrée simple de « Einstellen ».** Sept questions (« Was willst du tun? ») au lieu de la liste des 1270 ; la liste entière reste derrière un bouton.
- **Banc (§0)**, 390 et 1440, sur l'état publié : éléments 914/914 · interactions 706/706 · scénarios 21/21 · réglages 1270/1270 · « Läuft allein » : 5 crans, 10 Bereiche, 2 clés, 53 dossiers, une Stufe réglée puis effacée, refus Stufe 5 · console 0 · débordement 0. `essenz-pruefen.cjs` : 130 parcours, 695 étapes, 0 erreur, aux deux tailles (avant le dernier changement de mots).
- **Ce qui manque encore sur le dessin** : `stadt/LUECKEN-BILD.md` (relevé écran par écran, 25 manques classés). Faits en V18 : n° 1, 2, 4 (file d'attente), 21 (Abläufe en cours). Restent notamment : Soll à chaque halte, Bedingungen, Vertretung dessinée, Fristen à leur place, état du Netz, Zeitraum, Ausnahmen avec options, Mein Zwilling du jour.
- OUVERT : « écrire dans l'app » = programmation de production, décision demandée à REPRISE, rien de programmé. Sur téléphone, les onglets couvrent le haut du dessin : la jauge est doublée dans le panneau. Fluidité sur une machine réelle non mesurée.
