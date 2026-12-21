# PLANSPIEL — couverture du concept (C2-PLANSPIEL-KONZEPT-ABDECKUNG, 21.12.2026)

Question du Chef : « Le Planspiel ne permet pas de faire tout le concept. Où fait-on les simulations ? Où fait-on la
Machbarkeit ? Tout le concept peut-il être suivi par ce Planspiel ? »

**Réponse courte : non, pas aujourd'hui.** Le Planspiel MONTRE presque tout le concept, mais on ne peut y AGIR que sur
deux choses : les réglages (Einstellen : Probe puis « Ja ») et, si une clé est allumée, les écrans Szenarien / Krise /
Vergleich du lieu « Probe ». La **Machbarkeit n'y est nulle part utilisable** : elle est grisée exprès
(`lesen/wasWaere.js:59` : « Die Machbarkeit prüft und entscheidet ein Mensch in der App. Hier wird sie nicht durchgespielt. »).

Base : prod `66a0cfc5a5` (h72). Concept : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (V1),
`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (V2), `docs/planspiel-1215/konzept/1-KONZEPT.md` (concept du Planspiel),
`controle/CONCEPT-COMPLET-INVENTAIRE-1220.md`, lots compte3 L1–L15. Aucun nom, aucun montant.

**Comment l'état (c) est établi — à lire avant le tableau.** Lecture du code de la prod + carte des clés mesurée
`controle/CLES-PROD-1330.tsv` (20.12, 13:30) + scénario « toutes les fiches Empfehlung: an allumées ».
La mesure sur l'app montée (build local, coque réelle, monde PGlite inventé) **n'est pas encore faite pour toute la carte** :
elle est faite paquet par paquet (Mission 2, bancs joints à chaque PRÊT). Les lignes marquées « code » sont lues dans le code, pas mesurées.

## 1. Les deux questions du Chef

### Où sont les SIMULATIONS ?

| Simulation | Dans la vraie app | Depuis le Planspiel | Clé(s) en prod (20.12) |
|---|---|---|---|
| Onglet « Wenn? » (en bas) | — | **Liste en lecture seule.** Montre l'effet des RÉGLAGES (Soll, Fristen, Vertretung, Selbstständigkeit, Netz) calculé par les fonctions de l'app (`lesen/wasWaere.js`). Pas de bouton. Les brouillons (`versuche`) ne sont jamais passés (`appDaten.jsx:60`) : on voit les propositions par défaut, pas sa propre Probe. Les entrées de la maquette (« Eine Störung trifft ein », « Ein Profil fällt aus », « Szenarien aus dem Konzept ») sont REMPLACÉES dans l'app par cette liste → **on ne peut lancer aucune simulation depuis l'onglet.** | `concept:planspiel_1215` AN |
| Szenarien (une personne / un véhicule manque : la semaine casse où ?) | Zwilling-Steuerung › Szenarien (`v2/ansicht/zwilling/V2Zwilling.jsx#V2Szenarien`, version réelle `szenarienEcht/SzenarienEcht.jsx`) | **Seulement par le bâtiment « Probe » (org.sim)**, qui monte le vrai `ReglerPanel` (`host/WennR3Ansicht1221.jsx`). Leitung seulement. Le résultat reste dans l'écran : **la ville ne montre rien**. | `planspiel:v2_wenn_r3_1221` absente = AUS ; `concept:v2_ecran_szenarien_1218` et `concept:v2_szenarien_echt_1219` absentes = AUS → **en prod : rien** |
| Krise (3 plans, Fristen, point le plus faible) | même onglet, sous les Szenarien (`V2Krise.jsx`, `kriseEcht/`) | idem, par « Probe » | `concept:v2_ecran_krise_1217` **aus**, `v2_krise_echt_1219` absente |
| Vergleich der Varianten / Strategie | Zwilling-Steuerung › Vergleich (`V2Vergleich.jsx`, `inverse/`) | idem, par « Probe », onglet seulement si `zwilling:leitstand_voll_1213` AN | `concept:v2_ecran_vergleich_1217` **aus**, `v2_inverse_1219` absente ; `zwilling:leitstand_voll_1213` AN |
| « Und wenn? » sur chaque bande de module (V1) | `zwillingRegler/etape5/WasWaerePanel.jsx` | non | `zwilling:was_waere_ueberall_1213` AN |
| Ausfall d'un profil / Ereignis sur les Abläufe | Digitaler Zwilling › Netz-Cockpit (`tagesbericht/wasWaere.js`) | non (maquette seulement) | AN |

**Conclusion simulations** : avec toutes les clés Empfehlung an, on lance Szenarien / Krise / Vergleich depuis le bâtiment
« Probe » — mais c'est l'écran de la Zwilling-Steuerung posé dans la ville, la ville elle-même ne bouge pas, et l'onglet
« Wenn? » (là où le Chef les cherche) n'en lance aucune. En prod mesurée : **aucune simulation ne se lance depuis le Planspiel.**

### Où est la MACHBARKEIT ?

| Où dans l'app | Depuis le Planspiel |
|---|---|
| Wochenplan / Disposition › pli « Zwilling » › « Diese Woche prüfen » (`einsatzsteuerung/components/WochePruefen.jsx`, calcul `wochePruefen.js:118` → `lib/zwilling/machbarkeit.js:328`, par Baustelle × jour × Funktion) ; clés `smart.zwilling_woche` AN, `hotfix:machbarkeit_paar_1215` | **non** |
| Leitstand › simulateur, sorte « machbarkeit » (`leitstand/simulator.js:167`) | non |
| Lage › Vorausblick par KW (`q3/vorausO2.js:29 machbarkeitJeKw`) | non (le lieu Lage L1 monte la Lage, clé `planspiel:v2_lage_1221` AUS) |
| Projekte › Akte › « Vorplan neue Baustelle » (`conceptReste/VorplanNeueBaustelle.jsx`, `zwilling:concept_reste_1213` AN) | indirect : intérieur Projekte, Geste « Machbarkeit: Variante speichern » → lien « Öffnen → » vers /projekte en général, pas vers la Machbarkeit (`lesen/innen/projekte.js:27-35`) ; clé `planspiel:innen_projekte_1218` absente |
| V2 Machbarkeitsnachweis (`v2/ansicht/ressourcen/V2Nachweis.jsx`) | lieu Tafel/Bahnhof §4.2 : **BLOQUÉ** (L2) |
| — | Onglet Wenn?, Einstellen, Steuerpult : **grisée exprès** (`wasWaere.js:59`, `gestenBruecke.js:5`, `einstellen/steuerung.js:4`) ; Zeit-Ort : un compte « machbar » qui dit « Machbarkeit nicht gemessen » |
| Baustellen (onglet du Planspiel) | montre Schichten / Stunden / bestätigt par Baustelle et KW, **aucune Machbarkeit**, aucun geste |

Contrainte technique : `machbarkeit.js` tire supabase de façon transitive (→ statistik/wirtschaft → … → arbzgSchreiben).
La garde du Planspiel (`__tests__/planspiel-1215-garde/_regeln.js:28 regelMachbarkeit`) l'interdit dans `lesen/` et `gesten/`,
**pas dans `host/`** : le chemin est un composant hôte qui appelle `wochePruefen` sur l'état de l'app déjà en mémoire.

## 2. Tableau de couverture

(a) où dans l'app · (b) depuis le Planspiel : **AGIR** / **VOIR** / **RIEN** · (c) état (prod mesurée 20.12 → avec toutes les Empfehlung an)

| Capacité (concept) | (a) Vraie app | (a) Planspiel | (b) | (c) prod 20.12 → Empfehlung an |
|---|---|---|---|---|
| Lage (V1 §15 / V2 §5.5, §10.1) | Cockpit › Lage (`smart/components/Lage.jsx`, `v2/ansicht/V2LageKopf.jsx`) | Steuerpult › section Lage (L1) ; onglet Überblick (signaux, Regelkreis) | VOIR | Überblick marche ; Lage L1 AUS → montée |
| Fünf Fragen (V2 §1.1) | Lage (`lage/FuenfFragen.jsx`) | via Lage L1 | VOIR | AUS → montée (code) |
| Szenarien / was wäre wenn | Steuerung › Szenarien | bâtiment Probe (L5) ; onglet Wenn? = réglages seulement | AGIR (Probe) / VOIR (onglet) | **rien** → marche dans Probe, ville muette |
| Krise | Steuerung › Szenarien (dessous) | bâtiment Probe ; intérieur Dossier (L4) | AGIR (Probe) | aus → marche (exercice ; réelle si dossier lu) |
| Vergleich der Varianten, Strategie 30/90 | Steuerung › Vergleich | bâtiment Probe | AGIR | aus → marche |
| **Machbarkeit (V1)** | Wochenplan › Diese Woche prüfen ; Leitstand ; Vorausblick ; Vorplan | **nulle part** (grisée) | **RIEN** | absente → absente |
| Entscheidung / Dossier (V2 §14) | Steuerung › Dossier | intérieur Dossier (L4), clé fix L4 AUS → « nicht verfügbar » | VOIR | AUS → montée en lecture |
| Ausführung (V2 §14.4) | `v2/ansicht/ausfuehrung/` | intérieur Dossier (L4) | VOIR | AUS → lecture |
| Kette 1–7 / Regelkreis | Leitstand, Steuerung › Glieder | gares de la ville (couleur = chaîne lue), tour du Kreislauf | VOIR | marche (gares grises si non mesuré) |
| Ziele / Sollwerte | Steuerung › Ziele | Einstellen (Gesamt-Ziel, Ziel par gare) | **AGIR** (Probe → Ja, Leitung) | marche ; Gesamt-Ziel sans standard (EINGESTELLT) |
| Regler | Zwilling-Steuerung | Einstellen ; Steuerpult | AGIR | marche |
| Signale | Digitaler Zwilling › Signale | tours, fil violet (FLUX), intérieurs | VOIR | répartition lue ; couleur figée (EINGESTELLT) |
| Abläufe | Digitaler Zwilling › Abläufe | Was läuft?, pastilles, intérieurs Ablauf | VOIR | marche (liste lue) |
| Drähte | (Planspiel seulement) | Überblick, fil cyan | VOIR | marche (147 vivants) |
| Autopilot / Selbstständigkeit 1–4 | Steuerung › Selbstständigkeit | Einstellen (Stufe globale/Bereich) ; Probe › Selbst ; Zentrale | AGIR | marche ; défauts incohérents 1/2/4 (EINGESTELLT) |
| Einstellen | Steuerung › Einstellen / Planspiel | onglet Einstellen + fiche « Einstellen » | AGIR | marche |
| Pilot (V2 §17) | Steuerung › Übersicht › Pilot | Steuerpult › Pilot-Pult (L11) | VOIR | AUS → montée |
| Projekte | Projekte & Nachträge | intérieur g1, Projekte der Woche (bs.A/B/C) | VOIR + lien | innen_projekte absente → lien vers /projekte |
| Fristen | Steuerung › Fristen ; V2Fristen | Einstellen (Fristen) ; Probe › Fristen fragil | AGIR (réglage) | marche ; fragil aus |
| Ressourcen (Fahrzeuge, Material) | Fuhrpark, Material, V2BelegStand | intérieurs fuhrpark / material / kraftstoff ; Quartiere › Team (L7) | VOIR + lien | lu si clés innen AN |
| Personal / Vertretung | Urlaub, Abwesenheiten, PersonalZwilling | intérieur mitarbeiter ; Einstellen › Vertretung | AGIR (Vertretung seule) | marche |
| Tausch | Disposition › TauschVerlauf | Kanal-Ort (L8) | VOIR | AUS → lecture |
| Kanal / Kommunikation | Kommunikation | Kanal-Ort, intérieur kommunikation | VOIR | AUS → lecture ; liste des rappels retirés BLOQUÉE |
| Wochenplan | Wochenplan | intérieur g2/g3, Baustellen | VOIR + lien | marche |
| Baustellen | Baustellen, Wochenplan | onglet Baustellen + intérieur Baustelle | VOIR (+ lien Wochenplan) | AN, marche ; **ni Machbarkeit ni simulation par Baustelle** |
| Organisation / 15 profils | Digitaler Zwilling › Organisation | les 14 profils (bâtiments) | VOIR | marche |
| Digitaler Zwilling, 4 vues | Digitaler Zwilling › V2Modi | Probe › 4e partie **bloquée** | RIEN | bloquée |
| Gedächtnis / Nutzen | V2 Nutzen, Ergebniskontrolle | lieu Gedächtnis (L6) | VOIR | AUS → lecture |
| Assistent | Josan-Assistent | lieu Stimme (L10), actions jamais exécutées | VOIR (questions) | AUS → questions |
| Zeit / Vorausblick | Lage, Wochenplan | Zeit-Ort (L3) | VOIR | AUS → lecture ; « Machbarkeit nicht gemessen » |
| Terrain / Mitarbeiter | MaHeute | Terrain-Ort (L9) | VOIR | AUS → lecture |
| Präferenzen | Disposition | Quartiere (L14) | RIEN | « Hier nicht verfügbar » sans fix L14 |
| Übung / Vorwoche rejouer | Leitstand › Übung | Was läuft? › « Zusehen » (maquette) | VOIR | — |

Bilan : sur 33 capacités, le Planspiel en laisse **AGIR 8** (toutes des réglages, sauf Szenarien/Krise/Vergleich via Probe
avec clés allumées), **VOIR 23**, **RIEN 2** (Machbarkeit, Digitaler Zwilling 4 vues). En prod mesurée 20.12, les trois
simulations V2 sont éteintes : **0 simulation lançable**.

## 3. Les TROUS, par importance, et le paquet qui comble chacun

| # | Trou | Paquet | Fichiers | Effort |
|---|---|---|---|---|
| T1 | **« Wenn? » ne lance aucune simulation** ; la ville ne montre jamais le résultat | **P1 `planspiel:wenn_simulation_1221`** (AUS) : dans l'onglet Wenn?, « Eine Person fällt aus » / « Ein Fahrzeug fällt aus » : on choisit dans la vraie semaine lue, le calcul est celui des Szenarien réels (`szenarienEcht/modell.js` `wocheLesen`, `ausfall`, `fahrzeugWeg` — sans supabase), le résultat s'affiche dans le tiroir ET sur la ville (Baustellen touchées en rouge/or, « nur durchgespielt »). Rien n'est écrit. | `host/wennSimulation1221.js` (pur) + `host/WennSimulation1221.jsx`, accesseur non énumérable dans `host/spaet.js`, `p1b-app.js` (wennListe), `p3-karte.js` (marques), fiche, bancs | 1 lot (4–6 h) |
| T2 | **Machbarkeit absente du Planspiel** | **P2 `planspiel:machbarkeit_1221`** (AUS) : par Baustelle (onglet Baustellen + intérieur) et pour la semaine, la ligne de `wochePruefen` (posten, Lücken, mobilisierbar), calculée dans `host/` sur l'état de l'app en mémoire ; sans lecture → « nicht gelesen ». Le chemin d'action : lien vers « Diese Woche prüfen ». Garde regelMachbarkeit respectée (rien dans lesen/ ni gesten/). | `host/machbarkeit1221.js(x)`, `p8-baustellen.js`, fiche, bancs | 1 lot (4–6 h) |
| T3 | Les simulations V2 (Szenarien, Krise, Vergleich) éteintes en prod | **Allumage** (pas de code) : `planspiel:v2_wenn_r3_1221`, `concept:v2_ecran_szenarien_1218`, `concept:v2_szenarien_echt_1219`, `concept:v2_ecran_krise_1217`, `concept:v2_ecran_vergleich_1217` (fiches Empfehlung an) | — | décision COORD2 |
| T4 | Probe : le résultat reste dans l'écran, la ville ne le montre pas | couvert par P1 pour Ausfall ; Krise/Vergleich : P4 plus tard | — | — |
| T5 | Brouillons d'Einstellen jamais passés à « Wenn? » (on ne voit pas sa propre Probe) | **P3** : passer `versuche` du tiroir Einstellen au lecteur wasWaere (clé AUS) | `appDaten.jsx` (garde lignes ajoutées : passer par `spaet.js`), `gestenBruecke.js` | 2 h — **à coordonner avec C2-PLANSPIEL-EINGESTELLT-2** |
| T6 | Entscheidung / Ausführung seulement en lecture (L4 fix AUS → « nicht verfügbar ») | allumage fix L4 + lien « Entscheiden » vers Steuerung › Dossier | — | allumage |
| T7 | « Baustelle fällt weg » n'existe nulle part (ni app ni Planspiel) | nouveau calcul pur sur `fragilitaet.entfernen` (bedarfe de la Baustelle retirés) | `host/wennSimulation1221.js` | dans P1 si le temps le permet, sinon P1b |
| T8 | Digitaler Zwilling 4 vues bloqué dans Probe | allumage `fix:planspiel_l5_ecrans_v2_1221` + `concept:v2_ecran_modi_1218` | — | allumage |
| T9 | Signaux figés, défauts de Stufe incohérents, Abläufe dessinés qui ne déclenchent rien | **pas ici** : C2-PLANSPIEL-EINGESTELLT-2 | — | — |
| T10 | Mise en page / flux | **pas ici** : C2-PLANSPIEL-FLUX-2 | — | — |

Ordre de travail (Mission 2) : P1 (simulations dans Wenn? + ville) → P2 (Machbarkeit par Baustelle) → P1b / P3 selon temps.
