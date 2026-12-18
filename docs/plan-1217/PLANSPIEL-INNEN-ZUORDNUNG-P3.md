# PLANSPIEL-3 — correspondance élément → intérieur (LOT 9, généré)

Généré par `scripts/planspiel-1218/p3_zuordnung.py` à partir du classement de `scripts/planspiel-1218/inventar.py` (PLANSPIEL-2). Ne pas éditer à la main.
Fichier lu par l'hôte : `src/modules/planspiel1215/lesen/innen/zuordnungP3.gen.json`.

| Intérieur | éléments servis | kein Inneres |
|---|---|---|
| antraege | 16 | 3 |
| baustelle | 15 | 0 |
| berichte | 48 | 0 |
| fahrgemeinschaft | 10 | 0 |
| kommunikation | 12 | 0 |
| mitarbeiter | 4 | 0 |
| profil | 182 | 1 |
| projekte | 39 | 0 |
| qm | 52 | 3 |
| unterkunft | 18 | 0 |
| verwaltung | 35 | 0 |
| wochenplan | 84 | 0 |

## Élément par élément

| Élément | Intérieur | Ancre | Filtre / ziel | Remarque |
|---|---|---|---|---|
| `abl.abwesenheit_ersatz` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `abl.altfall_klaerung` | verwaltung | ablaeufe | {"element": "abl.altfall_klaerung"} |  |
| `abl.arbeitsunfall` | qm | ablaeufe | {"element": "abl.arbeitsunfall"} |  |
| `abl.audit_probe` | qm | ablaeufe | {"element": "abl.audit_probe"} |  |
| `abl.auslagen` | antraege | ablaeufe | {"element": "abl.auslagen"} |  |
| `abl.ausschreibung_angebot` | projekte | ablaeufe | {"element": "abl.ausschreibung_angebot"} |  |
| `abl.austritt` | verwaltung | ablaeufe | {"element": "abl.austritt"} |  |
| `abl.baustellenende` | baustelle | ablaeufe | {"element": "abl.baustellenende"} |  |
| `abl.fahrgemeinschaft_ausfall` | fahrgemeinschaft | ablaeufe | {"element": "abl.fahrgemeinschaft_ausfall"} |  |
| `abl.ln_anforderung` | berichte | ablaeufe | {"element": "abl.ln_anforderung"} |  |
| `abl.mitarbeitergespraech` | antraege | ablaeufe | {"element": "abl.mitarbeitergespraech"} |  |
| `abl.nachtrag` | projekte | ablaeufe | {"element": "abl.nachtrag"} |  |
| `abl.nachweis_ablauf` | verwaltung | ablaeufe | {"element": "abl.nachweis_ablauf"} |  |
| `abl.neue_baustelle` | projekte | ablaeufe | {"element": "abl.neue_baustelle"} |  |
| `abl.neueinstellung` | verwaltung | ablaeufe | {"element": "abl.neueinstellung"} |  |
| `abl.nichtkonformitaet` | qm | ablaeufe | {"element": "abl.nichtkonformitaet"} |  |
| `abl.problem_baustelle` | baustelle | ablaeufe | {"element": "abl.problem_baustelle"} |  |
| `abl.projekt_controlling` | projekte | ablaeufe | {"element": "abl.projekt_controlling"} |  |
| `abl.projekt_wochenstatus` | projekte | ablaeufe | {"element": "abl.projekt_wochenstatus"} |  |
| `abl.qm_jahresbewertung` | qm | ablaeufe | {"element": "abl.qm_jahresbewertung"} |  |
| `abl.qualitaet_baustelle` | qm | ablaeufe | {"element": "abl.qualitaet_baustelle"} |  |
| `abl.schicht_tausch` | antraege | ablaeufe | {"element": "abl.schicht_tausch"} |  |
| `abl.sicherungsplan` | qm | ablaeufe | {"element": "abl.sicherungsplan"} |  |
| `abl.unterkunft` | unterkunft | ablaeufe | {"element": "abl.unterkunft"} |  |
| `abl.unterkunft_auszug` | unterkunft | ablaeufe | {"element": "abl.unterkunft_auszug"} |  |
| `abl.unterkunft_einzug` | unterkunft | ablaeufe | {"element": "abl.unterkunft_einzug"} |  |
| `abl.unterkunft_problem` | unterkunft | ablaeufe | {"element": "abl.unterkunft_problem"} |  |
| `abl.unterweisung_schulung` | qm | ablaeufe | {"element": "abl.unterweisung_schulung"} |  |
| `abl.urlaub_antrag` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `abl.vorschuss` | — | — | — | kein Inneres (Lohn) |
| `abl.wochenplan_bestaetigung` | wochenplan | ablaeufe | {"element": "abl.wochenplan_bestaetigung"} |  |
| `ap.komm` | kommunikation | objekte | {"art": "faden"} |  |
| `ap.ln` | berichte | stand |  |  |
| `ap.plan` | wochenplan | stand |  |  |
| `as.J11` | wochenplan | stand |  |  |
| `as.J12` | projekte | stand |  |  |
| `as.J22` | kommunikation | objekte | {"art": "faden"} |  |
| `as.J25` | berichte | stand |  |  |
| `as.K3` | projekte | stand |  |  |
| `as.KS2` | wochenplan | stand |  |  |
| `as.LN2` | verwaltung | stand |  |  |
| `as.N10` | kommunikation | objekte | {"art": "faden"} |  |
| `as.N12` | berichte | stand |  |  |
| `as.N14` | wochenplan | stand |  |  |
| `as.P11` | wochenplan | stand |  |  |
| `as.P13` | wochenplan | stand |  |  |
| `as.P14` | wochenplan | stand |  |  |
| `as.P4` | wochenplan | stand |  |  |
| `as.P7` | wochenplan | stand |  |  |
| `as.P8` | wochenplan | stand |  |  |
| `as.PJ1` | projekte | stand |  |  |
| `as.PJ3` | projekte | stand |  |  |
| `as.PJ5` | projekte | stand |  |  |
| `as.PR1` | qm | stand |  |  |
| `as.PR3` | wochenplan | stand |  |  |
| `as.S11` | qm | stand |  |  |
| `as.S12` | projekte | stand |  |  |
| `as.T10` | verwaltung | stand |  |  |
| `as.T11` | kommunikation | objekte | {"art": "faden"} |  |
| `as.T9` | wochenplan | stand |  |  |
| `as.U2` | wochenplan | stand |  |  |
| `as.U4` | unterkunft | stand |  |  |
| `as.VW2` | verwaltung | stand |  |  |
| `as.VW4` | qm | stand |  |  |
| `as.VW5` | qm | stand |  |  |
| `as.VW6` | qm | stand |  |  |
| `as.Z14` | qm | stand |  |  |
| `as.Z22` | wochenplan | stand |  |  |
| `as.Z25` | kommunikation | objekte | {"art": "faden"} |  |
| `as.Z30` | wochenplan | stand |  |  |
| `audit.a` | qm | stand |  |  |
| `audit.b` | qm | stand |  |  |
| `auf.ln_ausgang.1` | berichte | stand |  |  |
| `auf.ln_ausgang.2` | berichte | stand |  |  |
| `auf.ln_ausgang.3` | berichte | stand |  |  |
| `auf.qm.1` | qm | stand |  |  |
| `auf.rechnung_unterkunft.1` | unterkunft | stand |  |  |
| `auf.sicherung.1` | qm | stand |  |  |
| `auf.verwaltung.1` | verwaltung | stand |  |  |
| `bed.einweisung` | qm | stand |  |  |
| `bed.fahrt` | fahrgemeinschaft | stand |  |  |
| `bed.gleis` | wochenplan | stand |  |  |
| `bed.person_regel` | verwaltung | stand |  |  |
| `bed.unterkunft` | unterkunft | stand |  |  |
| `ber.1` | wochenplan | stand |  |  |
| `ber.3` | projekte | stand |  |  |
| `ber.6` | verwaltung | stand |  |  |
| `ber.7` | kommunikation | objekte | {"art": "faden"} |  |
| `bs.A` | baustelle | objekte | Baustelle A | die Baustelle, die die Stadt an dieser Stelle zeigt |
| `bs.B` | baustelle | objekte | Baustelle B | die Baustelle, die die Stadt an dieser Stelle zeigt |
| `bs.C` | baustelle | objekte | Baustelle C | die Baustelle, die die Stadt an dieser Stelle zeigt |
| `dossier.arbeitsunfall` | qm | ablaeufe | {"element": "dossier.arbeitsunfall"} |  |
| `dossier.ln_anforderung` | berichte | ablaeufe | {"element": "dossier.ln_anforderung"} |  |
| `dossier.neue_baustelle` | projekte | ablaeufe | {"element": "dossier.neue_baustelle"} |  |
| `dossier.urlaub_antrag` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `dossier.wochenplan_bestaetigung` | wochenplan | ablaeufe | {"element": "dossier.wochenplan_bestaetigung"} |  |
| `ev.auftrag` | projekte | stand |  |  |
| `ev.baustellenende` | baustelle | objekte |  | die Baustelle des Elements |
| `ev.ln_abgelehnt` | berichte | stand |  |  |
| `ev.planaenderung` | wochenplan | stand |  |  |
| `ev.unfall` | qm | stand |  |  |
| `fn.ausschreibung_qm` | projekte | stand |  |  |
| `fn.ln_ausgang` | berichte | stand |  |  |
| `fn.projekt_altlasten_steuer` | projekte | stand |  |  |
| `fn.qm` | qm | stand |  |  |
| `fn.rechnung_unterkunft` | unterkunft | stand |  |  |
| `fn.sicherung` | qm | stand |  |  |
| `fn.verwaltung` | verwaltung | stand |  |  |
| `frist.vorlauf.person_regel` | verwaltung | stand |  |  |
| `g1` | projekte | objekte | {"art": "projekt"} |  |
| `g2` | wochenplan | objekte | {"art": "schicht"} |  |
| `g3` | wochenplan | objekte | {"art": "schicht"} |  |
| `g4` | berichte | objekte | {"art": "ln"} |  |
| `g5` | berichte | objekte | {"art": "ln"} |  |
| `g5.lnfakten` | berichte | objekte | {"art": "ln"} |  |
| `g5.s1` | berichte | objekte | {"art": "ln"} |  |
| `g5.s2` | berichte | objekte | {"art": "ln"} |  |
| `g5.s3` | berichte | objekte | {"art": "ln"} |  |
| `g5.s4` | berichte | objekte | {"art": "ln"} |  |
| `g5.s5` | berichte | objekte | {"art": "ln"} |  |
| `g5.s6` | berichte | objekte | {"art": "ln"} |  |
| `g5.s7` | berichte | objekte | {"art": "ln"} |  |
| `g5.s8` | berichte | objekte | {"art": "ln"} |  |
| `g5.s9` | berichte | objekte | {"art": "ln"} |  |
| `gewicht.einsatzleiter` | profil | stand | einsatzleiter |  |
| `gewicht.fahrgemeinschaft` | profil | stand | fahrgemeinschaft |  |
| `gewicht.fuhrpark` | profil | stand | fuhrpark |  |
| `gewicht.kraftstoff` | profil | stand | kraftstoff |  |
| `gewicht.lnb` | profil | stand | lnb |  |
| `gewicht.master` | profil | stand | master |  |
| `gewicht.material` | profil | stand | material |  |
| `gewicht.projektmanager` | profil | stand | projektmanager |  |
| `gewicht.qm` | profil | stand | qm |  |
| `gewicht.statistiker` | profil | stand | statistiker |  |
| `gewicht.unterkunft` | profil | stand | unterkunft |  |
| `gewicht.verwaltung` | profil | stand | verwaltung |  |
| `hand.7b889101aa` | wochenplan | stand |  |  |
| `hand.95d0a1f080` | projekte | stand |  |  |
| `hand.b1feaac1e1` | unterkunft | stand |  |  |
| `hand.e73f5c47b3` | projekte | stand |  |  |
| `hebel.chefin.1` | profil | gesten | chefin |  |
| `hebel.chefin.2` | profil | gesten | chefin |  |
| `hebel.chefin.3` | profil | gesten | chefin |  |
| `hebel.chefin.4` | profil | gesten | chefin |  |
| `hebel.chefin.5` | profil | gesten | chefin |  |
| `hebel.chefin.6` | profil | gesten | chefin |  |
| `hebel.chefin.7` | profil | gesten | chefin |  |
| `hebel.einsatzleiter.1` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.10` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.2` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.3` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.4` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.5` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.6` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.7` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.8` | profil | gesten | einsatzleiter |  |
| `hebel.einsatzleiter.9` | profil | gesten | einsatzleiter |  |
| `hebel.fahrgemeinschaft.1` | profil | gesten | fahrgemeinschaft |  |
| `hebel.fahrgemeinschaft.2` | profil | gesten | fahrgemeinschaft |  |
| `hebel.fahrgemeinschaft.3` | profil | gesten | fahrgemeinschaft |  |
| `hebel.fuhrpark.1` | profil | gesten | fuhrpark |  |
| `hebel.fuhrpark.2` | profil | gesten | fuhrpark |  |
| `hebel.fuhrpark.3` | profil | gesten | fuhrpark |  |
| `hebel.fuhrpark.4` | profil | gesten | fuhrpark |  |
| `hebel.kraftstoff.1` | profil | gesten | kraftstoff |  |
| `hebel.kraftstoff.2` | profil | gesten | kraftstoff |  |
| `hebel.kraftstoff.3` | profil | gesten | kraftstoff |  |
| `hebel.kraftstoff.4` | profil | gesten | kraftstoff |  |
| `hebel.lnb.1` | profil | gesten | lnb |  |
| `hebel.lnb.2` | profil | gesten | lnb |  |
| `hebel.lnb.3` | profil | gesten | lnb |  |
| `hebel.lnb.4` | profil | gesten | lnb |  |
| `hebel.master.1` | profil | gesten | master |  |
| `hebel.master.2` | profil | gesten | master |  |
| `hebel.master.3` | profil | gesten | master |  |
| `hebel.master.4` | profil | gesten | master |  |
| `hebel.material.1` | profil | gesten | material |  |
| `hebel.material.2` | profil | gesten | material |  |
| `hebel.material.3` | profil | gesten | material |  |
| `hebel.material.4` | profil | gesten | material |  |
| `hebel.projektmanager.1` | profil | gesten | projektmanager |  |
| `hebel.projektmanager.2` | profil | gesten | projektmanager |  |
| `hebel.projektmanager.3` | profil | gesten | projektmanager |  |
| `hebel.qm.1` | profil | gesten | qm |  |
| `hebel.qm.2` | profil | gesten | qm |  |
| `hebel.qm.3` | profil | gesten | qm |  |
| `hebel.qm.4` | profil | gesten | qm |  |
| `hebel.qm.5` | profil | gesten | qm |  |
| `hebel.statistiker.1` | profil | gesten | statistiker |  |
| `hebel.statistiker.2` | profil | gesten | statistiker |  |
| `hebel.statistiker.3` | profil | gesten | statistiker |  |
| `hebel.teamleiter.1` | profil | gesten | teamleiter |  |
| `hebel.teamleiter.2` | profil | gesten | teamleiter |  |
| `hebel.teamleiter.3` | profil | gesten | teamleiter |  |
| `hebel.teamleiter.4` | profil | gesten | teamleiter |  |
| `hebel.teamleiter.5` | profil | gesten | teamleiter |  |
| `hebel.unterkunft.1` | profil | gesten | unterkunft |  |
| `hebel.unterkunft.2` | profil | gesten | unterkunft |  |
| `hebel.unterkunft.3` | profil | gesten | unterkunft |  |
| `hebel.unterkunft.4` | profil | gesten | unterkunft |  |
| `hebel.verwaltung.1` | profil | gesten | verwaltung |  |
| `hebel.verwaltung.2` | profil | gesten | verwaltung |  |
| `hebel.verwaltung.3` | profil | gesten | verwaltung |  |
| `hebel.verwaltung.4` | profil | gesten | verwaltung |  |
| `hebel.verwaltung.5` | profil | gesten | verwaltung |  |
| `karte.chefin` | profil | objekte | chefin |  |
| `karte.einsatzleiter` | profil | objekte | einsatzleiter |  |
| `karte.fahrgemeinschaft` | profil | objekte | fahrgemeinschaft |  |
| `karte.fuhrpark` | profil | objekte | fuhrpark |  |
| `karte.kraftstoff` | profil | objekte | kraftstoff |  |
| `karte.lnb` | profil | objekte | lnb |  |
| `karte.master` | profil | objekte | master |  |
| `karte.material` | profil | objekte | material |  |
| `karte.projektmanager` | profil | objekte | projektmanager |  |
| `karte.qm` | profil | objekte | qm |  |
| `karte.statistiker` | profil | objekte | statistiker |  |
| `karte.teamleiter` | profil | objekte | teamleiter |  |
| `karte.unterkunft` | profil | objekte | unterkunft |  |
| `karte.verwaltung` | profil | objekte | verwaltung |  |
| `kat.dom.kommunikation` | kommunikation | objekte | {"art": "faden"} |  |
| `kat.dom.planung` | wochenplan | stand |  |  |
| `kette.abwesenheit` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.abwesenheit.1` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.abwesenheit.2` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.abwesenheit.3` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.abwesenheit.4` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.abwesenheit.5` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.abwesenheit.6` | wochenplan | objekte | {"art": "schicht", "zustand": "luecke"} | nur der Zustand « abwesend », nie der Grund |
| `kette.audit_probe` | qm | ablaeufe | {"element": "kette.audit_probe"} |  |
| `kette.audit_probe.1` | qm | ablaeufe | {"element": "kette.audit_probe.1"} |  |
| `kette.audit_probe.2` | qm | ablaeufe | {"element": "kette.audit_probe.2"} |  |
| `kette.audit_probe.3` | qm | ablaeufe | {"element": "kette.audit_probe.3"} |  |
| `kette.audit_probe.4` | qm | ablaeufe | {"element": "kette.audit_probe.4"} |  |
| `kette.baustellenende` | baustelle | ablaeufe | {"element": "kette.baustellenende"} |  |
| `kette.baustellenende.1` | baustelle | ablaeufe | {"element": "kette.baustellenende.1"} |  |
| `kette.baustellenende.2` | baustelle | ablaeufe | {"element": "kette.baustellenende.2"} |  |
| `kette.baustellenende.3` | baustelle | ablaeufe | {"element": "kette.baustellenende.3"} |  |
| `kette.baustellenende.4` | baustelle | ablaeufe | {"element": "kette.baustellenende.4"} |  |
| `kette.baustellenende.5` | baustelle | ablaeufe | {"element": "kette.baustellenende.5"} |  |
| `kette.erneuerung_nachweis` | verwaltung | ablaeufe | {"element": "kette.erneuerung_nachweis"} |  |
| `kette.erneuerung_nachweis.1` | verwaltung | ablaeufe | {"element": "kette.erneuerung_nachweis.1"} |  |
| `kette.erneuerung_nachweis.2` | verwaltung | ablaeufe | {"element": "kette.erneuerung_nachweis.2"} |  |
| `kette.ersatz_schichten` | wochenplan | ablaeufe | {"element": "kette.ersatz_schichten"} |  |
| `kette.ersatz_schichten.1` | wochenplan | ablaeufe | {"element": "kette.ersatz_schichten.1"} |  |
| `kette.ersatz_schichten.2` | wochenplan | ablaeufe | {"element": "kette.ersatz_schichten.2"} |  |
| `kette.neuer_auftrag` | projekte | ablaeufe | {"element": "kette.neuer_auftrag"} |  |
| `kette.neuer_auftrag.1` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.1"} |  |
| `kette.neuer_auftrag.2` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.2"} |  |
| `kette.neuer_auftrag.3` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.3"} |  |
| `kette.neuer_auftrag.4` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.4"} |  |
| `kette.neuer_auftrag.5` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.5"} |  |
| `kette.neuer_auftrag.6` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.6"} |  |
| `lv` | projekte | objekte | {"art": "projekt"} | LV : Verbrauch nicht gelesen, Projekt und Schichten der Woche |
| `ma.band` | mitarbeiter | objekte |  | der Mitarbeiter, den man öffnet (selbst = « Du ») |
| `matrix.chefin` | profil | stand | chefin |  |
| `matrix.einsatzleiter` | profil | stand | einsatzleiter |  |
| `matrix.fahrgemeinschaft` | profil | stand | fahrgemeinschaft |  |
| `matrix.fuhrpark` | profil | stand | fuhrpark |  |
| `matrix.kraftstoff` | profil | stand | kraftstoff |  |
| `matrix.lnb` | profil | stand | lnb |  |
| `matrix.master` | profil | stand | master |  |
| `matrix.material` | profil | stand | material |  |
| `matrix.projektmanager` | profil | stand | projektmanager |  |
| `matrix.qm` | profil | stand | qm |  |
| `matrix.statistiker` | profil | stand | statistiker |  |
| `matrix.teamleiter` | profil | stand | teamleiter |  |
| `matrix.unterkunft` | profil | stand | unterkunft |  |
| `matrix.verwaltung` | profil | stand | verwaltung |  |
| `mod.abwesenheiten` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `mod.antr` | antraege | objekte | {"ansicht": "antr"} |  |
| `mod.auditmappe` | qm | objekte | {"ansicht": "auditmappe"} |  |
| `mod.berichte` | berichte | objekte | {"ansicht": "berichte"} |  |
| `mod.bestaetigungen` | wochenplan | objekte | {"ansicht": "bestaetigungen"} |  |
| `mod.dokumentation` | verwaltung | objekte | {"ansicht": "dokumentation"} |  |
| `mod.dokumente` | verwaltung | objekte | {"ansicht": "dokumente"} |  |
| `mod.durchfuehrung` | berichte | objekte | {"ansicht": "durchfuehrung"} |  |
| `mod.fahrgemeinschaft` | fahrgemeinschaft | objekte | {"ansicht": "fahrgemeinschaft"} |  |
| `mod.konto` | verwaltung | objekte | {"ansicht": "konto"} |  |
| `mod.ln` | berichte | objekte | {"ansicht": "ln"} |  |
| `mod.medizinisch` | — | — | — | kein Inneres (Gesundheitsdaten) |
| `mod.mein_zwilling` | mitarbeiter | objekte | {"ansicht": "mein_zwilling"} |  |
| `mod.msgs` | kommunikation | objekte | {"ansicht": "msgs"} |  |
| `mod.notation` | — | — | — | kein Inneres (keine Bewertung von Personen) |
| `mod.plan` | wochenplan | objekte | {"ansicht": "plan"} |  |
| `mod.postfach` | verwaltung | objekte | {"ansicht": "postfach"} |  |
| `mod.projekte` | projekte | objekte | {"ansicht": "projekte"} |  |
| `mod.qmcockpit` | qm | objekte | {"ansicht": "qmcockpit"} |  |
| `mod.schulungen` | qm | objekte | {"ansicht": "schulungen"} |  |
| `mod.speicher` | verwaltung | objekte | {"ansicht": "speicher"} |  |
| `mod.stamm` | verwaltung | objekte | {"ansicht": "stamm"} |  |
| `mod.tagesbericht` | berichte | objekte | {"ansicht": "tagesbericht"} |  |
| `mod.tagesbericht_stand` | berichte | objekte | {"ansicht": "tagesbericht_stand"} |  |
| `mod.tagesberichte_team` | berichte | objekte | {"ansicht": "tagesberichte_team"} |  |
| `mod.unbest` | wochenplan | objekte | {"ansicht": "unbest"} |  |
| `mod.unterkunft` | unterkunft | objekte | {"ansicht": "unterkunft"} |  |
| `mod.urlaubverw` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `mod.wa` | wochenplan | objekte | {"ansicht": "wa"} |  |
| `mod.ziele` | qm | objekte | {"ansicht": "ziele"} |  |
| `netz.fahrplan` | wochenplan | stand |  |  |
| `org.stimme` | kommunikation | objekte | {"art": "faden"} |  |
| `ort.kanal` | kommunikation | objekte | {"art": "faden"} |  |
| `phase.audit` | qm | stand |  |  |
| `phase.planspiel` | wochenplan | stand |  |  |
| `plan.dinge` | wochenplan | stand |  |  |
| `plan.organisation` | wochenplan | stand |  |  |
| `plan.stunde` | wochenplan | stand |  |  |
| `prof.chefin` | profil | stand | chefin |  |
| `prof.einsatzleiter` | profil | stand | einsatzleiter |  |
| `prof.fahrgemeinschaft` | profil | stand | fahrgemeinschaft |  |
| `prof.fuhrpark` | profil | stand | fuhrpark |  |
| `prof.kraftstoff` | profil | stand | kraftstoff |  |
| `prof.lnb` | profil | stand | lnb |  |
| `prof.lohn` | — | — | — | kein Inneres (Lohn) |
| `prof.master` | profil | stand | master |  |
| `prof.material` | profil | stand | material |  |
| `prof.mitarbeiter` | profil | stand | mitarbeiter |  |
| `prof.projektmanager` | profil | stand | projektmanager |  |
| `prof.qm` | profil | stand | qm |  |
| `prof.statistiker` | profil | stand | statistiker |  |
| `prof.teamleiter` | profil | stand | teamleiter |  |
| `prof.unterkunft` | profil | stand | unterkunft |  |
| `prof.verwaltung` | profil | stand | verwaltung |  |
| `regler.ziele` | qm | stand |  |  |
| `schicht` | wochenplan | stand |  |  |
| `sig.abwesenheit_offen` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `sig.anforderung_ueberfaellig_anschlaege` | berichte | signale | {"code": "anforderung_ueberfaellig_anschlaege"} |  |
| `sig.anforderung_ueberfaellig_bestaetigung` | wochenplan | signale | {"code": "anforderung_ueberfaellig_bestaetigung"} |  |
| `sig.anforderung_ueberfaellig_checkliste` | berichte | signale | {"code": "anforderung_ueberfaellig_checkliste"} |  |
| `sig.anforderung_ueberfaellig_ln` | berichte | signale | {"code": "anforderung_ueberfaellig_ln"} |  |
| `sig.anforderung_ueberfaellig_verfuegbarkeit` | wochenplan | signale | {"code": "anforderung_ueberfaellig_verfuegbarkeit"} |  |
| `sig.bericht_kritisch` | berichte | signale | {"code": "bericht_kritisch"} |  |
| `sig.dokument_auffaelligkeit` | verwaltung | signale | {"code": "dokument_auffaelligkeit"} |  |
| `sig.einweisung_fehlt` | qm | signale | {"code": "einweisung_fehlt"} |  |
| `sig.fahrt_nach_planaenderung` | fahrgemeinschaft | signale | {"code": "fahrt_nach_planaenderung"} |  |
| `sig.kontrolle_offen` | qm | signale | {"code": "kontrolle_offen"} |  |
| `sig.ln_abgelehnt` | berichte | signale | {"code": "ln_abgelehnt"} |  |
| `sig.ln_fehlt` | berichte | signale | {"code": "ln_fehlt"} |  |
| `sig.ln_freigabe_ohne_empfaenger` | berichte | signale | {"code": "ln_freigabe_ohne_empfaenger"} |  |
| `sig.ln_korrektur_angefordert` | berichte | signale | {"code": "ln_korrektur_angefordert"} |  |
| `sig.ln_ruecklauf_zu_pruefen` | berichte | signale | {"code": "ln_ruecklauf_zu_pruefen"} |  |
| `sig.ln_scan_ohne_zuordnung` | berichte | signale | {"code": "ln_scan_ohne_zuordnung"} |  |
| `sig.ln_unterschrift_fehlt` | berichte | signale | {"code": "ln_unterschrift_fehlt"} |  |
| `sig.ln_zuordnung_abweichung` | berichte | signale | {"code": "ln_zuordnung_abweichung"} |  |
| `sig.ma_nicht_planbar` | wochenplan | signale | {"code": "ma_nicht_planbar"} |  |
| `sig.nachweis_laeuft_ab` | verwaltung | signale | {"code": "nachweis_laeuft_ab"} |  |
| `sig.nk_bewertung_offen` | qm | signale | {"code": "nk_bewertung_offen"} |  |
| `sig.nk_frist_ueberschritten` | qm | signale | {"code": "nk_frist_ueberschritten"} |  |
| `sig.nk_wirksamkeit_offen` | qm | signale | {"code": "nk_wirksamkeit_offen"} |  |
| `sig.pflicht_vor_einsatz` | qm | signale | {"code": "pflicht_vor_einsatz"} |  |
| `sig.schicht_problem` | baustelle | signale | {"code": "schicht_problem"} |  |
| `sig.schicht_unbestaetigt` | wochenplan | signale | {"code": "schicht_unbestaetigt"} |  |
| `sig.tausch_offen` | antraege | signale | {"code": "tausch_offen"} |  |
| `sig.unterkunft_fehlt` | unterkunft | signale | {"code": "unterkunft_fehlt"} |  |
| `stoer.auftrag` | projekte | stand |  |  |
| `stoer.baustellenende` | baustelle | objekte |  | die Baustelle des Elements |
| `stoer.ln_abgelehnt` | berichte | stand |  |  |
| `stoer.planaenderung` | wochenplan | stand |  |  |
| `stoer.unfall` | qm | stand |  |  |
| `ter.aushang` | qm | stand |  |  |
| `ter.einreichen` | antraege | stand |  |  |
| `ter.fg` | fahrgemeinschaft | stand |  |  |
| `ter.heute` | mitarbeiter | objekte |  | der Mitarbeiter, den man öffnet (selbst = « Du ») |
| `ter.licht` | fahrgemeinschaft | stand |  |  |
| `ter.nachweise` | verwaltung | stand |  |  |
| `ter.punkte` | mitarbeiter | objekte |  | der Mitarbeiter, den man öffnet (selbst = « Du ») |
| `ter.unfall` | qm | stand |  |  |
| `uw.1` | wochenplan | stand |  |  |
| `uw.3` | antraege | stand |  |  |
| `uw.4` | fahrgemeinschaft | stand |  |  |
| `uw.5` | wochenplan | stand |  |  |
| `ver.chefin.teamleiter` | profil | objekte | chefin |  |
| `ver.einsatzleiter.teamleiter` | profil | objekte | einsatzleiter |  |
| `ver.fahrgemeinschaft.unterkunft` | profil | objekte | fahrgemeinschaft |  |
| `ver.fuhrpark.kraftstoff` | profil | objekte | fuhrpark |  |
| `ver.kraftstoff.fuhrpark` | profil | objekte | kraftstoff |  |
| `ver.lnb.projektmanager` | profil | objekte | lnb |  |
| `ver.master.chefin` | profil | objekte | master |  |
| `ver.material.fuhrpark` | profil | objekte | material |  |
| `ver.projektmanager.lnb` | profil | objekte | projektmanager |  |
| `ver.qm.verwaltung` | profil | objekte | qm |  |
| `ver.statistiker.projektmanager` | profil | objekte | statistiker |  |
| `ver.teamleiter.einsatzleiter` | profil | objekte | teamleiter |  |
| `ver.unterkunft.fahrgemeinschaft` | profil | objekte | unterkunft |  |
| `ver.verwaltung.qm` | profil | objekte | verwaltung |  |
| `verh.abwesenheit_ersatz` | wochenplan | stand |  | nur der Zustand « abwesend », nie der Grund |
| `verh.antr_tausch_vorschuss` | — | — | — | kein Inneres (Lohn) |
| `verh.arbeitsunfall_gf_alarm` | qm | stand |  |  |
| `verh.aushang_vor_schicht` | wochenplan | stand |  |  |
| `verh.berichte_ursachenkette` | berichte | stand |  |  |
| `verh.bestaetigung_akte_risiko` | wochenplan | stand |  |  |
| `verh.bestaetigung_erinnerung` | wochenplan | stand |  |  |
| `verh.bestaetigung_risiko` | wochenplan | stand |  |  |
| `verh.diagnose_vorhersage` | wochenplan | stand |  |  |
| `verh.dokumentation_leitfaeden` | verwaltung | stand |  |  |
| `verh.dokumentation_objekt` | verwaltung | stand |  |  |
| `verh.durchfuehrung_abgleich` | berichte | stand |  |  |
| `verh.fahrgemeinschaft_plan` | fahrgemeinschaft | stand |  |  |
| `verh.kontrolle_risiko` | qm | stand |  |  |
| `verh.kosten_je_baustelle_prognose` | baustelle | objekte |  | die Baustelle des Elements |
| `verh.ln_postfach_erwartet` | berichte | stand |  |  |
| `verh.ln_vorbereitet_geprueft` | berichte | stand |  |  |
| `verh.msgs_anfragen_wirkung` | kommunikation | objekte | {"art": "faden"} |  |
| `verh.nachweis_gegen_plan` | wochenplan | stand |  |  |
| `verh.notation_fakten` | — | — | — | kein Inneres (keine Bewertung von Personen) |
| `verh.plan_abdeckung` | wochenplan | stand |  |  |
| `verh.plan_ablauf` | wochenplan | stand |  |  |
| `verh.plan_auffaellig` | wochenplan | stand |  |  |
| `verh.plan_ersatz_wirkung` | wochenplan | stand |  |  |
| `verh.plan_wirkung_vor_speichern` | wochenplan | stand |  |  |
| `verh.projekte_huelle` | projekte | stand |  |  |
| `verh.projektierung_bedarf` | projekte | stand |  |  |
| `verh.speicher_rueckgaengig` | verwaltung | stand |  |  |
| `verh.stamm_nachweis_ein_austritt` | verwaltung | stand |  |  |
| `verh.tagesbericht_ist_checkin` | berichte | stand |  |  |
| `verh.unterkunft_plan` | unterkunft | stand |  |  |
| `verh.unterweisung_vor_schicht` | wochenplan | stand |  |  |
| `verh.urlaub_wirkung` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `verh.vorsorge_vor_schicht` | wochenplan | stand |  |  |
| `verh.zeitbefund_abgleich` | wochenplan | stand |  |  |
| `weiche.ausschreibung_qm` | projekte | stand |  |  |
| `weiche.ln_ausgang` | berichte | stand |  |  |
| `weiche.projekt_altlasten_steuer` | projekte | stand |  |  |
| `weiche.qm` | qm | stand |  |  |
| `weiche.rechnung_unterkunft` | unterkunft | stand |  |  |
| `weiche.sicherung` | qm | stand |  |  |
| `weiche.verwaltung` | verwaltung | stand |  |  |
| `wochenplan.zwilling` | wochenplan | stand |  |  |
| `ww.1061` | verwaltung | stand |  |  |
| `ww.1068` | wochenplan | stand |  |  |
| `ww.1079` | verwaltung | stand |  |  |
| `ww.1140` | unterkunft | stand |  |  |
| `ww.1145` | wochenplan | stand |  |  |
| `ww.1146` | wochenplan | stand |  |  |
| `ww.1207` | wochenplan | stand |  |  |
| `ww.1221` | wochenplan | stand |  |  |
| `ww.1241` | antraege | stand |  |  |
| `ww.1252` | — | — | — | kein Inneres (Lohn) |
| `ww.1301` | qm | stand |  |  |
| `ww.1305` | fahrgemeinschaft | stand |  |  |
| `ww.1306` | unterkunft | stand |  |  |
| `ww.1307` | unterkunft | stand |  |  |
| `ww.1310` | qm | stand |  |  |
| `ww.1312` | wochenplan | stand |  |  |
| `ww.1313` | projekte | stand |  |  |
| `ww.1314` | qm | stand |  |  |
| `ww.1318` | wochenplan | stand |  |  |
| `ww.1319` | unterkunft | stand |  |  |
| `ww.1343` | wochenplan | stand |  |  |
| `ww.1346` | wochenplan | stand |  |  |
| `ww.1348` | antraege | stand |  |  |
| `ww.1349` | verwaltung | stand |  |  |
| `ww.1354` | wochenplan | stand |  |  |
| `ww.1355` | projekte | stand |  |  |
| `ww.1361` | verwaltung | stand |  |  |
| `ww.14` | verwaltung | stand |  |  |
| `ww.16` | kommunikation | objekte | {"art": "faden"} |  |
| `ww.17` | qm | stand |  |  |
| `ww.18` | berichte | stand |  |  |
| `ww.20` | projekte | stand |  |  |
| `ww.22` | qm | stand |  |  |
| `ww.26` | unterkunft | stand |  |  |
| `ww.28` | verwaltung | stand |  |  |
| `ww.29` | qm | stand |  |  |
| `ww.35` | projekte | stand |  |  |
| `ww.50` | wochenplan | stand |  |  |
| `ww.51` | antraege | stand |  |  |
| `ww.52` | fahrgemeinschaft | stand |  |  |
| `ww.53` | wochenplan | stand |  |  |
| `zeit.v.projekt` | projekte | stand |  |  |
| `zeit.v.schicht` | wochenplan | stand |  |  |
| `zeit.vorwoche` | wochenplan | stand |  |  |
| `zeit.woche` | wochenplan | stand |  |  |
| `zeit.zoom.projekt` | projekte | stand |  |  |
| `zeit.zoom.schicht` | wochenplan | stand |  |  |
| `ziel.chefin.1` | profil | stand | chefin |  |
| `ziel.chefin.2` | profil | stand | chefin |  |
| `ziel.chefin.3` | profil | stand | chefin |  |
| `ziel.chefin.4` | profil | stand | chefin |  |
| `ziel.einsatzleiter.1` | profil | stand | einsatzleiter |  |
| `ziel.einsatzleiter.2` | profil | stand | einsatzleiter |  |
| `ziel.einsatzleiter.3` | profil | stand | einsatzleiter |  |
| `ziel.einsatzleiter.4` | profil | stand | einsatzleiter |  |
| `ziel.einsatzleiter.5` | profil | stand | einsatzleiter |  |
| `ziel.fahrgemeinschaft.1` | profil | stand | fahrgemeinschaft |  |
| `ziel.fahrgemeinschaft.2` | profil | stand | fahrgemeinschaft |  |
| `ziel.fuhrpark.1` | profil | stand | fuhrpark |  |
| `ziel.fuhrpark.2` | profil | stand | fuhrpark |  |
| `ziel.fuhrpark.3` | profil | stand | fuhrpark |  |
| `ziel.kraftstoff.1` | profil | stand | kraftstoff |  |
| `ziel.kraftstoff.2` | profil | stand | kraftstoff |  |
| `ziel.kraftstoff.3` | profil | stand | kraftstoff |  |
| `ziel.lnb.1` | profil | stand | lnb |  |
| `ziel.lnb.2` | profil | stand | lnb |  |
| `ziel.lnb.3` | profil | stand | lnb |  |
| `ziel.master.1` | profil | stand | master |  |
| `ziel.master.2` | profil | stand | master |  |
| `ziel.master.3` | profil | stand | master |  |
| `ziel.master.4` | profil | stand | master |  |
| `ziel.master.5` | profil | stand | master |  |
| `ziel.material.1` | profil | stand | material |  |
| `ziel.material.2` | profil | stand | material |  |
| `ziel.material.3` | profil | stand | material |  |
| `ziel.projektmanager.1` | profil | stand | projektmanager |  |
| `ziel.projektmanager.2` | profil | stand | projektmanager |  |
| `ziel.projektmanager.3` | profil | stand | projektmanager |  |
| `ziel.qm.1` | profil | stand | qm |  |
| `ziel.qm.2` | profil | stand | qm |  |
| `ziel.qm.3` | profil | stand | qm |  |
| `ziel.qm.4` | profil | stand | qm |  |
| `ziel.qm.5` | profil | stand | qm |  |
| `ziel.statistiker.1` | profil | stand | statistiker |  |
| `ziel.statistiker.2` | profil | stand | statistiker |  |
| `ziel.teamleiter.1` | profil | stand | teamleiter |  |
| `ziel.teamleiter.2` | profil | stand | teamleiter |  |
| `ziel.teamleiter.3` | profil | stand | teamleiter |  |
| `ziel.unterkunft.1` | profil | stand | unterkunft |  |
| `ziel.unterkunft.2` | profil | stand | unterkunft |  |
| `ziel.unterkunft.3` | profil | stand | unterkunft |  |
| `ziel.verwaltung.1` | profil | stand | verwaltung |  |
| `ziel.verwaltung.2` | profil | stand | verwaltung |  |
| `ziel.verwaltung.3` | profil | stand | verwaltung |  |
| `ziel.verwaltung.4` | profil | stand | verwaltung |  |
