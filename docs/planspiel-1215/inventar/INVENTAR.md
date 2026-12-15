# Inventaire maître du Jumeau numérique (Digitaler Zwilling) — Planspiel 15.12

Ce fichier fusionne les 7 inventaires (1-regelkreis … 7-ebenen-phasen). Les doublons sont fusionnés. Les conflits restent visibles à la fin (section « Abweichungen »).
Il sert à deux choses. Le dessinateur dessine UNE image : une ville avec un chemin de fer. Le banc automatique vérifie que rien ne manque (fichier jumeau : `inventar.json`).

**Statuts.** [OK] = programmé (derrière la clé indiquée) · [TEIL] = en partie · [P] = concept seulement → pointillé · [G] = paie, gris, sans lien · [!] = alarme ou garde-fou.
**Identifiants.** E-xxxx éléments · I-xxxx interactions · S-xxx scénarios · W-xxx mots et règles · EB-xx hiérarchies · PH-xxx phases · A-xx écarts.
**Grammaire du dessin.** lumière dorée = une heure · train = un dossier · lumière qui monte à une tour = un signal · éclair bleu = une perturbation · carte volante = une décision vers un profil · main dorée = le jumeau agit seul · gare qui pulse = goulot · transparence = estimé · pointillé = concept non programmé · gris = non mesuré / paie.
**Règles absolues.** Aucun nom de personne (on compte, on ne nomme pas). Aucun montant de paie. Jamais un faux 0.

## Comptage

- Éléments : **914** (OK 660 · TEIL 184 · P 31 · G 21 · ! 18)
- Interactions : **706** (dont 183 Drähte, 8 Starter)
- Scénarios 21 · hiérarchies 11 · phases 70 · assistants 184 · mots/règles 61 · écarts 26
- Repères du code : 53 Abläufe · 251 Schritte · 46 signaux · 17 fonctions · 67 comportements · 183 clés citées (manifest : 1019)

| Famille | Éléments |
|---|---|
| Regelkreis | 98 |
| Kette der Stunde | 30 |
| Bedingungen | 15 |
| Ausnahmen/Optionen | 14 |
| Handlungsketten | 61 |
| Josan-Netz | 233 |
| Profile | 86 |
| Katalog & Verteilung | 26 |
| Autonomie | 28 |
| Regler | 37 |
| Organe/Anschlüsse/Assistenten | 140 |
| Module | 87 |
| Schalter | 6 |
| Ebenen/Dimensionen/Phasen | 53 |

## 1. Regelkreis

La boucle de régulation de toute l'entreprise : une consigne (Soll), une mesure (Ist), l'écart, le régulateur, ses leviers, les perturbations. Dessin : la tour de contrôle au centre de la ville.

### Soll

- **E-0001** · Gesamt-Soll (Sollwert der ganzen Firma) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213, zwilling:q1_konzept_1213, zwilling:q5_t7_1213` · Quelle: zwilling_soll[gesamt] migr. 20261213060000 ; leitstand/laden.js:52 ; q1Konzept.js:179 ; K §3 · _Goldenes Zifferblatt oben auf dem Regler-Turm ; Lichtbänder fallen zu allen Gares_ — Une phrase : chaque heure commandée est planifiée, confirmée, faite, prouvée, validée. Valeur = part 0..1.
- **E-0002** · Soll je Glied (2..7, Glied 1 = Basis 100 %) · 7 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: stundenKette.js:135 sollAbleiten ; leitstand/kette.js:329 sollJeGliederVoll · _Goldener Strich auf jedem Bahnsteig + Schild mit 6 Schlitzen (Herkunft)_ — Part visée par maillon, avec son origine.
- **E-0003** · Soll je Bedingung (0 Std. blockiert erlaubt oder Wert der Leitung bedingung:<k>) · 8 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: leitstand/kette.js:425-447 ; eineSeite/sollZieleRein.js · _Grüne Soll-Marke an jeder Schranke der Unterstation_ — Une condition vise 0 heure bloquée.
- **E-0004** · Soll je Profil (soll_h, budget_h) · 15 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/kette.js:395 profilSollAusGesamt ; q1Konzept.js:200 verlustBudget · _Goldener Faden vom Gleis-Soll zum Stellwerk des Profils_ — Soll × maillon 1 = heures ; différence = perte permise.
- **E-0005** · Soll-Kaskade Monat → Projekt/Woche → Profil/Tag → Schicht/Stunde · 4 · [OK] · Schlüssel: `zwilling:q5_t7_1213` · Quelle: q5t7/tempo.js:96 sollKaskade · _Soll fällt von Gleis zu Gleis der 4 Geschwindigkeiten_ — Chaque vitesse fixe celle du dessous.
- **E-0006** · Soll-Gesten: Übernehmen · Abgeleiteten Wert nehmen · Ersetzen · enger stellen · 4 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: KettePremium.jsx:334-339 ; Leitstand.jsx:266-273 ; RPC zwilling_soll_setzen (refus 42501) · _Hand der Leitung dreht das Zifferblatt_ — Un geste : confirmer ou remplacer.
- **E-0007** · Soll-Bewertung: erreichbar · gehalten → Vorschlag enger (+2 Pkt) · nie erreicht (8 Wo.) · 3 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/kette.js:379 sollBewertung · _Pfeil ‚enger‘ und Stempel ‚nie erreicht‘ am Schild_ — Tenu 4 semaines → proposer de resserrer.
- **E-0008** · STARTWERTE Geplant 100 % · Bestätigt 97 % · Durchgeführt 97 % · Nachgewiesen 95 % · Freigegeben 95 % · Bilanz 95 % · 6 · [OK] · Schlüssel: `—` · Quelle: stundenKette.js:169 ; K ch. 11 · _Kleine Zahl unter jedem Schild (Rang 6)_ — Valeurs de départ du concept.
- **E-0009** · Soll-Tabellen zwilling_soll (+Verlauf), zwilling_profilziel_soll, zwilling_regler_soll · 3 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: migr. 20261213060000, 20261213736100, 20261213090000 · _Archivschrank im Turm_
- **E-0010** · 4 Regeln der Regelung: kein Ziel ohne frische Messung · kein Ziel ohne Hebel · Totzeit gemessen · Engpass führt · 4 · [TEIL] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: K ch. 2 ; aktoren.js:126 zielSollGrund · _Tafel mit 4 Regeln am Turmfuß ; Regel 1 und 4 (Sakra-Schutz) gepunktet_ — Règle 2 codée ; règle 1 seulement via Frische ; Sakra protégés = concept.
- **E-0011** · Strecke = Unternehmen (Josan GmbH) · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 2 Schema · _Die ganze Stadt ist die Regelstrecke_ — Ce que le régulateur règle.
### Abweichung

- **E-0012** · Σ Vergleicher (Soll − Ist) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213, fix:stundenkette_wahrheit_1213` · Quelle: stundenKette.js:66 ketteRechnen ; kettePremium/wahrheit.js:262 ketteWahrRechnen · _Waage im Turm, wo Soll-Licht und Ist-Licht sich treffen_
- **E-0013** · Lücke (festgestellt) = beauftragt + mehr − (Ist + offen des letzten gemessenen Glieds) · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: wahrheit.js:262 ; ausnahmen.js:117 · _Roter Graben unter der ganzen Linie, Zähler rechts_ — Arrondie une fois ; jamais une estimation.
- **E-0014** · Abweichung je Glied zum Soll (sollLuecken) · 7 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:82 · _Rote Zahl am Graben zwischen zwei Gares_ — Heures sous Soll × maillon 1.
- **E-0015** · Gewicht der Profile (Verlust + Blockade über Soll / Summe) · ‚Dein Gewicht in der Gesamtschleife‘ · 15 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213, zwilling:raccord_7_1213` · Quelle: leitstand/kette.js:395 ; raccord7/stimme.js:52 profilGewicht ; lesbarHf1215.js · _Waagen am Turm, eine je Profil_ — « 120 von 200 Std Lücke · KW 50 ».
- **E-0016** · Ampel je Glied: grün ≥ Soll · orange ≤ 5 Pkt darunter · rot · 3 · [OK] · Schlüssel: `concept:leitstand_kette_reste_1214` · Quelle: conceptReste/ampel.js:16 ; KetteResteKarte.jsx (#15) · _Dreifarbige Ampel über jeder Gare_
- **E-0017** · Lücken-Trend (steigt/fällt/gleich) + Prognose nächste Woche (geschätzt) · 1 · [OK] · Schlüssel: `concept:leitstand_kette_reste_1214` · Quelle: ampel.js:49 lueckenTrend · _Kleiner Pfeil an der Ampel ; Prognose transparent_ — ≥ 2 semaines d'historique.
- **E-0018** · Exakte Summe aller Abweichungen in Stunden über alle Ebenen · 1 · [P] · Schlüssel: `—` · Quelle: P §15 ; K ch. 3 · _Gepunktete Sammelleitung vom Profil zum Gesamtgraben_ — Intelligence nouvelle, retirée.
- **E-0019** · Drill · Warum? · Faden · Effekt (Glied → Projekt → Profil → Aktion) · 4 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: conceptReste/drill.js, warum.js, faden.js, effekt.js · _Lupe auf jeder Gare, roter Faden zum Objekt_ — Comprendre l'écart.
- **E-0020** · Verlust je Glied / Projekt / Profil / Ursache (‚Kein Fall in der Liste‘) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/kette.js:239 verlusteJeGlied · _Klick auf Gare öffnet Liste der verlorenen Schichten_ — Maillons 2–6.
### Ist

- **E-0021** · Ist (gemessen, nie eingetippt) · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: K ch. 4 ; wahrheit.js · _Volles Licht auf dem Bahnsteig_
- **E-0022** · Weg einer Schicht je Glied: ja · offen · nein · null · 4 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: wahrheit.js:87 schichtWeg · _Ein Wagen mit 8 Lichtpunkten, den man verfolgen kann_
- **E-0023** · Messzustände: gemessen · noch nicht erfasst · nicht gemessen · nicht gelesen · ohne Quelle · geschätzt · offen · 7 · [OK] · Schlüssel: `—` · Quelle: wahrheit.js:51 STATUS_TEXT · _Voll / schraffiert orange / grau / grau gepunktet / transparent_ — Jamais un faux 0.
- **E-0024** · Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie geschätzt) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: migr. 20261213140000 ; leitstand/kette.js:457 wochenZeile ; laden.js vorwocheSichern · _Rolle, die jede Woche ins Archiv neben dem Turm geht_
- **E-0025** · Wochenprognose zwilling_prognose_woche (Glieder 1–3, vor der Woche geschrieben) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: laden.js:60 prognoseSichern · _Transparente Rolle im Archiv_
### Regler

- **E-0026** · Regler (der Zwilling: ordnet Abweichungen, rechnet Optionen, schlägt Hebel vor, misst neu) · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: K ch. 2 ; ausnahmen.js:54 ; q1Konzept.js:58 · _Pult im Regler-Turm_ — Le Zwilling ne lance rien seul ici : « Hebel starten » = clic humain.
- **E-0027** · Regelschleife: ruhig → Vorschlag → Läuft → Wirkt / Wirkt nicht — nächster Hebel / Lücke geschlossen / Kein Hebel · 7 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept/regelschleife.js:52 ; RegelSchleife.jsx:29 · _Kleiner Stellwerksroboter auf der pulsierenden Gare_ — Remesure toutes les lectures ; 20 h entre mesures ; 3 sans recul → levier suivant (inv. 2 dit 2). Mémoire localStorage.
### Hebel

- **E-0028** · HEBEL je Profil (Kap. 11), jeder mit Katalogzeile · 62 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/ziele.js:76 HEBEL · _Hebelwand am Turmfuß, Gruppe je Stellwerk_ — Inv. 4 dit 66 leviers ; somme du tableau = 62.
- **E-0029** · ZIEL_HEBEL (Hebel je Ziel) + ‚ohne Hebel wird kein Ziel gesetzt‘ · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: aktoren.js:58, :126 · _Hebel hängt am Ziel-Zifferblatt_
- **E-0030** · GLIED_VIEW (Hebel je Glied): 1 projekte · 2 plan · 3 unbest · 4 durchfuehrung · 5 ln · 6 lohnmonat · 7 bilanz · 7 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: regelschleife.js:37 · _Weiche von jeder Gare zum Modul-Viertel_
- **E-0031** · QUER-Wirkung je Domäne (hilft / belastet) · 6 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept/wirkung.js QUER · _Grüne/rote Pfeile von der Option zu den Gares_ — planung belastet Unterkunft, Fahrt, Einweisung, Glied 1 ; leistung hilft 7 ; geld hilft 7 und 1.
- **E-0032** · wirkungGewicht (Engpass ×2, −0,5 je Last) · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept/wirkung.js · _Gewicht an jeder Optionskarte_
- **E-0033** · Eine Hand, die exakt das Simulierte ausführt · 1 · [P] · Schlüssel: `—` · Quelle: P §15 · _Gepunktete goldene Hand zwischen Probebahnhof und Gleis_ — Concept non programmé.
### Störungen

- **E-0034** · Geste ‚Störung melden‘ (3 Sorten) → ‚Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste.‘ · 3 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: conceptReste/StoerungMelden.jsx:10 ; reglerReste.js:67 ; RPC zwilling_ereignis_melden · _Knopf mit blauem Blitz an jeder Schicht und jedem Fahrzeug_
- **E-0035** · Störung: Sperrpause entfällt · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: reglerReste.js:67 · _Blauer Blitz auf eine Schicht_ — → EL, PM, FG, Unterkunft, LNB.
- **E-0036** · Störung: Panne am Fahrzeug · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: reglerReste.js:67 · _Blauer Blitz auf ein Fahrzeug_ — → Fuhrpark, EL, FG.
- **E-0037** · Störung: Sicherheitsrisiko — ‚Geht sofort direkt an die Geschäftsführung, mit Glocke.‘ · 1 · [!] · Schlüssel: `autopilot:verw_1214 + zwilling:autopilot_1214` · Quelle: reglerReste.js:71 ; verwaltung/autopilot/sicherheit.js ; SicherheitsAlarm.jsx:22 · _Roter Blitz direkt in den GF-Turm, Glocke_ — Canal d'alarme direct.
- **E-0038** · Krankmeldung (geschützt, nie Motiv, nie Name) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: K ch. 13 ; zustand.js GESCHUETZT ; mig 20261213170000:84 · _Blauer Blitz auf das Haus des Mitarbeiters_ — → EL, Lohn [G], FG, Unterkunft (+LNB im Konzept).
- **E-0039** · Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘, gehasht) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: zwillingZustand/ausfall.js ; migr. 20261213110500 ; RPC zwilling_ausfall_melden · _Blitz trifft eine Schicht, sie wird rot_ — → GF + Einsatzleitung.
- **E-0040** · Regel abwesenheit_offen ‚Abwesenheit ungeklärt‘ (geschützt, Paie-Signal) · 1 · [G] · Schlüssel: `—` · Quelle: src/lib/entscheidungen.js:354, :1414 ZWILLING_GESCHUETZT · _Graue versiegelte Karte_ — Seulement ses titulaires.
- **E-0041** · Planänderung (nach ‚Plan senden‘ ; ‚Planen ist still — senden ist dein Klick‘) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213, zwilling:q3_konzept_1213` · Quelle: zwillingZustand/planAenderung.js ; q3/mitziehen.js · _Blitz aus dem Pfiff ‚Plan senden‘ zu 5 Depots_ — → Unterkunft, Material, FG, Fuhrpark, PM.
- **E-0042** · Ereignis Neuer Auftrag (bereits angenommen) · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: n3Emittenten1213.js projektEreignis ; projekte/repository.js:948 · _Blitz auf Gare 1_ — → PM, EL, Material, Unterkunft ; nie ‚peut-on le prendre‘.
- **E-0043** · Ereignis Baustellenende · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: BaustellenAdressenPanel.jsx:122 · _Blitz auf eine Baustelle_ — → Material, Unterkunft, LNB, PM.
- **E-0044** · Ereignis Aufnahme (neue Person) · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: verwaltung/mitarbeiterAnlegen.js:125 · _Blitz auf das Verwaltungs-Depot_ — → Verwaltung, Material (PSA), QM, Lohn [G].
- **E-0045** · Ereignis Nachweis / TÜV / Führerschein läuft ab (Stufen 60/30/7 Tage) · 3 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: VerwaltungBereich.jsx:70 ; fristenWirken.js:131-136 · _Blitz auf ein Dokument_ — → Verwaltung oder Fuhrpark, EL.
- **E-0046** · Ereignis LN abgelehnt (Rücklauf) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: LnPruefPanel.jsx:76 ; assistenten.js lnAbgelehntEreignisse · _Blitz auf Gare 5_ — → LNB, QM, PM, Sakra.
- **E-0047** · Arbeitsunfall → Alarmkanal direkt an die GF · 1 · [!] · Schlüssel: `verhalten arbeitsunfall_gf_alarm` · Quelle: K ch. 12, 13 ; verhalten/register.js ; Ablauf arbeitsunfall · _Roter Blitz + Rohrpost direkt zur GF, ohne den Turm_ — Émetteur dans la file absent (audit B pt 2) → partiel.
- **E-0048** · Problem im Chat → Ereignis der Schleife · 1 · [OK] · Schlüssel: `zwilling:q2_konzept_1213` · Quelle: q2/chatProblem.js ; verhalten/msgsZwilling.js · _Blitz aus der Sprechblase_
- **E-0049** · Sperrpause-Änderung automatisch erkannt (ohne Geste) · 1 · [P] · Schlüssel: `—` · Quelle: inv. 1 A7 · _Gepunkteter Blitz_
- **E-0050** · Ereignis-Routing zwilling_ereignis_profile (wer bei welchem Ereignis benachrichtigt wird) · 11 · [OK] · Schlüssel: `zwilling:katalog_ueberall_1213` · Quelle: mig 20261213170000:84-110 · _Gabelung des Blitzes in Karten_ — Krank, Planänderung, Neuer Auftrag, Baustellenende, Aufnahme, Nachweis, LN abgelehnt, Arbeitsunfall, Ausfall, Sperrpause, Panne.
### Vorsteuerung

- **E-0051** · Vorwarnung frist_droht (Frist heute/morgen, orange, gleiche Inhaber) · 1 · [OK] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: migr. 20261213640400 zwilling_vorwarnung_melden ; leitstand/laden.js:170 · _Gelbes Vorsignal vor der Gare_ — Se ferme quand la source se ferme.
- **E-0052** · Ersatz-Motor (Server): 3 Optionen, bestätigte Schicht nie zerstört · ‚Ausfall · drei Optionen‘ · 3 · [OK] · Schlüssel: `zwilling:q6_konzept_1213, zwilling:q2_konzept_1213` · Quelle: migr. 20261213640300 zwilling_ersatz_optionen ; q6/ErsatzOptionen.jsx ; q2/abwesenheitErsatz.js · _3 Ersatzzüge fahren aus der Remise_
- **E-0053** · Vorausblick: abdeckung4Wochen · ablaufGegenPlan · lvBisEnde · ungewoehnlich · 4 · [TEIL] · Schlüssel: `zwilling:ablauf_kontrolle_1213, zwilling:q3_konzept_1213` · Quelle: etape6/vorausblick.js ; q3/vorausO2.js · _Leuchtturm auf dem Hügel, Strahl vor den Zug, transparent_ — lvBisEnde, ungewoehnlich non montés (audit).
- **E-0054** · Prognose ‚vom Fakt zur Prognose‘ + zwilling_vorausblick_fakten (< 5 Wochen: zu_wenig_verlauf) · 1 · [OK] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: q6/prognose.js ; migr. 20261213640400 · _Transparenter Strahl_
- **E-0055** · Antizipation: was Autopiloten (Planung, Ressourcen, Geld) und Netz-Motor schon gestartet haben · 1 · [TEIL] · Schlüssel: `zwilling:autopilot_1214` · Quelle: K ch. 2 ; P §2 A, §3 · _Blau gepunktete Abzweigung vor dem Turm (Konzept-Ergänzung)_
- **E-0056** · Sofort-Prognose ‚was heute rot wird‘ · 1 · [P] · Schlüssel: `—` · Quelle: P §15 · _Gepunktetes Vorsignal_
- **E-0057** · Optimierung (Fähigkeit 8): bester Ersatz + Fahrt + Bett + Fahrzeug · 1 · [P] · Schlüssel: `—` · Quelle: P §7, §15 · _Gepunktetes leeres Feld_ — Pas de brique.
### Beobachter

- **E-0058** · Beobachter Q6 (Glied 4 + 5): gemessen · belegt · unterwegs · überfällig ; min. 8 reife Schichten · 4 · [OK] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: q6/beobachter.js:72 ; q6/Beobachter.jsx · _Transparente Geisterlichter auf Bahnsteig 4 und 5, Fernrohr am Turm_ — Jamais compté dans Lücke/Engpass ; Freigegeben jamais estimé.
- **E-0059** · Schätzung Glied 4–6: ‚Schätzung: üblicher Übergang der letzten n Wochen, x %‘ (4 Wo., min. 2) · 1 · [OK] · Schlüssel: `zwilling:messung_alles_1213` · Quelle: messung/schaetzung.js:40 · _Transparente Lichter_ — Remplacée dès que la mesure arrive.
- **E-0060** · LV-Hülle-Beobachter Glied 7: abgerufen + erwartet + bestätigt geplant ; ueber · knapp (< 10 %) · ok · 3 · [OK] · Schlüssel: `zwilling:messung_alles_1213` · Quelle: kettePremium/lvBeobachter.js:124 ; lvZeileText · _Wasserturm mit transparenter Zone über dem vollen Teil_
- **E-0061** · Glied 1 geschätzt aus dem Wochenanteil des LV · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: leitstand/kette.js:5-8 · _Transparentes Licht im LV-Reservoir_
- **E-0062** · Pauschale 8 Std. je Fall ‚geschätzt‘ (20 Regeln ; entfällt unter fix:stundenkette_wahrheit_1213) · 20 · [TEIL] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: profilRegelkreis.js:96-113 STUNDEN_JE_FALL · _Transparente Lichter hinter der Schranke_
### Totzeit

- **E-0063** · Totzeit Schicht → Durchführung festgestellt (Grenze 24 Std., Glied 4) · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: conceptReste/totzeit.js:19 · _Bahnsteiguhr 3→4_ — Médiane, P90, en attente, plus vieille attente.
- **E-0064** · Totzeit Schicht → LN eingegangen (Grenze 72 Std., Glied 5) · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: totzeit.js:19 · _Bahnsteiguhr 4→5_
- **E-0065** · Totzeit LN → Rücklauf geprüft (Grenze 48 Std., Glied 5) · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: totzeit.js:19 · _Uhr am LN-Schalter_
- **E-0066** · ‚Tempo des Regelkreises‘ / TotzeitKlar (‚älteste wartet 79,5 Tage — über Grenze (3 Tage)‘) · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: leitstandPremium/TotzeitKlar.jsx ; lageHf1214.js:85 · _Uhr wird rot, Faden zum Fernrohr_
- **E-0067** · Totzeit je Geschwindigkeit (Wochen · 7–14 T · 1–3 T · Minuten) · 4 · [P] · Schlüssel: `—` · Quelle: K §12 · _Gepunktete Uhren auf den 4 Gleisen_ — Seulement tableau.
### Frische

- **E-0068** · Frische der Kette 24 Std.: frisch · veraltet · unbekannt (‚Stand 08:14 Uhr‘) · 3 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:115 ; wahrheit.js:347 standText ; Frist veraltet/messung · _Uhrzeit-Etikett an jeder Zahl, vergilbt nach 24 Std._ — Somme = part la plus vieille.
- **E-0069** · Frische der Profilschleife 30 Min.: frisch · veraltet · stumm (‚Quelle antwortet nicht‘) · unbekannt · keine · 5 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: conceptReste/frische.js:41 ; RegelkreisFrische.jsx · _Durchgestrichener Lautsprecher bei stummer Quelle_
- **E-0070** · Alter der Ausnahmen: seit heute / seit gestern / seit n Tagen (warn ≥ 3) · 1 · [OK] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: q6/alter.js ; AusnahmeAlter · _Kreidezahl am Wagen_
- **E-0071** · Neulesen: File alle 2 Min. · Echtzeit-Broadcast ‚zwilling‘ (500 ms) · Fristen 10 Min. · 3 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: zwillingZustand/laden.js:12 LESEN_MS ; echtzeit.js ; FRISTEN_HALTEN_MS · _Welle vom Abfahrtstafel zu allen Posten_
### Fristen

- **E-0072** · Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnung, veraltet) × 3 Portées (Firma < Projekt < Profil) × 3 Einheiten · 5 · [OK] · Schlüssel: `zwilling:fristen_wirken_1213, zwilling:fristen_portee_1213` · Quelle: migr. 20261213090000 ; fristenWirken.js:66 fristWirkt · _Einstellbare Uhren mit 3 Rasten_ — Portée la plus précise gagne.
- **E-0073** · Ziel-Fristen: entscheidung_2t 2 WT · blockiert_2t 2 T · plan_bestaetigt 2 T · abwesenheit_tag 1 T · vorschuss_2t 2 WT · ln_3t 3 WT · ruecklauf_2t 2 WT · beleg_48h 48 Std. · nk_5t 5 WT · 9 · [OK] · Schlüssel: `zwilling:fristen_wirken_1213` · Quelle: fristenWirken.js:91 FRISTEN_KATALOG · _Uhren an den Gares_
- **E-0074** · Vorwarnung abfahrt 72 Std. (Dringlichkeit vor Schichtbeginn) · 1 · [OK] · Schlüssel: `zwilling:fristen_wirken_1213` · Quelle: fristenWirken.js:93 · _Uhr an der Schranke_
- **E-0075** · Netz-Relance erinnerung 1 · vertretung 2 · leitung 3 · gf 5 WT ; aufgabe_eskalation 24 Std. ; Bestätigung 1/3 T ; TÜV & Führerschein 60/30/7 T · 4 · [OK] · Schlüssel: `zwilling:f2b_fristen_1213` · Quelle: fristenWirken.js:121 · _Treppe aus 4 Glocken_
- **E-0076** · nachweis 30 T · nachtrag 14 T · veraltet/messung 24 Std. · 3 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: fristenWirken.js:142 · _Uhren_
- **E-0077** · bedingung_vorlauf 28 Tage (1–90) — Horizont der 8 Bedingungen · 1 · [OK] · Schlüssel: `zwilling:fristen_wirken_1213` · Quelle: fristenWirken.js:171-177 · _Schiene ‚Vorlauf 28 T‘ vor der Linie, Drehrad_
- **E-0078** · Frist-Rejeu vor dem Speichern: FristDurchspielen, FristRejeu, zwilling_hebel_rejeu (28 T) — ‚3 von 20 zu spät · 85 % fristgerecht‘ · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213, zwilling:q2_konzept_1213` · Quelle: q1Konzept/FristDurchspielen.jsx ; q2/FristRejeu.jsx:76 ; stand.js rejeuText · _Geisterzüge der letzten 4 Wochen_
- **E-0079** · Fristen aus Dokumenten (Nachweis, TÜV, Vertrag): nicht regelbar, nur Vorlauf der Warnung · 1 · [OK] · Schlüssel: `—` · Quelle: K §4 · _Fest verschraubte Uhr_
- **E-0080** · Konzept-Beispiele: AU fehlt 3/7/14 T · Ablauf veraltet 30 T · Ersatz bestätigen 2 Std. · 3 · [TEIL] · Schlüssel: `—` · Quelle: K §4 ; T2 au-fehlt-server · _Halb gepunktete Uhren_ — Rappel AU existe côté serveur ; le reste concept.
### Soll-Rang

- **E-0081** · Rang 1 ‚Von der Leitung festgelegt‘ · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: stundenKette.js:135 SOLL_QUELLEN · _Schlitz 1 im Schild_ — Table vide en prod (audit B).
- **E-0082** · Rang 2 ‚Aus dem Vertrag (LV)‘ (LN-Versandtermin → Glied 5 ; Soll LV → Glied 1) · 1 · [TEIL] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:254 vertragSoll ; kette.js:50 projektSoll · _Schlitz 2_ — 4 projets Offenbach seulement.
- **E-0083** · Rang 3 ‚Aus bekannten Fristen‘ (Glieder 3, 4, 5 ; 6 nicht) · 1 · [TEIL] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:154 fristenSoll · _Schlitz 3_
- **E-0084** · Rang 4 ‚Aus dem Gesamt-Soll abgeleitet‘ · 1 · [TEIL] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:179 gesamtAbgeleitet · _Schlitz 4_
- **E-0085** · Rang 5 ‚Bester gehaltener Wert (Historie)‘ (Median der 4 besten von 12 Wochen ; < 4 Wochen → null) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: stundenKette.js:155 historienSoll · _Schlitz 5 + 12-Wochen-Grafik_
- **E-0086** · Rang 6 ‚Startwert des Konzepts‘ · 1 · [OK] · Schlüssel: `—` · Quelle: stundenKette.js:169 · _Schlitz 6_ — Utilisé presque partout.
- **E-0087** · gedeckelt: Soll eines Glieds ≤ Soll des vorigen · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: kette.js:360-368 · _Kleine Kette zwischen Nachbarschildern_
- **E-0088** · HERKUNFT der Ablauf-Ziele: von der Leitung · aus dem Verlauf · Ausgangswert · aus dem Ablauf-Modell · aus dem Vertrag · 5 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: ReglerSeite.jsx:41 · _Etikett am Ziel_
### Engpass

- **E-0089** · Engpass (Glied mit größtem Verlust ; unter Q1: größte gemessene Lücke zum Soll) — ‚„Bestätigt“ bremst die Kette am stärksten.‘ · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:58 engpassNachSoll ; GliederPremium.jsx:142 · _Gare, die rot pulsiert_ — Jamais une estimation, jamais un Soll 0 %.
- **E-0090** · Held-Satz: ‚„X“ liegt am weitesten unter seinem Soll: − n Std.‘ / ‚Die Kette hält: keine Stunde geht verloren.‘ · 5 · [OK] · Schlüssel: `zwilling:leitstand_premium_1213` · Quelle: LeitstandPremium.jsx:128-133 heldSatz · _Großes Banner über der Linie_
- **E-0091** · Knappe Ressource zuerst geschützt (qualifizierte Sakra) · 1 · [P] · Schlüssel: `—` · Quelle: K ch. 2 Regel 4 · _Gepunkteter Schutzschild_
### Kacheln

- **E-0092** · Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213, zwilling:leitstand_premium_1213` · Quelle: leitstand/Leitstand.jsx:337 ; leitstandPremium/LeitstandPremium.jsx ; modell.js · _Große Glasfront des Turms_
- **E-0093** · Kachel ‚Lücke der Woche‘ — beauftragt, aber nicht bis zum Ende der Kette · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js:101 zustandKacheln · _Tafel 1, Faden zum roten Graben_
- **E-0094** · Kachel ‚Engpass‘ — n Std. unter Soll / Keiner · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js:101 · _Tafel 2, Faden zur pulsierenden Gare_
- **E-0095** · Kachel ‚Bedingungen‘ — n offen / ohne Stundenbezug / alle in Ordnung · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js:101 · _Tafel 3, Faden zu den Unterstationen_
- **E-0096** · Kachel ‚Ausnahmen‘ — n mit Handlung / höchstens die Stunden der Woche · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js:101 · _Tafel 4, Faden zur Abfahrtstafel_ — Les trois heures ne s'additionnent jamais.
- **E-0097** · Kachel ‚heute selbst erledigt‘ (aus der Spur) · 1 · [P] · Schlüssel: `—` · Quelle: P §11 ; K ch. 15 · _Gepunktete 5. Tafel_ — Données existent (Netz, eine_hand_spur, autopilot letzte_zaehler).
- **E-0098** · Zeitraum-Schieber: Vorwoche (nachgespielt) · Diese Woche (bis gestern) · Nächste Woche (Vorschau) · freie Woche · 4 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213, zwilling:q2_konzept_1213` · Quelle: ausnahmen.js:146 ZEITRAEUME ; q2/wocheNachspielen.js · _Drehscheibe links der Linie_

### Interactions qui partent de « Regelkreis » (80)

*Regelkreis: Soll-Abstieg*
- **I-0002** E-0001 Gesamt-Soll (Sollwert der ganzen Firma) —(steigt ab (gesamtAbgeleitet, Rang 4) ; jede Lesung des Leitstands)→ E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) · [OK] · q1Konzept.js:179 · _Goldene Bänder fallen zu den Gares_
- **I-0003** E-0008 STARTWERTE Geplant 100 % · Bestätigt 97 % · Durchgeführt 97 % · Nachge —(Form des erlaubten Verlusts (Rang 6) ; immer)→ E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) + E-0086 Rang 6 ‚Startwert des Konzepts‘ · [OK] · stundenKette.js:169 · _Lichtfluss_
- **I-0005** E-0082 Rang 2 ‚Aus dem Vertrag (LV)‘ (LN-Versandtermin → Glied 5 ; Soll LV → —(LN-Versandtermin fixiert die Frist (Rang 2) ; ln_mail_einstellungen)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [TEIL] · q1Konzept.js:254 · _Lichtfluss_
- **I-0006** E-0073 Ziel-Fristen: entscheidung_2t 2 WT · blockiert_2t 2 T · plan_bestaetig + E-0083 Rang 3 ‚Aus bekannten Fristen‘ (Glieder 3, 4, 5 ; 6 nicht) —(plan_bestaetigt / ln_3t → Fristen (Rang 3) ; Frist erreicht)→ E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) + E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) + E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [TEIL] · q1Konzept.js:154 · _Lichtfluss_
- **I-0007** E-0024 Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie g —(Median der 4 besten von 12 Wochen (Rang 5) + ‚erreichbar‘ ; wöchentlich)→ E-0085 Rang 5 ‚Bester gehaltener Wert (Historie)‘ (Median der 4 besten von 12 · [OK] · stundenKette.js:155 ; kette.js:379 · _Kleine Grafik hinter dem Schild_
- **I-0008** E-0081 Rang 1 ‚Von der Leitung festgelegt‘ + E-0082 Rang 2 ‚Aus dem Vertrag (LV)‘ (LN-Versandtermin → Glied 5 ; Soll LV → + E-0083 Rang 3 ‚Aus bekannten Fristen‘ (Glieder 3, 4, 5 ; 6 nicht) + E-0084 Rang 4 ‚Aus dem Gesamt-Soll abgeleitet‘ + E-0085 Rang 5 ‚Bester gehaltener Wert (Historie)‘ (Median der 4 besten von 12 + E-0086 Rang 6 ‚Startwert des Konzepts‘ —(erster nicht leerer Rang gewinnt, Herkunft wird genannt ; jede Lesung)→ E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) · [OK] · stundenKette.js:135 · _Leuchtender Schlitz im Schild_
- **I-0009** E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) —(Soll Glied n ≤ Soll Glied n−1 ; jede Lesung)→ E-0087 gedeckelt: Soll eines Glieds ≤ Soll des vorigen · [OK] · kette.js:360-368 · _Kette zwischen Schildern_
- **I-0010** E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) + E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) —(Soll × Glied 1 = Stunden ; Differenz = erlaubter Verlust ; jede Lesung)→ E-0004 Soll je Profil (soll_h, budget_h) · [OK] · kette.js:395 ; q1Konzept.js:200 · _Goldener Faden zum Stellwerk_
- **I-0011** E-0001 Gesamt-Soll (Sollwert der ganzen Firma) —(‚alle Bedingungen in Ordnung‘ → 0 Std. blockiert erlaubt ; jede Lesung)→ E-0003 Soll je Bedingung (0 Std. blockiert erlaubt oder Wert der Leitung bedi · [OK] · kette.js:425-447 · _Lichtfluss_
- **I-0012** E-0001 Gesamt-Soll (Sollwert der ganzen Firma) —(Monat (Std.) → Projekt/Woche → Profil/Tag → Schicht/Stunde (‚wie viele Schichten heute bestätigt‘) ; monatlich)→ E-0005 Soll-Kaskade Monat → Projekt/Woche → Profil/Tag → Schicht/Stunde · [OK] · tempo.js:96 · _Soll fällt von Gleis zu Gleis_
- **I-0013** E-0029 ZIEL_HEBEL (Hebel je Ziel) + ‚ohne Hebel wird kein Ziel gesetzt‘ —(Ziel ohne Hebel wird abgelehnt (‚ohne Hebel wird kein Ziel gesetzt‘) ; Speichern eines Ziels)→ E-0026 Regler (der Zwilling: ordnet Abweichungen, rechnet Optionen, schlägt H · [OK] · aktoren.js:126 · _Rotes X am Zifferblatt_
- **I-0014** E-0010 4 Regeln der Regelung: kein Ziel ohne frische Messung · kein Ziel ohne —(Ziel ohne frische Messung wird abgelehnt ; Eingabe eines Ziels)→ E-0026 Regler (der Zwilling: ordnet Abweichungen, rechnet Optionen, schlägt H · [TEIL] · K ch. 2 · _Gepunktet_
- **I-0015** E-0007 Soll-Bewertung: erreichbar · gehalten → Vorschlag enger (+2 Pkt) · nie —(4 Wochen gehalten → ‚enger stellen‘ (+≤ 2 Pkt) ; 8 Wochen nie erreicht → Signal ; wöchentlich)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · kette.js:379 · _Fliegende Karte ‚Vorschlag‘_
*Regelkreis: Ist-Messung*
- **I-0021** E-0060 LV-Hülle-Beobachter Glied 7: abgerufen + erwartet + bestätigt geplant —(LV-Abrufe (Mengen), begrenzt durch Glied 5 ; Abruf)→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · wahrheit.js:169 · _Wasserturm füllt sich_
- **I-0023** E-0013 Lücke (festgestellt) = beauftragt + mehr − (Ist + offen des letzten ge —(Lücke der Woche ; jede Lesung)→ E-0093 Kachel ‚Lücke der Woche‘ + E-0090 Held-Satz: ‚„X“ liegt am weitesten unter seinem Soll: − n Std.‘ / ‚Die · [OK] · ausnahmen.js:117 · _Faden zur Tafel_
- **I-0025** E-0023 Messzustände: gemessen · noch nicht erfasst · nicht gemessen · nicht g —(ungelesene Quelle → ‚nicht gemessen‘, nie 0 ; Quelle antwortet nicht)→ E-0099 Kette der Stunde + E-0138 Zustände: blockiert (Std.) · Fälle (ohne Stundenbezug) · in Ordnung · + E-0093 Kachel ‚Lücke der Woche‘ · [OK] · überall · _Graue Gare_
- **I-0030** E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) + E-0021 Ist (gemessen, nie eingetippt) —(Vergleich → Abweichung grün/orange/rot ; jede Messung)→ E-0012 Σ Vergleicher (Soll − Ist) · [OK] · K ch. 2 ; ampel.js · _Waage im Turm_
- **I-0031** E-0012 Σ Vergleicher (Soll − Ist) —(Ampel + Trend + Prognose ; jede Messung)→ E-0016 Ampel je Glied: grün ≥ Soll · orange ≤ 5 Pkt darunter · rot + E-0017 Lücken-Trend (steigt/fällt/gleich) + Prognose nächste Woche (geschätzt · [OK] · ampel.js:16, :49 · _Lichtfluss_
*Regelkreis: geschlossene Schleife (K ch. 2)*
- **I-0032** E-0012 Σ Vergleicher (Soll − Ist) —(Abweichung ≠ 0 ; Messung)→ E-0026 Regler (der Zwilling: ordnet Abweichungen, rechnet Optionen, schlägt H · [OK] · K ch. 2 · _Lichtfluss_
- **I-0033** E-0026 Regler (der Zwilling: ordnet Abweichungen, rechnet Optionen, schlägt H —(ordnet, rechnet Optionen → Aktoren (Katalogzeilen) ; Abweichung)→ E-0538 Katalog: 1535 Zeilen · [OK] · K ch. 2 ; ausnahmen.js · _Pult greift zur Hebelwand_
- **I-0035** E-0011 Strecke = Unternehmen (Josan GmbH) —(Ereignisse der Module (Plan, Bestätigung, Durchführung, LN, Ist-Zeit, Dokumente, Fahrzeuge, Unterkünfte) ; Messung, nie Eingabe)→ E-0021 Ist (gemessen, nie eingetippt) · [OK] · K ch. 4 · _Licht steigt zum Turm_
- **I-0038** E-0004 Soll je Profil (soll_h, budget_h) —(Abweichung jedes Profils steigt in Std. zur Gesamtabweichung ; —)→ E-0018 Exakte Summe aller Abweichungen in Stunden über alle Ebenen · [P] · K ch. 3 ; P §15 · _Gepunktete Sammelleitung_
*Störung → … → Profil (Krankmeldung)*
- **I-0040** E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) —(Abwesenheit auf bestätigter Schicht → ‚noch unsicher‘ + Fakt Ausfall (gehasht, ohne Motiv) ; abwesenheitAbgleichen beim Öffnen des Wochenplans)→ E-0039 Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘ · [OK] · zwillingZustand/ausfall.js · _Schicht wird rot_
- **I-0041** E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) —(unqualifizierte Abwesenheit → ‚Abwesenheit ungeklärt‘ (geschützt) ; Kompass-Regel)→ E-0040 Regel abwesenheit_offen ‚Abwesenheit ungeklärt‘ (geschützt, Paie-Signa · [G] · entscheidungen.js:354 · _Versiegelte Karte_
- **I-0042** E-0039 Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘ + E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet —(Fakt in die File ; sofort)→ E-0144 Gemeinsamer Zustand · [OK] · zwillingZustand/laden.js · _Licht steigt in den Karteisaal_
- **I-0048** E-0014 Abweichung je Glied zum Soll (sollLuecken) + E-0020 Verlust je Glied / Projekt / Profil / Ursache (‚Kein Fall in der Liste —(größte Lücke zum Soll → Engpass (pulsiert) ; jede Lesung)→ E-0089 Engpass (Glied mit größtem Verlust ; unter Q1: größte gemessene Lücke · [OK] · q1Konzept.js:58 · _Gare pulsiert_
- **I-0054** E-0039 Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘ —(3 Ersatzleute sortiert, bestätigte Schichten unberührt ; Server)→ E-0052 Ersatz-Motor (Server): 3 Optionen, bestätigte Schicht nie zerstört · ‚ · [OK] · migr. 20261213640300 · _3 Ersatzzüge_
- **I-0055** E-0052 Ersatz-Motor (Server): 3 Optionen, bestätigte Schicht nie zerstört · ‚ —(eine Karte: Wirkung, Optionen, ein Knopf ; 05:43)→ E-0455 Einsatzleitung (einsatzleiter) · [OK] · K §16 · _Fliegende Karte_
- **I-0057** E-0041 Planänderung (nach ‚Plan senden‘ ; ‚Planen ist still —(was sich für sie ändert ; Projekt rechnet LV-Verbrauch neu ; Plan gesendet)→ E-0463 Unterkunft (unterkunft) + E-0462 Materialwirtschaft (material) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0461 Fuhrpark (fuhrpark) + E-0459 Projektmanager (projektmanager) · [OK] · planAenderung.js ; q3/mitziehen.js ; K §13 · _Blitz gabelt sich in 5 Karten_
- **I-0060** E-0034 Geste ‚Störung melden‘ (3 Sorten) → ‚Gemeldet —(Ereignis der File (zwilling_ereignis_melden) → Profile aus hinweis ; ‚Ja, melden‘)→ E-0035 Störung: Sperrpause entfällt + E-0036 Störung: Panne am Fahrzeug + E-0037 Störung: Sicherheitsrisiko · [OK] · reglerReste.js:67/77 · _Blitz_
- **I-0061** E-0045 Ereignis Nachweis / TÜV / Führerschein läuft ab (Stufen 60/30/7 Tage) —(Stufen 60/30/7 T, Frist nachweis 30 T → blockiert alle künftigen Schichten, die er berührt ; Datum)→ E-0129 Person in Regel (Verwaltung) + E-0131 Fahrzeug und Fahrer (Fuhrpark) · [OK] · fristenWirken.js:131 ; stundenKette.js:277 · _Schranke_
*Ereignisse (Kap. 13): wer wird gleichzeitig benachrichtigt*
- **I-0063** E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) —(EL: Schicht + Ersatzoptionen · Lohn: Abwesenheit [G] · FG: Fahrt neu · Unterkunft: Bett frei · LN: LN der Woche ; Krankmeldung)→ E-0455 Einsatzleitung (einsatzleiter) + E-0456 Lohnbuchhaltung (lohn) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0463 Unterkunft (unterkunft) + E-0458 LN-Management (lnb) · [OK] · K ch. 13 ; mig 20261213170000 · _Blitz gabelt sich_
- **I-0064** E-0041 Planänderung (nach ‚Plan senden‘ ; ‚Planen ist still —(was sich ändert ; LV-Verbrauch neu ; Planänderung)→ E-0463 Unterkunft (unterkunft) + E-0462 Materialwirtschaft (material) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0461 Fuhrpark (fuhrpark) + E-0459 Projektmanager (projektmanager) · [OK] · K ch. 13 · _Lichtfluss_
- **I-0065** E-0042 Ereignis Neuer Auftrag (bereits angenommen) —(Soll + LV · Personalbedarf · Vorbereitung · Bettenbedarf ; Auftrag angenommen)→ E-0459 Projektmanager (projektmanager) + E-0455 Einsatzleitung (einsatzleiter) + E-0462 Materialwirtschaft (material) + E-0463 Unterkunft (unterkunft) · [OK] · K ch. 13 · _Lichtfluss_
- **I-0066** E-0043 Ereignis Baustellenende —(Rückgaben · Ende Buchungen · letzte LN · Abschluss ; Baustelle archiviert)→ E-0462 Materialwirtschaft (material) + E-0463 Unterkunft (unterkunft) + E-0458 LN-Management (lnb) + E-0459 Projektmanager (projektmanager) · [OK] · K ch. 13 · _Lichtfluss_
- **I-0067** E-0044 Ereignis Aufnahme (neue Person) —(Akte + Nachweise · PSA · Einweisung · Eintrittsdaten [G] ; Person angelegt)→ E-0457 Verwaltung (verwaltung) + E-0462 Materialwirtschaft (material) + E-0465 Qualitätsmanagement (qm) + E-0456 Lohnbuchhaltung (lohn) · [OK] · K ch. 13 · _Lichtfluss_
- **I-0068** E-0045 Ereignis Nachweis / TÜV / Führerschein läuft ab (Stufen 60/30/7 Tage) —(Erneuerung · ab Datum nicht planbar ; Ablaufdatum)→ E-0457 Verwaltung (verwaltung) + E-0461 Fuhrpark (fuhrpark) + E-0455 Einsatzleitung (einsatzleiter) · [OK] · K ch. 13 · _Lichtfluss_
- **I-0069** E-0046 Ereignis LN abgelehnt (Rücklauf) —(Korrektur · Nachfassen · Abweichung erfasst · Wirkung auf Hülle ; Rücklauf abgelehnt)→ E-0458 LN-Management (lnb) + E-0468 SAKRA vor Ort (Glied 4, Unterschrift 5) + E-0465 Qualitätsmanagement (qm) + E-0459 Projektmanager (projektmanager) · [OK] · K ch. 13 · _Lichtfluss_
- **I-0070** E-0047 Arbeitsunfall → Alarmkanal direkt an die GF —(GF: Alarm direkt · Fuhrpark+Verwaltung: Verbandbuch, BG-Anzeige · EL: Einsatz prüfen · QM: Ursache und Maßnahme ; Unfall)→ E-0452 Geschäftsführung (chefin) + E-0461 Fuhrpark (fuhrpark) + E-0457 Verwaltung (verwaltung) + E-0455 Einsatzleitung (einsatzleiter) + E-0465 Qualitätsmanagement (qm) · [!] · K ch. 13 ; Regel 8 · _Roter Blitz, Rohrpost zur GF_
- **I-0071** E-0039 Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘ —(Schicht entdeckt ; Ausfall)→ E-0452 Geschäftsführung (chefin) + E-0455 Einsatzleitung (einsatzleiter) · [OK] · mig 20261213110500 · _Lichtfluss_
- **I-0072** E-0035 Störung: Sperrpause entfällt —(Sperrpause entfällt ; Geste)→ E-0455 Einsatzleitung (einsatzleiter) + E-0459 Projektmanager (projektmanager) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0463 Unterkunft (unterkunft) + E-0458 LN-Management (lnb) · [OK] · reglerReste.js · _Lichtfluss_
- **I-0073** E-0036 Störung: Panne am Fahrzeug —(Panne ; Geste)→ E-0461 Fuhrpark (fuhrpark) + E-0455 Einsatzleitung (einsatzleiter) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) · [OK] · reglerReste.js · _Lichtfluss_
- **I-0074** E-0037 Störung: Sicherheitsrisiko —(sofort direkt, mit Glocke ; Meldung)→ E-0452 Geschäftsführung (chefin) · [!] · sicherheit.js · _Rote Glocke_
- **I-0075** E-0048 Problem im Chat → Ereignis der Schleife —(Problem im Chat → Ereignis ; Nachricht ‚problem‘)→ E-0144 Gemeinsamer Zustand · [OK] · q2/chatProblem.js · _Lichtfluss_
- **I-0076** E-0042 Ereignis Neuer Auftrag (bereits angenommen) —(Ablauf gestartet (Vom Ereignis gestartet) ; Projekt angelegt)→ E-0334 Ablauf neue_baustelle · [OK] · n3Emittenten1213.js ; Z29 · _Zug fährt los_
- **I-0077** E-0043 Ereignis Baustellenende —(Ablauf gestartet ; Baustelle archiviert)→ E-0315 Ablauf baustellenende · [OK] · n3Emittenten1213.js · _Lichtfluss_
- **I-0078** E-0044 Ereignis Aufnahme (neue Person) —(Ablauf gestartet ; MA angelegt)→ E-0335 Ablauf neueinstellung · [OK] · n3Emittenten1213.js · _Lichtfluss_
- **I-0079** E-0045 Ereignis Nachweis / TÜV / Führerschein läuft ab (Stufen 60/30/7 Tage) —(Ablauf + ‚Dokument anfordern automatisch‘ (goldene Hand, Stufe ≥ 4) ; gültig bis)→ E-0333 Ablauf nachweis_ablauf + E-0895 VW2 · Dokument anfordern automatisch · [OK] · VerwaltungBereich.jsx:70 · _Goldene Hand_
*Vorsteuerung*
- **I-0081** E-0051 Vorwarnung frist_droht (Frist heute/morgen, orange, gleiche Inhaber) —(schließt sich mit der Quelle oder wenn die Frist vorbei ist ; —)→ E-0144 Gemeinsamer Zustand · [OK] · migr. 20261213640400 · _Lichtfluss_
- **I-0082** E-0077 bedingung_vorlauf 28 Tage (1–90) —(Horizont 28 T (1–90): künftige blockierte Stunden, bevor sie verloren sind ; Regler › Glieder › Weitere Stellschrauben)→ E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) + E-0136 System (Administrator) · [OK] · fristenWirken.js:177 · _Schiene ‚Vorlauf 28 T‘_
- **I-0083** E-0074 Vorwarnung abfahrt 72 Std. (Dringlichkeit vor Schichtbeginn) —(macht einen Fakt ‚dringend‘ (Sortierung) ; 72 Std. vor Schichtbeginn)→ E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, · [OK] · fristenWirken.js:93 · _Lichtfluss_
- **I-0086** E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) + E-0034 Geste ‚Störung melden‘ (3 Sorten) → ‚Gemeldet —(Störung → Regler → Handlung, bevor das Ist abweicht ; Ankunft der Störung)→ E-0055 Antizipation: was Autopiloten (Planung, Ressourcen, Geld) und Netz-Mot · [TEIL] · K ch. 2 ; P §3 · _Blau gepunktete Abzweigung_
*Beobachter · Totzeit · Frische*
- **I-0088** E-0063 Totzeit Schicht → Durchführung festgestellt (Grenze 24 Std., Glied 4) + E-0064 Totzeit Schicht → LN eingegangen (Grenze 72 Std., Glied 5) + E-0065 Totzeit LN → Rücklauf geprüft (Grenze 48 Std., Glied 5) —(Totzeit > Grenze → Schleife stützt sich auf den Beobachter ; P90 trennt unterwegs/überfällig ; —)→ E-0058 Beobachter Q6 (Glied 4 + 5): gemessen · belegt · unterwegs · überfälli · [OK] · totzeit.js:76 ; beobachter.js · _Faden von Uhr zum Fernrohr_
- **I-0089** E-0058 Beobachter Q6 (Glied 4 + 5): gemessen · belegt · unterwegs · überfälli —(Schätzung + Spanne (geschätzt) ; jede Lesung)→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) + E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [OK] · beobachter.js · _Geisterlichter_
- **I-0090** E-0024 Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie g —(üblicher Übergang (Median 4 Wo.) → Glied 4–6 geschätzt ; fehlende Messung)→ E-0059 Schätzung Glied 4–6: ‚Schätzung: üblicher Übergang der letzten n Woche · [OK] · schaetzung.js:40 · _Lichtfluss_
- **I-0092** E-0021 Ist (gemessen, nie eingetippt) —(echte Messung ersetzt die Schätzung ; Messung kommt)→ E-0059 Schätzung Glied 4–6: ‚Schätzung: üblicher Übergang der letzten n Woche · [OK] · schaetzung.js:46 · _Geist wird voll_
- **I-0093** E-0058 Beobachter Q6 (Glied 4 + 5): gemessen · belegt · unterwegs · überfälli + E-0059 Schätzung Glied 4–6: ‚Schätzung: üblicher Übergang der letzten n Woche + E-0060 LV-Hülle-Beobachter Glied 7: abgerufen + erwartet + bestätigt geplant —(geht NIE hinein (Filter ‚nicht gezählt‘) ; immer)→ E-0013 Lücke (festgestellt) = beauftragt + mehr − (Ist + offen des letzten ge + E-0089 Engpass (Glied mit größtem Verlust ; unter Q1: größte gemessene Lücke · [OK] · lvBeobachter.js:18 ; beobachter.js:18 · _Kleiner Filter_
- **I-0094** E-0068 Frische der Kette 24 Std.: frisch · veraltet · unbekannt (‚Stand 08:14 —(Alter > 24 Std. → ‚veraltet‘ (roter Fuß) ; Frist veraltet/messung)→ E-0099 Kette der Stunde + E-0090 Held-Satz: ‚„X“ liegt am weitesten unter seinem Soll: − n Std.‘ / ‚Die · [OK] · stundenKette.js:116 · _Etikett vergilbt_
- **I-0095** E-0069 Frische der Profilschleife 30 Min.: frisch · veraltet · stumm (‚Quelle —(Lesung > 30 Min. oder stumme Quelle → ‚veraltet‘ / ‚Quelle antwortet nicht‘ ; —)→ E-0481 Mein Regelkreis (Meine Ziele, Zustand, Glied/Bedingung, Stunden, ‚Jetz · [OK] · frische.js:41 · _Lichtfluss_
- **I-0096** E-0070 Alter der Ausnahmen: seit heute / seit gestern / seit n Tagen (warn ≥ —(‚seit n Tagen‘ (warn ≥ 3) ; ältester offener Fall)→ E-0149 Ausnahmen · nach Stunden (max. 6, nur mit Handlungstür) · [OK] · q6/alter.js · _Lichtfluss_
*Regelung (Schleife schließen)*
- **I-0097** E-0089 Engpass (Glied mit größtem Verlust ; unter Q1: größte gemessene Lücke + E-0014 Abweichung je Glied zum Soll (sollLuecken) —(bester Hebel (Option, die dem Engpass am meisten hilft ; sonst Hebel Kap. 11 des Inhabers) ; jede Lesung)→ E-0027 Regelschleife: ruhig → Vorschlag → Läuft → Wirkt | Wirkt nicht · [OK] · regelschleife.js:21/52 · _Roboter zeigt auf einen Hebel_
- **I-0099** E-0027 Regelschleife: ruhig → Vorschlag → Läuft → Wirkt | Wirkt nicht —(neue Messung: kleiner → wirkt ; 0 → geschlossen ; 3 ohne Rückgang → wirkt nicht + nächster Hebel ; keiner → kein Hebel ; Neumessung (≤ 20 Std.))→ E-0028 HEBEL je Profil (Kap. 11), jeder mit Katalogzeile + E-0030 GLIED_VIEW (Hebel je Glied): 1 projekte · 2 plan · 3 unbest · 4 durchf · [OK] · regelschleife.js · _Hebel durchgestrichen, nächster leuchtet_
- **I-0101** E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun + E-0006 Soll-Gesten: Übernehmen · Abgeleiteten Wert nehmen · Ersetzen · enger + E-0576 Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 —(Spur (zwilling_regler_verlauf + logEreignis) ; jede Änderung)→ E-0600 Reiter Verlauf / Dossier (vorher → nachher, wer, wann, warum) · [OK] · stand.js:39 · _Registerbuch_
*Fristen*
- **I-0103** E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun —(wirksame Frist (präziseste Portée) für: Schritte der Abläufe, Vorwarnung, Ziele, Netz-Relances, TÜV/FS, Nachweis, Nachtrag, veraltet, Vorlauf ; alle 10 Min.)→ E-0317 Ablauf einsatz_zur_rechnung + E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, + E-0536 Zielzahl: 47 Startziele + 7 EXTRA_ZIELE + 2 Trennungen (hier 51 eindeu + E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → + E-0045 Ereignis Nachweis / TÜV / Führerschein läuft ab (Stufen 60/30/7 Tage) + E-0077 bedingung_vorlauf 28 Tage (1–90) · [OK] · fristenWirken.js · _Uhren an allen Lesern_
- **I-0104** E-0073 Ziel-Fristen: entscheidung_2t 2 WT · blockiert_2t 2 T · plan_bestaetig —(‚im Takt‘ vs verspätet ; jede Lesung)→ E-0472 Ziel-Zustände: erreicht · Abweichung · nicht gemessen · noch nicht mes · [OK] · ziele.js:34/128 · _Lichtfluss_
- **I-0105** E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun —(Variante auf 4 Wochen / 28 T gespielt → ‚n von m zu spät · x % fristgerecht‘ ; vor dem Speichern)→ E-0078 Frist-Rejeu vor dem Speichern: FristDurchspielen, FristRejeu, zwilling · [OK] · FristDurchspielen.jsx ; rejeuText · _Geisterzüge_
*Profil, Kacheln, Tempo, Lernen*
- **I-0108** E-0020 Verlust je Glied / Projekt / Profil / Ursache (‚Kein Fall in der Liste + E-0138 Zustände: blockiert (Std.) · Fälle (ohne Stundenbezug) · in Ordnung · —(Gewicht je Profil (‚120 von 200 Std Lücke · KW 50‘) ; jede Lesung)→ E-0015 Gewicht der Profile (Verlust + Blockade über Soll / Summe) · ‚Dein Gew · [OK] · kette.js:395 · _Waagen_
- **I-0110** E-0098 Zeitraum-Schieber: Vorwoche (nachgespielt) · Diese Woche (bis gestern) —(Fenster ändert alles ; Bedingungen bleiben auf 28 T voraus (außer Vorwoche) ; Drehen)→ E-0092 Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) + E-0099 Kette der Stunde + E-0149 Ausnahmen · nach Stunden (max. 6, nur mit Handlungstür) · [OK] · ausnahmen.js:155 ; Leitstand.jsx:133-151 · _Drehscheibe_
- **I-0111** E-0024 Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie g —(monatsTempo / monatsLernen / lernenMonat → Korrekturfaktor (0,5–1,5) + Gesamt-Soll vorgeschlagen (Stufe 2) ; monatlich)→ E-0005 Soll-Kaskade Monat → Projekt/Woche → Profil/Tag → Schicht/Stunde + E-0849 Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querw · [OK] · tempo.js:160 ; lernen.js:40 · _Langsame Rückschleife zur Leitung_
- **I-0113** E-0024 Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie g —(Übertragungsrate einer gewonnenen Stunde g → nachgelagerte Glieder ; monatlich)→ E-0610 Querwirkung gemessen (Übertragungsrate Glied g → j) · [OK] · lernen.js:73 · _Lichtfluss_
- **I-0114** E-0047 Arbeitsunfall → Alarmkanal direkt an die GF + E-0037 Störung: Sicherheitsrisiko —(Alarmkanal direkt, ohne Stufen ; Ereignis)→ E-0452 Geschäftsführung (chefin) · [!] · reglerReste.js:71 ; K §12 · _Rohrpost, Glocke_
*Kette: Bedingungen, Ausnahmen, Module*
- **I-0122** E-0089 Engpass (Glied mit größtem Verlust ; unter Q1: größte gemessene Lücke —(Engpass schiebt die Ablauf-Listen (Ablauf-Kontrolle, Engpass je Träger, Vom Ereignis gestartet) ; nie Paie/Abwesenheit ; jede Lesung)→ E-0846 Z9 · Engpass führt (Engpass ordnet die Ablauf-Listen) · [OK] · q2rest/engpassFuehrt.js · _Sortierpfeil im Netz_
*Handlungsketten*
- **I-0134** E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) + E-0039 Ausfall (Abwesenheit auf bestätigter Schicht → Schicht ‚noch unsicher‘ —(öffnet ‚Ersatz vorbereiten‘ (Vorschau: Schritte, Wirkung, Rechte, Unumkehrbares VOR dem Ja) ; Abwesenheit)→ E-0169 Kette abwesenheit ‚Ersatz vorbereiten‘ (6 Schritte ; Ersatz-Simulation · [OK] · ErsatzKetteHost.jsx · _Zug wird bereitgestellt_
- **I-0145** E-0045 Ereignis Nachweis / TÜV / Führerschein läuft ab (Stufen 60/30/7 Tage) + E-0181 Erneuerung-Vorschläge (ein Dokument, das in 30 T abläuft, schlägt sein —(Frist in 30 T, die eine Schicht berührt → Kette Erneuerung ; Datum)→ E-0176 Kette erneuerung_nachweis (2 Schritte) + E-0177 Kette erneuerung_tuev (2 Schritte) + E-0178 Kette erneuerung_fuehrerschein (2 Schritte) + E-0179 Kette erneuerung_material (2 Schritte) · [OK] · erneuerung.js · _Lichtfluss_
*Netz: Struktur*
- **I-0156** E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) —(Abwesenheit (Fenster, Status, ‚Kann nicht‘) macht abwesend → Wechsel zur Vertretung ; Abwesenheit)→ E-0239 Titular (haupt) einer Funktion · [OK] · traegerAm.js ; 20261213110000 · _Lichtfluss_
*Katalog → Profile (Verteilung)*
- **I-0233** E-0050 Ereignis-Routing zwilling_ereignis_profile (wer bei welchem Ereignis b —(Ereignis warnt auf einen Schlag die gelisteten Profile ; zwilling_ereignis_melden)→ E-0455 Einsatzleitung (einsatzleiter) + E-0463 Unterkunft (unterkunft) + E-0462 Materialwirtschaft (material) + E-0465 Qualitätsmanagement (qm) + E-0452 Geschäftsführung (chefin) · [OK] · mig 20261213170000 · _Lichtfluss_
*Profilschleife: Ziel → Regel → Fakt → Ist*
- **I-0266** E-0062 Pauschale 8 Std. je Fall ‚geschätzt‘ (20 Regeln ; entfällt unter fix:s —(Fakt trägt Stunden oder 8 Std. geschätzt (einmal gezählt) ; —)→ E-0481 Mein Regelkreis (Meine Ziele, Zustand, Glied/Bedingung, Stunden, ‚Jetz + E-0015 Gewicht der Profile (Verlust + Blockade über Soll / Summe) · ‚Dein Gew · [TEIL] · effekt.js ; profilRegelkreis.js:96 · _Transparent_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0317** E-0002 Soll je Glied (2..7, Glied 1 = Basis 100 %) —(Soll der Abdeckung (Glied 2) ; —)→ E-0834 P2 · Vorschlag (Woche / Tag / Schicht vorschlagen) · [OK] · q3/abdeckung.js · _Lichtfluss_
*Module (Kap. 6): Wechselwirkungen in den Vierteln*
- **I-0347** E-0048 Problem im Chat → Ereignis der Schleife —(Nachricht → Aufgabe am Objekt ; Problem → Ereignis ; Geste im Modul)→ E-0144 Gemeinsamer Zustand · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
*Ein Klick verbindet (Planspiel)*
- **I-0369** E-0019 Drill · Warum? · Faden · Effekt (Glied → Projekt → Profil → Aktion) —(‚Warum?‘ → Ursachenkette bis zum ersten Ereignis (LN verspätet ← Unterschrift fehlt ← Sakra gewechselt ← Krankmeldung Freitag) ; Klick)→ E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) · [OK] · K ch. 5 · _Roter Faden rückwärts_

## 2. Kette der Stunde

Le chemin d'une heure commandée : 7 maillons de Beauftragt à Bilanz. Dessin : la grande ligne de chemin de fer avec 7 gares.

### Kette

- **E-0099** · Kette der Stunde — ‚Jede beauftragte Stunde auf ihrem Weg bis zur Bilanz — gemessen, nie eingetippt.‘ · 7 · [OK] · Schlüssel: `zwilling:stundenkette_1213, zwilling:kette_premium_1213` · Quelle: stundenKette.js:32 GLIEDER ; kettePremium/KettePremium.jsx ; components/StundenKette.jsx:244 · _Hauptlinie von links nach rechts, 7 Gares, goldenes Licht rollt_
- **E-0100** · KetteKopf (Fries mit Pfeilen oben im Leitstand, in Prod) · 1 · [OK] · Schlüssel: `hotfix:kette_kopf_1215` · Quelle: leitstandPremium/KetteKopf.jsx ; P §2 · _Kopf der Linie im Turm_ — Rond = sans perte, losange = perte, carré rouge = Engpass, pointillé = nicht gemessen.
### Glieder

- **E-0101** · Glied 1 · Beauftragt (Projektmanager, Projekte) · 1 · [TEIL] · Schlüssel: `zwilling:stundenkette_1213, zwilling:messung_alles_1213` · Quelle: stundenKette.js:32 ; kettePremium/vertrag.js vertragFenster · _Gare-Lager mit LV-Reservoir_ — Plan ou Soll LV au prorata ; sans projet/Zeitraum : plan seul. Profils : « Bestellt ».
- **E-0102** · Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: wahrheit.js:90 · _Weiche des Wochenplans_ — Perte « nicht geplant » (storniert/Ausfall).
- **E-0103** · Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: wahrheit.js:94 · _Bahnsteig der Zusagen_
- **E-0104** · Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: wahrheit.js:105-107 · _Baustelle_ — ja / offen / nein (« nicht durchgeführt », « abwesend »).
- **E-0105** · Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: wahrheit.js:112 · _Postamt mit 9 Schaltern_ — Jamais « nein » : un LN peut encore arriver.
- **E-0106** · Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) — nur Status · 1 · [G] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: wahrheit.js:69 freigabeStufe ; nurAbschlussStatus · _Geschlossener, undurchsichtiger Tresor ; nur Lampe ‚ok‘ ; grau, ohne Link_ — Jamais heure, montant ni taux de paie. Kachel paie désactivée.
- **E-0107** · Glied 7 · Bilanz (Projektmanager + Statistiker) — Abrufe des LV-Trackers · 1 · [TEIL] · Schlüssel: `zwilling:messung_alles_1213` · Quelle: wahrheit.js:169 bilanzEinrechnen ; leitstand/lvAbrufe.js · _Wasserturm, der sich füllt_ — Bornée par maillon 5 ; Wirtschaftlichkeit pas dans la chaîne.
### Teilstufen

- **E-0108** · LN-Schritte (Teilstufen von Glied 5): Rücklauf geprüft · Rücklauf da, zu prüfen · Versendet, Rücklauf ausstehend · Freigegeben, nicht versendet · Büro unterschrieben, nicht freigegeben · Vorbereitet · In Korrektur · Abgelehnt · Ohne LN-Dokument · 9 · [OK] · Schlüssel: `zwilling:messung_alles_1213` · Quelle: wahrheit.js:214 LN_STUFEN ; RPC zwilling_messung_ln_stufen ; migr. 20261213631500:71 · _9 kleine Schalter im Postamt_ — Inv. 7 : vorbereitet → buero → freigegeben → versendet → (korrektur/abgelehnt) → unterschrieben → akzeptiert.
- **E-0109** · LN-Fakten (Prüfscore, Postfach-Radar): warum Stunden nicht nachgewiesen sind · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: kettePremium/lnFakten.js ; VertragListe.jsx LnFaktenListe · _Zettel am Postamt_
- **E-0110** · Implizite Teilstufen: Schicht geplant → versendet → bestätigt → durchgeführt ; Zeitbefund-Freigabe ; LV-Verbrauch · 3 · [TEIL] · Schlüssel: `—` · Quelle: inv. 7 A7 · _Feine Striche zwischen den Gares_
### LV-Hülle

- **E-0111** · LV-Hülle (Glied 1): Soll LV des Projekts neben dem Plan, ohne Verlust zu erzeugen · 1 · [OK] · Schlüssel: `zwilling:messung_alles_1213` · Quelle: wahrheit.js ~430 huelle ; vertrag.js sollPosten ; projekte/sollLvGruppen1212.js · _LV-Reservoir an Gare 1_
- **E-0112** · mehr (Plan > Soll: ‚über dem Soll geplant‘) · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: ketteWahrRechnen:276-279 · _Bernsteinlicht, das aus dem Reservoir überläuft_
- **E-0113** · Soll LV für Baustellen ohne Projekt / ohne Zeitraum · 1 · [P] · Schlüssel: `—` · Quelle: inv. 2 D8 · _Gepunktetes Reservoir_
### Baustellen/Schichten

- **E-0114** · Baustelle / Projekt mit LV-Positionen (je Baustelle: ja, offen, −Verlust) · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: ketteWahrRechnen teile, jeProjekt ; P §2 C · _Quartier-Bahnhof je Baustelle_ — Soll LV 4 projets Offenbach en prod depuis 12.12.
- **E-0115** · Schicht (1 Schicht = net/60 Std., Weg 1..7) · 1 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: wahrheit.js:87 ; stundenKette.js wocheMessen · _Wagen mit goldenen Lichtern_
- **E-0116** · Ist · noch nicht erfasst · Verlust · Soll (Legende je Glied) · 4 · [OK] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: wahrheit.js:262 · _Voll / schraffiert / fällt in den Graben / goldener Strich_
- **E-0117** · Kachel ‚Angekommen‘ (bis „Nachgewiesen“ · 87 %) · 1 · [OK] · Schlüssel: `zwilling:kette_premium_1213` · Quelle: KettePremium.jsx Kachel 2 · _Zähler am Ende der Linie_
- **E-0118** · Zeitraum / Stand (‚KW 49–50 · 07.12.–15.12.2026‘, ‚Stand 08:14 Uhr‘, Bedingungen ‚KW 51 – KW 2‘) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: wahrheit.js zeitraum, standText · _Bahnhofsuhr_
- **E-0119** · Pfeile zwischen Gliedern mit Verlust + Ursache (‚− 12 Std. seit Bestätigt‘) · 6 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: P §2 A ; KettePremium.jsx · _Zahl auf der Böschung über dem Graben_
- **E-0120** · Bilanz-Schluss: hält · Nachtrag nötig (Toleranz 5 %) + Deckel Std./Woche · 3 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:299 bilanzSchluss ; BilanzSchluss.jsx · _Rückkabel vom Wasserturm zur Gare 1, grün/rot_ — « Noch keine abgerufenen Stunden — die Bilanz wartet auf den ersten LN. »
- **E-0121** · Automatische Korrektur des Plans durch die Bilanz · 1 · [P] · Schlüssel: `—` · Quelle: inv. 1 A20 · _Gepunktete Rückleitung zum Plan_ — Seulement affiché.
### Anzeigen

- **E-0122** · Kette-Reste-Karte (Ampeln #15, Vertrag #26, LN-Schritte #30, Quelle/Stand #54) · 4 · [OK] · Schlüssel: `concept:leitstand_kette_reste_1214` · Quelle: ketteReste1214/KetteResteKarte.jsx · _Schild unter der Linie im Turm_
- **E-0123** · Kette im Leitstand (LvBeobachter, LnFaktenListe, SchichtLv, RegelkreisFrische) · 4 · [OK] · Schlüssel: `concept:kette_im_leitstand_1214` · Quelle: leitstandPremium/KetteImLeitstand.jsx · _Detail beim Klick auf eine Gare_
- **E-0124** · GfKette (Kette + Ausnahmen im Zahlen-Cockpit GF) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/GfKette.jsx · _Kleine Kopie der Linie im GF-Haus_
### Wochenplan

- **E-0125** · ⟳ Zwilling (Baustellen-Zeile) — ‚diese Baustelle neu durchspielen — nichts wird ohne dein Ja eingetragen‘ · 1 · [OK] · Schlüssel: `— (Wortlaut 455)` · Quelle: legacy/App.jsx:6844, 9980 ; zwillingAuftrag 8919 ; einsatzsteuerung/zwillingBlase.js · _Glasblase um eine Zeile des Wochenplans_ — Inv. 6 P9 : homonyme du jumeau (bac à sable du plan).
- **E-0126** · ⟳ (ein Tag eines Kastens) · 1 · [OK] · Schlüssel: `—` · Quelle: App.jsx:6711, 10074 · _Kleine Blase um ein Feld_
- **E-0127** · ⟳ Zwilling aktiv · N stumm (keine Benachrichtigung bis fertig) · 1 · [OK] · Schlüssel: `—` · Quelle: App.jsx:6837 · _Glocken stumm in der Blase_
- **E-0128** · ✓ Zwilling fertig — ‚N Person(en) benachrichtigt — nur was sich geändert hat‘ · 1 · [OK] · Schlüssel: `—` · Quelle: App.jsx:6840, 9977 zwillingFertig ; schichtAenderungNotif · _Blase platzt, Karten nur an geänderte Personen_

### Interactions qui partent de « Kette der Stunde » (26)

*Regelkreis: Soll-Abstieg*
- **I-0004** E-0111 LV-Hülle (Glied 1): Soll LV des Projekts neben dem Plan, ohne Verlust + E-0082 Rang 2 ‚Aus dem Vertrag (LV)‘ (LN-Versandtermin → Glied 5 ; Soll LV → —(Soll LV je Funktion anteilig (‚geschätzt‘) ; Lesung state:projekte)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [OK] · kette.js:50/61 ; vertrag.js vertragFenster · _Transparentes Licht aus dem Reservoir_
*Regelkreis: Ist-Messung*
- **I-0016** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) —(Stunden net/60 ; jede Lesung des Wochenplans)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · wahrheit.js:87/120 · _Goldene Lichter steigen ein_
- **I-0022** E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) + E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) + E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) + E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) + E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) —(nicht weitergegebene Stunden = Verlust (Σ Verlust = Lücke) ; jede Lesung)→ E-0013 Lücke (festgestellt) = beauftragt + mehr − (Ist + offen des letzten ge · [OK] · stundenKette.js:66 ; wahrheit.js:262 · _Licht fällt in den Graben_
- **I-0024** E-0116 Ist · noch nicht erfasst · Verlust · Soll (Legende je Glied) —(offen = weder Verlust noch Ist (‚noch nicht erfasst‘) ; jede Lesung)→ E-0023 Messzustände: gemessen · noch nicht erfasst · nicht gemessen · nicht g · [OK] · wahrheit.js:262 ; kette.js:268 · _Schraffiertes Licht wartet am Bahnsteig_
- **I-0026** E-0099 Kette der Stunde —(Zeile der geschlossenen Woche (ohne offen) — chefin/master ; Öffnen des Leitstands)→ E-0024 Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie g · [OK] · kette.js:457 ; vorwocheSichern · _Rolle ins Archiv_
- **I-0027** E-0114 Baustelle / Projekt mit LV-Positionen (je Baustelle: ja, offen, −Verlu —(ketteSumme: Summe der Projekte ; Frische = älteste ; jede Lesung)→ E-0092 Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) · [OK] · stundenKette.js:92 · _Lichtfluss_
- **I-0028** E-0109 LN-Fakten (Prüfscore, Postfach-Radar): warum Stunden nicht nachgewiese —(erklärt offen/nein (Prüfscore, ln_fehlt), ohne das Ist zu ändern ; Lesung zwilling_fakten)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [OK] · lnFakten.js · _Zettel am Postamt_
- **I-0029** E-0099 Kette der Stunde —(Prognose Glied 1–3 der nächsten Woche ; vor der Woche)→ E-0025 Wochenprognose zwilling_prognose_woche (Glieder 1–3, vor der Woche ges · [OK] · laden.js:60 · _Transparente Rolle_
*Regelkreis: geschlossene Schleife (K ch. 2)*
- **I-0036** E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) —(Bilanz schließt die Schleife (Soll hält? Nachtrag? Korrektur der Folgewochen) ; Abrufe)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · K ch. 3 ; q1Konzept.js:299 · _Rückkabel_
- **I-0037** E-0120 Bilanz-Schluss: hält · Nachtrag nötig (Toleranz 5 %) + Deckel Std./Woc —(‚Nachtrag nötig‘ + Deckel Std./Woche für die nächsten Wochen (angezeigt, nicht geschrieben) ; Bilanz)→ E-0459 Projektmanager (projektmanager) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [TEIL] · q1Konzept.js:299 · _Deckel auf der Geplant-Schiene_
*Störung → … → Profil (Krankmeldung)*
- **I-0046** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) —(geplante Stunden einmal gezählt → ‚blockiert n Std.‘ ; Fakt)→ E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) + E-0136 System (Administrator) · [OK] · wahrheit.js:380 · _Schranke senkt sich_
- **I-0047** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) —(ungedeckt in der Vergangenheit → Verlust (nicht geplant / unbestätigt / nicht durchgeführt) ; Tag vorbei)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) + E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [OK] · wahrheit.js · _Licht fällt in den Graben_
*Beobachter · Totzeit · Frische*
- **I-0087** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) —(Median, P90, Wartende ; fällige Schichten)→ E-0063 Totzeit Schicht → Durchführung festgestellt (Grenze 24 Std., Glied 4) + E-0064 Totzeit Schicht → LN eingegangen (Grenze 72 Std., Glied 5) + E-0065 Totzeit LN → Rücklauf geprüft (Grenze 48 Std., Glied 5) · [OK] · totzeit.js:39 · _Uhren_
- **I-0091** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) + E-0060 LV-Hülle-Beobachter Glied 7: abgerufen + erwartet + bestätigt geplant —(Plan bestätigt + Abrufe + Quote → LV-Hülle geschätzt (ueber/knapp/ok), ohne auf LN zu warten ; sobald Plan bestätigt)→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [OK] · lvBeobachter.js · _Transparente Zone im Wasserturm_
*Profil, Kacheln, Tempo, Lernen*
- **I-0109** E-0099 Kette der Stunde + E-0138 Zustände: blockiert (Std.) · Fälle (ohne Stundenbezug) · in Ordnung · + E-0149 Ausnahmen · nach Stunden (max. 6, nur mit Handlungstür) —(zustandKacheln (nie addiert) ; jede Lesung)→ E-0093 Kachel ‚Lücke der Woche‘ + E-0094 Kachel ‚Engpass‘ + E-0095 Kachel ‚Bedingungen‘ + E-0096 Kachel ‚Ausnahmen‘ · [OK] · ausnahmen.js:101 · _Fäden zu den 4 Tafeln_
*Kette: Bedingungen, Ausnahmen, Module*
- **I-0115** E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) —(Soll > Plan: verliert ‚nicht geplant‘ ; Plan > Soll: mehr ; jede Lesung)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · ketteWahrRechnen:276-279 · _Lichtfluss_
- **I-0131** E-0127 ⟳ Zwilling aktiv · N stumm (keine Benachrichtigung bis fertig) —(hält alle Benachrichtigungen zurück (‚N stumm‘) ; Blase aktiv)→ E-0902 T1 · Glocke / Notifications / Push · [OK] · App.jsx:6837 · _Stumme Glocken_
- **I-0132** E-0125 ⟳ Zwilling (Baustellen-Zeile) —(jede Zeile nur mit Ja → Wochenplan → neue Schichten ; Ja)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · App.jsx · _Transparent → golden_
- **I-0133** E-0128 ✓ Zwilling fertig —(Diff vorher/nachher: nur geänderte Zellen mit gesendetem Plan → Glocke ; Bestätigung neu ; ‚✓ Zwilling fertig‘)→ E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [OK] · App.jsx:6840 ; schichtAenderungNotif · _Blase platzt, Karten_
*Profilschleife: Ziel → Regel → Fakt → Ist*
- **I-0262** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) + E-0783 Objekt LN + E-0790 Objekt Antrag + E-0787 Objekt Material / Artikel —(der Browser misst → Fakt <regel>:<key> (Titular, Frist, Schlussbedingung) ; Lesung)→ E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet · [OK] · entscheidungen.js · _Lichtfluss_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0319** E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) —(Unterkunft/FG sehen den VORGESCHLAGENEN Plan, bevor er geschrieben ist ; —)→ E-0880 FG1 · Vorschläge Fahrgemeinschaft (Umweg, Ersparnis) + E-0884 U1 · Unterkunft-Entscheidung / Tankgeld oder Unterkunft · [P] · inv. 6 B4 · _Gepunktet_
- **I-0331** E-0099 Kette der Stunde —(Antwort mit Kette, Bedingungen, Engpass ; Frage)→ E-0800 J3 · Josan voll (80 Domänen gelesen) + E-0801 J4 · Josan Kette (‚Was ist der Engpass?‘) · [OK] · gruppe-zwilling-kette.js · _Lichtfluss_
- **I-0333** E-0099 Kette der Stunde —(Kette des MA → Band + Tiroir ; —)→ E-0483 MaZwilling (Bande ‚Heute‘: nächste Schicht, eine nächste Aktion, Meine · [OK] · raccord7/MaZwilling.jsx · _Lichtfluss_
*Module (Kap. 6): Wechselwirkungen in den Vierteln*
- **I-0341** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) —(Wochenplan-Änderung → Impakt: Unterkunft, Fahrt, Material, LV-Hülle, Einweisung ; Geste im Modul)→ E-0667 ImpaktVorschau / Konsequenzen / WirkungVorab (‚+ Mitarbeiter‘) + E-0133 Unterkunft (Unterkunft) + E-0132 Fahrt (Fahrgemeinschaft) + E-0134 Material (Materialwirtschaft) + E-0111 LV-Hülle (Glied 1): Soll LV des Projekts neben dem Plan, ohne Verlust + E-0130 Person eingewiesen (QM) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
*Ein Klick verbindet (Planspiel)*
- **I-0365** E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) —(Klick auf eine Schicht → ihre Glieder, Profile, laufende Abläufe, Bedingungen einzeln ; Klick)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) + E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) + E-0455 Einsatzleitung (einsatzleiter) + E-0369 Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erled + E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) + E-0136 System (Administrator) · [P] · P §2 · _Alles leuchtet auf_
- **I-0366** E-0099 Kette der Stunde —(Klick auf ein Glied → Verluste je Projekt, Profil, Aktion ; Klick)→ E-0020 Verlust je Glied / Projekt / Profil / Ursache (‚Kein Fall in der Liste · [OK] · K ch. 15 · _Lichtfluss_

## 3. Bedingungen

Les 8 conditions qui doivent être vraies pour qu'une heure passe. Dessin : 8 barrières sous la ligne, entre les gares 2 et 4.

### Bedingungen

- **E-0129** · Person in Regel (Verwaltung) — pflicht_vor_einsatz, nachweis_laeuft_ab, ma_nicht_planbar · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:43 BEDINGUNGEN · _Unterstation ‚Büro‘ mit Schranke_ — Profils : « Person in Ordnung ».
- **E-0130** · Person eingewiesen (QM) — einweisung_fehlt · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:43 · _Unterstation ‚Schule‘_
- **E-0131** · Fahrzeug und Fahrer (Fuhrpark) — fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:43 · _Unterstation ‚Garage‘_
- **E-0132** · Fahrt (Fahrgemeinschaft) — fahrt_nach_planaenderung · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:43 · _Unterstation ‚Bushaltestelle‘_
- **E-0133** · Unterkunft (Unterkunft) — unterkunft_fehlt · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:43 · _Unterstation ‚Hotel‘_
- **E-0134** · Material (Materialwirtschaft) — material_nicht_bereit, material_rueckgabe_ueberfaellig, bestand_niedrig · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:43 · _Unterstation ‚Lager‘_
- **E-0135** · Kraftstoff (Kraftstoff) — kraftstoff_offen, beleg_fehlt ; Einheit Fälle (Std. nur wenn der Fakt seine Schicht nennt) · 1 · [TEIL] · Schlüssel: `fix:stundenkette_wahrheit_1213` · Quelle: stundenKette.js:43 stunden:false · _Unterstation ‚Zapfsäule‘, Schild in ‚Fälle‘ (grau-blau)_ — Seul lien Lexoffice.
- **E-0136** · System (Administrator) — keine Regel → ‚nicht gemessen‘ ; unter Q1: konto_fehlt (‚Eingeplant ohne Konto in der App‘) · 1 · [TEIL] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:109/116 systemFaelle · _Unterstation ‚Antenne‘, grau außer konto_fehlt_ — Droits manquants = concept.
- **E-0137** · Organisation (Teamleiter): kette_schritt_wartet, aufgabe_blockiert, aufgabe_ueberfaellig — Pseudo-Bedingung in Stunden · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept/rechnen.js organisationBedingung, TEAMLEITER_REGELN · _Kleines Stellwerk in Stunden_
- **E-0138** · Zustände: blockiert (Std.) · Fälle (ohne Stundenbezug) · in Ordnung · nicht gemessen (‚Keine Regel misst diese Bedingung bisher.‘ / ‚Aufgabenliste nicht gelesen.‘) · 4 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: wahrheit.js:380 bedingungenWahr ; :406 bedingungenOrdnen · _Schranke unten rot / Ampel orange mit Zähler / grün / gepunktet_
- **E-0139** · faktTrifft — ‚dieser Fakt blockiert diese Schicht‘ (sid ; Baustelle+Tag(+Person) ; betroffen ; Person nicht planbar) · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: stundenKette.js:277 · _Blauer Faden vom Fakt zu den Lichtern der Schicht_
- **E-0140** · Stunden einmal: eine Schicht von 2 Bedingungen blockiert = 8 Std., nicht 16 · 1 · [OK] · Schlüssel: `hotfix:stunden_einmal_1215` · Quelle: leitstand/stundenEinmal.js bedingungenEinmal · _Ein Wagen, zwei Schranken (Doppelschloss)_ — Korrektur 6.
- **E-0141** · ‚Geprüft an N geplanten Schichten (KW…)‘ · ‚nächste 4 Wochen‘ · 1 · [OK] · Schlüssel: `zwilling:stundenkette_1213` · Quelle: KettePremium.jsx · _Zählschild an der 28-Tage-Schiene_
- **E-0142** · Verwaltungs-Bedingungen ohne Stunden: Tankbelege an Lexoffice, Rechte, Datenqualität · 3 · [TEIL] · Schlüssel: `—` · Quelle: K ch. 3 Note · _Graue Nebengleise_ — Eigene Einheit.
- **E-0143** · System: fehlende Rechte · Kraftstoff: ‚Tankgeld-Anfrage blockiert‘ ohne genannte Schicht · 2 · [P] · Schlüssel: `—` · Quelle: inv. 2 D8 · _Gepunktete Schranken_

### Interactions qui partent de « Bedingungen » (5)

*Störung → … → Profil (Krankmeldung)*
- **I-0045** E-0139 faktTrifft —(blockiert die Schicht(en) ; —)→ E-0115 Schicht (1 Schicht = net/60 Std., Weg 1..7) · [OK] · stundenKette.js:277 · _Lichter werden rot_
*Kette: Bedingungen, Ausnahmen, Module*
- **I-0116** E-0129 Person in Regel (Verwaltung) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) —(REGEL_GLIED: Bedingungsregeln lösen Glied 2 (konto_fehlt → 3, einweisung_fehlt → 4) ; —)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · q1Konzept.js:42 · _Bedingung speist die Linie von unten zwischen 2 und 4_
- **I-0117** E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) + E-0136 System (Administrator) —(katalogWirkung: ein Bedingungs-Profil wirkt auf Glied 4 ; —)→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [OK] · wirkung.js · _Lichtfluss_
- **I-0118** E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) + E-0136 System (Administrator) —(verschiedene Stunden (einmal gezählt) ; jede Lesung)→ E-0140 Stunden einmal: eine Schicht von 2 Bedingungen blockiert = 8 Std., nic + E-0095 Kachel ‚Bedingungen‘ · [OK] · stundenEinmal.js · _Doppelschloss_
- **I-0119** E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) + E-0136 System (Administrator) —(blockiert_h → Gewicht des Bedingungs-Profils ; jede Lesung)→ E-0015 Gewicht der Profile (Verlust + Blockade über Soll / Summe) · ‚Dein Gew · [OK] · kette.js:413-417 · _Lichtfluss_

## 4. Ausnahmen/Optionen

Ce qui sort de la normale et les choix proposés. Dessin : la file des exceptions et les cartes d'options.

### File

- **E-0144** · Gemeinsamer Zustand — eine File auf dem Server (zwilling_fakten ; Objekte person/schicht/baustelle/lv_position/fahrzeug/unterkunft/ln/dokument ; klingelt 1× je Person) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: migr. 20261213050000 ; zwillingZustand/zustand.js:37, laden.js · _Karteisaal im Erdgeschoss des Turms, alle Lichter kommen hier an_ — Véhicule, logement, position LV jamais remplis (audit) → liens pointillés.
- **E-0145** · Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, Band, Lage, Tiroir, Bilanz, Vorwarnen, Dossier, Vorschau, Radar, Ketten) · 1 · [OK] · Schlüssel: `— (immer)` · Quelle: src/lib/entscheidungen.js:1303, :1361 ; lib/kompass.js · _Abfahrtstafel im Hauptbahnhof_ — Fusionnée avec la file serveur.
- **E-0146** · Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, betroffen, anzahl, verantwortlich, aktion, stunden} · 1 · [OK] · Schlüssel: `—` · Quelle: lib/entscheidungen.js ; smart/components/Lage.jsx:432 · _Fähnchen auf der Abfahrtstafel_ — null = nicht gelesen.
### Zuordnung

- **E-0147** · REGEL_GLIED: Glied 2 ← schicht_problem, ma_nicht_planbar, abwesenheit_offen, pflicht_vor_einsatz, nachweis_laeuft_ab, unterkunft_fehlt, fahrt_nach_planaenderung, material_nicht_bereit, fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab · 3 ← schicht_unbestaetigt, konto_fehlt · 4 ← einweisung_fehlt · 5 ← ln_fehlt, ln_abgelehnt · 7 ← lv_alarm · 5 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:42 · _Kabel von jeder Regel zu ihrer Gare_
- **E-0148** · nachEngpass: was den Engpass löst, geht bei allen Profilen vor · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept.js:99 · _Kleiner Sortierpfeil an jeder Karte_
### Ausnahmen

- **E-0149** · Ausnahmen · nach Stunden (max. 6, nur mit Handlungstür) · 6 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/ausnahmen.js:54 ; Leitstand.jsx:282 · _Rote wartende Wagen auf dem Abstellgleis, schwerster vorne_
- **E-0150** · Stunden einer Ausnahme: Plan der Schicht · sonst Pauschale ‚geschätzt‘ · sonst Fälle · 3 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/ziele.js:177 stundenVoll · _Licht voll / transparent / Zählstrich_
- **E-0151** · ausnahmenDeckel = max(beauftragt, geplant) — ‚höchstens die Stunden der Woche‘ · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js ausnahmenDeckel · _Zeichen ≤ am Wagen_
- **E-0152** · Betroffene Profile einer Regel (Katalog → Bedingung → Verantwortlicher) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js profileDerRegel · _Fäden vom Wagen zu den Stellwerken_
### Optionen

- **E-0153** · Optionen: 2–3 echte Türen ; 1. = ‚Jetzt lösen‘ (Tür des Kompass) ; sonst ‚In die Aufgabenliste‘ · 3 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: ausnahmen.js:19 OPTIONEN, Q1_OPTIONEN · _2–3 Fahrkarten an jedem Wagen_
- **E-0154** · Beispiele: schicht_problem → Ersatz vorschlagen / Schicht umplanen / Kunde informieren · unterkunft_fehlt → Unterkunft entscheiden / Tankgeld statt Bett · ln_fehlt → LN vorbereiten / Sakra erinnern · lv_alarm → Nachtrag erfassen / Machbarkeit prüfen · konto_fehlt → Konto anlegen / Ersatz einplanen · 5 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: ausnahmen.js:19 · _Beschriftete Fahrkarten_
- **E-0155** · OPTION_ZEILE: Option → Katalogzeile (7b53b1dddf Ersatz vorschlagen · fd63bfef84 Unterkunft/Tankgeld · f4cbdba847 LN vorbereiten · b1f574de96 Nachtrag erfassen · 069dfd0446 Konto anlegen ; Projekt informieren / Rückfrage stellen = null) · 5 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept/aktoren.js:11 ; katalogAuszug.js · _Nummer der Katalogzeile auf der Fahrkarte_
- **E-0156** · Wirkung einer Option (direkt / bedingungen / quer) — ‚Wirkt auf Geplant, Durchgeführt · belastet Unterkunft, LV‘ · 1 · [OK] · Schlüssel: `zwilling:q1_konzept_1213` · Quelle: q1Konzept/wirkung.js katalogWirkung · _Grüne/rote Pfeile von der Karte_
- **E-0157** · Autonomie-Meldung: Option des Zwillings gewählt = ausgefuehrt, andere = korrigiert · 2 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: Leitstand.jsx:176 → RPC zwilling_autonomie_melden · _Stempel auf der Karte, Zähler an der Zeile_

### Interactions qui partent de « Ausnahmen/Optionen » (21)

*Störung → … → Profil (Krankmeldung)*
- **I-0043** E-0144 Gemeinsamer Zustand —(Echtzeit-Broadcast + Neulesen 2 Min. ; jede Schreibung)→ E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, + E-0092 Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) + E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, + E-0798 J1 · Josan-Knopf (+ Pastille, Tiroir) · [OK] · echtzeit.js ; laden.js · _Welle zu allen Posten_
- **I-0044** E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet —(sid / Baustelle+Tag / betroffen / Person ; jede Lesung)→ E-0139 faktTrifft · [OK] · stundenKette.js:277 · _Blauer Faden_
- **I-0049** E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet + E-0147 REGEL_GLIED: Glied 2 ← schicht_problem, ma_nicht_planbar, abwesenheit_ —(an das Glied gehängt, das er löst ; = Engpass → nach vorn ; jede Lesung)→ E-0148 nachEngpass: was den Engpass löst, geht bei allen Profilen vor · [OK] · q1Konzept.js:42/99 · _Sortierpfeil_
- **I-0050** E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet —(nach Regel gruppiert, Stunden im Spiel ; jede Lesung)→ E-0149 Ausnahmen · nach Stunden (max. 6, nur mit Handlungstür) · [OK] · ausnahmen.js:54 · _Roter Wagen_
- **I-0051** E-0149 Ausnahmen · nach Stunden (max. 6, nur mit Handlungstür) —(2–3 Optionen, jede eine Katalogzeile ; —)→ E-0153 Optionen: 2–3 echte Türen ; 1. = ‚Jetzt lösen‘ (Tür des Kompass) ; son + E-0155 OPTION_ZEILE: Option → Katalogzeile (7b53b1dddf Ersatz vorschlagen · f · [OK] · ausnahmen.js:19 ; aktoren.js:11 · _Fahrkarten_
- **I-0052** E-0153 Optionen: 2–3 echte Türen ; 1. = ‚Jetzt lösen‘ (Tür des Kompass) ; son —(nach Wirkung auf die Schleife sortiert (Engpass ×2, Last −½) ; —)→ E-0156 Wirkung einer Option (direkt / bedingungen / quer) + E-0032 wirkungGewicht (Engpass ×2, −0,5 je Last) · [OK] · wirkung.js · _Lichtfluss_
- **I-0053** E-0155 OPTION_ZEILE: Option → Katalogzeile (7b53b1dddf Ersatz vorschlagen · f —(Karte an das Profil (v-Profile) ; Vertretung wenn abwesend ; —)→ E-0455 Einsatzleitung (einsatzleiter) + E-0475 Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwi · [OK] · K §16 05:43 ; P §9 · _Fliegende Karte (lenkt zur Vertretung ab)_
- **I-0059** E-0144 Gemeinsamer Zustand —(Ereignis geht in die Historie (nie gelöscht) → Vorausblick-Fakten ; immer)→ E-0054 Prognose ‚vom Fakt zur Prognose‘ + zwilling_vorausblick_fakten (< 5 Wo · [OK] · migr. 20261213640400 · _Lichtfluss_
*Vorsteuerung*
- **I-0080** E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet —(Frist heute/morgen → Fakt ‚vorwarnung‘ (frist_droht, orange) an dieselben Inhaber, vor der Abweichung ; jedes Öffnen des Leitstands)→ E-0051 Vorwarnung frist_droht (Frist heute/morgen, orange, gleiche Inhaber) · [OK] · migr. 20261213640400 ; laden.js:170 · _Gelbes Vorsignal hebt sich_
*Profil, Kacheln, Tempo, Lernen*
- **I-0107** E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, —(Ziele erreicht/Abweichung, 3 Aktionen nach Stunden ; jede Lesung)→ E-0481 Mein Regelkreis (Meine Ziele, Zustand, Glied/Bedingung, Stunden, ‚Jetz · [OK] · profilRegelkreis.js:129 · _Lichtfluss_
*Kette: Bedingungen, Ausnahmen, Module*
- **I-0120** E-0153 Optionen: 2–3 echte Türen ; 1. = ‚Jetzt lösen‘ (Tür des Kompass) ; son —(Klick öffnet die Ansicht des Moduls (onGehZu: plan, unbest, dokumente, unterkunft, ln, projekte, fuel, todosall, konto …) ; Klick)→ E-0653 Bereich Planung · [OK] · Leitstand.jsx · _Weiche zum Viertel_
- **I-0121** E-0153 Optionen: 2–3 echte Türen ; 1. = ‚Jetzt lösen‘ (Tür des Kompass) ; son —(Option 1 = ausgefuehrt, sonst korrigiert → Verlauf der Zeile → Stufe 3/4 ; Klick)→ E-0157 Autonomie-Meldung: Option des Zwillings gewählt = ausgefuehrt, andere + E-0573 zwilling_autonomie_messung (ausgefuehrt / korrigiert / fehler) · [OK] · zwilling_autonomie_melden · _Stempel_
- **I-0124** E-0144 Gemeinsamer Zustand —(gefiltert nach Schirm und Profil, nach Stunden → Anzahl, schlimmster, beste Aktion ; jede Lesung)→ E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, · [OK] · gesten.js bandStand · _Leuchtband_
*Katalog → Profile (Verteilung)*
- **I-0230** E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, + E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(Regel / Netz-Signal → dieselbe Zeile (anker art regel) ; —)→ E-0543 Anker (zwilling_anker): 46 Regeln · 53 Modelle · 36 Ketten-Schritte (+ · [OK] · anker.js ; mig 20261213030000:~100 · _Lichtfluss_
*Profilschleife: Ziel → Regel → Fakt → Ist*
- **I-0263** E-0146 Kompass-Fakt / Fall {id, regel, text, sid, baustelle, tag, person, bet —(veröffentlicht (deterministische id) → File → je Profil (Katalog + Vertretung) ; ≤ 1/Min.)→ E-0144 Gemeinsamer Zustand · [OK] · raccord 1 ; zwilling_fakten_melden · _Lichtfluss_
- **I-0264** E-0144 Gemeinsamer Zustand —(Fakten je Regel → erreicht / Abweichung ; nicht erhaltene Regel auf der ganzen File gemessen ; Lesung)→ E-0472 Ziel-Zustände: erreicht · Abweichung · nicht gemessen · noch nicht mes · [OK] · profilRegelkreis.js:139-148 · _Lichtfluss_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0298** E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, —(Fakten dieses Browsers (≤ 1/Min., wenn sie sich ändern) ; Änderung)→ E-0144 Gemeinsamer Zustand · [OK] · zustand.js ; RPC zwilling_fakten_melden · _Lichter steigen_
- **I-0315** E-0144 Gemeinsamer Zustand + E-0847 Z12 · Alle Vorschläge nach Wirkung —(Rang der Kandidaten nach Wirkung (unterkunftFehlt, fahrtNachPlanaenderung, materialNichtBereit, lvAlarm) ; —)→ E-0835 P3 · Kandidaten-Rang (Reiter ‚Wirkung‘) · [OK] · r36/klassement.js · _Lichtfluss_
- **I-0327** E-0144 Gemeinsamer Zustand + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) —(Fakten ‚angenommen und erledigt‘ + bestätigtes Ist → Gerettete Stunden ; Woche)→ E-0827 S8 · Bilanz ‚Was hat Josan diese Woche verhindert?‘ + Gerettete Stunde · [OK] · r36/bilanzGemessen.js · _Lichtfluss_
- **I-0330** E-0144 Gemeinsamer Zustand —(Gewicht, beste Aktion, ‚Warum?‘ ; Lesung)→ E-0798 J1 · Josan-Knopf (+ Pastille, Tiroir) + E-0484 StimmeGesamt (Josan-Knopf auf Schirmen ohne Bande) + E-0482 ZwillingAccueil (‚Dein Gewicht in der Gesamtschleife‘ + ‚Was bei dir l · [OK] · inv. 6 B8 · _Lichtfluss_
- **I-0338** E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, —(Entscheidungs-File nährt 10 Abnehmer ; —)→ E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, + E-0823 S4 · Lage (Startschirm je Profil) + E-0798 J1 · Josan-Knopf (+ Pastille, Tiroir) + E-0827 S8 · Bilanz ‚Was hat Josan diese Woche verhindert?‘ + Gerettete Stunde + E-0809 J14 · Josan warnt vor + E-0826 S7 · Dossier (offen / aufgeschoben / erledigt) + E-0894 VW1 · Vorschau (Dokumente / TÜV / Führerschein / Material, 1–365 T) + E-0829 S10 · Radar (letzte Audit-Probe je Baustelle) + E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, · [OK] · S §1 · _Hub_

## 5. Handlungsketten

Les 10 chaînes d'actions codées. Dessin : le métro sous la ville.

### Mechanik

- **E-0158** · Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, vorbedingungen, bedingungCode, kern, zielTor) — kein Effekt ohne Ja · 1 · [OK] · Schlüssel: `— ; zwilling:alle_sinne_1213 (eine Hand)` · Quelle: src/lib/ketten/kette.js:152 ; repository.js (state:ketten) · _Zug = Dossier, Wagen = Schritt_
- **E-0159** · Kernschritt (einer je Kette) — ‚Ersatz bestätigen und Kette starten‘ · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/kette.js · _Ein goldener Wagen_
- **E-0160** · Freigabe protokolliert (von, Rolle, am, Rang) — ‚Ohne ausdrückliches Ja wird dieser Schritt nicht ausgeführt.‘ · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/kette.js · _Schranke ‚wartet auf Ja‘ vor jedem Wagen ; Ja = Lochung_
- **E-0161** · SCHRITT_STAND: offen · zu_genehmigen · erledigt · fehlgeschlagen · blockiert · 5 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/kette.js · _Farbe des Wagens_
- **E-0162** · KETTE_STAND: vorbereitet · teilweise · erledigt · abgebrochen ; Abbrechen / Schritt wiederholen · 4 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/kette.js ; V §10 · _Farbe der Lok_
- **E-0163** · SCHRITT_REFUS: ohne_freigabe, falsche_rolle, vorbedingung_offen, basis_veraendert, vorgaenger_offen, schon_erledigt, nicht_umkehrbar … · 7 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/kette.js · _Rotes Schild am Wagen_
- **E-0164** · Unumkehrbare Tore (Nachricht, Version, Kunde, Einladung) — ‚eine gesendete Nachricht und eine geleistete Unterschrift werden nicht gelöscht.‘ · 4 · [!] · Schlüssel: `—` · Quelle: lib/ketten/*.js · _Tor mit rotem Schloss_
- **E-0165** · dossierAbschluss: Dossier zu nur, wenn jeder bedingungCode beobachtet wahr ist (nicht gelesen ⇒ offen) · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/kette.js · _Fragezeichen bis Licht zurückkommt_
- **E-0166** · Kette → Kompass (kette_schritt_wartet): Schritt wartet auf Freigabe (Öffner) oder Antwort (Träger) · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/ketteKompass.js:80 · _Weiche, die wartende Züge auf die Tafel hebt_
- **E-0167** · Kette veraltet (> 30 T ohne Bewegung, Liste nur lesen) · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/veraltet.js · _Abgestellter grauer Zug_
- **E-0168** · Gemeinsames Ja (SAMMEL_JA_ERLAUBT = false) · 1 · [P] · Schlüssel: `—` · Quelle: lib/ketten/kette.js · _Gepunkteter Sammelknopf_ — Décision ouverte de la propriétaire.
### Ketten

- **E-0169** · Kette abwesenheit ‚Ersatz vorbereiten‘ (6 Schritte ; Ersatz-Simulation ‚n Konflikte‘) · 6 · [OK] · Schlüssel: `ketten:ersatz_abgelehnt_1130` · Quelle: lib/ketten/abwesenheit.js, planErsatz.js ; modules/ketten/components/ErsatzVorbereiten.jsx:78, ErsatzKetteHost.jsx · _Zug mit 6 Wagen von Gare 2 nach 3_ — Fusion avec Ablauf abwesenheit_ersatz.
- **E-0170** · Garde-fous abwesenheit: ① Bestätigung des Abwesenden geht nicht über ② Unterschriften nicht übernommen ③ keine Lohnfolge (lohnFolgeDerAbwesenheit) ④ Ersatz ‚im Plan, unbestätigt‘ sichtbar · 4 · [G] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js · _Mauer zwischen Zug und Tresor Gare 6 ‚keine Lohnfolge‘_
- **E-0171** · Ersatz abgelehnt → nächster Kandidat · 1 · [OK] · Schlüssel: `ketten:ersatz_abgelehnt_1130` · Quelle: lib/ketten/ersatzAbgelehnt.js ; ErsatzAbgelehnt.jsx · _Weiche zum nächsten Kandidaten_
- **E-0172** · Kette baustellenende (5 Schritte) — Akte ‚Abschluss der Baustelle vorbereiten‘ · 5 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/baustellenende.js ; AkteAnsicht.jsx:893 · _Zug von Gare 5 nach 7_
- **E-0173** · Kette neuer_auftrag (6 Schritte) — Akte ‚Baustelle aus dem Auftrag anlegen‘ · 6 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; AkteAnsicht.jsx:906 · _Zug zu Gare 1/2_
- **E-0174** · Kette aufnahme (5 Schritte) — Verwaltung ‚Aufnahme starten‘ · 5 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/aufnahme.js ; VerwaltungBereich.jsx:1277 · _Zug zu den Unterstationen Verwaltung + System_
- **E-0175** · Kette audit_probe (4 Schritte) — Akte · 4 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/auditProbe.js ; AkteAnsicht.jsx:834 · _Zug zur Schule (QM), ohne Stunden_
- **E-0176** · Kette erneuerung_nachweis (2 Schritte) · 2 · [OK] · Schlüssel: `smart.vorschau_kette` · Quelle: lib/ketten/erneuerung.js:143 · _Kurzer Zug zur Unterstation Person_
- **E-0177** · Kette erneuerung_tuev (2 Schritte) · 2 · [OK] · Schlüssel: `smart.vorschau_kette` · Quelle: lib/ketten/erneuerung.js · _Kurzer Zug zur Garage_
- **E-0178** · Kette erneuerung_fuehrerschein (2 Schritte) · 2 · [OK] · Schlüssel: `smart.vorschau_kette` · Quelle: lib/ketten/erneuerung.js · _Kurzer Zug zur Garage_
- **E-0179** · Kette erneuerung_material (2 Schritte) · 2 · [OK] · Schlüssel: `smart.vorschau_kette` · Quelle: lib/ketten/erneuerung.js · _Kurzer Zug zum Lager_
- **E-0180** · Kette ersatz_schichten (2 Schritte) · 2 · [OK] · Schlüssel: `smart.vorschau_kette` · Quelle: lib/ketten/erneuerung.js · _Kurzer Zug zu Gare 2_
- **E-0181** · Erneuerung-Vorschläge (ein Dokument, das in 30 T abläuft, schlägt seine Kette vor) · 1 · [TEIL] · Schlüssel: `smart.vorschau_kette` · Quelle: ErneuerungVorschlaege.jsx:28 ; erneuerung.js erneuerungVorschlaege · _Fahrplan-Aushang_
- **E-0182** · Konzept-Ketten ohne ketteDefinition: LN abgelehnt im Rücklauf · Arbeitsunfall · Planänderung · 3 · [P] · Schlüssel: `—` · Quelle: K ch. 13 ; inv. 2 A7 · _Gepunktete Züge_ — Arbeitsunfall = alarme directe ; LN refusé = règle ln_abgelehnt + options.
### Schritte

- **E-0183** · abwesenheit#1 plan_ersetzen — acteur · writeWeekZusammengefuehrt · KERN (vorbedingungen abwesenheit_belegt, ersatz_planbar, plan_basis_frisch) · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0184** · abwesenheit#2 bestaetigung_anfordern — notificationsRepository.sende · bestaetigung_erhalten · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0185** · abwesenheit#3 informationen — sendeAlle · unumkehrbar (Nachricht) · 1 · [!] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen mit rotem Schloss_
- **E-0186** · abwesenheit#4 dokumente_pruefen — dokumentAblage.nachfuehren · unumkehrbar (Version) · 1 · [!] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen mit rotem Schloss_
- **E-0187** · abwesenheit#5 unterkunft_fahrt — Unterkunft (+Fahrgemeinschaft) · unterkunft_geprueft · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0188** · abwesenheit#6 kundeninformation — Teamleiter · dokumentAblage.versenden · zielUnumkehrbar Kunde · kunde_entschieden · 1 · [!] · Schlüssel: `—` · Quelle: lib/ketten/abwesenheit.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen mit rotem Schloss_
- **E-0189** · baustellenende#1 ln_abschliessen — LNB · LN-Postfach · ln_abgeschlossen · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/baustellenende.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0190** · baustellenende#2 material_zuruecknehmen — Material · materialRepository.rueckgabe · material_zurueck · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/baustellenende.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0191** · baustellenende#3 unterkunft_beenden — Unterkunft · unterkunft_beendet · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/baustellenende.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0192** · baustellenende#4 unterlagen_nachfordern — Verwaltung · unterlagen_vollstaendig · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/baustellenende.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0193** · baustellenende#5 abschluss_vorbereiten — Teamleiter · Akte · abschluss_vorbereitet · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/baustellenende.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0194** · neuer_auftrag#1 baustelle_anlegen — Einsatzleitung · Wochenplan Neue Baustelle · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0195** · neuer_auftrag#2 machbarkeit_entscheiden — Projektmanager · lib/zwilling/machbarkeit.js · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0196** · neuer_auftrag#3 posten_eroeffnen — Einsatzleitung · Plan · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0197** · neuer_auftrag#4 material_planen — Material · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0198** · neuer_auftrag#5 unterkunft_pruefen — Unterkunft · kandidatHinzufuegen · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0199** · neuer_auftrag#6 einweisung_vorbereiten — Einsatzleitung · Schicht-Detail Einweisung · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/neuerAuftrag.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0200** · aufnahme#1 stammdaten_anlegen — Verwaltung · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/aufnahme.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0201** · aufnahme#2 pflichtdokumente_einholen — Verwaltung · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/aufnahme.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0202** · aufnahme#3 unterweisungen_zuweisen — Verwaltung · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/aufnahme.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0203** · aufnahme#4 konto_einladen — Administrator · zielUnumkehrbar Einladung · 1 · [!] · Schlüssel: `—` · Quelle: lib/ketten/aufnahme.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen mit rotem Schloss_
- **E-0204** · aufnahme#5 planbar_pruefen — Einsatzleitung · maPlanbar · planbar · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/aufnahme.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0205** · audit_probe#1 probe_ziehen — QM · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/auditProbe.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0206** · audit_probe#2 luecken_schliessen — Verwaltung · Datencenter · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/auditProbe.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0207** · audit_probe#3 nachweis_paket_erstellen — QM · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/auditProbe.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0208** · audit_probe#4 meldung_vorbereiten — QM · ohne Tür · 1 · [P] · Schlüssel: `—` · Quelle: lib/ketten/auditProbe.js ; KETTEN_ANKER zwillingRegler/anker.js · _Gepunkteter Wagen ohne Tür_
- **E-0209** · erneuerung_nachweis#1 nachweis_erneuern — Verwaltung · erneuert · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0210** · erneuerung_nachweis#2 nachweis_einsaetze_sichern — Einsatzleitung · Wochenplan Schicht · einsaetze_gesichert · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0211** · erneuerung_tuev#1 tuev_erneuern — Fuhrpark · erneuert · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0212** · erneuerung_tuev#2 tuev_einsaetze_sichern — Einsatzleitung · einsaetze_gesichert · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0213** · erneuerung_fuehrerschein#1 fuehrerschein_erneuern — Fuhrpark · erneuert · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0214** · erneuerung_fuehrerschein#2 fuehrerschein_einsaetze_sichern — Einsatzleitung · einsaetze_gesichert · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0215** · erneuerung_material#1 material_erneuern — Material · erneuert · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0216** · erneuerung_material#2 material_einsaetze_sichern — Einsatzleitung · einsaetze_gesichert · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_
- **E-0217** · ersatz_schichten#1 ersatz_schichten_suchen — Einsatzleitung · Planungsassistent · ersatz_gefunden · KERN · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Goldener Kernwagen_
- **E-0218** · ersatz_schichten#2 ersatz_nachweis_pruefen — Verwaltung · nachweis_geprueft · 1 · [OK] · Schlüssel: `—` · Quelle: lib/ketten/erneuerung.js ; KETTEN_ANKER zwillingRegler/anker.js · _Wagen_

### Interactions qui partent de « Handlungsketten » (17)

*Regelung (Schleife schließen)*
- **I-0100** E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, + E-0411 netz_motor_ausfuehren (Geste ausführen ; RELAIS zum Träger des Tages d —(Ausführung gemessen (zwilling_eine_hand_messen) → Stufe darf steigen ; Ausführung)→ E-0573 zwilling_autonomie_messung (ausgefuehrt / korrigiert / fehler) · [OK] · stand.js:21 · _Treppe_
*Handlungsketten*
- **I-0136** E-0183 abwesenheit#1 plan_ersetzen —(neue Planzeile ; Ja)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · abwesenheit.js · _Lichtfluss_
- **I-0137** E-0184 abwesenheit#2 bestaetigung_anfordern —(Glocke an Ersatz → bestaetigung_erhalten beobachtet ; Ablehnung → ersatz_abgelehnt → nächster ; Zusage / Absage)→ E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [OK] · abwesenheit.js ; ersatzAbgelehnt.js · _Lichtfluss_
- **I-0138** E-0184 abwesenheit#2 bestaetigung_anfordern —(Absage → nächster Kandidat ; Absage)→ E-0171 Ersatz abgelehnt → nächster Kandidat · [OK] · ersatzAbgelehnt.js · _Weiche_
- **I-0139** E-0185 abwesenheit#3 informationen —(sendeAlle (unumkehrbar) ; Schritt 3)→ E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0463 Unterkunft (unterkunft) + E-0458 LN-Management (lnb) · [!] · abwesenheit.js · _Tor mit Schloss_
- **I-0140** E-0187 abwesenheit#5 unterkunft_fahrt —(Aufgabe → unterkunft_geprueft ; zugewiesen)→ E-0463 Unterkunft (unterkunft) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0132 Fahrt (Fahrgemeinschaft) · [OK] · abwesenheit.js · _Karte_
- **I-0141** E-0188 abwesenheit#6 kundeninformation —(Aufgabe ; nur er geht durch dokumentAblage.versenden (unumkehrbar) → Kunde ; zugewiesen)→ E-0453 Teamleiter (teamleiter) · [!] · abwesenheit.js · _Tor mit Schloss_
- **I-0142** E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, —(zugewiesene Etappe wird Aufgabe / Kompass-Fakt des Trägers (Art ‚antwort‘) → Mein Zwilling ; zugewiesen)→ E-0166 Kette → Kompass (kette_schritt_wartet): Schritt wartet auf Freigabe (Ö · [OK] · ketteKompass.js · _Lichtfluss_
- **I-0144** E-0169 Kette abwesenheit ‚Ersatz vorbereiten‘ (6 Schritte ; Ersatz-Simulation —(nie eine Lohnfolge (Garde-fou ③) ; immer)→ E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) · [G] · lohnFolgeDerAbwesenheit · _Mauer vor dem Tresor_
- **I-0146** E-0176 Kette erneuerung_nachweis (2 Schritte) + E-0177 Kette erneuerung_tuev (2 Schritte) + E-0178 Kette erneuerung_fuehrerschein (2 Schritte) + E-0179 Kette erneuerung_material (2 Schritte) —(Etappe 2: EL sichert die Schichten ; Kette)→ E-0129 Person in Regel (Verwaltung) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0134 Material (Materialwirtschaft) · [OK] · erneuerung.js · _Schranke geht hoch_
- **I-0147** E-0173 Kette neuer_auftrag (6 Schritte) —(Baustelle → Glied 1 ; posten_eroeffnen → Glied 2 ; Material, Unterkunft, Einweisung ; ‚Baustelle aus dem Auftrag anlegen‘)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) + E-0134 Material (Materialwirtschaft) + E-0133 Unterkunft (Unterkunft) + E-0130 Person eingewiesen (QM) · [OK] · neuerAuftrag.js · _Lichtfluss_
- **I-0148** E-0172 Kette baustellenende (5 Schritte) —(ln_abschliessen (Kern) → Glied 5 → Bilanz ; ‚Abschluss … vorbereiten‘)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) + E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [OK] · baustellenende.js · _Lichtfluss_
- **I-0149** E-0174 Kette aufnahme (5 Schritte) —(konto_einladen löscht konto_fehlt ; planbar_pruefen → Person in Regel ; ‚Aufnahme starten‘)→ E-0136 System (Administrator) + E-0129 Person in Regel (Verwaltung) · [OK] · aufnahme.js · _Lichtfluss_
- **I-0150** E-0175 Kette audit_probe (4 Schritte) —(Stichprobe, Lücken schließen (Datencenter), Nachweis-Paket ; Verwaltungsbedingung (keine Stunden) ; Akte)→ E-0465 Qualitätsmanagement (qm) + E-0457 Verwaltung (verwaltung) · [OK] · auditProbe.js · _Lichtfluss_
- **I-0151** E-0167 Kette veraltet (> 30 T ohne Bewegung, Liste nur lesen) —(Kette > 30 T ohne Bewegung gelistet, nur lesen ; 30 T)→ E-0458 LN-Management (lnb) · [OK] · veraltet.js · _Grauer Zug_
- **I-0152** E-0166 Kette → Kompass (kette_schritt_wartet): Schritt wartet auf Freigabe (Ö —(kette_schritt_wartet ; Etappe wartet)→ E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, · [OK] · ketteKompass.js:80 · _Lichtfluss_
*Netz: Starten (134 startet)*
- **I-0175** E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, —(Start einer Kette → startet ‚Ergänzung‘ (9) ; Kette)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js · _Lichtfluss_

## 6. Josan-Netz

Le réseau de travail : fonctions, tâches, signaux, fils, déroulements, étapes, escalade, moteur toutes les 15 minutes. Dessin : les tours de signal, les aiguillages et les trains.

### Struktur

- **E-0219** · 5 Bausteine des Netzes: Funktion (wer?) · Aufgabe (was dauernd?) · Signal (warum jetzt?) · Ablauf (wie zu mehreren?) · Verbindung (und danach?) · 5 · [OK] · Schlüssel: `—` · Quelle: N §3 · _Legende der Stadt_
### Funktionen

- **E-0220** · Funktionen des Netzes · 17 · [OK] · Schlüssel: `tagesbericht:vertretung` · Quelle: katalogModelle-1204.gen.json#funktionen ; netzBasis.js:37 · _17 Gares in ihren Vierteln, Größe = getragene Schritte_ — 15 avec Abteilung, 2 sans.
- **E-0221** · Funktion buchhaltung (Abteilung master) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0222** · Funktion ln_ausgang (Abteilung lnb) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0223** · Funktion einsatzleitung (Abteilung einsatzleiter) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0224** · Funktion personal_lohn (Abteilung lohn) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0225** · Funktion verwaltung (Abteilung verwaltung) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0226** · Funktion steuer (Abteilung verwaltung) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0227** · Funktion lager_fuhrpark (Abteilung material) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0228** · Funktion rechnung_unterkunft (Abteilung lnb) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0229** · Funktion qm (Abteilung qm) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0230** · Funktion rechnungswesen (Abteilung projektmanager) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0231** · Funktion sicherung (Abteilung einsatzleiter) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0232** · Funktion tank_ln (Abteilung lnb) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0233** · Funktion bilanz_eingang (Abteilung verwaltung) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0234** · Funktion material_logistik (Abteilung material) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0235** · Funktion fuhrpark_uebergabe (Abteilung fuhrpark) · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare mit Bahnhofsvorsteher des Tages_
- **E-0236** · Funktion projekt_altlasten_steuer (ohne Abteilung) · 1 · [TEIL] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare auf dem Brachland ‚ohne Abteilung‘_
- **E-0237** · Funktion ausschreibung_qm (ohne Abteilung) · 1 · [TEIL] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json#funktionen · _Gare auf dem Brachland ‚ohne Abteilung‘_
- **E-0238** · Abteilungen (rollen-tragend): master, lnb, einsatzleiter, lohn, verwaltung, material, qm, projektmanager, fuhrpark · 9 · [OK] · Schlüssel: `—` · Quelle: tagesbericht_funktion_abteilungen ; netzLeitstand.js:47 · _9 Viertel + Brachland_ — Inv. 7 dit « 10 profils portent les 17 fonctions ».
### Träger

- **E-0239** · Titular (haupt) einer Funktion · 1 · [OK] · Schlüssel: `tagesbericht:vertretung` · Quelle: modules/tagesbericht/traegerAm.js:1-30 · _Silhouette auf dem Bahnsteig_
- **E-0240** · Vertretung D1 je Funktion (Rang 1..n, ‚Kann nicht vertreten‘) + Übergabe · 1 · [OK] · Schlüssel: `tagesbericht:vertretung` · Quelle: traegerAm.js ; vertretungQuelle.js, uebergabe.js, uebergabeQuittung.js · _Nummerierte Silhouetten hinter dem Vorsteher ; durchgestrichen = kann nicht_ — Distincte de la Vertretung de profil.
- **E-0241** · Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_traeger) · 3 · [OK] · Schlüssel: `tagesbericht:vertretung` · Quelle: traegerAm.js = tagesbericht_traeger_am ; netz_motor_traeger ; N1 20261213696000 · _Bahnhofsvorsteher ; rote Laterne ‚kein Träger‘_
### Aufgaben

- **E-0242** · Aufgaben (offen, 28.11 ; 6 mit Ende ; ‚geteilt‘ wenn 2+ Funktionen) · 178 · [OK] · Schlüssel: `—` · Quelle: netzBasis.js:51 ; tagesbericht_themen ; N §2 · _178 Kisten im Lager der Gares_
### Signale

- **E-0243** · Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) — 33 zugeordnet · 5 ohne_aufgabe · 4 ohne_funktion · 4 paie · 46 · [OK] · Schlüssel: `zwilling:kette_fusion_1204` · Quelle: netzKern.gen.json#register ; signalRegister.js:60 · _46 benannte Signaltürme_
- **E-0244** · Leben eines Signals: neu → in_arbeit → erledigt / verworfen (mit Motiv) ; id <typ>:<objekt> · 4 · [OK] · Schlüssel: `—` · Quelle: signalRegister.js:165 signalAusEintrag ; N §4 · _Farbe des Turmlichts_
- **E-0245** · Signal schicht_problem → einsatzleitung · ‚Baustelle verfolgen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0246** · Signal ln_fehlt → ln_ausgang · ‚LN-Anforderungen senden und anmahnen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0247** · Signal ln_abgelehnt → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0248** · Signal schicht_unbestaetigt → einsatzleitung · ‚Wochenplan senden und Bestätigungen nachhalten‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0249** · Signal kraftstoff_offen → tank_ln · ‚Tankanfragen bearbeiten und freigeben‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0250** · Signal beleg_fehlt → tank_ln · ‚Fehlende Belege anmahnen und Belegverlust erfassen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0251** · Signal ma_nicht_planbar → verwaltung · ‚Ablauf von Nachweisen überwachen und Dokumente anfordern‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0252** · Signal aufgabe_ueberfaellig [file, ohne_funktion] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_funktion)_
- **E-0253** · Signal einweisung_fehlt → einsatzleitung [file, ohne_aufgabe] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_aufgabe)_
- **E-0254** · Signal kontrolle_offen → verwaltung [file, ohne_aufgabe] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_aufgabe)_
- **E-0255** · Signal abwesenheit_offen [file, paie] · 1 · [G] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Grauer Turm ohne Kabel (nur ein Name)_
- **E-0256** · Signal material_nicht_bereit → material_logistik · ‚Nicht erhalten, Verlust und Defekt bearbeiten‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0257** · Signal unterkunft_fehlt → rechnung_unterkunft · ‚Unterkünfte suchen und buchen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0258** · Signal lohn_ist_abweichung [file, paie] · 1 · [G] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Grauer Turm ohne Kabel (nur ein Name)_
- **E-0259** · Signal fahrt_nach_planaenderung → einsatzleitung · ‚Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0260** · Signal bericht_kritisch [file, ohne_funktion] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_funktion)_
- **E-0261** · Signal aufgabe_blockiert [file, ohne_funktion] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_funktion)_
- **E-0262** · Signal lohn_abrechnung_ungesehen [file, paie] · 1 · [G] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Grauer Turm ohne Kabel (nur ein Name)_
- **E-0263** · Signal ln_scan_ohne_zuordnung → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0264** · Signal ln_freigabe_ohne_empfaenger → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0265** · Signal ln_unterschrift_fehlt → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0266** · Signal ln_ruecklauf_zu_pruefen → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0267** · Signal ln_zuordnung_abweichung → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0268** · Signal pflicht_vor_einsatz → verwaltung · ‚Ablauf von Nachweisen überwachen und Dokumente anfordern‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0269** · Signal ln_korrektur_angefordert → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0270** · Signal nachweis_laeuft_ab → verwaltung · ‚Ablauf von Nachweisen überwachen und Dokumente anfordern‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0271** · Signal fahrzeug_tuev_laeuft_ab → lager_fuhrpark · ‚Fuhrpark — Anmeldung, TÜV, Wartung‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0272** · Signal fuehrerschein_laeuft_ab → fuhrpark_uebergabe · ‚Führerscheine der Fahrer kontrollieren‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0273** · Signal material_rueckgabe_ueberfaellig → material_logistik · ‚Ausgabe & Rücknahme Baustellen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0274** · Signal monat_nicht_abschliessbar [file, paie] · 1 · [G] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Grauer Turm ohne Kabel (nur ein Name)_
- **E-0275** · Signal nk_wirksamkeit_offen → qm · ‚Nichtkonformitäten bewerten und Maßnahmen verfolgen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0276** · Signal nk_frist_ueberschritten → qm · ‚Nichtkonformitäten bewerten und Maßnahmen verfolgen‘ [file, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0277** · Signal dokument_auffaelligkeit → verwaltung [file, ohne_aufgabe] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_aufgabe)_
- **E-0278** · Signal kette_schritt_wartet [schalter, ohne_funktion] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_funktion)_
- **E-0279** · Signal nk_bewertung_offen → qm · ‚Nichtkonformitäten bewerten und Maßnahmen verfolgen‘ [schalter, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0280** · Signal anforderung_ueberfaellig_bestaetigung → einsatzleitung · ‚Wochenplan senden und Bestätigungen nachhalten‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0281** · Signal anforderung_ueberfaellig_ln → ln_ausgang · ‚LN-Anforderungen senden und anmahnen‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0282** · Signal anforderung_ueberfaellig_kraftstoff → tank_ln · ‚Fehlende Belege anmahnen und Belegverlust erfassen‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0283** · Signal anforderung_ueberfaellig_verfuegbarkeit → einsatzleitung [c2, ohne_aufgabe] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_aufgabe)_
- **E-0284** · Signal anforderung_ueberfaellig_anschlaege → einsatzleitung [c2, ohne_aufgabe] · 1 · [TEIL] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Turm, Kabel gepunktet (ohne_aufgabe)_
- **E-0285** · Signal anforderung_ueberfaellig_checkliste → sicherung · ‚Baustellencheck‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0286** · Signal tausch_offen → einsatzleitung · ‚Abwesenheiten und Ersatz einplanen‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0287** · Signal lv_alarm → rechnungswesen · ‚Nachträge erfassen, prüfen und beim Kunden einreichen‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0288** · Signal bestand_niedrig → material_logistik · ‚Lagerbestand verfolgen‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0289** · Signal fahrzeug_bedarf → fuhrpark_uebergabe · ‚Fahrzeugbedarf aus dem Wochenplan decken‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0290** · Signal rechnung_fehlt → ln_ausgang · ‚Rechnung der Baustelle im Plan bestätigen (RE-Haken)‘ [c2, zugeordnet] · 1 · [OK] · Schlüssel: `—` · Quelle: netzKern.gen.json#register · _Signalturm mit Kabel zur Gare und Kiste_
- **E-0291** · Server-Signale adac_laeuft_ab, miete_ende (Tick) · 2 · [TEIL] · Schlüssel: `Schlüssel je Fakt (Prod-Stand unbekannt)` · Quelle: signalRegister.js:47 · _Zwei kleine Türme mit ‚?‘_
- **E-0292** · Kanal-Dubletten (Glocke, TodoEcke, Material, Postfach) — 17 Paare, ‚Auch gemeldet‘ eingeklappt · 17 · [TEIL] · Schlüssel: `netz:signal_einmal_1204` · Quelle: signalRegister.js:128 KANAL_VORSCHLAEGE ; signalEinmal.js · _Doppelte Glocke eingeklappt_
- **E-0293** · Signale vereinheitlicht (Dubletten angehängt): fahrzeug_tuev_laeuft_ab, fuehrerschein_laeuft_ab, fahrzeug_bedarf, material_rueckgabe_ueberfaellig, bestand_niedrig, material_nicht_bereit, kraftstoff_offen, beleg_fehlt, rechnung_fehlt · 9 · [OK] · Schlüssel: `netz:signal_einmal_1204` · Quelle: N §4 · _volles Licht_
- **E-0294** · 12 Familien → Kanäle (Glocke, File/Kompass, Tagesbericht, TodoEcke, Postfach, Radar …) ; ein Fakt klingelt 1× je Person · 12 · [OK] · Schlüssel: `—` · Quelle: N §4 · _volles Licht_
- **E-0295** · Auslöser (Schutz-Klassen): 46 Regeln + ~77 Glocken-Typen + D2-Fakten + Kalender + Kette + ende: + schritt: · 185 · [OK] · Schlüssel: `netz:schutz_erweitert_1202` · Quelle: docs/schalter/netz-schutz-erweitert-1202.md:64 · _Kleine Säulen auf den Bahnsteigen_ — 165 sources distinctes dans les 183 liens.
- **E-0296** · Quellen-Sorten: regel · glocke · ereignis · frist · kalender · kette · ende · schritt · 8 · [TEIL] · Schlüssel: `—` · Quelle: verdrahtungKern.js:62 QUELLE · _8 Säulenformen_ — frist : aucun lien → pointillé.
- **E-0297** · Glocken-Typen als Auslöser (77 Drähte glocke:) · 77 · [OK] · Schlüssel: `—` · Quelle: drahtVorschlaege.js · _Kleine Glocken-Säulen_
- **E-0298** · Kalender: wöchentlich / monatlich / Quartal / halbjährlich / jährlich (1. Werktag RP) — 10 Drähte · 5 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:64 · _Zifferblatt-Säulen_
- **E-0299** · Ereignisse D2 (Server-Fakten nach Gruppe: fuhrpark, rechnung, verwaltung, projektierung, plan, material, fuehrerschein, psa, kette, regel) — 23 Drähte · 10 · [TEIL] · Schlüssel: `Schlüssel je Fakt` · Quelle: netzLauf.js NETZ_EREIGNIS_GRUPPEN ; migr. 20261128900400…, 20261214170100 · _D2-Kästen_ — material/fuehrerschein/plan/psa : état prod inconnu.
- **E-0300** · Fehlende Signale (FEHLENDE_SIGNALE): 13 — 11 geliefert (D2), 2 ‚außerhalb der App‘ (ereignis:antrag:auslagen S11, ereignis:rechnung:eingang S45) · 13 · [TEIL] · Schlüssel: `—` · Quelle: drahtVorschlaege.js:231 · _2 gepunktete Säulen_
- **E-0301** · Starter des Servers (ohne Browser): S08 urlaub, S05 krank, S09 vorschuss, S10 gespraech, B05 urlaub_storniert, S12 kette:aufnahme, S17 kette:erneuerung_nachweis, S02 regel:tausch_offen · 8 · [OK] · Schlüssel: `netz:antrag_art_1204, netz:urlaub_storno_ende_1204, netz:kette_start_d2_1204, netz:regel_server_1204` · Quelle: netzKern.gen.json#starter ; drahtVorschlaege.js:345 T2_STARTER · _8 dauernd beleuchtete Gleise_
- **E-0302** · VORRAT (Regel → Funktion → Aufgabe) + Wochenvorrat ‚Vorschläge aus dem Cockpit‘ · 38 · [OK] · Schlüssel: `tagesbericht:vorrat_ruhe` · Quelle: modules/tagesbericht/vorrat.js VORRAT_STANDARD ; WochenVorrat.jsx · _Verteilerkasten_
### Drähte

- **E-0303** · Drähte (Verbindungen) — startet 134 · meldet 41 · beendet 8 ; Quellen glocke 77 · ende 24 · regel 23 · ereignis 23 · schritt 17 · kalender 10 · kette 9 · 183 · [OK] · Schlüssel: `netz:draht_qe_1202 u. a.` · Quelle: drahtVorschlaege.js:29-221 ; drahtT15*.js ; drahtLnOffenbach1208.js ; drahtNkVerw1214.js ; drahtResPsa1214.js · _183 Weichengleise : grün = startet, fein = meldet zu einem Bahnsteig, rot = beendet_ — Liste complète dans inventar.json (wechselwirkungen mit Feld draht).
- **E-0304** · Entscheidungen D1 der Inhaberin: 160 Verbindungen (149 ‚ja / Stufe 1‘, 11 ‚ja / Stufe 0‘ Paie) · 160 · [OK] · Schlüssel: `—` · Quelle: draht-entscheidungen-20261128.json ; tagesbericht_draht_entscheidungen · _Haken an jedem Gleis_
- **E-0305** · 9 Verbindungen von der Inhaberin am 30.11 eingeschaltet (welche: in der App lesen) · 9 · [TEIL] · Schlüssel: `—` · Quelle: N §13.1 · _Die übrigen gepunktet / ‚Vorschlag‘_
- **E-0306** · Konzept-Verbindungen N §12: startet L1–L19 (+22 erzeugte Signale), meldet M1–M18, Fristen D5 → Ablauf · 59 · [TEIL] · Schlüssel: `—` · Quelle: N §12.1, §12.2 · _halb gefüllt_ — Le code numérote autrement (S/U/F/R/B).
### Abläufe

- **E-0307** · Ablauf-Modelle (48 Prod 28.11 + 5 QE) — geschlossene Liste 1–8 Schritte, ohne Rücksprung · 53 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; ablauf.js:1-20 ; netzBasis.js:62 · _53 Zuglinien von Gare zu Gare_
- **E-0308** · Ablauf abwesenheit_ersatz — 4 Schritte: verwaltung(1) → verwaltung(1) → einsatzleitung(1) → personal_lohn(3) · Ergänzung zur Kette · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g2 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0309** · Ablauf altfall_klaerung — 3 Schritte: projekt_altlasten_steuer(5) → projekt_altlasten_steuer(5) → projekt_altlasten_steuer(10) · 3 · [TEIL] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g1 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; Sackgasse, Start nur von Hand_
- **E-0310** · Ablauf arbeitsunfall — 5 Schritte: einsatzleitung(0) → sicherung(1) → verwaltung(3) → qm(3) → personal_lohn(5) · 5 · [!] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g4 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; Alarm-Linie_
- **E-0311** · Ablauf audit_probe — 1 Schritte: ln_ausgang(3) · Ergänzung zur Kette · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g5 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0312** · Ablauf auslagen — 5 Schritte: verwaltung(1) → einsatzleitung(2) → personal_lohn(3) → bilanz_eingang(2) → buchhaltung(2) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_person (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0313** · Ablauf ausschreibung_angebot — 6 Schritte: ausschreibung_qm(2) → rechnungswesen(3) → sicherung(3) → rechnungswesen(3) → ausschreibung_qm(2) → ausschreibung_qm(1) · 6 · [TEIL] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g1 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; Sackgasse, Start nur von Hand_
- **E-0314** · Ablauf austritt — 8 Schritte: personal_lohn(2) → einsatzleitung(1) → fuhrpark_uebergabe(2) → material_logistik(2) → rechnung_unterkunft(3) → tank_ln(3) → verwaltung(5) → personal_lohn(5) · 8 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_person (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0315** · Ablauf baustellenende — 4 Schritte: einsatzleitung(1) → fuhrpark_uebergabe(1) → rechnung_unterkunft(3) → qm(3) · Ergänzung zur Kette · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g4 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0316** · Ablauf eingangsrechnung — 3 Schritte: bilanz_eingang(2) → steuer(2) → buchhaltung(2) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0317** · Ablauf einsatz_zur_rechnung — 8 Schritte: einsatzleitung(1) → ln_ausgang(1) → tank_ln(2) → rechnungswesen(2) → rechnung_unterkunft(1) → ln_ausgang(1) → buchhaltung(2) → steuer(3) · 8 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0318** · Ablauf fahrgemeinschaft_ausfall — 3 Schritte: einsatzleitung(0) → fuhrpark_uebergabe(0) → tank_ln(1) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g2 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0319** · Ablauf fahrzeug — 6 Schritte: lager_fuhrpark(5) → verwaltung(3) → einsatzleitung(1) → fuhrpark_uebergabe(2) → bilanz_eingang(2) → buchhaltung(2) · 6 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_fahrzeug (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0320** · Ablauf fahrzeug_nehmen — 4 Schritte: fuhrpark_uebergabe(0) → fuhrpark_uebergabe(1) → einsatzleitung(1) → tank_ln(1) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_fahrzeug (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0321** · Ablauf fahrzeug_rueckgabe — 3 Schritte: fuhrpark_uebergabe(1) → tank_ln(2) → einsatzleitung(1) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_fahrzeug (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0322** · Ablauf fahrzeug_schaden — 7 Schritte: fuhrpark_uebergabe(0) → einsatzleitung(0) → lager_fuhrpark(3) → fuhrpark_uebergabe(3) → personal_lohn(5) → bilanz_eingang(2) → buchhaltung(2) · 7 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_fahrzeug (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0323** · Ablauf fuehrerschein_kontrolle — 3 Schritte: fuhrpark_uebergabe(2) → verwaltung(3) → einsatzleitung(1) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_fahrzeug (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0324** · Ablauf jahresabschluss — 6 Schritte: material_logistik(5) → lager_fuhrpark(5) → bilanz_eingang(10) → buchhaltung(10) → steuer(15) → projekt_altlasten_steuer(10) · 6 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0325** · Ablauf ln_anforderung — 5 Schritte: ln_ausgang(0) → ln_ausgang(2) → tank_ln(1) → einsatzleitung(2) → tank_ln(5) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g5 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0326** · Ablauf material_qr — 3 Schritte: material_logistik(1) → material_logistik(1) → lager_fuhrpark(2) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_material (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0327** · Ablauf material_verlust — 5 Schritte: material_logistik(0) → einsatzleitung(1) → material_logistik(2) → personal_lohn(3) → qm(2) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_material (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0328** · Ablauf materialbestellung — 6 Schritte: material_logistik(1) → qm(2) → lager_fuhrpark(2) → bilanz_eingang(2) → steuer(2) → buchhaltung(2) · 6 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_material (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0329** · Ablauf mietmaterial — 6 Schritte: einsatzleitung(1) → material_logistik(2) → lager_fuhrpark(5) → material_logistik(1) → bilanz_eingang(2) → buchhaltung(2) · 6 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_material (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0330** · Ablauf mitarbeitergespraech — 3 Schritte: verwaltung(2) → einsatzleitung(1) → verwaltung(2) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_person (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0331** · Ablauf monatsabschluss_lohn — 7 Schritte: einsatzleitung(2) → ln_ausgang(2) → tank_ln(2) → personal_lohn(3) → personal_lohn(3) → buchhaltung(2) → steuer(3) · 7 · [G] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g6 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; graue Lohn-Gleise_
- **E-0332** · Ablauf nachtrag — 7 Schritte: einsatzleitung(1) → rechnungswesen(2) → ln_ausgang(2) → rechnungswesen(2) → rechnungswesen(10) → rechnung_unterkunft(10) → buchhaltung(2) · 7 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g1 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0333** · Ablauf nachweis_ablauf — 4 Schritte: verwaltung(2) → einsatzleitung(1) → verwaltung(2) → qm(3) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_person (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0334** · Ablauf neue_baustelle — 7 Schritte: rechnungswesen(2) → sicherung(3) → fuhrpark_uebergabe(1) → rechnung_unterkunft(3) → qm(1) → einsatzleitung(1) → ausschreibung_qm(5) · Ergänzung zur Kette · 7 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g1 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0335** · Ablauf neueinstellung — 5 Schritte: personal_lohn(2) → verwaltung(2) → personal_lohn(2) → material_logistik(1) → rechnung_unterkunft(2) · Ergänzung zur Kette · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_person (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0336** · Ablauf nichtkonformitaet — 5 Schritte: qm(1) → einsatzleitung(3) → sicherung(3) → qm(2) → ausschreibung_qm(2) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_einweisung (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0337** · Ablauf problem_baustelle — 3 Schritte: einsatzleitung(0) → sicherung(1) → einsatzleitung(2) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g4 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0338** · Ablauf projekt_controlling — 5 Schritte: rechnungswesen(2) → einsatzleitung(2) → buchhaltung(3) → rechnungswesen(2) → buchhaltung(2) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g1 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0339** · Ablauf projekt_wochenstatus — 3 Schritte: projekt_altlasten_steuer(2) → rechnungswesen(2) → projekt_altlasten_steuer(1) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g1 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0340** · Ablauf prozess_verbesserung — 3 Schritte: qm(3) → buchhaltung(5) → qm(3) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_einweisung (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0341** · Ablauf qm_jahresbewertung — 4 Schritte: ausschreibung_qm(10) → qm(5) → ausschreibung_qm(5) → qm(3) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_einweisung (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0342** · Ablauf qualitaet_baustelle — 5 Schritte: qm(2) → sicherung(2) → einsatzleitung(3) → verwaltung(3) → qm(3) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g4 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0343** · Ablauf rechnung_verfolgung — 4 Schritte: buchhaltung(1) → rechnungswesen(2) → ln_ausgang(2) → buchhaltung(5) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0344** · Ablauf schicht_tausch — 4 Schritte: einsatzleitung(1) → fuhrpark_uebergabe(1) → rechnung_unterkunft(1) → ln_ausgang(1) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g2 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0345** · Ablauf sicherungsplan — 5 Schritte: sicherung(3) → einsatzleitung(2) → sicherung(5) → einsatzleitung(1) → qm(3) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g4 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0346** · Ablauf steuer_finanzamt — 5 Schritte: projekt_altlasten_steuer(1) → buchhaltung(3) → projekt_altlasten_steuer(5) → projekt_altlasten_steuer(3) → buchhaltung(2) · 5 · [TEIL] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; Sackgasse, Start nur von Hand_
- **E-0347** · Ablauf storno_ausgangsrechnung — 6 Schritte: rechnungswesen(1) → rechnung_unterkunft(1) → ln_ausgang(1) → rechnung_unterkunft(2) → buchhaltung(2) → steuer(3) · 6 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0348** · Ablauf strafzettel — 6 Schritte: verwaltung(1) → fuhrpark_uebergabe(2) → einsatzleitung(1) → verwaltung(3) → personal_lohn(3) → buchhaltung(2) · 6 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_person (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0349** · Ablauf tank_beleg_fehlt — 5 Schritte: tank_ln(2) → einsatzleitung(2) → tank_ln(3) → personal_lohn(3) → buchhaltung(3) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_kraftstoff (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0350** · Ablauf tank_kontrolle — 5 Schritte: tank_ln(3) → fuhrpark_uebergabe(2) → tank_ln(2) → einsatzleitung(2) → buchhaltung(3) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_kraftstoff (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0351** · Ablauf tankbeleg — 4 Schritte: tank_ln(0) → tank_ln(2) → bilanz_eingang(2) → buchhaltung(3) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_kraftstoff (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0352** · Ablauf unterkunft — 8 Schritte: einsatzleitung(1) → tank_ln(1) → rechnung_unterkunft(3) → rechnung_unterkunft(2) → rechnung_unterkunft(1) → einsatzleitung(1) → bilanz_eingang(2) → buchhaltung(2) · 8 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_unterkunft (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0353** · Ablauf unterkunft_auszug — 5 Schritte: rechnung_unterkunft(2) → rechnung_unterkunft(2) → rechnung_unterkunft(5) → bilanz_eingang(2) → buchhaltung(3) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_unterkunft (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0354** · Ablauf unterkunft_einzug — 3 Schritte: rechnung_unterkunft(1) → rechnung_unterkunft(1) → einsatzleitung(1) · 3 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_unterkunft (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0355** · Ablauf unterkunft_problem — 5 Schritte: rechnung_unterkunft(1) → einsatzleitung(1) → verwaltung(2) → rechnung_unterkunft(3) → personal_lohn(5) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_unterkunft (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0356** · Ablauf unterweisung_schulung — 5 Schritte: qm(3) → verwaltung(3) → einsatzleitung(2) → verwaltung(3) → qm(5) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter b_einweisung (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0357** · Ablauf urlaub_antrag — 4 Schritte: verwaltung(1) → einsatzleitung(2) → verwaltung(1) → personal_lohn(3) · 4 · [G] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g2 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; graue Lohn-Gleise_
- **E-0358** · Ablauf ust_bwa — 4 Schritte: tank_ln(2) → bilanz_eingang(3) → buchhaltung(3) → steuer(3) · 4 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g7 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0359** · Ablauf vorschuss — 3 Schritte: personal_lohn(1) → buchhaltung(2) → personal_lohn(10) · 3 · [G] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g6 (Zuordnung transparent: von der Inhaberin zu bestätigen) ; graue Lohn-Gleise_
- **E-0360** · Ablauf wochenplan_bestaetigung — 5 Schritte: einsatzleitung(1) → fuhrpark_uebergabe(1) → rechnung_unterkunft(1) → lager_fuhrpark(1) → ln_ausgang(0) · 5 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; Zuordnung P §5 / listen.json#rattachement · _Zuglinie unter g3 (Zuordnung transparent: von der Inhaberin zu bestätigen)_
- **E-0361** · Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · 251 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; ablauf.js ; netzBasis.js:64 · _251 Bahnsteige_ — 252 en prod 07.12 ; 227 au 28.11 (48 Abläufe).
- **E-0362** · Anker Schritt → Aufgabe (aufgabe_id, Titel, Ähnlichkeit ≥ 0,5/0,75) — 81/227 sicher am 28.11 · 1 · [TEIL] · Schlüssel: `—` · Quelle: verdrahtungKern.js:117 ; migr. 20261128900100 · _Nicht verankerte Bahnsteige gepunktet_
- **E-0363** · Teil (parallele Teile einer Etappe je Profil) · 1 · [TEIL] · Schlüssel: `netz:profil_teile_1206` · Quelle: netz-profil-teile-1206.md ; 20261207070500 · _Gegabelter Bahnsteig, ‚?‘_
- **E-0364** · Profil-Empfänger (Etappe an ein PROFIL ; erster schließt ; leeres Profil → GF) · 1 · [TEIL] · Schlüssel: `netz:profil_empfang_1206` · Quelle: profilEmpfang.js ; 20261206120500 · _Karte an ein ganzes Stellwerk_
- **E-0365** · Fusion Q-F Modell ↔ Kette: 27 Zeilen (8 mit Kette, 19 ‚ohne Kette‘) · 27 · [TEIL] · Schlüssel: `zwilling:kette_fusion_1204` · Quelle: katalog.js:90-125 ; katalogFusion.js · _U-Bahn unter verschmolzenen Linien ; 19 gepunktet_ — Le modèle décrit, la chaîne exécute.
- **E-0366** · Endbedingungen ENDE_FAKT: 12 Glocke (Client) / 21 Server · 21 · [OK] · Schlüssel: `netz:schritt_ende_1204, netz:ende_fakten_1208` · Quelle: katalog.js:134 ; netz-schritt-ende-greffe-1204.md · _Goldene Sensoren an den Bahnsteigen_
- **E-0367** · Verbindung ‚ergänzt‘ (Ablauf → Kette des Codes) · 5 · [TEIL] · Schlüssel: `—` · Quelle: netzBasis.js:26 ; ablaufNetz.js:349 · _Treppe zur U-Bahn_ — 5 Abläufe « Ergänzung ».
- **E-0368** · 3 Abläufe ohne Eingangsgleis: altfall_klaerung, ausschreibung_angebot, steuer_finanzamt (Start nur von Hand) · 3 · [TEIL] · Schlüssel: `—` · Quelle: ablaufNetz.js:83 ; N · _Sackgassen, menschliche Hand am Hebel_
### Lebendes

- **E-0369** · Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erledigt · abgebrochen · 5 · [OK] · Schlüssel: `tagesbericht:ablauf` · Quelle: ablauf.js:13-20 ; ablaufKette.js ; ablaufNetz.js:135 · _Zug, beleuchteter Kopfwagen = laufende Etappe_
- **E-0370** · Schritt-Aufgabe (todo kette:<dossier>:folge_<nr>) — offen · erledigt · storniert · ‚wartet auf Weitergabe‘ · 4 · [OK] · Schlüssel: `—` · Quelle: ablauf.js:17-19 · _Karte am Bahnsteig_
- **E-0371** · Vorgang (vom Motor verfolgte Etappe) — offen / geschlossen (erledigt, fakt_da, signal_weg, abgebrochen) · 2 · [OK] · Schlüssel: `netz:vorgang_eindeutig_1208` · Quelle: migr. 20261201001000 ⑤ ; netz_motor_vorgaenge · _volles Licht_
- **E-0372** · Aktion des Motors: starten / schliessen / weitergeben / erinnern — vorgeschlagen, wartet, ausgefuehrt, eingespruch, abgelehnt, simuliert, hinfaellig, kein_empfaenger · 8 · [OK] · Schlüssel: `netz:motor_1201` · Quelle: migr. 20261201001000 ⑥ ; netz_motor_aktionen · _Goldene Hand bei ausgefuehrt_
- **E-0373** · Vorschlag (starten/melden/beenden, ≤ Stufe 1) — offen / angenommen / verworfen ; einer je Anlass · 3 · [OK] · Schlüssel: `tagesbericht:netz` · Quelle: migr. 20261128900300 ① ; edge netz-vorschlaege · _Fliegende Karte_
- **E-0374** · Lage des Durchlaufs (Glocken, Dossiers, Kadenzen, D2-Fakten) — aus / nichts / neu · 3 · [OK] · Schlüssel: `—` · Quelle: tagesbericht_netz_lage (20261128900300 ④) · _volles Licht_
- **E-0375** · Uhr / Stand (letzter Lauf, Motiv, Zähler, an_seit, echt_seit) · 1 · [OK] · Schlüssel: `—` · Quelle: tagesbericht_netz_uhr, netz_motor_uhr, 20261129900700 · _Uhr am Depot_
- **E-0376** · Glocke netz_motor (eine je Geste und Empfänger ; erlischt, wenn der Fakt weg ist) · 1 · [OK] · Schlüssel: `—` · Quelle: notification_upsert ; migr. 20261214120500 · _volles Licht_
- **E-0377** · Auftrag GF → Funktion (Frist, Quittung): offen → übernommen → erledigt · 3 · [OK] · Schlüssel: `tagesbericht:auftrag` · Quelle: modules/tagesbericht/auftrag.js, auftragDienst.js ; 20261125260000 · _Fliegende Karte mit Siegel GF_
- **E-0378** · Josan im Tagesbericht (Auftragsbuch → Zeilen am Abend vorgeschlagen) · 1 · [TEIL] · Schlüssel: `tagesbericht:josan` · Quelle: modules/tagesbericht/josan.js ; JosanAbendKarte.jsx:34 · _halb gefüllt_ — Isolé (inv. 6 J25).
- **E-0379** · Dauerauftrag (Server alle 15 Min. vorbereitet, ‚wartet auf Ja‘ ; Zeile eb9e8e1432 Stufe 4) · 1 · [OK] · Schlüssel: `smart.dauerauftrag_server ; zwilling:alle_sinne_1213` · Quelle: 20261112420400 ; pg_cron smart-dauerauftraege ; lib/assistent/dauerauftraege.js:58 · _Wecker + Hand_
- **E-0380** · Frist D5 (wiederkehrend je Aufgabe: monatlich, wöchentlich, Quartal) — fällig / erledigt · 2 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/fristen.js ; 20261126120000 · _Kalender-Säule_
- **E-0381** · Aufgabe-Eskalation (Koordination): 24 Std. ohne Antwort → Absender + GF (kritisch) · 1 · [TEIL] · Schlüssel: `—` · Quelle: migr. 20261130131000 · _halb gefüllt_
- **E-0382** · Lern-Vorschlag Tagesbericht G3 (Text 3 Tage / 28 wiederholt → feste Aufgabe) · 3 · [TEIL] · Schlüssel: `tagesbericht:lernen` · Quelle: modules/tagesbericht/lernen.js ; 20261125230000 · _Buch ohne Faden (isoliert)_
- **E-0383** · ‚Das Netz lernt‘ (Frist = Median ≥ 5 Fälle, Eskalationsstufen, verschiebbare Etappe → Entwurf → simulieren → übernehmen) · 1 · [TEIL] · Schlüssel: `zwilling:lernen_1203, zwilling:lernen_komplett_1204` · Quelle: modules/tagesbericht/zwillingLernen.js:1-15,222 · _Archivregal_
### Stufen

- **E-0384** · Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 Automatisch ; ‚Alles auf Stufe 3 außer Lohn‘ · 4 · [OK] · Schlüssel: `netz:stufen_1201, netz:stufe3_vorschlag_1204` · Quelle: verdrahtungKern.js:35 ; 20261201001000 ; stufe3Vorschlag.js · _Hebel 0–3 am Pult_
- **E-0385** · STUFE_FREIGEGEBEN = 1 (Kern/edge schlägt nur vor ; der Server-Motor ehrt 2/3) · 1 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:37 · _volles Licht_
- **E-0386** · SCHUTZ (Kern): paie → 0 · person → 2 · geld → 1 · kunde → 1 · unumkehrbar → 1 · 5 · [!] · Schlüssel: `—` · Quelle: verdrahtungKern.js:42-48 · _Schlösser an den Gleisen_
- **E-0387** · SCHUTZ_ARTEN Katalog: paie, person, signatur, kunde, geld, unumkehrbar (+ plan Server) ; NIVEAU_SCHUTZ_MAX 1 · 7 · [!] · Schlüssel: `—` · Quelle: katalog.js:74-76, :153-200 · _rote Alarm-/Wächterlampe_
- **E-0388** · Schutz-Klassen (art, element → paie/plan/person/signatur/kunde/geld/unumkehrbar/frei + md5 ; ‚neu‘ ≤ 1) · 8 · [OK] · Schlüssel: `netz:schutz_erweitert_1202` · Quelle: migr. 20261202000480 · _volles Licht_ — 53 Abläufe / 251 Schritte / 185 Signale klassiert.
- **E-0389** · Stufen-Entscheidungen: 30.11 Q-A (2/3 offen) · 02.12 echt_alles (Stufe 3 für alle, Lohn 1) · 04.12 Geld ≤ 1 · T14 ‚alles 3 außer Lohn und Geld‘ · kunde 3 außer Fakturierung · 5 · [OK] · Schlüssel: `netz:echt_alles_1202, netz:geld_stufe1_1204, netz:paie_schritt_1204, netz:kunde_stufe3_1204` · Quelle: KONZEPT…:330-338 ; netz-echt-alles-1202.md · _volles Licht_ — Testmodus aus.
- **E-0390** · Motor-Einstellungen: testmodus, einspruch_stunden 24, stufe_max 3, Stufen {erinnerung 1, vertretung 2, leitung 3, gf 5}, leitung_funktion einsatzleitung, max 25 Aktionen / 10 Glocken je Lauf, 3 Glocken je Person/Tag · 1 · [OK] · Schlüssel: `netz:motor_1201` · Quelle: migr. 20261201001000:14-30 · _Regler am Depot_
### Eskalation

- **E-0391** · Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → GF (+5) ; 1–4 Stufen je Etappe, 1–60 WT · 4 · [OK] · Schlüssel: `zwilling:eskalation_1204` · Quelle: eskalationKette.js:1-15 ; 20261204100050, …201900 · _4 Glocken als Treppe über einem verspäteten Wagen_
- **E-0392** · Geschützte Etappe (paie, geld, kunde …): nur Erinnerung und Leitung · 1 · [!] · Schlüssel: `zwilling:eskalation_1204` · Quelle: eskalationKette.js:7-9 · _Stufen 2 und 4 zugemauert_
- **E-0393** · Verantwortliche Funktion (Stufe Leitung = Träger der verantwortlichen Funktion ; ist sie selbst verspätet → GF) · 1 · [TEIL] · Schlüssel: `zwilling:eskalation_verantwortung_1204` · Quelle: eskalationVerantwortung.js ; 20261204201320, …201950 · _halb gefüllt_
### Einstellungen

- **E-0394** · Signal-Schwelle (Wartezeit 0–168 Std. vor Autostart) · 1 · [OK] · Schlüssel: `zwilling:signal_schwelle_1204` · Quelle: signalSchwelle.js ; 20261204100000 · _volles Licht_
- **E-0395** · Signal-Regler (Stufen in Tagen: TÜV 60/30/7, Beleg 3/7/14, Rückgabe Material 7 T ; Priorität niedrig/normal/hoch) · 1 · [TEIL] · Schlüssel: `zwilling:signal_regler_1204` · Quelle: signalRegler.js ; 20261204200700 · _halb gefüllt_
- **E-0396** · Signal-Kanal: Glocke / Digest (7 Uhr) / still + Ruhezeiten ; Eskalation ≥ 3 klingelt immer · 3 · [TEIL] · Schlüssel: `netz:signal_kanal_1204` · Quelle: signalKanal.js ; 20261204200800 · _halb gefüllt_
- **E-0397** · Höchstlast je Funktion (n Etappen-Starts je Werktag) · 1 · [TEIL] · Schlüssel: `zwilling:funktion_regler_1204` · Quelle: funktionRegler.js ; 20261204200900 · _halb gefüllt_
- **E-0398** · Schritt-Steuerung (Reihenfolge, Klasse, Endbedingung, Automatik je Geste) · 1 · [TEIL] · Schlüssel: `zwilling:schritt_steuerung_1204` · Quelle: schrittSteuerung.js ; 20261204201000 · _halb gefüllt_
- **E-0399** · Steuerung-Tempo · 1 · [TEIL] · Schlüssel: `zwilling:steuerung_tempo_1204` · Quelle: steuerungTempo.js · _halb gefüllt_
- **E-0400** · Steuerung (Zentrale): Entwurf + Motiv → Simulieren (4 Wochen) → Übernehmen → Versionen → Zurücksetzen · 5 · [OK] · Schlüssel: `netz:steuerung_1201, zwilling:steuerung_1201` · Quelle: netzSteuerung.js ; 20261201003100…003900 · _Pult der Zentrale_
- **E-0401** · Testmodus / Echtbetrieb (alles simuliert vs echt) · 2 · [OK] · Schlüssel: `netz:testmodus_1201, netz:echtbetrieb_freigabe` · Quelle: migr. 20261201004100 · _Schlüssel am Pult_ — Prod : réel.
- **E-0402** · Pause ‚fragt vorher‘ (⏸ Deckel 1, ▶ stellt wieder her) · 2 · [OK] · Schlüssel: `netz:pause_fragt_1204` · Quelle: pauseFragt.js ; 20261204201110 · _Pausenknopf_
- **E-0403** · Verteilung / Entlastung Einsatzleitung (18 feste Träger-Wechsel ; Profil-Verteilung v2/v3) · ‚Mein Teil des Netzes‘ · 18 · [TEIL] · Schlüssel: `zwilling:qv2_entlastung_1203, netz:verteilung_1204, netz:profil_verteilung_1207` · Quelle: entlastung.js, zwillingVerteilung.js ; 20261204200500, 20261207120700, 20261208000700 · _halb gefüllt_
- **E-0404** · Mindest-Frist / Vorgänger (ein Dossier im Vorsprung eskaliert nicht) · 1 · [TEIL] · Schlüssel: `netz:frist_mindest_1208` · Quelle: 20261208021000, …022000 · _halb gefüllt_
- **E-0405** · Q-V (wer sieht was): GF alles · Einsatzleitung Planung · jede Abteilung ihre Funktionen (serverseitig) · 3 · [OK] · Schlüssel: `—` · Quelle: 20261201002000:22-35 · _Ebenen (Calques) je Profil_
### Blockaden

- **E-0406** · 4 Blockade-Motive: verspätet · kein Träger · wartet auf Mensch · wartet auf Ereignis · 4 · [OK] · Schlüssel: `netz:leitstand_1201` · Quelle: netzLeitstand.js:11-14 ; N §9 ; P §5 · _4 Schilder am roten Zug_
- **E-0407** · 5 Blockade-Ebenen: Schritt → Ablauf → Funktion → Abteilung → Unternehmen (Ampel je Ebene) · 5 · [OK] · Schlüssel: `netz:leitstand_1201` · Quelle: N §9 ; netz_leitstand · _Halo steigt die Ebenen hoch_
- **E-0408** · Zerbrechlicher Punkt: Einsatzleitung trägt 38 Schritte in 35 der 53 Abläufe ; Buchhaltung 26/23 ; Verwaltung 20/14 ; rechnung_unterkunft 20/13 · 1 · [OK] · Schlüssel: `—` · Quelle: katalogModelle-1204.gen.json ; N §2 · _Größte Gare in der Mitte_ — N (28.11) : 35 sur 48, Buchhaltung 22.
### Motor 15 min

- **E-0409** · Edge netz-vorschlaege (liest Lage + D2 + Karte → netzLauf → Vorschläge) alle 15 Min. (pg_net) · 1 · [OK] · Schlüssel: `tagesbericht:netz` · Quelle: supabase/functions/netz-vorschlaege/index.ts ; tagesbericht_netz_ticken · _Lichtpuls alle 15 Min. durchs Netz_
- **E-0410** · netz_motor_ticken ⓐ Start ⓑ beobachten ⓒ beobachtet schließen ⓓ verschwundenen Vorschlag schließen ⓔ starten (≥2) ⓕ eskalieren ⓖ ausführen · 7 · [OK] · Schlüssel: `netz:motor_1201` · Quelle: migr. 20261201001100:13-40 ; pg_cron 15 Min. · _Herzschlag des Depots_
- **E-0411** · netz_motor_ausfuehren (Geste ausführen ; RELAIS zum Träger des Tages der nächsten Etappe) · 1 · [OK] · Schlüssel: `netz:motor_1201` · Quelle: 20261201001000 ② · _Goldene Hand übergibt den Stab_
- **E-0412** · netz_motor_stufe / netz_motor_schutz (effektive Stufe, Garde-fous Server) · 2 · [OK] · Schlüssel: `netz:stufen_1201` · Quelle: 20261201001000 ③④ · _volles Licht_
- **E-0413** · netz_motor_fakt_da (true / false / null — nie bei null schließen) · 3 · [OK] · Schlüssel: `netz:motor_1201` · Quelle: ⑧ · _volles Licht_
- **E-0414** · netz_leitstand(p_stichtag) · netz_cockpit_teil · netz_zwilling_verlauf(28, ohne Namen) · 3 · [OK] · Schlüssel: `netz:leitstand_1201, netz:zwilling_verlauf_1201` · Quelle: 20261201002000, 20261204201100, 20261201003000 · _volles Licht_
- **E-0415** · Benachbarte Crons: zwilling-kette-woche-mahnen (6:23 Werktage), smart-dauerauftraege, tagesbericht-auto-erinnerung (6:30–7 / 14–15), komm-autopilot, geld-lexoffice · 5 · [TEIL] · Schlüssel: `—` · Quelle: 20261213650300, 20261112420400 … · _Kleine Uhren am Depot_
- **E-0416** · 6 Gesten des Motors: Ablauf starten · automatische Gesten · Endbedingung beobachten · Relais weitergeben · erinnern und eskalieren · Ende erzeugt Signal · 6 · [OK] · Schlüssel: `netz:motor_1201` · Quelle: N §6 ; C §6 · _Goldene Hände am Zug_
- **E-0417** · Migrationen Netz/Zwilling/Tagesbericht-G (~153, davon ~110 *_netz_*) · 153 · [OK] · Schlüssel: `—` · Quelle: supabase/migrations/ · _volles Licht_
### Rechnen

- **E-0418** · netzBauen (KNOTEN 6: funktion, aufgabe, ablauf, schritt, signal, kette ; KANTE 6: traegt, fuehrt, schritt, startet, meldet, ergaenzt ; nichtGelesen) · 12 · [OK] · Schlüssel: `—` · Quelle: netzBasis.js:14,28,91 · _volles Licht_
- **E-0419** · netzPruefen — 12 Befunde (nicht_gelesen, schritt_funktion_fehlt, signal_funktion_fehlt, signal_aufgabe_fehlt, signal_ohne_aufgabe, signal_ohne_ablauf, ablauf_ohne_ausloeser, ablauf_ohne_folge, verknuepfung_ungueltig, kreislauf, funktion_ohne_aufgabe, funktion_ungenutzt) · 12 · [OK] · Schlüssel: `—` · Quelle: ablaufNetz.js:39,83 · _volles Licht_ — Aucun cycle (banc draht_kreis).
- **E-0420** · verdrahten (Signal folgt seiner Aufgabe = Träger des TAGES ; 11 DRAHT_BEFUND ; FNV-Fingerabdruck) · 11 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:73,159 · _volles Licht_
- **E-0421** · verdrahtungDiff (was hat sich bewegt) · 1 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:~318 · _volles Licht_
- **E-0422** · stufeVon (Einstellung ↓ SCHUTZ ↓ STUFE_FREIGEGEBEN, mit Gründen) · 1 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:353 · _volles Licht_
- **E-0423** · reaktion (für EINEN Fakt: melden / starten / beenden ; nie 2 Abläufe für dasselbe Objekt) · 1 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:371 · _volles Licht_
- **E-0424** · draehteMitEntscheidung (vorgeschlagen ∧ ja = geltend ; verwaist) · 1 · [OK] · Schlüssel: `—` · Quelle: verdrahtungKern.js:414 · _volles Licht_
- **E-0425** · netzLauf (ein Edge-Lauf: Lage → Vorschläge Stufe ≤ 1) · 1 · [OK] · Schlüssel: `—` · Quelle: netzLauf.js:228 · _volles Licht_
- **E-0426** · netzStand (Stand jedes Dossiers + Last je Funktion {offen, ueberfaellig, wartet}) · 1 · [OK] · Schlüssel: `—` · Quelle: ablaufNetz.js:144 · _volles Licht_
- **E-0427** · simuliereSignal (datierte Kaskade, Tiefe 6, ausfall, unter, kapazitaet → zeitlinie, blockiert, kreise, last, ende) · 1 · [OK] · Schlüssel: `zwilling:was_waere_1203, zwilling:was_waere_komplett_1204` · Quelle: ablaufNetz.js:186-326 · _Geisterzug mit Datum_
- **E-0428** · ausfallWirkung (fehlt die Funktion: blockierende Etappe je Ablauf + Anzahl dahinter) · 1 · [OK] · Schlüssel: `zwilling:was_waere_1203` · Quelle: ablaufNetz.js:329 · _Linie erstarrt hinter dem Blitz_
- **E-0429** · ausfuehrendeKette (Ablauf → ausführende Kette) · 1 · [OK] · Schlüssel: `—` · Quelle: ablaufNetz.js:349 · _volles Licht_
- **E-0430** · reglerSimulation(Schnell) — 4 echte Wochen Lauf für Lauf (15 Min.) alt vs neu · ‚Einstellung testen‘ · 1 · [OK] · Schlüssel: `zwilling:rejeu_reglage_1203, zwilling:rejeu_global_1204` · Quelle: reglerSimulation.js:1-40, reglerSimulationSchnell.js ; modules/zwillingRechner/*.worker.js · _Geisterschienen 4 Wochen_
- **E-0431** · Messung des Netzes (echte Dauer je Etappe/Funktion, Anteil pünktlich, Engpässe, automatisch geschlossen) · 4 · [TEIL] · Schlüssel: `zwilling:messung_1203` · Quelle: netzMessung.js ; 20261203000100 · _Pulsierende Gare (Funktion)_
- **E-0432** · Q3 Netz-Wirkung (Vorschlag in Schicht-Stunden gemessen, sonst ‚nicht messbar‘) · 1 · [TEIL] · Schlüssel: `zwilling:q3_konzept_1213` · Quelle: migr. 20261213730600 · _Goldenes Licht nur wenn messbar_
### Bildschirme

- **E-0433** · NetzCockpit (Tagesberichte · Team): Wartet auf dich, Läuft gerade, Probleme ; ‚Lohn entscheidest immer du‘ · 1 · [OK] · Schlüssel: `netz:cockpit_1202` · Quelle: modules/tagesbericht/components/NetzCockpit.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0434** · CockpitFuenf ‚Einstellungen des Netzes‘ (5 Karten) · 1 · [TEIL] · Schlüssel: `zwilling:cockpit_fuenf_offen_1214` · Quelle: modules/tagesbericht/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0435** · NetzLeitstand (Ampeln, 4 Motive, 5 Ebenen, Messungen 90 T) + Cockpit/Profil-Verteilung · 1 · [TEIL] · Schlüssel: `zwilling:leitstand_1201` · Quelle: modules/tagesbericht/components/NetzLeitstand.jsx ; netzLeitstand.js · _Haus/Schalter im Netz-Viertel_
- **E-0436** · NetzVorschlaege (Annehmen / Verwerfen) · 1 · [OK] · Schlüssel: `tagesbericht:netz` · Quelle: modules/tagesbericht/components/NetzVorschlaege.jsx:31 · _Haus/Schalter im Netz-Viertel_
- **E-0437** · NetzLeitung (Ausführen / Ablehnen / Nicht mehr verfolgen) · 1 · [OK] · Schlüssel: `netz:leitung_entscheid_1201` · Quelle: modules/tagesbericht/components/NetzLeitung.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0438** · NetzVerbindungen (183 Verbindungen: Ja / Nein / Zurücknehmen) · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/components/NetzVerbindungen.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0439** · NetzSteuerung (Zentrale) · 1 · [OK] · Schlüssel: `netz:steuerung_1201` · Quelle: modules/tagesbericht/components/NetzSteuerung.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0440** · NetzSchutzEinstufung / -Liste · 1 · [OK] · Schlüssel: `netz:schutz_erweitert_1202` · Quelle: modules/tagesbericht/components/NetzSchutz*.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0441** · NetzRegelTest · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/components/NetzRegelTest.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0442** · NetzSchrittErledigt (‚Erledigt‘ des Trägers) · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/components/NetzSchrittErledigt.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0443** · NetzQvLesen / NetzCockpitLesen · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/components/NetzQvLesen.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0444** · MeineAblaufSchritte (Mein Tagesbericht) · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/components/MeineAblaufSchritte.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0445** · AblaufVerwaltung / QeAnlegen · 1 · [OK] · Schlüssel: `netz:qe_saisie_1202` · Quelle: modules/tagesbericht/components/AblaufVerwaltung.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0446** · 13 Einstellkarten (Stufe3Vorschlag, SignalSchwelle, SignalRegler, SignalKanal, FunktionRegler, SchrittSteuerung, EskalationKette, EskalationVerantwortung, KetteFusion, Lern, Entlastung, ProfilVerteilung, NetzPauseFragt) · 1 · [TEIL] · Schlüssel: `diverse *_1204` · Quelle: modules/tagesbericht/components/*.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0447** · AblaeufeNeu (Reiter ‚Entscheidungen & Abläufe‘) · 1 · [TEIL] · Schlüssel: `zwilling:ablaeufe_neu_1214` · Quelle: modules/tagesbericht/zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0448** · AuftraegeBlock / AuftraegeLeitung · 1 · [OK] · Schlüssel: `tagesbericht:auftrag` · Quelle: modules/tagesbericht/components/Auftraege*.jsx · _Haus/Schalter im Netz-Viertel_
- **E-0449** · Fristen, LernVorschlaege, Signale (Tagesbericht) · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/components/ · _Haus/Schalter im Netz-Viertel_
- **E-0450** · netzBerichtDruck (Bericht des Netzes drucken) · 1 · [OK] · Schlüssel: `—` · Quelle: modules/tagesbericht/netzBerichtDruck.js · _Haus/Schalter im Netz-Viertel_
- **E-0451** · Kopfzeile der Ablauf-Ansicht: Läuft gerade · Wartet auf dich · Probleme · Der Zwilling macht gerade · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/tagesbericht/P §5 ; NetzCockpit · _Haus/Schalter im Netz-Viertel_

### Interactions qui partent de « Josan-Netz » (214)

*Netz: Struktur*
- **I-0153** E-0220 Funktionen des Netzes —(gehört zu ; —)→ E-0238 Abteilungen (rollen-tragend): master, lnb, einsatzleiter, lohn, verwal · [OK] · tagesbericht_funktion_abteilungen · _Lichtfluss_
- **I-0154** E-0220 Funktionen des Netzes —(trägt (KANTE.TRAEGT) ; —)→ E-0242 Aufgaben (offen, 28.11 ; 6 mit Ende ; ‚geteilt‘ wenn 2+ Funktionen) · [OK] · netzBasis.js:103 · _Kisten am Bahnsteig_
- **I-0155** E-0239 Titular (haupt) einer Funktion + E-0240 Vertretung D1 je Funktion (Rang 1..n, ‚Kann nicht vertreten‘) + Überga —(Regel D1 (Titular anwesend → kleinster Rang) ; jeden Tag)→ E-0241 Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_tr · [OK] · traegerAm.js · _Vorsteher wechselt_
- **I-0158** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(führt (VORRAT-Routing) ; —)→ E-0220 Funktionen des Netzes + E-0242 Aufgaben (offen, 28.11 ; 6 mit Ende ; ‚geteilt‘ wenn 2+ Funktionen) · [OK] · netzBasis.js:104 ; signalRegister.js:74 · _Kabel vom Turm zur Gare_
- **I-0159** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(folgt seiner AUFGABE → Funktion von HEUTE ; Befund signal_umgezogen ; jeder Aufruf)→ E-0241 Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_tr · [OK] · verdrahtungKern.js:182-200 · _Lichtfluss_
- **I-0160** E-0255 Signal abwesenheit_offen [file, paie] + E-0258 Signal lohn_ist_abweichung [file, paie] + E-0262 Signal lohn_abrechnung_ungesehen [file, paie] + E-0274 Signal monat_nicht_abschliessbar [file, paie] —(bleibt ein NAME, nie geroutet ; —)→ E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) · [G] · verdrahtungKern.js:185 · _Grauer Turm ohne Kabel_
- **I-0161** E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) —(Schritt n → getragen von Funktion ; —)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [OK] · netzBasis.js:105 · _Lichtfluss_
- **I-0162** E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) —(Anker fest/titel/vorschlag → Aufgabe ; —)→ E-0362 Anker Schritt → Aufgabe (aufgabe_id, Titel, Ähnlichkeit ≥ 0,5/0,75) · [TEIL] · verdrahtungKern.js:117 · _Lichtfluss_
- **I-0163** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(meldet ABGELEITET (gleiche Aufgabe) ; —)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [OK] · verdrahtungKern.js:223-240 · _Lichtfluss_
- **I-0164** E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) —(ergänzt / Fusion Q-F (Kettenschritt ↔ Etappe) ; —)→ E-0367 Verbindung ‚ergänzt‘ (Ablauf → Kette des Codes) + E-0365 Fusion Q-F Modell ↔ Kette: 27 Zeilen (8 mit Kette, 19 ‚ohne Kette‘) · [TEIL] · katalog.js:90 ; ablaufNetz.js:349 · _Treppe zur U-Bahn_
- **I-0165** E-0292 Kanal-Dubletten (Glocke, TodoEcke, Material, Postfach) —(verdoppelt (17 Paare) → ‚Auch gemeldet‘ ; —)→ E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) · [TEIL] · signalRegister.js:128 · _Lichtfluss_
- **I-0166** E-0304 Entscheidungen D1 der Inhaberin: 160 Verbindungen (149 ‚ja / Stufe 1‘, —(ja/nein + Stufe → geltend ; Entscheidung)→ E-0303 Drähte (Verbindungen) · [OK] · verdrahtungKern.js:414 · _Haken_
- **I-0167** E-0388 Schutz-Klassen (art, element → paie/plan/person/signatur/kunde/geld/un —(deckelt die Stufe ; —)→ E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [OK] · 20261202000480 · _Schloss_
*Netz: Starten (134 startet)*
- **I-0170** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(Regel → startet (23 Drähte, Vorschlag wenn die File läuft) ; File)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js · _Grünes Gleis_
- **I-0171** E-0297 Glocken-Typen als Auslöser (77 Drähte glocke:) —(Glocke (Typ + Objekt) → startet (77) ; Glocke)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js · _Lichtfluss_
- **I-0172** E-0301 Starter des Servers (ohne Browser): S08 urlaub, S05 krank, S09 vorschu —(antrag_neu + Art → Starter Server ; Antrag)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js:345 · _Dauerbeleuchtung_
- **I-0173** E-0299 Ereignisse D2 (Server-Fakten nach Gruppe: fuhrpark, rechnung, verwaltu —(Ereignis D2 → startet (23) ; Server-Fakt)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [TEIL] · drahtVorschlaege.js · _Lichtfluss_
- **I-0174** E-0298 Kalender: wöchentlich / monatlich / Quartal / halbjährlich / jährlich —(Kalender → startet (10), 1. Werktag ; Kadenz)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js · _Lichtfluss_
- **I-0176** E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) —(offene Etappe → Unter-Ablauf (U01–U17) ; Ende des Unter-Ablaufs → Mutter ‚erledigt‘ ; Etappe offen)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js:118-137 · _Lichtfluss_
- **I-0177** E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) —(ende: → startet den nächsten (F01–F24, oft mit wenn) ; Ende)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js:139-161 ; 20261204200400 · _Lichtfluss_
- **I-0178** E-0423 reaktion (für EINEN Fakt: melden / starten / beenden ; nie 2 Abläufe f —(ein Ablauf je Objekt (nie zweimal derselbe) ; Fakt)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · verdrahtungKern.js:395-398 · _Lichtfluss_
- **I-0179** E-0373 Vorschlag (starten/melden/beenden, ≤ Stufe 1) —(Annehmen der GF → bestehender Start → Dossier ; Klick)→ E-0452 Geschäftsführung (chefin) + E-0369 Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erled · [OK] · netzVorschlaege.js · _Fliegende Karte_
- **I-0180** E-0373 Vorschlag (starten/melden/beenden, ≤ Stufe 1) —(Stufe ≥ 2 nach Schwelle und Einspruch 24 Std. ; Stufe 3 sofort → Start durch den Motor ; Takt)→ E-0369 Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erled · [OK] · 20261201001100 ⓔⓖ · _Goldene Hand_
*Netz: Melden, weitergeben, schließen*
- **I-0181** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(meldet R01–R41 → Etappe ablauf#n des Dossiers desselben Objekts ; Fakt)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [OK] · drahtVorschlaege.js:164-204 · _Strahl zum Wagen_
- **I-0182** E-0366 Endbedingungen ENDE_FAKT: 12 Glocke (Client) / 21 Server —(beobachteter Schluss (Stufe 3) ; Fakt da)→ E-0371 Vorgang (vom Motor verfolgte Etappe) · [OK] · katalog.js:134 ; 20261204201990 · _Goldener Sensor_
- **I-0183** E-0370 Schritt-Aufgabe (todo kette:<dossier>:folge_<nr>) —(‚Erledigt melden und an ‹Funktion› weitergeben‘ (Relais per Geste, sonst ‚wartet auf Weitergabe‘) ; Geste)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [OK] · ablauf.js:19 · _Stabübergabe_
- **I-0184** E-0411 netz_motor_ausfuehren (Geste ausführen ; RELAIS zum Träger des Tages d —(weitergeben: klingelt beim Träger des Tages der nächsten Funktion ; Motor)→ E-0241 Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_tr · [OK] · 20261201001100 ② · _Lichtfluss_
- **I-0185** E-0363 Teil (parallele Teile einer Etappe je Profil) —(alle Teile erledigt → nächste Etappe ; —)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [TEIL] · netz-profil-teile-1206.md · _Lichtfluss_
- **I-0186** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(Fakt verschwunden → beendet (B01–B08) / signal_weg ; Fakt weg)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · drahtVorschlaege.js:206-215 · _Rotes Gleis_
- **I-0187** E-0369 Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erled —(abgebrochen/storniert schließt die Vorgänge ; Abbruch)→ E-0371 Vorgang (vom Motor verfolgte Etappe) · [OK] · ⓒ · _Lichtfluss_
- **I-0188** E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) —(letzte Etappe → ende:<ablauf> ; Schluss)→ E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) · [OK] · 20261204200400 · _Lichtfluss_
- **I-0189** E-0376 Glocke netz_motor (eine je Geste und Empfänger ; erlischt, wenn der Fa —(erlischt, wenn ihr Fakt weg ist ; Fakt weg)→ E-0902 T1 · Glocke / Notifications / Push · [OK] · 20261214120500 · _Lichtfluss_
*Netz: Eskalation*
- **I-0190** E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → —(Stufe 1 Erinnerung (Frist + 1 WT) ; Frist)→ E-0241 Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_tr · [OK] · 20261201001000 · _Glocke 1_
- **I-0191** E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → —(Stufe 2 Vertretung anwesend, ohne ‚Kann nicht‘ (+2 WT) ; +2 WT)→ E-0240 Vertretung D1 je Funktion (Rang 1..n, ‚Kann nicht vertreten‘) + Überga · [OK] · 20261201001300 · _Glocke 2_
- **I-0192** E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → —(Stufe 3 Leitung = Träger der verantwortlichen Funktion (+3 WT) ; ist sie es selbst → GF ; +3 WT)→ E-0393 Verantwortliche Funktion (Stufe Leitung = Träger der verantwortlichen + E-0455 Einsatzleitung (einsatzleiter) · [OK] · 20261204201320 · _Glocke 3_
- **I-0193** E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → —(Stufe 4 Geschäftsführung (+5 WT) ; +5 WT)→ E-0452 Geschäftsführung (chefin) · [OK] · 20261201001000 · _Glocke 4 oben_
- **I-0194** E-0392 Geschützte Etappe (paie, geld, kunde …): nur Erinnerung und Leitung —(verweigert Stufen Vertretung und GF ; geschützte Etappe)→ E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → · [!] · eskalationKette.js:7-9 · _Gemauerte Stufen_
- **I-0195** E-0396 Signal-Kanal: Glocke / Digest (7 Uhr) / still + Ruhezeiten ; Eskalatio —(Digest 7 Uhr / still / Ruhezeiten ; Eskalation ≥ 3 klingelt immer ; —)→ E-0902 T1 · Glocke / Notifications / Push · [TEIL] · signalKanal.js · _Lichtfluss_
- **I-0196** E-0390 Motor-Einstellungen: testmodus, einspruch_stunden 24, stufe_max 3, Stu —(25 Gesten / 10 Glocken je Lauf, 3 Glocken je Person/Tag ; Lauf)→ E-0410 netz_motor_ticken ⓐ Start ⓑ beobachten ⓒ beobachtet schließen ⓓ versch · [OK] · 20261201001000 · _Lichtfluss_
- **I-0197** E-0381 Aufgabe-Eskalation (Koordination): 24 Std. ohne Antwort → Absender + G —(Aufgabe 24 Std. ohne Antwort → Absender + GF (kritisch) ; 24 Std.)→ E-0452 Geschäftsführung (chefin) · [TEIL] · 20261130131000 · _Lichtfluss_
*Netz: Steuern, sehen, messen, lernen*
- **I-0199** E-0400 Steuerung (Zentrale): Entwurf + Motiv → Simulieren (4 Wochen) → Überne —(Simulieren: 4 Wochen alt vs neu → Übernehmen (Version) → Zurücksetzen ; Entwurf)→ E-0430 reglerSimulation(Schnell) · [OK] · netzSteuerung.js · _Geisterschienen_
- **I-0200** E-0386 SCHUTZ (Kern): paie → 0 · person → 2 · geld → 1 · kunde → 1 · unumkehr —(Paie 0 (Kern) / 1 (echt_alles) → nie automatisch ; Geld ≤ 1 ; immer)→ E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [!] · verdrahtungKern.js:43 ; 20261204200000 · _Graues Lohn-Gleis, Schloss_
- **I-0201** E-0402 Pause ‚fragt vorher‘ (⏸ Deckel 1, ▶ stellt wieder her) —(⏸ Deckel 1 (alles fragt vorher) ; ▶ stellt wieder her ; Knopf)→ E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [OK] · pauseFragt.js · _Lichtfluss_
- **I-0202** E-0401 Testmodus / Echtbetrieb (alles simuliert vs echt) —(alles ‚simuliert‘, ohne Wirkung ; Testmodus)→ E-0372 Aktion des Motors: starten / schliessen / weitergeben / erinnern · [OK] · 20261201004100 · _Lichtfluss_
- **I-0204** E-0403 Verteilung / Entlastung Einsatzleitung (18 feste Träger-Wechsel ; Prof —(Träger von Etappen EL → Sicherung / Fuhrpark ; übernehmen)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [TEIL] · 20261204200500 · _Lichtfluss_
- **I-0205** E-0373 Vorschlag (starten/melden/beenden, ≤ Stufe 1) —(fliegende Karte ‚Wartet auf dich‘ → Annehmen / Verwerfen ; Lauf)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · 20261128900300 ⑥⑦ · _Fliegende Karte_
- **I-0206** E-0372 Aktion des Motors: starten / schliessen / weitergeben / erinnern —(Stufe 1 / Einspruch Stufe 2 → Ausführen / Ablehnen / Nicht mehr verfolgen ; Lauf)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · netzLeitung.js · _Karte mit Sanduhr 24 Std._
- **I-0207** E-0405 Q-V (wer sieht was): GF alles · Einsatzleitung Planung · jede Abteilun —(gefiltert: GF alles, EL Planung, Abteilung ihre Funktionen ; Lesung)→ E-0435 NetzLeitstand (Ampeln, 4 Motive, 5 Ebenen, Messungen 90 T) + Cockpit/P + E-0452 Geschäftsführung (chefin) + E-0455 Einsatzleitung (einsatzleiter) · [OK] · 20261201002000 · _Ebenen_
- **I-0208** E-0370 Schritt-Aufgabe (todo kette:<dossier>:folge_<nr>) —(Etappe an Träger oder PROFIL (alle Konten, erster schließt ; leeres Profil → GF) ; Start der Etappe)→ E-0444 MeineAblaufSchritte (Mein Tagesbericht) + E-0364 Profil-Empfänger (Etappe an ein PROFIL ; erster schließt ; leeres Prof · [OK] · profilEmpfang.js · _Karte_
- **I-0209** E-0371 Vorgang (vom Motor verfolgte Etappe) —(offene Etappen des Netzes in die eine File kopiert → Kompass / Lage / Band ; Lauf)→ E-0144 Gemeinsamer Zustand · [OK] · 20261213050000 · _Wagen steigen in den Karteisaal_
- **I-0210** E-0377 Auftrag GF → Funktion (Frist, Quittung): offen → übernommen → erledigt —(Auftrag an eine FUNKTION mit Frist → Übernehmen = Quittung ; Geste GF)→ E-0241 Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_tr + E-0238 Abteilungen (rollen-tragend): master, lnb, einsatzleiter, lohn, verwal · [OK] · auftrag.js · _Karte mit Siegel_
- **I-0211** E-0378 Josan im Tagesbericht (Auftragsbuch → Zeilen am Abend vorgeschlagen) —(schlägt am Abend Zeilen vor (Erledigt / Geplant), nie ohne Geste ; Abend)→ E-0382 Lern-Vorschlag Tagesbericht G3 (Text 3 Tage / 28 wiederholt → feste Au · [TEIL] · josan.js · _Lichtfluss_
- **I-0212** E-0379 Dauerauftrag (Server alle 15 Min. vorbereitet, ‚wartet auf Ja‘ ; Zeile —(vorbereitet bei Fälligkeit (15 Min.) → ‚wartet_auf_ja‘ → Konto Ja/Nein ; Fälligkeit)→ E-0574 Eine Hand: HAND_NOETIG_SAMMEL = 3 (Etappe läuft auf dem gemeinsamen Ja · [OK] · 20261112420400 · _Wecker_
- **I-0213** E-0371 Vorgang (vom Motor verfolgte Etappe) —(geschlossene Vorgänge → echte Dauern ; Schluss)→ E-0431 Messung des Netzes (echte Dauer je Etappe/Funktion, Anteil pünktlich, · [OK] · 20261203000100 · _Lichtfluss_
- **I-0214** E-0431 Messung des Netzes (echte Dauer je Etappe/Funktion, Anteil pünktlich, —(Median ≥ 5 Fälle → Entwurf Frist / Stufen / verschiebbare Etappe ; —)→ E-0383 ‚Das Netz lernt‘ (Frist = Median ≥ 5 Fälle, Eskalationsstufen, verschi · [TEIL] · zwillingLernen.js · _Lichtfluss_
- **I-0215** E-0383 ‚Das Netz lernt‘ (Frist = Median ≥ 5 Fälle, Eskalationsstufen, verschi —(Entwurf → Steuerung (nie allein) ; —)→ E-0400 Steuerung (Zentrale): Entwurf + Motiv → Simulieren (4 Wochen) → Überne · [TEIL] · zwillingLernen.js · _Lichtfluss_
- **I-0216** E-0382 Lern-Vorschlag Tagesbericht G3 (Text 3 Tage / 28 wiederholt → feste Au —(Vorschlag → annehmen → neue feste Aufgabe der Funktion ; 3 T / 28)→ E-0452 Geschäftsführung (chefin) + E-0242 Aufgaben (offen, 28.11 ; 6 mit Ende ; ‚geteilt‘ wenn 2+ Funktionen) · [TEIL] · lernen.js · _Lichtfluss_
- **I-0217** E-0427 simuliereSignal (datierte Kaskade, Tiefe 6, ausfall, unter, kapazitaet —(Signal + Datum → datierte Kaskade (Abläufe, Etappen, Last, Ende, Blockaden, Kreise) ; Frage)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · ablaufNetz.js:196 · _Geisterzug_
- **I-0218** E-0428 ausfallWirkung (fehlt die Funktion: blockierende Etappe je Ablauf + An —(Funktion fehlt → Abläufe blockiert bei Etappe i + Anzahl dahinter ; Frage)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) · [OK] · ablaufNetz.js:329 · _Linie erstarrt_
- **I-0219** E-0419 netzPruefen —(Befunde: 3 Abläufe ohne Gleis, Etappe ohne Signal, Kreislauf (keiner) ; Prüfung)→ E-0368 3 Abläufe ohne Eingangsgleis: altfall_klaerung, ausschreibung_angebot, · [OK] · ablaufNetz.js:83 · _Lichtfluss_
- **I-0221** E-0432 Q3 Netz-Wirkung (Vorschlag in Schicht-Stunden gemessen, sonst ‚nicht m —(Vorschlag des Netzes in Schicht-Stunden gemessen (sonst ‚nicht messbar‘) → Optionen ; —)→ E-0026 Regler (der Zwilling: ordnet Abweichungen, rechnet Optionen, schlägt H · [TEIL] · 20261213730600 · _Lichtfluss_
- **I-0222** E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) —(Zuordnung Ablauf → Glied / Bedingung (VORSCHLAG, von der Inhaberin zu bestätigen ; Fahrt und System ohne eigenen Ablauf) ; —)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) + E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) + E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) + E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) + E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) + E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) · [P] · listen.json#rattachement ; P §5 · _Zuglinie unter der Gare, transparent_
- **I-0223** E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) —(Regelsignale speisen die Bedingungen (System ← keine) ; —)→ E-0129 Person in Regel (Verwaltung) + E-0130 Person eingewiesen (QM) + E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) + E-0133 Unterkunft (Unterkunft) + E-0134 Material (Materialwirtschaft) + E-0135 Kraftstoff (Kraftstoff) · [OK] · daten.json#bedingungen · _Lichtfluss_
- **I-0224** E-0369 Dossier (funktion_folge) = Zug: laeuft · wartet · ueberfaellig · erled —(echter Ablauf vs Modell, ‚Warum?‘ → Ablauf-Kontrolle ; —)→ E-0848 Z14 · Ablauf-Kontrolle (Schritt übersprungen, verspätet, Titular ohne · [OK] · etape6/kontrolle.js ; 20261213080000 · _Inspektor am Zug_
- **I-0226** E-0415 Benachbarte Crons: zwilling-kette-woche-mahnen (6:23 Werktage), smart- —(zwilling-kette-woche-mahnen (6:23 Werktage) ; Cron)→ E-0455 Einsatzleitung (einsatzleiter) + E-0458 LN-Management (lnb) · [TEIL] · 20261213650300 · _Kleine Glocke_
*Katalog → Profile (Verteilung)*
- **I-0231** E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) + E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, —(Modell / Kettenschritt (modell, kette#n) → Zeile → Profil der Etappe ; —)→ E-0543 Anker (zwilling_anker): 46 Regeln · 53 Modelle · 36 Ketten-Schritte (+ · [OK] · zwilling_meine_ablaeufe ; zwilling_hp_schritt_profil · _Lichtfluss_
*Abwesenheit → Vertretung / Träger*
- **I-0255** E-0239 Titular (haupt) einer Funktion —(alle Konten abwesend → Profil ‚abwesend‘ (tagesbericht_fenster) ; Tag)→ E-0471 Profil-Zustände: abwesend · vertreten durch X · ohne Vertretung · ohne · [OK] · zwilling_konto_abwesend :140-155 · _Stellwerk dunkel_
*Autonomie → wer handelt*
- **I-0290** E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 —(übersetzt 1/2/4/4 ; —)→ E-0569 Netz 0–3 → eine Skala: 0 Aus → 1 · 1 Vorschlagen → 2 · 2 Auto mit Eins · [OK] · zwilling_autonomie_einheitlich · _Lichtfluss_
- **I-0297** E-0430 reglerSimulation(Schnell) —(Element auf Stufe 2/3: simuliert (4 echte Wochen) → eingeschaltet ; —)→ E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [OK] · N §13.1 · _Lichtfluss_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0335** E-0435 NetzLeitstand (Ampeln, 4 Motive, 5 Ebenen, Messungen 90 T) + Cockpit/P —(zwei Leitstände nebeneinander (Netz und Zwilling) ; —)→ E-0092 Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) · [TEIL] · inv. 6 B8 · _Passerelle_
*Signal → Funktion (Register)*
- **I-0563** E-0245 Signal schicht_problem → einsatzleitung · ‚Baustelle verfolgen‘ [file, —(Signal schicht_problem landet bei der Funktion als Aufgabe ‚Baustelle verfolgen‘ ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0564** E-0246 Signal ln_fehlt → ln_ausgang · ‚LN-Anforderungen senden und anmahnen‘ —(Signal ln_fehlt landet bei der Funktion als Aufgabe ‚LN-Anforderungen senden und anmahnen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0565** E-0247 Signal ln_abgelehnt → ln_ausgang · ‚LN pflegen‘ [file, zugeordnet] —(Signal ln_abgelehnt landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0566** E-0248 Signal schicht_unbestaetigt → einsatzleitung · ‚Wochenplan senden und —(Signal schicht_unbestaetigt landet bei der Funktion als Aufgabe ‚Wochenplan senden und Bestätigungen nachhalten‘ ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0567** E-0249 Signal kraftstoff_offen → tank_ln · ‚Tankanfragen bearbeiten und freig —(Signal kraftstoff_offen landet bei der Funktion als Aufgabe ‚Tankanfragen bearbeiten und freigeben‘ ; Regel trifft)→ E-0232 Funktion tank_ln (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0568** E-0250 Signal beleg_fehlt → tank_ln · ‚Fehlende Belege anmahnen und Belegverl —(Signal beleg_fehlt landet bei der Funktion als Aufgabe ‚Fehlende Belege anmahnen und Belegverlust erfassen‘ ; Regel trifft)→ E-0232 Funktion tank_ln (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0569** E-0251 Signal ma_nicht_planbar → verwaltung · ‚Ablauf von Nachweisen überwach —(Signal ma_nicht_planbar landet bei der Funktion als Aufgabe ‚Ablauf von Nachweisen überwachen und Dokumente anfordern‘ ; Regel trifft)→ E-0225 Funktion verwaltung (Abteilung verwaltung) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0570** E-0253 Signal einweisung_fehlt → einsatzleitung [file, ohne_aufgabe] —(Signal einweisung_fehlt landet bei der Funktion ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [TEIL] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0571** E-0254 Signal kontrolle_offen → verwaltung [file, ohne_aufgabe] —(Signal kontrolle_offen landet bei der Funktion ; Regel trifft)→ E-0225 Funktion verwaltung (Abteilung verwaltung) · [TEIL] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0572** E-0256 Signal material_nicht_bereit → material_logistik · ‚Nicht erhalten, Ve —(Signal material_nicht_bereit landet bei der Funktion als Aufgabe ‚Nicht erhalten, Verlust und Defekt bearbeiten‘ ; Regel trifft)→ E-0234 Funktion material_logistik (Abteilung material) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0573** E-0257 Signal unterkunft_fehlt → rechnung_unterkunft · ‚Unterkünfte suchen un —(Signal unterkunft_fehlt landet bei der Funktion als Aufgabe ‚Unterkünfte suchen und buchen‘ ; Regel trifft)→ E-0228 Funktion rechnung_unterkunft (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0574** E-0259 Signal fahrt_nach_planaenderung → einsatzleitung · ‚Fahrgemeinschaften —(Signal fahrt_nach_planaenderung landet bei der Funktion als Aufgabe ‚Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen‘ ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0575** E-0263 Signal ln_scan_ohne_zuordnung → ln_ausgang · ‚LN pflegen‘ [file, zugeo —(Signal ln_scan_ohne_zuordnung landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0576** E-0264 Signal ln_freigabe_ohne_empfaenger → ln_ausgang · ‚LN pflegen‘ [file, —(Signal ln_freigabe_ohne_empfaenger landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0577** E-0265 Signal ln_unterschrift_fehlt → ln_ausgang · ‚LN pflegen‘ [file, zugeor —(Signal ln_unterschrift_fehlt landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0578** E-0266 Signal ln_ruecklauf_zu_pruefen → ln_ausgang · ‚LN pflegen‘ [file, zuge —(Signal ln_ruecklauf_zu_pruefen landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0579** E-0267 Signal ln_zuordnung_abweichung → ln_ausgang · ‚LN pflegen‘ [file, zuge —(Signal ln_zuordnung_abweichung landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0580** E-0268 Signal pflicht_vor_einsatz → verwaltung · ‚Ablauf von Nachweisen überw —(Signal pflicht_vor_einsatz landet bei der Funktion als Aufgabe ‚Ablauf von Nachweisen überwachen und Dokumente anfordern‘ ; Regel trifft)→ E-0225 Funktion verwaltung (Abteilung verwaltung) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0581** E-0269 Signal ln_korrektur_angefordert → ln_ausgang · ‚LN pflegen‘ [file, zug —(Signal ln_korrektur_angefordert landet bei der Funktion als Aufgabe ‚LN pflegen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0582** E-0270 Signal nachweis_laeuft_ab → verwaltung · ‚Ablauf von Nachweisen überwa —(Signal nachweis_laeuft_ab landet bei der Funktion als Aufgabe ‚Ablauf von Nachweisen überwachen und Dokumente anfordern‘ ; Regel trifft)→ E-0225 Funktion verwaltung (Abteilung verwaltung) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0583** E-0271 Signal fahrzeug_tuev_laeuft_ab → lager_fuhrpark · ‚Fuhrpark —(Signal fahrzeug_tuev_laeuft_ab landet bei der Funktion als Aufgabe ‚Fuhrpark — Anmeldung, TÜV, Wartung‘ ; Regel trifft)→ E-0227 Funktion lager_fuhrpark (Abteilung material) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0584** E-0272 Signal fuehrerschein_laeuft_ab → fuhrpark_uebergabe · ‚Führerscheine d —(Signal fuehrerschein_laeuft_ab landet bei der Funktion als Aufgabe ‚Führerscheine der Fahrer kontrollieren‘ ; Regel trifft)→ E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0585** E-0273 Signal material_rueckgabe_ueberfaellig → material_logistik · ‚Ausgabe —(Signal material_rueckgabe_ueberfaellig landet bei der Funktion als Aufgabe ‚Ausgabe & Rücknahme Baustellen‘ ; Regel trifft)→ E-0234 Funktion material_logistik (Abteilung material) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0586** E-0275 Signal nk_wirksamkeit_offen → qm · ‚Nichtkonformitäten bewerten und Ma —(Signal nk_wirksamkeit_offen landet bei der Funktion als Aufgabe ‚Nichtkonformitäten bewerten und Maßnahmen verfolgen‘ ; Regel trifft)→ E-0229 Funktion qm (Abteilung qm) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0587** E-0276 Signal nk_frist_ueberschritten → qm · ‚Nichtkonformitäten bewerten und —(Signal nk_frist_ueberschritten landet bei der Funktion als Aufgabe ‚Nichtkonformitäten bewerten und Maßnahmen verfolgen‘ ; Regel trifft)→ E-0229 Funktion qm (Abteilung qm) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0588** E-0277 Signal dokument_auffaelligkeit → verwaltung [file, ohne_aufgabe] —(Signal dokument_auffaelligkeit landet bei der Funktion ; Regel trifft)→ E-0225 Funktion verwaltung (Abteilung verwaltung) · [TEIL] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0589** E-0279 Signal nk_bewertung_offen → qm · ‚Nichtkonformitäten bewerten und Maßn —(Signal nk_bewertung_offen landet bei der Funktion als Aufgabe ‚Nichtkonformitäten bewerten und Maßnahmen verfolgen‘ ; Regel trifft)→ E-0229 Funktion qm (Abteilung qm) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0590** E-0280 Signal anforderung_ueberfaellig_bestaetigung → einsatzleitung · ‚Woche —(Signal anforderung_ueberfaellig_bestaetigung landet bei der Funktion als Aufgabe ‚Wochenplan senden und Bestätigungen nachhalten‘ ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0591** E-0281 Signal anforderung_ueberfaellig_ln → ln_ausgang · ‚LN-Anforderungen se —(Signal anforderung_ueberfaellig_ln landet bei der Funktion als Aufgabe ‚LN-Anforderungen senden und anmahnen‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0592** E-0282 Signal anforderung_ueberfaellig_kraftstoff → tank_ln · ‚Fehlende Beleg —(Signal anforderung_ueberfaellig_kraftstoff landet bei der Funktion als Aufgabe ‚Fehlende Belege anmahnen und Belegverlust erfassen‘ ; Regel trifft)→ E-0232 Funktion tank_ln (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0593** E-0283 Signal anforderung_ueberfaellig_verfuegbarkeit → einsatzleitung [c2, o —(Signal anforderung_ueberfaellig_verfuegbarkeit landet bei der Funktion ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [TEIL] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0594** E-0284 Signal anforderung_ueberfaellig_anschlaege → einsatzleitung [c2, ohne_ —(Signal anforderung_ueberfaellig_anschlaege landet bei der Funktion ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [TEIL] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0595** E-0285 Signal anforderung_ueberfaellig_checkliste → sicherung · ‚Baustellench —(Signal anforderung_ueberfaellig_checkliste landet bei der Funktion als Aufgabe ‚Baustellencheck‘ ; Regel trifft)→ E-0231 Funktion sicherung (Abteilung einsatzleiter) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0596** E-0286 Signal tausch_offen → einsatzleitung · ‚Abwesenheiten und Ersatz einpl —(Signal tausch_offen landet bei der Funktion als Aufgabe ‚Abwesenheiten und Ersatz einplanen‘ ; Regel trifft)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0597** E-0287 Signal lv_alarm → rechnungswesen · ‚Nachträge erfassen, prüfen und bei —(Signal lv_alarm landet bei der Funktion als Aufgabe ‚Nachträge erfassen, prüfen und beim Kunden einreichen‘ ; Regel trifft)→ E-0230 Funktion rechnungswesen (Abteilung projektmanager) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0598** E-0288 Signal bestand_niedrig → material_logistik · ‚Lagerbestand verfolgen‘ —(Signal bestand_niedrig landet bei der Funktion als Aufgabe ‚Lagerbestand verfolgen‘ ; Regel trifft)→ E-0234 Funktion material_logistik (Abteilung material) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0599** E-0289 Signal fahrzeug_bedarf → fuhrpark_uebergabe · ‚Fahrzeugbedarf aus dem —(Signal fahrzeug_bedarf landet bei der Funktion als Aufgabe ‚Fahrzeugbedarf aus dem Wochenplan decken‘ ; Regel trifft)→ E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
- **I-0600** E-0290 Signal rechnung_fehlt → ln_ausgang · ‚Rechnung der Baustelle im Plan b —(Signal rechnung_fehlt landet bei der Funktion als Aufgabe ‚Rechnung der Baustelle im Plan bestätigen (RE-Haken)‘ ; Regel trifft)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · netzKern.gen.json#register · _Licht steigt zum Turm, Kabel zur Gare_
*Ablauf → Funktionen (Schritte)*
- **I-0601** E-0308 Ablauf abwesenheit_ersatz —(1:verwaltung(1 WT) → 2:verwaltung(1 WT) → 3:einsatzleitung(1 WT) → 4:personal_lohn(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0224 Funktion personal_lohn (Abteilung lohn) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0602** E-0308 Ablauf abwesenheit_ersatz —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0603** E-0309 Ablauf altfall_klaerung —(1:projekt_altlasten_steuer(5 WT) → 2:projekt_altlasten_steuer(5 WT) → 3:projekt_altlasten_steuer(10 WT) ; Schritt n erledigt → Schritt n+1)→ E-0236 Funktion projekt_altlasten_steuer (ohne Abteilung) · [TEIL] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0604** E-0309 Ablauf altfall_klaerung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0605** E-0310 Ablauf arbeitsunfall —(1:einsatzleitung(0 WT) → 2:sicherung(1 WT) → 3:verwaltung(3 WT) → 4:qm(3 WT) → 5:personal_lohn(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0231 Funktion sicherung (Abteilung einsatzleiter) + E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0229 Funktion qm (Abteilung qm) + E-0224 Funktion personal_lohn (Abteilung lohn) · [!] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0606** E-0310 Ablauf arbeitsunfall —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0607** E-0311 Ablauf audit_probe —(1:ln_ausgang(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0608** E-0311 Ablauf audit_probe —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0609** E-0312 Ablauf auslagen —(1:verwaltung(1 WT) → 2:einsatzleitung(2 WT) → 3:personal_lohn(3 WT) → 4:bilanz_eingang(2 WT) → 5:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0224 Funktion personal_lohn (Abteilung lohn) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0610** E-0312 Ablauf auslagen —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0129 Person in Regel (Verwaltung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0611** E-0313 Ablauf ausschreibung_angebot —(1:ausschreibung_qm(2 WT) → 2:rechnungswesen(3 WT) → 3:sicherung(3 WT) → 4:rechnungswesen(3 WT) → 5:ausschreibung_qm(2 WT) → 6:ausschreibung_qm(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0237 Funktion ausschreibung_qm (ohne Abteilung) + E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0231 Funktion sicherung (Abteilung einsatzleiter) · [TEIL] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0612** E-0313 Ablauf ausschreibung_angebot —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0613** E-0314 Ablauf austritt —(1:personal_lohn(2 WT) → 2:einsatzleitung(1 WT) → 3:fuhrpark_uebergabe(2 WT) → 4:material_logistik(2 WT) → 5:rechnung_unterkunft(3 WT) → 6:tank_ln(3 WT) → 7:verwaltung(5 WT) → 8:personal_lohn(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0224 Funktion personal_lohn (Abteilung lohn) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0234 Funktion material_logistik (Abteilung material) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0232 Funktion tank_ln (Abteilung lnb) + E-0225 Funktion verwaltung (Abteilung verwaltung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0614** E-0314 Ablauf austritt —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0129 Person in Regel (Verwaltung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0615** E-0315 Ablauf baustellenende —(1:einsatzleitung(1 WT) → 2:fuhrpark_uebergabe(1 WT) → 3:rechnung_unterkunft(3 WT) → 4:qm(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0229 Funktion qm (Abteilung qm) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0616** E-0315 Ablauf baustellenende —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0617** E-0316 Ablauf eingangsrechnung —(1:bilanz_eingang(2 WT) → 2:steuer(2 WT) → 3:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0226 Funktion steuer (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0618** E-0316 Ablauf eingangsrechnung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0619** E-0317 Ablauf einsatz_zur_rechnung —(1:einsatzleitung(1 WT) → 2:ln_ausgang(1 WT) → 3:tank_ln(2 WT) → 4:rechnungswesen(2 WT) → 5:rechnung_unterkunft(1 WT) → 6:ln_ausgang(1 WT) → 7:buchhaltung(2 WT) → 8:steuer(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0222 Funktion ln_ausgang (Abteilung lnb) + E-0232 Funktion tank_ln (Abteilung lnb) + E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0221 Funktion buchhaltung (Abteilung master) + E-0226 Funktion steuer (Abteilung verwaltung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0620** E-0317 Ablauf einsatz_zur_rechnung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0621** E-0318 Ablauf fahrgemeinschaft_ausfall —(1:einsatzleitung(0 WT) → 2:fuhrpark_uebergabe(0 WT) → 3:tank_ln(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0232 Funktion tank_ln (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0622** E-0318 Ablauf fahrgemeinschaft_ausfall —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0623** E-0319 Ablauf fahrzeug —(1:lager_fuhrpark(5 WT) → 2:verwaltung(3 WT) → 3:einsatzleitung(1 WT) → 4:fuhrpark_uebergabe(2 WT) → 5:bilanz_eingang(2 WT) → 6:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0227 Funktion lager_fuhrpark (Abteilung material) + E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0624** E-0319 Ablauf fahrzeug —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0131 Fahrzeug und Fahrer (Fuhrpark) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0625** E-0320 Ablauf fahrzeug_nehmen —(1:fuhrpark_uebergabe(0 WT) → 2:fuhrpark_uebergabe(1 WT) → 3:einsatzleitung(1 WT) → 4:tank_ln(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0232 Funktion tank_ln (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0626** E-0320 Ablauf fahrzeug_nehmen —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0131 Fahrzeug und Fahrer (Fuhrpark) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0627** E-0321 Ablauf fahrzeug_rueckgabe —(1:fuhrpark_uebergabe(1 WT) → 2:tank_ln(2 WT) → 3:einsatzleitung(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0232 Funktion tank_ln (Abteilung lnb) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0628** E-0321 Ablauf fahrzeug_rueckgabe —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0131 Fahrzeug und Fahrer (Fuhrpark) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0629** E-0322 Ablauf fahrzeug_schaden —(1:fuhrpark_uebergabe(0 WT) → 2:einsatzleitung(0 WT) → 3:lager_fuhrpark(3 WT) → 4:fuhrpark_uebergabe(3 WT) → 5:personal_lohn(5 WT) → 6:bilanz_eingang(2 WT) → 7:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0227 Funktion lager_fuhrpark (Abteilung material) + E-0224 Funktion personal_lohn (Abteilung lohn) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0630** E-0322 Ablauf fahrzeug_schaden —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0131 Fahrzeug und Fahrer (Fuhrpark) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0631** E-0323 Ablauf fuehrerschein_kontrolle —(1:fuhrpark_uebergabe(2 WT) → 2:verwaltung(3 WT) → 3:einsatzleitung(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0632** E-0323 Ablauf fuehrerschein_kontrolle —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0131 Fahrzeug und Fahrer (Fuhrpark) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0633** E-0324 Ablauf jahresabschluss —(1:material_logistik(5 WT) → 2:lager_fuhrpark(5 WT) → 3:bilanz_eingang(10 WT) → 4:buchhaltung(10 WT) → 5:steuer(15 WT) → 6:projekt_altlasten_steuer(10 WT) ; Schritt n erledigt → Schritt n+1)→ E-0234 Funktion material_logistik (Abteilung material) + E-0227 Funktion lager_fuhrpark (Abteilung material) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) + E-0226 Funktion steuer (Abteilung verwaltung) + E-0236 Funktion projekt_altlasten_steuer (ohne Abteilung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0634** E-0324 Ablauf jahresabschluss —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0635** E-0325 Ablauf ln_anforderung —(1:ln_ausgang(0 WT) → 2:ln_ausgang(2 WT) → 3:tank_ln(1 WT) → 4:einsatzleitung(2 WT) → 5:tank_ln(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0222 Funktion ln_ausgang (Abteilung lnb) + E-0232 Funktion tank_ln (Abteilung lnb) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0636** E-0325 Ablauf ln_anforderung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0637** E-0326 Ablauf material_qr —(1:material_logistik(1 WT) → 2:material_logistik(1 WT) → 3:lager_fuhrpark(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0234 Funktion material_logistik (Abteilung material) + E-0227 Funktion lager_fuhrpark (Abteilung material) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0638** E-0326 Ablauf material_qr —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0134 Material (Materialwirtschaft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0639** E-0327 Ablauf material_verlust —(1:material_logistik(0 WT) → 2:einsatzleitung(1 WT) → 3:material_logistik(2 WT) → 4:personal_lohn(3 WT) → 5:qm(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0234 Funktion material_logistik (Abteilung material) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0224 Funktion personal_lohn (Abteilung lohn) + E-0229 Funktion qm (Abteilung qm) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0640** E-0327 Ablauf material_verlust —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0134 Material (Materialwirtschaft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0641** E-0328 Ablauf materialbestellung —(1:material_logistik(1 WT) → 2:qm(2 WT) → 3:lager_fuhrpark(2 WT) → 4:bilanz_eingang(2 WT) → 5:steuer(2 WT) → 6:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0234 Funktion material_logistik (Abteilung material) + E-0229 Funktion qm (Abteilung qm) + E-0227 Funktion lager_fuhrpark (Abteilung material) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0226 Funktion steuer (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0642** E-0328 Ablauf materialbestellung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0134 Material (Materialwirtschaft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0643** E-0329 Ablauf mietmaterial —(1:einsatzleitung(1 WT) → 2:material_logistik(2 WT) → 3:lager_fuhrpark(5 WT) → 4:material_logistik(1 WT) → 5:bilanz_eingang(2 WT) → 6:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0234 Funktion material_logistik (Abteilung material) + E-0227 Funktion lager_fuhrpark (Abteilung material) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0644** E-0329 Ablauf mietmaterial —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0134 Material (Materialwirtschaft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0645** E-0330 Ablauf mitarbeitergespraech —(1:verwaltung(2 WT) → 2:einsatzleitung(1 WT) → 3:verwaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0646** E-0330 Ablauf mitarbeitergespraech —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0129 Person in Regel (Verwaltung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0647** E-0331 Ablauf monatsabschluss_lohn —(1:einsatzleitung(2 WT) → 2:ln_ausgang(2 WT) → 3:tank_ln(2 WT) → 4:personal_lohn(3 WT) → 5:personal_lohn(3 WT) → 6:buchhaltung(2 WT) → 7:steuer(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0222 Funktion ln_ausgang (Abteilung lnb) + E-0232 Funktion tank_ln (Abteilung lnb) + E-0224 Funktion personal_lohn (Abteilung lohn) + E-0221 Funktion buchhaltung (Abteilung master) + E-0226 Funktion steuer (Abteilung verwaltung) · [G] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0648** E-0331 Ablauf monatsabschluss_lohn —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0649** E-0332 Ablauf nachtrag —(1:einsatzleitung(1 WT) → 2:rechnungswesen(2 WT) → 3:ln_ausgang(2 WT) → 4:rechnungswesen(2 WT) → 5:rechnungswesen(10 WT) → 6:rechnung_unterkunft(10 WT) → 7:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0222 Funktion ln_ausgang (Abteilung lnb) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0650** E-0332 Ablauf nachtrag —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0651** E-0333 Ablauf nachweis_ablauf —(1:verwaltung(2 WT) → 2:einsatzleitung(1 WT) → 3:verwaltung(2 WT) → 4:qm(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0229 Funktion qm (Abteilung qm) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0652** E-0333 Ablauf nachweis_ablauf —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0129 Person in Regel (Verwaltung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0653** E-0334 Ablauf neue_baustelle —(1:rechnungswesen(2 WT) → 2:sicherung(3 WT) → 3:fuhrpark_uebergabe(1 WT) → 4:rechnung_unterkunft(3 WT) → 5:qm(1 WT) → 6:einsatzleitung(1 WT) → 7:ausschreibung_qm(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0231 Funktion sicherung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0229 Funktion qm (Abteilung qm) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0237 Funktion ausschreibung_qm (ohne Abteilung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0654** E-0334 Ablauf neue_baustelle —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0655** E-0335 Ablauf neueinstellung —(1:personal_lohn(2 WT) → 2:verwaltung(2 WT) → 3:personal_lohn(2 WT) → 4:material_logistik(1 WT) → 5:rechnung_unterkunft(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0224 Funktion personal_lohn (Abteilung lohn) + E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0234 Funktion material_logistik (Abteilung material) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0656** E-0335 Ablauf neueinstellung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0129 Person in Regel (Verwaltung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0657** E-0336 Ablauf nichtkonformitaet —(1:qm(1 WT) → 2:einsatzleitung(3 WT) → 3:sicherung(3 WT) → 4:qm(2 WT) → 5:ausschreibung_qm(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0229 Funktion qm (Abteilung qm) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0231 Funktion sicherung (Abteilung einsatzleiter) + E-0237 Funktion ausschreibung_qm (ohne Abteilung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0658** E-0336 Ablauf nichtkonformitaet —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0130 Person eingewiesen (QM) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0659** E-0337 Ablauf problem_baustelle —(1:einsatzleitung(0 WT) → 2:sicherung(1 WT) → 3:einsatzleitung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0231 Funktion sicherung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0660** E-0337 Ablauf problem_baustelle —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0661** E-0338 Ablauf projekt_controlling —(1:rechnungswesen(2 WT) → 2:einsatzleitung(2 WT) → 3:buchhaltung(3 WT) → 4:rechnungswesen(2 WT) → 5:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0662** E-0338 Ablauf projekt_controlling —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0663** E-0339 Ablauf projekt_wochenstatus —(1:projekt_altlasten_steuer(2 WT) → 2:rechnungswesen(2 WT) → 3:projekt_altlasten_steuer(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0236 Funktion projekt_altlasten_steuer (ohne Abteilung) + E-0230 Funktion rechnungswesen (Abteilung projektmanager) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0664** E-0339 Ablauf projekt_wochenstatus —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0665** E-0340 Ablauf prozess_verbesserung —(1:qm(3 WT) → 2:buchhaltung(5 WT) → 3:qm(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0229 Funktion qm (Abteilung qm) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0666** E-0340 Ablauf prozess_verbesserung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0130 Person eingewiesen (QM) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0667** E-0341 Ablauf qm_jahresbewertung —(1:ausschreibung_qm(10 WT) → 2:qm(5 WT) → 3:ausschreibung_qm(5 WT) → 4:qm(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0237 Funktion ausschreibung_qm (ohne Abteilung) + E-0229 Funktion qm (Abteilung qm) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0668** E-0341 Ablauf qm_jahresbewertung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0130 Person eingewiesen (QM) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0669** E-0342 Ablauf qualitaet_baustelle —(1:qm(2 WT) → 2:sicherung(2 WT) → 3:einsatzleitung(3 WT) → 4:verwaltung(3 WT) → 5:qm(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0229 Funktion qm (Abteilung qm) + E-0231 Funktion sicherung (Abteilung einsatzleiter) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0225 Funktion verwaltung (Abteilung verwaltung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0670** E-0342 Ablauf qualitaet_baustelle —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0671** E-0343 Ablauf rechnung_verfolgung —(1:buchhaltung(1 WT) → 2:rechnungswesen(2 WT) → 3:ln_ausgang(2 WT) → 4:buchhaltung(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0221 Funktion buchhaltung (Abteilung master) + E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0672** E-0343 Ablauf rechnung_verfolgung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0673** E-0344 Ablauf schicht_tausch —(1:einsatzleitung(1 WT) → 2:fuhrpark_uebergabe(1 WT) → 3:rechnung_unterkunft(1 WT) → 4:ln_ausgang(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0674** E-0344 Ablauf schicht_tausch —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0675** E-0345 Ablauf sicherungsplan —(1:sicherung(3 WT) → 2:einsatzleitung(2 WT) → 3:sicherung(5 WT) → 4:einsatzleitung(1 WT) → 5:qm(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0231 Funktion sicherung (Abteilung einsatzleiter) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0229 Funktion qm (Abteilung qm) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0676** E-0345 Ablauf sicherungsplan —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0677** E-0346 Ablauf steuer_finanzamt —(1:projekt_altlasten_steuer(1 WT) → 2:buchhaltung(3 WT) → 3:projekt_altlasten_steuer(5 WT) → 4:projekt_altlasten_steuer(3 WT) → 5:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0236 Funktion projekt_altlasten_steuer (ohne Abteilung) + E-0221 Funktion buchhaltung (Abteilung master) · [TEIL] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0678** E-0346 Ablauf steuer_finanzamt —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0679** E-0347 Ablauf storno_ausgangsrechnung —(1:rechnungswesen(1 WT) → 2:rechnung_unterkunft(1 WT) → 3:ln_ausgang(1 WT) → 4:rechnung_unterkunft(2 WT) → 5:buchhaltung(2 WT) → 6:steuer(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0230 Funktion rechnungswesen (Abteilung projektmanager) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0222 Funktion ln_ausgang (Abteilung lnb) + E-0221 Funktion buchhaltung (Abteilung master) + E-0226 Funktion steuer (Abteilung verwaltung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0680** E-0347 Ablauf storno_ausgangsrechnung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0681** E-0348 Ablauf strafzettel —(1:verwaltung(1 WT) → 2:fuhrpark_uebergabe(2 WT) → 3:einsatzleitung(1 WT) → 4:verwaltung(3 WT) → 5:personal_lohn(3 WT) → 6:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0224 Funktion personal_lohn (Abteilung lohn) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0682** E-0348 Ablauf strafzettel —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0129 Person in Regel (Verwaltung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0683** E-0349 Ablauf tank_beleg_fehlt —(1:tank_ln(2 WT) → 2:einsatzleitung(2 WT) → 3:tank_ln(3 WT) → 4:personal_lohn(3 WT) → 5:buchhaltung(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0232 Funktion tank_ln (Abteilung lnb) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0224 Funktion personal_lohn (Abteilung lohn) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0684** E-0349 Ablauf tank_beleg_fehlt —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0135 Kraftstoff (Kraftstoff) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0685** E-0350 Ablauf tank_kontrolle —(1:tank_ln(3 WT) → 2:fuhrpark_uebergabe(2 WT) → 3:tank_ln(2 WT) → 4:einsatzleitung(2 WT) → 5:buchhaltung(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0232 Funktion tank_ln (Abteilung lnb) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0686** E-0350 Ablauf tank_kontrolle —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0135 Kraftstoff (Kraftstoff) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0687** E-0351 Ablauf tankbeleg —(1:tank_ln(0 WT) → 2:tank_ln(2 WT) → 3:bilanz_eingang(2 WT) → 4:buchhaltung(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0232 Funktion tank_ln (Abteilung lnb) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0688** E-0351 Ablauf tankbeleg —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0135 Kraftstoff (Kraftstoff) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0689** E-0352 Ablauf unterkunft —(1:einsatzleitung(1 WT) → 2:tank_ln(1 WT) → 3:rechnung_unterkunft(3 WT) → 4:rechnung_unterkunft(2 WT) → 5:rechnung_unterkunft(1 WT) → 6:einsatzleitung(1 WT) → 7:bilanz_eingang(2 WT) → 8:buchhaltung(2 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0232 Funktion tank_ln (Abteilung lnb) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0690** E-0352 Ablauf unterkunft —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0133 Unterkunft (Unterkunft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0691** E-0353 Ablauf unterkunft_auszug —(1:rechnung_unterkunft(2 WT) → 2:rechnung_unterkunft(2 WT) → 3:rechnung_unterkunft(5 WT) → 4:bilanz_eingang(2 WT) → 5:buchhaltung(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0692** E-0353 Ablauf unterkunft_auszug —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0133 Unterkunft (Unterkunft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0693** E-0354 Ablauf unterkunft_einzug —(1:rechnung_unterkunft(1 WT) → 2:rechnung_unterkunft(1 WT) → 3:einsatzleitung(1 WT) ; Schritt n erledigt → Schritt n+1)→ E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0694** E-0354 Ablauf unterkunft_einzug —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0133 Unterkunft (Unterkunft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0695** E-0355 Ablauf unterkunft_problem —(1:rechnung_unterkunft(1 WT) → 2:einsatzleitung(1 WT) → 3:verwaltung(2 WT) → 4:rechnung_unterkunft(3 WT) → 5:personal_lohn(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0224 Funktion personal_lohn (Abteilung lohn) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0696** E-0355 Ablauf unterkunft_problem —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0133 Unterkunft (Unterkunft) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0697** E-0356 Ablauf unterweisung_schulung —(1:qm(3 WT) → 2:verwaltung(3 WT) → 3:einsatzleitung(2 WT) → 4:verwaltung(3 WT) → 5:qm(5 WT) ; Schritt n erledigt → Schritt n+1)→ E-0229 Funktion qm (Abteilung qm) + E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0698** E-0356 Ablauf unterweisung_schulung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0130 Person eingewiesen (QM) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0699** E-0357 Ablauf urlaub_antrag —(1:verwaltung(1 WT) → 2:einsatzleitung(2 WT) → 3:verwaltung(1 WT) → 4:personal_lohn(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0225 Funktion verwaltung (Abteilung verwaltung) + E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0224 Funktion personal_lohn (Abteilung lohn) · [G] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0700** E-0357 Ablauf urlaub_antrag —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0701** E-0358 Ablauf ust_bwa —(1:tank_ln(2 WT) → 2:bilanz_eingang(3 WT) → 3:buchhaltung(3 WT) → 4:steuer(3 WT) ; Schritt n erledigt → Schritt n+1)→ E-0232 Funktion tank_ln (Abteilung lnb) + E-0233 Funktion bilanz_eingang (Abteilung verwaltung) + E-0221 Funktion buchhaltung (Abteilung master) + E-0226 Funktion steuer (Abteilung verwaltung) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0702** E-0358 Ablauf ust_bwa —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0703** E-0359 Ablauf vorschuss —(1:personal_lohn(1 WT) → 2:buchhaltung(2 WT) → 3:personal_lohn(10 WT) ; Schritt n erledigt → Schritt n+1)→ E-0224 Funktion personal_lohn (Abteilung lohn) + E-0221 Funktion buchhaltung (Abteilung master) · [G] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0704** E-0359 Ablauf vorschuss —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_
*Ablauf → Funktionen (Schritte)*
- **I-0705** E-0360 Ablauf wochenplan_bestaetigung —(1:einsatzleitung(1 WT) → 2:fuhrpark_uebergabe(1 WT) → 3:rechnung_unterkunft(1 WT) → 4:lager_fuhrpark(1 WT) → 5:ln_ausgang(0 WT) ; Schritt n erledigt → Schritt n+1)→ E-0223 Funktion einsatzleitung (Abteilung einsatzleiter) + E-0235 Funktion fuhrpark_uebergabe (Abteilung fuhrpark) + E-0228 Funktion rechnung_unterkunft (Abteilung lnb) + E-0227 Funktion lager_fuhrpark (Abteilung material) + E-0222 Funktion ln_ausgang (Abteilung lnb) · [OK] · katalogModelle-1204.gen.json · _Zug fährt Bahnsteig für Bahnsteig_
*Ablauf → Glied/Bedingung (Zuordnung P §5)*
- **I-0706** E-0360 Ablauf wochenplan_bestaetigung —(Ablauf speist dieses Glied / diese Bedingung ; Zuordnung (von der Inhaberin zu bestätigen))→ E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [TEIL] · P §5 ; listen.json#rattachement · _transparente Zuordnungslinie (geschätzt)_

## 7. Profile

Les 15 profils de bureau, plus Mitarbeiter, Sakra, Cockpit. Chacun a ses buts, ses leviers, sa charge et sa Vertretung. Dessin : les postes d'aiguillage (Stellwerke).

### Profile 15

- **E-0452** · Geschäftsführung (chefin) — trägt: Regler des Gesamtziels (über allem + Alarm direkt) · 275 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 275 (eig 36) · _Kontrollturm in der Mitte_ — Écran gfcockpit · Vertretung proposée → teamleiter · 4 objectifs · 5 leviers.
- **E-0453** · Teamleiter (teamleiter) — trägt: Organisation (Abläufe) · 170 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 170 (eig 33) · _Stellwerk an seiner Gare / Unterstation_ — Écran koord · Vertretung proposée → einsatzleiter · 3 objectifs · 5 leviers.
- **E-0454** · Administrator (master) — trägt: Bedingung System · 141 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 141 (eig 17) · _Stellwerk an seiner Gare / Unterstation_ — Écran datencenter · Vertretung proposée → chefin · 5 objectifs · 4 leviers.
- **E-0455** · Einsatzleitung (einsatzleiter) — trägt: Glieder 2 Geplant · 3 Bestätigt · 4 Durchgeführt · 264 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 264 (eig 43) · _Stellwerk an seiner Gare / Unterstation_ — Écran cockpit · Vertretung proposée → teamleiter · 5 objectifs · 5 leviers.
- **E-0456** · Lohnbuchhaltung (lohn) — trägt: Glied 6 Freigegeben · 190 · [G] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 190 (eig 40) · _Stellwerk an seiner Gare / Unterstation_ — Écran lohnauto · Vertretung proposée → chefin · 4 objectifs · 4 leviers.
- **E-0457** · Verwaltung (verwaltung) — trägt: Bedingung Person in Regel (Profil: ‚Person in Ordnung‘) · 148 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 148 (eig 10) · _Stellwerk an seiner Gare / Unterstation_ — Écran dokumente · Vertretung proposée → qm · 4 objectifs · 4 leviers.
- **E-0458** · LN-Management (lnb) — trägt: Glied 5 Nachgewiesen · 111 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 111 (eig 1) · _Stellwerk an seiner Gare / Unterstation_ — Écran ln · Vertretung proposée → projektmanager · 3 objectifs · 4 leviers.
- **E-0459** · Projektmanager (projektmanager) — trägt: Glieder 1 (Profil: ‚Bestellt‘) · 7 Bilanz · 70 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 70 (eig 1) · _Stellwerk an seiner Gare / Unterstation_ — Écran projekte · Vertretung proposée → lnb · 3 objectifs · 4 leviers.
- **E-0460** · Kraftstoff (kraftstoff) — trägt: Bedingung Kraftstoff (einziger Lexoffice-Link) · 100 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 100 (eig 0) · _Stellwerk an seiner Gare / Unterstation_ — Écran fuel · Vertretung proposée → fuhrpark · 3 objectifs · 4 leviers.
- **E-0461** · Fuhrpark (fuhrpark) — trägt: Bedingung Fahrzeug und Fahrer (+ Arbeitsunfälle) · 101 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 101 (eig 6) · _Stellwerk an seiner Gare / Unterstation_ — Écran fzliste · Vertretung proposée → kraftstoff · 3 objectifs · 4 leviers.
- **E-0462** · Materialwirtschaft (material) — trägt: Bedingung Material · 132 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 132 (eig 0) · _Stellwerk an seiner Gare / Unterstation_ — Écran material · Vertretung proposée → fuhrpark · 3 objectifs · 4 leviers.
- **E-0463** · Unterkunft (unterkunft) — trägt: Bedingung Unterkunft · 82 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 82 (eig 0) · _Stellwerk an seiner Gare / Unterstation_ — Écran unterkunft · Vertretung proposée → fahrgemeinschaft · 3 objectifs · 4 leviers.
- **E-0464** · Fahrgemeinschaft (fahrgemeinschaft) — trägt: Bedingung Fahrt · 56 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 56 (eig 3) · _Stellwerk an seiner Gare / Unterstation_ — Écran fahrgemeinschaft · Vertretung proposée → unterkunft · 2 objectifs · 3 leviers.
- **E-0465** · Qualitätsmanagement (qm) — trägt: Bedingung Person eingewiesen · 114 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 114 (eig 10) · _Stellwerk an seiner Gare / Unterstation_ — Écran qmcockpit · Vertretung proposée → verwaltung · 5 objectifs · 5 leviers.
- **E-0466** · Statistiker (statistiker) — trägt: Glied 7 Bilanz · 22 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:32-92 ; roles.js:42 DROLE_LABEL ; Katalog-Last 22 (eig 1) · _Stellwerk an seiner Gare / Unterstation_ — Écran rentab · Vertretung proposée → projektmanager · 2 objectifs · 3 leviers.
### Profile Terrain

- **E-0467** · Mitarbeiter selbst (betroffene Person, nie Vertretung) — Bande nur lesen · 186 · [OK] · Schlüssel: `zwilling:raccord_7_1213` · Quelle: mig 20261213030000 ; raccord7/MaZwilling.jsx · _Haltestelle am Ende der Linie (Straßenbahn)_ — Krank/Urlaub/Unfall einreichen ; Ich komme / Kann nicht mitfahren ; bestätigen ; unterschreiben.
- **E-0468** · SAKRA vor Ort (Glied 4, Unterschrift 5) — kein eigener Zwilling-Schirm · 22 · [TEIL] · Schlüssel: `—` · Quelle: inv. 4 A1 #17 · _Haltestelle Sakra_ — Reçoit ln_abgelehnt.
- **E-0469** · ‚Ganzes Cockpit‘ (Pseudo-Profil = 15 Büro-Profile, 76 Zeilen) · 76 · [OK] · Schlüssel: `—` · Quelle: mig 20261213030000:157-164 · _Bündel, das in 15 Karten zerfällt_
- **E-0470** · ‚Zwilling (Stufe 5)‘ — Autor automatischer Anpassungen im Verlauf · 1 · [TEIL] · Schlüssel: `zwilling:stufe5_1213` · Quelle: components/VerteilungRegler.jsx:31 · _Goldene Hand am Drehrad_
### Zustände

- **E-0471** · Profil-Zustände: abwesend · vertreten durch X · ohne Vertretung · ohne Hauptträger · ‚Alles erledigt — dein Glied hält.‘ · 5 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: inv. 4 A1 · _Stellwerk dunkel / Umleitung leuchtet_
- **E-0472** · Ziel-Zustände: erreicht · Abweichung · nicht gemessen · noch nicht messbar (nie ‚erreicht‘ ohne Regel) · 4 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js · _Ampel grün / rot / grau / gepunktet_
- **E-0473** · SCHWELLEN (‚im Takt‘ vs verspätet) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/ziele.js:34-45 · _volles Licht_
- **E-0474** · 3 Aktionen max., nach freigegebenen Stunden — ‚Jetzt zuerst‘ · 3 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:153-157 · _3 Jetons am Stellwerk_ — Recommandation en heures débloquées sur toute la chaîne = concept.
### Vertretung

- **E-0475** · Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwilling_profil_abwesend) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: mig 20261213030000:35-44 · _Bypass-Gleis zwischen Nachbar-Stellwerken_ — Vide en prod (audit B).
- **E-0476** · Vertretung-Vorschlag: master→chefin, chefin→teamleiter, teamleiter↔einsatzleiter, statistiker→projektmanager, kraftstoff↔fuhrpark, verwaltung↔qm, lohn→chefin, material→fuhrpark, lnb↔projektmanager, unterkunft↔fahrgemeinschaft · 10 · [OK] · Schlüssel: `zwilling:katalog_ueberall_1213` · Quelle: vertretungVorschlag.js:16-32 · _Gepunktete Bypässe ‚Vorschlag‘_ — Concept : Administrator↔Geschäftsführung.
- **E-0477** · Träger / Hauptprofil: (a) Konten der Inhaberin → (b) Hauptprofil drole → (c) Nebenprofile ohne Leitung → (d) ‚ohne Hauptträger‘ · 4 · [OK] · Schlüssel: `fix:nur_hauptprofil_1213` · Quelle: traeger.js ; mig 20261213121300 · _Silhouetten im Stellwerk_ — Un compte ne reçoit que les étapes de SON profil.
- **E-0478** · Zwei Vertretungen nebeneinander: D1 je Funktion (Tagesbericht) und je Profil (Katalog) · 2 · [TEIL] · Schlüssel: `—` · Quelle: inv. 4 A4 ; MeinZwilling ‚Meine Vertretung‘ · _Zwei Bypass-Farben_
- **E-0479** · Titulare in der Regler-Matrix (zwilling_regler_titulare) · 1 · [OK] · Schlüssel: `zwilling:concept_reste_1213` · Quelle: conceptReste/ReglerReste.jsx · _volles Licht_
### Bildschirme

- **E-0480** · Mein digitaler Zwilling — ‚Was heute über deine Funktionen bei dir liegt.‘ : Meine Schritte · Meine Aufträge · Meine Signale · Meine Vertretung · 4 · [OK] · Schlüssel: `zwilling:mein_zwilling_1205, zwilling:mein_fokus_1208` · Quelle: modules/tagesbericht/components/MeinZwilling.jsx:64 · _Fenster jedes Profils im Turm + Schild an der Stadtgrenze_
- **E-0481** · Mein Regelkreis (Meine Ziele, Zustand, Glied/Bedingung, Stunden, ‚Jetzt zuerst‘) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: etape4/ProfilRegelkreis.jsx:64 · _Fenster des Profils_
- **E-0482** · ZwillingAccueil (‚Dein Gewicht in der Gesamtschleife‘ + ‚Was bei dir liegt‘) · 1 · [OK] · Schlüssel: `zwilling:raccord_7_1213` · Quelle: raccord7/ZwillingAccueil.jsx · _Großes Begrüßungsschild_
- **E-0483** · MaZwilling (Bande ‚Heute‘: nächste Schicht, eine nächste Aktion, Meine Schicht, Meine Aufgaben, Was mich betrifft) · 1 · [OK] · Schlüssel: `zwilling:raccord_7_1213` · Quelle: raccord7/MaZwilling.jsx · _Wartehäuschen an jeder Tram-Haltestelle_
- **E-0484** · StimmeGesamt (Josan-Knopf auf Schirmen ohne Bande) · 1 · [OK] · Schlüssel: `zwilling:raccord_7_1213` · Quelle: raccord7/StimmeGesamt.jsx ; stimme.js:68 · _Kiosk_
### Ziele

- **E-0485** · Ziel chefin.entscheidung_2t — ‚Keine Entscheidung länger als 2 Werktage offen‘ (Ist: abwesenheit_offen, tausch_offen, lohn_abrechnung_ungesehen + Vorschuss) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0486** · Ziel chefin.lv_takt — ‚LV-Hüllen im Takt des Baufortschritts verbraucht‘ (Ist: lv_alarm) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0487** · Ziel chefin.kreise_gruen — ‚Alle Regelkreise grün oder mit laufender Aktion‘ (Ist: aufgabe_ueberfaellig, aufgabe_blockiert) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0488** · Ziel chefin.notenpunkte — ‚Jeder Notenpunkt aus Fakten binnen 2 Werktagen entschieden (auch Einsatzleitung)‘ (Ist: messung notenpunkte) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0489** · Ziel teamleiter.ablauf_frist — ‚Kein Ablaufschritt verspätet ohne Aktion‘ (Ist: kette_schritt_wartet) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0490** · Ziel teamleiter.blockiert_2t — ‚Keine Aufgabe > 2 Tage blockiert‘ (Ist: aufgabe_blockiert, aufgabe_ueberfaellig) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0491** · Ziel teamleiter.ziele_zu — ‚Tages- und Wochenziele abgeschlossen‘ (Ist: Quelle ziele (Koordination)) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0492** · Ziel master.konto_akte — ‚Kein Konto ohne Personalakte, keine Dublette‘ (Ist: dokument_auffaelligkeit + konto_akte) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0493** · Ziel master.diagnose — ‚Keine wiederholten Fehler im Diagnose‘ (Ist: messung diagnose) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0494** · Ziel master.schalter_fiche — ‚Jeder Schalter mit Beschreibung und Rückweg‘ (Ist: messung/schalterManifest.json) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0495** · Ziel master.datenqualitaet — ‚Datenqualität (Planzeilen ohne Personen-ID)‘ (Ist: messung) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0496** · Ziel master.lexoffice — ‚Lexoffice-Belege (fehlgeschlagen / > 24 Std.)‘ (Ist: messung) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0497** · Ziel einsatzleiter.unbesetzt — ‚0 unbesetzte Schichten‘ (Ist: schicht_problem, ma_nicht_planbar) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0498** · Ziel einsatzleiter.plan_bestaetigt — ‚Plan zwei Tage vor Wochenbeginn bestätigt‘ (Ist: schicht_unbestaetigt) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0499** · Ziel einsatzleiter.abwesenheit_tag — ‚Jede Abwesenheit am selben Tag qualifiziert‘ (Ist: abwesenheit_offen) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0500** · Ziel einsatzleiter.einweisung_nachweis — ‚Keine Schicht ohne Einweisung oder Nachweis‘ (Ist: einweisung_fehlt, pflicht_vor_einsatz) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0501** · Ziel lohn.monatsabschluss — ‚Monatsabschluss pünktlich‘ (Ist: monat_nicht_abschliessbar) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0502** · Ziel lohn.ist_freigabe — ‚Keine Ist-Zeit am Wochenende ohne Freigabe‘ (Ist: lohn_ist_abweichung) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0503** · Ziel lohn.au_3t — ‚Keine fehlende AU nach 3 Tagen (Gesundheitsdaten nicht gelesen)‘ (Ist: nie gemessen, außer messung au_3t) · 1 · [G] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0504** · Ziel lohn.vorschuss_2t — ‚Vorschüsse binnen 2 Werktagen‘ (Ist: Vorschuss-Anträge) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0505** · Ziel verwaltung.nachweis_schicht — ‚Kein Nachweis läuft vor einer Schicht ab‘ (Ist: nachweis_laeuft_ab, pflicht_vor_einsatz) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0506** · Ziel verwaltung.nicht_planbar — ‚Kein MA ‚nicht planbar‘ wegen Akte‘ (Ist: ma_nicht_planbar) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0507** · Ziel verwaltung.stammdaten — ‚Stammdaten vollständig‘ (Ist: dokument_auffaelligkeit) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0508** · Ziel verwaltung.unfall — ‚Unfall (Verbandbuch, BG)‘ (Ist: Verbandbuch) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0509** · Ziel lnb.ln_3t — ‚LN der Woche spätestens 3 Werktage danach versendet‘ (Ist: ln_fehlt, ln_freigabe_ohne_empfaenger) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0510** · Ziel lnb.ln_unterschrift — ‚0 LN ohne Unterschrift oder Dokument‘ (Ist: ln_unterschrift_fehlt, ln_scan_ohne_zuordnung, ln_zuordnung_abweichung) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0511** · Ziel lnb.ruecklauf_2t — ‚Rücklauf binnen 2 Werktagen geprüft‘ (Ist: ln_ruecklauf_zu_pruefen, ln_korrektur_angefordert, ln_abgelehnt) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0512** · Ziel projektmanager.lv_verbrauch — ‚LV-Verbrauch ≤ Baufortschritt‘ (Ist: lv_alarm) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0513** · Ziel projektmanager.nachtrag_frueh — ‚Nachtrag vor Erschöpfung‘ (Ist: lv_erschoepft) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0514** · Ziel projektmanager.ausser_lv — ‚Keine Stunde außerhalb LV ohne Nachtrag‘ (Ist: Wochenplan × LV-Soll × Nachträge) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0515** · Ziel kraftstoff.beleg_48h — ‚Tankbeleg < 48 Std. geprüft‘ (Ist: kraftstoff_offen, beleg_fehlt) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0516** · Ziel kraftstoff.lexoffice — ‚Jeder freigegebene Beleg an Lexoffice (nie automatisch)‘ (Ist: messung) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0517** · Ziel kraftstoff.anfrage — ‚Keine Anfrage blockiert‘ (Ist: anforderung_ueberfaellig_kraftstoff) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0518** · Ziel fuhrpark.tuev — ‚0 Fahrzeug mit abgelaufenem TÜV‘ (Ist: fahrzeug_tuev_laeuft_ab) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0519** · Ziel fuhrpark.fuehrerschein — ‚0 Fahrer ohne Führerschein‘ (Ist: fuehrerschein_laeuft_ab) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0520** · Ziel fuhrpark.schaden — ‚Jeder Schaden und Arbeitsunfall bearbeitet‘ (Ist: Schadensmeldungen) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0521** · Ziel material.bereit — ‚Material vor jeder Schicht bereit‘ (Ist: material_nicht_bereit, bestand_niedrig) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0522** · Ziel material.rueckgabe_ende — ‚Rückgaben nach jedem Baustellenende‘ (Ist: material_rueckgabe_ueberfaellig) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0523** · Ziel material.miete — ‚Kein Mietmaterial verspätet‘ (Ist: Mietmaterial) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0524** · Ziel unterkunft.entscheidung — ‚Keine entfernte Schicht ohne Entscheidung‘ (Ist: unterkunft_fehlt) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0525** · Ziel unterkunft.anpassung — ‚Buchungen nach Änderung angepasst (2 WT)‘ (Ist: Belegung angepasst) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0526** · Ziel unterkunft.leer — ‚Kein bezahltes leeres Bett‘ (Ist: Verträge × Belegungen (28 Nächte)) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0527** · Ziel fahrgemeinschaft.fahrt_person — ‚Jede geplante Person hat eine bestätigte Fahrt‘ (Ist: Antworten MA-App) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0528** · Ziel fahrgemeinschaft.gruppe_fahrer — ‚Keine Gruppe ohne Fahrer‘ (Ist: fahrt_nach_planaenderung) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0529** · Ziel qm.nk_5t — ‚NK binnen 5 Werktagen bewertet‘ (Ist: nk_bewertung_offen) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0530** · Ziel qm.massnahme — ‚Keine Maßnahme verspätet‘ (Ist: nk_frist_ueberschritten) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0531** · Ziel qm.wirksamkeit — ‚Wirksamkeit geprüft‘ (Ist: nk_wirksamkeit_offen) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0532** · Ziel qm.einweisung — ‚Keine Schicht ohne Einweisung‘ (Ist: einweisung_fehlt) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0533** · Ziel qm.unfall_ursache — ‚Ursache jedes Arbeitsunfalls‘ (Ist: kontrolle_offen) · 1 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0534** · Ziel statistiker.wirtschaft — ‚Wirtschaftlichkeit aktuell (7 Tage)‘ (Ist: Wirtschaftlichkeit geprüft) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0535** · Ziel statistiker.befund — ‚Jeder Befund abgeschlossen‘ (Ist: Befunde) · 1 · [TEIL] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js:33-91 ; messung/ziele.js:17-38 · _Kleine Ampel am Stellwerk_
- **E-0536** · Zielzahl: 47 Startziele + 7 EXTRA_ZIELE + 2 Trennungen (hier 51 eindeutige ids) · 56 · [OK] · Schlüssel: `zwilling:profil_regelkreis_1213` · Quelle: profilRegelkreis.js ; inv. 4 A1 · _volles Licht_ — Audit : 14/47 non mesurables.
- **E-0537** · 15 Server-Messungen zwilling_messung_q_* (Ziele außerhalb der File: au_3t, vorschuss, schaden, unfall, miete, leer …) + Minimalgesten (‚Belegung angepasst‘, ‚Wirtschaftlichkeit geprüft‘, ‚In der Notation entscheiden‘) · 15 · [OK] · Schlüssel: `zwilling:messung_alles_1213` · Quelle: messung/ziele.js GESTEN · _volles Licht_

### Interactions qui partent de « Profile » (29)

*Regelkreis: Soll-Abstieg*
- **I-0001** E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) —(setzt den Anteil (bestätigen / ersetzen) ; Geste der Leitung)→ E-0001 Gesamt-Soll (Sollwert der ganzen Firma) · [OK] · laden.js:52 ; migr. 20261213060000 · _Leitung dreht das Zifferblatt_
*Regelkreis: Ist-Messung*
- **I-0017** E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) —(Bestätigung (unbestaetigt = false → ja) ; Zusage in der MA-App)→ E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [OK] · wahrheit.js:94 · _Lichtfluss_
- **I-0018** E-0455 Einsatzleitung (einsatzleiter) + E-0468 SAKRA vor Ort (Glied 4, Unterschrift 5) —(Konstat / Ist-Zeit / Anwesenheit / bewiesener LN → ja ; ‚nicht durchgeführt‘/‚abwesend‘ → nein ; nichts → offen ; Konstat)→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [OK] · wahrheit.js:105-107 · _Lichtfluss_
- **I-0020** E-0456 Lohnbuchhaltung (lohn) —(Zeitbefund ‚ok‘ → ja ; Monatsabschluss ‚geschlossen‘ → abgeschlossen (nur Status) ; Freigabe)→ E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) · [G] · wahrheit.js:69, :140 · _Lampe am Tresor, sonst grau_
*Störung → … → Profil (Krankmeldung)*
- **I-0039** E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) —(meldet sich krank in der App ; 05:40)→ E-0038 Krankmeldung (geschützt, nie Motiv, nie Name) · [OK] · K §16 · _Blauer Blitz auf das Haus_
- **I-0056** E-0455 Einsatzleitung (einsatzleiter) —(Ersatz vorschlagen / Ersetzen (Stufe 3 ‚nach Ja‘) → Plan → ‚Plan senden‘ ; Klick)→ E-0041 Planänderung (nach ‚Plan senden‘ ; ‚Planen ist still · [OK] · planAenderung.js · _Zug fährt ab, Pfiff_
- **I-0058** E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) —(Ersatz bestätigt → Glied 3 ja → Lücke sinkt → Leitstand grün ; 05:52)→ E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [OK] · K §16 · _Licht läuft weiter, Ampel grün_
*Regelung (Schleife schließen)*
- **I-0098** E-0455 Einsatzleitung (einsatzleiter) —(‚Hebel starten‘ → läuft, Startlücke gemerkt ; Klick)→ E-0027 Regelschleife: ruhig → Vorschlag → Läuft → Wirkt | Wirkt nicht · [OK] · regelschleife.js:85 · _Lichtfluss_
*Fristen*
- **I-0102** E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) —(zwilling_frist_setzen (Portée Firma/Projekt/Profil) ; Geste)→ E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun · [OK] · stand.js:51 · _Drehrad_
*Kette: Bedingungen, Ausnahmen, Module*
- **I-0130** E-0455 Einsatzleitung (einsatzleiter) —(⟳ Zwilling: Entwurf des Planungsassistenten für eine Zeile/Tag ; Klick)→ E-0125 ⟳ Zwilling (Baustellen-Zeile) · [OK] · App.jsx:8919 · _Glasblase_
*Handlungsketten*
- **I-0135** E-0455 Einsatzleitung (einsatzleiter) —(Ja ‚Ersatz bestätigen und Kette starten‘ (Kernschritt) → writeWeekZusammengefuehrt ; Klick)→ E-0183 abwesenheit#1 plan_ersetzen · [OK] · abwesenheit.js · _Goldener Wagen fährt_
*Netz: Struktur*
- **I-0157** E-0477 Träger / Hauptprofil: (a) Konten der Inhaberin → (b) Hauptprofil drole —(zwilling_verteil_profile → Träger des Netzes ; —)→ E-0241 Träger des Tages (Titular anwesend → kleinster Rang → niemand: kein_tr · [TEIL] · 20261213696000, 20261213121300 · _Lichtfluss_
*Netz: Steuern, sehen, messen, lernen*
- **I-0198** E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) —(Stufe je Ablauf/Etappe/Signal/Geste → gedeckelt (Schutz, stufe_max, netz:stufen_1201) → effektive Stufe ; Geste)→ E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [OK] · 20261201001000 · _Hebel_
*Katalog → Profile (Verteilung)*
- **I-0228** E-0469 ‚Ganzes Cockpit‘ (Pseudo-Profil = 15 Büro-Profile, 76 Zeilen) —(Zeile ‚cockpit‘ entfaltet sich in 15 Profile (76 Zeilen) ; —)→ E-0452 Geschäftsführung (chefin) + E-0453 Teamleiter (teamleiter) + E-0454 Administrator (master) + E-0455 Einsatzleitung (einsatzleiter) + E-0456 Lohnbuchhaltung (lohn) + E-0457 Verwaltung (verwaltung) + E-0458 LN-Management (lnb) + E-0459 Projektmanager (projektmanager) + E-0460 Kraftstoff (kraftstoff) + E-0461 Fuhrpark (fuhrpark) + E-0462 Materialwirtschaft (material) + E-0463 Unterkunft (unterkunft) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0465 Qualitätsmanagement (qm) + E-0466 Statistiker (statistiker) · [OK] · zwilling_zeile_profile:157 · _Bündel zerfällt_
- **I-0235** E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) —(ändert profile[] + Motiv → Verlauf ; ‚Ändern/Speichern‘)→ E-0545 ‚Verteilung nach Katalog‘ + E-0546 zwilling_katalog_verlauf (zeile / vertretung ; vorher, nachher, Grund, · [OK] · zwilling_katalog_setzen · _Lichtfluss_
- **I-0252** E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) —(Antrag (Urlaub, Vorschuss, Krank) → genehmigen/ablehnen → zurück an den MA ; Antrag)→ E-0452 Geschäftsführung (chefin) + E-0456 Lohnbuchhaltung (lohn) + E-0453 Teamleiter (teamleiter) · [OK] · K ch. 10, 11 · _Lichtfluss_
- **I-0253** E-0453 Teamleiter (teamleiter) —(Delegation: ‚Fakt: Delegieren / Übernehmen‘ ; Aufgabe zuweisen ; Geste)→ E-0242 Aufgaben (offen, 28.11 ; 6 mit Ende ; ‚geteilt‘ wenn 2+ Funktionen) · [OK] · K ch. 11 · _Lichtfluss_
*Abwesenheit → Vertretung / Träger*
- **I-0256** E-0471 Profil-Zustände: abwesend · vertreten durch X · ohne Vertretung · ohne + E-0475 Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwi —(Zeilen gehen für den Tag zur Vertretung (Beispiel chefin → teamleiter) und kommen zurück ; Abwesenheit)→ E-0453 Teamleiter (teamleiter) · [OK] · zwilling_verteilung ; Regel 11 · _Bypass leuchtet_
- **I-0257** E-0471 Profil-Zustände: abwesend · vertreten durch X · ohne Vertretung · ohne —(ohne Vertretung → ‚Ohne Vertretung‘, ‚Träger abwesend ohne Vertretung‘ (Dossier rot) ; Abwesenheit)→ E-0599 Reiter Übersicht (Matrix Profil · Konten/Titulare · abwesend · Vertret + E-0848 Z14 · Ablauf-Kontrolle (Schritt übersprungen, verspätet, Titular ohne · [OK] · mig 20261213120000 ④ · _Karten stapeln sich_
- **I-0258** E-0476 Vertretung-Vorschlag: master→chefin, chefin→teamleiter, teamleiter↔ein —(Nachbar des Fachs vorgeschlagen (‚Vorschlag‘) → eine Geste → zwilling_vertretung_setzen ; —)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · vertretungVorschlag.js · _Gepunkteter Bypass_
- **I-0259** E-0477 Träger / Hauptprofil: (a) Konten der Inhaberin → (b) Hauptprofil drole —(Konten der Inhaberin > Hauptprofil > Nebenprofile > ohne Hauptträger ; —)→ E-0563 Eine Verteilung (wer welchen Fakt bekommt: Katalog, Vertretung, nur Ha · [OK] · zwilling_profil_traeger_setzen · _Lichtfluss_
*Profilschleife: Ziel → Regel → Fakt → Ist*
- **I-0261** E-0536 Zielzahl: 47 Startziele + 7 EXTRA_ZIELE + 2 Trennungen (hier 51 eindeu —(Ziel → Liste der Regeln ; —)→ E-0145 Kompass / Entscheidungs-File (~36 Regeln im Browser ; Hub für Kompass, · [OK] · profilRegelkreis.js:33-91 · _Lichtfluss_
- **I-0265** E-0537 15 Server-Messungen zwilling_messung_q_* (Ziele außerhalb der File: au —(15 Server-Messungen → Ziele außerhalb der File ; Minimalgeste schließt eine Messung ; —)→ E-0536 Zielzahl: 47 Startziele + 7 EXTRA_ZIELE + 2 Trennungen (hier 51 eindeu · [OK] · messung/ziele.js · _Lichtfluss_
- **I-0267** E-0474 3 Aktionen max., nach freigegebenen Stunden —(Aktion nennt ihre Katalogzeile → echte Geste des Moduls ; Klick)→ E-0155 OPTION_ZEILE: Option → Katalogzeile (7b53b1dddf Ersatz vorschlagen · f + E-0028 HEBEL je Profil (Kap. 11), jeder mit Katalogzeile · [OK] · aktoren.js ; ziele.js:76 · _Lichtfluss_
- **I-0268** E-0472 Ziel-Zustände: erreicht · Abweichung · nicht gemessen · noch nicht mes —(alle erreicht → ‚Alles erledigt — dein Glied hält.‘ (sonst nie) ; —)→ E-0471 Profil-Zustände: abwesend · vertreten durch X · ohne Vertretung · ohne · [OK] · regelkreisRuhig · _Lichtfluss_
*Autonomie → wer handelt*
- **I-0291** E-0452 Geschäftsführung (chefin) —(Wahl 1–5 global/Bereich + ‚Ja, so einstellen‘ → alle Aktionszeilen außer Paie und eig ; Geste)→ E-0576 Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 + E-0570 zwilling_autonomie (Zeile → Stufe 1–5) ; Start Aktion = 2, Meldung/Ent · [OK] · zwilling_selbststaendigkeit · _Großer Schieber_
- **I-0295** E-0460 Kraftstoff (kraftstoff) —(Lexoffice nur nach menschlicher Freigabe, nie automatisch ; Freigabe)→ E-0589 Lexoffice nie automatisch, auf keiner Stufe · [!] · S §F ; P §12 · _Rotes Schloss_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0332** E-0480 Mein digitaler Zwilling —(in der Lage montiert (ein Empfang) ; —)→ E-0823 S4 · Lage (Startschirm je Profil) · [OK] · raccord7 · _Lichtfluss_
*Module (Kap. 6): Wechselwirkungen in den Vierteln*
- **I-0348** E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) —(Einreichen (Krank/Urlaub/Unfall) → sieht, wer bearbeitet ; Büro bekommt die Wirkung ; Geste im Modul)→ E-0452 Geschäftsführung (chefin) + E-0455 Einsatzleitung (einsatzleiter) + E-0456 Lohnbuchhaltung (lohn) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_

## 8. Katalog & Verteilung

Le catalogue de 1535 lignes et les 11 règles de distribution. Dessin : la gare de triage.

### Katalog

- **E-0538** · Katalog: 1535 Zeilen — 765 Aktion · 489 Entscheidung · 281 Meldung (= die Aktoren) · 1535 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: docs/ZWILLING-1213/KATALOG-1213.json ; zwilling_katalog migr. 20261213030000:16-33 · _Rangierbahnhof ‚Katalog‘: 1535 Wagen in 9 Bündeln, 3 Wagenfarben_ — 130/1535 lignes pilotent (audit).
- **E-0539** · 11 Felder: id, d, m, b, e, fr, a (Auslöser), h, art, v (Zielprofile), eig · 11 · [OK] · Schlüssel: `—` · Quelle: K Anhang ; A §1 · _volles Licht_
- **E-0540** · 91 Zeilen eig (‚von der Inhaberin gewählt‘ ; 64/91 richtig, 79/91 auf ein Profil genau) · 1444 ‚Vorschlag‘ · 91 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 9, 17 · _91 Wagen mit Krone_
- **E-0541** · Profile je Zeile: 1 → 1009 · 2 → 384 · 3 → 101 · 4 → 26 · 5 → 14 · 6 → 1 ; 526 Zeilen mit ≥ 2 Profilen · 6 · [OK] · Schlüssel: `—` · Quelle: KATALOG-1213.json · _Mehrere Karten fliegen zugleich_
- **E-0542** · 77 Quell-Module (m) ; am meisten: notifications 146 · tagesbericht 74 · kraftstoff 65 · ln 64 · entscheidungen 55 · lib/zwilling 53 · verwaltung 51 · lib/ketten 50 … · 77 · [OK] · Schlüssel: `—` · Quelle: KATALOG-1213.json · _volles Licht_
- **E-0543** · Anker (zwilling_anker): 46 Regeln · 53 Modelle · 36 Ketten-Schritte (+12 ohne Schritt) · 7 Ereignisse (2 geschützt: krankmeldung, arbeitsunfall) · 132 Glocken-Typen (+1 unsicher, 18 geschützt, 31 ‚vom Akt benannt‘) · 274 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: zwillingRegler/anker.js ; migr. 20261213030000, 20261213110000 · _Eingangsgleise des Rangierbahnhofs_
- **E-0544** · 3 unsichere Zuordnungen entschieden (zwilling_anker_entscheid) · 3 · [OK] · Schlüssel: `—` · Quelle: ankerEntscheid.js · _volles Licht_
### Verteilung

- **E-0545** · ‚Verteilung nach Katalog‘ — Zeilen · Vertretung · Verlauf (40) · Träger ; nur chefin/master ; eig-Zeile nur GF · 4 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: components/VerteilungRegler.jsx (572 Z.) · _Stellpult am Rangierbahnhof_ — « Wer welche Entscheidung, Aktion und Meldung der App bekommt — eine Tabelle für alle Module. »
- **E-0546** · zwilling_katalog_verlauf (zeile / vertretung ; vorher, nachher, Grund, von_profil) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: mig 20261213030000 · _volles Licht_
### 11 Regeln

- **E-0547** · Verteilungsregel 1: Profil des Fachs (Zeile → Profil des Moduls) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; zwilling_verteilung() ~230 · _Weichenhebel im Rangierbahnhof_
- **E-0548** · Verteilungsregel 2: Anderswo betroffene Profile (Material für LN, Unterkunft bei Planänderung …) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; Mehrprofil-Zeilen + zwilling_ereignis_profile · _Weichenhebel im Rangierbahnhof_
- **E-0549** · Verteilungsregel 3: Lohnbuchhaltung (Stunden, Abwesenheit, Geld) · 1 · [G] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; Zeilen lohn ; zwilling_meine_ablaeufe · _Weichenhebel im Rangierbahnhof_
- **E-0550** · Verteilungsregel 4: Geschäftsführung (Autoritätsentscheidungen, ‚gesehen‘) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; Zeilen chefin · _Weichenhebel im Rangierbahnhof_
- **E-0551** · Verteilungsregel 5: Teamleiter (Organisation, mit GF bei Abwesenheiten) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; — · _Weichenhebel im Rangierbahnhof_
- **E-0552** · Verteilungsregel 6: Administrator (System + Organisation Koordination) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; — · _Weichenhebel im Rangierbahnhof_
- **E-0553** · Verteilungsregel 7: QM (Kontrollen und Folge) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; — · _Weichenhebel im Rangierbahnhof_
- **E-0554** · Verteilungsregel 8: Arbeitsunfall (Fuhrpark + Verwaltung ; EL ; QM) · 1 · [!] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; geschütztes Ereignis mig 20261213170000:98 · _Weichenhebel im Rangierbahnhof_
- **E-0555** · Verteilungsregel 9: Kommunikation (Dispo-Team, Chat, Mitteilungen, Anforderungen → Cockpit, 76 Zeilen) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; cockpit · _Weichenhebel im Rangierbahnhof_
- **E-0556** · Verteilungsregel 10: Terrain (MA/Sakra behalten ihre Akte ; Gemeldetes geht ins Büro) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; betroffene_person:true · _Weichenhebel im Rangierbahnhof_
- **E-0557** · Verteilungsregel 11: Vertretung (Titular abwesend → Vertretung für den Zeitraum, dann zurück) · 1 · [OK] · Schlüssel: `zwilling:katalog_verteilung_1213` · Quelle: K ch. 10 ; zwilling_vertretung, zwilling_vertreten_von · _Weichenhebel im Rangierbahnhof_
### Verteilung

- **E-0558** · 4 Verteilmechanismen nebeneinander: Kompass · Band ‚Josan denkt mit‘ · ‚Meine Schritte‘ (filtert Paie/Geld auch für Titular) · Motor der Abläufe · 4 · [TEIL] · Schlüssel: `—` · Quelle: K ch. 10 ; P §9 ; A étape 1 · _4 parallele Kartenbahnen in 4 Farben (nicht verschmolzen)_ — Le catalogue s'ajoute, ne retire rien.
- **E-0559** · Eine einzige Verteiltabelle · 1 · [P] · Schlüssel: `—` · Quelle: K ch. 10, 17 ; P §15 · _Gepunktet_
- **E-0560** · Rückbau der alten Karten (Etappe 8) · 1 · [P] · Schlüssel: `zwilling:alt_rueckbau_1213, zwilling:eine_seite_rueckbau_1213` · Quelle: stand.js ; etape8/ · _Gepunktet_ — Seulement le chemin Kompass.
- **E-0561** · Glocken über den Katalog (zwilling_glocke_ziele) · 1 · [OK] · Schlüssel: `zwilling:katalog_ueberall_1213` · Quelle: ueberall.js · _Glocke an der Karte_
- **E-0562** · Geschützter Fakt (Paie, Abwesenheit) → nur seine Titulare · 1 · [G] · Schlüssel: `—` · Quelle: zwilling_fakten_lesen · _Versiegelte graue Karte_
- **E-0563** · Eine Verteilung (wer welchen Fakt bekommt: Katalog, Vertretung, nur Hauptprofil) · 1 · [OK] · Schlüssel: `zwilling:eine_verteilung_1213, zwilling:katalog_verteilung_1213` · Quelle: lib/entscheidungen.js:1410 · _Weichensteller, der fliegende Karten verschickt_ — zwilling_verteilung appelée par aucun écran (audit).

### Interactions qui partent de « Katalog & Verteilung » (22)

*Regelkreis: geschlossene Schleife (K ch. 2)*
- **I-0034** E-0538 Katalog: 1535 Zeilen —(handeln (menschliche Geste oder Motor, je nach Stufe) ; Geste / Motor)→ E-0011 Strecke = Unternehmen (Josan GmbH) · [OK] · K ch. 2 · _Karte oder goldene Hand_
*Netz: Struktur*
- **I-0168** E-0543 Anker (zwilling_anker): 46 Regeln · 53 Modelle · 36 Ketten-Schritte (+ —(Katalogzeile ankert Modell/Regel/Glocke/Ereignis → Empfängerprofile ; —)→ E-0307 Ablauf-Modelle (48 Prod 28.11 + 5 QE) + E-0243 Signal-Register: 46 Regeln (33 ENTSCHEIDUNG + 2 SCHALTER + 11 C2) + E-0297 Glocken-Typen als Auslöser (77 Drähte glocke:) · [OK] · anker.js · _Eingangsgleise_
- **I-0169** E-0538 Katalog: 1535 Zeilen —(Recht zu schließen: Träger ODER Profil der Zeile ODER Vertretung ; nie Paie/Geld ; —)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [OK] · 20261213100000 · _Lichtfluss_
*Katalog → Profile (Verteilung)*
- **I-0227** E-0538 Katalog: 1535 Zeilen —(profile[] je Berechnung ; zwilling_verteilung)→ E-0452 Geschäftsführung (chefin) + E-0453 Teamleiter (teamleiter) + E-0454 Administrator (master) + E-0455 Einsatzleitung (einsatzleiter) + E-0456 Lohnbuchhaltung (lohn) + E-0457 Verwaltung (verwaltung) + E-0458 LN-Management (lnb) + E-0459 Projektmanager (projektmanager) + E-0460 Kraftstoff (kraftstoff) + E-0461 Fuhrpark (fuhrpark) + E-0462 Materialwirtschaft (material) + E-0463 Unterkunft (unterkunft) + E-0464 Fahrgemeinschaft (fahrgemeinschaft) + E-0465 Qualitätsmanagement (qm) + E-0466 Statistiker (statistiker) · [OK] · mig 20261213030000:~225 · _Fliegende Karten aus dem Rangierbahnhof_
- **I-0229** E-0538 Katalog: 1535 Zeilen —(geht an die vom Fakt betroffene Person ; —)→ E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) + E-0468 SAKRA vor Ort (Glied 4, Unterschrift 5) · [OK] · betroffene_person · _Lichtfluss_
- **I-0234** E-0562 Geschützter Fakt (Paie, Abwesenheit) → nur seine Titulare —(Paie/Abwesenheit nur an Titulare ; —)→ E-0456 Lohnbuchhaltung (lohn) + E-0455 Einsatzleitung (einsatzleiter) · [G] · zwilling_fakten_lesen · _Versiegelt_
- **I-0236** E-0540 91 Zeilen eig (‚von der Inhaberin gewählt‘ ; 64/91 richtig, 79/91 auf —(eig-Zeile: nur GF darf ändern ; —)→ E-0452 Geschäftsführung (chefin) · [OK] · VerteilungRegler.jsx:30 · _Krone_
- **I-0237** E-0538 Katalog: 1535 Zeilen —(fügt hinzu, nimmt nichts weg (Rückbau = Etappe 8) ; —)→ E-0558 4 Verteilmechanismen nebeneinander: Kompass · Band ‚Josan denkt mit‘ · · [TEIL] · stand.js · _Lichtfluss_
- **I-0238** E-0545 ‚Verteilung nach Katalog‘ —(verteilungNeuLesen sofort, sonst 5 Min. ; Änderung)→ E-0144 Gemeinsamer Zustand · [OK] · laden.js · _Lichtfluss_
- **I-0239** E-0547 Verteilungsregel 1: Profil des Fachs (Zeile → Profil des Moduls) —(Zeile → Fachprofil (Kraftstoff → Kraftstoff, LN → LNB, Planung → EL) ; Regel 1)→ E-0455 Einsatzleitung (einsatzleiter) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0240** E-0548 Verteilungsregel 2: Anderswo betroffene Profile (Material für LN, Unte —(anderswo betroffene Profile (Material für LN, Unterkunft bei Planänderung, FG bei abgesagter Fahrt) ; Regel 2)→ E-0462 Materialwirtschaft (material) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0241** E-0549 Verteilungsregel 3: Lohnbuchhaltung (Stunden, Abwesenheit, Geld) —(Stunden, Abwesenheit, Geld eines MA → Lohn [G] ; Regel 3)→ E-0456 Lohnbuchhaltung (lohn) · [G] · K ch. 10 · _Weichenhebel_
- **I-0242** E-0550 Verteilungsregel 4: Geschäftsführung (Autoritätsentscheidungen, ‚geseh —(Autoritätsentscheidungen (Urlaub, Krank, Vorschuss, Abzug, Kontingent, Strategie, ‚gesehen‘) → GF ; Regel 4)→ E-0452 Geschäftsführung (chefin) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0243** E-0551 Verteilungsregel 5: Teamleiter (Organisation, mit GF bei Abwesenheiten —(Organisation (Koordination, Aufgaben, Ziele, Etappen) → Teamleiter (+ GF bei Abwesenheiten) ; Regel 5)→ E-0453 Teamleiter (teamleiter) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0244** E-0552 Verteilungsregel 6: Administrator (System + Organisation Koordination) —(System (Rechte, Konten, Daten, Einstellungen) → Admin ; Regel 6)→ E-0454 Administrator (master) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0245** E-0553 Verteilungsregel 7: QM (Kontrollen und Folge) —(Kontrollen, Checkliste, Einweisung, NK, Maßnahme, Wirksamkeit, Unfallursache → QM ; Regel 7)→ E-0465 Qualitätsmanagement (qm) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0246** E-0554 Verteilungsregel 8: Arbeitsunfall (Fuhrpark + Verwaltung ; EL ; QM) —(Arbeitsunfall → Fuhrpark + Verwaltung ; EL ; QM ; Regel 8)→ E-0461 Fuhrpark (fuhrpark) + E-0457 Verwaltung (verwaltung) + E-0455 Einsatzleitung (einsatzleiter) + E-0465 Qualitätsmanagement (qm) · [!] · K ch. 10 · _Weichenhebel_
- **I-0247** E-0555 Verteilungsregel 9: Kommunikation (Dispo-Team, Chat, Mitteilungen, Anf —(Dispo-Team, Chat, Mitteilungen, Anforderungen → alle Cockpit-Profile ; Regel 9)→ E-0469 ‚Ganzes Cockpit‘ (Pseudo-Profil = 15 Büro-Profile, 76 Zeilen) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0248** E-0556 Verteilungsregel 10: Terrain (MA/Sakra behalten ihre Akte ; Gemeldetes —(MA/Sakra behalten ihre Akte ; Gemeldetes geht ans Büro ; Regel 10)→ E-0457 Verwaltung (verwaltung) + E-0458 LN-Management (lnb) · [OK] · K ch. 10 · _Weichenhebel_
- **I-0249** E-0557 Verteilungsregel 11: Vertretung (Titular abwesend → Vertretung für den —(Titular abwesend → Zeilen gehen zur Vertretung für den Zeitraum, dann zurück ; Regel 11)→ E-0475 Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwi · [OK] · K ch. 10 · _Karte hin und zurück_
- **I-0250** E-0558 4 Verteilmechanismen nebeneinander: Kompass · Band ‚Josan denkt mit‘ · —(Kompass, Band, Meine Schritte, Abläufe-Motor entscheiden getrennt (parallel gezeigt) ; Meine Schritte filtert Paie/Geld ; —)→ E-0452 Geschäftsführung (chefin) + E-0455 Einsatzleitung (einsatzleiter) · [TEIL] · K ch. 10 ; P §9 · _4 farbige Kartenbahnen_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0299** E-0563 Eine Verteilung (wer welchen Fakt bekommt: Katalog, Vertretung, nur Ha —(Fakt → Titular-Profil(e), Vertretung, nur Hauptprofil ; —)→ E-0455 Einsatzleitung (einsatzleiter) + E-0475 Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwi · [OK] · entscheidungen.js:1410 · _Fliegende Karte_

## 9. Autonomie

Jusqu'où le jumeau agit seul : 5 niveaux, domaines d'autopilote. Dessin : la main dorée.

### Stufen

- **E-0564** · Stufe 1 Informieren — ‚Ich informiere‘ (Operator ; z. B. LV-Hülle erschöpft sich) · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: etape7/stand.js:95-101 ; selbst/selbst.js:12-18 ; K ch. 14 · _Karte_
- **E-0565** · Stufe 2 Vorschlagen — ‚Ich schlage vor‘ (Partner ; bezifferte Optionen) · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: etape7/stand.js:95-101 ; selbst/selbst.js:12-18 ; K ch. 14 · _Karte mit Optionen_
- **E-0566** · Stufe 3 Nach Ja ausführen — ‚Ich mache es nach deinem Ja‘ (Validierer) · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: etape7/stand.js:95-101 ; selbst/selbst.js:12-18 ; K ch. 14 · _Karte mit Ja-Knopf → goldene Hand_
- **E-0567** · Stufe 4 Selbst in Grenzen — ‚Ich mache es selbst, du kannst widersprechen‘ (Supervisor) · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: etape7/stand.js:95-101 ; selbst/selbst.js:12-18 ; K ch. 14 · _Goldene Hand mit Einspruch-Fähnchen_
- **E-0568** · Stufe 5 Lernt selbst — ‚Ich passe auch meine Schwellen an‘ (Beobachter ; nur 3 Zeilen) · 1 · [TEIL] · Schlüssel: `zwilling:stufe5_1213` · Quelle: etape7/stand.js:95-101 ; selbst/selbst.js:12-18 ; K ch. 14 · _Goldene Hand am Drehrad einer Frist_ — inv. 1 : « Noch nicht verfügbar » ; inv. 4 : 3 lignes ; inv. 5 : [P].
### Skala

- **E-0569** · Netz 0–3 → eine Skala: 0 Aus → 1 · 1 Vorschlagen → 2 · 2 Auto mit Einspruch → 4 · 3 Auto → 4 ; Quelle leitung > netz > start ; ‚Ja‘ der Josan-Aufträge = 3 · 4 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: mig 20261213140000:211-234 zwilling_autonomie_einheitlich · _Doppelte Legende 1–5 ↔ 0–3_
- **E-0570** · zwilling_autonomie (Zeile → Stufe 1–5) ; Start Aktion = 2, Meldung/Entscheidung = 1 (765 / 770) · 1535 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: mig 20261213090000:53-71 · _Zifferblatt 1–5 auf jedem Wagen_
- **E-0571** · Deckel zwilling_autonomie_grenze: Modul lohn (48 Zeilen) → 1 · Paie-Anker → 2 · Domäne geld (132) → 3 (unter Autopilot gehoben) · sonst 4 · 5 nur 3 Zeilen · 4 · [!] · Schlüssel: `zwilling:regler_1213` · Quelle: mig 20261213090000:229-238 · _Schlösser auf Lohn- und Geld-Wagen_
- **E-0572** · Verlauf nötig (28 T): Stufe 3 = ≥ 10 Ausführungen, ≤ 10 % korrigiert ; Stufe 4 = ≥ 30, ≤ 5 %, 0 Fehler (Refus 23P01 ‚Noch zu wenig gemessener Verlauf‘) · 2 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: zwilling_autonomie_verlauf ; stand.js:21 · _Treppe 1→4 an der Zeile_ — Levé sous autopilot option B.
- **E-0573** · zwilling_autonomie_messung (ausgefuehrt / korrigiert / fehler) · 3 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: mig 20261213090000 · _volles Licht_
### Eine Hand

- **E-0574** · Eine Hand: HAND_NOETIG_SAMMEL = 3 (Etappe läuft auf dem gemeinsamen Ja) · HAND_NOETIG_ALLEIN = 4 (Dauerauftrag, Netz Auto) ; Spur zwilling_eine_hand_spur · 2 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: src/lib/ketten/eineHand.js:18-35 · _Goldene Hand_ — zwilling_autonomie_darf appelée par personne (audit A pt 5).
- **E-0575** · Netz-Auto-Geste, deren Zeile nicht Stufe 4 ist → fällt auf ‚wartet auf Ja‘ zurück · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: zwilling_eine_hand_netz migr. 20261213120000 · _Hand zieht sich zurück, Karte fliegt_
### Selbstständigkeit

- **E-0576** · Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 ; Lohn immer 1 ; 10 Bereiche) — ‚661 Aktionen laufen von allein · 104 bleiben bei dir‘ — ‚Ja, so einstellen‘ · 10 · [OK] · Schlüssel: `zwilling:autopilot_1214` · Quelle: selbst/SelbstWahl.jsx:81 ; mig 20261214120200 zwilling_selbststaendigkeit · _Großer Schieber am GF-Stellwerk_ — Korrektur 12 : 661/104.
- **E-0577** · Stufe 5 ‚Beobachter‘: 3 Zeilen (aufgabe_ueberfaellig → aufgabe_eskalation 24 Std. ; nachtrag → Relance ; nachweis_laeuft_ab → Vorwarnung) ; Median 28 T (≥ 5), Rückgängig sperrt 7 T · 3 · [TEIL] · Schlüssel: `zwilling:stufe5_1213` · Quelle: stufe5/stand.js ; mig 20261213775000 · _Goldene Hand an 3 Drehrädern_
### Autopilot

- **E-0578** · Autopilot-Leser: ‚alles läuft von allein, außer der Lohn‘ — autopilot_stufe(d) ≥ 4 handelt, 3 bereitet vor, ≤ 2 schlägt vor · 1 · [OK] · Schlüssel: `zwilling:autopilot_1214` · Quelle: src/lib/autopilot/autopilot.js · _Depotchef_
- **E-0579** · Autopilot-Domäne netz: Netz (Abläufe ≥ 4) · 1 · [OK] · Schlüssel: `autopilot:netz_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0580** · Autopilot-Domäne plan: Planung (‚Heute automatisch erledigt: n‘ ; Tausch bleibt menschlich) · 1 · [OK] · Schlüssel: `autopilot:plan_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0581** · Autopilot-Domäne terrain: Terrain (Eskalation an die GF) · 1 · [OK] · Schlüssel: `autopilot:terrain_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0582** · Autopilot-Domäne ln: LN · 1 · [OK] · Schlüssel: `autopilot:ln_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0583** · Autopilot-Domäne geld: Geld / Lexoffice — bleibt AUS · 1 · [!] · Schlüssel: `autopilot:geld_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_ — Jamais auto (PE §12).
- **E-0584** · Autopilot-Domäne res: Ressourcen (FG-Analyse, nach 24 Std. Einspruch) · 1 · [OK] · Schlüssel: `autopilot:res_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0585** · Autopilot-Domäne verw: Verwaltung (Dokument anfordern, Sicherheitsrisiko) · 1 · [OK] · Schlüssel: `autopilot:verw_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0586** · Autopilot-Domäne komm: Kommunikation (‚was heute von allein lief‘) · 1 · [OK] · Schlüssel: `autopilot:komm_1214 + zwilling:autopilot_1214` · Quelle: fiche zwilling-autopilot-1214.md ; inv. 7 A8 · _Goldene Hand im Viertel_
- **E-0587** · Autopilot-Uhr (an_seit, letzter_lauf, letzte_zaehler) · 1 · [OK] · Schlüssel: `zwilling:autopilot_1214` · Quelle: zwilling_autopilot_uhr · _Uhr am Depot_
### Garde-fous

- **E-0588** · 6 Garde-fous Stufe 1 max.: Entscheidungen über eine Person · Paie · Unterschriften · was zum Kunden geht · ausgehendes Geld · Unumkehrbares · 6 · [!] · Schlüssel: `—` · Quelle: P §12 ; N §7 · _Schlösser_
- **E-0589** · Lexoffice nie automatisch, auf keiner Stufe · 1 · [!] · Schlüssel: `autopilot:geld_1214 (AUS)` · Quelle: P §12 ; C §1 · _Rotes Schloss am Kabel nach Lexoffice_
- **E-0590** · Startverteilung Netz (Q-A 30.11): Stufe 3 für Erinnerungen und beobachtete Schlüsse, 2 für Start und Relais, Rest 1 · 3 · [OK] · Schlüssel: `—` · Quelle: N §13.1 · _volles Licht_
### Josan

- **E-0591** · 18 Josan-Aufträge (plan-schreiben, ersatz-suchen, verfuegbarkeit-fragen, ln-vorbereiten, monat-pruefen, erinnern, nachricht-senden, aufgabe-zuweisen, veille-setzen, oeffnen, krank-melden, urlaub-beantragen, tankbeleg-hochladen, material-anfragen, fahrzeug-zuweisen, fahrgemeinschaft-zusammenstellen, unterkunft-buchen, nachtrag-anlegen) — zeigen / vorbereiten / ausführen, nichts ohne Ja · 18 · [TEIL] · Schlüssel: `josan:voll_handeln_1213` · Quelle: lib/assistent/auftragKatalog.js:298, auftragLauf.js:77, wissen/vollHandeln.js · _Kran Josans (Hand grau → golden je nach Zeile)_ — = Stufe 3.

### Interactions qui partent de « Autonomie » (16)

*Vorsteuerung*
- **I-0084** E-0578 Autopilot-Leser: ‚alles läuft von allein, außer der Lohn‘ + E-0410 netz_motor_ticken ⓐ Start ⓑ beobachten ⓒ beobachtet schließen ⓓ versch —(Gesten (Erinnerungen, Abläufe) laufen selbst, Stufe 2–4 mit Einspruch → Spur ; Takt)→ E-0587 Autopilot-Uhr (an_seit, letzter_lauf, letzte_zaehler) + E-0574 Eine Hand: HAND_NOETIG_SAMMEL = 3 (Etappe läuft auf dem gemeinsamen Ja · [OK] · lib/autopilot ; migr. 20261213120000 · _Goldene Hand_
- **I-0085** E-0575 Netz-Auto-Geste, deren Zeile nicht Stufe 4 ist → fällt auf ‚wartet auf —(Netz-Auto auf Zeile < 4 → ‚wartet auf Ja‘ ; Geste des Motors)→ E-0455 Einsatzleitung (einsatzleiter) · [OK] · zwilling_eine_hand_netz · _Hand zieht zurück, Karte fliegt_
*Handlungsketten*
- **I-0143** E-0574 Eine Hand: HAND_NOETIG_SAMMEL = 3 (Etappe läuft auf dem gemeinsamen Ja —(Zeile ≥ 3: vom einzigen Ja gedeckt ; ≥ 4: allein → zwilling_autonomie_verlauf ; —)→ E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, · [OK] · eineHand.js · _Goldene Hand_
*Netz: Steuern, sehen, messen, lernen*
- **I-0203** E-0576 Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 —(Domäne Abläufe ≥ 4 → Netz-Autopilot ; Einstellung)→ E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [TEIL] · 20261214120100 · _Lichtfluss_
- **I-0220** E-0577 Stufe 5 ‚Beobachter‘: 3 Zeilen (aufgabe_ueberfaellig → aufgabe_eskalat —(Stufe 5 passt allein 3 Schwellen an (aufgabe_eskalation, nachtrag, nachweis) ; Messung ≤ 1×/Tag)→ E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun · [TEIL] · 20261213775000 · _Goldene Hand am Drehrad_
*Autonomie → wer handelt*
- **I-0284** E-0564 Stufe 1 Informieren —(der Zwilling meldet ; —)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · K ch. 14 · _Karte_
- **I-0285** E-0565 Stufe 2 Vorschlagen —(bezifferte Optionen ; —)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · K ch. 14 · _Karte mit Optionen_
- **I-0286** E-0566 Stufe 3 Nach Ja ausführen —(vom gemeinsamen Ja gedeckt (Josan-Auftrag, Kette, Band handeln) ; Ja)→ E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, · [OK] · HAND_NOETIG_SAMMEL · _Ja-Knopf → goldene Hand_
- **I-0287** E-0567 Stufe 4 Selbst in Grenzen —(ohne Ja, mit Einspruch (Dauerauftrag, Netz Auto) ; —)→ E-0379 Dauerauftrag (Server alle 15 Min. vorbereitet, ‚wartet auf Ja‘ ; Zeile + E-0372 Aktion des Motors: starten / schliessen / weitergeben / erinnern · [OK] · HAND_NOETIG_ALLEIN · _Goldene Hand + Fähnchen_
- **I-0288** E-0568 Stufe 5 Lernt selbst —(schreibt seine Frist neu (Median, begrenzt) → Verlauf ‚von_profil zwilling‘ → Rückgängig sperrt 7 T ; ≤ 1×/Tag)→ E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun + E-0600 Reiter Verlauf / Dossier (vorher → nachher, wer, wann, warum) · [TEIL] · stufe5 · _Goldene Hand am Drehrad_
- **I-0289** E-0573 zwilling_autonomie_messung (ausgefuehrt / korrigiert / fehler) —(28 T → erlaubte Stufe (3: ≥10 ≤10 % ; 4: ≥30 ≤5 % 0 Fehler) ; —)→ E-0572 Verlauf nötig (28 T): Stufe 3 = ≥ 10 Ausführungen, ≤ 10 % korrigiert ; · [OK] · zwilling_autonomie_messung · _Lichtfluss_
- **I-0292** E-0571 Deckel zwilling_autonomie_grenze: Modul lohn (48 Zeilen) → 1 · Paie-An —(Deckel: lohn 1, Paie-Anker 2, geld 3 ; immer)→ E-0570 zwilling_autonomie (Zeile → Stufe 1–5) ; Start Aktion = 2, Meldung/Ent · [!] · zwilling_autonomie_grenze · _Schloss_
- **I-0293** E-0578 Autopilot-Leser: ‚alles läuft von allein, außer der Lohn‘ —(autopilot_stufe(d) ≥ 4 handelt, 3 bereitet vor, ≤ 2 schlägt vor ; Takt)→ E-0579 Autopilot-Domäne netz: Netz (Abläufe ≥ 4) + E-0580 Autopilot-Domäne plan: Planung (‚Heute automatisch erledigt: n‘ ; Taus + E-0581 Autopilot-Domäne terrain: Terrain (Eskalation an die GF) + E-0582 Autopilot-Domäne ln: LN + E-0583 Autopilot-Domäne geld: Geld / Lexoffice + E-0584 Autopilot-Domäne res: Ressourcen (FG-Analyse, nach 24 Std. Einspruch) + E-0585 Autopilot-Domäne verw: Verwaltung (Dokument anfordern, Sicherheitsrisi + E-0586 Autopilot-Domäne komm: Kommunikation (‚was heute von allein lief‘) · [OK] · autopilot.js · _Goldene Hand je Viertel_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0322** E-0576 Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 —(Stufe 1–5 je Domäne (Lohn = 1) → gemeinsamer Leser ; —)→ E-0578 Autopilot-Leser: ‚alles läuft von allein, außer der Lohn‘ + E-0580 Autopilot-Domäne plan: Planung (‚Heute automatisch erledigt: n‘ ; Taus + E-0895 VW2 · Dokument anfordern automatisch + E-0584 Autopilot-Domäne res: Ressourcen (FG-Analyse, nach 24 Std. Einspruch) + E-0878 KS5 · Lexoffice-Versand + Geld-Autopilot + E-0586 Autopilot-Domäne komm: Kommunikation (‚was heute von allein lief‘) + E-0581 Autopilot-Domäne terrain: Terrain (Eskalation an die GF) + E-0384 Netz-Stufen 0 Aus · 1 Vorschlagen · 2 Auto mit Einspruch (24 Std.) · 3 · [OK] · inv. 6 B6 · _Lichtfluss_
- **I-0323** E-0570 zwilling_autonomie (Zeile → Stufe 1–5) ; Start Aktion = 2, Meldung/Ent —(Zeile eb9e8e1432 ‚Vom Server vorbereitet‘ Stufe 4 → ohne Warten ; —)→ E-0379 Dauerauftrag (Server alle 15 Min. vorbereitet, ‚wartet auf Ja‘ ; Zeile · [OK] · inv. 6 B6 · _Lichtfluss_
- **I-0324** E-0591 18 Josan-Aufträge (plan-schreiben, ersatz-suchen, verfuegbarkeit-frage —(an ihre Katalogzeile gebunden → dieselbe Skala ; —)→ E-0570 zwilling_autonomie (Zeile → Stufe 1–5) ; Start Aktion = 2, Meldung/Ent · [TEIL] · wissen/vollHandeln.js · _Lichtfluss_

## 10. Regler

La page des réglages : 10 onglets et les simulations. Dessin : le pupitre de la tour.

### Seite

- **E-0592** · Regler & Simulation — ‚Ein Ziel, alle Stellschrauben — vorher auf den letzten vier Wochen durchgespielt.‘ (+ Eine Seite) · 10 · [OK] · Schlüssel: `zwilling:regler_1213, zwilling:regler_eine_seite_1213` · Quelle: etape7/ReglerSeite.jsx:177 (520 Z.) ; eineSeite/EineSeite.jsx:50 · _Turm mit 10 Fenstern = Reiter_ — Tout le bureau lit/s'entraîne, la Leitung règle.
### 10 Reiter

- **E-0593** · Reiter Ziele (Gesamtziel, Ist/Soll/Lücke/Engpass ; Ablauf-Ziele ‚Schritte fristgerecht‘ ; Erreichbar = Median 4 beste / 12 ; Rejeu −1/+1/+2 ; ‚Was hilft?‘ ; ‚23 Abläufe ohne Schritte‘) · 1 · [OK] · Schlüssel: `zwilling:regler_1213, zwilling:regler_premium_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0594** · Reiter Glieder (bremst am meisten ; Ist vs Soll, Erreichbar, Stellschrauben GLIED_PARAMETER, ‚wirkt auf‘) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0595** · Reiter Fristen (5 Arten × 3 Portées × 3 Einheiten ; Durchspielen vor Speichern) · 1 · [OK] · Schlüssel: `zwilling:fristen_wirken_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0596** · Reiter Szenarien (Ersatz-Simulation über den ganzen Katalog ; Übung / Entwurf ; A und B) · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0597** · Reiter Vergleich (6 Sorten, A / B nebeneinander, Urteil, Heute/A/B) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0598** · Reiter Selbstständigkeit (Verteilung auf 5 Stufen ; ‚Für Fachleute: jede Zeile einzeln‘) · 1 · [OK] · Schlüssel: `zwilling:regler_1213, zwilling:autopilot_1214, zwilling:stufe5_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0599** · Reiter Übersicht (Matrix Profil · Konten/Titulare · abwesend · Vertretung · Fristen · Zeilen · Stufen ; ‚Heute abwesend‘, ‚Ohne Vertretung‘ ; Profil einstellen) · 1 · [OK] · Schlüssel: `zwilling:regler_1213, zwilling:eine_seite_rueckbau_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0600** · Reiter Verlauf / Dossier (vorher → nachher, wer, wann, warum) · 1 · [OK] · Schlüssel: `zwilling:regler_1213, zwilling:concept_reste_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0601** · Reiter Einstellen (≤ 3 Einstellungen je Profil: Ziel, Vertretung, Selbstständigkeit) · 1 · [OK] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
- **E-0602** · Reiter Schwellen-Vorschläge (Frist ≥ 80 % ; Soll % = Median 4 beste ; ‚Vier Wochen gehalten — Vorschlag: enger stellen auf …‘ ; nie ohne Ja) · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: etape7/ReglerSeite.jsx ; inv. 4 A6 · _Fenster im Regler-Turm_
### Seite

- **E-0603** · ReglerKarte in Mein Zwilling (ganzes Büro) · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: MeinZwilling.jsx · _volles Licht_
- **E-0604** · SollZiele (Soll je Regelkreis: zugelassene Fälle, Startwert 0 ; 8 Bedingungen in Std./Woche) · 1 · [OK] · Schlüssel: `zwilling:regler_eine_seite_1213` · Quelle: eineSeite/SollZiele.jsx · _volles Licht_
- **E-0605** · Erweitert (5 Netz-Karten: Signal-Regler, Kanal, Eskalation, Funktion, Schritt-Steuerung) · 5 · [OK] · Schlüssel: `zwilling:eine_seite_rueckbau_1213` · Quelle: eineSeiteRueckbau/Erweitert.jsx · _volles Licht_
- **E-0606** · Regler-Tabellen: zwilling_frist, _regler_soll, _autonomie, _autonomie_messung, _szenario, _regler_verlauf, _soll, _profilziel_soll, _autonomie_beleg, _kette_woche, _prognose_woche, _stufe(_anpassung), _selbststaendigkeit · 14 · [OK] · Schlüssel: `—` · Quelle: mig 20261213090000 … · _Keller des Turms_ — 0 lignes en prod pour vertretung/fakten/autonomie/frist/soll (audit B).
- **E-0607** · Refus in Klartext (55000 ‚Der Regler ist gerade ausgeschaltet.‘, 23P01, 42501, PT409, 0A000) · 5 · [OK] · Schlüssel: `—` · Quelle: etape7/stand.js:13-21 · _volles Licht_
### Stellschrauben

- **E-0608** · GLIED_PARAMETER: 2 ← Dringlichkeit 72 Std., Plan 2 T vorher bestätigt · 3 ← plan_bestaetigt, abwesenheit_tag · 4 ← abwesenheit_tag · 5 ← ln_3t, ruecklauf_2t · 6 ← vorschuss_2t · 7 ← ln_3t · 6 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/ReglerVoll.jsx:42-55 ; WeitereStellschrauben.jsx · _Drehräder an jeder Gare_
- **E-0609** · ‚wirkt auf‘ (Pearson ≥ 0,5 auf ≥ 4 gemeinsamen Wochen, sonst ‚angenommen‘) — ‚hängt zusammen mit‘ · 1 · [TEIL] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: q6/WirktAuf.jsx ; q6/wirkung.js · _Kabel zu den nachgelagerten Gares, Dicke = Korrelation, transparent wenn angenommen_ — Lien statistique, pas causal.
- **E-0610** · Querwirkung gemessen (Übertragungsrate Glied g → j) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/lernen.js:73 · _volles Licht_
### Simulation

- **E-0611** · Gemeinsamer Simulator (Kopie ; zwilling_szenario_vorschau ; Spalten ‚heute‘ / ‚simuliert‘) — ‚Nur simuliert — nichts wird geändert.‘ · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213, zwilling:q6_konzept_1213, zwilling:q2_konzept_1213` · Quelle: leitstand/simulator.js:28-36 ; etape5/WasWaerePanel.jsx:138 · _Probebahnhof: Modell der Stadt unter Glas_
- **E-0612** · Simulationssorte: Personal fällt aus (‚drei Sipo krank‘) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0613** · Simulationssorte: Baustelle fällt aus · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0614** · Simulationssorte: Büro fehlt (Vertretung) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0615** · Simulationssorte: Funktion im Ablauf fehlt (ablauf_ausfall, Netz) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0616** · Simulationssorte: Fahrgemeinschaft · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0617** · Simulationssorte: Machbarkeit der Woche · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0618** · Simulationssorte: Frist · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0619** · Simulationssorte: Neue Baustelle (‚übernehmen‘ öffnet ‚Neues Projekt‘) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_ — Propagation d'un besoin, jamais « peut-on prendre l'Auftrag ».
- **E-0620** · Simulationssorte: gemischt (simulierenGemischt) · 1 · [TEIL] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/simulator.js:28 SIM_ARTEN ; q2/neueBaustelle.js ; q6/weitere.js · _Gleis im Probebahnhof_
- **E-0621** · Szenario (zwilling_szenario: speichern → Entwurf / Training → annehmen / übernehmen / verwerfen ; PT409 ‚Seit dem Durchspielen hat sich die Grundlage geändert‘) · 4 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: zwilling_szenario_rechnen:521, :538 · _volles Licht_
- **E-0622** · Übungswelt — ‚Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen.‘ (Refus 0A000) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: leitstand/uebungswelt.js ; lib/tutorial/welt.js · _Klassenzimmer im Probebahnhof, schraffiert_ — Un exercice ne juge jamais une personne.
- **E-0623** · Übung mit der Vorwoche · 1 · [OK] · Schlüssel: `zwilling:vorwoche_uebung_1213` · Quelle: uebung/vorwocheUebung.js, VorwocheUebung.jsx:45 · _Klassenzimmer_
- **E-0624** · Hebel-Rejeu (28 T) · Woche nachspielen · 2 · [OK] · Schlüssel: `zwilling:q6_konzept_1213, zwilling:q2_konzept_1213` · Quelle: q6/HebelRejeu.jsx:18 ; q2/WocheNachspielen.jsx:36 · _Geisterzüge_
- **E-0625** · Durchspielen: Zeitschieber zeichnet die Kette Woche für Woche neu (4 Wochen), alt vs neu · 1 · [OK] · Schlüssel: `zwilling:regler_1213` · Quelle: P §6 ; AR · _Zwei Geisterzüge_
- **E-0626** · Knopf der bestehenden Geste erscheint, wenn das Ergebnis passt (Frist einstellen, Vertretung setzen, Ersatz bestätigen, Plan speichern …) · 1 · [OK] · Schlüssel: `—` · Quelle: P §6 · _Knopf neben der Simulation_
- **E-0627** · Ein einziger Simulator auf der Kopie der Minute (Plan + Unterkunft + Fahrten + Fristen) ; harte Kombinationen (‚3 Sipo krank + 5. Baustelle‘) · 1 · [P] · Schlüssel: `—` · Quelle: P §15 ; PJ §6 · _Gepunktete große Maquette_
- **E-0628** · ‚Übernehmen‘ = exakt das Simulierte · 1 · [TEIL] · Schlüssel: `zwilling:regler_1213` · Quelle: zwilling_szenario annehmen (Fristen/Vertretung) ; P §15 · _Halb gepunktet_ — Code : annehmen exact pour Fristen/Vertretung ; concept général pointillé.

### Interactions qui partent de « Regler » (18)

*Fristen*
- **I-0106** E-0594 Reiter Glieder (bremst am meisten ; Ist vs Soll, Erreichbar, Stellschr —(‚Frist einstellen‘ öffnet vorausgefüllt ; Klick)→ E-0595 Reiter Fristen (5 Arten × 3 Portées × 3 Einheiten ; Durchspielen vor S · [OK] · ReglerSeite.jsx:204 · _Lichtfluss_
*Netz: Steuern, sehen, messen, lernen*
- **I-0225** E-0593 Reiter Ziele (Gesamtziel, Ist/Soll/Lücke/Engpass ; Ablauf-Ziele ‚Schri —(‚Schritte fristgerecht‘ (Ist 4 Wo., Soll, erreichbar) → Frist der Etappe ; —)→ E-0361 Schritte (Funktion, Titel, Frist in Werktagen, Anker, Profil, Teile) · [OK] · 20261213090000 · _Lichtfluss_
*Abwesenheit → Vertretung / Träger*
- **I-0260** E-0596 Reiter Szenarien (Ersatz-Simulation über den ganzen Katalog ; Übung / —(Szenario ‚vertretung‘: Zeilen ohne Empfänger, Last je Profil vorher/nachher ; Simulation)→ E-0614 Simulationssorte: Büro fehlt (Vertretung) · [OK] · zwilling_szenario_rechnen:538 · _Lichtfluss_
*Regler: Simulationen*
- **I-0269** E-0593 Reiter Ziele (Gesamtziel, Ist/Soll/Lücke/Engpass ; Ablauf-Ziele ‚Schri —(Frist-Varianten −1/+1/+2 (zwilling_ablauf_rejeu 28 T) ; —)→ E-0595 Reiter Fristen (5 Arten × 3 Portées × 3 Einheiten ; Durchspielen vor S · [OK] · rejeuText · _Lichtfluss_
- **I-0270** E-0595 Reiter Fristen (5 Arten × 3 Portées × 3 Einheiten ; Durchspielen vor S —(Fristen angekreuzt (bis 20) → heute vs simuliert je Modell ; —)→ E-0621 Szenario (zwilling_szenario: speichern → Entwurf / Training → annehmen · [OK] · zwilling_szenario_rechnen:521 · _Lichtfluss_
- **I-0271** E-0621 Szenario (zwilling_szenario: speichern → Entwurf / Training → annehmen —(annehmen: GENAU das Simulierte (PT409 wenn Basis geändert) ; Rückfrage + Entscheidung)→ E-0072 Tabelle zwilling_frist: 5 Arten (objektiv, schritt, relance, vorwarnun + E-0475 Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwi + E-0600 Reiter Verlauf / Dossier (vorher → nachher, wer, wann, warum) · [OK] · zwilling_szenario · _Lichtfluss_
- **I-0272** E-0622 Übungswelt —(Übung wird nie angewendet (0A000) ; —)→ E-0621 Szenario (zwilling_szenario: speichern → Entwurf / Training → annehmen · [!] · stand.js · _Schraffiert_
- **I-0273** E-0608 GLIED_PARAMETER: 2 ← Dringlichkeit 72 Std., Plan 2 T vorher bestätigt —(‚wirkt auf‘ gemessen (Pearson ≥ 0,5, ≥ 4 Wo.) ; —)→ E-0609 ‚wirkt auf‘ (Pearson ≥ 0,5 auf ≥ 4 gemeinsamen Wochen, sonst ‚angenomm · [TEIL] · q6/wirkung.js · _Kabel unterschiedlicher Dicke_
- **I-0274** E-0602 Reiter Schwellen-Vorschläge (Frist ≥ 80 % ; Soll % = Median 4 beste ; —(Rejeu 4 Wo. → Vorschlag Frist ≥ 80 % / Soll % → Ja → Frist/Soll ; —)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · schwellenVorschlag.js · _Karte_
- **I-0275** E-0597 Reiter Vergleich (6 Sorten, A | B nebeneinander, Urteil, Heute/A/B) —(A / B nebeneinander, nur lesen → Urteil ; —)→ E-0612 Simulationssorte: Personal fällt aus (‚drei Sipo krank‘) + E-0613 Simulationssorte: Baustelle fällt aus + E-0614 Simulationssorte: Büro fehlt (Vertretung) + E-0615 Simulationssorte: Funktion im Ablauf fehlt (ablauf_ausfall, Netz) + E-0616 Simulationssorte: Fahrgemeinschaft + E-0617 Simulationssorte: Machbarkeit der Woche · [OK] · simulator.js · _Lichtfluss_
- **I-0276** E-0612 Simulationssorte: Personal fällt aus (‚drei Sipo krank‘) —(n Personen einer Funktion aus dem Plan → Geplant/Bestätigt vorher/nachher, Schichten ohne Person ; Frage)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) + E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [OK] · simulator.js · _Lichtfluss_
- **I-0277** E-0613 Simulationssorte: Baustelle fällt aus —(Stunden/Schichten entfernt, Personen frei, LV, Unterkunft, Fahrzeuge ; Frage)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0133 Unterkunft (Unterkunft) + E-0131 Fahrzeug und Fahrer (Fuhrpark) · [OK] · wissen/szenario.js · _Lichtfluss_
- **I-0278** E-0601 Reiter Einstellen (≤ 3 Einstellungen je Profil: Ziel, Vertretung, Selb —(≤ 3 Einstellungen je Profil ; —)→ E-0006 Soll-Gesten: Übernehmen · Abgeleiteten Wert nehmen · Ersetzen · enger + E-0475 Vertretung je Profil (zwilling_vertretung, zwilling_vertreten_von, zwi + E-0576 Selbstständigkeit 1–5 global / je Bereich (Start global 4, projekte 2 · [OK] · q6/Einstellen.jsx · _Lichtfluss_
- **I-0279** E-0604 SollZiele (Soll je Regelkreis: zugelassene Fälle, Startwert 0 ; 8 Bedi —(zugelassene Fälle je Ziel, Stunden je Bedingung ; —)→ E-0009 Soll-Tabellen zwilling_soll (+Verlauf), zwilling_profilziel_soll, zwil · [OK] · SollZiele.jsx · _Lichtfluss_
- **I-0280** E-0605 Erweitert (5 Netz-Karten: Signal-Regler, Kanal, Eskalation, Funktion, —(5 Netz-Karten wie sie sind ; —)→ E-0395 Signal-Regler (Stufen in Tagen: TÜV 60/30/7, Beleg 3/7/14, Rückgabe Ma + E-0396 Signal-Kanal: Glocke / Digest (7 Uhr) / still + Ruhezeiten ; Eskalatio + E-0391 Eskalationskette Erinnerung (+1 WT) → Vertretung (+2) → Leitung (+3) → + E-0397 Höchstlast je Funktion (n Etappen-Starts je Werktag) + E-0398 Schritt-Steuerung (Reihenfolge, Klasse, Endbedingung, Automatik je Ges · [OK] · Erweitert.jsx · _Lichtfluss_
- **I-0281** E-0611 Gemeinsamer Simulator (Kopie ; zwilling_szenario_vorschau ; Spalten ‚h —(Frage ‚Und wenn…?‘ → Simulator, der dafür existiert → heute/simuliert → schreibt nichts → Knopf der bestehenden Geste ; Frage)→ E-0626 Knopf der bestehenden Geste erscheint, wenn das Ergebnis passt (Frist · [OK] · P §6 · _Überlagerung heute/simuliert_
- **I-0282** E-0625 Durchspielen: Zeitschieber zeichnet die Kette Woche für Woche neu (4 W —(Zeitschieber zeichnet die Kette Woche für Woche (4 Wo.) alt vs neu ; —)→ E-0099 Kette der Stunde · [OK] · P §6 · _Zwei Geisterzüge_
- **I-0283** E-0627 Ein einziger Simulator auf der Kopie der Minute (Plan + Unterkunft + F —(ein Simulator, Übernehmen = exakt simuliert, Optionen nach freigegebenen Stunden ; —)→ E-0628 ‚Übernehmen‘ = exakt das Simulierte · [P] · P §15 · _Gepunktet_

## 11. Organe/Anschlüsse/Assistenten

Les 7 organes, les 7 raccords et les 184 briques d'assistants (toutes listées par nom). Dessin : les bâtiments techniques.

### 7 Organe

- **E-0629** · Organ SIN — Sinne (messen das Ist, erkennen eine Abweichung) ; Bausteine 13 (Inv. 4) / 12 (K) · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Sensoren mit Antenne entlang der Gleise_
- **E-0630** · Organ VOR — Prognose / Vorausschau (Ist der kommenden Wochen, geschätzt) ; Bausteine 9 / 4 · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Leuchttürme auf den Hügeln, Strahl transparent_
- **E-0631** · Organ VSL — Vorschläge (rechnen die Optionen des Reglers) ; Bausteine 12 / 9 · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Weichenpavillons am Turmfuß_
- **E-0632** · Organ SIM — Simulation (Option auf Kopie testen, üben) ; Bausteine 11 / 7 · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Probebahnhof unter Glas_
- **E-0633** · Organ HAN — Hände (führen aus, mit Spur und Rückweg) ; Bausteine 9 / 6 · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Kräne und Rangierloks ; goldene Hand_
- **E-0634** · Organ GED — Gedächtnis (Entscheidungen und Lehren) ; Bausteine 10 / 9 · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Bibliothek-Rotunde_
- **E-0635** · Organ STI — Stimme & Gesicht (zeigen den Stand, sprechen zum Profil) ; Bausteine 12 / 11 · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 4 A8 ; inv. 6 Legende · _Lautsprecher, Kioske, Glocke auf jedem Gebäude_
### Zeichen-Organe

- **E-0636** · (Zeichnung) REG — Turm des Zwillings: File, Kette, Soll, Engpass, Verteilung · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 6 Legende · _Turm in der Mitte_ — Ajouté pour le dessin.
- **E-0637** · (Zeichnung) STÖ — Sender von Störungen (Ereignisse Kap. 13) · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 6 Legende · _Blaue Blitze vom Himmel_ — Ajouté pour le dessin.
### 7 Organe

- **E-0638** · ~90 Bausteine (Konzept, Familien) / 184 Zeilen (Inventar 6, jeder sichtbare Baustein) · 184 · [OK] · Schlüssel: `—` · Quelle: K ch. 7 ; S ; inv. 6 · _volles Licht_
### 7 Anschlüsse

- **E-0639** · Anschluss 1: Ein Zustand — eine File (Kompass + Netz = zwilling_fakten) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke/Kabel voll_ — Inv. 7/ECARTS : « inachevé » ; audit : 2/10 assistants publient.
- **E-0640** · Anschluss 2: Alle Sinne schreiben ein (Fakt trägt stunden, geschaetzt) · 1 · [TEIL] · Schlüssel: `zwilling:alle_sinne_1213 (+ lohn_pruefung, objekt_unterkunft, concept:lv_waechter_1214, uploads_verbunden_1214)` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke voll + Teil gepunktet_ — Lohn-Prüf., LN-Prüfscore pas tous reliés (inv. 4) ; inv. 6 : la plupart publient.
- **E-0641** · Anschluss 3: Ein Klassement (nach Wirkung: Unterkunft, Fahrt, Material, LV ; Lücken in Std.) · 1 · [OK] · Schlüssel: `zwilling:raccord_36_1213, q3_konzept, ort_im_rang, notation_im_rang (aus)` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke/Kabel voll_
- **E-0642** · Anschluss 4: Ein Simulator (dieselbe Kopie) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213, q6, q2, josan:voll_handeln_1213` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke/Kabel voll_ — Inv. 7/ECARTS : pointillé ; scénario mixte = partiel.
- **E-0643** · Anschluss 5: Eine Hand (eine Autonomieskala) · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213, band_handeln, regler, stufe5, autopilot_1214` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke/Kabel voll_ — Inv. 7/ECARTS : pointillé ; zwilling_autonomie_darf appelée par personne.
- **E-0644** · Anschluss 6: Ein Gedächtnis (Erfahrung für Machbarkeit/Ketten ; Bilanz in Std. ; Radar in der Lage) · 1 · [OK] · Schlüssel: `zwilling:raccord_36_1213, bilanz_gemessen_1213` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke/Kabel voll_ — Planungsassistent ← Erfahrung partiel.
- **E-0645** · Anschluss 7: Eine Stimme (Lage + Mein Zwilling = ein Empfang ; Josan-Knopf trägt die Bande) · 1 · [OK] · Schlüssel: `zwilling:raccord_7_1213, josan:wissen_voll_1213, josan:wissen_kette_1213, modul_band` · Quelle: K ch. 7 ; inv. 4 A9 ; inv. 6 Legende (Code gewinnt) · _Brücke/Kabel voll_
### Nicht verbunden

- **E-0646** · Zwei Welten noch sichtbar: Netz-Leitstand neben Zwilling-Leitstand ; Ziele Tagesbericht/Lage neben Soll des Reglers ; Band ‚Josan denkt mit‘ neben Zwilling-Band · 3 · [TEIL] · Schlüssel: `—` · Quelle: K ch. 7 ; inv. 6 B9 · _Zweiter kleiner Turm mit Passerelle_
- **E-0647** · Ungelesene Gedächtnisse: Lernen, Gedächtnis, Wörterbuch, Später/Nicht so, Planungsstil, Erfahrung Unterkunft, Tagesbericht-Lernen, Dossier · 8 · [P] · Schlüssel: `—` · Quelle: inv. 6 B7, B9 · _Regale gepunktet, ohne Faden_
- **E-0648** · Simulatoren abseits: Fachfragen Simulieren/Vergleichen, Planungsassistent Was wäre wenn/Vergleich, ‚Zwilling starten‘ (Homonym), Ersatz-Simulation, Machbarkeit, Kalkulation, Kraftstoffpreis · 7 · [P] · Schlüssel: `—` · Quelle: inv. 6 B5 · _Kleine gepunktete Maquetten_
- **E-0649** · Publizierte Fakten außerhalb der Stunden der Kette: Plausibilität, FG-Probleme, Leerstand, Statistik, Notation, Besetzungsabgleich, Pflichten-Deckung · 7 · [TEIL] · Schlüssel: `—` · Quelle: inv. 6 B3 · _Graues Licht zum Turm_
- **E-0650** · Isolierte Assistenten in ihrem Modul (Klärung, Büro-Plausi, Vormonatsvergleich, LN-Optimierung, Rechnung-Abgleich, KI-Hilfe, Kalkulation, Doppelbeleg, Zuordnung-Vorwahl/OCR, Unterkunft-Übersicht, Fuhrpark-Kosten, Funktionsliste, Datencenter ‚Zu klären‘, Kennzahlen-Schirm, Sentinelle, Suche, Plan geändert, Handbuch, Verfügbarkeit fragen, Tagesbericht-Josan) · 22 · [TEIL] · Schlüssel: `—` · Quelle: inv. 6 B9 · _Häuser mit gepunktetem Kabel_
### Gemeinsames

- **E-0651** · Gemeinsame Speicher: state:ketten, state:lehren, state:dossiers, state:smart-bilanz, state:koordination ; Verlauf ; Glocke ; netz_zwilling_verlauf + tagesbericht_netz_lage ; app_config read_from · 9 · [OK] · Schlüssel: `—` · Quelle: S §2 · _Keller_
### Assistenten (STI)

- **E-0798** · J1 · Josan-Knopf (+ Pastille, Tiroir) · 1 · [OK] · Schlüssel: `smart.ma_pastille` · Quelle: modules/smart/components/JosanKnopf.jsx:40 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0799** · J2 · Frage an Josan (Faktenraum, 6 Sprachen) · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/assistent/faktenraum.js:169 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0800** · J3 · Josan voll (80 Domänen gelesen) · 1 · [OK] · Schlüssel: `josan:wissen_voll_1213` · Quelle: lib/assistent/wissen/stellen.js · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0801** · J4 · Josan Kette (‚Was ist der Engpass?‘) · 1 · [OK] · Schlüssel: `josan:wissen_kette_1213` · Quelle: lib/assistent/wissen/gruppe-zwilling-kette.js · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
### Assistenten (SIM)

- **E-0802** · J5 · Josan Szenario (‚Was wäre wenn X ausfällt / Baustelle stoppt‘) · 1 · [OK] · Schlüssel: `josan:voll_handeln_1213` · Quelle: lib/assistent/wissen/szenario.js · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss 4,7_
### Assistenten (VOR)

- **E-0803** · J6 · Josan Vorausblick (‚Was droht, was kommt‘) · 1 · [OK] · Schlüssel: `josan:voll_handeln_1213` · Quelle: lib/assistent/wissen/vorausblickVoll.js · _Kleines Gebäude im Organ VOR, Kabel zu Anschluss 7_
### Assistenten (SIM/SIN)

- **E-0804** · J7 · Fachfragen: Vergleichen, Simulieren, Anomalien, Prozeduren · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/assistent/fachfragen.js:64 · _Kleines Gebäude im Organ SIM/SIN, Kabel zu Anschluss (4 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (STI)

- **E-0805** · J8 · Handbuch ‚Wie mache ich…?‘ · 1 · [OK] · Schlüssel: `josan.deutsch_zuerst` · Quelle: lib/assistent/handbuch.js:43 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss —_
- **E-0806** · J9 · KI-Umformulierung ‚Verstanden als: …‘ + KI-Schalter · 1 · [OK] · Schlüssel: `smart.kein_modell, smart.ki_knopf` · Quelle: modules/assistent/ki.js:28 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss —_
### Assistenten (HAN)

- **E-0807** · J11 · Plan schreiben (Plan-Tür, ArbZG, undo) · 1 · [TEIL] · Schlüssel: `josan.handeln, josan.arbzg_tor` · Quelle: lib/assistent/planTuer.js:139 · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
### Assistenten (SIN)

- **E-0808** · J13 · Veille ‚Sag mir, wenn …‘ · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/assistent/veille.js:90 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
### Assistenten (SIN/STI)

- **E-0809** · J14 · Josan warnt vor · 1 · [TEIL] · Schlüssel: `josan.vorwarnen` · Quelle: modules/assistent/vorwarnen.js:79 · _Kleines Gebäude im Organ SIN/STI, Kabel zu Anschluss 7_
### Assistenten (REG)

- **E-0810** · J15 · Zuständig (Verantwortungsmatrix ; ‚niemand zuständig‘) · 1 · [TEIL] · Schlüssel: `josan.zustaendig` · Quelle: modules/assistent/zustaendig.js:60 · _Kleines Gebäude im Organ REG, Kabel zu Anschluss —_
### Assistenten (HAN)

- **E-0811** · J16 · Relais / Staffelstab · 1 · [TEIL] · Schlüssel: `fiche smart-staffelstab-lage` · Quelle: lib/assistent/staffelstab.js · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
- **E-0812** · J17 · Verfügbarkeit fragen · 1 · [TEIL] · Schlüssel: `assistent:verfuegbarkeit_fenster_1130` · Quelle: lib/assistent/verfuegbarkeitAntwort.js:25 · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (GED)

- **E-0813** · J18 · Lernen ‚War das hilfreich? Ja/Nein‘ · 1 · [TEIL] · Schlüssel: `josan.lernen` · Quelle: lib/assistent/rueckmeldung.js:84 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss (6 fehlt) (Kabel gepunktet: isoliert)_
- **E-0814** · J19 · Gedächtnis (Verlauf, Favoriten, Wachen) · 1 · [TEIL] · Schlüssel: `fiche josan-gedaechtnis` · Quelle: lib/assistent/gedaechtnis.js:45 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss (6 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (STI)

- **E-0815** · J20 · Dimensionen in der Antwort · 1 · [TEIL] · Schlüssel: `josan.dimensionen` · Quelle: modules/assistent/dimensionen.js:38 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0816** · J21 · Heute-Reiter / Josan des MA (Morgen-Briefing, Abendbericht) · 1 · [TEIL] · Schlüssel: `josan.ma_heute` · Quelle: lib/assistent/heute.js:25 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0817** · J22 · Stimme (diktieren, vorlesen) · 1 · [OK] · Schlüssel: `—` · Quelle: modules/assistent/stimme.js:27 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss —_
### Assistenten (STI/GED)

- **E-0818** · J23 · Woher? / Herkunft (Tabelle, Datum, Filter jeder Zahl) · 1 · [TEIL] · Schlüssel: `josan.woher` · Quelle: lib/smart/herkunft.js:294 · _Kleines Gebäude im Organ STI/GED, Kabel zu Anschluss 7_
### Assistenten (STI)

- **E-0819** · J24 · Katalog ‚Was kann ich dich fragen?‘ · 1 · [TEIL] · Schlüssel: `fiche josan-katalog-ziel-1214` · Quelle: lib/smart/katalog.js · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0820** · J26 · Morgen / Abend · 1 · [TEIL] · Schlüssel: `smart.morgen_abend` · Quelle: lib/assistent/morgen.js:141 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 1,7_
### Assistenten (GED)

- **E-0821** · S2 · Später / Nicht so · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/smart/aufschub.js · _Kleines Gebäude im Organ GED, Kabel zu Anschluss (1 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (STI)

- **E-0822** · S3 · ‚Josan denkt mit‘ (Band / Beifahrer) · 1 · [TEIL] · Schlüssel: `smart.band_sieben` · Quelle: lib/smart/beifahrerPlan.js:170 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
- **E-0823** · S4 · Lage (Startschirm je Profil) · 1 · [OK] · Schlüssel: `smart.ziele_44` · Quelle: lib/smart/lage.js:141 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 6,7_
- **E-0824** · S5 · Startseite / startTag · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/smart/startseite.js:26 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
### Assistenten (STI/GED)

- **E-0825** · S6 · Verbunden (8 Objekte) → Faden des Objekts · 1 · [TEIL] · Schlüssel: `smart.verbunden_alle, zwilling:concept_reste_1213` · Quelle: lib/smart/verbunden.js:1197 · _Kleines Gebäude im Organ STI/GED, Kabel zu Anschluss 7_
### Assistenten (GED)

- **E-0826** · S7 · Dossier (offen / aufgeschoben / erledigt) · 1 · [TEIL] · Schlüssel: `schreib_zeile.dossiers` · Quelle: lib/smart/dossier.js:307 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss 6_
- **E-0827** · S8 · Bilanz ‚Was hat Josan diese Woche verhindert?‘ + Gerettete Stunden · 1 · [OK] · Schlüssel: `smart:bilanz_luecke, zwilling:bilanz_gemessen_1213` · Quelle: lib/smart/bilanz.js:88 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss 6_
- **E-0828** · S9 · Wörterbuch der Maison · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/smart/woerterbuch.js · _Kleines Gebäude im Organ GED, Kabel zu Anschluss (6 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (SIN)

- **E-0829** · S10 · Radar (letzte Audit-Probe je Baustelle) · 1 · [OK] · Schlüssel: `smart.radar_lage, zwilling:raccord_36_1213` · Quelle: modules/smart/radarRepository.js:22 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 6_
### Assistenten (STI)

- **E-0830** · S11 · Ziele (Lage) · 1 · [TEIL] · Schlüssel: `smart.ziele_44` · Quelle: modules/smart/lageZiele.js · _Kleines Gebäude im Organ STI, Kabel zu Anschluss —_
### Assistenten (GED/HAN)

- **E-0831** · S12 · Auftragsbuch Server / Später · 1 · [TEIL] · Schlüssel: `fiche smart-auftragsbuch-server` · Quelle: modules/smart/auftragRepository.js · _Kleines Gebäude im Organ GED/HAN, Kabel zu Anschluss 5_
### Assistenten (STI)

- **E-0832** · S13 · Tagesvers · 1 · [OK] · Schlüssel: `—` · Quelle: modules/smart/tagesvers.js:12 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss —_
### Assistenten (SIN)

- **E-0833** · P1 · Zu tun (Planungsassistent) · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/planung/zuTunGruppen.js:32 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 1_
### Assistenten (VSL)

- **E-0834** · P2 · Vorschlag (Woche / Tag / Schicht vorschlagen) · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213, q3_konzept, raccord_36` · Quelle: lib/planung/wochenVorschlag.js:62 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 2,3_
- **E-0835** · P3 · Kandidaten-Rang (Reiter ‚Wirkung‘) · 1 · [OK] · Schlüssel: `zwilling:raccord_36_1213, ort_im_rang, notation_im_rang (aus)` · Quelle: einsatzsteuerung/components/AssistentPanel.jsx:130 ; r36/klassement.js · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 2,3,6_
### Assistenten (GED)

- **E-0836** · P4 · Planungsstil · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/planungsstil.js:112 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss (6 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (VSL)

- **E-0837** · P5 · Strategie (7 Strategien) + Reihenfolge der Vorschläge · 1 · [TEIL] · Schlüssel: `—` · Quelle: einsatzsteuerung/logic.js:4144 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIM)

- **E-0838** · P6 · Ersatz vorschlagen / Was wäre wenn / Vergleich / Fairness · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/planung/wochenLots.js:59 ; PlanungsVergleich.jsx:29 · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss (4 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (HAN)

- **E-0839** · P7 · Plan per Satz (‚Plane Hanau am Montag …‘) · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/planung/planSatz.js:38 · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
### Assistenten (SIM)

- **E-0840** · P8 · Diese Woche prüfen (Zwilling-Blase) · 1 · [TEIL] · Schlüssel: `smart.zwilling_woche` · Quelle: einsatzsteuerung/wochePruefen.js:35 · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss 4_
### Assistenten (SIN)

- **E-0841** · P10 · Kontingent nach Vertrag · 1 · [TEIL] · Schlüssel: `planung:vertrag_kontingent_1119` · Quelle: lib/planung/vertragsKontingent.js:77 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 1_
- **E-0842** · P11 · Sollbesetzung / ArbZG-Tor / Schutz bestätigter Schicht · 1 · [TEIL] · Schlüssel: `planung:arbzg_streng` · Quelle: lib/sollBesetzung.js:28 ; lib/arbzgSchreiben.js · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 1_
### Assistenten (STÖ/VSL)

- **E-0843** · P13 · Plan senden → Mitgezogen · 1 · [OK] · Schlüssel: `zwilling:q3_konzept_1213, ein_zustand, q5_t7` · Quelle: einsatzsteuerung/components/PlanSendenKnopf.jsx ; q3/mitziehen.js · _Kleines Gebäude im Organ STÖ/VSL, Kabel zu Anschluss 1,3_
### Assistenten (VSL)

- **E-0844** · P15 · Adress-Vorschlag · 1 · [TEIL] · Schlüssel: `—` · Quelle: einsatzsteuerung/adressVorschlag.js · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (REG)

- **E-0845** · Z2 · Brücke der Assistenten (Befunde → File) · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213, alle_sinne` · Quelle: modules/zwillingZustand/assistenten.js:24, :48 · _Kleines Gebäude im Organ REG, Kabel zu Anschluss 2_
- **E-0846** · Z9 · Engpass führt (Engpass ordnet die Ablauf-Listen) · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: q2rest/engpassFuehrt.js ; EngpassKarte.jsx · _Kleines Gebäude im Organ REG, Kabel zu Anschluss 3_
### Assistenten (VSL)

- **E-0847** · Z12 · Alle Vorschläge nach Wirkung · 1 · [OK] · Schlüssel: `zwilling:q3_konzept_1213` · Quelle: q3/alleVorschlaege.js · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 3_
### Assistenten (SIN)

- **E-0848** · Z14 · Ablauf-Kontrolle (Schritt übersprungen, verspätet, Titular ohne Vertretung) · 1 · [OK] · Schlüssel: `zwilling:ablauf_kontrolle_1213` · Quelle: etape6/kontrolle.js ; RPC zwilling_ablauf_kontrolle · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
### Assistenten (GED)

- **E-0849** · Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querwirkung · 1 · [OK] · Schlüssel: `n3:q2_reste_1213, zwilling:leitstand_voll_1213` · Quelle: q2rest/prognoseIst.js ; leitstand/lernen.js · _Kleines Gebäude im Organ GED, Kabel zu Anschluss 6_
### Assistenten (HAN)

- **E-0850** · Z29 · Ereignis-Start (‚Vom Ereignis gestartet‘) · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: q2rest/ereignisStart.js ; migr. 20261213661000 · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
### Assistenten (VOR/STI)

- **E-0851** · Z30 · Bilanz Plan / Tempo / Ziele des Tages / Abschluss-Hindernisse · 1 · [OK] · Schlüssel: `zwilling:q3_konzept_1213, q5_t7, q2` · Quelle: q3/bilanzPlan.js ; q5t7/tempo.js ; q2/zieleDesTages.js ; q2/abschlussHindernisse.js · _Kleines Gebäude im Organ VOR/STI, Kabel zu Anschluss 7_
### Assistenten (STI/GED)

- **E-0852** · N13 · Ziele / Zielgespräch / Fristen / Diktat (Tagesbericht) · 1 · [TEIL] · Schlüssel: `tagesbericht:ziele, tagesbericht:diktat` · Quelle: modules/tagesbericht/ziele.js, zielgespraech.js, fristen.js, diktat.js · _Kleines Gebäude im Organ STI/GED, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIN)

- **E-0853** · L1 · Lohn-Prüfassistent (~18 Ursachen, Rolle, nie ein Betrag) · 1 · [OK] · Schlüssel: `zwilling:lohn_pruefung_1213 + alle_sinne + ein_zustand` · Quelle: modules/lohn/pruefassistent.js:512 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
- **E-0854** · L2 · Klärung · 1 · [G] · Schlüssel: `—` · Quelle: modules/lohn/klaerung.js · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0855** · L3 · Büro-Plausi · 1 · [G] · Schlüssel: `lohn:algo_okt_1114` · Quelle: modules/lohn/bueroPlausi.js:43 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0856** · L4 · Vormonatsvergleich · 1 · [G] · Schlüssel: `—` · Quelle: modules/lohn/vormonatVergleich.js:9 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (VOR)

- **E-0857** · L5 · Lohn ≈ (Schätzband im Wochenplan) · 1 · [G] · Schlüssel: `—` · Quelle: lib/lohnWocheSchaetzung.js · _Kleines Gebäude im Organ VOR, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIN)

- **E-0858** · LN1 · LN-Prüfscore · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: modules/ln/pruefscore.js:53 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
- **E-0859** · LN2 · LN Postfach-Radar · 1 · [OK] · Schlüssel: `zwilling:ein_zustand_1213` · Quelle: modules/ln/postfachRadar.js:92 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
### Assistenten (HAN)

- **E-0860** · LN4 · LN Vorbereitung (nur auf Wunsch) · 1 · [TEIL] · Schlüssel: `ln:vorbereitet_nur_auf_wunsch` · Quelle: components/LnwVorbereitung.jsx:83 · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
- **E-0861** · LN5 · LN-Versand (Montag 08:00, volle Vorschau) · 1 · [TEIL] · Schlüssel: `ln:mail_ms_1203, ln:versand_vorschau_voll_1212` · Quelle: modules/projekte/lnVersand/* ; edge ln-mail · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss (5)_
### Assistenten (VSL)

- **E-0862** · LN6 · LN-Optimierung (7 Vorschläge aus 117 LN) · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/lnOptimierung.js · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0863** · LN7 · Rechnung-Abgleich · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/ln/components/RechnungAbgleich.jsx · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0864** · LN8 · LN-Abruf-Vorschlag · 1 · [TEIL] · Schlüssel: `projekte:ln_abruf_vorschlag_1204` · Quelle: lib/lv/lnAbrufTabelle.js:104 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss —_
### Assistenten (SIN)

- **E-0865** · PJ1 · LV-Wächter / Alarm-Zentrale (25 %) · 1 · [OK] · Schlüssel: `concept:lv_waechter_1214 + alle_sinne + ein_zustand` · Quelle: projekte/components/LvWaechter.jsx:26 ; alarmZentrale.js:40 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2,3_
### Assistenten (REG)

- **E-0866** · PJ2 · Soll aus LV-Gruppen · 1 · [TEIL] · Schlüssel: `projekte:soll_lv_gruppen_1212` · Quelle: modules/projekte/sollLvGruppen1212.js:80 · _Kleines Gebäude im Organ REG, Kabel zu Anschluss —_
### Assistenten (VOR/VSL)

- **E-0867** · PJ3 · Nachtrag-Tracker / NT-Vorschlag / Nachtrag-Kandidaten · 1 · [TEIL] · Schlüssel: `trackerSchalter1204, n3:q2_reste_1213` · Quelle: modules/projekte/tracker.js ; nachtragModell.js ; behinderungKandidaten.js · _Kleines Gebäude im Organ VOR/VSL, Kabel zu Anschluss —_
### Assistenten (SIM/VOR)

- **E-0868** · PJ4 · Machbarkeit prüfen + Variante · 1 · [TEIL] · Schlüssel: `zwilling:raccord_36_1213 (Erfahrung)` · Quelle: lib/zwilling/machbarkeit.js:208 ; variante.js · _Kleines Gebäude im Organ SIM/VOR, Kabel zu Anschluss 4,6_
### Assistenten (SIN)

- **E-0869** · PR1 · Sicherungsplan einlesen (SiPla / BeTra) · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/projektierung/siplaLesen.js · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
### Assistenten (VSL/SIN)

- **E-0870** · PR2 · Besetzungsvorschlag / Besetzungsabgleich · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: besetzungVorschlag.js ; SchichtProjektierung.jsx:169 · _Kleines Gebäude im Organ VSL/SIN, Kabel zu Anschluss 2_
### Assistenten (VSL)

- **E-0871** · PR3 · Lageplan automatisch / Prüfungen / heute zu tun / Bedarf · 1 · [TEIL] · Schlüssel: `—` · Quelle: lageplanAuto.js ; bedarf.js · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 7_
- **E-0872** · PR4 · KI-Hilfe ‚Vorschläge der KI holen‘ · 1 · [TEIL] · Schlüssel: `haus.ki (aus)` · Quelle: modules/projektierung/kiHilfe.js:44 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIM)

- **E-0873** · PR5 · Kalkulation ‚Was wäre wenn: Geschwindigkeit ± km/h‘ · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/projektierung/kalkulation.js · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss (4 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (SIN)

- **E-0874** · KS1 · Plausibilität (Score je Anfrage) · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: modules/kraftstoff/plausibilitaet.js · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
### Assistenten (VOR)

- **E-0875** · KS2 · Verbrauchsschätzung / Wochenprognose / Server-Alarm · 1 · [TEIL] · Schlüssel: `zwilling:verlauf_ehrlich_1213` · Quelle: verbrauchSchaetzung.js ; wochenPrognose.js:60 ; edge ks-schaetz-waechter · _Kleines Gebäude im Organ VOR, Kabel zu Anschluss 7_
### Assistenten (SIN)

- **E-0876** · KS3 · Doppelbeleg · 1 · [TEIL] · Schlüssel: `—` · Quelle: doppelbeleg.js:79 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (VSL)

- **E-0877** · KS4 · Zuordnung-Vorwahl / Start-Vorschlag / OCR · 1 · [TEIL] · Schlüssel: `—` · Quelle: zuordnungVorwahl.js:9 ; ocr.js · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (HAN)

- **E-0878** · KS5 · Lexoffice-Versand + Geld-Autopilot · 1 · [OK] · Schlüssel: `kraftstoff:lexoffice_status_1201, autopilot:geld_1214` · Quelle: lexofficeStatus.js ; geldAutopilot1214.js ; edge lexoffice-tankbeleg · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
### Assistenten (SIM)

- **E-0879** · KS7 · Szenario Kraftstoffpreis €/l · 1 · [TEIL] · Schlüssel: `—` · Quelle: legacy/App.jsx:17628 · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss (4 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (VSL)

- **E-0880** · FG1 · Vorschläge Fahrgemeinschaft (Umweg, Ersparnis) · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/fahrgemeinschaft/logic.js ; FgVorschlaege.jsx:40 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 3,5_
### Assistenten (SIM)

- **E-0881** · FG2 · Szenarien A–D · 1 · [OK] · Schlüssel: `zwilling:q6_konzept_1213` · Quelle: szenarien.js:108 ; q6/FgSzenarioUebernehmen.jsx · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss 4_
### Assistenten (SIN)

- **E-0882** · FG3 · Nicht optimiert (Indikator) · 1 · [TEIL] · Schlüssel: `—` · Quelle: indikator.js:49 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
- **E-0883** · FG4 · Probleme (Fahrer ausgefallen …) → File · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: FahrgemeinschaftBereich.jsx:121 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
### Assistenten (VSL)

- **E-0884** · U1 · Unterkunft-Entscheidung / Tankgeld oder Unterkunft · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/unterkunft/entscheidung.js:141 ; tankgeld.js:90 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 3_
### Assistenten (SIN)

- **E-0885** · U2 · Automatische Prüfung / Neubewertung / Bedarf aus dem Plan · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: pruefung.js:129 ; UnterkunftWaechter.jsx:73 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
- **E-0886** · U3 · Leerstand (bezahltes leeres Bett) · 1 · [OK] · Schlüssel: `zwilling:objekt_unterkunft_1213` · Quelle: UnterkunftWaechter.jsx:244 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
### Assistenten (GED)

- **E-0887** · U4 · Erfahrung Unterkunft · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/unterkunft/erfahrung.js:38 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss (6 fehlt) (Kabel gepunktet: isoliert)_
### Assistenten (VSL)

- **E-0888** · U5 · Übersicht ‚Vorschläge, keine Entscheidungen‘ · 1 · [TEIL] · Schlüssel: `—` · Quelle: UnterkunftUebersicht.jsx · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIN/VSL)

- **E-0889** · M1 · Nachbestell-Radar / Wächter / Lagerwarnung · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: modules/material/logic.js:544 ; MaterialWaechter.jsx:21 · _Kleines Gebäude im Organ SIN/VSL, Kabel zu Anschluss 2_
### Assistenten (VSL)

- **E-0890** · F1 · Was der Fuhrpark unnötig kostet · 1 · [TEIL] · Schlüssel: `—` · Quelle: FuhrparkBereich.jsx:508 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIN)

- **E-0891** · ST2 · Befunde (Ursache bestätigt vs Hypothese) · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/statistik/befunde.js · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
### Assistenten (GED)

- **E-0892** · ST3 · Entscheidungscenter (Entscheidungen bis zur gemessenen Wirkung) · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213` · Quelle: modules/statistik/entscheidungen.js ; WirtschaftCockpit.jsx:71 · _Kleines Gebäude im Organ GED, Kabel zu Anschluss 2_
### Assistenten (VSL)

- **E-0893** · NO1 · Notenvorschlag (Zuverlässigkeit → Note) · 1 · [OK] · Schlüssel: `zwilling:alle_sinne_1213, notation_im_rang (aus)` · Quelle: modules/notation/logic.js:76 · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss 2,3_
### Assistenten (VOR)

- **E-0894** · VW1 · Vorschau (Dokumente / TÜV / Führerschein / Material, 1–365 T) · 1 · [OK] · Schlüssel: `n3:q2_reste_1213` · Quelle: lib/vorschauAblauf.js:167 · _Kleines Gebäude im Organ VOR, Kabel zu Anschluss 1,7_
### Assistenten (HAN)

- **E-0895** · VW2 · Dokument anfordern automatisch · 1 · [OK] · Schlüssel: `autopilot:verw_1214 (≥ 4)` · Quelle: verwaltung/autopilot/dokumentAnfordernAuto.js · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 5_
### Assistenten (SIN)

- **E-0896** · VW4 · Pflichten-Deckung (7 Ergebnisse) · 1 · [OK] · Schlüssel: `concept:lv_waechter_1214 + alle_sinne` · Quelle: lib/pflichten/deckung.js ; PflichtenDeckung.jsx:98 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 2_
- **E-0897** · VW5 · Audit-Probe / Compliance-Radar / Nichtkonformitäten / Auditmappe · 1 · [OK] · Schlüssel: `—` · Quelle: lib/audit/probe.js:360 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss 6_
- **E-0898** · VW6 · QM Nachfassen / Parcours / QM-Lage · 1 · [TEIL] · Schlüssel: `audit:parcours_gefuehrt` · Quelle: modules/audit/nachfassen.js:52 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
### Assistenten (STI)

- **E-0899** · VW7 · Kennzahlen-Schirm · 1 · [TEIL] · Schlüssel: `audit:kennzahlen_schirm` · Quelle: modules/kennzahlenSchirm/KennzahlenSchirm.jsx:19 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0900** · VW8 · Cockpit Metier · 1 · [TEIL] · Schlüssel: `cockpit:metier` · Quelle: modules/cockpitMetier/CockpitMetier.jsx:24 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 1_
### Assistenten (VSL)

- **E-0901** · VW9 · Funktionsliste ‚Vorschläge des Systems‘ · 1 · [TEIL] · Schlüssel: `—` · Quelle: verwaltung/components/FunktionsListe.jsx · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (STI)

- **E-0902** · T1 · Glocke / Notifications / Push · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/notifications/ereignisse.js ; waechterUhr.js:55 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss —_
### Assistenten (SIN)

- **E-0903** · T2 · Server-Wächter (≈ 50 pg_cron-Aufgaben: dokumente-ablauf, fuhrpark-tuev-60, fs-60, adac, material-bestand, miete-ende, ln-fehlt, n3-lv-verbrauch, au-fehlt-server, zwilling-kette-woche-mahnen …) · 1 · [TEIL] · Schlüssel: `divers` · Quelle: supabase/migrations/* (51 Dateien mit cron.schedule) · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss (2 teilweise)_
### Assistenten (HAN)

- **E-0904** · T3 · Todo Erinnerungs-Wächter / Server-Erinnerung · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/todo/erinnerungsWaechter.js · _Kleines Gebäude im Organ HAN, Kabel zu Anschluss 1_
### Assistenten (SIN)

- **E-0905** · T5 · Sentinelle (Invarianten, Planbarkeit) · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/sentinelle.js:70 · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0906** · T6 · Diagnose (Systemgesundheit, Admin) · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/diagnose/* · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss —_
### Assistenten (STI)

- **E-0907** · T7 · Suche · 1 · [TEIL] · Schlüssel: `—` · Quelle: lib/globalSuche.js:53 · _Kleines Gebäude im Organ STI, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (VSL)

- **E-0908** · T8 · Datencenter ‚Zu klären‘ · 1 · [TEIL] · Schlüssel: `—` · Quelle: datencenter/components/DatencenterSituationen.jsx · _Kleines Gebäude im Organ VSL, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (SIN)

- **E-0909** · T9 · Plan geändert (Phase C) · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/phasec/planVeraltetSicht.js · _Kleines Gebäude im Organ SIN, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
### Assistenten (STI)

- **E-0910** · T10 · Postfach je Domäne · 1 · [TEIL] · Schlüssel: `—` · Quelle: modules/postfachDomaenen/logik.js · _Kleines Gebäude im Organ STI, Kabel zu Anschluss — (Kabel gepunktet: isoliert)_
- **E-0911** · MA1 · Mein Stand (Zwilling MA) · 1 · [OK] · Schlüssel: `zwilling:ma_erweitert_1208` · Quelle: modules/zwillingMa/kette.js ; ZwillingMaAnsicht.jsx · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_
### Assistenten (STI/VOR)

- **E-0912** · MA3 · Lage MA / Beifahrer MA / Vorschau MA / Pastille · 1 · [TEIL] · Schlüssel: `smart.ma_pastille` · Quelle: lib/smart/lageMitarbeiter.js · _Kleines Gebäude im Organ STI/VOR, Kabel zu Anschluss 7_
### Assistenten (SIM)

- **E-0913** · MA4 · Tutorial (Übungsmodus ‚Beispieldaten, nichts wird gespeichert‘) · 1 · [OK] · Schlüssel: `zwilling:leitstand_voll_1213` · Quelle: modules/tutorial/TutorialStart.jsx:76 · _Kleines Gebäude im Organ SIM, Kabel zu Anschluss 4_
### Assistenten (STI)

- **E-0914** · MA5 · DeinStand / Heute (MA) · 1 · [TEIL] · Schlüssel: `maEinfachAn` · Quelle: modules/maHeute/components/DeinStand.jsx · _Kleines Gebäude im Organ STI, Kabel zu Anschluss 7_

### Les 184 assistants (par organe)

Code · nom · organe · raccord · lien · élément · fichier. Un assistant déjà présent ailleurs renvoie à cet élément.

**STI** (29)

- J1 · Josan-Knopf (+ Pastille, Tiroir) · Anschluss 7 · JA · [OK] · E-0798 · `smart.ma_pastille` · modules/smart/components/JosanKnopf.jsx:40
- J2 · Frage an Josan (Faktenraum, 6 Sprachen) · Anschluss 7 · TEIL · [TEIL] · E-0799 · `—` · lib/assistent/faktenraum.js:169
- J3 · Josan voll (80 Domänen gelesen) · Anschluss 7 · JA · [OK] · E-0800 · `josan:wissen_voll_1213` · lib/assistent/wissen/stellen.js
- J4 · Josan Kette (‚Was ist der Engpass?‘) · Anschluss 7 · JA · [OK] · E-0801 · `josan:wissen_kette_1213` · lib/assistent/wissen/gruppe-zwilling-kette.js
- J8 · Handbuch ‚Wie mache ich…?‘ · Anschluss — · — · [OK] · E-0805 · `josan.deutsch_zuerst` · lib/assistent/handbuch.js:43
- J9 · KI-Umformulierung ‚Verstanden als: …‘ + KI-Schalter · Anschluss — · — · [OK] · E-0806 · `smart.kein_modell, smart.ki_knopf` · modules/assistent/ki.js:28
- J20 · Dimensionen in der Antwort · Anschluss 7 · TEIL · [TEIL] · E-0815 · `josan.dimensionen` · modules/assistent/dimensionen.js:38
- J21 · Heute-Reiter / Josan des MA (Morgen-Briefing, Abendbericht) · Anschluss 7 · TEIL · [TEIL] · E-0816 · `josan.ma_heute` · lib/assistent/heute.js:25
- J22 · Stimme (diktieren, vorlesen) · Anschluss — · — · [OK] · E-0817 · `—` · modules/assistent/stimme.js:27
- J24 · Katalog ‚Was kann ich dich fragen?‘ · Anschluss 7 · TEIL · [TEIL] · E-0819 · `fiche josan-katalog-ziel-1214` · lib/smart/katalog.js
- J26 · Morgen / Abend · Anschluss 1,7 · TEIL · [TEIL] · E-0820 · `smart.morgen_abend` · lib/assistent/morgen.js:141
- S3 · ‚Josan denkt mit‘ (Band / Beifahrer) · Anschluss 7 · TEIL · [TEIL] · E-0822 · `smart.band_sieben` · lib/smart/beifahrerPlan.js:170
- S4 · Lage (Startschirm je Profil) · Anschluss 6,7 · JA · [OK] · E-0823 · `smart.ziele_44` · lib/smart/lage.js:141
- S5 · Startseite / startTag · Anschluss 7 · TEIL · [TEIL] · E-0824 · `—` · lib/smart/startseite.js:26
- S11 · Ziele (Lage) · Anschluss — · TEIL · [TEIL] · E-0830 · `smart.ziele_44` · modules/smart/lageZiele.js
- S13 · Tagesvers · Anschluss — · — · [OK] · E-0832 · `—` · modules/smart/tagesvers.js:12
- Z17 · Mein Regelkreis · Anschluss 7 · JA · [OK] · E-0481 · `zwilling:profil_regelkreis_1213` · etape4/profilRegelkreis.js ; ProfilRegelkreis.jsx:64
- Z18 · Zwilling-Band + 6 Gesten · Anschluss 7 · JA · [OK] · E-0665 · `zwilling:modul_band_1213` · etape5/ZwillingModulBand.jsx:122
- Z24 · ZwillingAccueil · Anschluss 7 · JA · [OK] · E-0482 · `zwilling:raccord_7_1213` · raccord7/ZwillingAccueil.jsx
- Z25 · StimmeGesamt · Anschluss 7 · JA · [OK] · E-0484 · `zwilling:raccord_7_1213` · raccord7/StimmeGesamt.jsx
- N11 · Mein digitaler Zwilling (+ Fokus, Tag) · Anschluss 7 · JA · [OK] · E-0480 · `zwilling:mein_zwilling_1205, mein_fokus_1208` · modules/tagesbericht/components/MeinZwilling.jsx:64
- VW7 · Kennzahlen-Schirm · Anschluss — · ISO · [TEIL] · E-0899 · `audit:kennzahlen_schirm` · modules/kennzahlenSchirm/KennzahlenSchirm.jsx:19
- VW8 · Cockpit Metier · Anschluss 1 · TEIL · [TEIL] · E-0900 · `cockpit:metier` · modules/cockpitMetier/CockpitMetier.jsx:24
- T1 · Glocke / Notifications / Push · Anschluss — · TEIL · [TEIL] · E-0902 · `—` · modules/notifications/ereignisse.js ; waechterUhr.js:55
- T7 · Suche · Anschluss — · ISO · [TEIL] · E-0907 · `—` · lib/globalSuche.js:53
- T10 · Postfach je Domäne · Anschluss — · ISO · [TEIL] · E-0910 · `—` · modules/postfachDomaenen/logik.js
- MA1 · Mein Stand (Zwilling MA) · Anschluss 7 · JA · [OK] · E-0911 · `zwilling:ma_erweitert_1208` · modules/zwillingMa/kette.js ; ZwillingMaAnsicht.jsx
- MA2 · MaZwilling (Bande + Tiroir in ‚Heute‘) · Anschluss 7 · JA · [OK] · E-0483 · `zwilling:raccord_7_1213` · raccord7/MaZwilling.jsx
- MA5 · DeinStand / Heute (MA) · Anschluss 7 · TEIL · [TEIL] · E-0914 · `maEinfachAn` · modules/maHeute/components/DeinStand.jsx

**SIM** (15)

- J5 · Josan Szenario (‚Was wäre wenn X ausfällt / Baustelle stoppt‘) · Anschluss 4,7 · JA · [OK] · E-0802 · `josan:voll_handeln_1213` · lib/assistent/wissen/szenario.js
- P6 · Ersatz vorschlagen / Was wäre wenn / Vergleich / Fairness · Anschluss (4 fehlt) · ISO · [TEIL] · E-0838 · `—` · lib/planung/wochenLots.js:59 ; PlanungsVergleich.jsx:29
- P8 · Diese Woche prüfen (Zwilling-Blase) · Anschluss 4 · TEIL · [TEIL] · E-0840 · `smart.zwilling_woche` · einsatzsteuerung/wochePruefen.js:35
- P9 · Zwilling starten (Simulationsmodus des Wochenplans — Homonym!) · Anschluss (4 fehlt) · ISO · [TEIL] · E-0125 · `— (Wortlaut 455)` · legacy/App.jsx:11846 ; zwillingBlase.js
- P12 · Impakt / Konsequenzen / Wirkung vorab · Anschluss 4,7 · JA · [OK] · E-0667 · `zwilling:modul_band_1213, concept:impakt_vor_speichern_1214` · lib/impakt.js:28 ; etape5/ImpaktVorschau.jsx
- Z10 · Gemeinsamer Simulator (Frist, Vertretung, Personal, Baustelle, Ablauf-Ausfall, FG, Neue Baustelle ; Und wenn?) · Anschluss 4 · JA · [OK] · E-0611 · `zwilling:leitstand_voll_1213, q6, q2` · leitstand/simulator.js ; etape5/WasWaerePanel.jsx:138
- Z22 · Übung mit der Vorwoche · Anschluss 4 · JA · [OK] · E-0623 · `zwilling:vorwoche_uebung_1213` · uebung/vorwocheUebung.js
- Z23 · Übungswelt · Anschluss 4 · JA · [OK] · E-0622 · `zwilling:leitstand_voll_1213` · leitstand/uebungswelt.js
- N4 · Einstellung testen (Rejeu 4 echte Wochen) · Anschluss 4 · TEIL · [TEIL] · E-0430 · `zwilling:rejeu_reglage_1203, rejeu_global_1204` · modules/tagesbericht/rejeuReglage.js ; lib/zwilling/reglerSimulation.js
- N5 · Was wäre, wenn? (Netz: jemand fällt aus) · Anschluss 4 · JA · [OK] · E-0427 · `zwilling:was_waere_1203, _komplett_1204` · modules/tagesbericht/wasWaere.js, wasWaereKomplett.js
- N7 · Entlastung Einsatzleitung / Mein Teil des Netzes · Anschluss 4 · TEIL · [TEIL] · E-0403 · `zwilling:qv2_entlastung_1203` · entlastung.js ; qvLesen.js ; zwillingQv2.js
- PR5 · Kalkulation ‚Was wäre wenn: Geschwindigkeit ± km/h‘ · Anschluss (4 fehlt) · ISO · [TEIL] · E-0873 · `—` · modules/projektierung/kalkulation.js
- KS7 · Szenario Kraftstoffpreis €/l · Anschluss (4 fehlt) · ISO · [TEIL] · E-0879 · `—` · legacy/App.jsx:17628
- FG2 · Szenarien A–D · Anschluss 4 · JA · [OK] · E-0881 · `zwilling:q6_konzept_1213` · szenarien.js:108 ; q6/FgSzenarioUebernehmen.jsx
- MA4 · Tutorial (Übungsmodus ‚Beispieldaten, nichts wird gespeichert‘) · Anschluss 4 · JA · [OK] · E-0913 · `zwilling:leitstand_voll_1213` · modules/tutorial/TutorialStart.jsx:76

**VOR** (8)

- J6 · Josan Vorausblick (‚Was droht, was kommt‘) · Anschluss 7 · JA · [OK] · E-0803 · `josan:voll_handeln_1213` · lib/assistent/wissen/vorausblickVoll.js
- Z5 · Messung + Schätzung + Beobachter · Anschluss — · JA · [OK] · E-0058 · `zwilling:messung_alles_1213, q6_konzept` · messung/schaetzung.js ; q6/beobachter.js ; kettePremium/lvBeobachter.js
- Z13 · Vorausblick · Anschluss 7 · JA · [OK] · E-0053 · `zwilling:ablauf_kontrolle_1213, alle_sinne, q3, q2, q6` · etape6/vorausblick.js ; etape6/components/Vorausblick.jsx:105
- L5 · Lohn ≈ (Schätzband im Wochenplan) · Anschluss — · ISO · [G] · E-0857 · `—` · lib/lohnWocheSchaetzung.js
- PJ5 · Projekte-Zwilling · Anschluss 7 · JA · [OK] · E-0682 · `zwilling:modul_verhalten_1213` · verhalten/projekteZwilling.js
- KS2 · Verbrauchsschätzung / Wochenprognose / Server-Alarm · Anschluss 7 · TEIL · [TEIL] · E-0875 · `zwilling:verlauf_ehrlich_1213` · verbrauchSchaetzung.js ; wochenPrognose.js:60 ; edge ks-schaetz-waechter
- ST4 · Wirtschaftlichkeit gemessen und vorhergesagt · Anschluss 7 · JA · [OK] · E-0692 · `zwilling:modul_verhalten_1213` · verhalten/geldZwilling.js
- VW1 · Vorschau (Dokumente / TÜV / Führerschein / Material, 1–365 T) · Anschluss 1,7 · JA · [OK] · E-0894 · `n3:q2_reste_1213` · lib/vorschauAblauf.js:167

**SIM/SIN** (1)

- J7 · Fachfragen: Vergleichen, Simulieren, Anomalien, Prozeduren · Anschluss (4 fehlt) · ISO · [TEIL] · E-0804 · `—` · lib/assistent/fachfragen.js:64

**HAN** (21)

- J10 · Aufträge (18 Ordres) · Anschluss 5 · TEIL · [TEIL] · E-0591 · `josan:voll_handeln_1213` · lib/assistent/auftragKatalog.js:298
- J11 · Plan schreiben (Plan-Tür, ArbZG, undo) · Anschluss 5 · TEIL · [TEIL] · E-0807 · `josan.handeln, josan.arbzg_tor` · lib/assistent/planTuer.js:139
- J12 · Dauerauftrag (‚Freitag 15 Uhr LN vorbereiten‘) · Anschluss 5 · JA · [OK] · E-0379 · `smart.dauerauftrag_server` · lib/assistent/dauerauftraege.js:58
- J16 · Relais / Staffelstab · Anschluss 5 · TEIL · [TEIL] · E-0811 · `fiche smart-staffelstab-lage` · lib/assistent/staffelstab.js
- J17 · Verfügbarkeit fragen · Anschluss — · ISO · [TEIL] · E-0812 · `assistent:verfuegbarkeit_fenster_1130` · lib/assistent/verfuegbarkeitAntwort.js:25
- P7 · Plan per Satz (‚Plane Hanau am Montag …‘) · Anschluss 5 · TEIL · [TEIL] · E-0839 · `—` · lib/planung/planSatz.js:38
- P14 · Autopilot Planung (‚Heute automatisch erledigt: n‘) · Anschluss 5 · JA · [OK] · E-0580 · `autopilot:plan_1214` · modules/autopilotPlanung/AutopilotPlanKarte.jsx:63
- K1 · Ketten (ein Ja → bewachte Schritte) · Anschluss 5 · JA · [OK] · E-0158 · `zwilling:alle_sinne_1213, ablauf_kontrolle` · lib/ketten/kette.js:152
- K3 · Ketten Neuer Auftrag / Baustellenende / Aufnahme / Audit-Probe · Anschluss 5 · TEIL · [TEIL] · E-0173 · `—` · lib/ketten/neuerAuftrag.js …
- Z20 · Band handeln · Anschluss 5 · JA · [OK] · E-0668 · `zwilling:modul_verhalten_1213` · verhalten/bandHandeln.js
- Z29 · Ereignis-Start (‚Vom Ereignis gestartet‘) · Anschluss 5 · JA · [OK] · E-0850 · `n3:q2_reste_1213` · q2rest/ereignisStart.js ; migr. 20261213661000
- N3 · Stufen 0–3 / Alles auf Stufe 3 außer Lohn / Pause fragt · Anschluss 5 · JA · [OK] · E-0384 · `netz:stufe3_vorschlag_1204, netz:pause_fragt_1204` · modules/tagesbericht/stufe3Vorschlag.js, pauseFragt.js
- N15 · Vertretung / Übergabe (Tagesbericht D) · Anschluss 5 · TEIL · [TEIL] · E-0240 · `—` · vertretungQuelle.js ; uebergabe.js
- LN4 · LN Vorbereitung (nur auf Wunsch) · Anschluss 5 · TEIL · [TEIL] · E-0860 · `ln:vorbereitet_nur_auf_wunsch` · components/LnwVorbereitung.jsx:83
- LN5 · LN-Versand (Montag 08:00, volle Vorschau) · Anschluss (5) · TEIL · [TEIL] · E-0861 · `ln:mail_ms_1203, ln:versand_vorschau_voll_1212` · modules/projekte/lnVersand/* ; edge ln-mail
- KS5 · Lexoffice-Versand + Geld-Autopilot · Anschluss 5 · JA · [OK] · E-0878 · `kraftstoff:lexoffice_status_1201, autopilot:geld_1214` · lexofficeStatus.js ; geldAutopilot1214.js ; edge lexoffice-tankbeleg
- VW2 · Dokument anfordern automatisch · Anschluss 5 · JA · [OK] · E-0895 · `autopilot:verw_1214 (≥ 4)` · verwaltung/autopilot/dokumentAnfordernAuto.js
- T3 · Todo Erinnerungs-Wächter / Server-Erinnerung · Anschluss 1 · TEIL · [TEIL] · E-0904 · `—` · modules/todo/erinnerungsWaechter.js
- T11 · Autopilot Kommunikation · Anschluss 5 · JA · [OK] · E-0586 · `autopilot:komm_1214` · modules/tagesbericht/kommAutopilot.js
- T12 · Autopilot Ressourcen · Anschluss 5 · JA · [OK] · E-0584 · `autopilot:res_1214` · modules/autopilotRessourcen/RessourcenAutopilot.jsx:36
- T13 · Autopilot Terrain (Eskalation an die GF) · Anschluss 5 · JA · [OK] · E-0581 · `autopilot:terrain_1214` · modules/maHeute/autopilotTerrain/selbst.js

**SIN** (34)

- J13 · Veille ‚Sag mir, wenn …‘ · Anschluss — · TEIL · [TEIL] · E-0808 · `—` · lib/assistent/veille.js:90
- S1 · Kompass (Entscheidungs-File, ~36 Regeln) · Anschluss 1 · JA · [OK] · E-0145 · `immer` · lib/entscheidungen.js:1303
- S10 · Radar (letzte Audit-Probe je Baustelle) · Anschluss 6 · JA · [OK] · E-0829 · `smart.radar_lage, zwilling:raccord_36_1213` · modules/smart/radarRepository.js:22
- P1 · Zu tun (Planungsassistent) · Anschluss 1 · TEIL · [TEIL] · E-0833 · `—` · lib/planung/zuTunGruppen.js:32
- P10 · Kontingent nach Vertrag · Anschluss 1 · TEIL · [TEIL] · E-0841 · `planung:vertrag_kontingent_1119` · lib/planung/vertragsKontingent.js:77
- P11 · Sollbesetzung / ArbZG-Tor / Schutz bestätigter Schicht · Anschluss 1 · TEIL · [TEIL] · E-0842 · `planung:arbzg_streng` · lib/sollBesetzung.js:28 ; lib/arbzgSchreiben.js
- K6 · Kette veraltet · Anschluss — · TEIL · [TEIL] · E-0167 · `—` · lib/ketten/veraltet.js
- Z14 · Ablauf-Kontrolle (Schritt übersprungen, verspätet, Titular ohne Vertretung) · Anschluss — · JA · [OK] · E-0848 · `zwilling:ablauf_kontrolle_1213` · etape6/kontrolle.js ; RPC zwilling_ablauf_kontrolle
- Z28 · Diagnose-Zwilling (Frische, Fehler, Vorhersage gegen Ist) · Anschluss — · JA · [OK] · E-0705 · `zwilling:modul_verhalten_1213` · verhalten/diagnoseZwilling.js
- N8 · Messung des Netzes · Anschluss — · TEIL · [TEIL] · E-0431 · `zwilling:messung_1203` · netzMessung.js
- L1 · Lohn-Prüfassistent (~18 Ursachen, Rolle, nie ein Betrag) · Anschluss 2 · JA · [OK] · E-0853 · `zwilling:lohn_pruefung_1213 + alle_sinne + ein_zustand` · modules/lohn/pruefassistent.js:512
- L2 · Klärung · Anschluss — · ISO · [G] · E-0854 · `—` · modules/lohn/klaerung.js
- L3 · Büro-Plausi · Anschluss — · ISO · [G] · E-0855 · `lohn:algo_okt_1114` · modules/lohn/bueroPlausi.js:43
- L4 · Vormonatsvergleich · Anschluss — · ISO · [G] · E-0856 · `—` · modules/lohn/vormonatVergleich.js:9
- LN1 · LN-Prüfscore · Anschluss 2 · JA · [OK] · E-0858 · `zwilling:ein_zustand_1213` · modules/ln/pruefscore.js:53
- LN2 · LN Postfach-Radar · Anschluss 2 · JA · [OK] · E-0859 · `zwilling:ein_zustand_1213` · modules/ln/postfachRadar.js:92
- PJ1 · LV-Wächter / Alarm-Zentrale (25 %) · Anschluss 2,3 · JA · [OK] · E-0865 · `concept:lv_waechter_1214 + alle_sinne + ein_zustand` · projekte/components/LvWaechter.jsx:26 ; alarmZentrale.js:40
- PR1 · Sicherungsplan einlesen (SiPla / BeTra) · Anschluss — · TEIL · [TEIL] · E-0869 · `—` · modules/projektierung/siplaLesen.js
- KS1 · Plausibilität (Score je Anfrage) · Anschluss 2 · JA · [OK] · E-0874 · `zwilling:alle_sinne_1213` · modules/kraftstoff/plausibilitaet.js
- KS3 · Doppelbeleg · Anschluss — · ISO · [TEIL] · E-0876 · `—` · doppelbeleg.js:79
- KS6 · Kraftstoff-Zwilling · Anschluss 7 · JA · [OK] · E-0684 · `zwilling:modul_verhalten_1213` · verhalten/kraftstoffZwilling.js
- FG3 · Nicht optimiert (Indikator) · Anschluss — · TEIL · [TEIL] · E-0882 · `—` · indikator.js:49
- FG4 · Probleme (Fahrer ausgefallen …) → File · Anschluss 2 · JA · [OK] · E-0883 · `zwilling:alle_sinne_1213` · FahrgemeinschaftBereich.jsx:121
- U2 · Automatische Prüfung / Neubewertung / Bedarf aus dem Plan · Anschluss 2 · JA · [OK] · E-0885 · `zwilling:alle_sinne_1213` · pruefung.js:129 ; UnterkunftWaechter.jsx:73
- U3 · Leerstand (bezahltes leeres Bett) · Anschluss 2 · JA · [OK] · E-0886 · `zwilling:objekt_unterkunft_1213` · UnterkunftWaechter.jsx:244
- ST2 · Befunde (Ursache bestätigt vs Hypothese) · Anschluss — · TEIL · [TEIL] · E-0891 · `—` · modules/statistik/befunde.js
- VW4 · Pflichten-Deckung (7 Ergebnisse) · Anschluss 2 · JA · [OK] · E-0896 · `concept:lv_waechter_1214 + alle_sinne` · lib/pflichten/deckung.js ; PflichtenDeckung.jsx:98
- VW5 · Audit-Probe / Compliance-Radar / Nichtkonformitäten / Auditmappe · Anschluss 6 · JA · [OK] · E-0897 · `—` · lib/audit/probe.js:360
- VW6 · QM Nachfassen / Parcours / QM-Lage · Anschluss — · TEIL · [TEIL] · E-0898 · `audit:parcours_gefuehrt` · modules/audit/nachfassen.js:52
- VW10 · Aushang-Risiko / Unterweisung, PSA, Vorsorge vor der Schicht / Nachweis gegen Plan · Anschluss 7 · JA · [OK] · E-0732 · `zwilling:q2_konzept_1213, modul_verhalten` · q2/aushangRisiko.js ; verhalten/aushangVorSchicht.js
- T2 · Server-Wächter (≈ 50 pg_cron-Aufgaben: dokumente-ablauf, fuhrpark-tuev-60, fs-60, adac, material-bestand, miete-ende, ln-fehlt, n3-lv-verbrauch, au-fehlt-server, zwilling-kette-woche-mahnen …) · Anschluss (2 teilweise) · TEIL · [TEIL] · E-0903 · `divers` · supabase/migrations/* (51 Dateien mit cron.schedule)
- T5 · Sentinelle (Invarianten, Planbarkeit) · Anschluss — · ISO · [TEIL] · E-0905 · `—` · lib/sentinelle.js:70
- T6 · Diagnose (Systemgesundheit, Admin) · Anschluss — · TEIL · [TEIL] · E-0906 · `—` · modules/diagnose/*
- T9 · Plan geändert (Phase C) · Anschluss — · ISO · [TEIL] · E-0909 · `—` · modules/phasec/planVeraltetSicht.js

**SIN/STI** (1)

- J14 · Josan warnt vor · Anschluss 7 · TEIL · [TEIL] · E-0809 · `josan.vorwarnen` · modules/assistent/vorwarnen.js:79

**REG** (12)

- J15 · Zuständig (Verantwortungsmatrix ; ‚niemand zuständig‘) · Anschluss — · TEIL · [TEIL] · E-0810 · `josan.zustaendig` · modules/assistent/zustaendig.js:60
- S14 · Dimensionen SMART (7) · Anschluss — · JA · [OK] · E-0797 · `—` · lib/smart/dimensionen.js
- K5 · Kette → Kompass (kette_schritt_wartet) · Anschluss 1 · JA · [OK] · E-0166 · `fiche smart-kette-kompass` · lib/ketten/ketteKompass.js:80
- Z1 · Gemeinsamer Zustand (File Server) · Anschluss 1 · JA · [OK] · E-0144 · `zwilling:ein_zustand_1213` · modules/zwillingZustand/zustand.js:37
- Z2 · Brücke der Assistenten (Befunde → File) · Anschluss 2 · JA · [OK] · E-0845 · `zwilling:ein_zustand_1213, alle_sinne` · modules/zwillingZustand/assistenten.js:24, :48
- Z4 · Kette der Stunde + 8 Bedingungen · Anschluss — · JA · [OK] · E-0099 · `zwilling:stundenkette_1213` · zwillingRegler/stundenKette.js:32, :43
- Z7 · Regler / Eine Seite · Anschluss — · JA · [OK] · E-0592 · `zwilling:regler_1213, regler_eine_seite_1213` · etape7/ReglerSeite.jsx ; eineSeite/EineSeite.jsx:50
- Z9 · Engpass führt (Engpass ordnet die Ablauf-Listen) · Anschluss 3 · JA · [OK] · E-0846 · `n3:q2_reste_1213` · q2rest/engpassFuehrt.js ; EngpassKarte.jsx
- Z27 · Eine Verteilung · Anschluss 1 · JA · [OK] · E-0563 · `zwilling:eine_verteilung_1213` · lib/entscheidungen.js:1410
- N1 · Signal-Register / Verdrahtung / Katalog-Fusion · Anschluss 1 · JA · [OK] · E-0243 · `zwilling:kette_fusion_1204` · lib/zwilling/signalRegister.js ; verdrahtungKern.js ; katalog.js
- N10 · Signal-Regler / Kanal / Schwelle / Eskalation / Funktion / Schritt-Steuerung / Tempo · Anschluss — · JA · [OK] · E-0391 · `zwilling:*_1204, netz:signal_kanal_1204` · signalRegler.js ; signalKanal.js ; eskalationKette.js …
- PJ2 · Soll aus LV-Gruppen · Anschluss — · TEIL · [TEIL] · E-0866 · `projekte:soll_lv_gruppen_1212` · modules/projekte/sollLvGruppen1212.js:80

**GED** (12)

- J18 · Lernen ‚War das hilfreich? Ja/Nein‘ · Anschluss (6 fehlt) · ISO · [TEIL] · E-0813 · `josan.lernen` · lib/assistent/rueckmeldung.js:84
- J19 · Gedächtnis (Verlauf, Favoriten, Wachen) · Anschluss (6 fehlt) · ISO · [TEIL] · E-0814 · `fiche josan-gedaechtnis` · lib/assistent/gedaechtnis.js:45
- S2 · Später / Nicht so · Anschluss (1 fehlt) · ISO · [TEIL] · E-0821 · `—` · lib/smart/aufschub.js
- S7 · Dossier (offen / aufgeschoben / erledigt) · Anschluss 6 · TEIL · [TEIL] · E-0826 · `schreib_zeile.dossiers` · lib/smart/dossier.js:307
- S8 · Bilanz ‚Was hat Josan diese Woche verhindert?‘ + Gerettete Stunden · Anschluss 6 · JA · [OK] · E-0827 · `smart:bilanz_luecke, zwilling:bilanz_gemessen_1213` · lib/smart/bilanz.js:88
- S9 · Wörterbuch der Maison · Anschluss (6 fehlt) · ISO · [TEIL] · E-0828 · `—` · lib/smart/woerterbuch.js
- P4 · Planungsstil · Anschluss (6 fehlt) · ISO · [TEIL] · E-0836 · `—` · lib/planungsstil.js:112
- Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querwirkung · Anschluss 6 · JA · [OK] · E-0849 · `n3:q2_reste_1213, zwilling:leitstand_voll_1213` · q2rest/prognoseIst.js ; leitstand/lernen.js
- N6 · Das Netz lernt · Anschluss 6 · TEIL · [TEIL] · E-0383 · `zwilling:lernen_1203, _komplett_1204` · modules/tagesbericht/zwillingLernen.js
- N12 · Tagesbericht Lernen · Anschluss — · ISO · [TEIL] · E-0382 · `tagesbericht:lernen` · modules/tagesbericht/lernen.js
- U4 · Erfahrung Unterkunft · Anschluss (6 fehlt) · ISO · [TEIL] · E-0887 · `—` · modules/unterkunft/erfahrung.js:38
- ST3 · Entscheidungscenter (Entscheidungen bis zur gemessenen Wirkung) · Anschluss 2 · JA · [OK] · E-0892 · `zwilling:alle_sinne_1213` · modules/statistik/entscheidungen.js ; WirtschaftCockpit.jsx:71

**STI/GED** (3)

- J23 · Woher? / Herkunft (Tabelle, Datum, Filter jeder Zahl) · Anschluss 7 · TEIL · [TEIL] · E-0818 · `josan.woher` · lib/smart/herkunft.js:294
- S6 · Verbunden (8 Objekte) → Faden des Objekts · Anschluss 7 · TEIL · [TEIL] · E-0825 · `smart.verbunden_alle, zwilling:concept_reste_1213` · lib/smart/verbunden.js:1197
- N13 · Ziele / Zielgespräch / Fristen / Diktat (Tagesbericht) · Anschluss — · ISO · [TEIL] · E-0852 · `tagesbericht:ziele, tagesbericht:diktat` · modules/tagesbericht/ziele.js, zielgespraech.js, fristen.js, diktat.js

**VSL** (26)

- J25 · Josan im Tagesbericht (‚In den Tagesbericht‘) · Anschluss — · ISO · [TEIL] · E-0378 · `tagesbericht:josan` · modules/tagesbericht/josan.js
- P2 · Vorschlag (Woche / Tag / Schicht vorschlagen) · Anschluss 2,3 · JA · [OK] · E-0834 · `zwilling:alle_sinne_1213, q3_konzept, raccord_36` · lib/planung/wochenVorschlag.js:62
- P3 · Kandidaten-Rang (Reiter ‚Wirkung‘) · Anschluss 2,3,6 · JA · [OK] · E-0835 · `zwilling:raccord_36_1213, ort_im_rang, notation_im_rang (aus)` · einsatzsteuerung/components/AssistentPanel.jsx:130 ; r36/klassement.js
- P5 · Strategie (7 Strategien) + Reihenfolge der Vorschläge · Anschluss — · ISO · [TEIL] · E-0837 · `—` · einsatzsteuerung/logic.js:4144
- P15 · Adress-Vorschlag · Anschluss — · ISO · [TEIL] · E-0844 · `—` · einsatzsteuerung/adressVorschlag.js
- K4 · Erneuerung (Dokument, das abläuft, schlägt seine Kette vor) · Anschluss — · TEIL · [TEIL] · E-0181 · `smart.vorschau_kette` · lib/ketten/erneuerung.js:143
- Z11 · Ersatz nach Wirkung / Ausfall · drei Optionen · Anschluss 3 · JA · [OK] · E-0052 · `zwilling:q6_konzept_1213, q2` · verhalten/ersatzNachWirkung.js ; q6/ErsatzOptionen.jsx
- Z12 · Alle Vorschläge nach Wirkung · Anschluss 3 · JA · [OK] · E-0847 · `zwilling:q3_konzept_1213` · q3/alleVorschlaege.js
- Z26 · Vertretung-Vorschlag · Anschluss — · JA · [OK] · E-0476 · `zwilling:katalog_ueberall_1213` · zwillingRegler/vertretungVorschlag.js
- N2 · Vorschläge des Netzes · Anschluss 1,5 · JA · [OK] · E-0436 · `tagesbericht:netz` · lib/zwilling/netzLauf.js ; NetzVorschlaege.jsx:31
- N14 · Wochenvorrat ‚Vorschläge aus dem Cockpit‘ · Anschluss — · TEIL · [TEIL] · E-0302 · `tagesbericht:vorrat_ruhe` · modules/tagesbericht/vorrat.js
- N16 · Draht-Vorschläge (Fragen an die Inhaberin) · Anschluss — · TEIL · [TEIL] · E-0303 · `—` · lib/zwilling/drahtVorschlaege.js
- LN6 · LN-Optimierung (7 Vorschläge aus 117 LN) · Anschluss — · ISO · [TEIL] · E-0862 · `—` · lib/lnOptimierung.js
- LN7 · Rechnung-Abgleich · Anschluss — · ISO · [TEIL] · E-0863 · `—` · modules/ln/components/RechnungAbgleich.jsx
- LN8 · LN-Abruf-Vorschlag · Anschluss — · TEIL · [TEIL] · E-0864 · `projekte:ln_abruf_vorschlag_1204` · lib/lv/lnAbrufTabelle.js:104
- PR3 · Lageplan automatisch / Prüfungen / heute zu tun / Bedarf · Anschluss 7 · TEIL · [TEIL] · E-0871 · `—` · lageplanAuto.js ; bedarf.js
- PR4 · KI-Hilfe ‚Vorschläge der KI holen‘ · Anschluss — · ISO · [TEIL] · E-0872 · `haus.ki (aus)` · modules/projektierung/kiHilfe.js:44
- KS4 · Zuordnung-Vorwahl / Start-Vorschlag / OCR · Anschluss — · ISO · [TEIL] · E-0877 · `—` · zuordnungVorwahl.js:9 ; ocr.js
- FG1 · Vorschläge Fahrgemeinschaft (Umweg, Ersparnis) · Anschluss 3,5 · TEIL · [TEIL] · E-0880 · `—` · modules/fahrgemeinschaft/logic.js ; FgVorschlaege.jsx:40
- U1 · Unterkunft-Entscheidung / Tankgeld oder Unterkunft · Anschluss 3 · TEIL · [TEIL] · E-0884 · `—` · modules/unterkunft/entscheidung.js:141 ; tankgeld.js:90
- U5 · Übersicht ‚Vorschläge, keine Entscheidungen‘ · Anschluss — · ISO · [TEIL] · E-0888 · `—` · UnterkunftUebersicht.jsx
- F1 · Was der Fuhrpark unnötig kostet · Anschluss — · ISO · [TEIL] · E-0890 · `—` · FuhrparkBereich.jsx:508
- ST1 · Kosten-Zuordnung-Vorschlag · Anschluss 7 · TEIL · [TEIL] · E-0713 · `—` · modules/statistik/logic.js:165
- NO1 · Notenvorschlag (Zuverlässigkeit → Note) · Anschluss 2,3 · JA · [OK] · E-0893 · `zwilling:alle_sinne_1213, notation_im_rang (aus)` · modules/notation/logic.js:76
- VW9 · Funktionsliste ‚Vorschläge des Systems‘ · Anschluss — · ISO · [TEIL] · E-0901 · `—` · verwaltung/components/FunktionsListe.jsx
- T8 · Datencenter ‚Zu klären‘ · Anschluss — · ISO · [TEIL] · E-0908 · `—` · datencenter/components/DatencenterSituationen.jsx

**GED/HAN** (1)

- S12 · Auftragsbuch Server / Später · Anschluss 5 · TEIL · [TEIL] · E-0831 · `fiche smart-auftragsbuch-server` · modules/smart/auftragRepository.js

**STÖ/VSL** (1)

- P13 · Plan senden → Mitgezogen · Anschluss 1,3 · JA · [OK] · E-0843 · `zwilling:q3_konzept_1213, ein_zustand, q5_t7` · einsatzsteuerung/components/PlanSendenKnopf.jsx ; q3/mitziehen.js

**SIM/HAN** (1)

- K2 · Ersatz vorbereiten / Ersatz-Simulation / Ersatz abgelehnt · Anschluss 4,5,6 · TEIL · [TEIL] · E-0169 · `ketten:ersatz_abgelehnt_1130` · modules/ketten/components/ErsatzVorbereiten.jsx:78

**STÖ** (4)

- Z3 · Ereignisse (Störungen Kap. 13) · Anschluss 1 · JA · [OK] · E-0050 · `zwilling:ein_zustand_1213, n3:q2_reste_1213, q2, concept_reste, autopilot:verw_1214` · zwillingZustand/n3Emittenten1213.js ; planAenderung.js ; ausfall.js
- LN3 · LN abgelehnt (Ereignis) · Anschluss 1 · JA · [OK] · E-0046 · `zwilling:ein_zustand_1213` · LnPruefPanel.jsx:76
- VW3 · Sicherheitsrisiko → GF · Anschluss 1 · JA · [!] · E-0037 · `autopilot:verw_1214` · verwaltung/autopilot/sicherheit.js ; SicherheitsAlarm.jsx:22
- T4 · Problem melden (Chat → Ereignis) · Anschluss 1 · JA · [OK] · E-0048 · `zwilling:q2_konzept_1213` · q2/chatProblem.js

**REG/STI** (1)

- Z6 · Leitstand (4 Kacheln, Ausnahmen nach Stunden, Zeitschieber) · Anschluss — · JA · [OK] · E-0092 · `zwilling:leitstand_voll_1213` · leitstand/Leitstand.jsx:337

**REG/HAN** (1)

- Z8 · Regelschleife + Aktoren · Anschluss 5 · JA · [OK] · E-0027 · `zwilling:q1_konzept_1213` · q1Konzept/regelschleife.js ; aktoren.js

**GED/VSL** (1)

- Z16 · Schwellen-Vorschläge · Anschluss 6 · JA · [OK] · E-0602 · `n3:q2_reste_1213` · q2rest/schwellenVorschlag.js

**divers** (1)

- Z19 · Modul-Verhalten (67 Verhalten) · Anschluss 2,7 · JA · [OK] · E-0669 · `zwilling:modul_verhalten_1213` · verhalten/register.js

**HAN/REG** (2)

- Z21 · Selbstständigkeit 1–5 + Stufe 5 Beobachter · Anschluss 5 · JA · [OK] · E-0576 · `zwilling:autopilot_1214, stufe5_1213` · selbst/selbst.js ; SelbstWahl.jsx:81 ; stufe5/stand.js
- T14 · Autopilot (gemeinsamer Leser) — ‚alles läuft allein außer Lohn‘ · Anschluss 5 · JA · [OK] · E-0578 · `zwilling:autopilot_1214` · lib/autopilot/autopilot.js

**VOR/STI** (1)

- Z30 · Bilanz Plan / Tempo / Ziele des Tages / Abschluss-Hindernisse · Anschluss 7 · JA · [OK] · E-0851 · `zwilling:q3_konzept_1213, q5_t7, q2` · q3/bilanzPlan.js ; q5t7/tempo.js ; q2/zieleDesTages.js ; q2/abschlussHindernisse.js

**STI/REG** (1)

- N9 · Leitstand / Cockpit / Profil-Verteilung / Verteilung (Netz) · Anschluss — · TEIL · [TEIL] · E-0435 · `zwilling:leitstand_1201, netz:cockpit_1202, netz:profil_verteilung_1207` · netzLeitstand.js ; netzCockpit.js ; profilVerteilung.js

**VOR/VSL** (2)

- PJ3 · Nachtrag-Tracker / NT-Vorschlag / Nachtrag-Kandidaten · Anschluss — · TEIL · [TEIL] · E-0867 · `trackerSchalter1204, n3:q2_reste_1213` · modules/projekte/tracker.js ; nachtragModell.js ; behinderungKandidaten.js
- M2 · Material-Zwilling (+ Lehren / Klassement / Warum) · Anschluss 3,6 · JA · [OK] · E-0680 · `zwilling:modul_verhalten_1213, material_*_1213` · verhalten/materialZwilling.js

**SIM/VOR** (1)

- PJ4 · Machbarkeit prüfen + Variante · Anschluss 4,6 · TEIL · [TEIL] · E-0868 · `zwilling:raccord_36_1213 (Erfahrung)` · lib/zwilling/machbarkeit.js:208 ; variante.js

**VSL/SIN** (2)

- PR2 · Besetzungsvorschlag / Besetzungsabgleich · Anschluss 2 · JA · [OK] · E-0870 · `zwilling:alle_sinne_1213` · besetzungVorschlag.js ; SchichtProjektierung.jsx:169
- F2 · Fuhrpark-Zwilling + Fuhrpark mit dem Plan · Anschluss 3 · JA · [OK] · E-0677 · `zwilling:modul_verhalten_1213, q3` · verhalten/fuhrparkZwilling.js ; q3/fuhrparkMit.js

**SIN/VSL** (1)

- M1 · Nachbestell-Radar / Wächter / Lagerwarnung · Anschluss 2 · JA · [OK] · E-0889 · `zwilling:alle_sinne_1213` · modules/material/logic.js:544 ; MaterialWaechter.jsx:21

**STI/VOR** (1)

- MA3 · Lage MA / Beifahrer MA / Vorschau MA / Pastille · Anschluss 7 · TEIL · [TEIL] · E-0912 · `smart.ma_pastille` · lib/smart/lageMitarbeiter.js

### Interactions qui partent de « Organe/Anschlüsse/Assistenten » (42)

*Profil, Kacheln, Tempo, Lernen*
- **I-0112** E-0849 Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querw —(Karte ‚neues Soll vorgeschlagen‘ (nie allein angewendet) ; monatlich)→ E-0452 Geschäftsführung (chefin) + E-0454 Administrator (master) · [OK] · lernen.js · _Fliegende Karte_
*Kette: Bedingungen, Ausnahmen, Module*
- **I-0123** E-0823 S4 · Lage (Startschirm je Profil) —(übergibt die File (null = nicht gelesen) ; jede Lesung)→ E-0092 Leitstand (‚Gesamter Regelkreis‘, Lage GF/Admin) · [OK] · Lage.jsx:432 · _Lichtfluss_
*Katalog → Profile (Verteilung)*
- **I-0232** E-0902 T1 · Glocke / Notifications / Push —(Glocke dispo:<profil> → Profile der Zeile heute ; beim Senden)→ E-0561 Glocken über den Katalog (zwilling_glocke_ziele) · [OK] · ueberall.js · _Lichtfluss_
- **I-0251** E-0810 J15 · Zuständig (Verantwortungsmatrix ; ‚niemand zuständig‘) —(Matrix → wer Erinnerung oder Relais bekommt ; ‚niemand zuständig‘ = Loch ; —)→ E-0811 J16 · Relais / Staffelstab · [TEIL] · zustaendig.js · _Lichtfluss_
- **I-0254** E-0902 T1 · Glocke / Notifications / Push —(eine Benachrichtigung je Ereignis und Profil, gruppiert, erlischt allein, wenn die Abweichung behoben ist ; —)→ E-0452 Geschäftsführung (chefin) + E-0455 Einsatzleitung (einsatzleiter) · [TEIL] · K ch. 6 · _Lichtfluss_
*Autonomie → wer handelt*
- **I-0294** E-0811 J16 · Relais / Staffelstab —(Ablehnung mangels Recht → Profil mit Recht (in seiner Lage) ; Ablehnung)→ E-0452 Geschäftsführung (chefin) + E-0455 Einsatzleitung (einsatzleiter) · [TEIL] · staffelstab.js · _Stabübergabe_
- **I-0296** E-0861 LN5 · LN-Versand (Montag 08:00, volle Vorschau) —(LN-Versand jeden Montag 08:00 (+ volle Vorschau) ; Montag)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [TEIL] · S §F · _Goldene Hand_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0300** E-0900 VW8 · Cockpit Metier + E-0820 J26 · Morgen / Abend + E-0816 J21 · Heute-Reiter / Josan des MA (Morgen-Briefing, Abendbericht) —(lesen die File ; Lesung)→ E-0144 Gemeinsamer Zustand · [TEIL] · inv. 6 B1 · _Lichtfluss_
- **I-0301** E-0858 LN1 · LN-Prüfscore —(ln_pruefscore → File (lnb, qm), nicht in Stunden ; Befund)→ E-0144 Gemeinsamer Zustand · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0302** E-0859 LN2 · LN Postfach-Radar —(ln_fehlt → Verlust Glied 5 (Optionen ‚LN vorbereiten‘, ‚Sakra erinnern‘) ; Befund)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0303** E-0853 L1 · Lohn-Prüfassistent (~18 Ursachen, Rolle, nie ein Betrag) —(lohn_pruefung (geschützt): Typ + Rolle, nie ein Betrag ; Befund)→ E-0144 Gemeinsamer Zustand · [G] · inv. 6 B3 · _Graues Licht_
- **I-0304** E-0874 KS1 · Plausibilität (Score je Anfrage) —(kraftstoff_plausibilitaet → File ; NICHT in Bedingung Kraftstoff ; Befund)→ E-0144 Gemeinsamer Zustand · [TEIL] · inv. 6 B3 · _Graues Licht_
- **I-0305** E-0883 FG4 · Probleme (Fahrer ausgefallen …) → File —(fahrgemeinschaft_problem (Personen × 8 Std. geschätzt) ; NICHT in Bedingung Fahrt ; Befund)→ E-0144 Gemeinsamer Zustand · [TEIL] · inv. 6 B3 · _Graues Licht_
- **I-0306** E-0885 U2 · Automatische Prüfung / Neubewertung / Bedarf aus dem Plan —(unterkunft_fehlt (× 8 Std. geschätzt) → Bedingung Unterkunft ; Befund)→ E-0133 Unterkunft (Unterkunft) · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0307** E-0886 U3 · Leerstand (bezahltes leeres Bett) —(unterkunft_leerstand → File ; Befund)→ E-0144 Gemeinsamer Zustand · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0308** E-0889 M1 · Nachbestell-Radar / Wächter / Lagerwarnung —(bestand_niedrig → Bedingung Material (Fälle) ; Befund)→ E-0134 Material (Materialwirtschaft) · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0309** E-0892 ST3 · Entscheidungscenter (Entscheidungen bis zur gemessenen Wirkung) —(statistik_massnahme → File (0 Std.) ; Befund)→ E-0144 Gemeinsamer Zustand · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0310** E-0893 NO1 · Notenvorschlag (Zuverlässigkeit → Note) —(Notation (Zahlen) → File (EL) ; Befund)→ E-0144 Gemeinsamer Zustand · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0311** E-0870 PR2 · Besetzungsvorschlag / Besetzungsabgleich —(besetzung_abweichung → File (Rollen × Dauer) ; Befund)→ E-0144 Gemeinsamer Zustand · [TEIL] · inv. 6 B3 · _Graues Licht_
- **I-0312** E-0834 P2 · Vorschlag (Woche / Tag / Schicht vorschlagen) —(planung_funktion_offen / planung_sakra_fehlt → File (indirekt Glied 2) ; Befund)→ E-0144 Gemeinsamer Zustand · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0313** E-0865 PJ1 · LV-Wächter / Alarm-Zentrale (25 %) —(lv_alarm → Glied 7 + Rang-Achse LV ; Befund)→ E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [OK] · inv. 6 B3 · _Licht steigt zum Turm_
- **I-0314** E-0896 VW4 · Pflichten-Deckung (7 Ergebnisse) —(Pflichten nicht gedeckt → File (nicht Eingewiesen) ; Befund)→ E-0144 Gemeinsamer Zustand · [TEIL] · inv. 6 B3 · _Graues Licht_
- **I-0316** E-0893 NO1 · Notenvorschlag (Zuverlässigkeit → Note) —(Achse ‚Notation‘ (Schlüssel aus: HR-Entscheidung) ; —)→ E-0835 P3 · Kandidaten-Rang (Reiter ‚Wirkung‘) · [P] · notationImRang.js · _Gepunktet_
- **I-0318** E-0843 P13 · Plan senden → Mitgezogen —(Plan gesendet → sie rechnen neu (Invalidierung) ; Plan senden)→ E-0880 FG1 · Vorschläge Fahrgemeinschaft (Umweg, Ersparnis) + E-0884 U1 · Unterkunft-Entscheidung / Tankgeld oder Unterkunft + E-0889 M1 · Nachbestell-Radar / Wächter / Lagerwarnung + E-0677 Verhalten fuhrpark_plan · [OK] · q3/nachziehen.js ; fuhrparkMit.js · _Lichtfluss_
- **I-0320** E-0802 J5 · Josan Szenario (‚Was wäre wenn X ausfällt / Baustelle stoppt‘) + E-0427 simuliereSignal (datierte Kaskade, Tiefe 6, ausfall, unter, kapazitaet + E-0881 FG2 · Szenarien A–D + E-0619 Simulationssorte: Neue Baustelle (‚übernehmen‘ öffnet ‚Neues Projekt‘) + E-0430 reglerSimulation(Schnell) + E-0622 Übungswelt + E-0913 MA4 · Tutorial (Übungsmodus ‚Beispieldaten, nichts wird gespeichert‘) + E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, —(fragen den gemeinsamen Simulator ; Frage)→ E-0611 Gemeinsamer Simulator (Kopie ; zwilling_szenario_vorschau ; Spalten ‚h · [OK] · inv. 6 B5 · _Treppe zum Probebahnhof_
- **I-0321** E-0804 J7 · Fachfragen: Vergleichen, Simulieren, Anomalien, Prozeduren + E-0838 P6 · Ersatz vorschlagen / Was wäre wenn / Vergleich / Fairness + E-0125 ⟳ Zwilling (Baustellen-Zeile) + E-0169 Kette abwesenheit ‚Ersatz vorbereiten‘ (6 Schritte ; Ersatz-Simulation + E-0868 PJ4 · Machbarkeit prüfen + Variante + E-0873 PR5 · Kalkulation ‚Was wäre wenn: Geschwindigkeit ± km/h‘ + E-0879 KS7 · Szenario Kraftstoffpreis €/l —(bleiben abseits (eigener Simulator) ; —)→ E-0611 Gemeinsamer Simulator (Kopie ; zwilling_szenario_vorschau ; Spalten ‚h · [P] · inv. 6 B5 · _Gepunktete kleine Maquetten_
- **I-0325** E-0861 LN5 · LN-Versand (Montag 08:00, volle Vorschau) + E-0811 J16 · Relais / Staffelstab + E-0812 J17 · Verfügbarkeit fragen + E-0903 T2 · Server-Wächter (≈ 50 pg_cron-Aufgaben: dokumente-ablauf, fuhrpark + E-0904 T3 · Todo Erinnerungs-Wächter / Server-Erinnerung —(außerhalb der Skala ; —)→ E-0570 zwilling_autonomie (Zeile → Stufe 1–5) ; Start Aktion = 2, Meldung/Ent · [P] · inv. 6 B6 · _Gepunktet_
- **I-0326** E-0849 Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querw —(Erfahrung (‚Aus der Erfahrung‘, ≤ 3 Lehren) → Machbarkeit, Ketten, Planungsassistent, Lage, Impakt, Verbunden, Material ; Situation kehrt wieder)→ E-0868 PJ4 · Machbarkeit prüfen + Variante · [OK] · r36/gedaechtnis.js ; modules/erfahrung/verbundenLehren.js · _Bücher fliegen aus der Bibliothek_
- **I-0328** E-0897 VW5 · Audit-Probe / Compliance-Radar / Nichtkonformitäten / Auditmappe —(Score, Lücken, schwächste Baustelle → Lage (Radar kurz) ; —)→ E-0829 S10 · Radar (letzte Audit-Probe je Baustelle) · [OK] · r36/RadarKurzKarte.jsx · _Wachturm_
- **I-0329** E-0813 J18 · Lernen ‚War das hilfreich? Ja/Nein‘ + E-0814 J19 · Gedächtnis (Verlauf, Favoriten, Wachen) + E-0828 S9 · Wörterbuch der Maison + E-0821 S2 · Später / Nicht so + E-0836 P4 · Planungsstil + E-0887 U4 · Erfahrung Unterkunft + E-0382 Lern-Vorschlag Tagesbericht G3 (Text 3 Tage / 28 wiederholt → feste Au + E-0826 S7 · Dossier (offen / aufgeschoben / erledigt) —(Gedächtnisse vom Zwilling nicht gelesen ; —)→ E-0849 Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querw · [P] · inv. 6 B7 · _Regale ohne Faden_
- **I-0334** E-0822 S3 · ‚Josan denkt mit‘ (Band / Beifahrer) —(zwei Stimmen nebeneinander (‚Josan denkt mit‘ und Zwilling-Band) ; —)→ E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, · [TEIL] · inv. 6 B8 · _Zwei Leuchtbänder_
- **I-0336** E-0806 J9 · KI-Umformulierung ‚Verstanden als: …‘ + KI-Schalter —(unverstandener Satz → pseudonymisiert → umformuliert ‚Verstanden als: …‘ ; nie eine Antwort ; Frage)→ E-0799 J2 · Frage an Josan (Faktenraum, 6 Sprachen) · [OK] · ki.js ; pseudonym.js · _Dolmetscher hinter Glas_
- **I-0337** E-0799 J2 · Frage an Josan (Faktenraum, 6 Sprachen) —(Josan liest/handelt auf Planungsassistent, Erfahrung, Ketten, Relais ; Auftrag)→ E-0835 P3 · Kandidaten-Rang (Reiter ‚Wirkung‘) + E-0849 Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querw + E-0158 Handlungskette (Schritt = nr, code, tor, bereich, umkehrbar, traeger, + E-0811 J16 · Relais / Staffelstab · [OK] · S §1 · _Lichtfluss_
- **I-0339** E-0848 Z14 · Ablauf-Kontrolle (Schritt übersprungen, verspätet, Titular ohne —(Etappe fehlt/übersprungen/verspätet/Träger ohne Vertretung → ablauf_frist ; —)→ E-0453 Teamleiter (teamleiter) · [OK] · zwilling_ablauf_kontrolle · _Lichtfluss_
*Module (Kap. 6): Wechselwirkungen in den Vierteln*
- **I-0349** E-0894 VW1 · Vorschau (Dokumente / TÜV / Führerschein / Material, 1–365 T) —(MA-Nachweise: vor Ablauf gewarnt + Schichten, die er verlöre ; Geste im Modul)→ E-0467 Mitarbeiter selbst (betroffene Person, nie Vertretung) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0352** E-0867 PJ3 · Nachtrag-Tracker / NT-Vorschlag / Nachtrag-Kandidaten —(Bautagebuch Behinderung → Projekt (Mehrleistung, Nachtrag) ; Geste im Modul)→ E-0101 Glied 1 · Beauftragt (Projektmanager, Projekte) + E-0107 Glied 7 · Bilanz (Projektmanager + Statistiker) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0353** E-0904 T3 · Todo Erinnerungs-Wächter / Server-Erinnerung —(Aufgabe aus einer Abweichung → zur Abnahme, wenn die Abweichung verschwindet ; Geste im Modul)→ E-0137 Organisation (Teamleiter): kette_schritt_wartet, aufgabe_blockiert, au · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0355** E-0865 PJ1 · LV-Wächter / Alarm-Zentrale (25 %) —(LV-Wächter 25 % → lv_alarm → (L14) Nachtrag ; LN freigegeben → LN-Abruf-Vorschlag ; Geste im Modul)→ E-0332 Ablauf nachtrag · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0356** E-0869 PR1 · Sicherungsplan einlesen (SiPla / BeTra) —(SiPla-PDF → Bedarf Personen/Funktionen/Material → Vorplanung ; Geste im Modul)→ E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0364** E-0849 Z15 · Prognose gegen Ist + Fünfte Schleife (lernt jeden Monat) + Querw —(Lehre geschlossen → kehrt zurück, wenn dieselbe Lage wiederkommt ; Geste im Modul)→ E-0680 Verhalten material_bestand · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
*Ein Klick verbindet (Planspiel)*
- **I-0370** E-0825 S6 · Verbunden (8 Objekte) → Faden des Objekts —(Faden des Objekts: die ganze Geschichte einer Person, Schicht, eines Projekts ; Klick)→ E-0780 Zeitfenster Verlauf / Faden des Objekts (‚was war bekannt, von wem, wa · [TEIL] · K ch. 5 · _Lichtfluss_
- **I-0371** E-0818 J23 · Woher? / Herkunft (Tabelle, Datum, Filter jeder Zahl) —(Herkunft: jede Zahl → Tabelle, Datum, Filter ; Klick)→ E-0023 Messzustände: gemessen · noch nicht erfasst · nicht gemessen · nicht g · [TEIL] · S §A · _Etikett_

## 12. Module

Les modules de l'app (9 quartiers) et les 67 comportements. Dessin : les quartiers de la ville.

### Module

- **E-0652** · Module = Viertel der Stadt: 73 (Konzept) / 72 (MODUL_KARTE) / 77 Werte m (Katalog) / ‚82‘ · 73 · [TEIL] · Schlüssel: `zwilling:modul_band_1213` · Quelle: K ch. 9 ; etape5/modulKarte.js ; ECARTS.md · _73 Häuser in 9 Vierteln_ — Écart à trancher.
### 9 Bereiche

- **E-0653** · Bereich Planung — Katalog 180 Zeilen (E/A/M 64/71/45) — Module: einsatzsteuerung, lib, notifications, bestaetigung, durchfuehrung, abwesenheit, antraege, zeitMeldung, zeitbefund, dispoteam · 10 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne planung · _Farbiges Viertel (--abt-*)_
- **E-0654** · Bereich Terrain / Mitarbeiter-App — Katalog 161 Zeilen (E/A/M 31/63/67) — Module: ma, maDesign2, ma-einreichen, ma-profil, maB3, maHeute, ma-design, zwillingMa, maTeamB1, maTeamB2, anforderungen, mitteilungen, bautagebuch, arbeitsunfall, lib · 15 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne terrain · _Farbiges Viertel (--abt-*)_
- **E-0655** · Bereich Abläufe & Koordination — Katalog 215 Zeilen (E/A/M 71/130/14) — Module: tagesbericht, ketten, lib, koordination, todo · 5 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne ablaeufe · _Farbiges Viertel (--abt-*)_
- **E-0656** · Bereich LN & Projekte — Katalog 163 Zeilen (E/A/M 49/83/31) — Module: ln, lib, projekte, supabase, projektierung, anschlaege, abschluss, postfachDomaenen · 8 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne leistung · _Farbiges Viertel (--abt-*)_
- **E-0657** · Bereich Geld (Lohn nur Fortschritt [G]) — Katalog 132 Zeilen (E/A/M 71/41/20) — Module: kraftstoff, lohn, statistik · 3 · [G] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne geld · _Farbiges Viertel (--abt-*)_
- **E-0658** · Bereich Ressourcen — Katalog 162 Zeilen (E/A/M 43/72/47) — Module: fuhrpark, fahrgemeinschaft, material, unterkunft · 4 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne ressourcen · _Farbiges Viertel (--abt-*)_
- **E-0659** · Bereich Verwaltung & Konformität — Katalog 178 Zeilen (E/A/M 57/94/27) — Module: verwaltung, stammdaten, rechte, konto, audit, lib, pflichten, notation, dateien, datencenter, dokumentation, papierkorb, rueckgaengig · 13 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne konformitaet · _Farbiges Viertel (--abt-*)_
- **E-0660** · Bereich Kommunikation & Smart — Katalog 231 Zeilen (E/A/M 47/162/22) — Module: lib, notifications, chat, smart, assistent, erfahrung, verlauf · 7 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne kommunikation · _Farbiges Viertel (--abt-*)_
- **E-0661** · Bereich Wochenplan & Zentrale — Katalog 113 Zeilen (E/A/M 56/49/8) — Module: legacy, phasec, diagnose · 3 · [OK] · Schlüssel: `—` · Quelle: K ch. 6, 9 ; Katalog-Domäne zentral · _Farbiges Viertel (--abt-*)_
### Module

- **E-0662** · MODUL_KARTE 72 Schirme in 9 Bereichen: Planung 9 · Abläufe & Koordination 4 · LN & Projekte 3 · Geld 14 · Ressourcen 15 · Verwaltung & Konformität 14 · Kommunikation & Smart 1 · Leitung 3 · Zwilling 9 (ohneBand) · 72 · [OK] · Schlüssel: `zwilling:modul_band_1213` · Quelle: etape5/modulKarte.js · _volles Licht_ — Autres 9 Bereiche que le concept.
- **E-0663** · 4 Paie-Schirme schutz:‚lohn‘ — ‚Nur der Fortschritt… Keine Rechnung, kein Lohnbetrag.‘ · 4 · [G] · Schlüssel: `zwilling:modul_band_1213` · Quelle: modulKarte.js · _Geschlossene Fensterläden_
- **E-0664** · 10 Schirme öffnen einen Simulator (‚Was wäre wenn? — im Planungsassistenten‘ / ‚— im Netz‘) · 10 · [OK] · Schlüssel: `zwilling:modul_band_1213` · Quelle: modulKarte.js · _volles Licht_
- **E-0665** · Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, beste Aktion, ‚Was hier ansteht‘, Satz Kap. 6 ‚fait‘/‚geplant‘) · 1 · [OK] · Schlüssel: `zwilling:modul_band_1213` · Quelle: etape5/ZwillingModulBand.jsx:122 ; gesten.js bandStand ; legacy/App.jsx:5683 · _Leuchtband an jeder Fassade_
- **E-0666** · 6 Gesten auf jedem Punkt: Band · Wirkung vor Speichern · Sortierung nach Wirkung · ‚Warum?‘ · ‚Und wenn?‘ · Faden des Objekts · 6 · [OK] · Schlüssel: `zwilling:modul_band_1213` · Quelle: P §7 ; K ch. 5 · _6 Knöpfe an jeder Fassade_
- **E-0667** · ImpaktVorschau / Konsequenzen / WirkungVorab (‚+ Mitarbeiter‘) · 1 · [OK] · Schlüssel: `zwilling:modul_band_1213, concept:impakt_vor_speichern_1214` · Quelle: etape5/ImpaktVorschau.jsx, impakt.js ; vorSpeichern/WirkungVorab.jsx ; lib/impakt.js:28 · _Fernrohr vor der Abfahrt_ — Freigabe prêt non posé.
- **E-0668** · Band handeln (beste Aktion läuft selbst, Zeile ≥ Stufe 3 ; erste: ‚Unterschrift anfordern‘) · 1 · [OK] · Schlüssel: `zwilling:band_handeln_1213` · Quelle: verhalten/bandHandeln.js, bandHandlungLn.js · _Goldene Hand an der Fassade_
- **E-0669** · Verhalten-Register: 67 Verhalten (64 codiert ; 3 unter Schlüssel/aus) auf 63 Ansichten · 67 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js VERHALTEN, VERHALTEN_JE_VIEW · _Erleuchtete Fenster (codiert) / gepunktete (geplant)_ — Inv. 2 : 60 ; inv. 6 : 66/67 ; code : 64/67.
- **E-0670** · Außerhalb des Bildes: Navigation, Hülle, Suche, Tutorials, Geräte-Rechte · 5 · [OK] · Schlüssel: `—` · Quelle: K ch. 9 · _volles Licht_
### 67 Verhalten

- **E-0671** · Verhalten band — Was die Bande selbst zeigt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js · _Erleuchtetes Fenster im Viertel_
- **E-0672** · Verhalten bestaetigung_risiko — Bestätigungen mit Risiko zuerst, nach den Antwortgewohnheiten; Schichten bis Montag ohne Zusage gemeldet · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/bestaetigungRisiko.js · _Erleuchtetes Fenster im Viertel_ — sert g3
- **E-0673** · Verhalten durchfuehrung_abgleich — Nur Widersprüche zwischen Plan und Ist; Übereinstimmendes gesammelt zur Feststellung · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/planIstAbgleich.js · _Erleuchtetes Fenster im Viertel_ — sert g4
- **E-0674** · Verhalten bestaetigung_erinnerung — Erinnerung zum richtigen Zeitpunkt, nach der gewohnten Antwortzeit jeder Person · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/erinnerungZeitpunkt.js · _Erleuchtetes Fenster im Viertel_ — sert g3
- **E-0675** · Verhalten ln_vorbereitet_geprueft — LN aus Plan und Durchführung vorbereitet, vor dem Versand geprüft (Auftragsnummer, Funktionen, Unterschrift), Rücklauf vorhergesagt, Nachfassen zum richtigen Zeitpunkt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/lnZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g5
- **E-0676** · Verhalten ln_postfach_erwartet — Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/lnZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g5
- **E-0677** · Verhalten fuhrpark_plan — Fahrzeug aus dem Plan vorgeschlagen; TÜV, Führerschein und Versicherung gegen die künftigen Schichten; ein offener Schaden macht das Fahrzeug unverfügbar und ordnet die Fahrten neu · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/fuhrparkZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_fahrzeug
- **E-0678** · Verhalten unterkunft_plan — Buchungen gegen den Plan, bezahltes leeres Bett und Kapazität gemeldet; Unterkunft oder Tankgeld bleibt der Vergleich des Schirms · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/unterkunftZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_unterkunft
- **E-0679** · Verhalten fahrgemeinschaft_plan — Gruppen bei jeder Planänderung und jeder Absage neu gerechnet, die übrigen Mitfahrer genannt, bester Kompromiss der Kilometer · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/fahrgemeinschaftZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_fahrt
- **E-0680** · Verhalten material_bestand — Bedarf aus dem Plan; Mindestbestand vorhergesagt; Rückgaben am Baustellenende ausgelöst (der Bedarf der Projektierung bleibt im Lager-Abgleich der Projektierung) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/materialZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_material
- **E-0681** · Verhalten material_rueckgaben — Rückgaben am Baustellenende ausgelöst, überfällige zuerst · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/materialZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_material
- **E-0682** · Verhalten projekte_huelle — LV-Hülle bis zum Ende vorhergesagt, Nachtrag rechtzeitig, Funktion außerhalb des LV schon beim Planen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/projekteZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g1
- **E-0683** · Verhalten projektierung_bedarf — Bedarf an Personen, Funktionen und Material aus dem gelesenen Sicherungsplan, gegen die Vorplanung · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/projekteZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g1
- **E-0684** · Verhalten kraftstoff_plan — Anfrage und Tankbeleg gegen die geplante Fahrt, Verbrauch gegen das Fahrzeug, geprüfte Belege gesammelt an Lexoffice — Betrag nur im Kraftstoff-Leitstand und in der eigenen Anfrage · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/kraftstoffZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_kraftstoff
- **E-0685** · Verhalten periode_prognose — Monat und Quartal: Stunden gemessen (Status der Schichten) und bis zum Ende vorhergesagt (Plan), ohne Beträge · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/periodeZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0686** · Verhalten plan_abdeckung — Abdeckung der nächsten Wochen: Bedarf aus dem Plan gegen die einsetzbaren Personen, Woche für Woche; nicht gelesene Quellen genannt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/appZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0687** · Verhalten plan_wirkung_vor_speichern — (Text hängt am Schlüssel, Schirm ‚Wirkung vor Speichern‘ / Rückweg) · 1 · [TEIL] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; vorSpeichern/WirkungVorab.jsx · _Gepunktetes Fenster ‚geplant‘_ — sert g2
- **E-0688** · Verhalten plan_ersatz_wirkung — Ersatz nach Wirkung gereiht: für jeden Ausfall der Woche die drei Vorschläge des Servers (Wochenlast, niemand, der an dem Tag schon eingeplant ist), ohne Namen und Motiv des Ausfalls · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/ersatzNachWirkung.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0689** · Verhalten plan_ablauf — Ablauf der nächsten Woche gegen sein Modell: angelegt, jede Schicht mit Person, Plan gesendet, Zusage da; verspätet nur nach einer bestehenden Frist (24 Std. nach dem Versand, Plan zwei Tage vor Wochenbeginn bestätigt), sonst „fehlt“ · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/planZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0690** · Verhalten plan_auffaellig — Auffälliges gegenüber der Gewohnheit: geplante Stunden je Baustelle (±50 %, mindestens 16 Std.) und je Person (50 % und 10 Std. darüber) gegen den Median der letzten 8 Wochen; ohne Gewohnheit „nicht gemessen“ · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/planZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0691** · Verhalten antr_tausch_vorschuss — Tausch: Qualifikation (Funktion, Nachweise am Tag), Einweisung (Pflicht des Tages, Baustelle schon gearbeitet) und Wirkung vor der Entscheidung; Vorschuss: nur das entscheidende Profil, nie ein Betrag · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/appZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0692** · Verhalten finanzen_wirtschaftlichkeit — Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt (Regel der Statistik, nur für Profile mit Gewinn und Marge) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/geldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0693** · Verhalten bilanz_verhindert — Verhindert = Fall der Momentaufnahme, mit Geste im Verlauf vor Schichtbeginn geschlossen; Stunden der Schicht im Plan; ohne Momentaufnahme oder Verlauf „nicht gemessen“ · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/appZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0694** · Verhalten cockpit_stundenkette — Die Kette der Stunde dieser Woche und ihre Ausnahmen; Ersatz nach Wirkung für die Ausfälle · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/leitungZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert kette
- **E-0695** · Verhalten nk_wirksamkeit — Wirksamkeit gemessen: nach der gemeldeten Maßnahme wird geprüft, ob dieselbe Abweichung am selben Objekt wiedergekommen ist · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/qmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_einweisung
- **E-0696** · Verhalten mappe_ursache — Jede Abweichung der Mappe mit ihrer Ursache (fünf Warum) und dem Glied „Abweichungen“ ihrer Nachweiskette · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/qmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_einweisung
- **E-0697** · Verhalten kontrolle_risiko — Baustellen nach gemessenem Risiko gereiht (Abweichung hoch, wiedergekommen, rote Fakten, offene Abweichungen, orange Fakten): Kontrolle zuerst dort · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/qmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_einweisung
- **E-0698** · Verhalten aufgabe_abweichung — Abweichung ohne Aufgabe vorgeschlagen; Aufgabe zur Abnahme vorgeschlagen, wenn ihr Fakt verschwunden ist und die Quelle geantwortet hat · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/qmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_organisation
- **E-0699** · Verhalten aufgaben_wirkung — Offene Aufgaben nach der Wirkung ihrer Abweichung gereiht, dann nach Frist; Aufgabe ohne Objekt genannt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/qmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_organisation
- **E-0700** · Verhalten verlauf_gedaechtnis — Spur eines Objekts nachspielen, Einträge ohne Urheber belegen, Löschungen mit dem Rückweg über den Papierkorb · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/gedaechtnisZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0701** · Verhalten verlauf_rueckgaengig — Rückgängig machen über die Tür, die das Objekt hat: Papierkorb (solange es dort liegt), Rücknahme der Entscheidung oder Vertagung — mit Rückfrage, Recht und Verlauf · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/rueckwegZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0702** · Verhalten speicher_rueckgaengig — Rückgängig im Speicher: eine Freigabe ist endgültig, die App hat dafür keine Tür (der Zwilling sagt es, statt eine zu erfinden) · 1 · [TEIL] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/speicherRueckweg.js · _Gepunktetes Fenster ‚geplant‘_
- **E-0703** · Verhalten ziele_ist — Jedes Ziel mit dem Ist seiner Abteilung im Zeitraum (Aufgaben in der Frist erledigt), gemessen, nie erfasst; ohne Kennzahl „nicht gemessen“ · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/zieleZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_organisation
- **E-0704** · Verhalten speicher_belege — Kein Beleg wird vor seiner Prüfung freigegeben; Freigabe endgültig, Nachweise bleiben · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/gedaechtnisZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0705** · Verhalten diagnose_gesundheit — Frische der Messungen, Fehler der letzten 24 Stunden, Vorhersage gegen Ist als nicht gemessen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/diagnoseZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert regler
- **E-0706** · Verhalten diagnose_vorhersage — Vorhersage der Woche (Stunden aus Plan und Status) per Klick festgehalten, nach dem Sonntag gegen das gemessene Ist gelegt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/vorhersageZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert regler
- **E-0707** · Verhalten msgs_anfragen_wirkung — Offene Anfragen an ihrer nächsten Schicht, nach Wirkung gereiht · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/msgsZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0708** · Verhalten nachricht_aufgabe — Eine offene Anfrage wird auf Klick eine Aufgabe des Profils an ihrer Schicht, ohne den Text der Nachricht · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/aufgabenZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0709** · Verhalten meine_aufgaben_wirkung — Meine Aufgaben aus einer Abweichung, an ihrem Objekt, nach Wirkung gereiht; eine Abweichung ohne Antwort ihrer Quelle bleibt nicht gemessen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/aufgabenZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0710** · Verhalten berichte_ursachenkette — Kritische Berichte mit ihrer Ursachenkette bis zur blockierten Aufgabe · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/leitungZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_organisation
- **E-0711** · Verhalten tagesbericht_vorbelegt — Der Bericht des Tages wird auf Klick mit Schichten, Konstat und Leistungsnachweisen des Tages vorbelegt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/aufgabenZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g5
- **E-0712** · Verhalten tagesbericht_ist_checkin — Ist-Zeiten und Check-in des Tages im vorbelegten Bericht (gezählt je Schicht, ohne Namen; nicht gelesen = „nicht gemessen“); das Tagesbericht-Modul (A-ersatz) selbst bleibt unberührt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/TagesberichtZwilling.jsx · _Erleuchtetes Fenster im Viertel_ — sert g5
- **E-0713** · Verhalten kosten_zuordnung_vorschlag — Kosten-Zuordnung vorgeschlagen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/geldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0714** · Verhalten kosten_je_baustelle_prognose — Kosten je Baustelle, gemessen und vorhergesagt (Prognose aus Kosten je Einsatztag × geplante Einsatztage) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/geldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0715** · Verhalten wirtschaftlichkeit_prognose — Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/geldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0716** · Verhalten defizit_ursache_kette — Defizite mit ihrer Ursache in der Kette Plan → Einsatz → Kosten → Rechnung · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/geldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g7
- **E-0717** · Verhalten fuhrpark_eingang_fahrzeug — Eingänge des Fuhrparks an ihrem Fahrzeug · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/fuhrparkGeldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_fahrzeug
- **E-0718** · Verhalten fuhrpark_fahrten_plan — Fahrten gegen den Plan abgeglichen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/fuhrparkGeldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_fahrzeug
- **E-0719** · Verhalten fuhrpark_kosten_prognose — Kosten je Fahrzeug, gemessen und vorhergesagt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/fuhrparkGeldZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_fahrzeug
- **E-0720** · Verhalten bestaetigung_akte_risiko — Bestätigungen der kommenden Woche, Risiko zuerst (Regel der Bestätigung); Schichten, die bis Montag nicht halten, gemeldet · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g3
- **E-0721** · Verhalten urlaub_wirkung — Zu jedem offenen Urlaubsantrag: Schichten und Stunden im Plan, mögliche Vertretungen, Optionen · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0722** · Verhalten stamm_nachweis_ein_austritt — Nachweise gegen den künftigen Plan; Eintritt mit offener Aufnahme, Austritt mit neu zu besetzenden Schichten · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_person
- **E-0723** · Verhalten nachweis_gegen_plan — Jeder Nachweis gegen den Tag seiner Schicht und deren Funktion geprüft, bevor er abläuft · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_person
- **E-0724** · Verhalten unterweisung_vor_schicht — Abgelaufene Unterweisung vor der Schicht rot; fehlende Pflichtthemen nicht gemessen (kein Katalog) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_einweisung
- **E-0725** · Verhalten psa_vor_schicht — PSA-Quittung gegen den Tag der Schicht und Lager unter Mindestbestand als Bedingung vor der Schicht · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_person
- **E-0726** · Verhalten vorsorge_vor_schicht — Fällige Vorsorge gegen den Tag der Schicht, nur Datum, ohne Gesundheitsangaben · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/personalZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert b_person
- **E-0727** · Verhalten dokumentation_objekt — Jede archivierte Dokumentation an ihrem Objekt (Fokus: Mitarbeiter oder Fahrzeug); ein Fokus ohne erkanntes Objekt wird gemeldet · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/alarmZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0728** · Verhalten notation_fakten — Objektive Punkte aus erfassten Fakten vorgeschlagen (Tankbeleg fehlt seit 7 Tagen, Nachweis abgelaufen und nicht erneuert) — nur Vorschläge, die Entscheidung bleibt beim Menschen; LN-Verspätung je Person wird nicht erfasst und so gesagt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/NotationZwilling.jsx · _Erleuchtetes Fenster im Viertel_
- **E-0729** · Verhalten dokumentation_leitfaeden — Leitfäden an ihrem Objekt (die App führt keine Leitfäden) · 1 · [P] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js · _Gepunktetes Fenster ‚geplant‘_
- **E-0730** · Verhalten datencenter_eingang_objekt — Jedes neue Dokument an seinem Objekt (Baustelle, Schicht, Mitarbeiter, Fahrzeug) und die offene Anfrage, die es erfüllt; Schließen auf Knopfdruck · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/alarmZwilling.js · _Erleuchtetes Fenster im Viertel_
- **E-0731** · Verhalten abwesenheit_ersatz — Eine gemeldete Abwesenheit (Grund nie gelesen) macht die Schichten der nächsten 14 Tage frei; Ersatz mit gleicher Funktion, frei, einsetzbar vorgeschlagen, mit gemessener Wirkung (freie Stunden, Nachweis ändert sich, Fahrt neu ordnen, Bett frei; nicht gelesen = nicht gemessen) — an den Einsatzleiter · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/alarmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert g2
- **E-0732** · Verhalten aushang_vor_schicht — Ein Aushang oder eine Unterweisung im Team-Chat ohne Lesebestätigung wird vor der Schicht (14 Tage) im Büro genannt, die Art benannt, rot unter 24 Stunden — an den Einsatzleiter; Unterweisungen gemessen über team_unterweisung_offen_buero (nur Zahl je Mitarbeiter, Recht schreiben.plan), sonst „nicht gemessen“ gesagt · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/aushangVorSchicht.js · _Erleuchtetes Fenster im Viertel_ — sert g3
- **E-0733** · Verhalten listen_nach_stunden — Listen nach Stunden im Spiel: die Personen ohne Bestätigung nach den Stunden ihrer offenen, geänderten und abgelehnten Schichten (bei gleichen Stunden die Reihenfolge des Risikos); im LN-Postfach „zu tun“ nach den Stunden der Schichten des Nachweises (bei gleichen Stunden die Priorität) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/listenNachStunden.js · _Erleuchtetes Fenster im Viertel_ — sert g3
- **E-0734** · Verhalten arbeitsunfall_gf_alarm — Arbeitsunfall direkt an die Geschäftsführung: Tag und Baustelle jeder Meldung der letzten 14 Tage, ohne Gesundheitsangaben · 1 · [!] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/alarmZwilling.js · _Erleuchtetes Fenster im Viertel_ — sert ev_arbeitsunfall
- **E-0735** · Verhalten band_handeln — Die beste Aktion der Bande läuft selbst, wenn ihre Katalogzeile auf Stufe 3 steht (eine Hand), sie eine Schreibung des Moduls mit sicherem Rückweg hat und nie Lohn, Abwesenheit, Gesundheit, Unfall oder Übung betrifft — einmal, im Verlauf, mit Rückgängig (Schalter zwilling:band_handeln_1213) · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/bandHandeln.js · _Erleuchtetes Fenster im Viertel_ — sert m_band_handeln
- **E-0736** · Verhalten zeitbefund_abgleich — Plan, Präsenz, Check-in per Telefon, LN, Durchführung und gemeldete Stunden abgeglichen; nur Abweichungen; Freigabe vorgeschlagen · 1 · [G] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/planIstAbgleich.js · _Erleuchtetes Fenster im Viertel_ — sert g6
- **E-0737** · Verhalten gf_kette — Die Kette der Stunde und ihre Ausnahmen, im Zahlen-Cockpit · 1 · [OK] · Schlüssel: `zwilling:modul_verhalten_1213` · Quelle: verhalten/register.js ; verhalten/GfKette.jsx · _Erleuchtetes Fenster im Viertel_ — sert kette
### Module

- **E-0738** · Was nicht existiert, erscheint nirgends (keine Rechnungsmahnung, keine externe Buchhaltung, keine Materialbestellung ; einziger Lexoffice-Link = Tankbelege) · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 9 ; A §3 · _volles Licht_

### Interactions qui partent de « Module » (22)

*Kette: Bedingungen, Ausnahmen, Module*
- **I-0125** E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, —(legt den Stand ab (ZwillingStimme, ImpaktVorschau) ; —)→ E-0798 J1 · Josan-Knopf (+ Pastille, Tiroir) + E-0667 ImpaktVorschau / Konsequenzen / WirkungVorab (‚+ Mitarbeiter‘) · [OK] · zwillingStand.js · _Lichtfluss_
- **I-0126** E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, —(‚Warum?‘ baut die Ursachenkette bis zur Schicht und ihrem Stand in der Kette ; Klick)→ E-0019 Drill · Warum? · Faden · Effekt (Glied → Projekt → Profil → Aktion) · [OK] · gesten.js warumKette ; warum.js · _Roter Faden_
- **I-0127** E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, —(‚Was wäre wenn?‘ auf Kopie (heute / simuliert) ; Klick)→ E-0611 Gemeinsamer Simulator (Kopie ; zwilling_szenario_vorschau ; Spalten ‚h · [OK] · WasWaerePanel.jsx · _Transparente Maquette_
- **I-0128** E-0668 Band handeln (beste Aktion läuft selbst, Zeile ≥ Stufe 3 ; erste: ‚Unt —(beste Aktion (Zeile ≥ 3) läuft selbst: ‚Unterschrift anfordern‘ ; Fakt ln_fehlt)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [OK] · bandHandeln.js · _Goldene Hand_
- **I-0129** E-0669 Verhalten-Register: 67 Verhalten (64 codiert ; 3 unter Schlüssel/aus) —(Satz Kap. 6 ‚fait‘ nur wenn alle Verhalten codiert + montiert + Schlüssel an, sonst ‚geplant‘ ; —)→ E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, · [OK] · register.js satzStand · _Satz voll / gepunktet_
*Anschlüsse: Assistenten ↔ Schleife*
- **I-0340** E-0706 Verhalten diagnose_vorhersage —(Vorhersage der Woche nach Sonntag gegen gemessenes Ist ; Sonntag)→ E-0024 Historie zwilling_kette_woche (eine Zeile je geschlossene Woche, nie g · [TEIL] · diagnoseZwilling · _Lichtfluss_
*Module (Kap. 6): Wechselwirkungen in den Vierteln*
- **I-0342** E-0672 Verhalten bestaetigung_risiko —(Antwortgewohnheiten → riskante Bestätigungen → Erinnerung zur richtigen Zeit ; Geste im Modul)→ E-0103 Glied 3 · Bestätigt (Einsatzleitung, Bestätigung) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0343** E-0673 Verhalten durchfuehrung_abgleich —(geplant vs festgestellt → nur Widersprüche ; alles stimmt → Sammel-Konstat ; Geste im Modul)→ E-0104 Glied 4 · Durchgeführt (Einsatzleitung + Sakra, Durchführung) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0344** E-0731 Verhalten abwesenheit_ersatz —(Antrag → betroffene Stunden, Abdeckung, Optionen ; Krankmeldung → Ersatzkette ; Geste im Modul)→ E-0169 Kette abwesenheit ‚Ersatz vorbereiten‘ (6 Schritte ; Ersatz-Simulation · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0345** E-0691 Verhalten antr_tausch_vorschuss —(Tausch: Qualifikation + Einweisung + Wirkung vor der Entscheidung ; Geste im Modul)→ E-0130 Person eingewiesen (QM) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0346** E-0736 Verhalten zeitbefund_abgleich —(Plan ↔ Check-in ↔ LN ↔ gemeldete Stunden → Abweichungen → Freigabe vorgeschlagen [G] ; Geste im Modul)→ E-0106 Glied 6 · Freigegeben (Lohnbuchhaltung, Zeitbefund/Abschluss) · [G] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0350** E-0679 Verhalten fahrgemeinschaft_plan —(‚Kann nicht mitfahren‘ → Gruppe neu + andere gewarnt ; Geste im Modul)→ E-0132 Fahrt (Fahrgemeinschaft) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0351** E-0732 Verhalten aushang_vor_schicht —(Checkliste/Unterweisung/Aushang ungelesen → Bedingung rot vor der Schicht ; Geste im Modul)→ E-0130 Person eingewiesen (QM) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0354** E-0675 Verhalten ln_vorbereitet_geprueft —(Plan + Durchführung → LN vorbereitet → Prüfung vor Versand → Rücklauf vorhergesagt → Nachfassen ; Geste im Modul)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0357** E-0684 Verhalten kraftstoff_plan —(Tankbeleg ↔ geplante Fahrt + Fahrzeug → Auffälligkeiten → Lexoffice gesammelt vorgeschlagen (Mensch) ; Geste im Modul)→ E-0589 Lexoffice nie automatisch, auf keiner Stufe · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0358** E-0677 Verhalten fuhrpark_plan —(Schaden → Fahrzeug nicht verfügbar → Fahrten neu ; Geste im Modul)→ E-0131 Fahrzeug und Fahrer (Fuhrpark) + E-0132 Fahrt (Fahrgemeinschaft) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0359** E-0680 Verhalten material_bestand —(Plan + Projektierung → Bedarf → Mindestbestand → Rückgaben am Baustellenende ; Geste im Modul)→ E-0134 Material (Materialwirtschaft) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0360** E-0678 Verhalten unterkunft_plan —(Buchungen folgen dem Plan ; bezahltes leeres Bett gemeldet ; Geste im Modul)→ E-0133 Unterkunft (Unterkunft) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0361** E-0722 Verhalten stamm_nachweis_ein_austritt —(Eintritt → Aufnahme-Kette ; Austritt → Schichten neu zu besetzen ; Geste im Modul)→ E-0174 Kette aufnahme (5 Schritte) + E-0102 Glied 2 · Geplant (Einsatzleitung, Einsatzsteuerung) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0362** E-0730 Verhalten datencenter_eingang_objekt —(Dokument erhalten → an sein Objekt → schließt die Anforderung ; Geste im Modul)→ E-0788 Objekt Nachweis / Dokument · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
- **I-0363** E-0695 Verhalten nk_wirksamkeit —(NK ↔ Ursache ; Wirksamkeit gemessen (kehrt die Abweichung wieder?) ; Geste im Modul)→ E-0130 Person eingewiesen (QM) · [OK] · K ch. 6 ; inv. 5 I160–I183 · _Leuchtendes Fenster im Viertel_
*Ein Klick verbindet (Planspiel)*
- **I-0368** E-0652 Module = Viertel der Stadt: 73 (Konzept) / 72 (MODUL_KARTE) / 77 Werte —(Klick auf ein Viertel → was der Zwilling dort tut → Schirm des Moduls (beide Richtungen) ; Klick)→ E-0665 Zwilling-Band unter jedem Modul (Anzahl Fakten, schlimmster, Stunden, · [P] · P §9 · _gepunktetes Gleis_

## 13. Schalter

Les interrupteurs (clés). Dessin : le tableau électrique dans la cave de la tour.

### Schalter

- **E-0739** · Schalter-Manifest: 1019 vom Code gelesene Schlüssel (PE nennt 1017) · 1019 · [OK] · Schlüssel: `—` · Quelle: messung/schalterManifest.json ; P §9, §13.4 · _Schalttafel im Keller des Turms ; Schicht ‚Schalter‘ (an = voller Punkt)_
- **E-0740** · Schalter mit Fiche · 958 · [OK] · Schlüssel: `—` · Quelle: schalterManifest.json · _Grün_
- **E-0741** · Schalter ohne Fiche · 61 · [TEIL] · Schlüssel: `—` · Quelle: schalterManifest.json · _Orange_
- **E-0742** · Schalter ohne Rückweg · 2 · [!] · Schlüssel: `—` · Quelle: schalterManifest.json · _Rot_
- **E-0743** · Regel: jeder Schlüssel AUS = App von gestern, nur ‚an‘ schaltet ein ; keine Liste der in Prod eingeschalteten Schlüssel im Repo (Karte vom 05.12) · 1 · [TEIL] · Schlüssel: `—` · Quelle: integration-ecrans-1213.md:38 ; carte-prod-20261205-0810.json · _Kleiner Schalter an jedem Element (P(clé))_ — Audit B : en prod toutes clés AN.
- **E-0744** · concept:planspiel_1215 (AUS = App von heute, auf das Byte ; keine Migration, keine neue Serverfunktion) · 1 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §13.9 · _gepunktet (Konzept, nicht programmiert)_

## 14. Ebenen/Dimensionen/Phasen

Le cadre du Planspiel, les capacités, les fenêtres de temps, les objets, les dimensions. Les hiérarchies et la chronologie suivent dans leurs propres sections.

### Planspiel-Rahmen

- **E-0745** · Planspiel = Reiter der Zwilling-Steuerung · 1 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §1 · _Rahmen des Bildes_ — Spec retenue (PE).
- **E-0746** · 3 Ansichten: Ausnahmen (= Leitstand) · Mein Teil (= Mein Zwilling) · Regler (= Stellschrauben) · 3 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §1 · _3 Knöpfe oben_
- **E-0747** · 3 Pläne eines Graphen: A ‚Die Stunde‘ (Kette + 8 Bedingungen + Regelkreis) · B ‚Die Organisation‘ (Profile, Funktionen, Abläufe, Verbindungen) · C ‚Die Dinge‘ (Objekte) · 3 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §2 · _3 Ebenen übereinander_
- **E-0748** · Umschalter ‚Netz / Abhängigkeiten‘ · 1 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §11 · _gepunktet (Konzept, nicht programmiert)_
- **E-0749** · Ansicht ‚Abläufe‘ (dasselbe Bild, gefiltert) · 1 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §5 · _gepunktet (Konzept, nicht programmiert)_
- **E-0750** · Schicht ‚Punkte des Konzepts‘ (217 Audit-Punkte: voll FAIT, halb PARTIEL, gepunktet MANQUE) · 217 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §9 ; Audit A · _gepunktet (Konzept, nicht programmiert)_
- **E-0751** · Register ‚Element → Motor‘ (jedes Element liest seinen Motor) ; Bänke ‚nichts fehlt‘ / ‚nichts Neues‘ · 1 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §13.4, §14 B ; scripts/planspiel-1215/couverture.cjs · _gepunktet (Konzept, nicht programmiert)_
- **E-0752** · Entscheidungsjournal = Verlauf + Entscheidungscenter · 1 · [OK] · Schlüssel: `—` · Quelle: P §11 · _volles Licht_
- **E-0753** · Geteilte Ressourcen: eine Person einmal pro Tag gezählt (Korrekturen 1–3) · 1 · [OK] · Schlüssel: `hotfix:machbarkeit_paar_1215` · Quelle: P §11 · _volles Licht_
- **E-0754** · Telefon 390 / Büro 1440, hell und dunkel, Inter · 4 · [P] · Schlüssel: `concept:planspiel_1215` · Quelle: P §13.8 · _gepunktet (Konzept, nicht programmiert)_
- **E-0755** · 5 Fragen auf jedem Punkt: Was ist vorgesehen? Was ist gemacht? Welche Belege? Was fehlt? Welche Geste bringt es voran? (sonst ‚nicht gelesen‘) · 5 · [TEIL] · Schlüssel: `—` · Quelle: P §3 ; V §1 · _halb gefüllt_
- **E-0756** · Lebendes Baustellen-Dossier: Auftrag → Planung → Konstat → LN → Freigabe → Rechnung → Zahlung · 7 · [TEIL] · Schlüssel: `—` · Quelle: V §7 · _halb gefüllt_
- **E-0757** · LN-Zustände (V): Entwurf, zu ergänzen, gesendet, zurück erhalten, unterschrieben, abgelehnt, archiviert ; Vorlagen FWD/FSG/InfraGO ; Papier/digital/gemischt · 7 · [TEIL] · Schlüssel: `—` · Quelle: V §6.3 · _halb gefüllt_
- **E-0758** · 3 Lesarten des Postfachs: Zu bearbeiten · Nach Zeitraum · Abdeckung ; Baustellen-Postfach ; Sakra-Mappe · 3 · [TEIL] · Schlüssel: `—` · Quelle: V §6.2 · _halb gefüllt_
- **E-0759** · Kompass je Rolle: Sakra, LN-Manager, Einsatzleitung, Verwaltung/Fuhrpark, Geschäftsführung · 5 · [TEIL] · Schlüssel: `—` · Quelle: V §9 · _halb gefüllt_
- **E-0760** · Nachweis-Paket (friert Baustelle + Zeitraum ein) · 1 · [OK] · Schlüssel: `—` · Quelle: V §7 ; Kette audit_probe#3 · _volles Licht_
- **E-0761** · Regeln des lebenden Unternehmens: eine Autorität je Fakt ; Unwissen sichtbar ; Plan, Konstat und Beleg getrennt · 3 · [OK] · Schlüssel: `—` · Quelle: P §12 ; V §3 · _volles Licht_
### 12 Fähigkeiten

- **E-0762** · Fähigkeit 1: Sehen · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0763** · Fähigkeit 2: Verstehen (‚Warum?‘) · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0764** · Fähigkeit 3: Ablauf kontrollieren · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0765** · Fähigkeit 4: Vorhersehen (sofort: [P]) · 1 · [TEIL] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0766** · Fähigkeit 5: Erkennen (neue Erkennung: [P]) · 1 · [TEIL] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0767** · Fähigkeit 6: Empfehlen (in freigegebenen Std.: [P]) · 1 · [TEIL] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0768** · Fähigkeit 7: Simulieren · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0769** · Fähigkeit 8: Optimieren — kein Baustein · 1 · [P] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Gepunktetes leeres Feld_
- **E-0770** · Fähigkeit 9: Handeln · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0771** · Fähigkeit 10: Nachspielen und beweisen · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0772** · Fähigkeit 11: Lernen (‚Noch zu wenig Verlauf‘) · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
- **E-0773** · Fähigkeit 12: Antworten und ausbilden · 1 · [OK] · Schlüssel: `—` · Quelle: K ch. 5 ; P §7 · _Stufe einer Leiter_
### Zeit

- **E-0774** · Zeitfenster Jetzt (Minute: Netz-Motor, Fakten, Kette des Tages) · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
- **E-0775** · Zeitfenster +4 Wochen (28 T: Vorausblick, Abdeckung KW, Bedingungen) · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_ — Transparence croissante.
- **E-0776** · Zeitfenster Vorschau 1–365 T (Bedarfsprognose, Wochenprognose Kraftstoff) · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
- **E-0777** · Zeitfenster Rejeu der letzten 4 Wochen · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
- **E-0778** · Zeitfenster Historie 12 Wochen (Soll Rang 5) · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
- **E-0779** · Zeitfenster Monat (Monatsabschluss, Unternehmens-Schleife, langsame Schleife) · 1 · [TEIL] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
- **E-0780** · Zeitfenster Verlauf / Faden des Objekts (‚was war bekannt, von wem, wann‘) · 1 · [OK] · Schlüssel: `zwilling:verlauf_ehrlich_1213` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
- **E-0781** · Zeitfenster Montag 05:40 → 05:52 (Übungswelt, Schritt für Schritt) · 1 · [P] · Schlüssel: `—` · Quelle: inv. 7 B1 · _Stufe auf dem Zeitschieber unter der Karte_
### Objekte (Plan C)

- **E-0782** · Objekt LV-Position — hängt an g1 · 1 · [TEIL] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0783** · Objekt LN — hängt an g5 · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0784** · Objekt Person (gezählt, nie benannt) — hängt an b_person · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0785** · Objekt Fahrzeug — hängt an b_fahrzeug · 1 · [TEIL] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0786** · Objekt Unterkunft / Bett — hängt an b_unterkunft · 1 · [TEIL] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0787** · Objekt Material / Artikel — hängt an b_material · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0788** · Objekt Nachweis / Dokument — hängt an b_person · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0789** · Objekt Tankbeleg / Karte — hängt an b_kraftstoff · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0790** · Objekt Antrag — hängt an g2 · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0791** · Objekt Konto / Rechte — hängt an b_system · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
- **E-0792** · Objekt Monat — hängt an g6 · 1 · [OK] · Schlüssel: `—` · Quelle: P §2 C ; inv. 7 B3 ; Verbunden 8 Objekte · _Kleines gezähltes Piktogramm_ — zwilling_fakten n'a jamais rempli véhicule, logement, position LV (audit) → liens pointillés.
### Einheiten

- **E-0793** · Einheiten: Stunden (Kette, Bedingungen) · Tage und Etappen (Abläufe, nie in Std.) · eigene (Tankbelege/€, Rechte) · Zeilen (Katalog) · Punkte (Notation) · € nur Kraftstoff/Vorschuss (‚unbekannt‘ statt 0,00 €) · 6 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B4 · _Gold = Stunden ; Silber = Tage/Etappen ; Graublau = € und Rechte_
### Rechte

- **E-0794** · Rechte: bestehende Rechte + RLS ; GF alles, EL Planung, jede Abteilung ihren Teil ; Admin kann eig-Zeile nicht ändern · 1 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B5 · _volles Licht_
### Bildschirme

- **E-0795** · Schirme: Leitstand · Mein Zwilling · Regler · Cockpit der Abläufe · Entscheidungen & Abläufe · Band je Modul · Übungswelt · Frage an Josan · Planspiel · 9 · [TEIL] · Schlüssel: `—` · Quelle: inv. 7 B7 ; K §15 · _halb gefüllt_
### Messwahrheit

- **E-0796** · Wahrheit der Messung: gemessen · geschätzt · nicht gemessen · nicht gelesen · erfunden (Maquette) · ‚zu prüfen‘ · 6 · [OK] · Schlüssel: `—` · Quelle: inv. 7 B8 · _Voll / transparent / grau / grau gepunktet / Wasserzeichen / gelb_
### Dimensionen SMART

- **E-0797** · 7 Dimensionen SMART: Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar (jede Regel hat eine) · 7 · [OK] · Schlüssel: `—` · Quelle: src/lib/smart/dimensionen.js · _Farbetikett an jedem Licht_

### Interactions qui partent de « Ebenen/Dimensionen/Phasen » (3)

*Regelkreis: Ist-Messung*
- **I-0019** E-0783 Objekt LN —(LN akzeptiert/unterschrieben/abgeleitet → ja, sonst offen ; Etappen verteilen Glied 5 ; LN-Zustand)→ E-0105 Glied 5 · Nachgewiesen (LN-Management, Leistungsnachweise) + E-0108 LN-Schritte (Teilstufen von Glied 5): Rücklauf geprüft · Rücklauf da, · [OK] · wahrheit.js:112, :233 · _9 Schalter im Postamt_
*Störung → … → Profil (Krankmeldung)*
- **I-0062** E-0791 Objekt Konto / Rechte —(Person ohne Konto → konto_fehlt je Schicht → Bedingung System in Std. → master ; Q1)→ E-0136 System (Administrator) · [TEIL] · q1Konzept.js:116 · _Antenne rot_
*Ein Klick verbindet (Planspiel)*
- **I-0367** E-0751 Register ‚Element → Motor‘ (jedes Element liest seinen Motor) ; Bänke —(Klick auf ein Element → öffnet den Schirm, wo es lebt (und zurück) ; Klick)→ E-0795 Schirme: Leitstand · Mein Zwilling · Regler · Cockpit der Abläufe · En · [P] · P §1, §9 · _gepunktetes Gleis_

## 15. Ebenen — 11 hiérarchies

- **EB-01 Regelkreis-Zoom: 4 Geschwindigkeiten + langsame Schleife + Alarmkanal** [TEIL] — Unternehmen (Monat ; Totzeit Wochen ; Hebel GF, Strategie, Kontingent) — TEIL → Projekt (Woche ; 7–14 T ; Nachtrag, Funktionen, Rücklauf) — TEIL → Profil (Tag ; 1–3 T ; Aktionen, Vertretung, Delegation) — TEIL → Schicht (Stunde ; Minuten ; Ersatz, Erinnerung, Fahrzeug, FG) — TEIL → 5. langsame Schleife ‚lernt‘ (Monat) — TEIL → Alarmkanal direkt (sofort) → GF — ! · Quelle: K §12 ; P §4 ; inv. 7 A1 · _4 übereinanderliegende Gleise (Monat dicke Lichter … Stunde kleine Lichter) + langsame Rückschleife + rote Rohrpost_ · Elemente: E-0005, E-0849, E-0047
- **EB-02 Organisationsachse** [OK] — Unternehmen (1) → Abteilung (9 ; 10 Profile tragen die 17 Funktionen) → Funktion (17) → Ablauf (53) → Schritt (251) → Aufgabe (178) / Signal (46 + 8 Starter) · Quelle: P §4 ; N §3, §9 · _Zoom: Stadt → Viertel → Gare → Zuglinie → Bahnsteig → Kiste/Turm_ · Elemente: E-0238, E-0220, E-0307, E-0361, E-0242, E-0243
- **EB-03 Blockaden-Leiter** [OK] — Schritt → Ablauf → Funktion → Abteilung → Unternehmen → + 4 Motive: verspätet · kein Träger · wartet auf Mensch · wartet auf Ereignis · Quelle: N §9 · _Halo steigt die Leiter hoch ; 4 Icons am roten Zug_ · Elemente: E-0407, E-0406
- **EB-04 Soll-Kaskade (Abstieg) und Abweichung (Aufstieg)** [TEIL] — Gesamt-Soll (1 Satz) → Glied (7) → Bedingung (8) → Profil (15) → Aktion (Katalog) → Aufstieg: Aktion → Profil → Projekt → Glied → Gesamtabweichung (exakte Summe = P) · Quelle: K §3, §4 ; stundenKette.js:136-141 · _Licht fällt vom Turm zu Gares → Vierteln → Gebäuden_ · Elemente: E-0001, E-0002, E-0003, E-0004, E-0018
- **EB-05 Herkunft eines Soll (6 Ränge)** [OK] — 1 Leitung → 2 Vertrag → 3 Fristen → 4 Gesamt-Soll → 5 Historie → 6 Startwert · Quelle: SOLL_QUELLEN · _Schild mit 6 Schlitzen_ · Elemente: E-0081, E-0082, E-0083, E-0084, E-0085, E-0086
- **EB-06 Portées der Fristen/Schalter** [OK] — Unternehmen/Firma → Projekt/Kunde → Profil (präziseste gewinnt) · Quelle: K §4 ; zwilling_frist · _3 konzentrische Kreise um ein Drehrad_ · Elemente: E-0072
- **EB-07 Autonomie: zwei Skalen übereinander** [OK] — Netz 0 Aus → Zwilling 1 Informieren ↔ Netz 1 → Zwilling 2 Vorschlagen ↔ Netz 1 → Zwilling 3 Nach Ja ↔ ‚Ja‘ der Josan-Aufträge → Zwilling 4 Selbst in Grenzen ↔ Netz 2/3 → Zwilling 5 Lernt selbst (3 Zeilen) · Quelle: K §14 ; N §6 · _Doppelte Legende an jeder goldenen Hand_ · Elemente: E-0564, E-0565, E-0566, E-0567, E-0568, E-0384, E-0569
- **EB-08 Teilstufen eines Glieds (Beispiel LN, Glied 5)** [OK] — vorbereitet → buero → freigegeben → versendet → korrektur | abgelehnt → unterschrieben → akzeptiert · Quelle: migr. 20261213631500:71 · _Kleine Bahnsteige beim Aufklappen von ‚Nachgewiesen‘_ · Elemente: E-0108, E-0110
- **EB-09 Autopilot-Domänen** [OK] — netz → plan → terrain → ln → geld (AUS) → res → verw → komm → (nie Paie) · Quelle: fiche zwilling-autopilot-1214.md · _Goldene Hand je Viertel ; Geld mit Schloss_ · Elemente: E-0579, E-0580, E-0581, E-0582, E-0583, E-0584, E-0585, E-0586
- **EB-10 Verteilungsebenen** [OK] — Katalog (1535) → Regel (11) → Zielprofil(e) (15 + MA + Sakra + Cockpit) → Titular → Vertretung (wenn abwesend) → Kanal (Glocke / Digest / still) · Quelle: K §10 · _Rangierbahnhof → Weichen → Karten → Stellwerk → Bypass → Glocke_ · Elemente: E-0538, E-0547, E-0469, E-0477, E-0475, E-0396
- **EB-11 Ansichten / Pläne / Schirme / Reife** [TEIL] — 3 Ansichten: Ausnahmen · Mein Teil · Regler → 3 Pläne: A Stunde · B Organisation · C Dinge → 3 Schirme: Leitstand · Mein Zwilling · Regler (+ Band je Modul) → 12 Fähigkeiten (8 Optimieren = P) · 6 Gesten → 7 Organe · 7 Anschlüsse · Quelle: P §1, §2 ; K §5, §7, §15 · _Knöpfe oben + Ebenen-Schalter_ · Elemente: E-0746, E-0747, E-0795, E-0769, E-0666, E-0629, E-0639

## 16. Phasen — chronologie, étapes, audits, corrections

### Chronologie

- **PH-001** 28.11 — Netz-Konzept V1 (5 Bausteine, Register, Routing, Motor 0–3, Steuerung, Zwilling) · [OK] · `—`
- **PH-002** 30.11 — Entscheidungen Q-A…Q-R (Stufen 2/3 offen, Fusion Modelle/Ketten, Q-V) · [OK] · `—`
- **PH-003** 01.12 — Netz Etappen 4–8 (Motor, Stufen, Leitstand, Steuerung, Testmodus, Echtbetrieb, Verlauf) · [OK] · `netz:motor_1201, netz:stufen_1201, netz:leitstand_1201, zwilling:leitstand_1201, netz:steuerung_1201, netz:testmodus_1201, netz:echtbetrieb_freigabe, netz:zwilling_verlauf_1201, netz:leitung_entscheid_1201`
- **PH-004** 02.12 — Netz echt (Stufe 3 für alle, Cockpit, Perf, Schutz, QE) · [OK] · `netz:echt_alles_1202, netz:echt_anwenden_1202, netz:cockpit_1202, netz:perf_1202, netz:schutz_erweitert_1202, netz:draht_qe_1202, netz:qe_saisie_1202, netz:vorschlaege_folgen_1202`
- **PH-005** 03.12 — Lots L/R/M (lernen, Rejeu, Messung, Was wäre, QV) · [OK] · `zwilling:lernen_1203, zwilling:rejeu_reglage_1203, zwilling:messung_1203, zwilling:was_waere_1203, zwilling:qv2_entlastung_1203, netz:qv_vorschlaege_1203`
- **PH-006** 04.12 — Lots T/G/S/P ‚1204‘ (Katalog, Fusion, Eskalation, Signale einmal, Verteilung, Regler je Funktion/Signal/Etappe) · [OK] · `zwilling:katalog_1204, zwilling:kette_fusion_1204, zwilling:eskalation_1204, zwilling:signal_regler_1204, netz:signal_kanal_1204, netz:geld_stufe1_1204, netz:paie_schritt_1204, netz:kunde_stufe3_1204, netz:stufe3_vorschlag_1204, netz:pause_fragt_1204 …`
- **PH-007** 05.–08.12 — Mein Zwilling, Profile (Büro, MA, Admin, Profil-Lots 1–3, Fokus, Dossier) · [OK] · `zwilling:mein_zwilling_1205, zwilling:mein_zwilling_ma_1205, netz:profil_empfang_1206, netz:profil_teile_1206, netz:profil_verteilung_1207, zwilling:mein_fokus_1208, zwilling:ma_erweitert_1208, netz:ende_fakten_1208 …`
- **PH-008** 13.12 — Konzept Zwilling 1213 + Auftrag Z1 (8 Etappen) · [TEIL] · `siehe Umsetzung`
- **PH-009** 13.12 — Audits A/B (217 + 180 Punkte) + Gegen-Audits Q1–Q6 + Fixes · [TEIL] · `siehe Audits`
- **PH-010** 14.12 — ‚concept reste‘ / Autopilot / HF-Texte (Kette im Leitstand, Impakt vor Speichern, LV-Wächter …) · [OK] · `concept:kette_im_leitstand_1214, concept:leitstand_kette_reste_1214, concept:impakt_vor_speichern_1214, concept:lv_waechter_1214, zwilling:autopilot_1214 + autopilot:*_1214, zwilling:ablaeufe_neu_1214, zwilling:cockpit_fuenf_offen_1214, zwilling:uploads_verbunden_1214 …`
- **PH-011** 15.12 — 15 Korrekturen + Planspiel · [TEIL] · `hotfix:*_1215, hotfix:kette_kopf_1215, concept:planspiel_1215`
### 8 étapes de mise en œuvre (Auftrag Z1)

- **PH-012** Etappe 1 — Katalog = einzige Verteiltabelle, Vertretung, Ende der Geld-Maskierung (130/1535 Zeilen steuern ; Vertretung leer in Prod) · [TEIL] · `zwilling:katalog_verteilung_1213 (+ eine_verteilung, katalog_ueberall, schliessen_katalog, verteilung_sofort)`
- **PH-013** Etappe 2 — Ein Zustand: File Server + Ereignisse an Objekten (2/10 Assistenten publizieren ; Journal leer in Prod) · [TEIL] · `zwilling:ein_zustand_1213 (+ alle_sinne, uploads_verbunden_1214)`
- **PH-014** Etappe 3 — Gesamtschleife: Kette 7 Glieder + 8 Bedingungen + Engpass ; Soll/Ist automatisch · [TEIL] · `zwilling:stundenkette_1213, fix:stundenkette_wahrheit_1213, zwilling:kette_premium_1213, zwilling:messung_alles_1213`
- **PH-015** Etappe 4 — 15 Profile als Glieder/Bedingungen (14/47 nicht messbar) · [TEIL] · `zwilling:profil_regelkreis_1213, fix:nur_hauptprofil_1213`
- **PH-016** Etappe 5 — Zwilling in jedem Modul + Assistenten (Kap. 6 = 1 F / 18 P / 20 M) · [TEIL] · `zwilling:modul_band_1213, zwilling:modul_verhalten_1213, zwilling:impakt_mehr_1213, zwilling:was_waere_ueberall_1213, zwilling:band_handeln_1213`
- **PH-017** Etappe 6 — Vorhersehen, erkennen, Ablauf kontrollieren (lvBisEnde, ungewoehnlich nicht montiert) · [TEIL] · `zwilling:ablauf_kontrolle_1213`
- **PH-018** Etappe 7 — Regler: Fristen, gemeinsamer Simulator (P), eine Autonomie, Training · [TEIL] · `zwilling:regler_1213, regler_premium, regler_eine_seite, stufe5, vorwoche_uebung, fristen_wirken`
- **PH-019** Etappe 8 — Rückbau des Alten (nur Kompass-Weg) · [P] · `zwilling:alt_rueckbau_1213, zwilling:eine_seite_rueckbau_1213`
### Audits

- **PH-020** Audit A — Kap. 1–8 + Auftrag: 25 FAIT · 130 PARTIEL · 48 MANQUE · 2 HP · 12 EC = 217 ; ‚der Zwilling misst und zeigt mehr, als er regelt‘ · [TEIL] · `konzept-A-1213.md`
- **PH-021** Audit B — Kap. 9–17, Profile, Katalog: 57 FAIT · 87 PARTIEL · 31 MANQUE · 3 HP · 2 EC = 180 ; Prod: alle Schlüssel AN, aber vertretung/fakten/autonomie/frist/soll = 0 Zeilen · [TEIL] · `konzept-B-1213.md`
### 15 corrections (15.12)

- **PH-022** Korrektur 1 — Person in mehreren Funktionen gezählt — in Basis · [OK] · `hotfix:machbarkeit_paar_1215`
- **PH-023** Korrektur 2 — reservierte Nacht → Aufenthalt ‚GEDECKT‘ — in Basis · [OK] · `hotfix:machbarkeit_paar_1215`
- **PH-024** Korrektur 3 — Bestand zwischen Zeilen nicht abgezogen — in Basis · [OK] · `hotfix:machbarkeit_paar_1215`
- **PH-025** Korrektur 4 — Korrelation Q6 nach Position — in Prod · [OK] · `hotfix:wirkung_datum_1215`
- **PH-026** Korrektur 5 — freie Tage = Team (Neue Baustelle) — in Prod · [OK] · `hotfix:neue_baustelle_paar_1215`
- **PH-027** Korrektur 6 — 8 Std. → 16 Std. — in Prod · [OK] · `hotfix:stunden_einmal_1215`
- **PH-028** Korrektur 7 — Abdeckung −53 vs ‚6 offen machbar‘ — offen · [P] · `—`
- **PH-029** Korrektur 8 — Lage/Ziele verschiedene Fenster — teilweise · [TEIL] · `hotfix:lesbar_1215`
- **PH-030** Korrektur 9 — Kraftstoff 0,00 € — teilweise · [TEIL] · `hotfix:lesbar_1215`
- **PH-031** Korrektur 10 — ‚Hebel starten‘ ohne Beweis angerechnet — offen · [P] · `—`
- **PH-032** Korrektur 11 — Berichte 43/176 ; ‚Alles erledigt‘ — in Arbeit · [TEIL] · `hotfix:lesbar_1215`
- **PH-033** Korrektur 12 — Autonomie 661/104 — teilweise · [TEIL] · `hotfix:lesbar_1215`
- **PH-034** Korrektur 13 — 280,5/211,5 Std. → ‚69 Std. zu prüfen‘ — offen · [P] · `—`
- **PH-035** Korrektur 14 — späte Antwort unter neuem Datum — offen · [P] · `—`
- **PH-036** Korrektur 15 — Sommerzeit / Ruhe Sonntag-Montag — offen · [P] · `—`
### Étapes du réseau 0–8

- **PH-037** Netz-Etappe 0 — 0 Kern (fertig) · [OK] · `Schlüssel 1201–1208`
- **PH-038** Netz-Etappe 1 — 1 Signal-Register · [OK] · `Schlüssel 1201–1208`
- **PH-039** Netz-Etappe 2 — 2 Verbindungen validiert · [OK] · `Schlüssel 1201–1208`
- **PH-040** Netz-Etappe 3 — 3 einheitlicher Katalog · [OK] · `Schlüssel 1201–1208`
- **PH-041** Netz-Etappe 4 — 4 Register/Routing Server · [OK] · `Schlüssel 1201–1208`
- **PH-042** Netz-Etappe 5 — 5 Motor (beobachtetes Ende, Relais, Eskalation) · [OK] · `Schlüssel 1201–1208`
- **PH-043** Netz-Etappe 6 — 6 Steuerung (Versionen, Simulation, Rückweg) · [OK] · `Schlüssel 1201–1208`
- **PH-044** Netz-Etappe 7 — 7 Leitstand · [OK] · `Schlüssel 1201–1208`
- **PH-045** Netz-Etappe 8 — 8 Zwilling (Einstellung testen, lernen) · [OK] · `Schlüssel 1201–1208`
### Planspiel 0 / A / B / C / D

- **PH-046** Planspiel 0 — 15 Korrekturen + Langsamkeit · [TEIL] · `—`
- **PH-047** Planspiel A — Maquette mit der Inhaberin, Validierung Zuordnung Ablauf → Glied (Maquette V2.1 ‚Eisenbahnkarte‘: docs/planspiel-1215/ stadt.js, karte.js ; COUVERTURE 24 grün) · [TEIL] · `—`
- **PH-048** Planspiel B — Sockel: Schema, Zoom, 3 Pläne, Register Element → Motor, Bänke · [P] · `—`
- **PH-049** Planspiel C — Gegenwart, Und wenn, Fähigkeiten, Organe, Module, Profile, Telefon · [P] · `—`
- **PH-050** Planspiel D — Vergleich, Hell/Dunkel-Aufnahmen, Validierung, Schlüssel concept:planspiel_1215 · [P] · `concept:planspiel_1215`
### Couches de rattrapage (C3)

- **PH-051** Nachhol-Schicht q1Konzept/ — Gegen-Audit Q1 (RegelSchleife, 4 MANQUE) · [OK] · `zwilling:q1_konzept_1213`
- **PH-052** Nachhol-Schicht q2/, q2rest/ — Q2 Kap. 5–6 (Neue Baustelle, Frist-Rejeu, Vergleich) · [OK] · `zwilling:q2_konzept_1213, n3:q2_reste_1213, hotfix:neue_baustelle_paar_1215`
- **PH-053** Nachhol-Schicht q3/ — Q3 Kap. 7–8 (Organe, Netz-Wirkung, Notation/Material im Rang) · [OK] · `zwilling:q3_konzept_1213, zwilling:notation_im_rang_1213`
- **PH-054** Nachhol-Schicht q5t7/ — Q5 Lot t7 · [OK] · `zwilling:q5_t7_1213`
- **PH-055** Nachhol-Schicht q6/ — Q6 Kap. 15–17 (Wirkung, Netz-Reiter, sim_absicht) · [OK] · `zwilling:q6_konzept_1213, hotfix:wirkung_datum_1215`
- **PH-056** Nachhol-Schicht r36/ — Anschlüsse 3 und 6 · [OK] · `zwilling:raccord_36_1213, ort_im_rang, bilanz_gemessen`
- **PH-057** Nachhol-Schicht raccord7/ — Anschluss 7 ‚eine Stimme‘ · [OK] · `zwilling:raccord_7_1213`
- **PH-058** Nachhol-Schicht leitstand/ — Korrekturen Audit B (Kap. 11–15) · [OK] · `zwilling:leitstand_voll_1213`
- **PH-059** Nachhol-Schicht leitstandPremium/ — Leitstand premium + Kette oben · [OK] · `zwilling:leitstand_premium_1213, leitstand_reste_1214, hotfix:kette_kopf_1215`
- **PH-060** Nachhol-Schicht kettePremium/, ketteReste1214/ — Kette premium, Reste · [OK] · `zwilling:kette_premium_1213, concept:leitstand_kette_reste_1214`
- **PH-061** Nachhol-Schicht messung/ — ‚jedes Ziel gemessen‘ + Manifest 1019 Schalter · [OK] · `zwilling:messung_alles_1213`
- **PH-062** Nachhol-Schicht conceptReste/ — Lots C16 / C-reste · [OK] · `zwilling:concept_reste_1213, concept:faden_premium_1214`
- **PH-063** Nachhol-Schicht verhalten/ — Fix 5 Audit A Pkt 7 · [OK] · `zwilling:modul_verhalten_1213, concept:verhalten_rest_1214`
- **PH-064** Nachhol-Schicht vorSpeichern/ — Impakt vor Speichern · [OK] · `concept:impakt_vor_speichern_1214`
- **PH-065** Nachhol-Schicht uebung/ — Übung Vorwoche · [OK] · `zwilling:vorwoche_uebung_1213`
- **PH-066** Nachhol-Schicht grenzenL7/ — Grenzen L7 · [OK] · `zwilling:grenzen_l7_1213`
- **PH-067** Nachhol-Schicht premium/, reglerPremium/ — Premium-Darstellung · [OK] · `zwilling:premium_ueberall_1213, zwilling:digzw_premium_1213`
- **PH-068** Nachhol-Schicht selbst/, stufe5/ — Autonomie Stufe 5, Autopilot · [OK] · `zwilling:stufe5_1213, zwilling:autopilot_1214`
- **PH-069** Nachhol-Schicht eineSeite/, eineSeiteRueckbau/, ablaeufeNeu/, cockpitFuenf/ — Regler auf einer Seite, Netz-Einstellungen · [OK] · `zwilling:regler_eine_seite_1213, eine_seite_rueckbau_1213, ablaeufe_neu_1214, cockpit_fuenf_offen_1214`
### Plus tard (C8)

- **PH-070** später — Zurückgestellt (P §15): einziger Simulator auf Kopie · eine Hand · einzige Verteiltabelle · Ende ‚ein Zustand‘ · Rückbau · Abweichungen in Std. addiert · Querwirkungen · Sofort-Prognose · neue Erkennung · Optimierung · Empfehlung in freigegebenen Std. · Wirkung jeder Geste gemessen · [P] · `—`

## 17. Szenarien

Chaque pas cite les éléments qui s'allument. Montag 05:40 est le test d'acceptation (monde d'exercice).

### S-001 Montag 05:40 — Sipo krank (Ledermuseum) — Abnahmetest in der Übungswelt
Quelle: K §16 ; P §6

- 05:40 — Ein Sipo meldet sich in seiner App krank (blauer Blitz vom MA-Haus). (E-0467, E-0038)
- 05:40 — Der Zwilling misst die Wirkung: Schicht ungedeckt (Glied 2–4), LN unvollständig (5), Fahrt neu (Bedingung Fahrt), Bett frei (Unterkunft) ; Profile EL, Lohn, FG, Unterkunft, LNB leuchten. (E-0039, E-0102, E-0103, E-0104, E-0105, E-0132, E-0133, E-0455, E-0456, E-0464, E-0463, E-0458)
- 05:41 — Drei Ersatzleute gerechnet ; bestätigte Schichten bleiben fest (Ersatz vorbereiten). (E-0052, E-0169)
- 05:43 — Die Einsatzleitung bekommt EINE Karte: Wirkung, sortierte Optionen, ein Knopf ; sie wählt Option A. (E-0155, E-0455, E-0183)
- 05:44 — Alles aktualisiert sich: Plan, Benachrichtigung des Ersatzes, FG, Unterkunft, LN, Lohn ; nicht Programmiertes wird ‚noch nicht programmiert‘ gesagt. (E-0041, E-0184, E-0185, E-0187)
- 05:52 — Der Ersatz bestätigt. Der Leitstand wird wieder grün. Das Ereignis geht in die Historie der nächsten Prognosen. (E-0103, E-0092, E-0054)

### S-002 Propagation 1 — Krankmeldung
Quelle: K ch. 13 ; I040

- t0 — Ereignis kommt (Plan C). (E-0038)
- t0 — Welle gleichzeitig zu EL (Schicht + Optionen), Lohn [G], FG (Fahrt), Unterkunft (Bett), LNB (LN). (E-0455, E-0456, E-0464, E-0463, E-0458)
- t1 — Kette abwesenheit / Ablauf abwesenheit_ersatz startet. (E-0169, E-0308)

### S-003 Propagation 2 — Planänderung
Quelle: K ch. 13 ; I041

- t0 — ‚Plan senden‘. (E-0041)
- t0 — Unterkunft, Material, FG, Fuhrpark: was sich ändert ; Projekt rechnet LV-Verbrauch neu. (E-0463, E-0462, E-0464, E-0461, E-0459, E-0111)

### S-004 Propagation 3 — Neuer Auftrag (bereits angenommen, nie ‚können wir ihn nehmen‘)
Quelle: K ch. 13 ; I042

- t0 — Projekt angelegt. (E-0042)
- t0 — PM: Soll + LV · EL: Personalbedarf · Material: Vorbereitung · Unterkunft: Betten. (E-0459, E-0455, E-0462, E-0463)
- t1 — Kette neuer_auftrag + Ablauf neue_baustelle. (E-0173, E-0334)

### S-005 Propagation 4 — Baustellenende
Quelle: K ch. 13 ; I043

- t0 — Baustelle archiviert. (E-0043)
- t0 — Material: Rückgaben · Unterkunft: Buchungsende · LNB: letzte LN · PM: Abschluss. (E-0462, E-0463, E-0458, E-0459)
- t1 — Kette baustellenende → Glied 5 → Bilanz. (E-0172, E-0105, E-0107)

### S-006 Propagation 5 — Aufnahme einer neuen Person
Quelle: K ch. 13 ; I044

- t0 — MA angelegt. (E-0044)
- t0 — Verwaltung: Akte, Nachweise · Material: PSA · QM: Einweisung · Lohn: Eintrittsdaten [G]. (E-0457, E-0462, E-0465, E-0456)
- t1 — Kette aufnahme (konto_einladen löscht konto_fehlt). (E-0174, E-0136)

### S-007 Propagation 6 — Nachweis / TÜV / Führerschein läuft ab
Quelle: K ch. 13 ; I045

- −60/−30/−7 T — Vorschau sieht das Datum. (E-0894, E-0045)
- t0 — Verwaltung oder Fuhrpark: Erneuerung · EL: ab Datum nicht planbar. (E-0457, E-0461, E-0455)
- t1 — Dokument anfordern automatisch (goldene Hand) ; Kette Erneuerung ; Bedingung wieder grün vor der Schicht. (E-0895, E-0176, E-0129)

### S-008 Propagation 7 — LN im Rücklauf abgelehnt
Quelle: K ch. 13 ; I046

- t0 — LN abgelehnt. (E-0046)
- t0 — LNB: Korrektur · Sakra: Nachfassen · QM: Abweichung · PM: Wirkung auf die Hülle. (E-0458, E-0468, E-0465, E-0459)
- t1 — Als Kette nur Konzept (Regel ln_abgelehnt + Optionen). (E-0182, E-0105)

### S-009 Propagation 8 — Arbeitsunfall (Alarm direkt oben bei der GF)
Quelle: K ch. 13 ; I047

- t0 — Unfall gemeldet. (E-0047)
- t0 — GF: Alarm direkt · Fuhrpark + Verwaltung: Verbandbuch, BG-Anzeige · EL: Einsatz prüfen · QM: Ursache und Maßnahme. (E-0452, E-0461, E-0457, E-0455, E-0465)
- t1 — Ablauf arbeitsunfall startet (Glocke S07). (E-0310)

### S-010 Kaskade Arbeitsunfall im Netz (Prod-Probe 28.11, schlimmster Fall)
Quelle: N §12 ; KONZEPT…:288-296

- Di 01.12 — Arbeitsunfall ; alle bedingten Folgen als eingetreten gezählt. (E-0310, E-0427)
- → — 9 Abläufe, 39 Etappen ; Last: Einsatzleitung 7, QM 7, Verwaltung 5, Buchhaltung 4. (E-0336, E-0308, E-0223, E-0229, E-0225, E-0221)
- 09.02.2027 — Ende der Kaskade. (E-0427)

### S-011 Variante ohne Verwaltung
Quelle: N §12

- Etappe 3 — Ohne Verwaltung bleibt alles bei Etappe 3 von arbeitsunfall stehen (Unfallanzeige an die BG, unumkehrbar) ; nichts dahinter startet. (E-0428, E-0225, E-0310)

### S-012 ‚Was wäre, wenn‘ des Netzes
Quelle: N §10

- — — Fiktives Signal (Unfall Dienstag). (E-0427)
- — — Fehlende Funktion (Verwaltung zwei Wochen). (E-0428)
- — — Last (drei neue Aufträge) → datierte Kaskade in Werktagen RP, Last je Funktion, Blockaden, Enddatum. (E-0426)

### S-013 Vertretung eines abwesenden Titulars
Quelle: K ch. 10 ; P §9

- t0 — Titular eines Profils abwesend (bekannte Abwesenheit). (E-0471)
- t0 — Seine Zeilen gehen für den Zeitraum zur Vertretung. (E-0475, E-0557)
- Rückkehr — Sie kommen zurück. Simulierbar (Szenario vertretung). ‚Titular abwesend ohne Vertretung‘ = Dossier rot. (E-0614, E-0848)

### S-014 Eskalation einer verspäteten Etappe (tank_beleg_fehlt#1, Frist 2 T)
Quelle: N §6 ; inv. 3 C6

- J+1 — Erinnerung an Träger tank_ln. (E-0391, E-0232)
- J+2 — Vertretung. (E-0240)
- J+3 — Leitung (einsatzleitung). (E-0455)
- J+5 — GF. (E-0452)
- — — Paie-/Geld-Etappe (#3): nur Erinnerung und Leitung ; Motiv immer genannt. (E-0392, E-0406)

### S-015 Frist im Regler ändern (Nachweis-Vorwarnung 30 → 45 T)
Quelle: K ch. 4 ; P §6

- — — Drehrad der Frist. (E-0072)
- — — Durchspielen spielt 4 Wochen: Warnungen mehr/weniger, Kette Woche für Woche alt vs neu. (E-0078, E-0625)
- — — Knopf ‚Frist einstellen‘. (E-0626)

### S-016 ‚Warum?‘ und harte Fälle
Quelle: K ch. 5

- — — LN verspätet ← Unterschrift fehlt ← Sakra gewechselt ← Krankmeldung Freitag. (E-0019)
- — — Empfehlen: ‚Unterschrift des LN Mühlberg nachfassen: 64 Stunden frei‘ — in freigegebenen Stunden [P]. (E-0474, E-0018)
- — — Simulieren: ‚drei Sipo krank in Woche 2‘ / ‚fünfte Baustelle‘ — Kombination auf Kopie [P] ; 5. Baustelle = Bedarf, nie ‚nehmen wir sie‘. (E-0627, E-0619)

### S-017 2. Testfall: neue Baustelle + 2 Ausfälle + Panne + fehlendes Bett (nur lesen, ohne Machbarkeits-Motor)
Quelle: V2 ch. 09 ; AR 03:00Z

- — — Gelesen, nicht entschieden. (E-0042, E-0039, E-0036, E-0133)

### S-018 LN fehlt
Quelle: inv. 6 C5.2

- — — Postfach-Radar sieht Schichten ohne LN → Licht am Bahnsteig 5 gehalten. (E-0859, E-0105)
- — — Gare pulsiert (Engpass) → Regelschleife wählt ‚LN vorbereiten‘. (E-0089, E-0027)
- — — Goldene Hand (Band handeln) macht die erste Anforderung → Licht fährt weiter Richtung Freigegeben (grau) und Bilanz. (E-0668, E-0106, E-0107)

### S-019 Störung melden: Sperrpause entfällt
Quelle: inv. 1 A7

- — — Geste ‚Störung melden‘ an einer Schicht. (E-0034, E-0035)
- — — ‚Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste.‘ → EL, PM, FG, Unterkunft, LNB. (E-0455, E-0459, E-0464, E-0463, E-0458)

### S-020 Wochenplan ⟳ Zwilling
Quelle: inv. 2 A6

- — — ⟳ auf einer Baustellen-Zeile → Entwurf des Planungsassistenten in einer Glasblase, Glocken stumm. (E-0125, E-0127)
- — — Jede Zeile nur mit Ja → Glied 1–2. (E-0101, E-0102)
- — — ‚✓ Zwilling fertig‘ → nur geänderte Personen benachrichtigt → Glied 3 neu. (E-0128, E-0103)

### S-021 Kleine tägliche Flüsse
Quelle: S §B, §F ; K ch. 4, 6 ; N §8

- Fr 15:00 — Dauerauftrag ‚LN vorbereiten‘ → ‚wartet auf Ja‘. (E-0379)
- Mo 08:00 — Geplanter LN-Versand. (E-0861)
- 3/7/14 T — Erinnerung AU fehlt (Stufe 4 im Konzept). (E-0080)
- 60/30/7 — Schwellen TÜV ; Beleg 3/7/14 ; Rückgabe Material 7 T. (E-0395)
- — — MA ‚Kann nicht mitfahren‘ → Gruppe neu. (E-0679)
- — — Krankmeldung → ‚AU-Bescheinigung hochladen‘ (Verwaltung) → Lohn frei [G]. (E-0457, E-0456)

## 18. Regeln / Wörter

### Mots obligatoires

- **W-001** « nicht gemessen » — was der Zwilling nicht misst (Gare grau) · P §0, §2
- **W-002** « nicht gelesen » — Quelle nicht gelesen / hat nicht geantwortet · P §0, §3 ; N §4
- **W-003** « geschätzt » — Wert des Beobachters (Transparenz) · P §0, §3
- **W-004** « Nie eine falsche 0 ; nie ‚in Ordnung‘ für Ungelesenes » — überall · P §0 ; N §11
- **W-005** « noch nicht programmiert » — Etappe des Montags, die der Zwilling nicht kann · P §6
- **W-006** « Noch zu wenig Verlauf » — Fähigkeit Lernen ohne Historie · P §7
- **W-007** « wird korrigiert (Korrektur n) » — Zahl, deren Korrektur nicht fertig ist · AR 03:45Z
- **W-008** « 69 Std. zu prüfen (nie endgültiger Verlust) » — unbestätigte Stunden (Korrektur 13) · C §5
- **W-009** « unbekannt (statt 0,00 €) ; ‚teilweise erfasst · x von n Fahrten mit Betrag‘ » — Kraftstoff (Korrektur 9) · C §5
- **W-010** « x von y Std · KW — Fenster, Basis, letztes Glied überall » — Lage/Ziele (Korrektur 8) · C §5
- **W-011** « eingestellt vs ausgeführt (nur mit Spur) ; ‚765 Katalogeinträge, heute 0 ausgeführt‘ » — Autonomie (Korrektur 12) · C §5
- **W-012** « vorgeschlagen / ausgeführt / geprüft getrennt » — Hebel (Korrektur 10) · C §5
- **W-013** « Alles erledigt — nur wenn wahr » — Mein Teil (Korrektur 11) · P §10 ; K ch. 15
- **W-014** « gleicher Nenner ; sagen, was gezählt wird (Posten, Blöcke, Stunden) » — Abdeckung (Korrektur 7) · C §5
- **W-015** « hängt zusammen mit (Korrelation, n angezeigt) — kein Kausal » — Q6 (Korrektur 4) · C §5
- **W-016** « 4 gebraucht, 2 frei — 2 fehlen ; Singular ‚1 Person‘ » — Machbarkeit Material · C §5
- **W-017** « die Ruhezeit wird innerhalb der Kalenderwoche geprüft » — Machbarkeit (Korrektur 15) · C §5
- **W-018** « „Bestätigt“ bremst die Kette am stärksten » — Form des Engpasses · P §3
- **W-019** « aus Fristen » — Form der Herkunft eines Soll · P §3
- **W-020** « Soll: Herkunft + Datum + erreichbarer Wert ; Ist: Quelle + Uhrzeit » — überall · K ch. 4 ; P §3
- **W-021** « niemand zuständig » — Loch in der Zuständigkeit · S §B
- **W-022** « nicht zugeordnet ; Leistungszeitraum ungeklärt » — LN / Postfach · V §6
- **W-023** « von der Inhaberin gewählt / Vorschlag ; alle Profile im Cockpit » — Katalog · A étape 1
- **W-024** « Ausnahmen, Mein Teil, Regler ; Läuft gerade, Wartet auf dich, Probleme, Der Zwilling macht gerade ; heute / simuliert ; Netz / Abhängigkeiten ; Durchspielen ; Und wenn …? ; Warum? ; Wirkung vor Speichern ; heute ausgeführt » — Bezeichnungen · P
- **W-025** « Beauftragt, Geplant, Bestätigt, Durchgeführt, Nachgewiesen, Freigegeben, Bilanz ; Person in Regel, Eingewiesen, Fahrzeug & Fahrer, Fahrt, Unterkunft, Material, Kraftstoff, System » — Glieder und Bedingungen · P §2
- **W-026** « 4 Blockade-Motive immer genannt ; Etappen-Aktionen vorbereiten, starten, weitergeben, erinnern, schließen » — Abläufe · P §5
- **W-027** « Lücke = beauftragt minus das letzte gemessene Glied; was noch nicht erfasst ist, zählt nicht als Verlust. » — Kette · KettePremium
- **W-028** « Eine Schätzung ist keine Messung: sie zählt nicht in Lücke und Engpass. » — Kette · KettePremium
- **W-029** « Dieses Glied wird noch nicht gemessen — es zählt weder als Verlust noch als erfüllt. » — Kette · KettePremium
- **W-030** « Lohn entscheidest immer du / Lohn bleibt immer bei dir. » — Netz, Selbstständigkeit · NetzCockpit ; SelbstWahl
### Interdits

- **W-031** « Kein Personenname (gezählt, nie benannt) ; Titulare über ihr Profil » — überall · P §2 C ; R §2
- **W-032** « Kein Lohnbetrag, keine individuellen Lohndaten ; Lohn-Prüfassistent nur Typ + Rolle ; Kachel Glied 6 deaktiviert, nie ein Link zur Paie » — überall · P §8, §12 ; C §1
- **W-033** « monatsabschluss_lohn, urlaub_antrag, vorschuss nie simuliert » — Simulation · P §12
- **W-034** « Kein Knopf / keine Automatik ‚An Lexoffice senden‘ — nie, auf keiner Stufe » — Kraftstoff · P §12 ; C §1
- **W-035** « Kein Machbarkeits-Motor, kein Service-Versprechen, kein ‚können wir den Auftrag nehmen‘ (kein ‚Auftrag annehmen?‘), kein separates ‚Même périmètre‘ » — überall · P §12 ; C §5
- **W-036** « Keine Fähigkeit ‚Optimieren‘ als vorhanden zeigen » — Fähigkeiten · P §7
- **W-037** « Keine in Stunden addierte Abweichung als exakt ; keine Empfehlung ‚x Std. freigeschaltet‘ als vorhanden » — Zahlen · P §4, §15
- **W-038** « Verzug eines Ablaufs nie in Stunden (nur Tage und Etappen) » — Abläufe · P §5
- **W-039** « Keine falsche 0, kein ‚in Ordnung‘ für Unbekanntes, kein endgültiger Verlust für zu prüfende Stunden » — Zahlen · P §0 ; N §11 ; C §5
- **W-040** « Keine Warnung ohne mögliche Aktion » — Leitstand · P §13.3 ; K ch. 15
- **W-041** « Keine Zahl und kein Name im Text (Texte = übersetzbare Schlüssel, Zahlen daneben) » — UI · N §11.5
- **W-042** « Keine rohe technische Meldung ; keine hängenden Skelette » — UI · R §9 ; PJ §13
- **W-043** « Kein <select>, kein Datums-/Zeitfeld ; kein px außer 1px ; kein #000 (Token --tbd-*) » — UI · P §13.8 ; C §1
- **W-044** « Eine Übung bewertet nie eine Person (keine Note im Üben-Modus) » — Übung · P §12
- **W-045** « Simulatoren und 4 Verteilmechanismen nicht verschmelzen (so zeigen, wie sie sind) » — Bild · P §6, §9
- **W-046** « Die 17 Funktionen des Tagesberichts nie als Empfänger von Katalogzeilen (Empfänger = Profile) » — Katalog · A §3
- **W-047** « Nichts außerhalb der App: keine Rechnungsmahnung, keine externe Buchhaltung, keine Materialbestellung » — Module · K ch. 9 ; A §3
- **W-048** « Die KI antwortet nicht und schreibt nichts (nur ‚Verstanden als: …‘) » — Josan · K ch. 7 ; P §12
- **W-049** « Block WORTLAUT 489 nicht anfassen ; App.jsx und AssistentFrage.jsx bekommen keine Zeile » — Code · C §1 ; P §13.9
- **W-050** « Keine Migration, keine neue Serverfunktion für das Planspiel ; AUS = App von heute, auf das Byte » — Code · P §13.9
### Forme

- **W-051** « Alles auf Deutsch, einfache Wörter, Ton der Nachbarschirme ; klickbar, schnell » — UI · P §13.8 ; R §9
- **W-052** « Inter ; hell und dunkel ; 390 und 1440 ohne Überlauf ; ‚ULTRA PREMIUM‘ ; Creme und Gold ; Fries mit Pastillen und Pfeilen » — UI · AR 03:45Z ; C §11
- **W-053** « Jede Zahl: Basis, Woche und Einheit ; Quelle + Uhrzeit » — UI · AR 03:45Z ; P §13.1
- **W-054** « Farben: grün / orange / rot ; blau gepunktet = Ergänzungen des Regelkreises ; grau / gepunktet = nicht gemessen / nicht gebaut » — Bild · PE R1–R4
### Règles du Planspiel

- **W-055** « Das Planspiel zeigt und tut nur, was der Zwilling schon kann ; jede Zahl kommt aus einem bestehenden Motor/Schirm und ist gleich der Zahl des Ursprungsschirms » — Bild · P §0, §13.2
- **W-056** « Nichts, was existiert, bleibt außerhalb des Planspiels (Bank ‚nichts fehlt‘: 7 Glieder, 8 Bedingungen, 53 Abläufe, 46 Signale, 1535 Zeilen, 73 Module, 15 Profile, 17 Funktionen, 10 Ketten, 1017 Schalter, ein Motor) » — Bild · P §0, §13.4
- **W-057** « Nichts Neues unter der Haube » — Code · P §13.5
- **W-058** « Jeder rote/orange Punkt zeigt Ursache, Verantwortlichen und Knopf » — Bild · P §13.3
- **W-059** « Das Bild aktualisiert sich wie sein Ursprungsschirm (Echtzeit, wo der Schirm es ist) » — Bild · P §13.6
- **W-060** « Der Montag wird in der Übungswelt ganz gespielt ; jede nicht programmierte Etappe wird gesagt » — Bild · P §13.7
- **W-061** « Eine Simulation schreibt nichts ; ein Simulator behält seine Domäne » — Simulation · P §6, §12

## 19. Annexe — les 183 Drähte et 8 Starter

Chaque fil : source (signal, cloche, calendrier, fait D2, chaîne, étape, fin) → déroulement. `startet` = trait épais vert, `meldet` = trait fin, `beendet` = butoir. Paie en gris.

- **I-0372** `S01` startet wochenplan_bestaetigung ← kalender:woechentlich → E-0360 Ablauf wochenplan_bestaetigung · [OK] · jede KW, sobald der Plan gesendet wird
- **I-0373** `S02` startet schicht_tausch ← regel:tausch_offen → E-0344 Ablauf schicht_tausch · [OK] · regel:tausch_offen
- **I-0374** `S03` startet abwesenheit_ersatz ← glocke:ma_absage → E-0308 Ablauf abwesenheit_ersatz · [OK] · glocke:ma_absage
- **I-0375** `S04` startet abwesenheit_ersatz ← kette:abwesenheit → E-0308 Ablauf abwesenheit_ersatz · [OK] · kette:abwesenheit
- **I-0376** `S05` startet abwesenheit_ersatz ← glocke:antrag_neu → E-0308 Ablauf abwesenheit_ersatz · [OK] · Antragsart Krankmeldung
- **I-0377** `S06` startet abwesenheit_ersatz ← glocke:krank_aus_durchfuehrung → E-0308 Ablauf abwesenheit_ersatz · [OK] · glocke:krank_aus_durchfuehrung
- **I-0378** `S07` startet arbeitsunfall ← glocke:arbeitsunfall → E-0310 Ablauf arbeitsunfall · [OK] · glocke:arbeitsunfall
- **I-0379** `S08` startet urlaub_antrag ← glocke:antrag_neu → E-0357 Ablauf urlaub_antrag · [G] · Antragsart Urlaub
- **I-0380** `S09` startet vorschuss ← glocke:antrag_neu → E-0359 Ablauf vorschuss · [G] · Antragsart Vorschuss
- **I-0381** `S10` startet mitarbeitergespraech ← glocke:antrag_neu → E-0330 Ablauf mitarbeitergespraech · [OK] · Antragsart Gespräch oder Sonstiges
- **I-0382** `S11` startet auslagen ← ereignis:antrag:auslagen → E-0312 Ablauf auslagen · [OK] · ereignis:antrag:auslagen
- **I-0383** `S12` startet neueinstellung ← kette:aufnahme → E-0335 Ablauf neueinstellung · [OK] · kette:aufnahme
- **I-0384** `S13` startet austritt ← ereignis:verwaltung:austritt → E-0314 Ablauf austritt · [OK] · Austritt-Geste der letzten 30 Tage (Kaskaden-Journal ; D2, M3 28.11 ; Schalter tagesbericht:netz_austritt)
- **I-0385** `S14` startet nachweis_ablauf ← regel:nachweis_laeuft_ab → E-0333 Ablauf nachweis_ablauf · [OK] · regel:nachweis_laeuft_ab
- **I-0386** `S15` startet nachweis_ablauf ← regel:pflicht_vor_einsatz → E-0333 Ablauf nachweis_ablauf · [OK] · regel:pflicht_vor_einsatz
- **I-0387** `S16` startet nachweis_ablauf ← regel:ma_nicht_planbar → E-0333 Ablauf nachweis_ablauf · [OK] · regel:ma_nicht_planbar
- **I-0388** `S17` startet nachweis_ablauf ← kette:erneuerung_nachweis → E-0333 Ablauf nachweis_ablauf · [OK] · kette:erneuerung_nachweis
- **I-0389** `S18` startet unterweisung_schulung ← glocke:unterweisung_faellig → E-0356 Ablauf unterweisung_schulung · [OK] · 14 / 3 / 0 Tage vor Ablauf (Server)
- **I-0390** `S20` startet neue_baustelle ← glocke:machbarkeit_angenommen → E-0334 Ablauf neue_baustelle · [OK] · glocke:machbarkeit_angenommen
- **I-0391** `S21` startet neue_baustelle ← kette:neuer_auftrag → E-0334 Ablauf neue_baustelle · [OK] · kette:neuer_auftrag
- **I-0392** `S22` startet problem_baustelle ← regel:schicht_problem → E-0337 Ablauf problem_baustelle · [OK] · regel:schicht_problem
- **I-0393** `S23` startet problem_baustelle ← glocke:ma_problem → E-0337 Ablauf problem_baustelle · [OK] · glocke:ma_problem
- **I-0394** `S24` startet problem_baustelle ← glocke:ma_notfall → E-0337 Ablauf problem_baustelle · [OK] · sofort (kritisch)
- **I-0395** `S25` startet problem_baustelle ← glocke:bautagebuch_behinderung → E-0337 Ablauf problem_baustelle · [OK] · glocke:bautagebuch_behinderung
- **I-0396** `S26` startet qualitaet_baustelle ← regel:kontrolle_offen → E-0342 Ablauf qualitaet_baustelle · [OK] · regel:kontrolle_offen
- **I-0397** `S27` startet nichtkonformitaet ← regel:nk_bewertung_offen → E-0336 Ablauf nichtkonformitaet · [OK] · regel:nk_bewertung_offen
- **I-0398** `S28` startet nichtkonformitaet ← glocke:nichtkonformitaet_qm_neu → E-0336 Ablauf nichtkonformitaet · [OK] · Abweichung von einem MA gemeldet
- **I-0399** `S29` startet audit_probe ← kette:audit_probe → E-0311 Ablauf audit_probe · [OK] · kette:audit_probe
- **I-0400** `S30` startet baustellenende ← kette:baustellenende → E-0315 Ablauf baustellenende · [OK] · kette:baustellenende
- **I-0401** `S31` startet baustellenende ← ereignis:plan:baustelle_abgeschlossen → E-0315 Ablauf baustellenende · [OK] · Baustelle auf « abgeschlossen » gesetzt, in den letzten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_baustelle_abgeschlossen)
- **I-0402** `S32` startet audit_probe ← kalender:jaehrlich → E-0311 Ablauf audit_probe · [OK] · kalender:jaehrlich
- **I-0403** `S40` startet ln_anforderung ← regel:ln_fehlt → E-0325 Ablauf ln_anforderung · [OK] · regel:ln_fehlt
- **I-0404** `S41` startet einsatz_zur_rechnung ← glocke:ln_akzeptiert → E-0317 Ablauf einsatz_zur_rechnung · [OK] · LN akzeptiert (auch ohne Anforderung eingegangen)
- **I-0405** `S42` startet nachtrag ← regel:lv_alarm → E-0332 Ablauf nachtrag · [OK] · regel:lv_alarm
- **I-0406** `S43` startet rechnung_verfolgung ← ereignis:rechnung:ausgang_ueberfaellig → E-0343 Ablauf rechnung_verfolgung · [OK] · Zahlungsziel seit 1 bis 60 Tagen überschritten, weder bezahlt noch storniert (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_ueberfaellig)
- **I-0407** `S44` startet storno_ausgangsrechnung ← ereignis:rechnung:storno → E-0347 Ablauf storno_ausgangsrechnung · [OK] · Rechnung im Register storniert, Rechnungsdatum der letzten 60 Tage (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_storno)
- **I-0408** `S45` startet eingangsrechnung ← ereignis:rechnung:eingang → E-0316 Ablauf eingangsrechnung · [OK] · Rechnung ohne eigenes Ablauf (nicht Material, Miete, Unterkunft, Werkstatt)
- **I-0409** `S46` startet projekt_controlling ← kalender:monatlich → E-0338 Ablauf projekt_controlling · [OK] · am 1. Werktag des Monats (D4, M3 28.11)
- **I-0410** `S47` startet monatsabschluss_lohn ← kalender:monatlich → E-0331 Ablauf monatsabschluss_lohn · [G] · kalender:monatlich
- **I-0411** `S48` startet ust_bwa ← kalender:monatlich → E-0358 Ablauf ust_bwa · [OK] · kalender:monatlich
- **I-0412** `S49` startet jahresabschluss ← kalender:jaehrlich → E-0324 Ablauf jahresabschluss · [OK] · kalender:jaehrlich
- **I-0413** `S50` startet fahrzeug ← regel:fahrzeug_tuev_laeuft_ab → E-0319 Ablauf fahrzeug · [OK] · regel:fahrzeug_tuev_laeuft_ab
- **I-0414** `S51` startet fahrzeug ← kette:erneuerung_tuev → E-0319 Ablauf fahrzeug · [OK] · kette:erneuerung_tuev
- **I-0415** `S52` startet fahrzeug ← ereignis:fuhrpark:wartung_faellig → E-0319 Ablauf fahrzeug · [OK] · geplante Wartung in den nächsten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_wartung)
- **I-0416** `S53` startet fahrzeug ← ereignis:fuhrpark:versicherung_faellig → E-0319 Ablauf fahrzeug · [OK] · aktive Police endet in 60 Tagen, ohne Folgepolice (D2, M3 28.11 ; Schalter tagesbericht:netz_versicherung)
- **I-0417** `S96` startet fahrzeug ← ereignis:fuhrpark:tuev_faellig → E-0319 Ablauf fahrzeug · [OK] · HU/TÜV des Fahrzeugs fällig in den nächsten 30 Tagen (oder seit höchstens 30 Tagen abgelaufen), Fahrzeug nicht stillgelegt (D2, M3 29.11 ; Schalter tagesbericht:netz_tuev)
- **I-0418** `S54` startet fuehrerschein_kontrolle ← regel:fuehrerschein_laeuft_ab → E-0323 Ablauf fuehrerschein_kontrolle · [OK] · regel:fuehrerschein_laeuft_ab
- **I-0419** `S55` startet fuehrerschein_kontrolle ← kette:erneuerung_fuehrerschein → E-0323 Ablauf fuehrerschein_kontrolle · [OK] · kette:erneuerung_fuehrerschein
- **I-0420** `S56` startet fuehrerschein_kontrolle ← kalender:halbjaehrlich → E-0323 Ablauf fuehrerschein_kontrolle · [OK] · im Januar und Juli, am 1. Werktag (D4, M3 28.11)
- **I-0421** `S57` startet fahrzeug_nehmen ← regel:fahrzeug_bedarf → E-0320 Ablauf fahrzeug_nehmen · [OK] · regel:fahrzeug_bedarf
- **I-0422** `S58` startet fahrzeug_nehmen ← glocke:fz_anfrage → E-0320 Ablauf fahrzeug_nehmen · [OK] · glocke:fz_anfrage
- **I-0423** `S59` startet fahrzeug_rueckgabe ← glocke:fahrzeug_entzogen → E-0321 Ablauf fahrzeug_rueckgabe · [OK] · glocke:fahrzeug_entzogen
- **I-0424** `S60` startet fahrzeug_schaden ← glocke:fz_panne → E-0322 Ablauf fahrzeug_schaden · [OK] · Panne, Schaden oder Unfall
- **I-0425** `S61` startet fahrzeug_schaden ← glocke:fahrgemeinschaft_fahrzeug_problem → E-0322 Ablauf fahrzeug_schaden · [OK] · glocke:fahrgemeinschaft_fahrzeug_problem
- **I-0426** `S62` startet fahrzeug_schaden ← glocke:fz_protokoll → E-0322 Ablauf fahrzeug_schaden · [OK] · Rückgabe-Protokoll mit Mangel
- **I-0427** `S97` startet fahrzeug_schaden ← ereignis:fuhrpark:rueckgabe_mangel → E-0322 Ablauf fahrzeug_schaden · [OK] · Rückgabe-Protokoll mit neuem Mangel (nicht aus dem letzten Protokoll übernommen), in den letzten 30 Tagen, nicht widerrufen (D2, M3 29.11 ; Schalter tagesbericht:netz_rueckgabe_mangel)
- **I-0428** `S63` startet strafzettel ← ereignis:fuhrpark:bussgeld → E-0348 Ablauf strafzettel · [OK] · Bußgeld-Ereignis der letzten 30 Tage (D2, M3 28.11 ; Schalter tagesbericht:netz_bussgeld)
- **I-0429** `S64` startet tankbeleg ← regel:kraftstoff_offen → E-0351 Ablauf tankbeleg · [OK] · regel:kraftstoff_offen
- **I-0430** `S65` startet tank_beleg_fehlt ← regel:beleg_fehlt → E-0349 Ablauf tank_beleg_fehlt · [OK] · regel:beleg_fehlt
- **I-0431** `S66` startet tank_beleg_fehlt ← glocke:tankbeleg_verloren_gemeldet → E-0349 Ablauf tank_beleg_fehlt · [OK] · glocke:tankbeleg_verloren_gemeldet
- **I-0432** `S67` startet tank_kontrolle ← kalender:monatlich → E-0350 Ablauf tank_kontrolle · [OK] · kalender:monatlich
- **I-0433** `S68` startet fahrgemeinschaft_ausfall ← glocke:fahrgemeinschaft_fahrer_ausgefallen → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · glocke:fahrgemeinschaft_fahrer_ausgefallen
- **I-0434** `S69` startet fahrgemeinschaft_ausfall ← glocke:fahrgemeinschaft_fahrer_fehlt → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · glocke:fahrgemeinschaft_fahrer_fehlt
- **I-0435** `S70` startet fahrgemeinschaft_ausfall ← regel:fahrt_nach_planaenderung → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · Fahrer betroffen
- **I-0436** `S80` startet material_verlust ← regel:material_nicht_bereit → E-0327 Ablauf material_verlust · [OK] · regel:material_nicht_bereit
- **I-0437** `S81` startet material_verlust ← glocke:material_verlust_ma → E-0327 Ablauf material_verlust · [OK] · glocke:material_verlust_ma
- **I-0438** `S82` startet material_verlust ← glocke:verlust_nachtraeglich → E-0327 Ablauf material_verlust · [OK] · glocke:verlust_nachtraeglich
- **I-0439** `S83` startet material_verlust ← glocke:material_uebergabe_fehlgeschlagen → E-0327 Ablauf material_verlust · [OK] · glocke:material_uebergabe_fehlgeschlagen
- **I-0440** `S84` startet materialbestellung ← regel:bestand_niedrig → E-0328 Ablauf materialbestellung · [OK] · regel:bestand_niedrig
- **I-0441** `S85` startet materialbestellung ← kette:erneuerung_material → E-0328 Ablauf materialbestellung · [OK] · kette:erneuerung_material
- **I-0442** `S86` startet material_qr ← glocke:material_mitgenommen → E-0326 Ablauf material_qr · [OK] · per QR genommen
- **I-0443** `S87` startet material_qr ← glocke:material_rueckgabe_pruefung → E-0326 Ablauf material_qr · [OK] · per QR zurückgegeben
- **I-0444** `S88` startet mietmaterial ← ereignis:projektierung:geprueft → E-0329 Ablauf mietmaterial · [OK] · Mietmaterial im geprüften Plan — Plan geprüft in den letzten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_projektierung_geprueft)
- **I-0445** `S90` startet unterkunft ← regel:unterkunft_fehlt → E-0352 Ablauf unterkunft · [OK] · regel:unterkunft_fehlt
- **I-0446** `S91` startet unterkunft_auszug ← glocke:unterkunft_vertrag_ablauf → E-0353 Ablauf unterkunft_auszug · [OK] · 60 Tage vor Vertragsende (Server)
- **I-0447** `S92` startet unterkunft_auszug ← glocke:unterkunft_leerstand_warnung → E-0353 Ablauf unterkunft_auszug · [OK] · glocke:unterkunft_leerstand_warnung
- **I-0448** `S93` startet unterkunft_problem ← glocke:unterkunft_problem → E-0355 Ablauf unterkunft_problem · [OK] · glocke:unterkunft_problem
- **I-0449** `S95` startet prozess_verbesserung ← glocke:qm_nachfass → E-0340 Ablauf prozess_verbesserung · [OK] · glocke:qm_nachfass
- **I-0450** `U01` startet sicherungsplan ← schritt:neue_baustelle#2 → E-0345 Ablauf sicherungsplan · [OK] · schritt:neue_baustelle#2
- **I-0451** `U02` startet fahrzeug_nehmen ← schritt:neue_baustelle#3 → E-0320 Ablauf fahrzeug_nehmen · [OK] · schritt:neue_baustelle#3
- **I-0452** `U03` startet unterkunft ← schritt:neue_baustelle#4 → E-0352 Ablauf unterkunft · [OK] · Unterkunft nötig
- **I-0453** `U04` startet qualitaet_baustelle ← schritt:neue_baustelle#5 → E-0342 Ablauf qualitaet_baustelle · [OK] · schritt:neue_baustelle#5
- **I-0454** `U05` startet nichtkonformitaet ← schritt:arbeitsunfall#4 → E-0336 Ablauf nichtkonformitaet · [OK] · schritt:arbeitsunfall#4
- **I-0455** `U06` startet fahrzeug_rueckgabe ← schritt:austritt#3 → E-0321 Ablauf fahrzeug_rueckgabe · [OK] · Fahrzeug zugeordnet
- **I-0456** `U07` startet unterkunft_auszug ← schritt:austritt#5 → E-0353 Ablauf unterkunft_auszug · [OK] · Unterkunft belegt
- **I-0457** `U08` startet fahrzeug_rueckgabe ← schritt:baustellenende#2 → E-0321 Ablauf fahrzeug_rueckgabe · [OK] · schritt:baustellenende#2
- **I-0458** `U09` startet materialbestellung ← schritt:material_verlust#5 → E-0328 Ablauf materialbestellung · [OK] · Ersatz nötig
- **I-0459** `U10` startet materialbestellung ← schritt:neueinstellung#3 → E-0328 Ablauf materialbestellung · [OK] · PSA nicht auf Lager
- **I-0460** `U11` startet unterkunft_einzug ← schritt:neueinstellung#5 → E-0354 Ablauf unterkunft_einzug · [OK] · Unterkunft nötig
- **I-0461** `U12` startet unterkunft_einzug ← schritt:wochenplan_bestaetigung#3 → E-0354 Ablauf unterkunft_einzug · [OK] · neuer Bewohner
- **I-0462** `U13` startet fahrzeug_nehmen ← schritt:wochenplan_bestaetigung#2 → E-0320 Ablauf fahrzeug_nehmen · [OK] · Fahrzeug fehlt
- **I-0463** `U14` startet rechnung_verfolgung ← schritt:nachtrag#5 → E-0343 Ablauf rechnung_verfolgung · [OK] · abgerechnet und nicht bezahlt bei Fälligkeit
- **I-0464** `U15` startet unterweisung_schulung ← schritt:qualitaet_baustelle#4 → E-0356 Ablauf unterweisung_schulung · [OK] · Schulungsnachweis fehlt
- **I-0465** `U16` startet nachtrag ← schritt:projekt_controlling#4 → E-0332 Ablauf nachtrag · [OK] · Mehrleistung erkannt
- **I-0466** `U17` startet tank_kontrolle ← schritt:unterkunft#2 → E-0350 Ablauf tank_kontrolle · [OK] · Fahrtkosten statt Unterkunft
- **I-0467** `F01` startet abwesenheit_ersatz ← ende:arbeitsunfall → E-0308 Ablauf abwesenheit_ersatz · [OK] · arbeitsunfähig
- **I-0468** `F02` startet abwesenheit_ersatz ← ende:urlaub_antrag → E-0308 Ablauf abwesenheit_ersatz · [OK] · genehmigt und Schichten geplant
- **I-0469** `F03` startet fahrgemeinschaft_ausfall ← ende:abwesenheit_ersatz → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · Ausfall ist Fahrer
- **I-0470** `F04` startet unterkunft_einzug ← ende:abwesenheit_ersatz → E-0354 Ablauf unterkunft_einzug · [OK] · Ersatz braucht ein Bett
- **I-0471** `F05` startet unterweisung_schulung ← ende:neueinstellung → E-0356 Ablauf unterweisung_schulung · [OK] · ende:neueinstellung
- **I-0472** `F06` startet unterkunft_auszug ← ende:baustellenende → E-0353 Ablauf unterkunft_auszug · [OK] · Unterkunft belegt
- **I-0473** `F07` startet prozess_verbesserung ← ende:baustellenende → E-0340 Ablauf prozess_verbesserung · [OK] · Lektion festgehalten (Kette: Lehren)
- **I-0474** `F08` startet rechnung_verfolgung ← ende:einsatz_zur_rechnung → E-0343 Ablauf rechnung_verfolgung · [OK] · bei Fälligkeit nicht bezahlt
- **I-0475** `F09` startet einsatz_zur_rechnung ← ende:storno_ausgangsrechnung → E-0317 Ablauf einsatz_zur_rechnung · [OK] · neue Rechnung nötig
- **I-0476** `F10` startet nichtkonformitaet ← ende:qualitaet_baustelle → E-0336 Ablauf nichtkonformitaet · [OK] · Mangel festgestellt
- **I-0477** `F11` startet nichtkonformitaet ← ende:problem_baustelle → E-0336 Ablauf nichtkonformitaet · [OK] · Abweichung festgestellt
- **I-0478** `F12` startet nichtkonformitaet ← ende:unterkunft_problem → E-0336 Ablauf nichtkonformitaet · [OK] · Abweichung festgestellt
- **I-0479** `F13` startet unterweisung_schulung ← ende:nichtkonformitaet → E-0356 Ablauf unterweisung_schulung · [OK] · Maßnahme Schulung
- **I-0480** `F14` startet prozess_verbesserung ← ende:nichtkonformitaet → E-0340 Ablauf prozess_verbesserung · [OK] · Maßnahme Prozess
- **I-0481** `F15` startet audit_probe ← ende:nichtkonformitaet → E-0311 Ablauf audit_probe · [OK] · wesentlich: Meldung an den Auftraggeber
- **I-0482** `F16` startet wochenplan_bestaetigung ← ende:schicht_tausch → E-0360 Ablauf wochenplan_bestaetigung · [OK] · Plan geändert: neu senden
- **I-0483** `F17` startet fahrzeug_rueckgabe ← ende:fuehrerschein_kontrolle → E-0321 Ablauf fahrzeug_rueckgabe · [OK] · Führerschein ungültig
- **I-0484** `F18` startet strafzettel ← ende:fahrzeug_schaden → E-0348 Ablauf strafzettel · [OK] · Bußgeld zum Unfall
- **I-0485** `F19` startet ust_bwa ← ende:monatsabschluss_lohn → E-0358 Ablauf ust_bwa · [OK] · ende:monatsabschluss_lohn
- **I-0486** `F20` startet fahrzeug ← ende:tank_kontrolle → E-0319 Ablauf fahrzeug · [OK] · Verbrauch auffällig: Werkstatt
- **I-0487** `F21` startet mietmaterial ← ende:neue_baustelle → E-0329 Ablauf mietmaterial · [OK] · Mietmaterial nötig
- **I-0488** `R01` meldet ln_anforderung (Schritt 1) ← glocke:ln_angefordert → E-0325 Ablauf ln_anforderung · [OK] · glocke:ln_angefordert
- **I-0489** `R02` meldet ln_anforderung (Schritt 2) ← glocke:ln_unterschrift_angefordert → E-0325 Ablauf ln_anforderung · [OK] · glocke:ln_unterschrift_angefordert
- **I-0490** `R03` meldet ln_anforderung (Schritt 3) ← glocke:ln_eingereicht → E-0325 Ablauf ln_anforderung · [OK] · glocke:ln_eingereicht
- **I-0491** `R04` meldet ln_anforderung (Schritt 4) ← glocke:ln_abgelehnt → E-0325 Ablauf ln_anforderung · [OK] · Abweichung zu klären
- **I-0492** `R05` meldet ln_anforderung (Schritt 4) ← glocke:ln_klaerung → E-0325 Ablauf ln_anforderung · [OK] · glocke:ln_klaerung
- **I-0493** `R06` meldet einsatz_zur_rechnung (Schritt 4) ← regel:rechnung_fehlt → E-0317 Ablauf einsatz_zur_rechnung · [OK] · regel:rechnung_fehlt
- **I-0494** `R07` meldet einsatz_zur_rechnung (Schritt 7) ← glocke:rechnung_zuordnung_vorschlag → E-0317 Ablauf einsatz_zur_rechnung · [OK] · glocke:rechnung_zuordnung_vorschlag
- **I-0495** `R08` meldet einsatz_zur_rechnung (Schritt 7) ← glocke:rechnung_zugeordnet → E-0317 Ablauf einsatz_zur_rechnung · [OK] · glocke:rechnung_zugeordnet
- **I-0496** `R09` meldet nachtrag (Schritt 4) ← glocke:nachtrag_eingereicht → E-0332 Ablauf nachtrag · [OK] · glocke:nachtrag_eingereicht
- **I-0497** `R10` meldet nachtrag (Schritt 5) ← glocke:nachtrag_entschieden → E-0332 Ablauf nachtrag · [OK] · glocke:nachtrag_entschieden
- **I-0498** `R11` meldet nachtrag (Schritt 6) ← glocke:nachtrag_abrechenbar → E-0332 Ablauf nachtrag · [OK] · glocke:nachtrag_abrechenbar
- **I-0499** `R12` meldet tankbeleg (Schritt 2) ← glocke:tankbeleg_eingereicht → E-0351 Ablauf tankbeleg · [OK] · glocke:tankbeleg_eingereicht
- **I-0500** `R13` meldet tankbeleg (Schritt 2) ← glocke:tankbeleg_doppelt → E-0351 Ablauf tankbeleg · [OK] · Doppelbeleg: blockiert
- **I-0501** `R14` meldet tank_beleg_fehlt (Schritt 1) ← glocke:tankbeleg_mahnung → E-0349 Ablauf tank_beleg_fehlt · [OK] · 3 / 7 / 14 Tage (Server)
- **I-0502** `R15` meldet tank_beleg_fehlt (Schritt 3) ← glocke:kraftstoff_rueckzahlung → E-0349 Ablauf tank_beleg_fehlt · [OK] · glocke:kraftstoff_rueckzahlung
- **I-0503** `R16` meldet tank_kontrolle (Schritt 1) ← glocke:kraftstoff_ueber_schaetzung → E-0350 Ablauf tank_kontrolle · [OK] · glocke:kraftstoff_ueber_schaetzung
- **I-0504** `R17` meldet fahrzeug_nehmen (Schritt 2) ← glocke:fz_protokoll → E-0320 Ablauf fahrzeug_nehmen · [OK] · Übernahme
- **I-0505** `R18` meldet fahrzeug_rueckgabe (Schritt 1) ← glocke:fz_protokoll → E-0321 Ablauf fahrzeug_rueckgabe · [OK] · Rückgabe
- **I-0506** `R19` meldet fahrzeug_nehmen (Schritt 2) ← glocke:fz_ohne_uebergabe → E-0320 Ablauf fahrzeug_nehmen · [OK] · blockiert: kein Protokoll
- **I-0507** `R20` meldet unterkunft_auszug (Schritt 3) ← glocke:unterkunft_kuendigungsfrist → E-0353 Ablauf unterkunft_auszug · [OK] · letzter Kündigungstag
- **I-0508** `R21` meldet unterkunft (Schritt 5) ← glocke:unterkunft_zugewiesen → E-0352 Ablauf unterkunft · [OK] · glocke:unterkunft_zugewiesen
- **I-0509** `R22` meldet unterkunft (Schritt 8) ← glocke:unterkunft_zahlung_ueberfaellig → E-0352 Ablauf unterkunft · [OK] · Miete überfällig
- **I-0510** `R23` meldet unterkunft_auszug (Schritt 3) ← glocke:unterkunft_kaution → E-0353 Ablauf unterkunft_auszug · [OK] · glocke:unterkunft_kaution
- **I-0511** `R24` meldet unterkunft_problem (Schritt 1) ← glocke:unterkunft_problem_status → E-0355 Ablauf unterkunft_problem · [OK] · glocke:unterkunft_problem_status
- **I-0512** `R25` meldet material_qr (Schritt 1) ← glocke:material_ausgegeben → E-0326 Ablauf material_qr · [OK] · glocke:material_ausgegeben
- **I-0513** `R26` meldet material_qr (Schritt 2) ← glocke:material_rueckgabe_faellig → E-0326 Ablauf material_qr · [OK] · glocke:material_rueckgabe_faellig
- **I-0514** `R27` meldet nichtkonformitaet (Schritt 2) ← glocke:nichtkonformitaet → E-0336 Ablauf nichtkonformitaet · [OK] · glocke:nichtkonformitaet
- **I-0515** `R28` meldet qualitaet_baustelle (Schritt 5) ← glocke:qm_freigabe → E-0342 Ablauf qualitaet_baustelle · [OK] · glocke:qm_freigabe
- **I-0516** `R29` meldet sicherungsplan (Schritt 2) ← glocke:projektierung_erinnerung → E-0345 Ablauf sicherungsplan · [OK] · Vier-Augen-Prüfung offen
- **I-0517** `R30` meldet nachweis_ablauf (Schritt 1) ← glocke:dokument_angefordert → E-0333 Ablauf nachweis_ablauf · [OK] · glocke:dokument_angefordert
- **I-0518** `R31` meldet nachweis_ablauf (Schritt 3) ← glocke:dokument_freigegeben → E-0333 Ablauf nachweis_ablauf · [OK] · glocke:dokument_freigegeben
- **I-0519** `R32` meldet unterweisung_schulung (Schritt 2) ← glocke:schulung_angekuendigt → E-0356 Ablauf unterweisung_schulung · [OK] · glocke:schulung_angekuendigt
- **I-0520** `R33` meldet wochenplan_bestaetigung (Schritt 1) ← glocke:bestaetigung_offen → E-0360 Ablauf wochenplan_bestaetigung · [OK] · J+1 / J+3 (Server)
- **I-0521** `R34` meldet schicht_tausch (Schritt 1) ← glocke:tausch_kollege → E-0344 Ablauf schicht_tausch · [OK] · glocke:tausch_kollege
- **I-0522** `R35` meldet einsatz_zur_rechnung (Schritt 1) ← glocke:schicht_nicht_durchgefuehrt → E-0317 Ablauf einsatz_zur_rechnung · [OK] · blockiert: Präsenz rot
- **I-0523** `R36` meldet fahrgemeinschaft_ausfall (Schritt 1) ← glocke:fahrgemeinschaft_empfang → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · glocke:fahrgemeinschaft_empfang
- **I-0524** `R37` meldet abwesenheit_ersatz (Schritt 1) ← glocke:au_eingegangen → E-0308 Ablauf abwesenheit_ersatz · [OK] · glocke:au_eingegangen
- **I-0525** `R38` meldet urlaub_antrag (Schritt 2) ← glocke:einsatz_freigabe_angefordert → E-0357 Ablauf urlaub_antrag · [G] · glocke:einsatz_freigabe_angefordert
- **I-0526** `B01` beendet schicht_tausch ← glocke:tausch_zurueckgezogen → E-0344 Ablauf schicht_tausch · [OK] · glocke:tausch_zurueckgezogen
- **I-0527** `B02` beendet schicht_tausch ← glocke:tausch_umgesetzt → E-0344 Ablauf schicht_tausch · [OK] · glocke:tausch_umgesetzt
- **I-0528** `B03` beendet unterkunft_problem ← glocke:unterkunft_problem_erledigt → E-0355 Ablauf unterkunft_problem · [OK] · glocke:unterkunft_problem_erledigt
- **I-0529** `B04` beendet material_verlust ← glocke:material_nicht_erhalten_zurueckgezogen → E-0327 Ablauf material_verlust · [OK] · glocke:material_nicht_erhalten_zurueckgezogen
- **I-0530** `B05` beendet urlaub_antrag ← glocke:urlaub_storniert → E-0357 Ablauf urlaub_antrag · [G] · glocke:urlaub_storniert
- **I-0531** `B06` beendet fahrgemeinschaft_ausfall ← glocke:fahrgemeinschaft_storno → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · glocke:fahrgemeinschaft_storno
- **I-0532** `B07` beendet tankbeleg ← glocke:kraftstoff_anfrage_abgelehnt → E-0351 Ablauf tankbeleg · [OK] · glocke:kraftstoff_anfrage_abgelehnt
- **I-0533** `B08` beendet rechnung_verfolgung ← ereignis:rechnung:bezahlt → E-0343 Ablauf rechnung_verfolgung · [OK] · Rechnung im Register bezahlt, nur wenn die Verfolgung dieser Rechnung läuft (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_bezahlt)
- **I-0534** `S98` startet qm_jahresbewertung ← kalender:jaehrlich → E-0341 Ablauf qm_jahresbewertung · [OK] · im Januar, am 1. Werktag (QE1 ; Stufe 2 vorgeschlagen, Stufe 1 gesetzt ; Schalter netz:draht_qe_1202)
- **I-0535** `S99` startet projekt_wochenstatus ← kalender:woechentlich → E-0339 Ablauf projekt_wochenstatus · [OK] · jede KW am 1. Werktag, solange das Großprojekt läuft; am Projektende ausschalten (QE2 ; Stufe 2 vorgeschlagen, Stufe 1 gesetzt ; Schalter netz:draht_qe_1202)
- **I-0536** `F22` startet prozess_verbesserung ← ende:qm_jahresbewertung → E-0340 Ablauf prozess_verbesserung · [OK] · Maßnahme beschlossen (QE4 ; Schalter netz:draht_qe_1202)
- **I-0537** `F23` startet nachtrag ← ende:projekt_wochenstatus → E-0332 Ablauf nachtrag · [OK] · Mehrleistung erkannt (QE5 ; Schalter netz:draht_qe_1202)
- **I-0538** `F24` startet prozess_verbesserung ← ende:altfall_klaerung → E-0340 Ablauf prozess_verbesserung · [OK] · Ursache liegt in einem Ablauf (QE6 ; Schalter netz:draht_qe_1202)
- **I-0539** `S100` startet fahrzeug ← ereignis:fuhrpark:adac_faellig → E-0319 Ablauf fahrzeug · [OK] · ADAC-Schutz des Fahrzeugs endet in den nächsten 30 Tagen (oder ist seit höchstens 30 Tagen abgelaufen), Fahrzeug nicht stillgelegt (M10 T5a 04.12 ; Schalter fuhrpark:adac_frist_1204)
- **I-0540** `S101` startet mietmaterial ← ereignis:material:miete_ende → E-0329 Ablauf mietmaterial · [OK] · Rückgabe von Mietmaterial an den Vermieter in den nächsten 3 Tagen fällig (oder seit höchstens 30 Tagen überfällig) (M10 T5b 04.12 ; Schalter material:miete_ende_server_1204)
- **I-0541** `S102` startet materialbestellung ← ereignis:material:bestand_niedrig → E-0328 Ablauf materialbestellung · [OK] · Lagerbestand eines Artikels unter dem Mindestbestand (M10 T4b 04.12 ; Schalter material:bestand_niedrig_server_1204)
- **I-0542** `S103` startet fuehrerschein_kontrolle ← ereignis:fuehrerschein:laeuft_ab → E-0323 Ablauf fuehrerschein_kontrolle · [OK] · Führerschein eines Mitarbeiters läuft in den nächsten 30 Tagen ab (oder ist seit höchstens 30 Tagen abgelaufen) (M10 T15 04.12 ; Schalter fuhrpark:fuehrerschein_d2_1204)
- **I-0543** `S104` startet problem_baustelle ← ereignis:plan:schicht_problem → E-0337 Ablauf problem_baustelle · [OK] · Schicht der laufenden Woche steht auf Problem-Status (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)
- **I-0544** `S105` startet fahrzeug_nehmen ← ereignis:plan:fahrzeug_bedarf → E-0320 Ablauf fahrzeug_nehmen · [OK] · Für einen Einsatz mit Auto im Plan ist kein passendes Fahrzeug zugeordnet (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)
- **I-0545** `S106` startet unterkunft ← ereignis:plan:unterkunft_fehlt → E-0352 Ablauf unterkunft · [OK] · Für die geplante Schicht ist das Bett auf einer anderen Baustelle (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)
- **I-0546** `S107` startet fahrgemeinschaft_ausfall ← ereignis:plan:fahrt_nach_planaenderung → E-0318 Ablauf fahrgemeinschaft_ausfall · [OK] · Fahrer betroffen (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)
- **I-0547** `S108` startet material_verlust ← ereignis:plan:material_nicht_bereit → E-0327 Ablauf material_verlust · [OK] · Material als nicht erhalten gemeldet und noch nicht übergeben; ob Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen, wird mit der Meldung mitgelesen (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)
- **I-0548** `R39` meldet ln_anforderung (Schritt 3) ← glocke:ln_ruecklauf_bestaetigt → E-0325 Ablauf ln_anforderung · [OK] · Unterschriebener Rücklauf eines Büro-LN (Offenbach) im LN-Versand bestätigt (Schalter ln:offenbach_signal_1208)
- **I-0549** `S109` startet einsatz_zur_rechnung ← glocke:ln_ruecklauf_bestaetigt → E-0317 Ablauf einsatz_zur_rechnung · [OK] · Unterschriebener Rücklauf bestätigt — Einsatz zur Rechnung vorschlagen; die Geschäftsführung entscheidet (Schalter ln:offenbach_signal_1208)
- **I-0550** `R40` meldet nichtkonformitaet (Schritt 2) ← regel:nk_frist_ueberschritten → E-0336 Ablauf nichtkonformitaet · [OK] · Relance : die Maßnahme ist überfällig — Schritt « Maßnahme umsetzen und melden » des laufenden Ablaufs (Schalter autopilot:verw_1214)
- **I-0551** `R41` meldet nichtkonformitaet (Schritt 3) ← regel:nk_wirksamkeit_offen → E-0336 Ablauf nichtkonformitaet · [OK] · Relance : Maßnahmen gemeldet, Wirksamkeit offen — Schritt « Wirksamkeit prüfen » des laufenden Ablaufs (Schalter autopilot:verw_1214)
- **I-0552** `S110` startet nichtkonformitaet ← regel:nk_frist_ueberschritten → E-0336 Ablauf nichtkonformitaet · [OK] · Eine Maßnahme zu einem Mangel ist überfällig und nicht als erledigt gemeldet (Schalter autopilot:verw_1214)
- **I-0553** `S111` startet nichtkonformitaet ← regel:nk_wirksamkeit_offen → E-0336 Ablauf nichtkonformitaet · [OK] · Alle Maßnahmen zu einem Mangel sind gemeldet, die Wirksamkeit ist noch nicht geprüft (Schalter autopilot:verw_1214)
- **I-0554** `S112` startet materialbestellung ← ereignis:psa:unter_mindest → E-0328 Ablauf materialbestellung · [OK] · PSA-Artikel unter dem Mindestbestand, ohne offene Bestellung (AUTO-RES 14.12 ; Schalter autopilot:res_1214)
- **I-0555** `S08` startet urlaub_antrag ← glocke:antrag_neu (urlaub) → E-0357 Ablauf urlaub_antrag · [G] · Server-Tick (ohne Browser)
- **I-0556** `S05` startet abwesenheit_ersatz ← glocke:antrag_neu (krank) → E-0308 Ablauf abwesenheit_ersatz · [G] · Server-Tick (ohne Browser)
- **I-0557** `S09` startet vorschuss ← glocke:antrag_neu (vorschuss) → E-0359 Ablauf vorschuss · [OK] · Server-Tick (ohne Browser)
- **I-0558** `S10` startet mitarbeitergespraech ← glocke:antrag_neu (gespraech) → E-0330 Ablauf mitarbeitergespraech · [OK] · Server-Tick (ohne Browser)
- **I-0559** `B05` beendet urlaub_antrag ← glocke:urlaub_storniert → E-0357 Ablauf urlaub_antrag · [G] · Server-Tick (ohne Browser)
- **I-0560** `S12` startet neueinstellung ← kette:aufnahme → E-0335 Ablauf neueinstellung · [OK] · Server-Tick (ohne Browser)
- **I-0561** `S17` startet nachweis_ablauf ← kette:erneuerung_nachweis → E-0333 Ablauf nachweis_ablauf · [OK] · Server-Tick (ohne Browser)
- **I-0562** `S02` startet schicht_tausch ← regel:tausch_offen → E-0344 Ablauf schicht_tausch · [OK] · Server-Tick (ohne Browser)

## 20. Annexe — interactions générées depuis le code (144)

Elles sont aussi listées sous « Josan-Netz » plus haut ; ici en bloc pour le banc.

## 21. Abweichungen (conflits conservés)

Quand deux sources se contredisent, on garde les deux. Règle : le code gagne sur le concept, sauf règle interdite (paie, Lexoffice).

- **A-01 Bedingungen → welches Glied?** — A : REGEL_GLIED: Bedingungsregeln lösen Glied 2 (konto_fehlt → 3, einweisung_fehlt → 4) · B : katalogWirkung: ein Bedingungs-Profil wirkt auf Glied 4 · **Décision : Beide Lesarten koexistieren im Code: Bedingung speist die Linie von unten zwischen Gare 2 und 4.** · q1Konzept.js:42 ; wirkung.js ; inv. 2 B3-28
- **A-02 Vertretung der GF** — A : Konzept: Administrator ↔ Geschäftsführung · B : Code: master → chefin, chefin → teamleiter · **Décision : Code gewinnt (vertretungVorschlag.js:16).** · inv. 4 A4
- **A-03 Zwei Vertretungen** — A : D1 je Funktion (Tagesbericht, Rang, ‚Kann nicht‘) · B : Vertretung je Profil (Katalog, zwilling_vertretung) · **Décision : Beide zeigen, zwei Bypass-Farben.** · inv. 3 A1 ; inv. 4 A4
- **A-04 46 oder 185 Signale (165, 183)** — A : 46 = Register der Regel-Signale (Türme) · B : 185 = alle klassierten Auslöser ; 165 verschiedene Quellen in den 183 Drähten ; 183 = Drähte · **Décision : Beides stimmt: 46 Türme + kleine Säulen ; 183 Gleise ; 8 Starter.** · netzKern.gen.json ; netz-schutz-erweitert-1202.md:64
- **A-05 Anschlüsse: Stand** — A : Konzept/ECARTS (inv. 7): 1 unfertig, 4 und 5 gepunktet ; inv. 5: 2 Welten getrennt · B : Code (inv. 4, inv. 6): 1, 3, 4, 5, 6, 7 OK, 2 TEIL · **Décision : Code gewinnt ; Konzept-Vorbehalt im Text der Elemente.** · inv. 4 A9 ; inv. 6 ; inv. 7 A11
- **A-06 Erfahrung → Machbarkeit, Radar → Lage, Planungsassistent ← Unterkunft/Fahrt/LV** — A : inv. 5 (Konzept K ch. 7): [P] · B : inv. 6 (Code 14.12): JA unter zwilling:raccord_36_1213 · **Décision : Code gewinnt (Schlüssel AUS per Default).** · inv. 5 I143–I145 ; inv. 6 B4, B7
- **A-07 Anzahl Module** — A : 73 (Konzept, PE) · B : 72 (MODUL_KARTE) / 77 Werte m (Katalog) / ‚82‘ · **Décision : Offen ; Bild zeigt 73 Plätze, 72 belegt.** · ECARTS.md ; inv. 7 B6
- **A-08 9 Bereiche** — A : Konzept: Planung, Terrain, Abläufe & Koordination, LN & Projekte, Geld, Ressourcen, Verwaltung & Konformität, Kommunikation & Smart, Wochenplan & Zentrale · B : MODUL_KARTE: … Leitung 3, Zwilling 9 statt Terrain und Wochenplan & Zentrale · **Décision : Konzept-Bereiche als Viertel ; MODUL_KARTE als Notiz.** · modulKarte.js ; K ch. 9
- **A-09 Anzahl Verhalten** — A : inv. 2: 60 · B : inv. 4: 67 (64 codiert) ; inv. 6: 66/67 · **Décision : Code: 67, davon 64 codiert (3 unter Schlüssel aus: plan_wirkung_vor_speichern, speicher_rueckgaengig, dokumentation_leitfaeden).** · verhalten/register.js
- **A-10 Schalter** — A : 1017 (PE) · B : 1019 (Manifest: 958 / 61 / 2) · **Décision : Manifest gewinnt.** · messung/schalterManifest.json
- **A-11 Abläufe / Schritte** — A : 48 Abläufe / 227 Schritte (N 28.11) · B : 53 / 251 (1204) ; 252 (Prod 07.12) · **Décision : 53 / 251.** · katalogModelle-1204.gen.json
- **A-12 Abteilungen** — A : 9 Abteilungen (inv. 3) · B : 10 Profile tragen die 17 Funktionen (inv. 7) · **Décision : 9 Abteilungs-Werte im Code + 2 Funktionen ohne Abteilung.** · katalogModelle-1204.gen.json#funktionen
- **A-13 Einsatzleitung-Last** — A : 38 Schritte in 35 von 48 Abläufen ; Buchhaltung 22 (N) · B : 38 in 35 von 53 ; Buchhaltung 26/23 (Rechnung 1204) · **Décision : 1204-Zahlen.** · inv. 3 C4 ; inv. 5 E219
- **A-14 Regelschleife: wann ‚wirkt nicht‘** — A : 3 Messungen ohne Rückgang (inv. 1) · B : 2 Messungen ohne Rückgang (inv. 2) · **Décision : Im Code prüfen (regelschleife.js) ; beide Werte genannt.** · inv. 1 A5 ; inv. 2 A3
- **A-15 Stufe 5** — A : ‚Noch nicht verfügbar‘ (inv. 1) ; [P] (inv. 5) · B : 3 Zeilen unter zwilling:stufe5_1213 (inv. 4, 6) · **Décision : TEIL (3 Zeilen).** · stufe5/
- **A-16 Anzahl Hebel** — A : 66 (inv. 4 Zahlen) · B : 62 (Summe der Tabelle) · **Décision : 62 gezählt, 66 genannt.** · leitstand/ziele.js:76
- **A-17 Ketten: ‚5 erneuerung_*‘** — A : inv. 3: 5 erneuerung_* · B : inv. 2/5: 4 erneuerung_* + ersatz_schichten · **Décision : 4 + ersatz_schichten = 10 Ketten.** · lib/ketten/erneuerung.js
- **A-18 Namen der Glieder/Bedingungen** — A : stundenKette: Beauftragt ; Person in Regel ; Person eingewiesen ; Fahrzeug und Fahrer · B : profilRegelkreis: Bestellt ; Person in Ordnung ; PE: Eingewiesen ; Fahrzeug & Fahrer · **Décision : App-Namen der Kette (stundenKette.js) als Hauptname.** · stundenKette.js:32,43 ; profilRegelkreis.js:19-27
- **A-19 Lexoffice** — A : Nie automatisch, auf keiner Stufe (PE §12) ; autopilot:geld_1214 bleibt AUS · B : inv. 6 KS5: Geld-Autopilot ‚nach Freigabe, dann allein‘, pg_cron geld-lexoffice-auto-* · **Décision : Regel gewinnt: Schloss ; Code-Fähigkeit als [!] markiert.** · inv. 6 KS5 ; inv. 7 A8
- **A-20 Autopilot-Domänen** — A : inv. 1: plan/res/geld/verw/terrain/komm/lohn · B : inv. 7: netz, plan, terrain, ln, geld, res, verw, komm (nie Paie) · **Décision : inv. 7 (Fiche) ; ‚lohn‘ gibt es nicht.** · inv. 1 A6 ; inv. 7 A8
- **A-21 ‚Zwilling starten‘ im Wochenplan** — A : inv. 2: ⟳ Zwilling öffnet den Entwurf des Planungsassistenten · B : inv. 6 P9: Homonym, Sandkasten des Plans, nicht der Zwilling · **Décision : Ein Element, als Homonym markiert.** · App.jsx:6844 ; zwillingBlase.js
- **A-22 Gewicht des Profils** — A : Checkliste E187: [P] wenn nicht berechnet ; Audit: ‚kein Gewicht‘ · B : Code: profilGewicht (raccord_7) und gewicht (leitstand_voll) · **Décision : Code gewinnt.** · stimme.js:52 ; kette.js:395
- **A-23 Arbeitsunfall-Alarm** — A : Alarmkanal in den Ablauf / Verhalten arbeitsunfall_gf_alarm · B : Audit B Pkt 2: kein Emittent in der File · **Décision : [!] mit Vermerk ‚Emittent in der File fehlt‘.** · inv. 7 A1
- **A-24 Übernehmen = exakt simuliert** — A : PE §15: [P] · B : Szenario annehmen (Fristen/Vertretung) ‚genau das Simulierte‘, PT409 · **Décision : TEIL.** · inv. 4 B4-47
- **A-25 Organe: Anzahl Bausteine** — A : K ch. 7: 12/4/9/7/6/9/11 (~90) · B : inv. 4: 13/9/12/11/9/10/12 ; inv. 6: 184 Zeilen · **Décision : 184 einzeln gelistet.** · inv. 4 A8 ; inv. 6
- **A-26 Bug HF1 (nicht reproduzieren)** — A : ‚Lücke 1.052,1 h‘ > ‚1.052 h beauftragt‘ ; ‚Durchgeführt 0 h‘ ; ‚System in Ordnung‘ · B : korrigiert · **Décision : Nie so zeichnen.** · inv. 2 C2
