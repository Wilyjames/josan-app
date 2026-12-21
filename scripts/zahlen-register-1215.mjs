#!/usr/bin/env node
// ============================================================
//  Z · ZAHLEN 1215 (15.12.2026) — LE REGISTRE DES CHIFFRES DU JUMEAU.
//  Une ligne par chiffre montré sur un écran du jumeau : écran et composant ; moteur (fichier#fonction) ; période, base,
//  unité ; corrections 1–15 (REPRISE-COORDINATION-1215 §5) qui le touchent ; valeur d'OR calculée à la main sur un monde
//  FIXE « (erfunden) » (src/__tests__/zahlen-1215/welt.js), avec son calcul, en UTC et à Berlin ; état (richtig / falsch)
//  et banc. Écrit docs/zahlen/REGISTER-1215.json et .md. `--pruefen` : vérifie que les deux fichiers sont à jour.
//  Bancs : src/__tests__/zahlen-1215/zahlen-1215.test.js (« richtig »), wartet-auf-korrektur.test.js (« falsch » :
//  l'or CORRIGÉ, rouge tant que la correction n'est pas posée, hors delta vert), koharenz-1215.test.js (entre écrans).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const BANC = "src/__tests__/zahlen-1215/zahlen-1215.test.js";
const WARTET = "src/__tests__/zahlen-1215/wartet-auf-korrektur.test.js";

// ------------------------------------------------------------ les écrans (schirm, komponente, motor, période, welt)
const S = {
  KET: { schirm: "Zwilling › Kette", komponente: "src/modules/zwillingRegler/kettePremium/KettePremium.jsx", motor: "src/modules/zwillingRegler/kettePremium/wahrheit.js#ketteBerechnen",
    periode: "KW 49–50 · 30.11.–13.12.2026 (heute So 13.12., 08:14 Berlin)", welt: "W1 (hotfix-kette-1213.welt.js)" },
  ZIE: { schirm: "Zwilling › Ziele (Kette der Stunde)", komponente: "src/modules/zwillingRegler/reglerPremium/KettenZielBand.jsx + ZielePremium (Held)", motor: "src/modules/zwillingRegler/reglerPremium/modell.js#ketteZiele, gesamtziel",
    periode: "KW 49–50 · 30.11.–13.12.2026", welt: "W1 (hotfix-kette-1213.welt.js)" },
  LEI: { schirm: "Leitstand › Lage", komponente: "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx", motor: "src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen, heldSatz",
    periode: "KW 50 · Mo 07.12.–Sa 12.12.2026 (geschlossene Tage ; heute So 13.12.)", welt: "W1L (kette-im-leitstand-1214.welt.js)" },
  REK: { schirm: "Leitstand › Regelkreis schließt die Lücke", komponente: "src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx", motor: "src/modules/zwillingRegler/q1Konzept/regelschleife.js#schleifeSchritt, schleifeStarten",
    periode: "KW 50 · Mo 07.12.–Sa 12.12.2026", welt: "W1L" },
  ABL: { schirm: "Regler › Ziele › Abläufe", komponente: "src/modules/zwillingRegler/reglerPremium (AblaufZiele)", motor: "src/modules/zwillingRegler/reglerPremium/modell.js#ablaufZiele, gesamtziel",
    periode: "letzte 28 Tage (Stand 13.12.2026)", welt: "W2 (hotfix-regler-1213.welt.js)" },
  SEL: { schirm: "Regler › Selbstständigkeit (Vorschau)", komponente: "src/modules/zwillingRegler/selbst (Vorschau)", motor: "src/modules/zwillingRegler/selbst/selbst.js#vorschauSatz",
    periode: "heute (Einstellung, keine Woche)", welt: "661 / 104 (Konzept V2, R56)" },
  SZE: { schirm: "Regler › Szenario › Frist", komponente: "src/modules/zwillingRegler/reglerPremium (Fristvergleich)", motor: "src/modules/zwillingRegler/reglerPremium/modell.js#fristVergleich",
    periode: "letzte 28 Tage, neu gespielt", welt: "W2" },
  MAB: { schirm: "Einsatzsteuerung › Woche prüfen (Machbarkeit)", komponente: "src/modules/einsatzsteuerung (Woche prüfen)", motor: "src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen (+ src/lib/zwilling/paar1215.js)",
    periode: "KW 52 · Mo 21.12.2026, Nacht 22:00–06:00", welt: "W3" },
  MUS: { schirm: "Zwilling › Machbarkeit eines Auftrags (Unterkunft, Material)", komponente: "src/modules/zwillingRegler (Machbarkeit)", motor: "src/lib/zwilling/machbarkeit.js#machbarkeit (+ paar1215.js#unterkunftNaechte, Material je Nacht)",
    periode: "Nächte 12.–16.10.2026", welt: "W4 (Musterstadt, _musterstadt-welt.js)" },
  ABD: { schirm: "Zwilling › Vorausblick › Abdeckung je KW", komponente: "src/modules/zwillingRegler/premium/VorausblickPremium.jsx (l. 46–50, „Deckung je KW“ ; zwilling:premium_ueberall_1213 an in der Prod)", motor: "src/lib/bedarfsprognose.js#bedarfsprognose + src/modules/zwillingRegler/etape6/vorausblick.js#abdeckung4Wochen",
    periode: "KW 52 · 21.–27.12.2026", welt: "W3" },
  VO2: { schirm: "Zwilling › Vorausblick › Machbarkeit je KW", komponente: "src/modules/zwillingRegler/q3/VorausO2.jsx", motor: "src/modules/zwillingRegler/q3/vorausO2.js#machbarkeitJeKw, machbarkeitKachel",
    periode: "KW 52 · 21.–27.12.2026", welt: "W3" },
  NBS: { schirm: "Regler › Vergleich › Neue Baustelle", komponente: "src/modules/zwillingRegler/q2 (Neue Baustelle)", motor: "src/modules/zwillingRegler/q2/neueBaustelle.js#neueBaustelleSimulieren",
    periode: "KW 52 · Mo 21.–Fr 25.12.2026", welt: "W5" },
  BED: { schirm: "Leitstand › Was die Arbeit blockiert (Bedingungen)", komponente: "src/modules/zwillingRegler/premium/kachelHf1214.jsx", motor: "src/modules/zwillingRegler/stundenKette.js#bedingungenMessen + leitstand/ausnahmen.js#zustandKacheln",
    periode: "Schicht Mi 16.12.2026", welt: "W6" },
  WIR: { schirm: "Leitstand › Kette › „hängt zusammen mit“", komponente: "src/modules/zwillingRegler/ketteReste1214/KetteResteKarte.jsx (WirkungZeilen)", motor: "src/modules/zwillingRegler/q6/wirkung.js#wirkungGemessen, korrelation + q6/wirkungDatum.js#gemeinsam",
    periode: "6 Wochen, Mo 02.11.–Mo 07.12.2026", welt: "W7" },
  TEAM: { schirm: "Digitaler Zwilling › Kalender (Berichte des Teams)", komponente: "src/modules/tagesbericht/components/DigZwLage.jsx", motor: "src/modules/tagesbericht/logic.js#teamKennzahlen + digzwLage.js#kalenderLage",
    periode: "Dezember 2026, 01.–15.12. (heute Di 15.12.)", welt: "W8" },
  MZ: { schirm: "Mein Zwilling › Fokus", komponente: "src/modules/tagesbericht (Mein Zwilling)", motor: "src/modules/tagesbericht/meinZwillingFokus.js#fokusEintraege, fokusZahlen",
    periode: "heute Di 15.12.2026 und diese Woche (KW 51)", welt: "W9" },
  KRA: { schirm: "Zwilling › Vorausblick › Kraftstoff je KW", komponente: "src/modules/zwillingRegler/q3/VorausO2.jsx (Kraftstoff)", motor: "src/modules/zwillingRegler/q3/vorausO2.js#kraftstoffJeKw, kraftstoffKachel",
    periode: "KW 52 · 21.–27.12.2026", welt: "W10" },
  MON: { schirm: "Leitstand › Lage (am Montag)", komponente: "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx", motor: "src/modules/zwillingRegler/leitstandPremium/modell.js#leitstandRechnen",
    periode: "KW 51 · Mo 14.12.2026 (geschlossener Tag ; heute Di 15.12.)", welt: "W11" },
  GRZ: { schirm: "Einsatzsteuerung › Woche prüfen (Ruhezeit)", komponente: "src/modules/einsatzsteuerung (Woche prüfen)", motor: "src/modules/einsatzsteuerung/wochePruefen.js#wochePruefen + src/lib/zwilling/paar1215.js#zeitfenster",
    periode: "So 27.12. / Mo 28.12.2026 ; Nächte 24./25.10.2026 und 27./28.03.2027", welt: "W12" },
  ROB: { schirm: "alle Wochen-Ansichten (Kette, Lage, Vorausblick)", komponente: "die Ansichten, die eine Woche nachladen (Kette : useStundenKetteDaten)",
    motor: "src/modules/zwillingRegler/stundenKetteLaden.js#useStundenKetteDaten (+ src/lib/hotfixPeriode1215.js, reprise/k1014-1215)",
    periode: "Wechsel KW 51 (Mo 14.12.2026) → KW 52 (Mo 21.12.2026) während der Rechnung", welt: "KW 51 = 312 Std., KW 52 = 287 Std. (erfunden)" },
};

// ------------------------------------------------------------ les lignes
// z(id, écran, base, unité, corrections, wert, anzeige, calcul, extra)
const Z = [];
function z(id, s, basis, einheit, korrekturen, wert, anzeige, rechnung, x = {}) {
  Z.push({ id, ...S[s], basis, einheit, korrekturen, gold: { wert, anzeige, rechnung, UTC: anzeige, "Europe/Berlin": anzeige },
    stand: x.wartet ? "falsch" : "richtig", ...(x.prod !== undefined ? { prod_heute: x.prod } : {}), ...(x.heute !== undefined ? { heute: x.heute } : {}),
    ...(x.wartet ? { wartet_auf: x.wartet } : {}), ...(x.hinweis ? { hinweis: x.hinweis } : {}), ...(x.r ? { abnahme: x.r } : {}),
    banc: x.ohneBanc ? `fehlt — ${x.ohneBanc}` : x.bancBei ? x.bancBei : `${x.wartet ? WARTET : BANC} › ${id}` });
}
const KB = "alle beauftragten Stunden der Fenster (aus Wochenplan)";

// Kette (W1)
z("Z-KET-01", "KET", KB, "Std.", [8], 1052, "1.052 Std.", "KW 49 : A 20×8 + 4×5 (Sa storniert) + B 15×8 + C 15×8 + D 8×8,6 = 160 + 20 + 120 + 120 + 68,8 = 488,8 ; KW 50 : A 22×8 + B 15×8 + C 15×8 + D 10×8 + E 8×8,4 = 176 + 120 + 120 + 80 + 67,2 = 563,2 ; 488,8 + 563,2 = 1.052");
z("Z-KET-02", "KET", "Beauftragt 1.052", "Std.", [], [1032, 20], "1.032 Std. − 20 Std.", "1.052 − 4×5 (Samstag KW 49 storniert) = 1.032 ; Verlust 20");
z("Z-KET-03", "KET", "Geplant 1.032", "Std.", [], [964.8, 67.2], "964,8 Std. − 67,2 Std.", "1.032 − 8×8,4 (Baustelle E, KW 50, zwei Personen nicht bestätigt) = 964,8 ; Verlust 67,2");
z("Z-KET-04", "KET", "Bestätigt 964,8", "Std.", [13], [472, 492.8, 0], "472 Std. + 492,8 Std. noch nicht erfasst", "belegt durch LN : KW 49 A 160 + B 120 + C (120 − Fr abgelehnt 3×8 = 24) = 376 ; KW 50 A Mo–Mi 3×4×8 = 96 → 472 ; offen 964,8 − 472 = 492,8 (kein Verlust)", { r: ["R27"] });
z("Z-KET-05", "KET", "Beauftragt 1.052, bis „Nachgewiesen“", "Std. und %", [8], 472, "472 Std. · bis „Nachgewiesen“ · 44,9 %", "LN akzeptiert/unterschrieben = 472 ; 472 / 1.052 = 44,87 % → 44,9 %", { r: ["R52"] });
z("Z-KET-06", "KET", "Beauftragt 1.052", "Std. und %", [8], 87.2, "87,2 Std. · 8,3 % der beauftragten Stunden", "Verluste 20 (Geplant) + 67,2 (Bestätigt) = 87,2 ; 87,2 / 1.052 = 8,29 % → 8,3 % ; die 492,8 offenen Std. sind kein Verlust");
z("Z-KET-07", "KET", "Verlust je Glied", "Std.", [8], "bestaetigt", "Engpass: Bestätigt (− 67,2 Std.)", "größter Verlust : Bestätigt 67,2 > Geplant 20 > sonst 0");
z("Z-KET-08", "KET", "Fenster der Kette", "Datum", [8], "KW 49–50 · 30.11.–13.12.2026", "Zeitraum: KW 49–50 · 30.11.–13.12.2026", "Montag KW 49 = 30.11.2026 bis heute So 13.12.2026");
z("Z-KET-09", "KET", "Lesezeit", "Uhr (Berlin)", [], "Stand 08:14 Uhr", "Stand 08:14 Uhr", "07:14Z = 08:14 Uhr in Berlin (MEZ, UTC+1) ; in UTC und in Berlin gleich geschrieben");
z("Z-KET-10", "KET", "geplante Schichten der nächsten 4 Wochen", "Std. und Fälle", [], ["blockiert", 64, 2], "64 Std. · 2 Fälle", "Einweisung fehlt : KW 51 A Mo + Di, je 4 Personen × 8 = 32 → 64 Std. ; 2 Fälle");
z("Z-KET-11", "KET", "geplante Schichten der nächsten 4 Wochen", "Std. und Fälle", [], ["blockiert", 24, 1], "24 Std. · 1 Fall", "TÜV läuft ab : KW 52 C Mi, 3 Personen × 8 = 24 Std. ; 1 Fall");
z("Z-KET-12", "KET", "Kraftstoff-Belege", "Fälle", [], ["faelle", 3], "3 Fälle", "3 Kraftstoff-Belege offen (Fälle, keine Stunden)");
z("Z-KET-13", "KET", "geplante Schichten der nächsten 4 Wochen", "Schichten", [], ["ok", 128], "128 Schichten geprüft", "4 Wochen × (A 5 Tage × 4 + C 4 Tage × 3 = 32) = 128");
z("Z-KET-14", "KET", "Bestätigt 964,8", "Std.", [], [null, "nicht_erfasst", 964.8], "noch nicht erfasst · 964,8 Std.", "Freigabe nicht gelesen → nicht erfasst ; offen = Bestätigt 964,8 (keine falsche 0)");
z("Z-KET-15", "KET", "—", "—", [], [null, false, "ohne_quelle"], "nicht gemessen", "Bilanz ohne Quelle → nicht gemessen (keine falsche 0)");
// Ziele (W1)
z("Z-ZIE-01", "ZIE", "Beauftragt 1.052, bis „Nachgewiesen“", "%", [8], [0.9171, 964.8, 1052, "Nachgewiesen"], "91,7 % der Stunden ohne Verlust, bis „Nachgewiesen“ · 964,8 von 1.052 Std · KW 49–50", "1.052 − 20 − 67,2 = 964,8 ohne Verlust ; 964,8 / 1.052 = 91,71 % ; letztes gemessenes Glied : Nachgewiesen (Freigegeben, Bilanz ohne Messung)", { r: ["R52"] });
z("Z-ZIE-02", "ZIE", "Verlust je Glied", "Std.", [8], ["Bestätigt", 67.2], "Engpass ist „Bestätigt“ (− 67,2 Std.)", "größter Verlust : Bestätigt 67,2");
z("Z-ZIE-03", "ZIE", "Beauftragt 1.052", "Std.", [8], 87.2, "87,2 Std. verloren gegangen", "20 + 67,2 = 87,2");
z("Z-ZIE-04", "ZIE", "Beauftragt 1.052", "Std. und %", [], [1032, 0.981], "1.032 Std. · 98,1 %", "1.032 / 1.052 = 98,10 %");
z("Z-ZIE-05", "ZIE", "Beauftragt 1.052", "Std. und %", [13], [472, 0.4487, 492.8, "gemessen"], "472 Std. · 44,9 % · + 492,8 Std. noch nicht erfasst", "472 / 1.052 = 44,87 % ; offen 964,8 − 472 = 492,8");
// Leitstand (W1L)
z("Z-LEI-01", "LEI", "Beauftragt KW 50 = 563,2, bis Bilanz", "%", [8], [0, 563.2], "0 % in der Bilanz · 0 von 563,2 Std. in der Bilanz · KW 50", "Bilanz KW 50 = 0 (nichts abgerechnet) ; 0 / 563,2 = 0 %", { prod: "0 % nachgewiesen am Ende der Kette (ohne Basis und KW)", r: ["R52"], hinweis: "Basis, KW und letztes Glied (in der Bilanz) : hotfix:lesbar_1215 und Korrektur 8 (reprise/k8912b-1215)" });
z("Z-LEI-12", "LEI", "Beauftragt KW 50 = 563,2 ; Bilanz 0", "Std.", [8, 13], ["zu prüfen", "563,2 Std."], "563,2 Std. zu prüfen.", "Korrektur 13 : was nicht in der Bilanz ist, ist zu prüfen, nie verloren : 563,2 − 0 = 563,2", { prod: "„Durchgeführt“ verliert die meisten Stunden: − 40 Std. (falsch : Bestätigt verliert 67,2)", hinweis: "Prod heute (ohne Korrektur 13) : hotfix:zahlen_1215 korrigiert den Satz von leitstandPremium/modell.js#heldSatz zu „„Durchgeführt“ liegt am weitesten unter seinem Soll: − 107,2 Std.“ (Banc hotfix-zahlen-1215 ④) ; mit hotfix:pruefen_statt_verlust_1215 ersetzt der Held diesen Satz" });
z("Z-LEI-13", "LEI", "Beauftragt KW 50 = 563,2 ; Bilanz 0 ; Durchgeführt unter Soll", "Stunden", [8, 13], ["563,2 Stunden", "107,2 Std."], "Stunden zu prüfen 563,2 Stunden · Hier hängt es gerade: Durchführung 107,2 Std. unter dem Soll von „Durchgeführt“", "Kachel : 563,2 − 0 (Bilanz) = 563,2 ; Engpass Durchgeführt : 563,2 − 456 = 107,2", { prod: "107 Stunden (auf ganze Stunden gerundet ; dieselbe Seite schreibt 107,2 Std.) — mit Korrektur 13 ohne diesen Schlüssel : „563 Stunden“ neben „0 von 563,2 Std.“", hinweis: "korrigiert von hotfix:zahlen_1215 (dieser Zweig) : lageHf1214.js#stundenKlar behält die Dezimale" });
z("Z-LEI-02", "LEI", "aus Wochenplan, KW 50", "Std.", [], 563.2, "563,2 Std.", "A 22×8 + B 15×8 + C 15×8 + D 10×8 + E 8×8,4 = 176 + 120 + 120 + 80 + 67,2 = 563,2");
z("Z-LEI-03", "LEI", "Beauftragt 563,2", "Std.", [], [496, 67.2], "496 Std. − 67,2 Std.", "563,2 − E 8×8,4 = 496");
z("Z-LEI-04", "LEI", "Bestätigt 496", "Std.", [13], [280, 40, 176], "280 Std. erfasst · − 40 Std. · 176 Std. offen", "Ist : A Mo–Do 16×8 = 128 − A Mi 3 nicht durchgeführt 24 + A Fr anwesend 4×8 = 32 + B Mo–Do (12 − 2)×8 = 80 + D Mo–Do 8×8 = 64 → 280 ; Verlust A Mi 24 + B Di 16 = 40 ; offen 496 − 280 − 40 = 176");
z("Z-LEI-05", "LEI", "Durchgeführt (wirksam 456)", "Std.", [], [72, 384], "72 Std. · 384 Std. offen", "LN unterschrieben A Mo–Mi 3×4×8 = 96 − A Mi 3×8 = 24 → 72 ; offen 456 − 72 = 384");
z("Z-LEI-06", "LEI", "Nachgewiesen", "Std.", [], [0, 456], "0 Std. · 456 Std. offen", "keine Bilanz in KW 50 : 0 ; offen 456");
z("Z-LEI-07", "LEI", "Beauftragt 563,2 ; Bilanz 0", "Std.", [8, 13], [563.2, "h"], "Kachel „Stunden zu prüfen“ 563,2 Std.", "Korrektur 13 : 563,2 beauftragt − 0 in der Bilanz = 563,2 zu prüfen (vorher : 67,2 + 40 = 107,2 „Lücke“)", { hinweis: "Fenster KW 50 : die Kette (Z-KET-06, KW 49–50) zeigt 87,2 — siehe Kohärenz E3 ; „zu prüfen“ auch für 107,2 — Kohärenz E7" });
z("Z-LEI-08", "LEI", "Soll je Glied (100 % der Vorstufe)", "Std.", [8, 13], ["Durchgeführt", "107,2 Std. unter dem Soll von „Durchgeführt“"], "Engpass Durchgeführt · 107,2 Std. unter dem Soll von „Durchgeführt“", "Soll Durchgeführt = Beauftragt 563,2 ; wirksam 456 → 563,2 − 456 = 107,2 unter Soll", { hinweis: "Kette und Ziele nennen „Bestätigt“ (größter Verlust, KW 49–50) — siehe Kohärenz E2" });
z("Z-LEI-09", "LEI", "Beauftragt KW 49 = 488,8, bis Bilanz", "%", [8], [0.123, 488.8], "KW 49: 12 %", "Bilanz KW 49 = LV-Abruf 60 Std. (Projekt Nord, 03.12.) ; 60 / 488,8 = 12,27 % → 12 %");
z("Z-LEI-10", "LEI", "Lücke 107,2", "% und Std.", [], [1, 107.2], "Einsatzleitung 100 % · 107,2 Std.", "die ganze Lücke 107,2 liegt bei der Einsatzleitung : 107,2 / 107,2 = 100 %");
z("Z-REG-04", "REK", "Soll des Engpass-Glieds", "Std.", [10], ["vorschlag", 4, 107.2], "„Durchgeführt“ liegt 107,2 Std. unter seinem Soll.", "wie Z-LEI-08 : 563,2 − 456 = 107,2", { hinweis: "die Seite schreibt „107,2 Std.“ : heute ersetzt hotfix:texte_1214 (AN in der Prod) das „h“ des Textes im DOM ; mit hotfix:hebel_beleg_1215 (reprise/k1014-1215) schreibt schon der Text „Std.“" });
// Abläufe (W2)
z("Z-ABL-01", "ABL", "alle Schritte der 3 aktiven Abläufe, 28 Tage", "%", [], [0.831, 71, 12], "83,1 % fristgerecht · 71 Schritte, 12 zu spät", "42 + 18 + 11 = 71 Schritte ; 5 + 6 + 1 = 12 zu spät ; 59 / 71 = 83,10 %");
z("Z-ABL-02", "ABL", "aktive Abläufe", "Abläufe", [], 2, "2 unter Soll", "Abwesenheit 88,1 < 90 ; Tankkontrolle 66,7 < 95 ; Fahrzeug 90,9 ≥ 90");
z("Z-ABL-03", "ABL", "42 Schritte", "% und Pkt.", [], [88.1, 90, -1.9, "ausgangswert"], "88,1 % · −1,9 Pkt. · Soll 90 %", "37 / 42 = 88,10 % ; Soll 90 (Ausgangswert) ; 88,1 − 90 = −1,9");
z("Z-ABL-04", "ABL", "18 Schritte", "% und Pkt.", [], [66.7, 95, -28.3, "leitung"], "66,7 % · −28,3 Pkt. · Soll 95 %", "12 / 18 = 66,67 % ; Soll 95 (Leitung) ; 66,7 − 95 = −28,3");
z("Z-ABL-05", "ABL", "11 Schritte", "% und Pkt.", [], [90.9, 90, 0.9], "90,9 % · +0,9 Pkt. · Soll 90 %", "10 / 11 = 90,91 % ; 90,9 − 90 = +0,9");
z("Z-ABL-06", "ABL", "12 Wochen", "%", [], 77.3, "erreichbar 77,3 %", "beste 4 Wochen 80, 78, 76, 75 → 309 / 4 = 77,25 → 77,3");
z("Z-ABL-07", "ABL", "8 Wochen", "Pkt.", [], -3.5, "−3,5 Pkt.", "letzte 4 Wochen (69, 72, 66, 67) = 68,5 ; davor (72, 70, 75, 71) = 72 ; 68,5 − 72 = −3,5");
z("Z-ABL-08", "ABL", "18 Schritte, neu gespielt", "% und Pkt.", [], [88.9, 22.2], "Frist für „Belege abgleichen“ auf 5 Werktage statt 3 Werktage: 88,9 % fristgerecht (+22,2 Pkt.)", "5 Werktage : 2 von 18 zu spät → 16 / 18 = 88,89 % ; 88,9 − 66,7 = +22,2");
z("Z-ABL-09", "ABL", "26 Abläufe", "Abläufe", [], 23, "23 Abläufe ohne Schritte in den letzten 4 Wochen", "26 Modelle − 3 aktive = 23");
z("Z-REG-01", "SEL", "Katalog 765 = 661 + 104", "Aktionen", [12], "661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn", "661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn", "eingestellt 661 ; bleiben 104 (Lohn 14 + Projekte 40 + eigene 50)", { prod: "661 Aktionen laufen von allein · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn", r: ["R56"], hinweis: "richtig mit hotfix:lesbar_1215 (Zug, À POSER) ; der Rest der Korrektur 12 : Z-REG-02" });
z("Z-REG-03", "SZE", "42 Schritte, neu gespielt", "Schritte und Pkt.", [], [5, 0, 11.9], "5 zu spät → 0 · +11,9 Pkt.", "Schritt 2 mit 4 Tagen : 0 von 42 zu spät ; 100 − 88,1 = +11,9");
// Machbarkeit (W3) — clé du train hotfix:machbarkeit_paar_1215 (corrections 1–3)
const P1 = "[2, 0, null] : „keine Lücke“ — X zweimal gezählt";
z("Z-MAB-01", "MAB", "Posten der Woche", "Posten", [1], [2, 1, 1], "1 Posten fehlt · 2 offen", "A und B je 1 SI in derselben Nacht ; nur X → X deckt 1 Posten ; 2 − 1 = 1 fehlt", { prod: P1, r: ["R01"] });
z("Z-MAB-02", "MAB", "Posten der Woche", "Posten", [1], [2, 1, 1], "1 Posten fehlt · 2 offen", "A SI, B SA, selbe Stunden ; X hat beide Scheine, arbeitet aber nur einmal → 1 fehlt", { prod: P1, r: ["R37"] });
z("Z-MAB-03", "MAB", "Posten der Woche", "Posten und Kästen", [1], [3, 1, 2], "2 Posten fehlen · 1 Kasten", "1 Kasten mit 3 SI, nur X → 3 − 1 = 2 fehlen, 1 Kasten mit Lücke", { prod: "[3, 1, null]", r: ["R39"] });
z("Z-MAB-04", "MAB", "Posten der Woche", "Posten und Kästen", [1], [3, 2, 2], "2 Posten fehlen · 2 Kästen", "3 Kästen mit je 1 SI, nur X → 3 − 1 = 2 fehlen, 2 Kästen mit Lücke", { prod: "[3, 0, null] : „keine Lücke“", r: ["R39"] });
z("Z-MAB-09", "MAB", "Posten der Woche", "Posten", [1], [2, 0, 2, 0], "0 Posten fehlen · umgekehrt 0", "A SI, B SA ; X (SI + SA), Y (SI) → Y auf A, X auf B : 0 fehlen ; in umgekehrter Reihenfolge ebenso", { prod: "[2, null, 2, null]", r: ["R38"] });
z("Z-MAB-05", "MUS", "5 Nächte", "Nächte", [2], ["luecke", 1, 5, 4], "1 von 5 Nächten · 4 Nächte fehlen", "Buchung 12.10.–12.10. (eine Nacht, eine Person) → Nacht 12.10. belegt, 13.–16.10. nicht ; 5 − 1 = 4", { prod: "„gebucht“ : der ganze Aufenthalt gedeckt", r: ["R42"] });
z("Z-MAB-06", "MUS", "4 Personen × 5 Nächte", "Personen-Nächte", [2], [20, 1, 19], "20 Personen-Nächte · 1 gedeckt · 19 offen", "Funktionen 1 + 2 + 1 = 4 Personen × 5 Nächte = 20 ; 1 Bett in der Nacht 12.10. → 1 gedeckt ; 20 − 1 = 19", { prod: "keine Zählung je Person und Nacht", r: ["R06"] });
z("Z-MAB-07", "MUS", "Bestand 2 je Nacht", "Stück je Nacht", [3], ["luecke", 4, [2, 2, 2, 2, 2]], "4 gebraucht, 2 frei — 2 fehlen (je Nacht)", "zwei Zeilen „Funkgerät 2“ → 4 gebraucht ; Bestand 2 → 2 fehlen in jeder der 5 Nächte", { prod: "Material in allen Nächten verfügbar", r: ["R48"] });
// Abdeckung (W3)
z("Z-ABD-01", "ABD", "Personen je Tag (Bedarf und Kapazität)", "Personen-Tage", [1, 7], [52, 2, 1, 1], "−1 · Posten fehlt · Bedarf 2 · SI", "Bedarf 2 SI am Mo ; Kapazität 1 (X einmal je Tag) ; 2 − 1 = 1", { hinweis: "die Einheit (Posten) nennt die Kachel mit Korrektur 7 — Kohärenz E5" });
z("Z-ABD-02", "ABD", "Personen je Tag", "Personen-Tage", [1, 7], [52, 2, 1, 1], "−1 · Posten fehlt · Bedarf 2 · SA", "Bedarf SI 1 + SA 1 = 2 ; X zählt einmal → Kapazität 1 ; 1 fehlt", { prod: "2 · verfügbar · Bedarf 2 (X in SI und SA gezählt)", r: ["R37"] });
z("Z-ABD-03", "ABD", "Personen je Tag", "Personen-Tage", [1, 7], [52, 3, 1, 2], "−2 · Posten fehlen · Bedarf 3 · SI", "Bedarf 3, Kapazität 1 → 2", { r: ["R39"] });
z("Z-ABD-04", "ABD", "Personen je Tag", "Personen-Tage", [1, 7], [52, 3, 1, 2], "−2 · Posten fehlen · Bedarf 3 · SI", "Bedarf 3, Kapazität 1 → 2", { r: ["R39"] });
// VorausO2 (W3)
z("Z-VO2-01", "VO2", "Kästen mit Lücke ; offene Posten", "Posten", [1, 7], "1", "1 · Posten fehlt · 2 offen · in 1 Block", "A und B, nur X → 1 Kasten ohne Person = 1 fehlender Posten ; 2 offen", { prod: "2 · offen · machbar", r: ["R39"] });
z("Z-VO2-02", "VO2", "fehlende Posten (wie Abdeckung)", "Posten", [7], "2", "2 Posten fehlen · 3 offen", "1 Kasten mit 3 SI, nur X → 2 Posten fehlen (Abdeckung −2)", { heute: "1 · Lücke · 3 offen (zählt Kästen)", wartet: { korrektur: 7, voie: "reprise/k713-1215", was: "même dénominateur que l'Abdeckung, et dire ce qui est compté" }, r: ["R39"] });
z("Z-VO2-03", "VO2", "fehlende Posten (wie Abdeckung)", "Posten", [7], "2", "2 Posten fehlen · 3 offen", "3 Kästen mit je 1 SI, nur X → 2 Posten fehlen (Abdeckung −2)", { heute: "2 · Lücken · 3 offen (zählt Kästen ; Zahl zufällig gleich)", wartet: { korrektur: 7, voie: "reprise/k713-1215", was: "dire ce qui est compté (Posten)" }, r: ["R39"] });
// Neue Baustelle (W5)
z("Z-NBS-01", "NBS", "2 Personen × 1 Tag × 8 Std.", "Schichten und Std.", [5], [0, 2, 16], "0 von 2 Schichten gemeinsam deckbar · 0 von 16 Std.", "A nur Mo frei, B nur Di frei → kein gemeinsamer Tag ; 0 von 2 ; 0 × 8 von 16", { r: ["R40"] });
z("Z-NBS-02", "NBS", "freie Tage", "Personentage", [5], 2, "2 Personentage (nur Hinweis)", "A Mo + B Di = 2 Personentage — kein Team", { r: ["R03", "R40"] });
z("Z-NBS-03", "NBS", "2 Personen × 1 Tag", "Schichten und Tage", [5], [2, 1, ["2026-12-21"]], "2 deckbar · 1 gemeinsamer Tag (21.12.)", "A und B beide Mo 21.12. frei → 2 deckbar, 1 gemeinsamer Tag", { r: ["R41"] });
// Bedingungen (W6)
z("Z-BED-01", "BED", "Schichten mit Blockade", "Std.", [6], [8, "h", "2 offen · 2 Blockaden auf 1 Schicht"], "8 Std. · 2 offen · 2 Blockaden auf 1 Schicht", "1 Schicht 8 Std., blockiert durch Unterkunft und Material → 8 Std. (nicht 16)", { r: ["R44"] });
z("Z-BED-02", "BED", "je Bedingung", "Std.", [6], [8, 8], "Unterkunft 8 Std. · Material 8 Std.", "jede Bedingung trägt dieselbe Schicht : 8 und 8 (werden nicht addiert)", { r: ["R44"] });
z("Z-BED-03", "BED", "Schichten mit Blockade", "Std.", [6], [8, "1 offen · 1 Blockade auf 1 Schicht"], "8 Std. · 1 offen · 1 Blockade auf 1 Schicht", "zwei gleiche Unterkunft-Meldungen auf derselben Schicht → 1 Blockade, 8 Std.", { r: ["R44"] });
// Wirkung (W7)
z("Z-WIR-01", "WIR", "gemeinsame Wochen (gleicher Montag)", "r", [4], [true, [3], -1, 4], "Nachgewiesen nicht als Wirkung angezeigt · r = −1 über 4 gemeinsame Wochen", "Bestätigt S2–S5 = 90, 75, 90, 75 ; Nachgewiesen S2–S5 = 35, 60, 35, 60 → r = −1 über 4 Wochen (nach Position wäre es +1)", { r: ["R46"] });
z("Z-WIR-02", "WIR", "gemeinsame Wochen (gleicher Montag)", "r", [4], [true, [3], -1, 4], "Nachgewiesen nicht als Wirkung angezeigt · r = −1 über 4 gemeinsame Wochen", "dieselben Zeilen in umgekehrter Reihenfolge → dasselbe", { r: ["R46"] });
// Team (W8)
z("Z-TEAM-01", "TEAM", "16 Personen × 11 Arbeitstage = 176 fällige Tage (mit heute)", "Tage und %", [11], [43, 176, 24], "24 % der Soll-Tage erfasst · 43 von 176 Soll-Tagen bis heute · 16 Personen", "16 × 11 = 176 ; 43 erfasst ; 43 / 176 = 24,43 % → 24 %", { r: ["R53"] });
z("Z-TEAM-02", "TEAM", "176 fällige Tage", "Tage", [11], 133, "133 offene Tage", "176 − 43 = 133", { r: ["R53"] });
z("Z-TEAM-03", "TEAM", "fällig bis gestern 160 ; heute 16", "Tage", [11], [117, 16], "117 Tage überfällig · 16 heute noch offen", "Soll 01.–15.12. : 16 × 11 Arbeitstage = 176 ; alle 43 Berichte vor heute ; fällig bis Mo 14.12. : 16 × 10 = 160 ; 160 − 43 = 117 überfällig ; heute 16 noch offen (117 + 16 = 133)", { prod: "133 Lücken (die 16 von heute als Lücke gezählt)", hinweis: "korrigiert von hotfix:zahlen_1215 (dieser Zweig ; Korrektur 11, Rest) : logic.js#teamKennzahlen zählt die offenen Tage von heute (heuteOffen), digzwLage.js#kalenderLage trennt sie", r: ["R53"] });
z("Z-TEAM-04", "TEAM", "43 erfasste Tage, davon 0 mit Uhrzeit", "Std.", ["Z"], null, "Stunden nicht gemessen", "43 Tage erfasst, keiner mit Uhrzeit (ohne Zeit 43) → Stunden unbekannt, nicht 0", { prod: "0 h (falsche Null)", hinweis: "korrigiert von hotfix:zahlen_1215 (dieser Zweig) : keine Uhrzeit → nicht gemessen ; teilweise → „mindestens x Std.“" });
// Mein Zwilling (W9)
z("Z-MZ-01", "MZ", "deine Aufgaben", "Aufgaben", [11], [4, 1, 1, 2], "4 offen · 1 überfällig · 1 heute · 2 diese Woche", "Frist 14.12. überfällig ; 15.12. heute ; 18.12. diese Woche (+ heute) = 2 ; 22.12. später ; zusammen 4");
// Kraftstoff (W10)
z("Z-KRA-01", "KRA", "7 Fahrten, 0 mit Betrag", "€", [9], "unbekannt", "unbekannt · 0 von 7 Fahrten mit Betrag", "7 Fahrten ohne Betrag → Summe unbekannt (nicht 0,00 €)", { heute: "0,00 € · 120 km · 10 l · teilweise erfasst · 0 von 7 Fahrten mit Betrag", wartet: { korrektur: 9, voie: "reprise/k8912-1215", was: "« unbekannt » au lieu de 0,00 €" }, r: ["R54"] });
z("Z-KRA-02", "KRA", "9 Fahrten, 2 mit Betrag", "€", [9], "unbekannt", "unbekannt · bekannt 21,50 € aus 2 Fahrten · 7 ohne Betrag", "1 Fahrt 0,00 € (echte Null) + 1 Fahrt 21,50 € = 21,50 € bekannt ; 7 ohne Betrag → Gesamt unbekannt", { heute: "21,50 € · 160 km · 13 l · teilweise erfasst · 2 von 9 Fahrten mit Betrag", wartet: { korrektur: 9, voie: "reprise/k8912-1215", was: "séparer le sous-total connu, les vrais zéros et les montants manquants" }, r: ["R54"] });
// Lage am Montag (W11)
z("Z-MON-01", "MON", "aus Wochenplan, Mo 14.12.", "Std.", [13], [280.5, 211.5], "280,5 Std. geplant · 211,5 Std. bestätigt", "G 15 × 8,5 = 127,5 ; W 9 × 8 = 72 ; B 9 × 9 (06:00–15:45 − 45 Min.) = 81 → 280,5 ; nicht bestätigt G 6 × 8,5 = 51 + B 2 × 9 = 18 = 69 → 211,5", { r: ["R51"] });
z("Z-MON-02", "MON", "Beauftragt 280,5", "%", [13], 75.4, "75,4 % bestätigt", "211,5 / 280,5 = 75,40 %", { r: ["R51"] });
z("Z-MON-03", "MON", "—", "—", [13], [null, false], "nicht gemessen", "Ist, Anwesenheit, Durchführung gelesen und leer → nicht gemessen (keine falsche 0)", { r: ["R27", "R55"] });
z("Z-MON-04", "MON", "Beauftragt 280,5", "Std.", [13], 69, "Stunden zu prüfen 69 Std. · Engpass: 69 Std. unter dem Soll von „Bestätigt“", "280,5 − 211,5 = 69 noch nicht bestätigt — zu prüfen, kein endgültiger Verlust", { heute: "Lücke 69 Std. „beauftragt, aber nicht bis zum Ende der Kette“ ; Engpass Bestätigt „69 Std. unter Soll“", wartet: { korrektur: 13, voie: "reprise/k713b-1215", was: "« 69 Std. zu prüfen », jamais une perte définitive" }, r: ["R51"] });
// en attente : corrections 8, 10, 12, 15 ; robustesse 14
z("Z-LEI-11", "LEI", "Beauftragt KW 50 = 563,2, bis Bilanz", "%", [8], "Bilanz", "0 % in der Bilanz · 0 von 563,2 Std. in der Bilanz · KW 50", "wie Z-LEI-01, mit dem letzten Glied beim Namen (die Ziele sagen „Nachgewiesen“, KW 49–50)", { heute: "„0 % nachgewiesen am Ende der Kette“ (letztes Glied nicht genannt ; „nachgewiesen“ ist auch der Name von Glied 5)", wartet: { korrektur: 8, voie: "reprise/k8912-1215", was: "afficher la fenêtre, la base et le dernier maillon partout" }, r: ["R52"] });
z("Z-REG-02", "SEL", "Katalog", "Einträge und Ausführungen", [12], [765, 0], "765 Katalogeinträge, heute 0 ausgeführt", "661 + 104 = 765 ; Spur von heute gelesen (autopilot, automatisch_heute = 0) → 0 ausgeführt ; Spur unlesbar : „heute: nicht gelesen“ ; noch nicht gelesen : keine Tageszahl — nie 0", { heute: "661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir …", wartet: { korrektur: 12, voie: "reprise/k8912-1215", was: "« 765 Katalogeinträge, heute 0 ausgeführt »" }, r: ["R56"] });
z("Z-REG-05", "REK", "Lücke beim Start 107,2 ; danach 50", "Std.", [10], [107.2, 50, "nicht belegt"], "Lücke 107,2 → 50 Std. · Hebel geöffnet, Ausführung nicht belegt — kein Gewinn angerechnet", "die Lücke sinkt ohne Spur einer Ausführung → kein „Wirkt“ für den Hebel", { heute: "Marke „Wirkt“ (der Hebel bekommt den Gewinn)", wartet: { korrektur: 10, voie: "reprise/k1014-1215", was: "distinguer proposé, exécuté et vérifié (hotfix:hebel_beleg_1215)" }, r: ["R21"] });
z("Z-MAB-08", "GRZ", "Ruhezeit 11 Std. über die Wochengrenze", "Posten", [15], 1, "1 Posten fehlt (Ruhezeit 8 Std. < 11 Std.)", "X So 27.12. 22:00–Mo 06:00 (KW 52), dann Mo 28.12. 14:00 (KW 53) : 8 Std. Ruhe < 11 → X darf B nicht → 1 fehlt", { heute: "0 fehlen („die Ruhezeit wird innerhalb der Kalenderwoche geprüft“)", wartet: { korrektur: 15, voie: "reprise/k15-1215", was: "repos vérifié avec la semaine voisine" }, r: ["R04"] });
z("Z-DST-01", "GRZ", "Nacht 22:00–06:00", "Std.", [15], [9, 7], "9 Std. (24./25.10.) · 7 Std. (27./28.03.)", "Rückstellung 03:00 → 02:00 : 8 + 1 = 9 ; Umstellung 02:00 → 03:00 : 8 − 1 = 7", { heute: "8 und 8 (Uhrzeit ohne Zeitzone gelesen)", wartet: { korrektur: 15, voie: "reprise/k15-1215", was: "bancs le jour du changement d'heure" }, r: ["R05"] });
z("Z-ROB-14", "ROB", "die angezeigte Woche", "Std.", [14], 287, "287 Std. unter „21.12.“ — nie 312 Std. ; während des Lesens „wird gelesen“", "KW 51 (312 Std.) antwortet erst nach KW 52 (287 Std.) → unter „21.12.“ gilt nur die Antwort von KW 52 : 287 ; die späte Antwort 312 wird verworfen", { heute: "312 Std. unter „21.12.“ (späte Antwort von KW 51)", wartet: { korrektur: 14, voie: "reprise/k1014-1215", was: "ignorer toute réponse dont la période n'est plus celle affichée (hotfix:periode_jeton_1215)" }, bancBei: "src/modules/zwillingRegler/__tests__/z-zahlen-k1014-1215.test.jsx › Z-ROB-14 (reprise/k1014-1215 @08de2a0641)", r: ["R28"] });

// ------------------------------------------------------------ la cohérence entre écrans (banc koharenz-1215.test.js)
export const KOHAERENZ = [
  { id: "K-01", gleich: true, was: "Beauftragt KW 49–50", werte: "Kette 1.052 = Ziele (Basis) 1.052", banc: "koharenz-1215.test.js › K-01" },
  { id: "K-02", gleich: true, was: "Lücke KW 49–50", werte: "Kette 87,2 = Ziele 87,2", banc: "koharenz-1215.test.js › K-02" },
  { id: "K-03", gleich: true, was: "Engpass KW 49–50", werte: "Kette Bestätigt − 67,2 = Ziele Bestätigt − 67,2", banc: "koharenz-1215.test.js › K-03" },
  { id: "K-04", gleich: true, was: "Durchgeführt KW 49–50", werte: "Kette 472 = Ziele 472 (+ 492,8 offen)", banc: "koharenz-1215.test.js › K-04" },
  { id: "K-05", gleich: true, was: "Lücke KW 50 unter Soll", werte: "Engpass Durchgeführt 107,2 zu prüfen = Regelkreis 107,2 = Gewicht Einsatzleitung 107,2", banc: "koharenz-1215.test.js › K-05" },
  { id: "K-06", gleich: true, was: "Beauftragt je Woche", werte: "Lage KW 50 563,2 + Lage-Vorwoche KW 49 488,8 = Kette 1.052", banc: "koharenz-1215.test.js › K-06" },
  { id: "K-07", gleich: true, was: "fehlende Posten KW 52 (Zug)", werte: "Machbarkeit fehlen = Abdeckung Defizit in 4 Welten (1, 1, 2, 2)", banc: "koharenz-1215.test.js › K-07" },
  { id: "K-08", gleich: true, was: "Bedingungen", werte: "Kachel 8 Std. = jede Bedingung 8 Std. (nie 16)", banc: "koharenz-1215.test.js › K-08" },
  { id: "E1", gleich: false, korrektur: 8, was: "Anteil der Stunden bis zum Ende", werte: "Ziele 91,7 % (ohne Verlust, bis „Nachgewiesen“, KW 49–50) · Kette 44,9 % (angekommen, bis „Nachgewiesen“, KW 49–50) · Lage 0 % (bis Bilanz, KW 50)",
    erklaert: "ja mit Korrektur 8 (reprise/k8912b-1215) : die Lage nennt KW, Basis und ihr letztes Glied („0 % in der Bilanz · 0 von 563,2 Std. in der Bilanz · KW 50“) ; ohne : „nachgewiesen am Ende der Kette“", banc: `${WARTET} › E1` },
  { id: "E2", gleich: false, korrektur: 8, was: "Engpass", werte: "Kette/Ziele : Bestätigt − 67,2 (größter Verlust, KW 49–50) · Lage : Durchgeführt − 107,2 unter Soll (KW 50)",
    erklaert: "ja : die Kette der Lage sagt „Engpass: 4. Durchgeführt · 107,2 Std. unter dem Soll von „Durchgeführt““ und zeigt KW 50 ; ohne Korrektur 13 sagt der Held es mit hotfix:zahlen_1215 („liegt am weitesten unter seinem Soll“) — in der Prod heute falsch („verliert die meisten Stunden: − 40“, Z-LEI-12)", banc: "koharenz-1215.test.js › E2" },
  { id: "E3", gleich: false, was: "Lücke", werte: "Kette 87,2 (KW 49–50) · Lage 107,2 (KW 50)",
    erklaert: "ja : verschiedene Fenster, beide genannt (Kette „Zeitraum: KW 49–50“ ; Lage „KW 50 · 07.12.–13.12.“ und „· KW 50“ an der Kachel)", banc: "koharenz-1215.test.js › E3" },
  { id: "E6", gleich: false, was: "Lücke KW 50 auf derselben Seite", werte: "Lage-Kachel 563 Stunden · daneben „0 von 563,2 Std. in der Bilanz“ (mit Korrektur 13 ; vorher 107 neben − 107,2)",
    erklaert: "nein (Rundung) — mit hotfix:zahlen_1215 : eine Dezimale überall (563,2 Stunden ; Z-LEI-13)", banc: "koharenz-1215.test.js › E6" },
  { id: "E4", gleich: false, korrektur: 7, was: "was in KW 52 fehlt (1 Kasten × 3 SI)", werte: "Vorausblick-Machbarkeit 1 (Kasten) · Woche prüfen 2 Posten · Abdeckung −2 (Personen)",
    erklaert: "ja mit Korrektur 7 (reprise/k8912b-1215) : die Kachel zählt Posten und sagt es („2 · Posten fehlen · 3 offen“)", banc: `${WARTET} › E4` },
  { id: "E5", gleich: true, korrektur: 7, was: "Einheit der Abdeckung", werte: "Deckung je KW −2 · Posten fehlen · Bedarf 3 · SI = Woche prüfen 2 Posten (ein Tag)",
    erklaert: "ja mit Korrektur 7 (hotfix:abdeckung_nenner_1215) : die Kachel nennt ihre Einheit (Posten) und den Bedarf", banc: "zahlen-1215.test.js › Z-ABD-03" },
  { id: "E7", gleich: true, korrektur: 13, was: "„zu prüfen“ auf derselben Lage (KW 50)", werte: "nur Held und Kachel : 563,2 Std. zu prüfen (0 von 563,2 Std. in der Bilanz) ; „Hier hängt es gerade“, Engpass, Gewicht : 107,2 Std. unter dem Soll von „Durchgeführt“",
    erklaert: "ja mit Korrektur 13 (reprise/k713b-1215) : ein Wort, eine Menge ; jede Zahl nennt ihre Basis", banc: "koharenz-1215.test.js › E7" },
  { id: "E8", gleich: true, korrektur: 8, was: "Durchgeführt, Nachgewiesen und Bilanz KW 50 auf derselben Lage", werte: "Kette der Stunde 280 / 72 / 0 Std. = „Jeder Schritt im Vergleich zum Ziel“ 280 / 72 / 0 von 563,2 Std (49,7 % / 12,8 % / 0 %), das nicht Erfasste daneben (176 / 384 / 456 Std.)",
    erklaert: "ja (Korrektur 8, K8c — reprise/k8c-1215) : beide zählen gleich ; die offenen Stunden stehen getrennt da („noch nicht erfasst“) ; das Ziel nennt seine Herkunft („aus bekannten Fristen“, „Startwert des Konzepts“)", banc: "koharenz-1215.test.js › E8" },
];

// ------------------------------------------------------------ la recette : 6 tests de la revue, R01–R60
const ABN = {
  "Revue 1 (SI/SA, eine Person X)": "Z-MAB-02, Z-ABD-02 (zahlen-1215.test.js) ; src/__tests__/machbarkeit-paar-1215/paar.test.jsx",
  "Revue 2 (Neue Baustelle, freie Tage ≠ Team)": "Z-NBS-01..03 ; src/modules/zwillingRegler/q2/__tests__/neue-baustelle-paar-1215.test.js",
  "Revue 3 (Unterkunft Nacht für Nacht)": "Z-MAB-05, Z-MAB-06 ; src/__tests__/machbarkeit-paar-1215/paar.test.jsx",
  "Revue 4 (8 Std. werden nicht 16)": "Z-BED-01..03 ; src/modules/zwillingRegler/leitstand/__tests__/hotfix-stunden-einmal-1215.test.js",
  "Revue 5 (Korrelation nach Datum)": "Z-WIR-01, Z-WIR-02 ; src/modules/zwillingRegler/__tests__/wirkung-datum-1215.test.jsx",
  "Revue 6 (Material : Zeilen je Artikel und Nacht)": "Z-MAB-07 ; src/__tests__/machbarkeit-paar-1215/paar.test.jsx",
};
const R = {};
for (const r of Z) for (const x of r.abnahme || []) (R[x] = R[x] || []).push(r.id);
const R_TEXT = {
  R06: "teilweise : 20 / 1 / 19 (Z-MAB-06)", R10: "teilweise : 8 Std. statt 16, eine Bedingung allein (Z-BED-01..03) ; Schicht von 16 Std. fehlt",
  R42: "teilweise : 1 von 5 Nächten (Z-MAB-05) ; „Aufenthalt endet am Anreisetag“ fehlt (Korrektur 2, reprise/v234-1215)",
  R43: "fehlt (Korrektur 2 : Doppelbett, Stornierung — reprise/v234-1215)", R47: "teilweise : src/modules/zwillingRegler/__tests__/wirkung-datum-1215.test.jsx ; Null, Lücke, konstante Reihe fehlen (Korrektur 4, reprise/v234-1215)",
  R48: "teilweise : zwei Zeilen → 2 fehlen (Z-MAB-07) ; Wiederholung mit gleicher Kennung fehlt (Korrektur 3, reprise/v234-1215)",
  R26: "fehlt : „Alles erledigt“ mit geteilter Liste — Korrektur 11 (AUTO-KOMM), c42684a020 deckt nur ungelesene Quellen",
  R28: "ja mit hotfix:periode_jeton_1215 : 287 Std. unter „21.12.“, nie 312 (Z-ROB-14, Banc z-zahlen-k1014-1215.test.jsx, reprise/k1014-1215)", R55: "teilweise : nicht gemessen statt 0 (Z-MON-03) ; Werte 100, 96, 90, 82 aus Kap. 13 fehlen",
  R41: "teilweise : Montag möglich (Z-NBS-03) ; Einschränkung auf Dienstag fehlt", R01: "teilweise : 1 Posten fehlt (Z-MAB-01) ; zwei Abwägungen nicht gezeigt",
  R12: "fehlt : Kostenvarianten P0/P1/P2 — nicht in der App (kein Machbarkeitsmotor, Entscheidung der Eigentümerin)",
  R13: "fehlt : wie R12", R19: "fehlt : wie R12", R60: "fehlt : wie R12", R07: "fehlt : Unterkunftspreis über 90 Nächte nicht im Register",
};
const ABNAHME = {
  revue: ABN,
  R: Object.fromEntries(Array.from({ length: 60 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`).map((k) => [k,
    R_TEXT[k] || (R[k] ? `${R[k].join(", ")} (${R[k].some((id) => Z.find((x) => x.id === id).stand === "falsch") ? "wartet-auf-korrektur.test.js" : "zahlen-1215.test.js"})` : "fehlt (kein Zahlenwert dieses Registers)")])),
};

// ------------------------------------------------------------ écriture
export function register() {
  const n = (st) => Z.filter((r) => r.stand === st).length;
  return {
    stand: "2026-12-15", basis: "reprise/train-1215 @2cfbe7e8a3", zweig: "reprise/z4-1215 (auf reprise/k8c-1215 @2de138471b)", kopf: "auf diesem Zweig sind alle 84 Zahlen richtig : die 11 „falsch“ (Prod heute) bestehen wartet-auf-korrektur.test.js, Z-ROB-14 besteht z-zahlen-k1014-1215.test.jsx",
    welt: "src/__tests__/zahlen-1215/welt.js (W1, W1L, W2, W4 übernommen ; W3, W5–W12 neu) — alle Daten erfunden",
    uhr: "Bänke mit fester Uhr (vi.setSystemTime), je einmal TZ=UTC und TZ=Europe/Berlin ; die Gold-Anzeige ist in beiden gleich",
    schluessel: "Zug : Karte der Prod (karte-prod-1215.json, 01:45Z) + hotfix:machbarkeit_paar_1215, hotfix:lesbar_1215, hotfix:regler_messung_1215 (À POSER) + hotfix:zahlen_1215 (ce couloir) ; „prod_heute“ : was die Prod-Karte heute zeigt, wenn es abweicht",
    zahlen: { gesamt: Z.length, richtig: n("richtig"), falsch: n("falsch"), prod_heute_falsch: Z.filter((r) => r.stand === "richtig" && r.prod_heute !== undefined).length },
    zeilen: Z, kohaerenz: KOHAERENZ, abnahme: ABNAHME,
  };
}
const esc = (s) => String(s).replace(/\|/g, "\\|");
export function markdown(reg) {
  const L = [];
  L.push("# Register der Zahlen des Zwillings — 15.12.2026 (Z · ZAHLEN 1215)", "");
  L.push(`Erzeugt von \`scripts/zahlen-register-1215.mjs\` (nicht von Hand ändern). Basis ${reg.basis}, Zweig ${reg.zweig}.`, "");
  L.push(`- Welt : ${reg.welt}`, `- Uhr : ${reg.uhr}`, `- Schlüssel : ${reg.schluessel}`, `- Kopf : ${reg.kopf}`, "");
  L.push(`**${reg.zahlen.gesamt} Zahlen** · **${reg.zahlen.richtig} richtig** (mit den Schlüsseln des Zugs ; davon ${reg.zahlen.prod_heute_falsch} heute in der Prod noch falsch) · **${reg.zahlen.falsch} falsch** (warten auf ihre Korrektur).`, "");
  L.push("## Zahlen", "", "| id | Schirm | Gold (UTC = Berlin) | Rechnung | Basis · Einheit · Zeitraum | Korr. | Stand | Bank |", "|---|---|---|---|---|---|---|---|");
  for (const r of reg.zeilen) {
    const st = r.stand === "richtig" ? (r.prod_heute !== undefined ? `richtig (Zug) — Prod heute : ${r.prod_heute}` : "richtig") : `**falsch** — heute : ${r.heute} → Korrektur ${r.wartet_auf.korrektur} (${r.wartet_auf.voie})`;
    L.push(`| ${r.id} | ${esc(r.schirm)} | ${esc(r.gold.anzeige)} | ${esc(r.gold.rechnung)} | ${esc(r.basis)} · ${esc(r.einheit)} · ${esc(r.periode)} | ${r.korrekturen.join(", ") || "—"} | ${esc(st)} | ${esc(r.banc.replace(/^src\/__tests__\/zahlen-1215\//, ""))} |`);
  }
  L.push("", "## Motor je Zeile", "", "| id | Komponente | Motor | Welt |", "|---|---|---|---|");
  for (const r of reg.zeilen) L.push(`| ${r.id} | ${esc(r.komponente)} | ${esc(r.motor)} | ${esc(r.welt)} |`);
  L.push("", "## Kohärenz zwischen den Schirmen", "", "| id | gleich? | was | Werte | Erklärt der Schirm warum? | Korr. | Bank |", "|---|---|---|---|---|---|---|");
  for (const k of reg.kohaerenz) L.push(`| ${k.id} | ${k.gleich ? "ja" : "**nein**"} | ${esc(k.was)} | ${esc(k.werte)} | ${esc(k.erklaert || "—")} | ${k.korrektur || "—"} | ${esc(k.banc)} |`);
  L.push("", "## Abnahme : die 6 Tests der Revue", "", "| Test | wo |", "|---|---|");
  for (const [k, v] of Object.entries(reg.abnahme.revue)) L.push(`| ${esc(k)} | ${esc(v)} |`);
  L.push("", "## Abnahme : R01–R60 (Konzept V2, Kap. 18)", "", "| R | wo |", "|---|---|");
  for (const [k, v] of Object.entries(reg.abnahme.R)) L.push(`| ${k} | ${esc(v)} |`);
  L.push("");
  return L.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const reg = register();
  const json = `${JSON.stringify(reg, null, 1)}\n`, md = markdown(reg);
  const J = path.join(WURZEL, "docs/zahlen/REGISTER-1215.json"), M = path.join(WURZEL, "docs/zahlen/REGISTER-1215.md");
  if (process.argv.includes("--pruefen")) {
    const alt = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");
    const ok = alt(J) === json && alt(M) === md;
    console.log(ok ? "Register aktuell" : "Register NICHT aktuell : node scripts/zahlen-register-1215.mjs");
    process.exit(ok ? 0 : 1);
  }
  fs.mkdirSync(path.dirname(J), { recursive: true });
  fs.writeFileSync(J, json); fs.writeFileSync(M, md);
  console.log(`geschrieben : ${path.relative(WURZEL, J)}, ${path.relative(WURZEL, M)} — ${reg.zahlen.gesamt} Zahlen, ${reg.zahlen.richtig} richtig, ${reg.zahlen.falsch} falsch`);
}
