// Planspiel 1215 · écrit docs/planspiel-1215/stadt.json : ce que la ville dessine en plus de la Kette.
//  · Profils (ch. 10-11) : LUS DANS LE CODE — etape4/profilRegelkreis.js (objectifs, règles qui les mesurent),
//    q1Konzept/aktoren.js (leviers réels), KATALOG-1213.json (charge = lignes reçues par profil).
//  · Bereiche et modules (ch. 6/9) : MODUL_KARTE via listen.json (phrase « was der Zwilling hier tut »).
//  · Listes du concept (KONZEPT-ZWILLING-1213, ch. 2, 4, 5, 7, 10, 12, 13, 14, 17), traduites en allemand ; le statut
//    « im Code » vient des rapports de lecture du code (15.12) : an = programmiert, teil = in Teilen, nein = noch nicht.
//    Anschlüsse et autonomie revérifiés dans le code par le dessinateur Kern (15.12) : zustand.js, simulator.js, eineHand.js, autopilot.
import fs from "node:fs"; import path from "node:path";
const ohneSoll = (t) => String(t == null ? "" : t).replace(/\bSoll\b/g, "Ziel");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const D = path.join(ROOT, "docs/planspiel-1215");
const { PROFIL_REGELKREISE } = await import(path.join(ROOT, "src/modules/zwillingRegler/etape4/profilRegelkreis.js"));
// Ziele et Hebel : EXACTEMENT les fonctions de l'app (leitstand/ziele.js, q1Konzept/aktoren.js) — paires séparées, leviers du ch. 11,
// leviers par objectif ; « gemessen » = une règle OU une source de mesure de l'app (QUELLE_ZIELE / QUELLEN_MESSEN), sauf OHNE_QUELLE.
const ZL = await import(path.join(ROOT, "src/modules/zwillingRegler/leitstand/ziele.js"));
const { zielHebel } = await import(path.join(ROOT, "src/modules/zwillingRegler/q1Konzept/aktoren.js"));
// la clé zwilling:messung_alles_1213 est « an » en production : chaque objectif reçoit sa source, et 6 objectifs s'ajoutent (messung/ziele.js)
const MZ = await import(path.join(ROOT, "src/modules/zwillingRegler/messung/ziele.js"));
// les 12 capacités : la matrice de l'app (verhalten/faehigkeiten.js) — nom de l'app, et sur combien d'écrans chacune est tenue (entière ou à moitié)
const FH = await import(path.join(ROOT, "src/modules/zwillingRegler/verhalten/faehigkeiten.js"));
const FHS = FH.faehigkeitenSummen();
const KAT = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const L = JSON.parse(fs.readFileSync(path.join(D, "listen.json"), "utf8"));

const last = {}; KAT.forEach((z) => (z.v || []).forEach((p) => { last[p] = (last[p] || 0) + 1; }));
const profile = {};
for (const [id, p] of Object.entries(PROFIL_REGELKREISE)) {
  const d = ZL.zieleDefinition(id), kap = ZL.HEBEL[id] || [];
  const ziele = [...(d ? d.ziele : []), ...((MZ.EXTRA_ZIELE[id] || []).map((z) => ({ ...z, extra: true })))].map((z) => {
    const k = `${id}:${z.id}`, mess = MZ.MESSUNG_ZIELE[k] || null, ohne = mess ? null : ZL.OHNE_QUELLE[k] || null, quelle = mess ? mess.text : ZL.QUELLE_ZIELE[k] || null;
    // la faisabilité n'est jamais un geste du dessin ; « Soll » ne s'affiche pas (mot interdit) : « Ziel »
    const hebel = [...new Set(zielHebel(id, z.id, { profilHebel: kap, regeln: z.regeln }).map((x) => x.text).filter((t) => !/Machbarkeit/i.test(t)).map(ohneSoll))];
    const messbar = !ohne && (z.regeln.length > 0 || !!quelle);
    return { id: z.id, text: z.text, regeln: z.regeln, messbar, quelle, ohneMessung: ohne, hebel, ohneHebel: hebel.length === 0, frist: ZL.SCHWELLEN[k] || MZ.MESSUNG_SCHWELLEN[k] || null, neu: !!z.extra };
  });
  profile[id] = { rolle: ohneSoll(p.rolle), glied: p.glied || null, glieder: p.glieder || null, bedingung: p.bedingung || null, last: last[id] || 0, ziele, hebel: [...new Set(kap.map((x) => x.text).filter((t) => !/Machbarkeit/i.test(t)).map(ohneSoll))] };
}
const bereiche = {}; L.module.forEach((m) => { (bereiche[m.bereich] = bereiche[m.bereich] || []).push({ view: m.view, modul: m.modul, satz: m.satz, simulator: m.simulator || null }); });

const konzept = {
  regeln: [
    { id: "frisch", t: "Kein Ziel ohne frische Messung", s: "Ein Ziel, das die App nicht rechtzeitig messen kann, wird grau.", status: "an", code: "profilRegelkreis.js · regeln leer → „noch nicht messbar“" },
    { id: "hebel", t: "Kein Ziel ohne Hebel", s: "Jedes Ziel hängt an mindestens einer Zeile des Katalogs. Ohne Hebel: durchgestrichen.", status: "an", code: "q1Konzept/aktoren.js · OPTION_ZEILE" },
    { id: "wartezeit", t: "Die Wartezeit wird gemessen", s: "Zeit zwischen Ereignis und Messung: Schicht Minuten, LN Tage. Je länger, desto mehr schätzt der Beobachter.", status: "teil", code: "messung/schaetzung.js · ketteSchaetzen" },
    { id: "goulot", t: "Der Engpass führt", s: "Der Bahnhof mit dem größten Abstand zu seinem Ziel geht bei allen Profilen zuerst; ein nicht gemessener Bahnhof ist nie der Engpass.", status: "an", code: "q1Konzept.js · REGEL_GLIED, engpassNachSoll" },
  ],
  sollSatz: "Jede beauftragte Stunde wird geplant, bestätigt, durchgeführt, nachgewiesen und freigegeben, im Rahmen des Vertrags und mit allen Bedingungen in Ordnung.",
  sollRang: ["Leitung", "Vertrag", "Fristen", "Gesamt-Soll", "Historie", "Startwert"],
  fristen: [
    { t: "Ziel", b: "LN binnen 3 Werktagen", wo: "Regler › Ziel" },
    { t: "Schritt-Frist", b: "Ersatz bestätigen: 2 Std.", wo: "Regler › Ablauf-Schritt" },
    { t: "Erinnerung", b: "fehlende AU: nach 3, 7, 14 Tagen", wo: "Regler › Hinweis", glocke: true },
    { t: "Vorwarnung", b: "Nachweis: 30 Tage vorher melden", wo: "Regler › Hinweis", glocke: true },
    { t: "Veraltet nach", b: "Messung gilt als veraltet nach 24 Std.", wo: "Regler › Fristen" },
  ],
  schloss: ["Gültigkeit eines Nachweises", "TÜV", "Führerschein", "Vertragsdaten"],
  faehigkeiten: FH.FAEHIGKEITEN.map((f) => { const n = FHS.jeFaehigkeit[f.id] || 0, h = FHS.halbJeFaehigkeit[f.id] || 0; return [f.name, n ? "an" : h ? "teil" : "nein", { ansichten: n, halb: h, von: FHS.ansichten, text: f.text }]; }),
  gesten: [
    { t: "Zwilling-Band", wo: "etape5/ZwillingModulBand.jsx", status: "an" },
    { t: "Wirkung vor dem Speichern", wo: "vorSpeichern/WirkungVorab.jsx", status: "teil" },
    { t: "Nach Wirkung sortiert", wo: "leitstand/ausnahmen.js", status: "teil" },
    { t: "Warum?", wo: "ZwillingModulBand · Warum?", status: "an" },
    { t: "Und wenn?", wo: "ZwillingModulBand · Was wäre wenn?", status: "an" },
    { t: "Faden des Objekts", wo: "modulKarte.js · faden", status: "teil" },
  ],
  anschluesse: [
    { nr: 1, t: "Ein Zustand", s: "Browser-Kompass und Server-Netz werden eine Datei.", status: "an" },
    { nr: 2, t: "Alle Sinne schreiben hinein", s: "Jeder Befund eines Assistenten wird ein Fakt der Datei.", status: "teil" },
    { nr: 3, t: "Eine Reihung", s: "Alle Vorschläge nach Wirkung auf die Kette gereiht.", status: "an" },
    { nr: 4, t: "Ein Simulator", s: "Alle Simulatoren auf derselben Kopie.", status: "teil" },
    { nr: 5, t: "Eine Hand", s: "Aufträge, Ketten, Daueraufträge und Netz mit einer Autonomie-Stufe.", status: "teil" },
    { nr: 6, t: "Ein Gedächtnis", s: "Erfahrung wird von Machbarkeit, Ketten und Planung gelesen.", status: "teil" },
    { nr: 7, t: "Eine Stimme", s: "Josan spricht für den Zwilling.", status: "teil" },
  ],
  verteilung: [
    "Das Fachprofil des Moduls", "Betroffene Profile in anderen Modulen", "Lohnbuchhaltung: alles, was Stunden, Abwesenheit oder Geld ändert",
    "Geschäftsführung: Entscheidungen mit Autorität", "Teamleiter: Organisation", "Administrator: System", "Qualitätsmanagement: Kontrollen und ihre Folgen",
    "Arbeitsunfall: Fuhrpark, Verwaltung, Einsatzleitung, QM", "Kommunikation: alle Profile im Cockpit", "Vor Ort: was die Person selbst tut, bleibt bei ihr",
    "Vertretung: bei Abwesenheit an die Vertretung, danach zurück",
  ],
  geschwindigkeiten: [
    { id: "unternehmen", t: "Unternehmen", takt: "Monat", warte: "Wochen", hebel: "Entscheidungen der Geschäftsführung, Strategie, Kontingent" },
    { id: "projekt", t: "Projekt", takt: "Woche", warte: "7 bis 14 Tage", hebel: "Nachtrag, Verteilung der Funktionen, Rücklauf nachfassen" },
    { id: "profil", t: "Profil", takt: "Tag", warte: "1 bis 3 Tage", hebel: "Aktionen des Profils, Vertretung, Delegation" },
    { id: "schicht", t: "Schicht", takt: "Stunde", warte: "Minuten", hebel: "Ersatz, Nachfassen, Fahrzeug, Fahrgemeinschaft" },
  ],
  ereignisse: [
    // Stand der App (Prod 68cdb3a561): Empfänger aus dem Katalog (Etappe 8) bzw. fester Liste; was die Ereignis-Tür startet (n3_ereignis_start)
    { id: "krank", t: "Ausfall (aus Krankmeldung)", an: ["chefin", "einsatzleiter"], bed: ["person_regel", "fahrt", "unterkunft"], glieder: [2, 3, 5], kette: "abwesenheit", alarm: true,
      herkunft: "Die Krankmeldung selbst wird nie ein Ereignis (Gesundheit: die Tür lehnt sie ab). Der Server macht daraus das Ereignis „Ausfall“: Schicht ohne Besetzung, ohne Art und ohne Motiv. Melden darf es nur, wer den Plan führt (GF, Administrator, Einsatzleitung, Teamleitung).", quelle: "supabase/migrations/20261213731400_n3_krank_ausfall.sql:1-24 · 20261213110500_zwilling_ausfall.sql:119-150" },
    { id: "planaenderung", t: "Planänderung", an: ["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"], bed: ["unterkunft", "material", "fahrt", "fahrzeug"], glieder: [2], kette: null,
      herkunft: "Feste Liste ohne Katalogzeile. Die Planänderung benachrichtigt, startet aber keinen Ablauf.", quelle: "supabase/migrations/20261213170000_zwilling_concept_reste.sql:84-116 · 20261213661000_n3_ereignis_start.sql:79-90" },
    { id: "auftrag", t: "Neuer Auftrag", an: ["statistiker", "fuhrpark", "projektmanager"], bed: ["material", "unterkunft"], glieder: [1], kette: "neuerAuftrag",
      herkunft: "Entsteht beim Anlegen eines Projekts. Empfänger aus der Katalogzeile allein.", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js · supabase/migrations/20261213170000_zwilling_concept_reste.sql:84-116 · 20261213661000_n3_ereignis_start.sql:79-90" },
    { id: "baustellenende", t: "Baustellenende", an: ["einsatzleiter", "fuhrpark"], bed: ["material", "unterkunft"], glieder: [5, 7], kette: "baustellenende",
      herkunft: "Entsteht beim Archivieren einer Baustelle. Empfänger aus der Katalogzeile allein.", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js · supabase/migrations/20261213170000_zwilling_concept_reste.sql:84-116 · 20261213661000_n3_ereignis_start.sql:79-90" },
    { id: "aufnahme", t: "Neue Person", an: ["lohn", "material"], bed: ["person_regel", "einweisung"], glieder: [2], kette: "aufnahme",
      herkunft: "Entsteht beim Anlegen eines Mitarbeiters. Empfänger aus der Katalogzeile allein.", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js · supabase/migrations/20261213170000_zwilling_concept_reste.sql:84-116 · 20261213661000_n3_ereignis_start.sql:79-90" },
    { id: "ablauf", t: "Nachweis läuft ab", an: ["verwaltung"], bed: ["person_regel", "fahrzeug"], glieder: [2], kette: "erneuerung",
      herkunft: "Entsteht aus der Vorschau der Nachweise. TÜV und Führerschein sind keine Ereignisse, sondern Signale (an Fuhrpark und Materialwirtschaft).", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js · supabase/migrations/20261213170000_zwilling_concept_reste.sql:84-116 · 20261213661000_n3_ereignis_start.sql:79-90" },
    { id: "ln_abgelehnt", t: "LN abgelehnt", an: ["lnb"], bed: [], glieder: [5], kette: null,
      herkunft: "Empfänger aus der Katalogzeile allein. Es meldet Schritt 4 der LN-Anforderung.", quelle: "supabase/migrations/20261213730700_n4_zwilling_ereignis_n3_material.sql:32-34" },
    { id: "unfall", t: "Arbeitsunfall", an: ["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"], bed: [], glieder: [4], kette: null, alarm: true,
      herkunft: "Wird nie ein Ereignis (Gesundheit: die Tür lehnt es ab). Es kommt als Meldung (Glocke) an Verwaltung, Einsatzleitung, QM und Fuhrpark, als Alarm an die GF; der Draht S07 schlägt den Ablauf „Arbeitsunfall“ vor.", quelle: "src/modules/arbeitsunfall/logic.js:61-88 · src/modules/zwillingRegler/verhalten/alarmZwilling.js" },
  ],
  autonomie: [
    { n: 1, t: "informiert", status: "an" }, { n: 2, t: "schlägt mit Zahlen vor", status: "an" }, { n: 3, t: "führt nach Ja aus", status: "an" },
    { n: 4, t: "führt allein in Grenzen aus", status: "an" }, { n: 5, t: "stellt eigene Schwellen nach", status: "teil" },
  ],
  sichten: [
    { id: "leitstand", t: "Leitstand", s: "Die Kette, ihr Engpass, vier Zustände, dann die Ausnahmen." },
    { id: "mein", t: "Mein Zwilling", s: "Ziele des Profils, ihr Gewicht, höchstens drei Aktionen." },
    { id: "regler", t: "Regler", s: "Ein Ziel, alle Stellschrauben, Wirkung auf 4 Wochen." },
  ],
  schritte: [
    { nr: 1, t: "Katalog als einzige Verteiltabelle", status: "an" }, { nr: 2, t: "Ein Zustand für alle Module", status: "an" },
    { nr: 3, t: "Die Kette der Stunde gemessen", status: "an" }, { nr: 4, t: "15 Profile als Glieder und Bedingungen", status: "teil" },
    { nr: 5, t: "Zwilling in jedem Modul", status: "teil" }, { nr: 6, t: "Vorschau, Beobachter, Auffälliges", status: "teil" },
    { nr: 7, t: "Regler, Fristen, ein Simulator, eine Autonomie", status: "teil" }, { nr: 8, t: "Alte Karten und Verteiler entfernt", status: "teil" },
  ],
  schutz: ["Die Lohnberechnung wird nie geändert", "Jede Aktion über die bestehenden Rechte und mit Spur", "Nur was die App hat, wird gemessen", "Jeder Schalter mit Fiche und Rückweg"],
};

const aus = { _quelle: "scripts/planspiel-1215/stadt-daten.mjs — Profile aus dem Code, Listen aus dem Konzept (übersetzt). Nicht von Hand ändern.", profile, extra: { mitarbeiter: last.mitarbeiter || 0, sakra: last.sakra || 0, cockpit: last.cockpit || 0 }, bereiche, konzept };
fs.writeFileSync(path.join(D, "stadt.json"), JSON.stringify(aus, null, 1) + "\n");
console.log("stadt.json", Object.keys(profile).length, "Profile ·", Object.keys(bereiche).length, "Bereiche ·", L.module.length, "Module");
