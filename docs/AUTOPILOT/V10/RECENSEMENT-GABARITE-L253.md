# RECENSEMENT l.253 — LES PHRASES CONSTRUITES (27.08.2026, n°353)

La file v6, l.253, demandait : « recenser les phrases CONSTRUITES rendues a
l'ecran (interpolation de nombres, de noms, de dates) ; decider d'un mecanisme
— cle a trous ({n}) ou decoupage — et le porter au Wortlaut si c'est une regle
de maison ; ne rien improviser avant ce recensement. »

## Ce que la mesure a rendu

**COMPTE : 245 gabarits allemands avec interpolation, hors tt(), dans le
code livre.** Le filet est un SUR-ENSEMBLE volontaire : il attrape aussi des
gabarits qui n'atteignent aucun ecran (semis de demonstration, journaux
internes, exports par contrat allemands comme DATEV et ICS) et des gabarits
deja traduits morceau par morceau via ttFor (modules ln). La colonne unique de
verite reste l'ecran — la session v10 tranchera site par site.

## Les deux mecanismes possibles, et le precedent de la maison

1. **Cle a trous** : `tt("Pauschal-Umlage ({betrag}) macht {prozent} % der
   Kosten aus …", {betrag, prozent})` — UNE cle par phrase, l'ordre des mots
   libre par langue. C'est le mecanisme qui respecte la grammaire (le turc et
   le roumain ne posent pas le verbe ou l'allemand le pose).
2. **Decoupage** : composer la phrase de segments fixes traduits —
   `tt("…") + valeur + tt("…")`. C'est le precedent DEJA en usage
   (App.jsx, modules ln avec ttFor), mais il fige l'ordre allemand des mots
   dans toutes les langues, et casse la grammaire des phrases longues.

**La mesure du 22.08 (les « six escalades soeurs intraduisibles ») et la
phrase du Defizit-Analyse tombent toutes dans le meme mur : `tt` ne sait pas
remplacer un nombre.** Le decoupage ne les sauvera pas proprement.

## La seconde face de la meme question : les notifications rangees (l.261)

La ligne l.261 de la file porte la MEME racine, mesuree a l ecran le 26.08
dans les cinq langues : une notification composee A L EMISSION
(`VerwaltungBereich.jsx` l.79 coud la phrase autour des donnees, `sende` la
range telle quelle) ne se traduit plus jamais — le lecteur turc lit
l allemand, et si l emetteur avait ete en turc, le lecteur allemand aurait
herite du turc. Six escalades interpolees de `koordination` pareil (n°334).

**La meme decision tranche les deux faces** : une notification rangee en
CLE + DONNEES (traduite au rendu, juste pour chaque lecteur) est le
pendant stocke de la cle a trous. La file l.261 l ecrit noir sur blanc :
« la reponse change le format stocke de TOUTES les notifications — donc
question a Wilfrid avant toute ligne de code. » Aucune ligne n est ecrite.

## La question posee a Wilfrid (sans urgence)

Introduire la cle a trous est une regle de MAISON (elle engage le format du
dictionnaire et le travail de traduction futur) : elle se porte au Wortlaut
par une decision de Wilfrid, pas au registre. Proposition motivee : **cle a
trous**, avec migration progressive (les gabarits mesures a l'ecran d'abord),
sans jamais toucher les exports par contrat (DATEV, ICS, WhatsApp).
En attente de decision, AUCUN gabarit n'est reecrit — regle l.253 respectee.

## Le recensement (fichier · ligne · gabarit tronque a 100 caracteres)

| Fichier | Ligne | Gabarit |
|---|---|---|
| `src/modules/abwesenheit/components/AbwesenheitWaechter.jsx` | 45 | ``au-fehlt:${f.id}:${f.stufe.tage}`` |
| `src/modules/antraege/repository.js` | 116 | ``${neu.name \|\| "Mitarbeiter"}`` |
| `src/modules/antraege/repository.js` | 174 | ``Begründung: ${neu.kollegeGrund}`` |
| `src/modules/antraege/repository.js` | 181 | ``${neu.name \|\| "Mitarbeiter"} ↔ Kollege${neu.grund ? `` |
| `src/modules/antraege/repository.js` | 229 | ``Begründung: ${neu.bearbeitungNotiz}.`` |
| `src/modules/antraege/repository.js` | 257 | ``${neu.name \|\| "Mitarbeiter"}${r.label ? `` |
| `src/modules/antraege/repository.js` | 267 | ``${neu.name \|\| "Mitarbeiter"}${neu.betrag != null ? `` |
| `src/modules/antraege/repository.js` | 404 | ``${euro(abzugBetrag)} wurde mit dem Gehalt am 15. verrechnet.`` |
| `src/modules/antraege/timeline.js` | 74 | ``von „${ANTRAG_TIMELINE_WORT[von]}“ direkt nach „${ANTRAG_TIMELINE_WORT[nach]}“ ist nicht vorgesehen` |
| `src/modules/antraege/timeline.js` | 169 | ``nicht genehmigt (${ANTRAG_TIMELINE_WORT[a.status] \|\| a.status}) — ohne Genehmigung wird nichts abge` |
| `src/modules/antraege/timeline.js` | 182 | ``bereits im Lohn ${imMonat.monat} abgezogen (${euro(R2(imMonat.betrag))})`` |
| `src/modules/antraege/timeline.js` | 187 | ``fällig erst im Lohn ${faellig} — ein früherer Abzug nimmt Geld, das noch nicht fällig ist`` |
| `src/modules/antraege/timeline.js` | 192 | ``nichts mehr offen — ${euro(bereits)} von ${euro(soll)} sind bereits abgezogen`` |
| `src/modules/antraege/timeline.js` | 196 | ``Betrag weicht ab (${euro(jetzt)} statt ${euro(rest)}) — ein Grund ist Pflicht`` |
| `src/modules/antraege/timeline.js` | 198 | ``mehr abziehen als offen (${euro(jetzt)} statt ${euro(rest)}) geht nicht`` |
| `src/modules/antraege/timeline.js` | 215 | ``${euro(bereits)} von ${euro(soll)} abgezogen`` |
| `src/modules/antraege/timeline.js` | 248 | ``Lohn dieses Monats reicht nicht — ${euro(uebertrag)} auf den nächsten Monat verschoben`` |
| `src/modules/bestaetigung/absenz.js` | 42 | ``${k.baustelle} bestätigt eingeplant. Die Zuweisung wurde auf „pendeln" gesetzt — `` |
| `src/modules/bestaetigung/absenz.js` | 47 | ``Abwesenheit (${k.grund}) am ${k.tagIso \|\| "?"} — Zuweisung erneut prüfen`` |
| `src/modules/bestaetigung/absenz.js` | 56 | ``${k.name}: Abwesenheit (${k.grund}) am ${k.tagIso \|\| "?"} trotz bestätigter `` |
| `src/modules/bestaetigung/absenz.js` | 57 | ``Zuweisung (${k.baustelle}). Zuweisung steht jetzt auf „pendeln".`` |
| `src/modules/bestaetigung/befehle.js` | 185 | ``${(res.angewendet \|\| []).length} Schicht(en) übernommen`` |
| `src/modules/bestaetigung/befehle.js` | 188 | ``${res.uebersprungen.length} übersprungen — eine neuere Entscheidung gilt`` |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | 108 | ``⏰ *Erinnerung — Einsatzplan ${week.tag}*\n\nHallo ${z.name}, bitte bestätige deinen Wochenplan (${z` |
| `src/modules/bestaetigung/versionierung.js` | 124 | ``noch ${Math.round(h)} h bis zum Start — ohne Bestätigung`` |
| `src/modules/bestaetigung/versionierung.js` | 128 | ``noch ${Math.round(h)} h — Einsatzleiter muss es wissen`` |
| `src/modules/bestaetigung/versionierung.js` | 130 | ``noch ${Math.round(h)} h bis zum Start`` |
| `src/modules/chat/repository.js` | 299 | ``Servus zusammen 👋 — Treffpunkt für ${s.baustelle} steht. Ich bin 15 Min früher da.`` |
| `src/modules/chat/repository.js` | 306 | ``Für ${s.baustelle}: Zufahrt ist die Ostseite, Schranke ist offen.`` |
| `src/modules/dateien/qualitaet.js` | 103 | ``Texterkennung nur ${Math.round(+d.ocrSicherheit * 100)} % sicher — Werte von Hand prüfen`` |
| `src/modules/dateien/qualitaet.js` | 160 | ``${zaehler.vorhanden}/${zeilen.length} — offen: ${offen.map((z) => `` |
| `src/modules/datencenter/logic.js` | 153 | ``Tankbeleg ${b.belegBetrag != null ? euro(b.belegBetrag) : ""}`` |
| `src/modules/diagnose/components/DiagnoseView.jsx` | 654 | ``Kompakte Übersicht des Ereignis-Journals (max. ${DIAG_MAX} Einträge).`` |
| `src/modules/durchfuehrung/abschluss.js` | 42 | ``${d.kostenOhneZuordnung} Kostenposition(en) ohne Zuordnung`` |
| `src/modules/durchfuehrung/abschluss.js` | 48 | ``${d.tankbelegeOffen} Tankbeleg(e) fehlen`` |
| `src/modules/durchfuehrung/abschluss.js` | 50 | ``${d.materialOffen} Material-Position(en) nicht zurückgemeldet`` |
| `src/modules/durchfuehrung/abschluss.js` | 54 | ``${d.aufgabenOffen} offene Aufgabe(n) zur Schicht`` |
| `src/modules/durchfuehrung/differenz.js` | 53 | ``${p.name} war nicht dabei${r && r.grund ? `` |
| `src/modules/durchfuehrung/differenz.js` | 77 | ``${r.name} war zusätzlich dabei (nicht geplant)`` |
| `src/modules/durchfuehrung/differenz.js` | 83 | ``Uhrzeit ${pv \|\| "?"}–${pb \|\| "?"} → ${iv \|\| "?"}–${ib \|\| "?"}`` |
| `src/modules/durchfuehrung/differenz.js` | 122 | ``${p.name}: anwesend, aber nicht eingeplant — als Ersatz eintragen?`` |
| `src/modules/durchfuehrung/differenz.js` | 138 | ``Fahrzeug ${inf} statt ${pf} — Fuhrpark und Kraftstoff prüfen`` |
| `src/modules/durchfuehrung/differenz.js` | 144 | ``Ende ${ist.bis} liegt vor dem Beginn ${ist.von} — Nachtschicht?`` |
| `src/modules/durchfuehrung/differenz.js` | 150 | ``Status „${st}“, aber ${anwesend} Mitarbeiter mit Zeiten erfasst`` |
| `src/modules/durchfuehrung/repository.js` | 166 | ``Deine Schicht${wann}${wo} wurde von der Einsatzplanung als nicht durchgeführt erfasst.`` |
| `src/modules/durchfuehrung/repository.js` | 183 | ``Schicht nicht durchgeführt${wo}${warum ? " — " + warum : ""}`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 62 | ``${SAAT_LEUTE_GROSS.length} Mitarbeiter ${P}Skala* + Stundensätze`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 84 | ``${SAAT_LEUTE.length} Mitarbeiter ${P}* + Stundensätze`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 92 | ``Baustelle ${SAAT_BAUSTELLE} — 3 Tage, 8 Schichten`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 145 | ``${SAAT_UNTERKUNFT.name} + ${SAAT_BEWOHNER.length} Belegungen`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 238 | ``${reg.mitarbeiter.length}× Mitarbeiter`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 247 | ``${SAAT_BAUSTELLEN.length} Baustellen × ${SAAT_LEUTE_GROSS.length} Mitarbeiter — ohne Strecken`` |
| `src/modules/einsatzsteuerung/logic.js` | 4322 | ``Nach ${maxVersuche} Versuchen nicht ermittelbar`` |
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` | 227 | ``${ohneSchicht.get(f.id).weg.map((p) => p.name).join(", ")} — `` |
| `src/modules/fahrgemeinschaft/logic.js` | 107 | ``${f.fahrerName \|\| "?"} fährt allein nach ${f.baustelle} — ${platzWoanders} freie(r) Platz/Plätze in` |
| `src/modules/fahrgemeinschaft/logic.js` | 677 | ``kleiner Umweg (${umweg} km) — gleiche Richtung`` |
| `src/modules/fahrgemeinschaft/logic.js` | 980 | ``Fahrer ${fg.fahrer.name} ist nicht mehr für ${fg.baustelle} am ${fg.datum} eingeplant`` |
| `src/modules/fahrgemeinschaft/logic.js` | 984 | ``${m.name} ist nicht mehr eingeplant — Platz prüfen`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1003 | ``Fahrer ${fg.fahrer.name}: ${st.label} (Stand ${fg.datum}) — darf nicht fahren`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1008 | ``${(fg.mitfahrer \|\| []).length} Mitfahrer für ${fg.plaetze} Plätze — Kapazität prüfen`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1014 | ``Schicht auf ${fg.baustelle} steht auf „Problem" — Fahrgemeinschaft prüfen`` |
| `src/modules/fahrgemeinschaft/repository.js` | 217 | `` · Abfahrt ${fg.abfahrtZeit}`` |
| `src/modules/fahrgemeinschaft/repository.js` | 282 | ``Fahrgemeinschaft: ${clean(baustelle)} — nichts mehr offen`` |
| `src/modules/fahrgemeinschaft/repository.js` | 285 | ``${datum}: keine offenen Vorschläge mehr.`` |
| `src/modules/fahrgemeinschaft/repository.js` | 430 | ``Schicht ist „${schichtStatus}" — ohne gefahrene Fahrt keine reale Ersparnis (§15).`` |
| `src/modules/fahrgemeinschaft/repository.js` | 478 | ``Schicht storniert — die Fahrt hat kein Ziel mehr (${fg.baustelle}, ${fg.datum})`` |
| `src/modules/fahrgemeinschaft/repository.js` | 479 | ``Schicht storniert — ${b.weg.map((p) => p.name).join(", ")} fährt nicht mehr mit; `` |
| `src/modules/fahrgemeinschaft/repository.js` | 523 | ``Fahrgemeinschaft prüfen: ${fg.baustelle} am ${fg.datum}`` |
| `src/modules/fahrgemeinschaft/repository.js` | 537 | ``${fg.baustelle} am ${fg.datum}: der Fahrer ist ausgefallen — die Einsatzleitung organisiert neu.`` |
| `src/modules/fuhrpark/effizienz.js` | 50 | ``mittlere Auslastung (${Math.round(auslastung * 100)} %)`` |
| `src/modules/fuhrpark/effizienz.js` | 56 | ``nur ${kmProTag} km je Einsatztag`` |
| `src/modules/fuhrpark/effizienz.js` | 57 | ``${kmProTag} km je Einsatztag`` |
| `src/modules/fuhrpark/repository.js` | 61 | ``${bez}${zeitraum} — bitte Zustand prüfen und das Übergabe-Protokoll ausfüllen.`` |
| `src/modules/fuhrpark/repository.js` | 70 | ``${bez} ist dir nicht mehr zugeordnet.`` |
| `src/modules/fuhrpark/repository.js` | 472 | ``${fz.kennzeichen} · ${neu.maName} · ${neu.km} km${neu.tank ? " · Tank " + neu.tank : ""}${neu.selbs` |
| `src/modules/fuhrpark/repository.js` | 531 | ``${kz} — ${"deine Panne-Meldung ist beim Fuhrpark, Kosten geschätzt"}: ${euro((+neu.kosten).toFixed(` |
| `src/modules/koordination/logic.js` | 367 | ``${num(ez.schichten)} Schichten`` |
| `src/modules/koordination/logic.js` | 534 | ``${problemSchichten.length} Schicht(en) auf Problem-Status — Ursache klären`` |
| `src/modules/koordination/logic.js` | 538 | ``${bestaetigungOffen} Schicht(en) nicht bestätigt`` |
| `src/modules/koordination/logic.js` | 540 | ``${kraftstoffOffen} Kraftstoff-Anfrage(n) offen`` |
| `src/modules/koordination/logic.js` | 542 | ``${belegeFehlen} Tankbeleg(e) fehlen`` |
| `src/modules/koordination/logic.js` | 545 | ``Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert (${maNichtPlanbar})`` |
| `src/modules/kraftstoff/components/KraftstoffWaechter.jsx` | 60 | ``${stufe.text} (${tage} ${tage === 1 ? "Tag" : "Tage"} offen)`` |
| `src/modules/kraftstoff/components/KraftstoffWaechter.jsx` | 70 | ``${a.name \|\| a.maId}: ${tage} Tage ohne Beleg — bitte klären.`` |
| `src/modules/kraftstoff/plausibilitaet.js` | 73 | ``Beleg vom ${d1}, Schicht am ${d2} — ${tage} Tage auseinander`` |
| `src/modules/kraftstoff/plausibilitaet.js` | 101 | ``Schicht findet nicht statt — ${clean(u.schichtEntfaellt)}`` |
| `src/modules/kraftstoff/plausibilitaet.js` | 220 | ``bereits ${schonImMonat}× in ${m} — Grenze ${R.belegverlustProMonat}/Monat`` |
| `src/modules/kraftstoff/repository.js` | 296 | ``${clean(neu.name) \|\| "Mitarbeiter"} — ${neu.betragVorschlag != null ? euro(neu.betragVorschlag) : "` |
| `src/modules/kraftstoff/repository.js` | 370 | ``Tankbeleg-Differenz: ${euro(diff)}`` |
| `src/modules/kraftstoff/repository.js` | 501 | `` Abweichung zum Vorschlag (${euro(a.betragVorschlag)}): `` |
| `src/modules/kraftstoff/repository.js` | 503 | `` Aufrechnung offener Differenzen: ${euro(aufrechnung)}.`` |
| `src/modules/kraftstoff/repository.js` | 639 | ``Nachgereichter Beleg: ${euro(summe)} — Konto um ${euro(delta)} angepasst.`` |
| `src/modules/kraftstoff/repository.js` | 761 | ``Prüfung: Beleg ${euro(final)}`` |
| `src/modules/kraftstoff/repository.js` | 806 | ``Lohnabzug prüfen: ${euro(neu.betrag)}`` |
| `src/modules/kraftstoff/repository.js` | 807 | ``${neu.maName \|\| maId} — ${neu.grund}. Bei Bestätigung wird das Kraftstoff-Konto auf 0 gesetzt.`` |
| `src/modules/kraftstoff/repository.js` | 813 | ``${euro(neu.betrag)} — ${neu.grund}. Die Lohnbuchhaltung prüft; du wirst informiert.`` |
| `src/modules/kraftstoff/repository.js` | 883 | ``${euro(alt.betrag)} — ${alt.grund}. Nicht vom Lohn abgezogen${neu.abgelehntGrund ? " — " + neu.abge` |
| `src/modules/kraftstoff/repository.js` | 888 | ``${alt.maName \|\| alt.maId}: ${euro(alt.betrag)} NICHT abgezogen${neu.abgelehntGrund ? " — " + neu.ab` |
| `src/modules/kraftstoff/repository.js` | 944 | ``Für die Zahlung von ${euro(b.betragGesendet)} fehlt noch der Beleg. Bitte Foto + Betrag einreichen.` |
| `src/modules/kraftstoff/repository.js` | 976 | ``${clean(name) \|\| "Mitarbeiter"}: ${auszug}`` |
| `src/modules/kraftstoff/repository.js` | 1044 | ``[kraftstoff] RPC ${name} übersprungen — uuid fehlt (Mapping kommt mit der Bascule tables)`` |
| `src/modules/kraftstoff/repository.js` | 1217 | ``${euro(neu.betrag.toFixed(2))} — ${neu.grund \|\| "Schicht entfallen"}. Bitte zurückzahlen oder mit d` |
| `src/modules/ln/anfrageRepository.js` | 69 | ``${eintrag.titel}${zeit} — bitte den Leistungsnachweis hochladen.`` |
| `src/modules/ln/components/RechnungAbgleich.jsx` | 399 | ``OHNE RECHNUNG IM REGISTER (${offen.length})`` |
| `src/modules/ln/hooks.js` | 193 | ``${ttFor(L, "Dein Leistungsnachweis wurde akzeptiert")} · ${wo(e, L)}`` |
| `src/modules/ln/hooks.js` | 198 | ``${ttFor(L, "Dein Leistungsnachweis wurde abgelehnt")} · ${wo(e, L)}${motiv ? ": " + motiv : ""}${no` |
| `src/modules/ln/hooks.js` | 223 | ``📄 ${ttFor(L, "LN fehlt")}: ${e.title} · ${e.dd ? dateLabel(e.dd) : ""} — ${ttFor(L, "bitte den Leis` |
| `src/modules/ln/managementRepository.js` | 177 | ``${ttFor(L, "Dein Leistungsnachweis wurde abgelehnt")} · ${baustelle \|\| ""}`` |
| `src/modules/ln/pruefscore.js` | 85 | ``${fehlen.length} im Einsatz, nicht im LN`` |
| `src/modules/ln/pruefscore.js` | 86 | ``${zuviel.length} im LN, nicht im Einsatz`` |
| `src/modules/ln/pruefscore.js` | 95 | ``${fFehlen.length} Funktion(en) eingesetzt, nicht im LN`` |
| `src/modules/ln/pruefscore.js` | 96 | ``${fZuviel.length} Funktion(en) im LN, nicht eingesetzt`` |
| `src/modules/ln/pruefscore.js` | 142 | ``${f.schichtenOhneLn} erfolgreiche Schicht(en) ohne LN`` |
| `src/modules/ln/pruefscore.js` | 146 | ``${clean(f.baustelle) \|\| "—"}: ${gruende.join(" · ") \|\| "nichts Auffälliges"}`` |
| `src/modules/ln/pruefscore.js` | 189 | ``${g.anzahl} erfolgreiche Schicht(en), ${g.stunden} h ohne LN`` |
| `src/modules/ln/pruefscore.js` | 196 | `` — ca. ${euro(R2(stunden * stundensatz))} nicht fakturiert`` |
| `src/modules/ln/repository.js` | 260 | ``Leistungsnachweis korrigiert — ${runde}. Prüfung`` |
| `src/modules/lohn/buero.js` | 144 | ``Büro-Monat ${monat} ist bereits geschlossen.`` |
| `src/modules/lohn/components/LohnBereich.jsx` | 370 | ``${n} (${(g \|\| []).map((x) => x.typName + (x.fehlt ? " fehlt"                   : x.pruef === "ungep` |
| `src/modules/lohn/nachweisPdf.js` | 60 | ``Mitarbeiter: ${d.kopf.mitarbeiter}`` |
| `src/modules/lohn/pruefassistent.js` | 150 | ``${zukunft.length} Schicht(en) liegen noch in der Zukunft und zählen bereits Stunden`` |
| `src/modules/lohn/pruefassistent.js` | 162 | ``${ohneDurch.length} Schicht(en) mit Stunden, aber ohne Durchführungs-Nachweis`` |
| `src/modules/lohn/pruefassistent.js` | 171 | ``${ohneBest.length} Schicht(en) nicht bestätigt`` |
| `src/modules/lohn/pruefassistent.js` | 199 | ``identische Erfassung: ${doppelteSaetze.join(", ")} — Doppelerfassung?`` |
| `src/modules/lohn/pruefassistent.js` | 236 | ``Vorschuss ${euro(R2(z.vorschussOffen))} genehmigt, aber nicht abgezogen`` |
| `src/modules/material/bestandslage.js` | 239 | ``${mitAusnahme.length} Position(en) mit Abweichung`` |
| `src/modules/material/bestandslage.js` | 299 | ``${out.length} Position(en), ${out.filter((p) => p.handeln).length} brauchen eine Handlung`` |
| `src/modules/material/components/MaterialVerfolgung.jsx` | 316 | ``${o.name} · ${offenJetzt} ${einheit} · ${o.baustelle}`` |
| `src/modules/material/logic.js` | 1798 | ``${faellig} noch draußen — ${vorschlagGrundText(o.grund, o.ende)}.`` |
| `src/modules/material/logic.js` | 1799 | `` ${o.inPruefung} bereits zur Prüfung eingereicht.`` |
| `src/modules/material/repository.js` | 364 | `` (nur ${zurueck} von ${gesamt} noch draußen)`` |
| `src/modules/material/repository.js` | 445 | `` (nur ${draussen} von ${zahl(alt.menge)} noch draußen)`` |
| `src/modules/notation/logic.js` | 89 | ``Wert für „${quelleLabel(q)}“ ist keine Zahl`` |
| `src/modules/notation/logic.js` | 91 | ``„${quelleLabel(q)}“: mehr als 100 Punkte gibt es nicht`` |
| `src/modules/notation/repository.js` | 235 | ``Check-in: ${(+minutenVerspaetung \|\| 0) <= 0 ? "pünktlich" : (+minutenVerspaetung) + " Min. später"}` |
| `src/modules/notation/repository.js` | 434 | ``Pünktlichkeit ${pkt}% (Check-in)`` |
| `src/modules/notifications/ereignisse.js` | 128 | ``${baustelle \|\| "—"} — ${stornoLabel(status)}. Dieser Einsatz findet nicht statt.`` |
| `src/modules/notifications/ereignisse.js` | 146 | ``${baustelle \|\| "—"}${tag ? " · " + tag : ""} — die Einsatzleitung hat ein Problem festgestellt${gru` |
| `src/modules/notifications/ereignisse.js` | 160 | ``${baustelle \|\| "Baustelle"} wurde von der Disposition vollstaendig entfernt. Der Einsatz und alle z` |
| `src/modules/notifications/ereignisse.js` | 195 | ``${baustelle \|\| "—"} — bitte bestätigen.`` |
| `src/modules/notifications/ereignisse.js` | 208 | ``${baustelle \|\| "—"} — Zeit/Ort/Datum wurde geändert. Bitte erneut bestätigen.`` |
| `src/modules/notifications/ereignisse.js` | 394 | ``${baustelle \|\| "—"}: Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen.`` |
| `src/modules/notifications/ereignisse.js` | 453 | ``${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — bitte ` |
| `src/modules/notifications/ereignisse.js` | 485 | ``${maName \|\| "Mitarbeiter"}: ${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · ` |
| `src/modules/notifications/ereignisse.js` | 503 | ``${name \|\| "Material"}: Bestand ${bestand ?? 0}, Mindestbestand ${mindest ?? "—"} — bitte nachbestel` |
| `src/modules/notifications/ereignisse.js` | 515 | ``${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — bitte ` |
| `src/modules/notifications/ereignisse.js` | 581 | ``${o.name \|\| "Material"} · ${faellig} · ${o.baustelle \|\| "—"} — Einsatz beendet, Material noch drauß` |
| `src/modules/notifications/ereignisse.js` | 651 | ``${maName \|\| "Mitarbeiter"}: ${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · ` |
| `src/modules/notifications/ereignisse.js` | 664 | ``${artikel \|\| "Material"} — ${ok ? "die Rückgabe wurde freigegeben und der Bestand aktualisiert." : ` |
| `src/modules/notifications/ereignisse.js` | 698 | ``${maName \|\| "Mitarbeiter"}: ${artikel \|\| "Material"}${mengen}${baustelle ? " · " + baustelle : ""}$` |
| `src/modules/notifications/ereignisse.js` | 719 | ``${titel \|\| "Aufgabe"}${von ? " · von " + von : ""} — bitte eine Organisation vorschlagen und die Fr` |
| `src/modules/notifications/ereignisse.js` | 733 | ``${besitzerRolle ? besitzerRolle + ": " : ""}${titel \|\| "Aufgabe"} — Organisation vorgeschlagen${dTx` |
| `src/modules/notifications/ereignisse.js` | 745 | ``${titel \|\| "Aufgabe"} — deine Organisation wurde akzeptiert. Bitte fristgerecht erledigen.`` |
| `src/modules/notifications/repository.js` | 686 | ``[notif] unbekannter Empfänger „${an}" — diese Nachricht erreicht NIEMANDEN`` |
| `src/modules/projekte/logic.js` | 317 | ``Funktion ${code} ist nicht im Soll vereinbart`` |
| `src/modules/projekte/logic.js` | 334 | ``${name} ist nicht im Soll vereinbart`` |
| `src/modules/projekte/logic.js` | 343 | ``${a.datum \|\| "?"} · ${a.baustelle} · ${a.name} — Ausfallschicht ${a.bezahlt ? "bezahlt" : "unbezahl` |
| `src/modules/projekte/nachtrag.js` | 109 | ``${extra.length} Leistung(en)`` |
| `src/modules/projekte/nachtrag.js` | 155 | ``von „${NACHTRAG_STATUS_WORT[von]}“ direkt nach „${NACHTRAG_STATUS_WORT[nach]}“ ist nicht vorgesehen` |
| `src/modules/projekte/nachtrag.js` | 240 | `` — bis ${euro(R2(margeMoeglichCt / 100))}, wenn ${euro(R2(erloesMoeglichCt / 100))} offene Erlöse k` |
| `src/modules/projekte/nachtrag.js` | 245 | ``${euro(R2(nachtragOffenCt / 100))} Nachträge sind noch nicht genehmigt — sie zählen erst mit dem Ja` |
| `src/modules/projekte/nachtrag.js` | 284 | ``Vom Kunden genehmigt, seit ${tage} Tagen nicht abgerechnet`` |
| `src/modules/projekte/nachtrag.js` | 291 | ``, ${euro(R2(offenCt / 100))} noch offen`` |
| `src/modules/statistik/components/StatistikBereich.jsx` | 532 | ``DATEV_Buchungen_${res.ankerKey}.csv`` |
| `src/modules/statistik/entscheidungen.js` | 83 | ``Entscheidung nötig: ${e.baustelle}`` |
| `src/modules/statistik/hooks.js` | 82 | ``Kfz-Versicherung ${f?.kennzeichen \|\| v.kennzeichen \|\| ""}`` |
| `src/modules/statistik/logic.js` | 298 | ``A-Nr. ${clean(kp.zielAnr)} — keine Baustelle gefunden`` |
| `src/modules/statistik/logic.js` | 993 | ``Kein Erlös zugeordnet — Rechnung dieser Baustelle zuordnen (deckt bis ${eurStr(row.kosten)}).`` |
| `src/modules/statistik/logic.js` | 1002 | ``${p.label} liegt ${p.abweichungProz != null ? p.abweichungProz + " % " : ""}über dem Median (${eurS` |
| `src/modules/statistik/logic.js` | 1011 | ``Pauschal-Umlage (${eurStr(row.pauschalUmlage)}) macht ${Math.round((row.pauschalUmlage / (row.koste` |
| `src/modules/statistik/logic.js` | 1020 | ``Marge nur ${row.marge} % — unter der üblichen Zielmarge; Kostenposten oder Preis überprüfen.`` |
| `src/modules/statistik/logic.js` | 1110 | ``Aufteilung: die Prozente ergeben ${summe} % — sie müssen 100 % ergeben`` |
| `src/modules/statistik/sammler.js` | 220 | ``Schulung: ${clean(s.thema) \|\| "—"}`` |
| `src/modules/statistik/wirtschaft.js` | 257 | ``Erlöse: ${euro(erloesOffen)} nicht gesichert${erloesGruende.length ? " — " + erloesGruende.join(", ` |
| `src/modules/statistik/wirtschaft.js` | 420 | ``${r.baustelle} ist rot — und ohne offene Entscheidung (Regel 13).`` |
| `src/modules/statistik/wirtschaft.js` | 423 | ``${r.baustelle}: ${euro(r.erloesOffen)} Erlöse noch nicht gesichert.`` |
| `src/modules/statistik/wirtschaft.js` | 430 | ``${euro(nichtZugeordnet)} Kosten sind keiner Baustelle zugeordnet — sie verschwinden nicht, sie wart` |
| `src/modules/statistik/wirtschaft.js` | 459 | ``Verwaltung (${R.verwaltungMethode === "prozent_erloes" ? wert + " % vom Erlös"         : R.verwaltu` |
| `src/modules/todo/components/TodoEcke.jsx` | 126 | ``Tankbeleg-Differenz auffällig${a.mitarbeiter ? ": " + (a.mitarbeiter \|\| a.name) : ""}`` |
| `src/modules/todo/logic.js` | 210 | ``LN zuordnen: ${x.baustelle \|\| "Baustelle"}`` |
| `src/modules/todo/logic.js` | 224 | ``Tankbeleg fehlt${x.mitarbeiter ? ": " + x.mitarbeiter : ""}`` |
| `src/modules/todo/logic.js` | 239 | ``${x.typ \|\| "Voraussetzungs-Dokument"} ${ex ? "ist abgelaufen — Mitarbeiter nicht planbar." : `` |
| `src/modules/todo/logic.js` | 254 | ``Rechnung fehlt: ${x.baustelle \|\| "Baustelle"}`` |
| `src/modules/todo/logic.js` | 307 | ``${anzahlUnbest} Schicht(en) nicht bestätigt — nachfassen`` |
| `src/modules/unterkunft/logic.js` | 288 | ``${u.name}: Baustelle „${u.baustelle}" ist nicht mehr im Plan`` |
| `src/modules/unterkunft/logic.js` | 1095 | ``${b.kapazitaet} Plätze · ${b.geplant} geplant, noch niemand eingezogen`` |
| `src/modules/unterkunft/logic.js` | 1146 | `` — ${koepfe} Mitarbeiter passen in ${z.u.name}`` |
| `src/modules/unterkunft/logic.js` | 1186 | ``${u.name}: wird nach dem ${bedarfsEnde} voraussichtlich nicht mehr gebraucht`` |
| `src/modules/unterkunft/repository.js` | 216 | ``${b.name \|\| "—"}: ${wo} — ${zeitraum}. Diese Person wurde NICHT benachrichtigt.`` |
| `src/modules/unterkunft/repository.js` | 236 | ``${b.von}→${b.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 236 | ``${nb.von}→${nb.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 261 | ``${b.von}→${b.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 266 | ``${b.von}→${b.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 492 | ``${z.geplant} Mitarbeiter geplant, ${z.von} → ${z.bis \|\| "offen"}.`` |
| `src/modules/unterkunft/repository.js` | 507 | ``${z.geplant}/${z.tatsaechlich} · ${z.von}→${z.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 508 | ``${nz.geplant}/${nz.tatsaechlich} · ${nz.von}→${nz.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 579 | ``${euro(v.betrag)} · ${v.von}→${v.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 580 | ``${euro(nv.betrag)} · ${nv.von}→${nv.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 602 | ``${vertragBezeichnung(v, haus)}: beendet zum ${ende}.`` |
| `src/modules/verwaltung/repository.js` | 627 | ``PSA-Bestellung: ${artikelName}${b.menge ? " ×" + b.menge : ""}`` |
| `src/modules/verwaltung/repository.js` | 747 | ``PSA-Bestellung: ${neu.artikelName \|\| "PSA"}${neu.menge ? " ×" + neu.menge : ""}`` |
| `src/legacy/App.jsx` | 943 | ``✓ Einsatzplanung entfernt · ${plan.refs.length} Baustellenkasten vollständig bereinigt`` |
| `src/legacy/App.jsx` | 1513 | ``Diese Schicht ist bereits auf ${verdikt.wer} abgerechnet — ein Tausch würde nichts mehr ändern`` |
| `src/legacy/App.jsx` | 1541 | ``Schichttausch: übernommen von ${a.name\|\|"—"}${zusage}`` |
| `src/legacy/App.jsx` | 1860 | ``🎂 Heute hat ${m.name} Geburtstag (${age}) — die App gratuliert automatisch in seiner Sprache.`` |
| `src/legacy/App.jsx` | 1909 | ``Abweichung größer als ±${data.stammdaten.istToleranz\|\|15} Min — bitte prüfen. Bestätigte Ist-Zeiten` |
| `src/legacy/App.jsx` | 2375 | ``${r.faelle.length} bestätigte Zuweisung(en) wegen Abwesenheit auf „pendeln" gesetzt — Einsatzleitun` |
| `src/legacy/App.jsx` | 3750 | ``0 0 0 1px ${HAUS_FARBE.fehlt}55`` |
| `src/legacy/App.jsx` | 4397 | ``${f.baustelle\|\|""} · ${f.datum\|\|""} (${(v.betroffene\|\|[]).length})`` |
| `src/legacy/App.jsx` | 4973 | ``Bestätigung von ${name} zurückgenommen`` |
| `src/legacy/App.jsx` | 4995 | ``Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`` |
| `src/legacy/App.jsx` | 5005 | ``Erinnerung an ${add.length} MA gesendet`` |
| `src/legacy/App.jsx` | 5225 | ``❌ ${ttFor(L,"Dein Antrag wurde abgelehnt")} · ${a.von\|\|""}${a.bis&&a.bis!==a.von?" → "+a.bis:""}${g` |
| `src/legacy/App.jsx` | 5391 | ``Broadcast an ${mas.length} Mitarbeiter gesendet`` |
| `src/legacy/App.jsx` | 5482 | ``Mitteilung (${TOPICS[topic]}) an den Mitarbeiter …`` |
| `src/legacy/App.jsx` | 5777 | ``✅ ${ttFor(L,"Dein Leistungsnachweis wurde geprüft und akzeptiert")} · ${wo} — ${ttFor(L,"danke!")}`` |
| `src/legacy/App.jsx` | 5778 | ``❌ ${ttFor(L,"Dein Leistungsnachweis wurde abgelehnt")} · ${wo}${motiv?`` |
| `src/legacy/App.jsx` | 5778 | ``:""} — ${ttFor(L,"bitte neu hochladen.")}`` |
| `src/legacy/App.jsx` | 5790 | ``📄 LN fehlt: ${title} · ${dd?dateLabel(dd):""} — bitte den Leistungsnachweis in der App hochladen od` |
| `src/legacy/App.jsx` | 5791 | ``Nachricht an ${sakName\|\|add.length+" Teammitglieder"} gesendet`` |
| `src/legacy/App.jsx` | 5876 | ``${add.length} Erinnerung(en) gesendet`` |
| `src/legacy/App.jsx` | 6197 | ``*JOSAN-BAHNBETRIEB · Kraftstoff-Bericht KW ${String(kw).padStart(2,"0")}*\n_${wt}_\n\n🚗 Auto-Einsät` |
| `src/legacy/App.jsx` | 6205 | ``*JOSAN-BAHNBETRIEB · Kraftstoff-Bericht ${monthLabel(mk)}*\n\n`` |
| `src/legacy/App.jsx` | 6206 | ``KW ${r.monday?String(isoWeek(r.monday)).padStart(2,"0"):"?"} · noch nicht berechnet\n`` |
| `src/legacy/App.jsx` | 6229 | ``Voraussichtlicher Kraftstoff dieser Woche aus den geplanten „mit Auto“-Schichten × Ø-Verbrauch je A` |
| `src/legacy/App.jsx` | 6239 | ``Je Woche einmal „berechnen“ (Straßenroute, Hin & Rück) — Ergebnis bleibt gespeichert. Anomalie-Mark` |
| `src/legacy/App.jsx` | 6325 | ``Material-Mitteilung an ${add.length} MA (${DAYS_S[+md]}) gesendet`` |
| `src/legacy/App.jsx` | 7218 | ``Aktive Regeln: ${zuNames.join(" · ")\|\|"keine"} — einstellbar im Tab „Zuschläge & Feiertage“.`` |
| `src/legacy/App.jsx` | 7289 | ``Rechnung ${clean(m.nr)} ist storniert — kann nicht erfasst werden`` |
| `src/legacy/App.jsx` | 7534 | ``Register geladen: ${rows.length} Rechnungen (vorher ${alt}) · Eingegangen netto gesamt ${euro(rows.` |
| `src/legacy/App.jsx` | 7554 | ``Vorjahresmonat: ${euro(vorjahr.ein)} eingegangen (${vorjahr.n} Rechnungen) → ${sum.ein>=vorjahr.ein` |
| `src/legacy/App.jsx` | 7555 | ``Geleistet: ${sum.h.toFixed(1)} Netto-Stunden · Lohn inkl. Zuschläge ${euro(sum.lohn)} · Kraftstoff ` |
| `src/legacy/App.jsx` | 7557 | ``VERLUSTBAUSTELLE: ${flopB[0]} (${euro(flopB[1].gewinn)}) — prüfen.\n`` |
| `src/legacy/App.jsx` | 7559 | ``\nStand: ${new Date().toLocaleDateString(activeLocale())} · Quelle: Einsatzplanung + Rechnungsausga` |
| `src/legacy/App.jsx` | 7654 | ``Rechnung ${clean(nr)} ist storniert — kann nicht zugeordnet werden`` |
| `src/legacy/App.jsx` | 7741 | ``Rechnung ${kastenNr} ist im Rechnungsausgang STORNIERT (${kastenStorno.status}) — sie darf dieser B` |
| `src/legacy/App.jsx` | 7742 | ``${manuStorno.length} manuell erfasste Rechnung(en) sind inzwischen storniert (${manuStorno.map(m=>m` |
| `src/legacy/App.jsx` | 7760 | ``Rechnungs-Nr. ${v} am Kasten gespeichert`` |
| `src/legacy/App.jsx` | 7781 | ``Rechnung ${v0.nr} zugeordnet${n>0?`` |
| `src/legacy/App.jsx` | 7852 | ``Selbstkosten €/h = (Lohn + Kraftstoff + Pauschalen + Ausgaben) ÷ Stunden — automatisch. Ziel = Selb` |
| `src/legacy/App.jsx` | 7881 | ``Nur eine Hilfe, keine Ansicht: Diese Datenbank zeigt nichts von selbst an. Sie antwortet ausschließ` |
| `src/legacy/App.jsx` | 9238 | ``Josan_Schichten_${slug(name)}.ics`` |
| `src/legacy/App.jsx` | 9671 | ``Mitteilung (${TOPICS[dtopic]}) an die Disposition …`` |
| `src/lib/woche.js` | 713 | ``BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${i}@josan\r\nDTSTAMP:${icsStamp(new Date())}\r\nDTSTART:${` |
| `src/lib/woche.js` | 719 | ``BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${i}@josan\r\nDTSTAMP:${icsStamp(new Date())}\r\nDTSTART:${` |
