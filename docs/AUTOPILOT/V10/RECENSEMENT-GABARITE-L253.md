# RECENSEMENT l.253 — LES PHRASES CONSTRUITES (27.08.2026, n°353)

> **Re-ancre le 03.09.2026 (nuit).** Mesure d'origine : 27.08. Entre-temps,
> 45 agents de reparation ont touche l'arbre (bilan
> `docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md`, 245 defauts rapportes par
> 32 agents de mesure, 73 graves confirmes, registre K-1452..K-1524 ; dossier
> des regles K-1525 clos par K-1542) : **la colonne « Ligne » de ce document
> avait derive**. Elle a ete recalculee ce soir contre l'arbre reel.
> Ce fichier est un DOCUMENT, pas une sonde : il n'y a rien a lancer ici, et
> aucune date n'y est figee — la seule date qu'il porte est celle de sa
> mesure, ecrite en toutes lettres.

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

**Re-verification du 03.09.2026** (chaque ligne re-cherchee par son TEXTE,
pas par son numero) : les 245 gabarits sont TOUS encore dans l'arbre — aucun
n'a disparu, aucun fichier ne manque. 83 tenaient encore la ligne du 27.08,
**162 avaient bouge** (30 d'entre eux dans un fichier ou le meme texte parait
plusieurs fois : la ligne la plus proche de l'ancienne a ete retenue, l'ancre
sure reste le texte). Le COMPTE ne change pas : 245.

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

Re-lu le 03.09 dans `src/i18n.js` : `tt(str)` cherche la chaine ENTIERE au
dictionnaire, puis reessaie sur deux decoupages de secours (« TITEL (3) » et
« TITEL · ZUSATZ ») ; `ttFor(lang, str)` fait la meme recherche exacte pour
un autre lecteur. **Aucun des deux ne connait de trou `{n}`** — le mur mesure
le 22.08 est toujours debout, rien n'a ete improvise depuis (regle l.253).

## La seconde face de la meme question : les notifications rangees (l.261)

La ligne l.261 de la file porte la MEME racine, mesuree a l ecran le 26.08
dans les cinq langues : une notification composee A L EMISSION
(`VerwaltungBereich.jsx`, aujourd'hui l. 78-84, coud la phrase autour des
donnees, `sende` la range telle quelle) ne se traduit plus jamais — le
lecteur turc lit l allemand, et si l emetteur avait ete en turc, le lecteur
allemand aurait herite du turc. Six escalades interpolees de `koordination`
pareil (n°334).

**Relu le 03.09 — le defaut a change de forme, il n'a pas disparu.** Les
segments de cette notification passent DESORMAIS par `tt(...)`
(« seit », « abgelaufen », « nicht mehr planbar », « Tage ») : c'est le
DECOUPAGE, applique a l'emission. Il traduit dans la langue de CELUI QUI
ENVOIE, puis fige le resultat dans la base — le lecteur turc lira donc
l allemand exactement comme avant. Le decoupage ne repare pas la faute : il
la rend seulement plus difficile a voir. La face l.261 reste entiere.

**La meme decision tranche les deux faces** : une notification rangee en
CLE + DONNEES (traduite au rendu, juste pour chaque lecteur) est le
pendant stocke de la cle a trous. La file l.261 l ecrit noir sur blanc :
« la reponse change le format stocke de TOUTES les notifications — donc
question a le propriétaire avant toute ligne de code. » Aucune ligne n est ecrite.

## La question posee a le propriétaire (sans urgence)

Introduire la cle a trous est une regle de MAISON (elle engage le format du
dictionnaire et le travail de traduction futur) : elle se porte au Wortlaut
par une decision de le propriétaire, pas au registre. Proposition motivee : **cle a
trous**, avec migration progressive (les gabarits mesures a l'ecran d'abord),
sans jamais toucher les exports par contrat (DATEV, ICS, WhatsApp).
En attente de decision, AUCUN gabarit n'est reecrit — regle l.253 respectee.

**Ou vit cette question, au 03.09.2026** : dans `VORPHASE-STAND.json`
(l.253 et l.261) et dans ce document — **pas** dans la file
`docs/AUTOPILOT/V10/FRAGEN/`, qui va de Q18 a Q31 et ne lui donne aucun
numero. Les dix decisions du 02.09 (Q22 la loi du pouce sur le label qui
active, Q25 « + Mitarbeiter » sans fonction pre-choisie, Q27 le TUEV expire
sur les surfaces comptables, Q28 l Anmeldung ecran d image unique, Q29, Q30)
ne touchent aucune de ces 245 lignes, et le dossier des regles clos par
K-1542 ne l a pas tranchee non plus. Elle attend donc toujours, sans
urgence — mais sans place dans la file : c est nomme ici pour que le
prochain tick n aille pas la chercher sous un Qxx qui n existe pas.

## Le recensement (fichier · ligne · gabarit tronque a 100 caracteres)

*(03.09.2026 — comment relire cette table sans se tromper : le numero de
ligne est PERISSABLE, il a deja derive de 162 lignes sur 245 en six jours.
L ancre durable est la colonne « Gabarit » : on cherche le texte dans le
fichier, et le numero suit. Les gabarits coupes a 100 caracteres se
retrouvent par leur debut. Rien dans cette table n a ete reecrit : seule la
colonne « Ligne » a ete recalculee.)*

| Fichier | Ligne | Gabarit |
|---|---|---|
| `src/modules/abwesenheit/components/AbwesenheitWaechter.jsx` | 53 | ``au-fehlt:${f.id}:${f.stufe.tage}`` |
| `src/modules/antraege/repository.js` | 129 | ``${neu.name \|\| "Mitarbeiter"}`` |
| `src/modules/antraege/repository.js` | 187 | ``Begründung: ${neu.kollegeGrund}`` |
| `src/modules/antraege/repository.js` | 194 | ``${neu.name \|\| "Mitarbeiter"} ↔ Kollege${neu.grund ? `` |
| `src/modules/antraege/repository.js` | 261 | ``Begründung: ${neu.bearbeitungNotiz}.`` |
| `src/modules/antraege/repository.js` | 289 | ``${neu.name \|\| "Mitarbeiter"}${r.label ? `` |
| `src/modules/antraege/repository.js` | 299 | ``${neu.name \|\| "Mitarbeiter"}${neu.betrag != null ? `` |
| `src/modules/antraege/repository.js` | 436 | ``${euro(abzugBetrag)} wurde mit dem Gehalt am 15. verrechnet.`` |
| `src/modules/antraege/timeline.js` | 84 | ``von „${ANTRAG_TIMELINE_WORT[von]}“ direkt nach „${ANTRAG_TIMELINE_WORT[nach]}“ ist nicht vorgesehen` |
| `src/modules/antraege/timeline.js` | 178 | ``nicht genehmigt (${ANTRAG_TIMELINE_WORT[a.status] \|\| a.status}) — ohne Genehmigung wird nichts abge` |
| `src/modules/antraege/timeline.js` | 191 | ``bereits im Lohn ${imMonat.monat} abgezogen (${euro(R2(imMonat.betrag))})`` |
| `src/modules/antraege/timeline.js` | 196 | ``fällig erst im Lohn ${faellig} — ein früherer Abzug nimmt Geld, das noch nicht fällig ist`` |
| `src/modules/antraege/timeline.js` | 201 | ``nichts mehr offen — ${euro(bereits)} von ${euro(soll)} sind bereits abgezogen`` |
| `src/modules/antraege/timeline.js` | 205 | ``Betrag weicht ab (${euro(jetzt)} statt ${euro(rest)}) — ein Grund ist Pflicht`` |
| `src/modules/antraege/timeline.js` | 207 | ``mehr abziehen als offen (${euro(jetzt)} statt ${euro(rest)}) geht nicht`` |
| `src/modules/antraege/timeline.js` | 224 | ``${euro(bereits)} von ${euro(soll)} abgezogen`` |
| `src/modules/antraege/timeline.js` | 257 | ``Lohn dieses Monats reicht nicht — ${euro(uebertrag)} auf den nächsten Monat verschoben`` |
| `src/modules/bestaetigung/absenz.js` | 42 | ``${k.baustelle} bestätigt eingeplant. Die Zuweisung wurde auf „pendeln" gesetzt — `` |
| `src/modules/bestaetigung/absenz.js` | 47 | ``Abwesenheit (${k.grund}) am ${k.tagIso \|\| "?"} — Zuweisung erneut prüfen`` |
| `src/modules/bestaetigung/absenz.js` | 56 | ``${k.name}: Abwesenheit (${k.grund}) am ${k.tagIso \|\| "?"} trotz bestätigter `` |
| `src/modules/bestaetigung/absenz.js` | 57 | ``Zuweisung (${k.baustelle}). Zuweisung steht jetzt auf „pendeln".`` |
| `src/modules/bestaetigung/befehle.js` | 193 | ``${(res.angewendet \|\| []).length} Schicht(en) übernommen`` |
| `src/modules/bestaetigung/befehle.js` | 196 | ``${res.uebersprungen.length} übersprungen — eine neuere Entscheidung gilt`` |
| `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | 115 | ``⏰ *Erinnerung — Einsatzplan ${week.tag}*\n\nHallo ${z.name}, bitte bestätige deinen Wochenplan (${z` |
| `src/modules/bestaetigung/versionierung.js` | 133 | ``noch ${Math.round(h)} h bis zum Start — ohne Bestätigung`` |
| `src/modules/bestaetigung/versionierung.js` | 137 | ``noch ${Math.round(h)} h — Einsatzleiter muss es wissen`` |
| `src/modules/bestaetigung/versionierung.js` | 133 | ``noch ${Math.round(h)} h bis zum Start`` |
| `src/modules/chat/repository.js` | 379 | ``Servus zusammen 👋 — Treffpunkt für ${s.baustelle} steht. Ich bin 15 Min früher da.`` |
| `src/modules/chat/repository.js` | 386 | ``Für ${s.baustelle}: Zufahrt ist die Ostseite, Schranke ist offen.`` |
| `src/modules/dateien/qualitaet.js` | 118 | ``Texterkennung nur ${Math.round(+d.ocrSicherheit * 100)} % sicher — Werte von Hand prüfen`` |
| `src/modules/dateien/qualitaet.js` | 184 | ``${zaehler.vorhanden}/${zeilen.length} — offen: ${offen.map((z) => `` |
| `src/modules/datencenter/logic.js` | 162 | ``Tankbeleg ${b.belegBetrag != null ? euro(b.belegBetrag) : ""}`` |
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
| `src/modules/durchfuehrung/repository.js` | 228 | ``Deine Schicht${wann}${wo} wurde von der Einsatzplanung als nicht durchgeführt erfasst.`` |
| `src/modules/durchfuehrung/repository.js` | 245 | ``Schicht nicht durchgeführt${wo}${warum ? " — " + warum : ""}`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 66 | ``${SAAT_LEUTE_GROSS.length} Mitarbeiter ${P}Skala* + Stundensätze`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 88 | ``${SAAT_LEUTE.length} Mitarbeiter ${P}* + Stundensätze`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 96 | ``Baustelle ${SAAT_BAUSTELLE} — 3 Tage, 8 Schichten`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 149 | ``${SAAT_UNTERKUNFT.name} + ${SAAT_BEWOHNER.length} Belegungen`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 263 | ``${reg.mitarbeiter.length}× Mitarbeiter`` |
| `src/modules/einsatzsteuerung/components/SaatPanel.jsx` | 272 | ``${SAAT_BAUSTELLEN.length} Baustellen × ${SAAT_LEUTE_GROSS.length} Mitarbeiter — ohne Strecken`` |
| `src/modules/einsatzsteuerung/logic.js` | 4376 | ``Nach ${maxVersuche} Versuchen nicht ermittelbar`` |
| `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` | 227 | ``${ohneSchicht.get(f.id).weg.map((p) => p.name).join(", ")} — `` |
| `src/modules/fahrgemeinschaft/logic.js` | 107 | ``${f.fahrerName \|\| "?"} fährt allein nach ${f.baustelle} — ${platzWoanders} freie(r) Platz/Plätze in` |
| `src/modules/fahrgemeinschaft/logic.js` | 687 | ``kleiner Umweg (${umweg} km) — gleiche Richtung`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1004 | ``Fahrer ${fg.fahrer.name} ist nicht mehr für ${fg.baustelle} am ${fg.datum} eingeplant`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1008 | ``${m.name} ist nicht mehr eingeplant — Platz prüfen`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1027 | ``Fahrer ${fg.fahrer.name}: ${st.label} (Stand ${fg.datum}) — darf nicht fahren`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1032 | ``${(fg.mitfahrer \|\| []).length} Mitfahrer für ${fg.plaetze} Plätze — Kapazität prüfen`` |
| `src/modules/fahrgemeinschaft/logic.js` | 1038 | ``Schicht auf ${fg.baustelle} steht auf „Problem" — Fahrgemeinschaft prüfen`` |
| `src/modules/fahrgemeinschaft/repository.js` | 276 | `` · Abfahrt ${fg.abfahrtZeit}`` |
| `src/modules/fahrgemeinschaft/repository.js` | 341 | ``Fahrgemeinschaft: ${clean(baustelle)} — nichts mehr offen`` |
| `src/modules/fahrgemeinschaft/repository.js` | 344 | ``${datum}: keine offenen Vorschläge mehr.`` |
| `src/modules/fahrgemeinschaft/repository.js` | 489 | ``Schicht ist „${schichtStatus}" — ohne gefahrene Fahrt keine reale Ersparnis (§15).`` |
| `src/modules/fahrgemeinschaft/repository.js` | 537 | ``Schicht storniert — die Fahrt hat kein Ziel mehr (${fg.baustelle}, ${fg.datum})`` |
| `src/modules/fahrgemeinschaft/repository.js` | 538 | ``Schicht storniert — ${b.weg.map((p) => p.name).join(", ")} fährt nicht mehr mit; `` |
| `src/modules/fahrgemeinschaft/repository.js` | 582 | ``Fahrgemeinschaft prüfen: ${fg.baustelle} am ${fg.datum}`` |
| `src/modules/fahrgemeinschaft/repository.js` | 596 | ``${fg.baustelle} am ${fg.datum}: der Fahrer ist ausgefallen — die Einsatzleitung organisiert neu.`` |
| `src/modules/fuhrpark/effizienz.js` | 50 | ``mittlere Auslastung (${Math.round(auslastung * 100)} %)`` |
| `src/modules/fuhrpark/effizienz.js` | 56 | ``nur ${kmProTag} km je Einsatztag`` |
| `src/modules/fuhrpark/effizienz.js` | 57 | ``${kmProTag} km je Einsatztag`` |
| `src/modules/fuhrpark/repository.js` | 64 | ``${bez}${zeitraum} — bitte Zustand prüfen und das Übergabe-Protokoll ausfüllen.`` |
| `src/modules/fuhrpark/repository.js` | 73 | ``${bez} ist dir nicht mehr zugeordnet.`` |
| `src/modules/fuhrpark/repository.js` | 560 | ``${fz.kennzeichen} · ${neu.maName} · ${neu.km} km${neu.tank ? " · Tank " + neu.tank : ""}${neu.selbs` |
| `src/modules/fuhrpark/repository.js` | 619 | ``${kz} — ${"deine Panne-Meldung ist beim Fuhrpark, Kosten geschätzt"}: ${euro((+neu.kosten).toFixed(` |
| `src/modules/koordination/logic.js` | 406 | ``${num(ez.schichten)} Schichten`` |
| `src/modules/koordination/logic.js` | 573 | ``${problemSchichten.length} Schicht(en) auf Problem-Status — Ursache klären`` |
| `src/modules/koordination/logic.js` | 577 | ``${bestaetigungOffen} Schicht(en) nicht bestätigt`` |
| `src/modules/koordination/logic.js` | 579 | ``${kraftstoffOffen} Kraftstoff-Anfrage(n) offen`` |
| `src/modules/koordination/logic.js` | 581 | ``${belegeFehlen} Tankbeleg(e) fehlen`` |
| `src/modules/koordination/logic.js` | 584 | ``Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert (${maNichtPlanbar})`` |
| `src/modules/kraftstoff/components/KraftstoffWaechter.jsx` | 60 | ``${stufe.text} (${tage} ${tage === 1 ? "Tag" : "Tage"} offen)`` |
| `src/modules/kraftstoff/components/KraftstoffWaechter.jsx` | 70 | ``${a.name \|\| a.maId}: ${tage} Tage ohne Beleg — bitte klären.`` |
| `src/modules/kraftstoff/plausibilitaet.js` | 79 | ``Beleg vom ${d1}, Schicht am ${d2} — ${tage} Tage auseinander`` |
| `src/modules/kraftstoff/plausibilitaet.js` | 107 | ``Schicht findet nicht statt — ${clean(u.schichtEntfaellt)}`` |
| `src/modules/kraftstoff/plausibilitaet.js` | 227 | ``bereits ${schonImMonat}× in ${m} — Grenze ${R.belegverlustProMonat}/Monat`` |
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
| `src/modules/lohn/buero.js` | 175 | ``Büro-Monat ${monat} ist bereits geschlossen.`` |
| `src/modules/lohn/components/LohnBereich.jsx` | 436 | ``${n} (${(g \|\| []).map((x) => x.typName + (x.fehlt ? " fehlt"                   : x.pruef === "ungep` |
| `src/modules/lohn/nachweisPdf.js` | 60 | ``Mitarbeiter: ${d.kopf.mitarbeiter}`` |
| `src/modules/lohn/pruefassistent.js` | 181 | ``${zukunft.length} Schicht(en) liegen noch in der Zukunft und zählen bereits Stunden`` |
| `src/modules/lohn/pruefassistent.js` | 193 | ``${ohneDurch.length} Schicht(en) mit Stunden, aber ohne Durchführungs-Nachweis`` |
| `src/modules/lohn/pruefassistent.js` | 202 | ``${ohneBest.length} Schicht(en) nicht bestätigt`` |
| `src/modules/lohn/pruefassistent.js` | 230 | ``identische Erfassung: ${doppelteSaetze.join(", ")} — Doppelerfassung?`` |
| `src/modules/lohn/pruefassistent.js` | 267 | ``Vorschuss ${euro(R2(z.vorschussOffen))} genehmigt, aber nicht abgezogen`` |
| `src/modules/material/bestandslage.js` | 239 | ``${mitAusnahme.length} Position(en) mit Abweichung`` |
| `src/modules/material/bestandslage.js` | 299 | ``${out.length} Position(en), ${out.filter((p) => p.handeln).length} brauchen eine Handlung`` |
| `src/modules/material/components/MaterialVerfolgung.jsx` | 316 | ``${o.name} · ${offenJetzt} ${einheit} · ${o.baustelle}`` |
| `src/modules/material/logic.js` | 1954 | ``${faellig} noch draußen — ${vorschlagGrundText(o.grund, o.ende)}.`` |
| `src/modules/material/logic.js` | 1955 | `` ${o.inPruefung} bereits zur Prüfung eingereicht.`` |
| `src/modules/material/repository.js` | 380 | `` (nur ${zurueck} von ${gesamt} noch draußen)`` |
| `src/modules/material/repository.js` | 461 | `` (nur ${draussen} von ${zahl(alt.menge)} noch draußen)`` |
| `src/modules/notation/logic.js` | 89 | ``Wert für „${quelleLabel(q)}“ ist keine Zahl`` |
| `src/modules/notation/logic.js` | 91 | ``„${quelleLabel(q)}“: mehr als 100 Punkte gibt es nicht`` |
| `src/modules/notation/repository.js` | 235 | ``Check-in: ${(+minutenVerspaetung \|\| 0) <= 0 ? "pünktlich" : (+minutenVerspaetung) + " Min. später"}` |
| `src/modules/notation/repository.js` | 446 | ``Pünktlichkeit ${pkt}% (Check-in)`` |
| `src/modules/notifications/ereignisse.js` | 128 | ``${baustelle \|\| "—"} — ${stornoLabel(status)}. Dieser Einsatz findet nicht statt.`` |
| `src/modules/notifications/ereignisse.js` | 146 | ``${baustelle \|\| "—"}${tag ? " · " + tag : ""} — die Einsatzleitung hat ein Problem festgestellt${gru` |
| `src/modules/notifications/ereignisse.js` | 160 | ``${baustelle \|\| "Baustelle"} wurde von der Disposition vollstaendig entfernt. Der Einsatz und alle z` |
| `src/modules/notifications/ereignisse.js` | 195 | ``${baustelle \|\| "—"} — bitte bestätigen.`` |
| `src/modules/notifications/ereignisse.js` | 208 | ``${baustelle \|\| "—"} — Zeit/Ort/Datum wurde geändert. Bitte erneut bestätigen.`` |
| `src/modules/notifications/ereignisse.js` | 425 | ``${baustelle \|\| "—"}: Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen.`` |
| `src/modules/notifications/ereignisse.js` | 425 | ``${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — bitte ` |
| `src/modules/notifications/ereignisse.js` | 516 | ``${maName \|\| "Mitarbeiter"}: ${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · ` |
| `src/modules/notifications/ereignisse.js` | 534 | ``${name \|\| "Material"}: Bestand ${bestand ?? 0}, Mindestbestand ${mindest ?? "—"} — bitte nachbestel` |
| `src/modules/notifications/ereignisse.js` | 534 | ``${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · " + baustelle : ""} — bitte ` |
| `src/modules/notifications/ereignisse.js` | 643 | ``${o.name \|\| "Material"} · ${faellig} · ${o.baustelle \|\| "—"} — Einsatz beendet, Material noch drauß` |
| `src/modules/notifications/ereignisse.js` | 713 | ``${maName \|\| "Mitarbeiter"}: ${artikel \|\| "Material"}${menge ? " · " + menge : ""}${baustelle ? " · ` |
| `src/modules/notifications/ereignisse.js` | 726 | ``${artikel \|\| "Material"} — ${ok ? "die Rückgabe wurde freigegeben und der Bestand aktualisiert." : ` |
| `src/modules/notifications/ereignisse.js` | 760 | ``${maName \|\| "Mitarbeiter"}: ${artikel \|\| "Material"}${mengen}${baustelle ? " · " + baustelle : ""}$` |
| `src/modules/notifications/ereignisse.js` | 781 | ``${titel \|\| "Aufgabe"}${von ? " · von " + von : ""} — bitte eine Organisation vorschlagen und die Fr` |
| `src/modules/notifications/ereignisse.js` | 795 | ``${besitzerRolle ? besitzerRolle + ": " : ""}${titel \|\| "Aufgabe"} — Organisation vorgeschlagen${dTx` |
| `src/modules/notifications/ereignisse.js` | 807 | ``${titel \|\| "Aufgabe"} — deine Organisation wurde akzeptiert. Bitte fristgerecht erledigen.`` |
| `src/modules/notifications/repository.js` | 716 | ``[notif] unbekannter Empfänger „${an}" — diese Nachricht erreicht NIEMANDEN`` |
| `src/modules/projekte/logic.js` | 317 | ``Funktion ${code} ist nicht im Soll vereinbart`` |
| `src/modules/projekte/logic.js` | 334 | ``${name} ist nicht im Soll vereinbart`` |
| `src/modules/projekte/logic.js` | 343 | ``${a.datum \|\| "?"} · ${a.baustelle} · ${a.name} — Ausfallschicht ${a.bezahlt ? "bezahlt" : "unbezahl` |
| `src/modules/projekte/nachtrag.js` | 109 | ``${extra.length} Leistung(en)`` |
| `src/modules/projekte/nachtrag.js` | 155 | ``von „${NACHTRAG_STATUS_WORT[von]}“ direkt nach „${NACHTRAG_STATUS_WORT[nach]}“ ist nicht vorgesehen` |
| `src/modules/projekte/nachtrag.js` | 240 | `` — bis ${euro(R2(margeMoeglichCt / 100))}, wenn ${euro(R2(erloesMoeglichCt / 100))} offene Erlöse k` |
| `src/modules/projekte/nachtrag.js` | 245 | ``${euro(R2(nachtragOffenCt / 100))} Nachträge sind noch nicht genehmigt — sie zählen erst mit dem Ja` |
| `src/modules/projekte/nachtrag.js` | 284 | ``Vom Kunden genehmigt, seit ${tage} Tagen nicht abgerechnet`` |
| `src/modules/projekte/nachtrag.js` | 291 | ``, ${euro(R2(offenCt / 100))} noch offen`` |
| `src/modules/statistik/components/StatistikBereich.jsx` | 535 | ``DATEV_Buchungen_${res.ankerKey}.csv`` |
| `src/modules/statistik/entscheidungen.js` | 83 | ``Entscheidung nötig: ${e.baustelle}`` |
| `src/modules/statistik/hooks.js` | 82 | ``Kfz-Versicherung ${f?.kennzeichen \|\| v.kennzeichen \|\| ""}`` |
| `src/modules/statistik/logic.js` | 304 | ``A-Nr. ${clean(kp.zielAnr)} — keine Baustelle gefunden`` |
| `src/modules/statistik/logic.js` | 1040 | ``Kein Erlös zugeordnet — Rechnung dieser Baustelle zuordnen (deckt bis ${eurStr(row.kosten)}).`` |
| `src/modules/statistik/logic.js` | 1049 | ``${p.label} liegt ${p.abweichungProz != null ? p.abweichungProz + " % " : ""}über dem Median (${eurS` |
| `src/modules/statistik/logic.js` | 1058 | ``Pauschal-Umlage (${eurStr(row.pauschalUmlage)}) macht ${Math.round((row.pauschalUmlage / (row.koste` |
| `src/modules/statistik/logic.js` | 1067 | ``Marge nur ${row.marge} % — unter der üblichen Zielmarge; Kostenposten oder Preis überprüfen.`` |
| `src/modules/statistik/logic.js` | 1164 | ``Aufteilung: die Prozente ergeben ${summe} % — sie müssen 100 % ergeben`` |
| `src/modules/statistik/sammler.js` | 220 | ``Schulung: ${clean(s.thema) \|\| "—"}`` |
| `src/modules/statistik/wirtschaft.js` | 257 | ``Erlöse: ${euro(erloesOffen)} nicht gesichert${erloesGruende.length ? " — " + erloesGruende.join(", ` |
| `src/modules/statistik/wirtschaft.js` | 420 | ``${r.baustelle} ist rot — und ohne offene Entscheidung (Regel 13).`` |
| `src/modules/statistik/wirtschaft.js` | 423 | ``${r.baustelle}: ${euro(r.erloesOffen)} Erlöse noch nicht gesichert.`` |
| `src/modules/statistik/wirtschaft.js` | 430 | ``${euro(nichtZugeordnet)} Kosten sind keiner Baustelle zugeordnet — sie verschwinden nicht, sie wart` |
| `src/modules/statistik/wirtschaft.js` | 459 | ``Verwaltung (${R.verwaltungMethode === "prozent_erloes" ? wert + " % vom Erlös"         : R.verwaltu` |
| `src/modules/todo/components/TodoEcke.jsx` | 128 | ``Tankbeleg-Differenz auffällig${a.mitarbeiter ? ": " + (a.mitarbeiter \|\| a.name) : ""}`` |
| `src/modules/todo/logic.js` | 235 | ``LN zuordnen: ${x.baustelle \|\| "Baustelle"}`` |
| `src/modules/todo/logic.js` | 249 | ``Tankbeleg fehlt${x.mitarbeiter ? ": " + x.mitarbeiter : ""}`` |
| `src/modules/todo/logic.js` | 264 | ``${x.typ \|\| "Voraussetzungs-Dokument"} ${ex ? "ist abgelaufen — Mitarbeiter nicht planbar." : `` |
| `src/modules/todo/logic.js` | 279 | ``Rechnung fehlt: ${x.baustelle \|\| "Baustelle"}`` |
| `src/modules/todo/logic.js` | 332 | ``${anzahlUnbest} Schicht(en) nicht bestätigt — nachfassen`` |
| `src/modules/unterkunft/logic.js` | 288 | ``${u.name}: Baustelle „${u.baustelle}" ist nicht mehr im Plan`` |
| `src/modules/unterkunft/logic.js` | 1165 | ``${b.kapazitaet} Plätze · ${b.geplant} geplant, noch niemand eingezogen`` |
| `src/modules/unterkunft/logic.js` | 1216 | `` — ${koepfe} Mitarbeiter passen in ${z.u.name}`` |
| `src/modules/unterkunft/logic.js` | 1256 | ``${u.name}: wird nach dem ${bedarfsEnde} voraussichtlich nicht mehr gebraucht`` |
| `src/modules/unterkunft/repository.js` | 478 | ``${b.name \|\| "—"}: ${wo} — ${zeitraum}. Diese Person wurde NICHT benachrichtigt.`` |
| `src/modules/unterkunft/repository.js` | 241 | ``${b.von}→${b.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 241 | ``${nb.von}→${nb.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 272 | ``${b.von}→${b.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 272 | ``${b.von}→${b.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 554 | ``${z.geplant} Mitarbeiter geplant, ${z.von} → ${z.bis \|\| "offen"}.`` |
| `src/modules/unterkunft/repository.js` | 573 | ``${z.geplant}/${z.tatsaechlich} · ${z.von}→${z.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 574 | ``${nz.geplant}/${nz.tatsaechlich} · ${nz.von}→${nz.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 645 | ``${euro(v.betrag)} · ${v.von}→${v.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 646 | ``${euro(nv.betrag)} · ${nv.von}→${nv.bis \|\| "offen"}`` |
| `src/modules/unterkunft/repository.js` | 668 | ``${vertragBezeichnung(v, haus)}: beendet zum ${ende}.`` |
| `src/modules/verwaltung/repository.js` | 922 | ``PSA-Bestellung: ${artikelName}${b.menge ? " ×" + b.menge : ""}`` |
| `src/modules/verwaltung/repository.js` | 922 | ``PSA-Bestellung: ${neu.artikelName \|\| "PSA"}${neu.menge ? " ×" + neu.menge : ""}`` |
| `src/legacy/App.jsx` | 1018 | ``✓ Einsatzplanung entfernt · ${plan.refs.length} Baustellenkasten vollständig bereinigt`` |
| `src/legacy/App.jsx` | 1603 | ``Diese Schicht ist bereits auf ${verdikt.wer} abgerechnet — ein Tausch würde nichts mehr ändern`` |
| `src/legacy/App.jsx` | 1631 | ``Schichttausch: übernommen von ${a.name\|\|"—"}${zusage}`` |
| `src/legacy/App.jsx` | 1950 | ``🎂 Heute hat ${m.name} Geburtstag (${age}) — die App gratuliert automatisch in seiner Sprache.`` |
| `src/legacy/App.jsx` | 1999 | ``Abweichung größer als ±${data.stammdaten.istToleranz\|\|15} Min — bitte prüfen. Bestätigte Ist-Zeiten` |
| `src/legacy/App.jsx` | 2469 | ``${r.faelle.length} bestätigte Zuweisung(en) wegen Abwesenheit auf „pendeln" gesetzt — Einsatzleitun` |
| `src/legacy/App.jsx` | 4002 | ``0 0 0 1px ${HAUS_FARBE.fehlt}55`` |
| `src/legacy/App.jsx` | 4660 | ``${f.baustelle\|\|""} · ${f.datum\|\|""} (${(v.betroffene\|\|[]).length})`` |
| `src/legacy/App.jsx` | 5261 | ``Bestätigung von ${name} zurückgenommen`` |
| `src/legacy/App.jsx` | 5283 | ``Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`` |
| `src/legacy/App.jsx` | 5293 | ``Erinnerung an ${add.length} MA gesendet`` |
| `src/legacy/App.jsx` | 5540 | ``❌ ${ttFor(L,"Dein Antrag wurde abgelehnt")} · ${a.von\|\|""}${a.bis&&a.bis!==a.von?" → "+a.bis:""}${g` |
| `src/legacy/App.jsx` | 5283 | ``Broadcast an ${mas.length} Mitarbeiter gesendet`` |
| `src/legacy/App.jsx` | 5793 | ``Mitteilung (${TOPICS[topic]}) an den Mitarbeiter …`` |
| `src/legacy/App.jsx` | 6088 | ``✅ ${ttFor(L,"Dein Leistungsnachweis wurde geprüft und akzeptiert")} · ${wo} — ${ttFor(L,"danke!")}`` |
| `src/legacy/App.jsx` | 6089 | ``❌ ${ttFor(L,"Dein Leistungsnachweis wurde abgelehnt")} · ${wo}${motiv?`` |
| `src/legacy/App.jsx` | 6089 | ``:""} — ${ttFor(L,"bitte neu hochladen.")}`` |
| `src/legacy/App.jsx` | 6101 | ``📄 LN fehlt: ${title} · ${dd?dateLabel(dd):""} — bitte den Leistungsnachweis in der App hochladen od` |
| `src/legacy/App.jsx` | 6102 | ``Nachricht an ${sakName\|\|add.length+" Teammitglieder"} gesendet`` |
| `src/legacy/App.jsx` | 6187 | ``${add.length} Erinnerung(en) gesendet`` |
| `src/legacy/App.jsx` | 6508 | ``*JOSAN-BAHNBETRIEB · Kraftstoff-Bericht KW ${String(kw).padStart(2,"0")}*\n_${wt}_\n\n🚗 Auto-Einsät` |
| `src/legacy/App.jsx` | 6508 | ``*JOSAN-BAHNBETRIEB · Kraftstoff-Bericht ${monthLabel(mk)}*\n\n`` |
| `src/legacy/App.jsx` | 6517 | ``KW ${r.monday?String(isoWeek(r.monday)).padStart(2,"0"):"?"} · noch nicht berechnet\n`` |
| `src/legacy/App.jsx` | 6540 | ``Voraussichtlicher Kraftstoff dieser Woche aus den geplanten „mit Auto“-Schichten × Ø-Verbrauch je A` |
| `src/legacy/App.jsx` | 6550 | ``Je Woche einmal „berechnen“ (Straßenroute, Hin & Rück) — Ergebnis bleibt gespeichert. Anomalie-Mark` |
| `src/legacy/App.jsx` | 6636 | ``Material-Mitteilung an ${add.length} MA (${DAYS_S[+md]}) gesendet`` |
| `src/legacy/App.jsx` | 7602 | ``Aktive Regeln: ${zuNames.join(" · ")\|\|"keine"} — einstellbar im Tab „Zuschläge & Feiertage“.`` |
| `src/legacy/App.jsx` | 7673 | ``Rechnung ${clean(m.nr)} ist storniert — kann nicht erfasst werden`` |
| `src/legacy/App.jsx` | 7918 | ``Register geladen: ${rows.length} Rechnungen (vorher ${alt}) · Eingegangen netto gesamt ${euro(rows.` |
| `src/legacy/App.jsx` | 7938 | ``Vorjahresmonat: ${euro(vorjahr.ein)} eingegangen (${vorjahr.n} Rechnungen) → ${sum.ein>=vorjahr.ein` |
| `src/legacy/App.jsx` | 7939 | ``Geleistet: ${sum.h.toFixed(1)} Netto-Stunden · Lohn inkl. Zuschläge ${euro(sum.lohn)} · Kraftstoff ` |
| `src/legacy/App.jsx` | 7941 | ``VERLUSTBAUSTELLE: ${flopB[0]} (${euro(flopB[1].gewinn)}) — prüfen.\n`` |
| `src/legacy/App.jsx` | 7943 | ``\nStand: ${new Date().toLocaleDateString(activeLocale())} · Quelle: Einsatzplanung + Rechnungsausga` |
| `src/legacy/App.jsx` | 7990 | ``Rechnung ${clean(nr)} ist storniert — kann nicht zugeordnet werden`` |
| `src/legacy/App.jsx` | 8125 | ``Rechnung ${kastenNr} ist im Rechnungsausgang STORNIERT (${kastenStorno.status}) — sie darf dieser B` |
| `src/legacy/App.jsx` | 8126 | ``${manuStorno.length} manuell erfasste Rechnung(en) sind inzwischen storniert (${manuStorno.map(m=>m` |
| `src/legacy/App.jsx` | 7988 | ``Rechnungs-Nr. ${v} am Kasten gespeichert`` |
| `src/legacy/App.jsx` | 7730 | ``Rechnung ${v0.nr} zugeordnet${n>0?`` |
| `src/legacy/App.jsx` | 8236 | ``Selbstkosten €/h = (Lohn + Kraftstoff + Pauschalen + Ausgaben) ÷ Stunden — automatisch. Ziel = Selb` |
| `src/legacy/App.jsx` | 8265 | ``Nur eine Hilfe, keine Ansicht: Diese Datenbank zeigt nichts von selbst an. Sie antwortet ausschließ` |
| `src/legacy/App.jsx` | 9658 | ``Josan_Schichten_${slug(name)}.ics`` |
| `src/legacy/App.jsx` | 10091 | ``Mitteilung (${TOPICS[dtopic]}) an die Disposition …`` |
| `src/lib/woche.js` | 764 | ``BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${i}@josan\r\nDTSTAMP:${icsStamp(new Date())}\r\nDTSTART:${` |
| `src/lib/woche.js` | 764 | ``BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${i}@josan\r\nDTSTAMP:${icsStamp(new Date())}\r\nDTSTART:${` |

