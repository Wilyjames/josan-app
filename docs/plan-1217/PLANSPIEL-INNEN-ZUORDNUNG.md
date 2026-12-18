# PLANSPIEL — LA table élément → intérieur (LOT 10, généré)

Généré par `scripts/planspiel-1218/zuordnung.py` (classement : `inventar.py` de PLANSPIEL-2 ; surcharge : `zuordnung-p2.json`). Ne pas éditer à la main.
Fichier lu par l'hôte : `src/modules/planspiel1215/lesen/innen/zuordnung.gen.json`.

**1412 éléments** : 1334 vers un intérieur, 78 « kein Inneres ».

| Intérieur | éléments servis |
|---|---|
| antraege | 16 |
| baustelle | 15 |
| berichte | 59 |
| fahrgemeinschaft | 10 |
| finanzen | 52 |
| fuhrpark | 41 |
| kommunikation | 12 |
| kraftstoff | 26 |
| material | 30 |
| mitarbeiter | 4 |
| profil | 185 |
| projekte | 44 |
| qm | 52 |
| signale | 163 |
| unterkunft | 18 |
| verwaltung | 36 |
| wochenplan | 97 |
| zwilling | 474 |

| kein Inneres : raison | éléments |
|---|---|
| kein Inneres (kein Haus in der Stadt, nur die Fiche) | 48 |
| kein Inneres (Lohn) | 24 |
| kein Inneres (keine Familie des Zwillings) | 3 |
| kein Inneres (keine Bewertung von Personen) | 2 |
| kein Inneres (Gesundheitsdaten) | 1 |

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
| `abl.eingangsrechnung` | finanzen | ablaeufe | {"element": "abl.eingangsrechnung"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.einsatz_zur_rechnung` | finanzen | ablaeufe | {"element": "abl.einsatz_zur_rechnung"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.fahrgemeinschaft_ausfall` | fahrgemeinschaft | ablaeufe | {"element": "abl.fahrgemeinschaft_ausfall"} |  |
| `abl.fahrzeug` | fuhrpark | ablaeufe | {"element": "abl.fahrzeug"} |  |
| `abl.fahrzeug_nehmen` | fuhrpark | ablaeufe | {"element": "abl.fahrzeug_nehmen"} |  |
| `abl.fahrzeug_rueckgabe` | fuhrpark | ablaeufe | {"element": "abl.fahrzeug_rueckgabe"} |  |
| `abl.fahrzeug_schaden` | fuhrpark | ablaeufe | {"element": "abl.fahrzeug_schaden"} |  |
| `abl.fuehrerschein_kontrolle` | fuhrpark | ablaeufe | {"element": "abl.fuehrerschein_kontrolle"} |  |
| `abl.jahresabschluss` | finanzen | ablaeufe | {"element": "abl.jahresabschluss"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.ln_anforderung` | berichte | ablaeufe | {"element": "abl.ln_anforderung"} |  |
| `abl.material_qr` | material | ablaeufe | {"element": "abl.material_qr"} |  |
| `abl.material_verlust` | material | ablaeufe | {"element": "abl.material_verlust"} |  |
| `abl.materialbestellung` | material | ablaeufe | {"element": "abl.materialbestellung"} |  |
| `abl.mietmaterial` | material | ablaeufe | {"element": "abl.mietmaterial"} |  |
| `abl.mitarbeitergespraech` | antraege | ablaeufe | {"element": "abl.mitarbeitergespraech"} |  |
| `abl.monatsabschluss_lohn` | — | — | — | kein Inneres (Lohn) |
| `abl.nachtrag` | projekte | ablaeufe | {"element": "abl.nachtrag"} |  |
| `abl.nachweis_ablauf` | verwaltung | ablaeufe | {"element": "abl.nachweis_ablauf"} |  |
| `abl.neue_baustelle` | projekte | ablaeufe | {"element": "abl.neue_baustelle"} |  |
| `abl.neueinstellung` | verwaltung | ablaeufe | {"element": "abl.neueinstellung"} |  |
| `abl.nichtkonformitaet` | qm | ablaeufe | {"element": "abl.nichtkonformitaet"} |  |
| `abl.problem_baustelle` | baustelle | ablaeufe | {"element": "abl.problem_baustelle"} |  |
| `abl.projekt_controlling` | projekte | ablaeufe | {"element": "abl.projekt_controlling"} |  |
| `abl.projekt_wochenstatus` | projekte | ablaeufe | {"element": "abl.projekt_wochenstatus"} |  |
| `abl.prozess_verbesserung` | zwilling | objekte | {"element": "abl.prozess_verbesserung"} · ziel netz |  |
| `abl.qm_jahresbewertung` | qm | ablaeufe | {"element": "abl.qm_jahresbewertung"} |  |
| `abl.qualitaet_baustelle` | qm | ablaeufe | {"element": "abl.qualitaet_baustelle"} |  |
| `abl.rechnung_verfolgung` | finanzen | ablaeufe | {"element": "abl.rechnung_verfolgung"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.schicht_tausch` | antraege | ablaeufe | {"element": "abl.schicht_tausch"} |  |
| `abl.sicherungsplan` | qm | ablaeufe | {"element": "abl.sicherungsplan"} |  |
| `abl.steuer_finanzamt` | finanzen | ablaeufe | {"element": "abl.steuer_finanzamt"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.storno_ausgangsrechnung` | finanzen | ablaeufe | {"element": "abl.storno_ausgangsrechnung"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.strafzettel` | fuhrpark | ablaeufe | {"element": "abl.strafzettel"} |  |
| `abl.tank_beleg_fehlt` | kraftstoff | ablaeufe | {"element": "abl.tank_beleg_fehlt"} |  |
| `abl.tank_kontrolle` | kraftstoff | ablaeufe | {"element": "abl.tank_kontrolle"} |  |
| `abl.tankbeleg` | kraftstoff | ablaeufe | {"element": "abl.tankbeleg"} |  |
| `abl.unterkunft` | unterkunft | ablaeufe | {"element": "abl.unterkunft"} |  |
| `abl.unterkunft_auszug` | unterkunft | ablaeufe | {"element": "abl.unterkunft_auszug"} |  |
| `abl.unterkunft_einzug` | unterkunft | ablaeufe | {"element": "abl.unterkunft_einzug"} |  |
| `abl.unterkunft_problem` | unterkunft | ablaeufe | {"element": "abl.unterkunft_problem"} |  |
| `abl.unterweisung_schulung` | qm | ablaeufe | {"element": "abl.unterweisung_schulung"} |  |
| `abl.urlaub_antrag` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `abl.ust_bwa` | finanzen | ablaeufe | {"element": "abl.ust_bwa"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `abl.vorschuss` | — | — | — | kein Inneres (Lohn) |
| `abl.wochenplan_bestaetigung` | wochenplan | ablaeufe | {"element": "abl.wochenplan_bestaetigung"} |  |
| `anschl.1` | zwilling | objekte | {"element": "anschl.1"} · ziel zw.tuerme |  |
| `anschl.2` | zwilling | objekte | {"element": "anschl.2"} · ziel zw.tuerme |  |
| `anschl.3` | zwilling | objekte | {"element": "anschl.3"} · ziel zw.tuerme |  |
| `anschl.4` | zwilling | objekte | {"element": "anschl.4"} · ziel zw.tuerme |  |
| `anschl.5` | zwilling | objekte | {"element": "anschl.5"} · ziel zw.tuerme |  |
| `anschl.6` | zwilling | objekte | {"element": "anschl.6"} · ziel zw.tuerme |  |
| `anschl.7` | zwilling | objekte | {"element": "anschl.7"} · ziel zw.tuerme |  |
| `ap.geld` | zwilling | objekte | {"element": "ap.geld"} · ziel org.haende |  |
| `ap.komm` | kommunikation | objekte | {"art": "faden"} |  |
| `ap.ln` | berichte | stand |  |  |
| `ap.netz` | zwilling | objekte | {"element": "ap.netz"} · ziel org.haende |  |
| `ap.plan` | wochenplan | stand |  |  |
| `ap.res` | zwilling | objekte | {"element": "ap.res"} · ziel org.haende |  |
| `ap.terrain` | zwilling | objekte | {"element": "ap.terrain"} · ziel org.haende |  |
| `ap.verw` | zwilling | objekte | {"element": "ap.verw"} · ziel org.haende |  |
| `as.F1` | fuhrpark | stand |  |  |
| `as.F2` | fuhrpark | stand |  |  |
| `as.FG1` | zwilling | objekte | {"element": "as.FG1"} · ziel org.vorschlag |  |
| `as.FG2` | zwilling | objekte | {"element": "as.FG2"} · ziel org.sim |  |
| `as.FG3` | zwilling | objekte | {"element": "as.FG3"} · ziel org.sinne |  |
| `as.FG4` | zwilling | objekte | {"element": "as.FG4"} · ziel org.sinne |  |
| `as.J1` | zwilling | objekte | {"element": "as.J1"} · ziel org.stimme |  |
| `as.J10` | zwilling | objekte | {"element": "as.J10"} · ziel org.haende |  |
| `as.J11` | wochenplan | stand |  |  |
| `as.J12` | projekte | stand |  |  |
| `as.J13` | zwilling | objekte | {"element": "as.J13"} · ziel org.sinne |  |
| `as.J14` | zwilling | objekte | {"element": "as.J14"} · ziel org.sinne |  |
| `as.J15` | zwilling | objekte | {"element": "as.J15"} · ziel zw.tuerme |  |
| `as.J16` | zwilling | objekte | {"element": "as.J16"} · ziel org.haende |  |
| `as.J17` | zwilling | objekte | {"element": "as.J17"} · ziel org.haende |  |
| `as.J18` | zwilling | objekte | {"element": "as.J18"} · ziel org.gedaechtnis |  |
| `as.J19` | zwilling | objekte | {"element": "as.J19"} · ziel org.gedaechtnis |  |
| `as.J2` | zwilling | objekte | {"element": "as.J2"} · ziel org.stimme |  |
| `as.J20` | zwilling | objekte | {"element": "as.J20"} · ziel org.stimme |  |
| `as.J21` | zwilling | objekte | {"element": "as.J21"} · ziel org.stimme |  |
| `as.J22` | kommunikation | objekte | {"art": "faden"} |  |
| `as.J23` | zwilling | objekte | {"element": "as.J23"} · ziel org.stimme |  |
| `as.J24` | zwilling | objekte | {"element": "as.J24"} · ziel org.stimme |  |
| `as.J25` | berichte | stand |  |  |
| `as.J26` | zwilling | objekte | {"element": "as.J26"} · ziel org.stimme |  |
| `as.J3` | zwilling | objekte | {"element": "as.J3"} · ziel org.stimme |  |
| `as.J4` | zwilling | objekte | {"element": "as.J4"} · ziel org.stimme |  |
| `as.J5` | zwilling | objekte | {"element": "as.J5"} · ziel org.sim |  |
| `as.J6` | zwilling | objekte | {"element": "as.J6"} · ziel org.voraus |  |
| `as.J7` | zwilling | objekte | {"element": "as.J7"} · ziel org.sim |  |
| `as.J8` | zwilling | objekte | {"element": "as.J8"} · ziel org.stimme |  |
| `as.J9` | zwilling | objekte | {"element": "as.J9"} · ziel org.stimme |  |
| `as.K1` | signale | stand |  |  |
| `as.K2` | zwilling | objekte | {"element": "as.K2"} · ziel org.sim |  |
| `as.K3` | projekte | stand |  |  |
| `as.K4` | zwilling | objekte | {"element": "as.K4"} · ziel org.vorschlag |  |
| `as.K5` | signale | stand |  |  |
| `as.K6` | signale | stand |  |  |
| `as.KS1` | zwilling | objekte | {"element": "as.KS1"} · ziel org.sinne |  |
| `as.KS2` | wochenplan | stand |  |  |
| `as.KS3` | kraftstoff | stand |  |  |
| `as.KS4` | zwilling | objekte | {"element": "as.KS4"} · ziel org.vorschlag |  |
| `as.KS5` | kraftstoff | stand |  |  |
| `as.KS6` | kraftstoff | stand |  |  |
| `as.KS7` | kraftstoff | stand |  |  |
| `as.L1` | — | — | — | kein Inneres (Lohn) |
| `as.L2` | zwilling | objekte | {"element": "as.L2"} · ziel org.sinne |  |
| `as.L3` | zwilling | objekte | {"element": "as.L3"} · ziel org.sinne |  |
| `as.L4` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `as.L5` | — | — | — | kein Inneres (Lohn) |
| `as.LN1` | zwilling | objekte | {"element": "as.LN1"} · ziel org.sinne |  |
| `as.LN2` | verwaltung | stand |  |  |
| `as.LN3` | zwilling | objekte | {"element": "as.LN3"} · ziel rk.stoerung |  |
| `as.LN4` | zwilling | objekte | {"element": "as.LN4"} · ziel org.haende |  |
| `as.LN5` | zwilling | objekte | {"element": "as.LN5"} · ziel org.haende |  |
| `as.LN6` | zwilling | objekte | {"element": "as.LN6"} · ziel org.vorschlag |  |
| `as.LN7` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `as.LN8` | zwilling | objekte | {"element": "as.LN8"} · ziel org.vorschlag |  |
| `as.M1` | material | stand |  |  |
| `as.M2` | material | stand |  |  |
| `as.MA1` | zwilling | objekte | {"element": "as.MA1"} · ziel org.stimme |  |
| `as.MA2` | zwilling | objekte | {"element": "as.MA2"} · ziel org.stimme |  |
| `as.MA3` | signale | stand |  |  |
| `as.MA4` | zwilling | objekte | {"element": "as.MA4"} · ziel org.sim |  |
| `as.MA5` | zwilling | objekte | {"element": "as.MA5"} · ziel org.stimme |  |
| `as.N1` | zwilling | objekte | {"element": "as.N1"} · ziel zw.tuerme |  |
| `as.N10` | kommunikation | objekte | {"art": "faden"} |  |
| `as.N11` | zwilling | objekte | {"element": "as.N11"} · ziel org.stimme |  |
| `as.N12` | berichte | stand |  |  |
| `as.N13` | zwilling | objekte | {"element": "as.N13"} · ziel org.stimme |  |
| `as.N14` | wochenplan | stand |  |  |
| `as.N15` | zwilling | objekte | {"element": "as.N15"} · ziel org.haende |  |
| `as.N16` | zwilling | objekte | {"element": "as.N16"} · ziel org.vorschlag |  |
| `as.N2` | zwilling | objekte | {"element": "as.N2"} · ziel org.vorschlag |  |
| `as.N3` | zwilling | objekte | {"element": "as.N3"} · ziel org.haende |  |
| `as.N4` | zwilling | objekte | {"element": "as.N4"} · ziel org.sim |  |
| `as.N5` | zwilling | objekte | {"element": "as.N5"} · ziel org.sim |  |
| `as.N6` | zwilling | objekte | {"element": "as.N6"} · ziel org.gedaechtnis |  |
| `as.N7` | zwilling | objekte | {"element": "as.N7"} · ziel org.sim |  |
| `as.N8` | zwilling | objekte | {"element": "as.N8"} · ziel org.sinne |  |
| `as.N9` | signale | stand |  |  |
| `as.NO1` | zwilling | objekte | {"element": "as.NO1"} · ziel org.vorschlag |  |
| `as.P1` | zwilling | objekte | {"element": "as.P1"} · ziel org.sinne |  |
| `as.P10` | zwilling | objekte | {"element": "as.P10"} · ziel org.sinne |  |
| `as.P11` | wochenplan | stand |  |  |
| `as.P12` | zwilling | objekte | {"element": "as.P12"} · ziel org.sim |  |
| `as.P13` | wochenplan | stand |  |  |
| `as.P14` | wochenplan | stand |  |  |
| `as.P15` | zwilling | objekte | {"element": "as.P15"} · ziel org.vorschlag |  |
| `as.P2` | zwilling | objekte | {"element": "as.P2"} · ziel org.vorschlag |  |
| `as.P3` | zwilling | objekte | {"element": "as.P3"} · ziel org.vorschlag |  |
| `as.P4` | wochenplan | stand |  |  |
| `as.P5` | zwilling | objekte | {"element": "as.P5"} · ziel org.vorschlag |  |
| `as.P6` | signale | stand |  |  |
| `as.P7` | wochenplan | stand |  |  |
| `as.P8` | wochenplan | stand |  |  |
| `as.P9` | zwilling | objekte | {"element": "as.P9"} · ziel org.sim |  |
| `as.PJ1` | projekte | stand |  |  |
| `as.PJ2` | zwilling | objekte | {"element": "as.PJ2"} · ziel zw.tuerme |  |
| `as.PJ3` | projekte | stand |  |  |
| `as.PJ4` | zwilling | objekte | {"element": "as.PJ4"} · ziel org.sim |  |
| `as.PJ5` | projekte | stand |  |  |
| `as.PR1` | qm | stand |  |  |
| `as.PR2` | zwilling | objekte | {"element": "as.PR2"} · ziel org.vorschlag |  |
| `as.PR3` | wochenplan | stand |  |  |
| `as.PR4` | zwilling | objekte | {"element": "as.PR4"} · ziel org.vorschlag |  |
| `as.PR5` | zwilling | objekte | {"element": "as.PR5"} · ziel org.sim |  |
| `as.S1` | zwilling | objekte | {"element": "as.S1"} · ziel org.sinne |  |
| `as.S10` | zwilling | objekte | {"element": "as.S10"} · ziel org.sinne |  |
| `as.S11` | qm | stand |  |  |
| `as.S12` | projekte | stand |  |  |
| `as.S13` | zwilling | objekte | {"element": "as.S13"} · ziel org.stimme |  |
| `as.S14` | zwilling | objekte | {"element": "as.S14"} · ziel zw.tuerme |  |
| `as.S2` | zwilling | objekte | {"element": "as.S2"} · ziel org.gedaechtnis |  |
| `as.S3` | zwilling | objekte | {"element": "as.S3"} · ziel org.stimme |  |
| `as.S4` | signale | stand |  |  |
| `as.S5` | zwilling | objekte | {"element": "as.S5"} · ziel org.stimme |  |
| `as.S6` | zwilling | objekte | {"element": "as.S6"} · ziel org.stimme |  |
| `as.S7` | zwilling | objekte | {"element": "as.S7"} · ziel org.gedaechtnis |  |
| `as.S8` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `as.S9` | zwilling | objekte | {"element": "as.S9"} · ziel org.gedaechtnis |  |
| `as.ST1` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `as.ST2` | zwilling | objekte | {"element": "as.ST2"} · ziel org.sinne |  |
| `as.ST3` | signale | stand |  |  |
| `as.ST4` | zwilling | objekte | {"element": "as.ST4"} · ziel org.voraus |  |
| `as.T1` | zwilling | objekte | {"element": "as.T1"} · ziel org.stimme |  |
| `as.T10` | verwaltung | stand |  |  |
| `as.T11` | kommunikation | objekte | {"art": "faden"} |  |
| `as.T12` | zwilling | objekte | {"element": "as.T12"} · ziel org.haende |  |
| `as.T13` | zwilling | objekte | {"element": "as.T13"} · ziel org.haende |  |
| `as.T14` | zwilling | objekte | {"element": "as.T14"} · ziel org.haende |  |
| `as.T2` | zwilling | objekte | {"element": "as.T2"} · ziel org.sinne |  |
| `as.T3` | zwilling | objekte | {"element": "as.T3"} · ziel org.haende |  |
| `as.T4` | zwilling | objekte | {"element": "as.T4"} · ziel rk.stoerung |  |
| `as.T5` | zwilling | objekte | {"element": "as.T5"} · ziel org.sinne |  |
| `as.T6` | zwilling | objekte | {"element": "as.T6"} · ziel org.sinne |  |
| `as.T7` | zwilling | objekte | {"element": "as.T7"} · ziel org.stimme |  |
| `as.T8` | zwilling | objekte | {"element": "as.T8"} · ziel org.vorschlag |  |
| `as.T9` | wochenplan | stand |  |  |
| `as.U1` | kraftstoff | stand |  |  |
| `as.U2` | wochenplan | stand |  |  |
| `as.U3` | zwilling | objekte | {"element": "as.U3"} · ziel org.sinne |  |
| `as.U4` | unterkunft | stand |  |  |
| `as.U5` | zwilling | objekte | {"element": "as.U5"} · ziel org.vorschlag |  |
| `as.VW1` | zwilling | objekte | {"element": "as.VW1"} · ziel org.voraus |  |
| `as.VW10` | material | stand |  |  |
| `as.VW2` | verwaltung | stand |  |  |
| `as.VW3` | zwilling | objekte | {"element": "as.VW3"} · ziel rk.stoerung |  |
| `as.VW4` | qm | stand |  |  |
| `as.VW5` | qm | stand |  |  |
| `as.VW6` | qm | stand |  |  |
| `as.VW7` | zwilling | objekte | {"element": "as.VW7"} · ziel org.stimme |  |
| `as.VW8` | signale | stand |  |  |
| `as.VW9` | zwilling | objekte | {"element": "as.VW9"} · ziel org.vorschlag |  |
| `as.Z1` | zwilling | objekte | {"element": "as.Z1"} · ziel zw.tuerme |  |
| `as.Z10` | zwilling | objekte | {"element": "as.Z10"} · ziel org.sim |  |
| `as.Z11` | zwilling | objekte | {"element": "as.Z11"} · ziel org.vorschlag |  |
| `as.Z12` | zwilling | objekte | {"element": "as.Z12"} · ziel org.vorschlag |  |
| `as.Z13` | zwilling | objekte | {"element": "as.Z13"} · ziel org.voraus |  |
| `as.Z14` | qm | stand |  |  |
| `as.Z15` | zwilling | objekte | {"element": "as.Z15"} · ziel org.gedaechtnis |  |
| `as.Z16` | zwilling | objekte | {"element": "as.Z16"} · ziel org.gedaechtnis |  |
| `as.Z17` | zwilling | objekte | {"element": "as.Z17"} · ziel org.stimme |  |
| `as.Z18` | zwilling | objekte | {"element": "as.Z18"} · ziel org.stimme |  |
| `as.Z19` | zwilling | objekte | {"element": "as.Z19"} · ziel zw.tuerme |  |
| `as.Z2` | zwilling | objekte | {"element": "as.Z2"} · ziel zw.tuerme |  |
| `as.Z20` | zwilling | objekte | {"element": "as.Z20"} · ziel org.haende |  |
| `as.Z21` | zwilling | objekte | {"element": "as.Z21"} · ziel org.haende |  |
| `as.Z22` | wochenplan | stand |  |  |
| `as.Z23` | zwilling | objekte | {"element": "as.Z23"} · ziel org.sim |  |
| `as.Z24` | zwilling | objekte | {"element": "as.Z24"} · ziel org.stimme |  |
| `as.Z25` | kommunikation | objekte | {"art": "faden"} |  |
| `as.Z26` | zwilling | objekte | {"element": "as.Z26"} · ziel org.vorschlag |  |
| `as.Z27` | zwilling | objekte | {"element": "as.Z27"} · ziel zw.tuerme |  |
| `as.Z28` | zwilling | objekte | {"element": "as.Z28"} · ziel org.sinne |  |
| `as.Z29` | zwilling | objekte | {"element": "as.Z29"} · ziel org.haende |  |
| `as.Z3` | zwilling | objekte | {"element": "as.Z3"} · ziel rk.stoerung |  |
| `as.Z30` | wochenplan | stand |  |  |
| `as.Z4` | signale | stand |  |  |
| `as.Z5` | zwilling | objekte | {"element": "as.Z5"} · ziel org.voraus |  |
| `as.Z6` | zwilling | objekte | {"element": "as.Z6"} · ziel zw.tuerme |  |
| `as.Z7` | zwilling | objekte | {"element": "as.Z7"} · ziel zw.tuerme |  |
| `as.Z8` | zwilling | objekte | {"element": "as.Z8"} · ziel zw.tuerme |  |
| `as.Z9` | zwilling | objekte | {"element": "as.Z9"} · ziel zw.tuerme |  |
| `audit.a` | qm | stand |  |  |
| `audit.b` | qm | stand |  |  |
| `auf.einsatzleitung.1` | zwilling | objekte | {"element": "auf.einsatzleitung.1"} · ziel netz |  |
| `auf.einsatzleitung.2` | zwilling | objekte | {"element": "auf.einsatzleitung.2"} · ziel netz |  |
| `auf.einsatzleitung.3` | zwilling | objekte | {"element": "auf.einsatzleitung.3"} · ziel netz |  |
| `auf.einsatzleitung.4` | zwilling | objekte | {"element": "auf.einsatzleitung.4"} · ziel netz |  |
| `auf.fuhrpark_uebergabe.1` | fuhrpark | stand |  |  |
| `auf.fuhrpark_uebergabe.2` | fuhrpark | stand |  |  |
| `auf.lager_fuhrpark.1` | fuhrpark | stand |  |  |
| `auf.ln_ausgang.1` | berichte | stand |  |  |
| `auf.ln_ausgang.2` | berichte | stand |  |  |
| `auf.ln_ausgang.3` | berichte | stand |  |  |
| `auf.material_logistik.1` | material | stand |  |  |
| `auf.material_logistik.2` | material | stand |  |  |
| `auf.material_logistik.3` | material | stand |  |  |
| `auf.qm.1` | qm | stand |  |  |
| `auf.rechnung_unterkunft.1` | unterkunft | stand |  |  |
| `auf.rechnungswesen.1` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `auf.sicherung.1` | qm | stand |  |  |
| `auf.tank_ln.1` | kraftstoff | stand |  |  |
| `auf.tank_ln.2` | kraftstoff | stand |  |  |
| `auf.verwaltung.1` | verwaltung | stand |  |  |
| `aus` | signale | stand |  |  |
| `aus.1` | signale | stand |  |  |
| `aus.1.1` | signale | stand |  |  |
| `aus.1.2` | signale | stand |  |  |
| `aus.1.3` | signale | stand |  |  |
| `aus.1.4` | signale | stand |  | nur die Fiche (kein Haus in der Stadt) |
| `aus.10` | signale | stand |  |  |
| `aus.10.1` | signale | stand |  |  |
| `aus.10.2` | signale | stand |  |  |
| `aus.10.3` | signale | stand |  |  |
| `aus.11` | signale | stand |  |  |
| `aus.11.1` | signale | stand |  |  |
| `aus.11.2` | signale | stand |  |  |
| `aus.11.3` | signale | stand |  |  |
| `aus.12` | signale | stand |  |  |
| `aus.12.1` | signale | stand |  |  |
| `aus.12.2` | signale | stand |  |  |
| `aus.12.3` | signale | stand |  |  |
| `aus.13` | signale | stand |  |  |
| `aus.13.1` | signale | stand |  |  |
| `aus.13.2` | signale | stand |  |  |
| `aus.13.3` | signale | stand |  |  |
| `aus.14` | signale | stand |  |  |
| `aus.14.1` | signale | stand |  |  |
| `aus.14.2` | signale | stand |  |  |
| `aus.14.3` | signale | stand |  |  |
| `aus.15` | signale | stand |  |  |
| `aus.15.1` | signale | stand |  |  |
| `aus.15.2` | signale | stand |  |  |
| `aus.15.3` | signale | stand |  |  |
| `aus.16` | signale | stand |  |  |
| `aus.16.1` | signale | stand |  |  |
| `aus.16.2` | signale | stand |  |  |
| `aus.16.3` | signale | stand |  |  |
| `aus.17` | signale | stand |  |  |
| `aus.17.1` | signale | stand |  |  |
| `aus.17.2` | signale | stand |  |  |
| `aus.17.3` | signale | stand |  |  |
| `aus.2` | signale | stand |  |  |
| `aus.2.1` | signale | stand |  |  |
| `aus.2.2` | signale | stand |  |  |
| `aus.2.3` | signale | stand |  |  |
| `aus.3` | signale | stand |  |  |
| `aus.3.1` | signale | stand |  |  |
| `aus.3.2` | signale | stand |  |  |
| `aus.3.3` | signale | stand |  |  |
| `aus.4` | signale | stand |  |  |
| `aus.4.1` | signale | stand |  |  |
| `aus.4.2` | signale | stand |  |  |
| `aus.4.3` | signale | stand |  |  |
| `aus.5` | signale | stand |  |  |
| `aus.5.1` | signale | stand |  |  |
| `aus.5.2` | signale | stand |  |  |
| `aus.5.3` | signale | stand |  |  |
| `aus.6` | signale | stand |  |  |
| `aus.6.1` | signale | stand |  |  |
| `aus.6.2` | signale | stand |  |  |
| `aus.6.3` | signale | stand |  |  |
| `aus.7` | signale | stand |  |  |
| `aus.7.1` | signale | stand |  |  |
| `aus.7.2` | signale | stand |  |  |
| `aus.7.3` | signale | stand |  |  |
| `aus.8` | signale | stand |  |  |
| `aus.8.1` | signale | stand |  |  |
| `aus.8.2` | signale | stand |  |  |
| `aus.8.3` | signale | stand |  |  |
| `aus.9` | signale | stand |  |  |
| `aus.9.1` | signale | stand |  |  |
| `aus.9.2` | signale | stand |  |  |
| `aus.9.3` | signale | stand |  |  |
| `aus.s.geschlossen` | signale | stand |  |  |
| `aus.s.laeuft` | signale | stand |  |  |
| `aus.s.ohnehebel` | signale | stand |  |  |
| `aus.s.vorschlag` | signale | stand |  |  |
| `aus.s.wirkt` | signale | stand |  |  |
| `aus.s.wirktnicht` | signale | stand |  |  |
| `aus.schleife` | signale | stand |  |  |
| `auto.1` | zwilling | objekte | {"element": "auto.1"} · ziel org.haende |  |
| `auto.2` | zwilling | objekte | {"element": "auto.2"} · ziel org.haende |  |
| `auto.3` | zwilling | objekte | {"element": "auto.3"} · ziel org.haende |  |
| `auto.4` | zwilling | objekte | {"element": "auto.4"} · ziel org.haende |  |
| `auto.5` | zwilling | objekte | {"element": "auto.5"} · ziel org.haende |  |
| `auto.verlauf` | signale | stand |  |  |
| `basis.1` | zwilling | objekte | {"element": "basis.1"} · ziel ort.umsetzung |  |
| `basis.2` | zwilling | objekte | {"element": "basis.2"} · ziel ort.umsetzung |  |
| `basis.3` | zwilling | objekte | {"element": "basis.3"} · ziel ort.umsetzung |  |
| `basis.4` | zwilling | objekte | {"element": "basis.4"} · ziel ort.umsetzung |  |
| `basis.5` | zwilling | objekte | {"element": "basis.5"} · ziel ort.umsetzung |  |
| `basis.6` | zwilling | objekte | {"element": "basis.6"} · ziel ort.umsetzung |  |
| `bed.einweisung` | qm | stand |  |  |
| `bed.fahrt` | fahrgemeinschaft | stand |  |  |
| `bed.fahrzeug` | fuhrpark | stand |  |  |
| `bed.gleis` | wochenplan | stand |  |  |
| `bed.kraftstoff` | kraftstoff | stand |  |  |
| `bed.material` | material | stand |  |  |
| `bed.person_regel` | verwaltung | stand |  |  |
| `bed.system` | — | — | — | kein Inneres (keine Familie des Zwillings) |
| `bed.unterkunft` | unterkunft | stand |  |  |
| `beobachter.g4` | berichte | objekte | {"element": "beobachter.g4"} | im Haus g4 |
| `beobachter.g5` | berichte | objekte | {"element": "beobachter.g5"} | im Haus g5 |
| `beobachter.g6` | finanzen | stand | {"element": "beobachter.g6"} | im Haus g6 |
| `beobachter.g7` | finanzen | stand | {"element": "beobachter.g7"} | im Haus g7 |
| `ber.1` | wochenplan | stand |  |  |
| `ber.2` | signale | stand |  |  |
| `ber.3` | projekte | stand |  |  |
| `ber.4` | zwilling | objekte | {"element": "ber.4"} · ziel kat |  |
| `ber.5` | zwilling | objekte | {"element": "ber.5"} · ziel kat |  |
| `ber.6` | verwaltung | stand |  |  |
| `ber.7` | kommunikation | objekte | {"art": "faden"} |  |
| `ber.8` | zwilling | objekte | {"element": "ber.8"} · ziel kat |  |
| `ber.9` | zwilling | objekte | {"element": "ber.9"} · ziel kat |  |
| `bilanz.korrektur` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `bilanz.schluss` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `blk` | zwilling | objekte | {"element": "blk"} · ziel netz |  |
| `blk.ablauf` | zwilling | objekte | {"element": "blk.ablauf"} · ziel netz |  |
| `blk.abteilung` | zwilling | objekte | {"element": "blk.abteilung"} · ziel netz |  |
| `blk.funktion` | zwilling | objekte | {"element": "blk.funktion"} · ziel netz |  |
| `blk.grund.kein_traeger` | zwilling | objekte | {"element": "blk.grund.kein_traeger"} · ziel netz |  |
| `blk.grund.verspaetet` | zwilling | objekte | {"element": "blk.grund.verspaetet"} · ziel netz |  |
| `blk.grund.wartet_fakt` | zwilling | objekte | {"element": "blk.grund.wartet_fakt"} · ziel netz |  |
| `blk.grund.wartet_mensch` | zwilling | objekte | {"element": "blk.grund.wartet_mensch"} · ziel netz |  |
| `blk.schritt` | zwilling | objekte | {"element": "blk.schritt"} · ziel netz |  |
| `blk.unternehmen` | zwilling | objekte | {"element": "blk.unternehmen"} · ziel netz |  |
| `boulevard` | zwilling | objekte | {"element": "boulevard"} · ziel ort.umsetzung |  |
| `bs.A` | baustelle | objekte | ziel Baustelle A | die Baustelle, die die Stadt an dieser Stelle zeigt |
| `bs.B` | baustelle | objekte | ziel Baustelle B | die Baustelle, die die Stadt an dieser Stelle zeigt |
| `bs.C` | baustelle | objekte | ziel Baustelle C | die Baustelle, die die Stadt an dieser Stelle zeigt |
| `dossier.arbeitsunfall` | qm | ablaeufe | {"element": "dossier.arbeitsunfall"} |  |
| `dossier.einsatz_zur_rechnung` | finanzen | ablaeufe | {"element": "dossier.einsatz_zur_rechnung"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `dossier.fahrzeug_schaden` | fuhrpark | ablaeufe | {"element": "dossier.fahrzeug_schaden"} |  |
| `dossier.ln_anforderung` | berichte | ablaeufe | {"element": "dossier.ln_anforderung"} |  |
| `dossier.neue_baustelle` | projekte | ablaeufe | {"element": "dossier.neue_baustelle"} |  |
| `dossier.tank_beleg_fehlt` | kraftstoff | ablaeufe | {"element": "dossier.tank_beleg_fehlt"} |  |
| `dossier.urlaub_antrag` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `dossier.wochenplan_bestaetigung` | wochenplan | ablaeufe | {"element": "dossier.wochenplan_bestaetigung"} |  |
| `esk` | signale | stand |  |  |
| `esk.1` | signale | stand |  |  |
| `esk.2` | signale | stand |  |  |
| `esk.3` | signale | stand |  |  |
| `esk.4` | signale | stand |  |  |
| `ev.ablauf` | signale | stand |  |  |
| `ev.aufnahme` | signale | stand |  |  |
| `ev.auftrag` | projekte | stand |  |  |
| `ev.baustellenende` | baustelle | objekte |  | die Baustelle des Elements |
| `ev.krank` | signale | stand |  | nur der Zustand « abwesend », nie der Grund |
| `ev.ln_abgelehnt` | berichte | stand |  |  |
| `ev.planaenderung` | wochenplan | stand |  |  |
| `ev.unfall` | qm | stand |  |  |
| `faehig.1` | zwilling | objekte | {"element": "faehig.1"} · ziel zw.tuerme |  |
| `faehig.10` | zwilling | objekte | {"element": "faehig.10"} · ziel zw.tuerme |  |
| `faehig.11` | zwilling | objekte | {"element": "faehig.11"} · ziel zw.tuerme |  |
| `faehig.12` | zwilling | objekte | {"element": "faehig.12"} · ziel zw.tuerme |  |
| `faehig.2` | zwilling | objekte | {"element": "faehig.2"} · ziel zw.tuerme |  |
| `faehig.3` | zwilling | objekte | {"element": "faehig.3"} · ziel zw.tuerme |  |
| `faehig.4` | zwilling | objekte | {"element": "faehig.4"} · ziel zw.tuerme |  |
| `faehig.5` | zwilling | objekte | {"element": "faehig.5"} · ziel zw.tuerme |  |
| `faehig.6` | zwilling | objekte | {"element": "faehig.6"} · ziel zw.tuerme |  |
| `faehig.7` | zwilling | objekte | {"element": "faehig.7"} · ziel zw.tuerme |  |
| `faehig.8` | zwilling | objekte | {"element": "faehig.8"} · ziel zw.tuerme |  |
| `faehig.9` | zwilling | objekte | {"element": "faehig.9"} · ziel zw.tuerme |  |
| `fakt.trifft` | wochenplan | stand | {"element": "fakt.trifft"} | im Haus bed.gleis |
| `fn.ausschreibung_qm` | projekte | stand |  |  |
| `fn.bilanz_eingang` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `fn.buchhaltung` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `fn.einsatzleitung` | zwilling | objekte | {"element": "fn.einsatzleitung"} · ziel netz |  |
| `fn.fuhrpark_uebergabe` | fuhrpark | stand |  |  |
| `fn.lager_fuhrpark` | fuhrpark | stand |  |  |
| `fn.ln_ausgang` | berichte | stand |  |  |
| `fn.material_logistik` | material | stand |  |  |
| `fn.personal_lohn` | — | — | — | kein Inneres (Lohn) |
| `fn.projekt_altlasten_steuer` | projekte | stand |  |  |
| `fn.qm` | qm | stand |  |  |
| `fn.rechnung_unterkunft` | unterkunft | stand |  |  |
| `fn.rechnungswesen` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `fn.sicherung` | qm | stand |  |  |
| `fn.steuer` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `fn.tank_ln` | kraftstoff | stand |  |  |
| `fn.verwaltung` | verwaltung | stand |  |  |
| `frische.g1` | projekte | objekte | {"element": "frische.g1"} | im Haus g1 |
| `frische.g2` | wochenplan | objekte | {"element": "frische.g2"} | im Haus g2 |
| `frische.g3` | wochenplan | objekte | {"element": "frische.g3"} | im Haus g3 |
| `frische.g4` | berichte | objekte | {"element": "frische.g4"} | im Haus g4 |
| `frische.g5` | berichte | objekte | {"element": "frische.g5"} | im Haus g5 |
| `frische.g7` | finanzen | stand | {"element": "frische.g7"} | im Haus g7 |
| `frist.portee` | signale | stand |  |  |
| `frist.relance` | signale | stand |  |  |
| `frist.schritt` | signale | stand |  |  |
| `frist.vorlauf.fahrzeug` | fuhrpark | stand |  |  |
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
| `g6` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `g7` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `gewicht.einsatzleiter` | profil | stand | ziel einsatzleiter |  |
| `gewicht.fahrgemeinschaft` | profil | stand | ziel fahrgemeinschaft |  |
| `gewicht.fuhrpark` | profil | stand | ziel fuhrpark |  |
| `gewicht.kraftstoff` | profil | stand | ziel kraftstoff |  |
| `gewicht.lnb` | profil | stand | ziel lnb |  |
| `gewicht.lohn` | — | — | — | kein Inneres (Lohn) |
| `gewicht.master` | profil | stand | ziel master |  |
| `gewicht.material` | profil | stand | ziel material |  |
| `gewicht.projektmanager` | profil | stand | ziel projektmanager |  |
| `gewicht.qm` | profil | stand | ziel qm |  |
| `gewicht.statistiker` | profil | stand | ziel statistiker |  |
| `gewicht.unterkunft` | profil | stand | ziel unterkunft |  |
| `gewicht.verwaltung` | profil | stand | ziel verwaltung |  |
| `grenze.1` | zwilling | objekte | {"element": "grenze.1"} · ziel ort.umsetzung |  |
| `grenze.2` | zwilling | objekte | {"element": "grenze.2"} · ziel ort.umsetzung |  |
| `grenze.3` | zwilling | objekte | {"element": "grenze.3"} · ziel ort.umsetzung |  |
| `grenze.4` | zwilling | objekte | {"element": "grenze.4"} · ziel ort.umsetzung |  |
| `grenze.5` | zwilling | objekte | {"element": "grenze.5"} · ziel ort.umsetzung |  |
| `hand` | zwilling | objekte | {"element": "hand"} · ziel org.haende |  |
| `hand.0b90588354` | zwilling | objekte | {"element": "hand.0b90588354"} · ziel org.haende |  |
| `hand.0cbe5a38d1` | fuhrpark | stand |  |  |
| `hand.599fa6d9fc` | zwilling | objekte | {"element": "hand.599fa6d9fc"} · ziel org.haende |  |
| `hand.5cea2bb215` | zwilling | objekte | {"element": "hand.5cea2bb215"} · ziel org.haende |  |
| `hand.756b7f7980` | zwilling | objekte | {"element": "hand.756b7f7980"} · ziel org.haende |  |
| `hand.7b889101aa` | wochenplan | stand |  |  |
| `hand.8636d4653c` | zwilling | objekte | {"element": "hand.8636d4653c"} · ziel org.haende |  |
| `hand.95d0a1f080` | projekte | stand |  |  |
| `hand.9963932999` | signale | stand |  |  |
| `hand.9b376beb9c` | material | stand |  |  |
| `hand.9c0a071882` | kraftstoff | stand |  |  |
| `hand.b1feaac1e1` | unterkunft | stand |  |  |
| `hand.bdca9bbecc` | zwilling | objekte | {"element": "hand.bdca9bbecc"} · ziel org.haende |  |
| `hand.e73f5c47b3` | projekte | stand |  |  |
| `hand.eb9e8e1432` | zwilling | objekte | {"element": "hand.eb9e8e1432"} · ziel org.haende |  |
| `hand.eeff4c629a` | zwilling | objekte | {"element": "hand.eeff4c629a"} · ziel org.haende |  |
| `hand.spur` | zwilling | objekte | {"element": "hand.spur"} · ziel org.haende |  |
| `hebel.chefin.1` | profil | gesten | ziel chefin |  |
| `hebel.chefin.2` | profil | gesten | ziel chefin |  |
| `hebel.chefin.3` | profil | gesten | ziel chefin |  |
| `hebel.chefin.4` | profil | gesten | ziel chefin |  |
| `hebel.chefin.5` | profil | gesten | ziel chefin |  |
| `hebel.chefin.6` | profil | gesten | ziel chefin |  |
| `hebel.chefin.7` | profil | gesten | ziel chefin |  |
| `hebel.einsatzleiter.1` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.10` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.2` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.3` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.4` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.5` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.6` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.7` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.8` | profil | gesten | ziel einsatzleiter |  |
| `hebel.einsatzleiter.9` | profil | gesten | ziel einsatzleiter |  |
| `hebel.fahrgemeinschaft.1` | profil | gesten | ziel fahrgemeinschaft |  |
| `hebel.fahrgemeinschaft.2` | profil | gesten | ziel fahrgemeinschaft |  |
| `hebel.fahrgemeinschaft.3` | profil | gesten | ziel fahrgemeinschaft |  |
| `hebel.fuhrpark.1` | profil | gesten | ziel fuhrpark |  |
| `hebel.fuhrpark.2` | profil | gesten | ziel fuhrpark |  |
| `hebel.fuhrpark.3` | profil | gesten | ziel fuhrpark |  |
| `hebel.fuhrpark.4` | profil | gesten | ziel fuhrpark |  |
| `hebel.kraftstoff.1` | profil | gesten | ziel kraftstoff |  |
| `hebel.kraftstoff.2` | profil | gesten | ziel kraftstoff |  |
| `hebel.kraftstoff.3` | profil | gesten | ziel kraftstoff |  |
| `hebel.kraftstoff.4` | profil | gesten | ziel kraftstoff |  |
| `hebel.lnb.1` | profil | gesten | ziel lnb |  |
| `hebel.lnb.2` | profil | gesten | ziel lnb |  |
| `hebel.lnb.3` | profil | gesten | ziel lnb |  |
| `hebel.lnb.4` | profil | gesten | ziel lnb |  |
| `hebel.master.1` | profil | gesten | ziel master |  |
| `hebel.master.2` | profil | gesten | ziel master |  |
| `hebel.master.3` | profil | gesten | ziel master |  |
| `hebel.master.4` | profil | gesten | ziel master |  |
| `hebel.material.1` | profil | gesten | ziel material |  |
| `hebel.material.2` | profil | gesten | ziel material |  |
| `hebel.material.3` | profil | gesten | ziel material |  |
| `hebel.material.4` | profil | gesten | ziel material |  |
| `hebel.projektmanager.1` | profil | gesten | ziel projektmanager |  |
| `hebel.projektmanager.2` | profil | gesten | ziel projektmanager |  |
| `hebel.projektmanager.3` | profil | gesten | ziel projektmanager |  |
| `hebel.qm.1` | profil | gesten | ziel qm |  |
| `hebel.qm.2` | profil | gesten | ziel qm |  |
| `hebel.qm.3` | profil | gesten | ziel qm |  |
| `hebel.qm.4` | profil | gesten | ziel qm |  |
| `hebel.qm.5` | profil | gesten | ziel qm |  |
| `hebel.statistiker.1` | profil | gesten | ziel statistiker |  |
| `hebel.statistiker.2` | profil | gesten | ziel statistiker |  |
| `hebel.statistiker.3` | profil | gesten | ziel statistiker |  |
| `hebel.teamleiter.1` | profil | gesten | ziel teamleiter |  |
| `hebel.teamleiter.2` | profil | gesten | ziel teamleiter |  |
| `hebel.teamleiter.3` | profil | gesten | ziel teamleiter |  |
| `hebel.teamleiter.4` | profil | gesten | ziel teamleiter |  |
| `hebel.teamleiter.5` | profil | gesten | ziel teamleiter |  |
| `hebel.unterkunft.1` | profil | gesten | ziel unterkunft |  |
| `hebel.unterkunft.2` | profil | gesten | ziel unterkunft |  |
| `hebel.unterkunft.3` | profil | gesten | ziel unterkunft |  |
| `hebel.unterkunft.4` | profil | gesten | ziel unterkunft |  |
| `hebel.verwaltung.1` | profil | gesten | ziel verwaltung |  |
| `hebel.verwaltung.2` | profil | gesten | ziel verwaltung |  |
| `hebel.verwaltung.3` | profil | gesten | ziel verwaltung |  |
| `hebel.verwaltung.4` | profil | gesten | ziel verwaltung |  |
| `hebel.verwaltung.5` | profil | gesten | ziel verwaltung |  |
| `kachel.ausnahmen` | zwilling | objekte | {"element": "kachel.ausnahmen"} · ziel zw.tuerme |  |
| `kachel.bedingungen` | zwilling | objekte | {"element": "kachel.bedingungen"} · ziel zw.tuerme |  |
| `kachel.engpass` | zwilling | objekte | {"element": "kachel.engpass"} · ziel zw.tuerme |  |
| `kachel.luecke` | zwilling | objekte | {"element": "kachel.luecke"} · ziel zw.tuerme |  |
| `kachel.selbst` | zwilling | objekte | {"element": "kachel.selbst"} · ziel zw.tuerme |  |
| `karte.chefin` | profil | objekte | ziel chefin |  |
| `karte.einsatzleiter` | profil | objekte | ziel einsatzleiter |  |
| `karte.fahrgemeinschaft` | profil | objekte | ziel fahrgemeinschaft |  |
| `karte.fuhrpark` | profil | objekte | ziel fuhrpark |  |
| `karte.kraftstoff` | profil | objekte | ziel kraftstoff |  |
| `karte.lnb` | profil | objekte | ziel lnb |  |
| `karte.master` | profil | objekte | ziel master |  |
| `karte.material` | profil | objekte | ziel material |  |
| `karte.projektmanager` | profil | objekte | ziel projektmanager |  |
| `karte.qm` | profil | objekte | ziel qm |  |
| `karte.statistiker` | profil | objekte | ziel statistiker |  |
| `karte.teamleiter` | profil | objekte | ziel teamleiter |  |
| `karte.unterkunft` | profil | objekte | ziel unterkunft |  |
| `karte.verwaltung` | profil | objekte | ziel verwaltung |  |
| `kat` | zwilling | objekte | ziel kat |  |
| `kat.art.aktion` | zwilling | objekte | {"element": "kat.art.aktion"} · ziel kat |  |
| `kat.art.entscheidung` | signale | stand |  |  |
| `kat.art.meldung` | zwilling | objekte | {"element": "kat.art.meldung"} · ziel kat |  |
| `kat.dom.ablaeufe` | zwilling | objekte | {"element": "kat.dom.ablaeufe"} · ziel kat |  |
| `kat.dom.geld` | zwilling | objekte | {"element": "kat.dom.geld"} · ziel kat |  |
| `kat.dom.kommunikation` | kommunikation | objekte | {"art": "faden"} |  |
| `kat.dom.konformitaet` | zwilling | objekte | {"element": "kat.dom.konformitaet"} · ziel kat |  |
| `kat.dom.leistung` | zwilling | objekte | {"element": "kat.dom.leistung"} · ziel kat |  |
| `kat.dom.planung` | wochenplan | stand |  |  |
| `kat.dom.ressourcen` | zwilling | objekte | {"element": "kat.dom.ressourcen"} · ziel kat |  |
| `kat.dom.terrain` | zwilling | objekte | {"element": "kat.dom.terrain"} · ziel kat |  |
| `kat.dom.zentral` | zwilling | objekte | {"element": "kat.dom.zentral"} · ziel kat |  |
| `kat.regel.1` | zwilling | objekte | {"element": "kat.regel.1"} · ziel org.stimme |  |
| `kat.regel.10` | zwilling | objekte | {"element": "kat.regel.10"} · ziel org.stimme |  |
| `kat.regel.11` | zwilling | objekte | {"element": "kat.regel.11"} · ziel org.stimme |  |
| `kat.regel.2` | zwilling | objekte | {"element": "kat.regel.2"} · ziel org.stimme |  |
| `kat.regel.3` | zwilling | objekte | {"element": "kat.regel.3"} · ziel org.stimme |  |
| `kat.regel.4` | zwilling | objekte | {"element": "kat.regel.4"} · ziel org.stimme |  |
| `kat.regel.5` | zwilling | objekte | {"element": "kat.regel.5"} · ziel org.stimme |  |
| `kat.regel.6` | zwilling | objekte | {"element": "kat.regel.6"} · ziel org.stimme |  |
| `kat.regel.7` | zwilling | objekte | {"element": "kat.regel.7"} · ziel org.stimme |  |
| `kat.regel.8` | zwilling | objekte | {"element": "kat.regel.8"} · ziel org.stimme |  |
| `kat.regel.9` | zwilling | objekte | {"element": "kat.regel.9"} · ziel org.stimme |  |
| `kette.abweichung` | signale | ablaeufe | {"element": "kette.abweichung"} |  |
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
| `kette.aufnahme` | signale | ablaeufe | {"element": "kette.aufnahme"} |  |
| `kette.aufnahme.1` | signale | ablaeufe | {"element": "kette.aufnahme.1"} |  |
| `kette.aufnahme.2` | signale | ablaeufe | {"element": "kette.aufnahme.2"} |  |
| `kette.aufnahme.3` | signale | ablaeufe | {"element": "kette.aufnahme.3"} |  |
| `kette.aufnahme.4` | signale | ablaeufe | {"element": "kette.aufnahme.4"} |  |
| `kette.aufnahme.5` | signale | ablaeufe | {"element": "kette.aufnahme.5"} |  |
| `kette.baustellenende` | baustelle | ablaeufe | {"element": "kette.baustellenende"} |  |
| `kette.baustellenende.1` | baustelle | ablaeufe | {"element": "kette.baustellenende.1"} |  |
| `kette.baustellenende.2` | baustelle | ablaeufe | {"element": "kette.baustellenende.2"} |  |
| `kette.baustellenende.3` | baustelle | ablaeufe | {"element": "kette.baustellenende.3"} |  |
| `kette.baustellenende.4` | baustelle | ablaeufe | {"element": "kette.baustellenende.4"} |  |
| `kette.baustellenende.5` | baustelle | ablaeufe | {"element": "kette.baustellenende.5"} |  |
| `kette.erneuerung_fuehrerschein` | fuhrpark | ablaeufe | {"element": "kette.erneuerung_fuehrerschein"} |  |
| `kette.erneuerung_fuehrerschein.1` | fuhrpark | ablaeufe | {"element": "kette.erneuerung_fuehrerschein.1"} |  |
| `kette.erneuerung_fuehrerschein.2` | fuhrpark | ablaeufe | {"element": "kette.erneuerung_fuehrerschein.2"} |  |
| `kette.erneuerung_material` | material | ablaeufe | {"element": "kette.erneuerung_material"} |  |
| `kette.erneuerung_material.1` | material | ablaeufe | {"element": "kette.erneuerung_material.1"} |  |
| `kette.erneuerung_material.2` | material | ablaeufe | {"element": "kette.erneuerung_material.2"} |  |
| `kette.erneuerung_nachweis` | verwaltung | ablaeufe | {"element": "kette.erneuerung_nachweis"} |  |
| `kette.erneuerung_nachweis.1` | verwaltung | ablaeufe | {"element": "kette.erneuerung_nachweis.1"} |  |
| `kette.erneuerung_nachweis.2` | verwaltung | ablaeufe | {"element": "kette.erneuerung_nachweis.2"} |  |
| `kette.erneuerung_tuev` | signale | ablaeufe | {"element": "kette.erneuerung_tuev"} |  |
| `kette.erneuerung_tuev.1` | signale | ablaeufe | {"element": "kette.erneuerung_tuev.1"} |  |
| `kette.erneuerung_tuev.2` | signale | ablaeufe | {"element": "kette.erneuerung_tuev.2"} |  |
| `kette.ersatz_schichten` | wochenplan | ablaeufe | {"element": "kette.ersatz_schichten"} |  |
| `kette.ersatz_schichten.1` | wochenplan | ablaeufe | {"element": "kette.ersatz_schichten.1"} |  |
| `kette.ersatz_schichten.2` | wochenplan | ablaeufe | {"element": "kette.ersatz_schichten.2"} |  |
| `kette.konzept` | signale | ablaeufe | {"element": "kette.konzept"} |  |
| `kette.mauer` | signale | ablaeufe | {"element": "kette.mauer"} |  |
| `kette.neuer_auftrag` | projekte | ablaeufe | {"element": "kette.neuer_auftrag"} |  |
| `kette.neuer_auftrag.1` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.1"} |  |
| `kette.neuer_auftrag.2` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.2"} |  |
| `kette.neuer_auftrag.3` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.3"} |  |
| `kette.neuer_auftrag.4` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.4"} |  |
| `kette.neuer_auftrag.5` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.5"} |  |
| `kette.neuer_auftrag.6` | projekte | ablaeufe | {"element": "kette.neuer_auftrag.6"} |  |
| `kette.sammelja` | signale | ablaeufe | {"element": "kette.sammelja"} |  |
| `kette.sollfaden` | signale | ablaeufe | {"element": "kette.sollfaden"} |  |
| `kette.veraltet` | signale | ablaeufe | {"element": "kette.veraltet"} |  |
| `kette.weiche` | signale | ablaeufe | {"element": "kette.weiche"} |  |
| `ki.feder` | zwilling | objekte | {"element": "ki.feder"} · ziel org.stimme |  |
| `korr.1` | zwilling | objekte | {"element": "korr.1"} · ziel ort.umsetzung |  |
| `korr.10` | zwilling | objekte | {"element": "korr.10"} · ziel ort.umsetzung |  |
| `korr.11` | zwilling | objekte | {"element": "korr.11"} · ziel ort.umsetzung |  |
| `korr.12` | zwilling | objekte | {"element": "korr.12"} · ziel ort.umsetzung |  |
| `korr.13` | zwilling | objekte | {"element": "korr.13"} · ziel ort.umsetzung |  |
| `korr.14` | zwilling | objekte | {"element": "korr.14"} · ziel ort.umsetzung |  |
| `korr.15` | zwilling | objekte | {"element": "korr.15"} · ziel ort.umsetzung |  |
| `korr.2` | zwilling | objekte | {"element": "korr.2"} · ziel ort.umsetzung |  |
| `korr.3` | zwilling | objekte | {"element": "korr.3"} · ziel ort.umsetzung |  |
| `korr.4` | zwilling | objekte | {"element": "korr.4"} · ziel ort.umsetzung |  |
| `korr.5` | zwilling | objekte | {"element": "korr.5"} · ziel ort.umsetzung |  |
| `korr.6` | zwilling | objekte | {"element": "korr.6"} · ziel ort.umsetzung |  |
| `korr.7` | zwilling | objekte | {"element": "korr.7"} · ziel ort.umsetzung |  |
| `korr.8` | zwilling | objekte | {"element": "korr.8"} · ziel ort.umsetzung |  |
| `korr.9` | zwilling | objekte | {"element": "korr.9"} · ziel ort.umsetzung |  |
| `kreuz.ersatz` | zwilling | objekte | {"element": "kreuz.ersatz"} · ziel zw.tuerme |  |
| `kreuz.glieder` | zwilling | objekte | {"element": "kreuz.glieder"} · ziel zw.tuerme |  |
| `lex.bruecke` | kraftstoff | stand |  |  |
| `luecke` | wochenplan | objekte | {"element": "luecke"} | im Haus g3 |
| `luecke.g2` | wochenplan | objekte | {"element": "luecke.g2"} | im Haus g2 |
| `luecke.g3` | wochenplan | objekte | {"element": "luecke.g3"} | im Haus g3 |
| `luecke.g4` | berichte | objekte | {"element": "luecke.g4"} | im Haus g4 |
| `luecke.g5` | berichte | objekte | {"element": "luecke.g5"} | im Haus g5 |
| `lv` | projekte | objekte | {"art": "projekt"} | LV : Verbrauch nicht gelesen, Projekt und Schichten der Woche |
| `ma.band` | mitarbeiter | objekte |  | der Mitarbeiter, den man öffnet (selbst = « Du ») |
| `matrix` | zwilling | objekte | {"element": "matrix"} · ziel zw.tuerme |  |
| `matrix.chefin` | profil | stand | ziel chefin |  |
| `matrix.einsatzleiter` | profil | stand | ziel einsatzleiter |  |
| `matrix.fahrgemeinschaft` | profil | stand | ziel fahrgemeinschaft |  |
| `matrix.fuhrpark` | profil | stand | ziel fuhrpark |  |
| `matrix.kraftstoff` | profil | stand | ziel kraftstoff |  |
| `matrix.lnb` | profil | stand | ziel lnb |  |
| `matrix.lohn` | — | — | — | kein Inneres (Lohn) |
| `matrix.master` | profil | stand | ziel master |  |
| `matrix.material` | profil | stand | ziel material |  |
| `matrix.projektmanager` | profil | stand | ziel projektmanager |  |
| `matrix.qm` | profil | stand | ziel qm |  |
| `matrix.statistiker` | profil | stand | ziel statistiker |  |
| `matrix.teamleiter` | profil | stand | ziel teamleiter |  |
| `matrix.unterkunft` | profil | stand | ziel unterkunft |  |
| `matrix.verwaltung` | profil | stand | ziel verwaltung |  |
| `mod.abweichungen` | zwilling | objekte | {"element": "mod.abweichungen"} · ziel ort.fenster |  |
| `mod.abwesenheiten` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `mod.antr` | antraege | objekte | {"ansicht": "antr"} |  |
| `mod.assistent` | zwilling | objekte | {"element": "mod.assistent"} · ziel ort.fenster |  |
| `mod.auditmappe` | qm | objekte | {"ansicht": "auditmappe"} |  |
| `mod.berichte` | berichte | objekte | {"ansicht": "berichte"} |  |
| `mod.bestaetigungen` | wochenplan | objekte | {"ansicht": "bestaetigungen"} |  |
| `mod.bilanz` | finanzen | objekte | {"ansicht": "bilanz"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.cockpit` | signale | objekte | {"ansicht": "cockpit"} |  |
| `mod.datencenter` | zwilling | objekte | {"element": "mod.datencenter"} · ziel ort.fenster |  |
| `mod.defizit` | finanzen | objekte | {"ansicht": "defizit"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.diagnose` | zwilling | objekte | {"element": "mod.diagnose"} · ziel ort.kanal |  |
| `mod.dokumentation` | verwaltung | objekte | {"ansicht": "dokumentation"} |  |
| `mod.dokumente` | verwaltung | objekte | {"ansicht": "dokumente"} |  |
| `mod.durchfuehrung` | berichte | objekte | {"ansicht": "durchfuehrung"} |  |
| `mod.entscheidungen` | signale | objekte | {"ansicht": "entscheidungen"} |  |
| `mod.fahrgemeinschaft` | fahrgemeinschaft | objekte | {"ansicht": "fahrgemeinschaft"} |  |
| `mod.finanzen` | finanzen | objekte | {"ansicht": "finanzen"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.fuel` | kraftstoff | objekte | {"ansicht": "fuel"} |  |
| `mod.fzadac` | fuhrpark | objekte | {"ansicht": "fzadac"} | teilweise: ADAC nicht gelesen |
| `mod.fzereignis` | fuhrpark | objekte | {"ansicht": "fzereignis"} |  |
| `mod.fzfahrten` | fuhrpark | objekte | {"ansicht": "fzfahrten"} | teilweise: Fahrten nicht gelesen |
| `mod.fzfuehrerschein` | fuhrpark | objekte | {"ansicht": "fzfuehrerschein"} | teilweise: Führerscheine nicht gelesen (persönliche Daten) |
| `mod.fzkosten` | fuhrpark | objekte | {"ansicht": "fzkosten"} | teilweise: Kfz-Kosten nicht gelesen |
| `mod.fzliste` | fuhrpark | objekte | {"ansicht": "fzliste"} |  |
| `mod.fzpostfach` | fuhrpark | objekte | {"ansicht": "fzpostfach"} | teilweise: Fahrzeugdokumente nicht gelesen |
| `mod.fzprotokoll` | fuhrpark | objekte | {"ansicht": "fzprotokoll"} |  |
| `mod.fzversicherung` | fuhrpark | objekte | {"ansicht": "fzversicherung"} | teilweise: Versicherungen nicht gelesen |
| `mod.fzwartung` | fuhrpark | objekte | {"ansicht": "fzwartung"} |  |
| `mod.fzzuord` | fuhrpark | objekte | {"ansicht": "fzzuord"} |  |
| `mod.gfcockpit` | signale | objekte | {"ansicht": "gfcockpit"} |  |
| `mod.konto` | verwaltung | objekte | {"ansicht": "konto"} |  |
| `mod.konzept` | zwilling | objekte | {"element": "mod.konzept"} · ziel ort.fenster |  |
| `mod.koord` | signale | objekte | {"ansicht": "koord"} |  |
| `mod.kosten` | finanzen | objekte | {"ansicht": "kosten"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.lage` | signale | objekte | {"ansicht": "lage"} |  |
| `mod.ln` | berichte | objekte | {"ansicht": "ln"} |  |
| `mod.loehne` | — | — | — | kein Inneres (Lohn) |
| `mod.lohn` | — | — | — | kein Inneres (Lohn) |
| `mod.lohnauto` | — | — | — | kein Inneres (Lohn) |
| `mod.lohnmonat` | — | — | — | kein Inneres (Lohn) |
| `mod.material` | material | objekte | {"ansicht": "material"} |  |
| `mod.matverfolgung` | material | objekte | {"ansicht": "matverfolgung"} |  |
| `mod.medizinisch` | — | — | — | kein Inneres (Gesundheitsdaten) |
| `mod.mein_zwilling` | mitarbeiter | objekte | {"ansicht": "mein_zwilling"} |  |
| `mod.monat` | finanzen | objekte | {"ansicht": "monat"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.msgs` | kommunikation | objekte | {"ansicht": "msgs"} |  |
| `mod.notation` | — | — | — | kein Inneres (keine Bewertung von Personen) |
| `mod.plan` | wochenplan | objekte | {"ansicht": "plan"} |  |
| `mod.postfach` | verwaltung | objekte | {"ansicht": "postfach"} |  |
| `mod.projekte` | projekte | objekte | {"ansicht": "projekte"} |  |
| `mod.psakleidung` | material | objekte | {"ansicht": "psakleidung"} | teilweise: PSA-Kleidung nicht gelesen |
| `mod.qmcockpit` | qm | objekte | {"ansicht": "qmcockpit"} |  |
| `mod.quartal` | finanzen | objekte | {"ansicht": "quartal"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.rentab` | finanzen | objekte | {"ansicht": "rentab"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.schulungen` | qm | objekte | {"ansicht": "schulungen"} |  |
| `mod.showroom` | zwilling | objekte | {"element": "mod.showroom"} · ziel ort.fenster |  |
| `mod.speicher` | verwaltung | objekte | {"ansicht": "speicher"} |  |
| `mod.stamm` | verwaltung | objekte | {"ansicht": "stamm"} |  |
| `mod.statkosten` | finanzen | objekte | {"ansicht": "statkosten"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.statzuord` | finanzen | objekte | {"ansicht": "statzuord"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `mod.tagesbericht` | berichte | objekte | {"ansicht": "tagesbericht"} |  |
| `mod.tagesbericht_stand` | berichte | objekte | {"ansicht": "tagesbericht_stand"} |  |
| `mod.tagesberichte_team` | berichte | objekte | {"ansicht": "tagesberichte_team"} |  |
| `mod.todos` | signale | objekte | {"ansicht": "todos"} |  |
| `mod.todosall` | signale | objekte | {"ansicht": "todosall"} |  |
| `mod.ueberwachung` | signale | objekte | {"ansicht": "ueberwachung"} |  |
| `mod.unbest` | wochenplan | objekte | {"ansicht": "unbest"} |  |
| `mod.unterkunft` | unterkunft | objekte | {"ansicht": "unterkunft"} |  |
| `mod.urlaubverw` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `mod.verlauf` | signale | objekte | {"ansicht": "verlauf"} |  |
| `mod.wa` | wochenplan | objekte | {"ansicht": "wa"} |  |
| `mod.ziele` | qm | objekte | {"ansicht": "ziele"} |  |
| `motor.uhr` | zwilling | objekte | {"element": "motor.uhr"} · ziel ort.zeit |  |
| `netz` | zwilling | objekte | ziel netz |  |
| `netz.abh` | zwilling | objekte | {"element": "netz.abh"} · ziel netz |  |
| `netz.fahrplan` | wochenplan | stand |  |  |
| `netz.lernen` | zwilling | objekte | {"element": "netz.lernen"} · ziel netz |  |
| `netz.motor` | zwilling | objekte | {"element": "netz.motor"} · ziel netz |  |
| `netz.pult` | zwilling | objekte | {"element": "netz.pult"} · ziel netz |  |
| `netz.rechnen` | zwilling | objekte | {"element": "netz.rechnen"} · ziel netz |  |
| `netz.schirme` | zwilling | objekte | {"element": "netz.schirme"} · ziel netz |  |
| `org.gedaechtnis` | zwilling | objekte | ziel org.gedaechtnis |  |
| `org.haende` | zwilling | objekte | ziel org.haende |  |
| `org.sim` | zwilling | objekte | ziel org.sim |  |
| `org.sinne` | zwilling | objekte | ziel org.sinne |  |
| `org.stimme` | kommunikation | objekte | {"art": "faden"} |  |
| `org.voraus` | zwilling | objekte | ziel org.voraus |  |
| `org.vorschlag` | zwilling | objekte | ziel org.vorschlag |  |
| `ort.fenster` | zwilling | objekte | ziel ort.fenster |  |
| `ort.kanal` | kommunikation | objekte | {"art": "faden"} |  |
| `ort.umsetzung` | zwilling | objekte | ziel ort.umsetzung |  |
| `ort.zeit` | zwilling | objekte | ziel ort.zeit |  |
| `phase.audit` | qm | stand |  |  |
| `phase.k1213` | zwilling | objekte | {"element": "phase.k1213"} · ziel ort.umsetzung |  |
| `phase.k1215` | zwilling | objekte | {"element": "phase.k1215"} · ziel ort.umsetzung |  |
| `phase.n0508` | zwilling | objekte | {"element": "phase.n0508"} · ziel ort.umsetzung |  |
| `phase.n1128` | zwilling | objekte | {"element": "phase.n1128"} · ziel ort.umsetzung |  |
| `phase.n1201` | zwilling | objekte | {"element": "phase.n1201"} · ziel ort.umsetzung |  |
| `phase.n1202` | zwilling | objekte | {"element": "phase.n1202"} · ziel ort.umsetzung |  |
| `phase.n1203` | zwilling | objekte | {"element": "phase.n1203"} · ziel ort.umsetzung |  |
| `phase.n1204` | zwilling | objekte | {"element": "phase.n1204"} · ziel ort.umsetzung |  |
| `phase.p1214` | zwilling | objekte | {"element": "phase.p1214"} · ziel ort.umsetzung |  |
| `phase.planspiel` | wochenplan | stand |  |  |
| `phase.q1` | zwilling | objekte | {"element": "phase.q1"} · ziel ort.umsetzung |  |
| `phase.q2` | zwilling | objekte | {"element": "phase.q2"} · ziel ort.umsetzung |  |
| `phase.q3` | zwilling | objekte | {"element": "phase.q3"} · ziel ort.umsetzung |  |
| `phase.q3011` | zwilling | objekte | {"element": "phase.q3011"} · ziel ort.umsetzung |  |
| `phase.q4` | zwilling | objekte | {"element": "phase.q4"} · ziel ort.umsetzung |  |
| `phase.q5` | zwilling | objekte | {"element": "phase.q5"} · ziel ort.umsetzung |  |
| `phase.q6` | zwilling | objekte | {"element": "phase.q6"} · ziel ort.umsetzung |  |
| `phase.spaeter` | zwilling | objekte | {"element": "phase.spaeter"} · ziel ort.umsetzung |  |
| `plan.dinge` | wochenplan | stand |  |  |
| `plan.organisation` | wochenplan | stand |  |  |
| `plan.stunde` | wochenplan | stand |  |  |
| `prof.chefin` | profil | stand | ziel chefin |  |
| `prof.cockpit` | profil | stand | {"element": "prof.cockpit"} · ziel chefin | im Haus prof.chefin |
| `prof.einsatzleiter` | profil | stand | ziel einsatzleiter |  |
| `prof.fahrgemeinschaft` | profil | stand | ziel fahrgemeinschaft |  |
| `prof.fuhrpark` | profil | stand | ziel fuhrpark |  |
| `prof.kraftstoff` | profil | stand | ziel kraftstoff |  |
| `prof.lnb` | profil | stand | ziel lnb |  |
| `prof.lohn` | — | — | — | kein Inneres (Lohn) |
| `prof.master` | profil | stand | ziel master |  |
| `prof.material` | profil | stand | ziel material |  |
| `prof.mitarbeiter` | profil | stand | ziel mitarbeiter |  |
| `prof.projektmanager` | profil | stand | ziel projektmanager |  |
| `prof.qm` | profil | stand | ziel qm |  |
| `prof.sakra` | — | — | — | kein Inneres (keine Familie des Zwillings) |
| `prof.statistiker` | profil | stand | ziel statistiker |  |
| `prof.teamleiter` | profil | stand | ziel teamleiter |  |
| `prof.unterkunft` | profil | stand | ziel unterkunft |  |
| `prof.verwaltung` | profil | stand | ziel verwaltung |  |
| `regler.autonomie` | zwilling | objekte | {"element": "regler.autonomie"} · ziel zw.tuerme |  |
| `regler.einstellen` | zwilling | objekte | {"element": "regler.einstellen"} · ziel zw.tuerme |  |
| `regler.fristen` | zwilling | objekte | {"element": "regler.fristen"} · ziel zw.tuerme |  |
| `regler.glieder` | zwilling | objekte | {"element": "regler.glieder"} · ziel zw.tuerme |  |
| `regler.schwellen` | zwilling | objekte | {"element": "regler.schwellen"} · ziel zw.tuerme |  |
| `regler.szenarien` | zwilling | objekte | {"element": "regler.szenarien"} · ziel zw.tuerme |  |
| `regler.uebersicht` | zwilling | objekte | {"element": "regler.uebersicht"} · ziel zw.tuerme |  |
| `regler.vergleich` | zwilling | objekte | {"element": "regler.vergleich"} · ziel zw.tuerme |  |
| `regler.verlauf` | signale | stand |  |  |
| `regler.ziele` | qm | stand |  |  |
| `ring` | zwilling | objekte | {"element": "ring"} · ziel zw.tuerme |  |
| `ring.beobachter` | zwilling | objekte | {"element": "ring.beobachter"} · ziel zw.tuerme |  |
| `ring.ist` | zwilling | objekte | {"element": "ring.ist"} · ziel zw.tuerme |  |
| `ring.regler` | zwilling | objekte | {"element": "ring.regler"} · ziel zw.tuerme |  |
| `ring.sigma` | zwilling | objekte | {"element": "ring.sigma"} · ziel zw.tuerme |  |
| `ring.soll` | zwilling | objekte | {"element": "ring.soll"} · ziel zw.tuerme |  |
| `ring.stell` | zwilling | objekte | {"element": "ring.stell"} · ziel zw.tuerme |  |
| `ring.unternehmen` | zwilling | objekte | {"element": "ring.unternehmen"} · ziel zw.tuerme |  |
| `rk.alarm` | zwilling | objekte | {"element": "rk.alarm"} · ziel zw.tuerme |  |
| `rk.beobachter` | zwilling | objekte | {"element": "rk.beobachter"} · ziel zw.tuerme |  |
| `rk.hebel` | zwilling | objekte | {"element": "rk.hebel"} · ziel zw.tuerme |  |
| `rk.lernen` | zwilling | objekte | {"element": "rk.lernen"} · ziel zw.tuerme |  |
| `rk.stoerung` | zwilling | objekte | ziel rk.stoerung |  |
| `rk.vergleich` | zwilling | objekte | {"element": "rk.vergleich"} · ziel zw.tuerme |  |
| `rk.vorsteuerung` | zwilling | objekte | {"element": "rk.vorsteuerung"} · ziel zw.tuerme |  |
| `rk.ziel` | zwilling | objekte | {"element": "rk.ziel"} · ziel zw.tuerme |  |
| `rk.zwilling` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `schalter.fiche` | zwilling | objekte | {"element": "schalter.fiche"} · ziel ort.umsetzung |  |
| `schalter.ohneFiche` | zwilling | objekte | {"element": "schalter.ohneFiche"} · ziel ort.umsetzung |  |
| `schalter.ohneRueckweg` | zwilling | objekte | {"element": "schalter.ohneRueckweg"} · ziel ort.umsetzung |  |
| `schicht` | wochenplan | stand |  |  |
| `schritt.1` | zwilling | objekte | {"element": "schritt.1"} · ziel ort.umsetzung |  |
| `schritt.2` | zwilling | objekte | {"element": "schritt.2"} · ziel ort.umsetzung |  |
| `schritt.3` | zwilling | objekte | {"element": "schritt.3"} · ziel ort.umsetzung |  |
| `schritt.4` | zwilling | objekte | {"element": "schritt.4"} · ziel ort.umsetzung |  |
| `schritt.5` | zwilling | objekte | {"element": "schritt.5"} · ziel ort.umsetzung |  |
| `schritt.6` | zwilling | objekte | {"element": "schritt.6"} · ziel ort.umsetzung |  |
| `schritt.7` | zwilling | objekte | {"element": "schritt.7"} · ziel ort.umsetzung |  |
| `schritt.8` | zwilling | objekte | {"element": "schritt.8"} · ziel ort.umsetzung |  |
| `schritt.weg` | zwilling | objekte | {"element": "schritt.weg"} · ziel ort.umsetzung |  |
| `schutz.1` | zwilling | objekte | {"element": "schutz.1"} · ziel org.haende |  |
| `schutz.2` | zwilling | objekte | {"element": "schutz.2"} · ziel org.haende |  |
| `schutz.3` | zwilling | objekte | {"element": "schutz.3"} · ziel org.haende |  |
| `schutz.4` | zwilling | objekte | {"element": "schutz.4"} · ziel org.haende |  |
| `sicht.leitstand` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `sicht.mein` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `sicht.regler` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `sig.abwesenheit_offen` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `sig.anforderung_ueberfaellig_anschlaege` | berichte | signale | {"code": "anforderung_ueberfaellig_anschlaege"} |  |
| `sig.anforderung_ueberfaellig_bestaetigung` | wochenplan | signale | {"code": "anforderung_ueberfaellig_bestaetigung"} |  |
| `sig.anforderung_ueberfaellig_checkliste` | berichte | signale | {"code": "anforderung_ueberfaellig_checkliste"} |  |
| `sig.anforderung_ueberfaellig_kraftstoff` | kraftstoff | signale | {"code": "anforderung_ueberfaellig_kraftstoff"} |  |
| `sig.anforderung_ueberfaellig_ln` | berichte | signale | {"code": "anforderung_ueberfaellig_ln"} |  |
| `sig.anforderung_ueberfaellig_verfuegbarkeit` | wochenplan | signale | {"code": "anforderung_ueberfaellig_verfuegbarkeit"} |  |
| `sig.aufgabe_blockiert` | signale | signale | {"code": "aufgabe_blockiert"} |  |
| `sig.aufgabe_ueberfaellig` | signale | signale | {"code": "aufgabe_ueberfaellig"} |  |
| `sig.beleg_fehlt` | kraftstoff | signale | {"code": "beleg_fehlt"} |  |
| `sig.bericht_kritisch` | berichte | signale | {"code": "bericht_kritisch"} |  |
| `sig.bestand_niedrig` | material | signale | {"code": "bestand_niedrig"} |  |
| `sig.dokument_auffaelligkeit` | verwaltung | signale | {"code": "dokument_auffaelligkeit"} |  |
| `sig.einweisung_fehlt` | qm | signale | {"code": "einweisung_fehlt"} |  |
| `sig.fahrt_nach_planaenderung` | fahrgemeinschaft | signale | {"code": "fahrt_nach_planaenderung"} |  |
| `sig.fahrzeug_bedarf` | fuhrpark | signale | {"code": "fahrzeug_bedarf"} |  |
| `sig.fahrzeug_tuev_laeuft_ab` | fuhrpark | signale | {"code": "fahrzeug_tuev_laeuft_ab"} |  |
| `sig.fuehrerschein_laeuft_ab` | fuhrpark | signale | {"code": "fuehrerschein_laeuft_ab"} |  |
| `sig.kette_schritt_wartet` | signale | signale | {"code": "kette_schritt_wartet"} |  |
| `sig.kontrolle_offen` | qm | signale | {"code": "kontrolle_offen"} |  |
| `sig.kraftstoff_offen` | kraftstoff | signale | {"code": "kraftstoff_offen"} |  |
| `sig.licht` | signale | signale | {"code": "licht"} |  |
| `sig.ln_abgelehnt` | berichte | signale | {"code": "ln_abgelehnt"} |  |
| `sig.ln_fehlt` | berichte | signale | {"code": "ln_fehlt"} |  |
| `sig.ln_freigabe_ohne_empfaenger` | berichte | signale | {"code": "ln_freigabe_ohne_empfaenger"} |  |
| `sig.ln_korrektur_angefordert` | berichte | signale | {"code": "ln_korrektur_angefordert"} |  |
| `sig.ln_ruecklauf_zu_pruefen` | berichte | signale | {"code": "ln_ruecklauf_zu_pruefen"} |  |
| `sig.ln_scan_ohne_zuordnung` | berichte | signale | {"code": "ln_scan_ohne_zuordnung"} |  |
| `sig.ln_unterschrift_fehlt` | berichte | signale | {"code": "ln_unterschrift_fehlt"} |  |
| `sig.ln_zuordnung_abweichung` | berichte | signale | {"code": "ln_zuordnung_abweichung"} |  |
| `sig.lohn_abrechnung_ungesehen` | — | — | — | kein Inneres (Lohn) |
| `sig.lohn_ist_abweichung` | — | — | — | kein Inneres (Lohn) |
| `sig.lv_alarm` | signale | signale | {"code": "lv_alarm"} |  |
| `sig.ma_nicht_planbar` | wochenplan | signale | {"code": "ma_nicht_planbar"} |  |
| `sig.material_nicht_bereit` | material | signale | {"code": "material_nicht_bereit"} |  |
| `sig.material_rueckgabe_ueberfaellig` | material | signale | {"code": "material_rueckgabe_ueberfaellig"} |  |
| `sig.monat_nicht_abschliessbar` | — | — | — | kein Inneres (Lohn) |
| `sig.nachweis_laeuft_ab` | verwaltung | signale | {"code": "nachweis_laeuft_ab"} |  |
| `sig.nk_bewertung_offen` | qm | signale | {"code": "nk_bewertung_offen"} |  |
| `sig.nk_frist_ueberschritten` | qm | signale | {"code": "nk_frist_ueberschritten"} |  |
| `sig.nk_wirksamkeit_offen` | qm | signale | {"code": "nk_wirksamkeit_offen"} |  |
| `sig.ohne` | signale | signale | {"code": "ohne"} | nur die Fiche (kein Haus in der Stadt) |
| `sig.pflicht_vor_einsatz` | qm | signale | {"code": "pflicht_vor_einsatz"} |  |
| `sig.rechnung_fehlt` | finanzen | signale | {"code": "rechnung_fehlt"} | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `sig.schicht_problem` | baustelle | signale | {"code": "schicht_problem"} |  |
| `sig.schicht_unbestaetigt` | wochenplan | signale | {"code": "schicht_unbestaetigt"} |  |
| `sig.tausch_offen` | antraege | signale | {"code": "tausch_offen"} |  |
| `sig.unterkunft_fehlt` | unterkunft | signale | {"code": "unterkunft_fehlt"} |  |
| `sim.ereignisse` | zwilling | objekte | {"element": "sim.ereignisse"} · ziel org.sim |  |
| `soll.g1` | projekte | objekte | {"element": "soll.g1"} | im Haus g1 |
| `soll.g2` | wochenplan | objekte | {"element": "soll.g2"} | im Haus g2 |
| `soll.g3` | wochenplan | objekte | {"element": "soll.g3"} | im Haus g3 |
| `soll.g4` | berichte | objekte | {"element": "soll.g4"} | im Haus g4 |
| `soll.g5` | berichte | objekte | {"element": "soll.g5"} | im Haus g5 |
| `soll.g6` | finanzen | stand | {"element": "soll.g6"} | im Haus g6 |
| `soll.g7` | finanzen | stand | {"element": "soll.g7"} | im Haus g7 |
| `soll.rang.1` | zwilling | objekte | {"element": "soll.rang.1"} · ziel zw.tuerme |  |
| `soll.rang.2` | zwilling | objekte | {"element": "soll.rang.2"} · ziel zw.tuerme |  |
| `soll.rang.3` | zwilling | objekte | {"element": "soll.rang.3"} · ziel zw.tuerme |  |
| `soll.rang.4` | zwilling | objekte | {"element": "soll.rang.4"} · ziel zw.tuerme |  |
| `soll.rang.5` | zwilling | objekte | {"element": "soll.rang.5"} · ziel zw.tuerme |  |
| `soll.rang.6` | zwilling | objekte | {"element": "soll.rang.6"} · ziel zw.tuerme |  |
| `start.1` | signale | stand |  |  |
| `start.2` | signale | stand |  |  |
| `start.3` | signale | stand |  |  |
| `start.4` | signale | stand |  |  |
| `start.5` | signale | stand |  |  |
| `start.6` | signale | stand |  |  |
| `start.7` | signale | stand |  |  |
| `start.8` | signale | stand |  |  |
| `stoer` | signale | stand |  |  |
| `stoer.ablauf` | signale | stand |  |  |
| `stoer.aufnahme` | signale | stand |  |  |
| `stoer.auftrag` | projekte | stand |  |  |
| `stoer.baustellenende` | baustelle | objekte |  | die Baustelle des Elements |
| `stoer.krank` | signale | stand |  | nur der Zustand « abwesend », nie der Grund |
| `stoer.ln_abgelehnt` | berichte | stand |  |  |
| `stoer.panne` | signale | stand |  |  |
| `stoer.planaenderung` | wochenplan | stand |  |  |
| `stoer.sicherheitsrisiko` | signale | stand |  |  |
| `stoer.sperrpause` | signale | stand |  |  |
| `stoer.unfall` | qm | stand |  |  |
| `ter` | profil | stand | {"element": "ter"} · ziel mitarbeiter | im Haus prof.mitarbeiter |
| `ter.aushang` | qm | stand |  |  |
| `ter.einreichen` | antraege | stand |  |  |
| `ter.fg` | fahrgemeinschaft | stand |  |  |
| `ter.heute` | mitarbeiter | objekte |  | der Mitarbeiter, den man öffnet (selbst = « Du ») |
| `ter.licht` | fahrgemeinschaft | stand |  |  |
| `ter.nachweise` | verwaltung | stand |  |  |
| `ter.punkte` | mitarbeiter | objekte |  | der Mitarbeiter, den man öffnet (selbst = « Du ») |
| `ter.tank` | kraftstoff | stand |  |  |
| `ter.unfall` | qm | stand |  |  |
| `totzeit.g1` | projekte | objekte | {"element": "totzeit.g1"} | im Haus g1 |
| `totzeit.g2` | wochenplan | objekte | {"element": "totzeit.g2"} | im Haus g2 |
| `totzeit.g3` | wochenplan | objekte | {"element": "totzeit.g3"} | im Haus g3 |
| `totzeit.g4` | berichte | objekte | {"element": "totzeit.g4"} | im Haus g4 |
| `totzeit.g5` | berichte | objekte | {"element": "totzeit.g5"} | im Haus g5 |
| `totzeit.g7` | finanzen | stand | {"element": "totzeit.g7"} | im Haus g7 |
| `uw.1` | wochenplan | stand |  |  |
| `uw.2` | zwilling | objekte | {"element": "uw.2"} · ziel org.sim |  |
| `uw.3` | antraege | stand |  |  |
| `uw.4` | fahrgemeinschaft | stand |  |  |
| `uw.5` | wochenplan | stand |  |  |
| `uw.6` | zwilling | objekte | {"element": "uw.6"} · ziel org.sim |  |
| `uw.7` | zwilling | objekte | {"element": "uw.7"} · ziel org.sim |  |
| `uw.geste` | zwilling | objekte | {"element": "uw.geste"} · ziel org.sim |  |
| `uw.kopie` | zwilling | objekte | {"element": "uw.kopie"} · ziel org.sim |  |
| `ver.chefin.teamleiter` | profil | objekte | ziel chefin |  |
| `ver.einsatzleiter.teamleiter` | profil | objekte | ziel einsatzleiter |  |
| `ver.fahrgemeinschaft.unterkunft` | profil | objekte | ziel fahrgemeinschaft |  |
| `ver.fuhrpark.kraftstoff` | profil | objekte | ziel fuhrpark |  |
| `ver.kraftstoff.fuhrpark` | profil | objekte | ziel kraftstoff |  |
| `ver.lnb.projektmanager` | profil | objekte | ziel lnb |  |
| `ver.lohn.chefin` | — | — | — | kein Inneres (Lohn) |
| `ver.master.chefin` | profil | objekte | ziel master |  |
| `ver.material.fuhrpark` | profil | objekte | ziel material |  |
| `ver.projektmanager.lnb` | profil | objekte | ziel projektmanager |  |
| `ver.qm.verwaltung` | profil | objekte | ziel qm |  |
| `ver.statistiker.projektmanager` | profil | objekte | ziel statistiker |  |
| `ver.teamleiter.einsatzleiter` | profil | objekte | ziel teamleiter |  |
| `ver.unterkunft.fahrgemeinschaft` | profil | objekte | ziel unterkunft |  |
| `ver.verwaltung.qm` | profil | objekte | ziel verwaltung |  |
| `verh.abwesenheit_ersatz` | wochenplan | stand |  | nur der Zustand « abwesend », nie der Grund |
| `verh.antr_tausch_vorschuss` | — | — | — | kein Inneres (Lohn) |
| `verh.arbeitsunfall_gf_alarm` | qm | stand |  |  |
| `verh.aufgabe_abweichung` | signale | stand |  |  |
| `verh.aufgaben_wirkung` | signale | stand |  |  |
| `verh.aushang_vor_schicht` | wochenplan | stand |  |  |
| `verh.band` | zwilling | objekte | {"element": "verh.band"} · ziel ort.fenster |  |
| `verh.band_handeln` | zwilling | objekte | {"element": "verh.band_handeln"} · ziel ort.fenster |  |
| `verh.berichte_ursachenkette` | berichte | stand |  |  |
| `verh.bestaetigung_akte_risiko` | wochenplan | stand |  |  |
| `verh.bestaetigung_erinnerung` | wochenplan | stand |  |  |
| `verh.bestaetigung_risiko` | wochenplan | stand |  |  |
| `verh.bilanz_verhindert` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `verh.cockpit_stundenkette` | signale | stand |  |  |
| `verh.datencenter_eingang_objekt` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `verh.defizit_ursache_kette` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `verh.diagnose_gesundheit` | zwilling | objekte | {"element": "verh.diagnose_gesundheit"} · ziel ort.fenster |  |
| `verh.diagnose_vorhersage` | wochenplan | stand |  |  |
| `verh.dokumentation_leitfaeden` | verwaltung | stand |  |  |
| `verh.dokumentation_objekt` | verwaltung | stand |  |  |
| `verh.durchfuehrung_abgleich` | berichte | stand |  |  |
| `verh.fahrgemeinschaft_plan` | fahrgemeinschaft | stand |  |  |
| `verh.finanzen_wirtschaftlichkeit` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `verh.fuhrpark_eingang_fahrzeug` | fuhrpark | stand |  |  |
| `verh.fuhrpark_fahrten_plan` | fuhrpark | stand |  |  |
| `verh.fuhrpark_kosten_prognose` | fuhrpark | stand |  |  |
| `verh.fuhrpark_plan` | fuhrpark | stand |  |  |
| `verh.gf_kette` | zwilling | objekte | {"element": "verh.gf_kette"} · ziel ort.fenster |  |
| `verh.kontrolle_risiko` | qm | stand |  |  |
| `verh.kosten_je_baustelle_prognose` | baustelle | objekte |  | die Baustelle des Elements |
| `verh.kosten_zuordnung_vorschlag` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `verh.kraftstoff_plan` | kraftstoff | stand |  |  |
| `verh.listen_nach_stunden` | zwilling | objekte | {"element": "verh.listen_nach_stunden"} · ziel ort.fenster |  |
| `verh.ln_postfach_erwartet` | berichte | stand |  |  |
| `verh.ln_vorbereitet_geprueft` | berichte | stand |  |  |
| `verh.mappe_ursache` | zwilling | objekte | {"element": "verh.mappe_ursache"} · ziel ort.fenster |  |
| `verh.material_bestand` | material | stand |  |  |
| `verh.material_rueckgaben` | material | stand |  |  |
| `verh.meine_aufgaben_wirkung` | signale | stand |  |  |
| `verh.msgs_anfragen_wirkung` | kommunikation | objekte | {"art": "faden"} |  |
| `verh.nachricht_aufgabe` | signale | stand |  |  |
| `verh.nachweis_gegen_plan` | wochenplan | stand |  |  |
| `verh.nk_wirksamkeit` | zwilling | objekte | {"element": "verh.nk_wirksamkeit"} · ziel ort.fenster |  |
| `verh.notation_fakten` | — | — | — | kein Inneres (keine Bewertung von Personen) |
| `verh.periode_prognose` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `verh.plan_abdeckung` | wochenplan | stand |  |  |
| `verh.plan_ablauf` | wochenplan | stand |  |  |
| `verh.plan_auffaellig` | wochenplan | stand |  |  |
| `verh.plan_ersatz_wirkung` | wochenplan | stand |  |  |
| `verh.plan_wirkung_vor_speichern` | wochenplan | stand |  |  |
| `verh.projekte_huelle` | projekte | stand |  |  |
| `verh.projektierung_bedarf` | projekte | stand |  |  |
| `verh.psa_vor_schicht` | material | stand |  |  |
| `verh.speicher_belege` | kraftstoff | stand |  |  |
| `verh.speicher_rueckgaengig` | verwaltung | stand |  |  |
| `verh.stamm_nachweis_ein_austritt` | verwaltung | stand |  |  |
| `verh.tagesbericht_ist_checkin` | berichte | stand |  |  |
| `verh.tagesbericht_vorbelegt` | kraftstoff | stand |  |  |
| `verh.unterkunft_plan` | unterkunft | stand |  |  |
| `verh.unterweisung_vor_schicht` | wochenplan | stand |  |  |
| `verh.urlaub_wirkung` | antraege | objekte | {"titel": "Abwesenheit"} | nur der Zustand « abwesend », nie der Grund |
| `verh.verlauf_gedaechtnis` | signale | stand |  |  |
| `verh.verlauf_rueckgaengig` | signale | stand |  |  |
| `verh.vorsorge_vor_schicht` | wochenplan | stand |  |  |
| `verh.wirtschaftlichkeit_prognose` | zwilling | objekte | {"element": "verh.wirtschaftlichkeit_prognose"} · ziel ort.fenster |  |
| `verh.zeitbefund_abgleich` | wochenplan | stand |  |  |
| `verh.ziele_ist` | zwilling | objekte | {"element": "verh.ziele_ist"} · ziel ort.fenster |  |
| `verteilung.geldschritte` | zwilling | objekte | {"element": "verteilung.geldschritte"} · ziel org.stimme |  |
| `weiche.ausschreibung_qm` | projekte | stand |  |  |
| `weiche.bilanz_eingang` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `weiche.buchhaltung` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `weiche.einsatzleitung` | zwilling | objekte | {"element": "weiche.einsatzleitung"} · ziel org.sinne |  |
| `weiche.fuhrpark_uebergabe` | fuhrpark | stand |  |  |
| `weiche.lager_fuhrpark` | fuhrpark | stand |  |  |
| `weiche.ln_ausgang` | berichte | stand |  |  |
| `weiche.material_logistik` | material | stand |  |  |
| `weiche.personal_lohn` | — | — | — | kein Inneres (Lohn) |
| `weiche.projekt_altlasten_steuer` | projekte | stand |  |  |
| `weiche.qm` | qm | stand |  |  |
| `weiche.rechnung_unterkunft` | unterkunft | stand |  |  |
| `weiche.rechnungswesen` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `weiche.sicherung` | qm | stand |  |  |
| `weiche.steuer` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `weiche.tank_ln` | kraftstoff | stand |  |  |
| `weiche.verwaltung` | verwaltung | stand |  |  |
| `wochenplan.zwilling` | wochenplan | stand |  |  |
| `ww.1` | signale | stand |  |  |
| `ww.10` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1002` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1003` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1006` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1008` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1014` | wochenplan | objekte | {"element": "ww.1014"} | im Haus g3 |
| `ww.1021` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1049` | zwilling | objekte | {"element": "ww.1049"} · ziel org.sinne |  |
| `ww.1053` | signale | stand |  |  |
| `ww.1061` | verwaltung | stand |  |  |
| `ww.1066` | zwilling | objekte | {"element": "ww.1066"} · ziel rk.stoerung |  |
| `ww.1067` | material | stand |  |  |
| `ww.1068` | wochenplan | stand |  |  |
| `ww.1070` | fuhrpark | stand |  |  |
| `ww.1072` | zwilling | objekte | {"element": "ww.1072"} · ziel rk.stoerung |  |
| `ww.1073` | zwilling | objekte | {"element": "ww.1073"} · ziel rk.stoerung |  |
| `ww.1077` | zwilling | objekte | {"element": "ww.1077"} · ziel rk.stoerung |  |
| `ww.1078` | zwilling | objekte | {"element": "ww.1078"} · ziel rk.stoerung |  |
| `ww.1079` | verwaltung | stand |  |  |
| `ww.1081` | zwilling | objekte | {"element": "ww.1081"} · ziel zw.tuerme |  |
| `ww.1082` | wochenplan | stand | {"element": "ww.1082"} | im Haus bed.gleis |
| `ww.1089` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1091` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1093` | zwilling | objekte | {"element": "ww.1093"} · ziel zw.tuerme |  |
| `ww.1099` | wochenplan | objekte | {"element": "ww.1099"} | im Haus g3 |
| `ww.11` | zwilling | objekte | {"element": "ww.11"} · ziel zw.tuerme |  |
| `ww.1116` | zwilling | objekte | {"element": "ww.1116"} · ziel org.sinne |  |
| `ww.1117` | zwilling | objekte | {"element": "ww.1117"} · ziel org.sinne |  |
| `ww.1118` | zwilling | objekte | {"element": "ww.1118"} · ziel org.sinne |  |
| `ww.1128` | zwilling | objekte | {"element": "ww.1128"} · ziel ort.fenster |  |
| `ww.1140` | unterkunft | stand |  |  |
| `ww.1145` | wochenplan | stand |  |  |
| `ww.1146` | wochenplan | stand |  |  |
| `ww.1147` | zwilling | objekte | {"element": "ww.1147"} · ziel org.haende |  |
| `ww.1149` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `ww.1160` | zwilling | objekte | {"element": "ww.1160"} · ziel org.sinne |  |
| `ww.1172` | zwilling | objekte | {"element": "ww.1172"} · ziel org.haende |  |
| `ww.1179` | zwilling | objekte | {"element": "ww.1179"} · ziel org.sinne |  |
| `ww.1193` | zwilling | objekte | {"element": "ww.1193"} · ziel org.haende |  |
| `ww.12` | signale | stand |  |  |
| `ww.1205` | zwilling | objekte | {"element": "ww.1205"} · ziel org.sinne |  |
| `ww.1207` | wochenplan | stand |  |  |
| `ww.1221` | wochenplan | stand |  |  |
| `ww.1222` | zwilling | objekte | {"element": "ww.1222"} · ziel netz |  |
| `ww.1227` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `ww.1228` | signale | stand |  |  |
| `ww.1229` | zwilling | objekte | {"element": "ww.1229"} · ziel kat |  |
| `ww.1233` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1238` | zwilling | objekte | {"element": "ww.1238"} · ziel kat |  |
| `ww.1241` | antraege | stand |  |  |
| `ww.1252` | — | — | — | kein Inneres (Lohn) |
| `ww.1253` | profil | stand | {"element": "ww.1253"} · ziel teamleiter | im Haus prof.teamleiter |
| `ww.1256` | zwilling | objekte | {"element": "ww.1256"} · ziel org.stimme |  |
| `ww.1278` | zwilling | objekte | {"element": "ww.1278"} · ziel zw.tuerme |  |
| `ww.1284` | finanzen | stand | {"element": "ww.1284"} | im Haus g7 |
| `ww.1296` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1298` | zwilling | objekte | {"element": "ww.1298"} · ziel zw.tuerme |  |
| `ww.1299` | zwilling | objekte | {"element": "ww.1299"} · ziel kat |  |
| `ww.13` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1300` | zwilling | objekte | {"element": "ww.1300"} · ziel org.stimme |  |
| `ww.1301` | qm | stand |  |  |
| `ww.1302` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1303` | — | — | — | kein Inneres (Lohn) |
| `ww.1304` | kraftstoff | stand |  |  |
| `ww.1305` | fahrgemeinschaft | stand |  |  |
| `ww.1306` | unterkunft | stand |  |  |
| `ww.1307` | unterkunft | stand |  |  |
| `ww.1308` | material | stand |  |  |
| `ww.1309` | zwilling | objekte | {"element": "ww.1309"} · ziel org.gedaechtnis |  |
| `ww.1310` | qm | stand |  |  |
| `ww.1311` | zwilling | objekte | {"element": "ww.1311"} · ziel org.vorschlag |  |
| `ww.1312` | wochenplan | stand |  |  |
| `ww.1313` | projekte | stand |  |  |
| `ww.1314` | qm | stand |  |  |
| `ww.1317` | projekte | objekte | {"element": "ww.1317"} | im Haus g1 |
| `ww.1318` | wochenplan | stand |  |  |
| `ww.1319` | unterkunft | stand |  |  |
| `ww.1331` | projekte | objekte | {"element": "ww.1331"} | im Haus g1 |
| `ww.1339` | zwilling | objekte | {"element": "ww.1339"} · ziel org.sinne |  |
| `ww.1342` | zwilling | objekte | {"element": "ww.1342"} · ziel ort.fenster |  |
| `ww.1343` | wochenplan | stand |  |  |
| `ww.1346` | wochenplan | stand |  |  |
| `ww.1348` | antraege | stand |  |  |
| `ww.1349` | verwaltung | stand |  |  |
| `ww.1352` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1353` | signale | stand |  |  |
| `ww.1354` | wochenplan | stand |  |  |
| `ww.1355` | projekte | stand |  |  |
| `ww.1356` | zwilling | objekte | {"element": "ww.1356"} · ziel org.sinne |  |
| `ww.1361` | verwaltung | stand |  |  |
| `ww.1364` | zwilling | objekte | {"element": "ww.1364"} · ziel org.gedaechtnis |  |
| `ww.14` | verwaltung | stand |  |  |
| `ww.15` | zwilling | objekte | {"element": "ww.15"} · ziel ort.fenster |  |
| `ww.1565` | zwilling | objekte | {"element": "ww.1565"} · ziel rk.stoerung |  |
| `ww.16` | kommunikation | objekte | {"art": "faden"} |  |
| `ww.1604` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1607` | zwilling | objekte | {"element": "ww.1607"} · ziel org.haende |  |
| `ww.1612` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1616` | zwilling | objekte | {"element": "ww.1616"} · ziel netz |  |
| `ww.1618` | zwilling | objekte | {"element": "ww.1618"} · ziel netz |  |
| `ww.1620` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1634` | zwilling | objekte | {"element": "ww.1634"} · ziel netz |  |
| `ww.1648` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1650` | zwilling | objekte | {"element": "ww.1650"} · ziel netz |  |
| `ww.1660` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1662` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1664` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1670` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1672` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1674` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1678` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1680` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.17` | qm | stand |  |  |
| `ww.1700` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.1704` | zwilling | objekte | {"element": "ww.1704"} · ziel netz |  |
| `ww.1706` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.18` | berichte | stand |  |  |
| `ww.19` | signale | stand |  |  |
| `ww.2` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.20` | projekte | stand |  |  |
| `ww.21` | berichte | objekte | {"element": "ww.21"} | im Haus g5 |
| `ww.22` | qm | stand |  |  |
| `ww.23` | kraftstoff | stand |  |  |
| `ww.24` | zwilling | objekte | {"element": "ww.24"} · ziel ort.fenster |  |
| `ww.25` | material | stand |  |  |
| `ww.26` | unterkunft | stand |  |  |
| `ww.27` | zwilling | objekte | {"element": "ww.27"} · ziel ort.fenster |  |
| `ww.28` | verwaltung | stand |  |  |
| `ww.29` | qm | stand |  |  |
| `ww.3` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.30` | zwilling | objekte | {"element": "ww.30"} · ziel org.gedaechtnis |  |
| `ww.31` | material | stand |  |  |
| `ww.32` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.33` | zwilling | objekte | {"element": "ww.33"} · ziel org.sinne |  |
| `ww.34` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.35` | projekte | stand |  |  |
| `ww.36` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.37` | zwilling | objekte | {"element": "ww.37"} · ziel org.haende |  |
| `ww.38` | zwilling | objekte | {"element": "ww.38"} · ziel zw.tuerme |  |
| `ww.39` | zwilling | objekte | {"element": "ww.39"} · ziel org.sinne |  |
| `ww.4` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.40` | zwilling | objekte | {"element": "ww.40"} · ziel org.stimme |  |
| `ww.41` | zwilling | objekte | {"element": "ww.41"} · ziel ort.fenster |  |
| `ww.42` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.43` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.44` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.45` | finanzen | stand | {"element": "ww.45"} | im Haus g7 |
| `ww.46` | verwaltung | stand | {"element": "ww.46"} | im Haus bed.person_regel |
| `ww.47` | zwilling | objekte | {"element": "ww.47"} · ziel zw.tuerme |  |
| `ww.48` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.49` | zwilling | objekte | {"element": "ww.49"} · ziel org.haende |  |
| `ww.5` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.50` | wochenplan | stand |  |  |
| `ww.51` | antraege | stand |  |  |
| `ww.52` | fahrgemeinschaft | stand |  |  |
| `ww.53` | wochenplan | stand |  |  |
| `ww.54` | zwilling | objekte | {"element": "ww.54"} · ziel org.haende |  |
| `ww.55` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.56` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.57` | — | — | — | kein Inneres (keine Familie des Zwillings) |
| `ww.58` | zwilling | objekte | {"element": "ww.58"} · ziel kat |  |
| `ww.6` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.7` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.8` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `ww.9` | — | — | — | kein Inneres (kein Haus in der Stadt, nur die Fiche) |
| `zeit.28` | zwilling | objekte | {"element": "zeit.28"} · ziel ort.zeit |  |
| `zeit.achse` | zwilling | objekte | {"element": "zeit.achse"} · ziel zw.tuerme |  |
| `zeit.band` | zwilling | objekte | {"element": "zeit.band"} · ziel ort.zeit |  |
| `zeit.f.abl` | zwilling | objekte | {"element": "zeit.f.abl"} · ziel ort.zeit |  |
| `zeit.f.kette` | zwilling | objekte | {"element": "zeit.f.kette"} · ziel ort.zeit |  |
| `zeit.f.lage` | signale | stand |  |  |
| `zeit.f.machbarkeit` | zwilling | objekte | {"element": "zeit.f.machbarkeit"} · ziel ort.zeit |  |
| `zeit.f.montag` | zwilling | objekte | {"element": "zeit.f.montag"} · ziel ort.zeit |  |
| `zeit.f.ruhezeit` | zwilling | objekte | {"element": "zeit.f.ruhezeit"} · ziel ort.zeit |  |
| `zeit.f.team` | zwilling | objekte | {"element": "zeit.f.team"} · ziel ort.zeit |  |
| `zeit.f.voraus` | zwilling | objekte | {"element": "zeit.f.voraus"} · ziel ort.zeit |  |
| `zeit.f.wirkung` | zwilling | objekte | {"element": "zeit.f.wirkung"} · ziel ort.zeit |  |
| `zeit.frische` | zwilling | objekte | {"element": "zeit.frische"} · ziel ort.zeit |  |
| `zeit.geist.kw47` | zwilling | objekte | {"element": "zeit.geist.kw47"} · ziel org.gedaechtnis |  |
| `zeit.geist.kw48` | zwilling | objekte | {"element": "zeit.geist.kw48"} · ziel org.gedaechtnis |  |
| `zeit.geist.kw49` | zwilling | objekte | {"element": "zeit.geist.kw49"} · ziel org.gedaechtnis |  |
| `zeit.geist.kw50` | zwilling | objekte | {"element": "zeit.geist.kw50"} · ziel org.gedaechtnis |  |
| `zeit.historie` | zwilling | objekte | {"element": "zeit.historie"} · ziel ort.zeit |  |
| `zeit.jetzt` | zwilling | objekte | {"element": "zeit.jetzt"} · ziel ort.zeit |  |
| `zeit.kw01` | zwilling | objekte | {"element": "zeit.kw01"} · ziel org.voraus |  |
| `zeit.kw02` | zwilling | objekte | {"element": "zeit.kw02"} · ziel org.voraus |  |
| `zeit.kw47` | zwilling | objekte | {"element": "zeit.kw47"} · ziel org.gedaechtnis |  |
| `zeit.kw48` | zwilling | objekte | {"element": "zeit.kw48"} · ziel org.gedaechtnis |  |
| `zeit.kw49` | zwilling | objekte | {"element": "zeit.kw49"} · ziel org.gedaechtnis |  |
| `zeit.kw50` | zwilling | objekte | {"element": "zeit.kw50"} · ziel org.gedaechtnis |  |
| `zeit.kw51` | zwilling | objekte | {"element": "zeit.kw51"} · ziel ort.zeit |  |
| `zeit.kw52` | zwilling | objekte | {"element": "zeit.kw52"} · ziel org.voraus |  |
| `zeit.kw53` | zwilling | objekte | {"element": "zeit.kw53"} · ziel org.voraus |  |
| `zeit.leiter` | zwilling | objekte | {"element": "zeit.leiter"} · ziel ort.zeit |  |
| `zeit.lernband` | zwilling | objekte | {"element": "zeit.lernband"} · ziel zw.tuerme |  |
| `zeit.monat` | finanzen | stand |  | nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen) |
| `zeit.montag` | zwilling | objekte | {"element": "zeit.montag"} · ziel ort.zeit |  |
| `zeit.montag.ersatz` | zwilling | objekte | {"element": "zeit.montag.ersatz"} · ziel ort.zeit |  |
| `zeit.naechste` | zwilling | objekte | {"element": "zeit.naechste"} · ziel ort.zeit |  |
| `zeit.ph.ph002` | zwilling | objekte | {"element": "zeit.ph.ph002"} · ziel ort.zeit |  |
| `zeit.ph.ph009` | zwilling | objekte | {"element": "zeit.ph.ph009"} · ziel ort.zeit |  |
| `zeit.ph.ph020` | zwilling | objekte | {"element": "zeit.ph.ph020"} · ziel ort.zeit |  |
| `zeit.ph.ph021` | zwilling | objekte | {"element": "zeit.ph.ph021"} · ziel ort.zeit |  |
| `zeit.ph.ph037` | zwilling | objekte | {"element": "zeit.ph.ph037"} · ziel ort.zeit |  |
| `zeit.ph.ph038` | zwilling | objekte | {"element": "zeit.ph.ph038"} · ziel ort.zeit |  |
| `zeit.ph.ph039` | zwilling | objekte | {"element": "zeit.ph.ph039"} · ziel ort.zeit |  |
| `zeit.ph.ph040` | zwilling | objekte | {"element": "zeit.ph.ph040"} · ziel ort.zeit |  |
| `zeit.ph.ph041` | zwilling | objekte | {"element": "zeit.ph.ph041"} · ziel ort.zeit |  |
| `zeit.ph.ph042` | zwilling | objekte | {"element": "zeit.ph.ph042"} · ziel ort.zeit |  |
| `zeit.ph.ph043` | zwilling | objekte | {"element": "zeit.ph.ph043"} · ziel ort.zeit |  |
| `zeit.ph.ph044` | zwilling | objekte | {"element": "zeit.ph.ph044"} · ziel ort.zeit |  |
| `zeit.ph.ph045` | zwilling | objekte | {"element": "zeit.ph.ph045"} · ziel ort.zeit |  |
| `zeit.ph.ph046` | zwilling | objekte | {"element": "zeit.ph.ph046"} · ziel ort.zeit |  |
| `zeit.ph.ph047` | zwilling | objekte | {"element": "zeit.ph.ph047"} · ziel ort.zeit |  |
| `zeit.ph.ph048` | zwilling | objekte | {"element": "zeit.ph.ph048"} · ziel ort.zeit |  |
| `zeit.ph.ph049` | zwilling | objekte | {"element": "zeit.ph.ph049"} · ziel ort.zeit |  |
| `zeit.ph.ph050` | zwilling | objekte | {"element": "zeit.ph.ph050"} · ziel ort.zeit |  |
| `zeit.ph.ph051` | zwilling | objekte | {"element": "zeit.ph.ph051"} · ziel ort.zeit |  |
| `zeit.ph.ph052` | zwilling | objekte | {"element": "zeit.ph.ph052"} · ziel ort.zeit |  |
| `zeit.ph.ph054` | zwilling | objekte | {"element": "zeit.ph.ph054"} · ziel ort.zeit |  |
| `zeit.ph.ph056` | zwilling | objekte | {"element": "zeit.ph.ph056"} · ziel ort.zeit |  |
| `zeit.ph.ph058` | zwilling | objekte | {"element": "zeit.ph.ph058"} · ziel ort.zeit |  |
| `zeit.ph.ph059` | zwilling | objekte | {"element": "zeit.ph.ph059"} · ziel ort.zeit |  |
| `zeit.ph.ph060` | zwilling | objekte | {"element": "zeit.ph.ph060"} · ziel ort.zeit |  |
| `zeit.ph.ph061` | zwilling | objekte | {"element": "zeit.ph.ph061"} · ziel ort.zeit |  |
| `zeit.ph.ph062` | zwilling | objekte | {"element": "zeit.ph.ph062"} · ziel ort.zeit |  |
| `zeit.ph.ph063` | zwilling | objekte | {"element": "zeit.ph.ph063"} · ziel ort.zeit |  |
| `zeit.ph.ph066` | zwilling | objekte | {"element": "zeit.ph.ph066"} · ziel ort.zeit |  |
| `zeit.ph.ph069` | zwilling | objekte | {"element": "zeit.ph.ph069"} · ziel ort.zeit |  |
| `zeit.ph.ph070` | zwilling | objekte | {"element": "zeit.ph.ph070"} · ziel ort.zeit |  |
| `zeit.quer` | zwilling | objekte | {"element": "zeit.quer"} · ziel zw.tuerme |  |
| `zeit.regler` | zwilling | objekte | {"element": "zeit.regler"} · ziel ort.zeit |  |
| `zeit.rueckblick` | zwilling | objekte | {"element": "zeit.rueckblick"} · ziel ort.zeit |  |
| `zeit.soll.1` | zwilling | objekte | {"element": "zeit.soll.1"} · ziel zw.tuerme |  |
| `zeit.soll.2` | zwilling | objekte | {"element": "zeit.soll.2"} · ziel zw.tuerme |  |
| `zeit.soll.3` | zwilling | objekte | {"element": "zeit.soll.3"} · ziel zw.tuerme |  |
| `zeit.v.profil` | zwilling | objekte | {"element": "zeit.v.profil"} · ziel zw.tuerme |  |
| `zeit.v.projekt` | projekte | stand |  |  |
| `zeit.v.schicht` | wochenplan | stand |  |  |
| `zeit.v.unternehmen` | zwilling | objekte | {"element": "zeit.v.unternehmen"} · ziel zw.tuerme |  |
| `zeit.vorschau` | zwilling | objekte | {"element": "zeit.vorschau"} · ziel ort.zeit |  |
| `zeit.vorwoche` | wochenplan | stand |  |  |
| `zeit.woche` | wochenplan | stand |  |  |
| `zeit.zoom.profil` | zwilling | objekte | {"element": "zeit.zoom.profil"} · ziel zw.tuerme |  |
| `zeit.zoom.projekt` | projekte | stand |  |  |
| `zeit.zoom.schicht` | wochenplan | stand |  |  |
| `zeit.zoom.unternehmen` | zwilling | objekte | {"element": "zeit.zoom.unternehmen"} · ziel zw.tuerme |  |
| `ziel.chefin.1` | profil | stand | ziel chefin |  |
| `ziel.chefin.2` | profil | stand | ziel chefin |  |
| `ziel.chefin.3` | profil | stand | ziel chefin |  |
| `ziel.chefin.4` | profil | stand | ziel chefin |  |
| `ziel.einsatzleiter.1` | profil | stand | ziel einsatzleiter |  |
| `ziel.einsatzleiter.2` | profil | stand | ziel einsatzleiter |  |
| `ziel.einsatzleiter.3` | profil | stand | ziel einsatzleiter |  |
| `ziel.einsatzleiter.4` | profil | stand | ziel einsatzleiter |  |
| `ziel.einsatzleiter.5` | profil | stand | ziel einsatzleiter |  |
| `ziel.fahrgemeinschaft.1` | profil | stand | ziel fahrgemeinschaft |  |
| `ziel.fahrgemeinschaft.2` | profil | stand | ziel fahrgemeinschaft |  |
| `ziel.fuhrpark.1` | profil | stand | ziel fuhrpark |  |
| `ziel.fuhrpark.2` | profil | stand | ziel fuhrpark |  |
| `ziel.fuhrpark.3` | profil | stand | ziel fuhrpark |  |
| `ziel.kraftstoff.1` | profil | stand | ziel kraftstoff |  |
| `ziel.kraftstoff.2` | profil | stand | ziel kraftstoff |  |
| `ziel.kraftstoff.3` | profil | stand | ziel kraftstoff |  |
| `ziel.lnb.1` | profil | stand | ziel lnb |  |
| `ziel.lnb.2` | profil | stand | ziel lnb |  |
| `ziel.lnb.3` | profil | stand | ziel lnb |  |
| `ziel.lohn.1` | — | — | — | kein Inneres (Lohn) |
| `ziel.lohn.2` | — | — | — | kein Inneres (Lohn) |
| `ziel.lohn.3` | — | — | — | kein Inneres (Lohn) |
| `ziel.lohn.4` | — | — | — | kein Inneres (Lohn) |
| `ziel.master.1` | profil | stand | ziel master |  |
| `ziel.master.2` | profil | stand | ziel master |  |
| `ziel.master.3` | profil | stand | ziel master |  |
| `ziel.master.4` | profil | stand | ziel master |  |
| `ziel.master.5` | profil | stand | ziel master |  |
| `ziel.material.1` | profil | stand | ziel material |  |
| `ziel.material.2` | profil | stand | ziel material |  |
| `ziel.material.3` | profil | stand | ziel material |  |
| `ziel.projektmanager.1` | profil | stand | ziel projektmanager |  |
| `ziel.projektmanager.2` | profil | stand | ziel projektmanager |  |
| `ziel.projektmanager.3` | profil | stand | ziel projektmanager |  |
| `ziel.qm.1` | profil | stand | ziel qm |  |
| `ziel.qm.2` | profil | stand | ziel qm |  |
| `ziel.qm.3` | profil | stand | ziel qm |  |
| `ziel.qm.4` | profil | stand | ziel qm |  |
| `ziel.qm.5` | profil | stand | ziel qm |  |
| `ziel.statistiker.1` | profil | stand | ziel statistiker |  |
| `ziel.statistiker.2` | profil | stand | ziel statistiker |  |
| `ziel.teamleiter.1` | profil | stand | ziel teamleiter |  |
| `ziel.teamleiter.2` | profil | stand | ziel teamleiter |  |
| `ziel.teamleiter.3` | profil | stand | ziel teamleiter |  |
| `ziel.unterkunft.1` | profil | stand | ziel unterkunft |  |
| `ziel.unterkunft.2` | profil | stand | ziel unterkunft |  |
| `ziel.unterkunft.3` | profil | stand | ziel unterkunft |  |
| `ziel.verwaltung.1` | profil | stand | ziel verwaltung |  |
| `ziel.verwaltung.2` | profil | stand | ziel verwaltung |  |
| `ziel.verwaltung.3` | profil | stand | ziel verwaltung |  |
| `ziel.verwaltung.4` | profil | stand | ziel verwaltung |  |
| `zw.kompass` | zwilling | objekte | {"element": "zw.kompass"} · ziel zw.tuerme |  |
| `zw.leitstand` | zwilling | objekte | {"element": "zw.leitstand"} · ziel zw.tuerme |  |
| `zw.netz` | zwilling | objekte | {"element": "zw.netz"} · ziel zw.tuerme |  |
| `zw.regler` | zwilling | objekte | {"element": "zw.regler"} · ziel zw.tuerme |  |
| `zw.tuerme` | zwilling | objekte | ziel zw.tuerme |  |
