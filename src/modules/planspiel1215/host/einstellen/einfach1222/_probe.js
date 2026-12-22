// ============================================================
//  EINSTELLEN EINFACH 1222 — DONNÉES INVENTÉES (bancs et captures ; jamais importé par l'app). Même forme que le catalogue réel
//  (plan1222/regler/_vertrag.js). Aucun vrai nom, aucun vrai projet. `probePorten()` tient ses valeurs en mémoire et note chaque appel.
// ============================================================
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { VERTRETUNG_VORSCHLAG } from "../../../../zwillingRegler/vertretungVorschlag.js";
import { STUFEN_TEXT, HERKUNFT_TEXT, ARTEN, TEXT } from "../../plan1222/regler/_vertrag.js";
import { probeStand } from "../../plan1222/stunde/_probe.js";
import { gleich, wertText } from "./lage.js";

const JA = { ja: true, warum: "" };
const heute = (wert, text, key = "leitung") => ({ wert, text, herkunft: { key, text: HERKUNFT_TEXT[key] }, seit: null });
const regler = (o) => ({ gruppe: ARTEN[o.art], empfohlen: null, grenzen: { min: null, max: null, schritt: null, einheit: null, einheitText: "", optionen: null }, darf: JA, grundNoetig: false, zurueck: { moeglich: true, text: "Es gilt wieder der Wert von vorher." }, wirktAuf: o.orte, rang: 50, ...o });
const frist = (id, name, satz, wert, einheitText, orte, rang, empf = null, max = 60) => {
  const r = regler({ id: `frist.${id}`, art: "frist", form: "zahl", name, satz, orte, rang, grenzen: { min: 1, max, schritt: einheitText === "Std." ? 12 : 1, einheit: "tage", einheitText, optionen: null }, heute: null });
  r.heute = heute(wert, "", "standard"); r.heute.text = wertText({ grenzen: r.grenzen }, wert);
  if (empf) r.empfohlen = { wert: empf[0], text: wertText({ grenzen: r.grenzen }, empf[0]), warum: empf[1] };
  return r;
};
const PROFILE = Object.keys(VERTRETUNG_VORSCHLAG);
const VERTRITT = { master: "chefin", einsatzleiter: null, teamleiter: "einsatzleiter", lnb: null, verwaltung: "qm", fuhrpark: null };
const MEHR = { einsatzleiter: ["g2", "g3", "g4"], lnb: ["g5"], projektmanager: ["g7"], verwaltung: ["bed.person_regel"], fuhrpark: ["bed.fahrzeug"] };

function katalogBauen() {
  const l = [
    frist("relance.bestaetigung:1", "Erste Erinnerung an die Schicht", "So lange wartet der Zwilling, bis er jemanden an eine unbestätigte Schicht erinnert.", 3, "Tage", ["g3", "prof.einsatzleiter"], 1, [1, "Wer am ersten Tag erinnert wird, bestätigt meist noch am selben Tag."], 14),
    frist("objektiv.plan_bestaetigt", "Plan steht vor Wochenbeginn", "So viele Tage vor Montag soll jede Schicht bestätigt sein.", 1, "Tage", ["g2", "g3", "prof.einsatzleiter"], 3, [2, "Dann bleibt ein Tag, um Ersatz zu finden."], 7),
    frist("relance.bestaetigung:2", "Zweite Erinnerung an die Schicht", "Kommt immer noch keine Antwort, erinnert der Zwilling noch einmal.", 5, "Tage", ["g3"], 4, null, 14),
    frist("vorwarnung.abfahrt", "Warnung vor offenen Schichten", "So früh meldet der Zwilling, dass eine Schicht noch niemanden hat.", 48, "Std.", ["g2", "prof.einsatzleiter"], 5, [72, "Ein Tag mehr, um jemanden zu finden."], 168),
    frist("objektiv.ln_3t", "Leistungsnachweis verschicken", "So viele Werktage nach der Woche soll der Nachweis verschickt sein.", 5, "Werktage", ["g5", "prof.lnb"], 1, [3, "Früher verschickt heißt früher unterschrieben zurück."], 20),
    frist("objektiv.ruecklauf_2t", "Zurückgekommene Nachweise prüfen", "So viele Werktage hat das LN-Management für die Prüfung.", 2, "Werktage", ["g5", "prof.lnb"], 2, null, 20),
    frist("vorwarnung.nachweis", "Warnung vor ablaufenden Nachweisen", "So früh meldet der Zwilling, dass ein Nachweis abläuft.", 30, "Tage", ["bed.person_regel", "prof.verwaltung"], 1, [45, "Ein neuer Nachweis braucht oft fünf Wochen."], 120),
    frist("vorwarnung.fahrzeug_tuev_laeuft_ab#2", "Warnung vor dem TÜV", "So früh meldet der Zwilling, dass der TÜV abläuft.", 30, "Tage", ["bed.fahrzeug", "prof.fuhrpark"], 1, null, 120),
    regler({ id: "selbst.global", art: "selbst", form: "stufe", name: "Im ganzen Betrieb", satz: "Gilt überall, wo du nichts anderes einstellst.", orte: ["regler"], rang: 1, heute: heute(2, STUFEN_TEXT[2]), grenzen: { optionen: [1, 2, 3, 4].map((n) => ({ wert: n, text: STUFEN_TEXT[n] })) } }),
    ...[["planung", "Planung", ["g2", "g3", "prof.einsatzleiter"], [4, "Er erinnert schon heute richtig: 41 von 42 Erinnerungen passten."]], ["leistung", "Leistungsnachweise", ["g5", "prof.lnb"]], ["konformitaet", "Verwaltung und Nachweise", ["prof.verwaltung", "bed.person_regel"]], ["ressourcen", "Fahrzeuge, Material, Unterkunft", ["prof.fuhrpark", "bed.fahrzeug"]]].map(([b, n, orte, e]) => regler({
      id: `selbst.bereich.${b}`, art: "selbst", form: "stufe", name: `${n}: was der Zwilling darf`, satz: "Du kannst es jederzeit wieder ändern.", orte, rang: 3, heute: heute(null, "Wie im ganzen Betrieb", "ueberall"), empfohlen: e ? { wert: e[0], text: STUFEN_TEXT[e[0]], warum: e[1] } : null,
      grenzen: { optionen: [{ wert: null, text: "Wie im ganzen Betrieb" }, ...[1, 2, 3, 4].map((x) => ({ wert: x, text: STUFEN_TEXT[x] }))] } })),
    ...PROFILE.map((p) => { const v = VERTRITT[p] === undefined ? VERTRETUNG_VORSCHLAG[p] : VERTRITT[p], fest = p === "lohn" ? { satz: TEXT.lohn } : undefined; return regler({
      id: `vertretung.${p}`, art: "vertretung", form: "wahl", name: `Vertretung für ${DROLE_LABEL[p]}`, satz: "Wer die Aufgaben bekommt, wenn niemand da ist.", orte: [`prof.${p}`, ...(MEHR[p] || [])], rang: 2, ...(fest ? { fest, darf: { ja: false, warum: fest.satz } } : {}),
      heute: heute(v, v ? DROLE_LABEL[v] : "niemand"), empfohlen: fest ? null : { wert: VERTRETUNG_VORSCHLAG[p], text: DROLE_LABEL[VERTRETUNG_VORSCHLAG[p]], warum: "Arbeitet im selben Bereich." },
      grenzen: { optionen: [{ wert: null, text: "niemand" }, ...PROFILE.filter((x) => x !== p).map((x) => ({ wert: x, text: DROLE_LABEL[x], gesperrt: x === "lohn" }))] } }); }),
    ...PROFILE.map((p, i) => regler({ id: `traeger.${p}`, art: "traeger", form: "personen", name: `Zuständig: ${DROLE_LABEL[p]}`, satz: "Wer dieses Profil heute hat.", orte: [], rang: 90, heute: heute([], p === "fuhrpark" ? "Heute niemand da" : i % 4 === 1 ? "2 Personen" : "1 Person") })),
  ];
  return l;
}
// l'effet inventé : heures par semaine et phrase, pour quelques valeurs
const EFFEKT = {
  "frist.relance.bestaetigung:1": (w) => ({ 1: [12, "12 Std. mehr pro Woche rechtzeitig bestätigt. In den letzten 4 Wochen kamen 9 von 31 Antworten zu spät, dann wären es 3."], 2: [7, "7 Std. mehr pro Woche rechtzeitig bestätigt."] }[w]),
  "frist.objektiv.plan_bestaetigt": (w) => ({ 2: [6, "6 Std. mehr pro Woche rechtzeitig bestätigt. Die Einsatzleitung muss dafür schon am Freitag fertig sein."] }[w]),
  "selbst.bereich.planung": (w) => (w === 4 ? [5, "5 Std. mehr pro Woche: Erinnerungen gehen sofort raus, auch wenn niemand im Büro ist."] : null),
  "frist.objektiv.ln_3t": (w) => (w === 3 ? [9, "9 Std. pro Woche früher nachgewiesen."] : null),
  "frist.vorwarnung.nachweis": (w) => (w >= 45 ? [8, "8 Std. pro Woche fallen nicht mehr aus, weil ein Nachweis fehlt."] : null),
};
function wirkungVon(r, wert) {
  const e = EFFEKT[r.id] && EFFEKT[r.id](wert);
  if (e) return { berechenbar: true, satz: e[1], saetze: [e[1]], faelle: null, stunden: { vorher: 0, nachher: e[0], differenz: e[0], einheit: "h", art: "geschaetzt", quelle: "die letzten 4 Wochen noch einmal durchgerechnet" }, andere: [], gerechnetAm: "2026-12-22T05:40:00.000Z" };
  if (r.art === "vertretung") return { berechenbar: true, satz: wert ? `Fehlt das Profil, gehen seine Aufgaben an: ${wertText(r, wert)}.` : "Fehlt das Profil, bleiben seine Aufgaben liegen.", saetze: [], faelle: null, stunden: null, andere: [], gerechnetAm: "2026-12-22T05:40:00.000Z" };
  return { berechenbar: false, satz: TEXT.nichtBerechenbar, grund: "dafür fehlen Daten aus den letzten 4 Wochen", saetze: [], faelle: null, stunden: null, andere: [], gerechnetAm: "2026-12-22T05:40:00.000Z" };
}
const ZIELE = [["ziel.g3", "g3", "Mehr Schichten rechtzeitig bestätigt", 23.2], ["ziel.g5", "g5", "Nachweise schneller unterschrieben zurück", 14], ["ziel.g2", "g2", "Keine Schicht ohne Person", 8], ["ziel.bed.person_regel", "bed.person_regel", "Niemand fällt wegen Papieren aus", 8], ["ziel.bed.fahrzeug", "bed.fahrzeug", "Fahrzeuge und Fahrer immer bereit", 7.8], ["ziel.g4", "g4", "Erledigte Schichten sofort festgehalten", 0], ["ziel.g7", "g7", "Stunden im Vertrag halten", null]];

export function probePorten({ verzug = 0, nein = {} } = {}) {
  let k = { regler: katalogBauen(), nichtGelesen: [] };
  const rufe = [], hoerer = [], warte = () => new Promise((ok) => setTimeout(ok, verzug));
  let verlauf = [
    { am: "2026-12-07T08:12:00.000Z", wannText: "07.12.2026, 09:12", wer: "Geschäftsführung", name: "Zurückgekommene Nachweise prüfen", vorherText: "4 Werktage", nachherText: "2 Werktage", wirkung: { satz: "Seitdem kommen pro Woche 6 Std. mehr nachgewiesen an: 88 % statt 82 %." }, beleg: { id: "frist.objektiv.ruecklauf_2t", vorher: 4 } },
    { am: "2026-12-01T07:30:00.000Z", wannText: "01.12.2026, 08:30", wer: "Administrator", name: "Zweite Erinnerung an die Schicht", vorherText: "3 Tage", nachherText: "5 Tage", wirkung: { satz: "Keine Besserung: Es sind 2 Std. pro Woche weniger rechtzeitig bestätigt." }, beleg: { id: "frist.relance.bestaetigung:2", vorher: 3 } },
  ];
  const stellen = (id, wert) => { k = { ...k, regler: k.regler.map((r) => (r.id !== id ? r : { ...r, heute: heute(wert, wert == null ? (r.art === "vertretung" ? "niemand" : "Wie im ganzen Betrieb") : wertText({ grenzen: r.grenzen }, wert)) })) }; };
  return {
    rufe, hoerer, katalog: () => k, stand: probeStand, ziele: () => ZIELE.map(([id, ort, satz, h0]) => { const g = /^g(\d)$/.exec(ort), h = g && h0 ? probeStand().glieder[g[1] - 1].messung.abstandStunden : h0; return ({ id, ort, satz, abstandStunden: h, ...(h == null ? { nichtGelesen: "LV-Tracker" } : {}) }); }), verlauf: () => verlauf,
    async wirkung(r, w) { await warte(); return wirkungVon(r, w); },
    async wege(id) {
      await warte(); const ort = id.slice(5), z = ZIELE.find((x) => x[0] === id);
      const wege = k.regler.filter((r) => r.orte.includes(ort) && r.empfohlen && !gleich(r.empfohlen.wert, r.heute.wert)).map((r) => { const wirkung = wirkungVon(r, r.empfohlen.wert); return { regler: r, wert: r.empfohlen.wert, wirkung, stunden: wirkung.stunden ? wirkung.stunden.differenz : null }; }).sort((a, b) => (b.stunden ?? -1) - (a.stunden ?? -1));
      const mit = wege.filter((w) => w.stunden != null);
      return { ziel: { id, ort, satz: z[2], abstandStunden: z[3] }, wege, beste: mit.length ? { schritte: mit.map((w) => ({ reglerId: w.regler.id, wert: w.wert })), stunden: id === "ziel.g3" ? 18 : mit[0].stunden, satz: "" } : null };
    },
    async uebernehmen(r, wert) { rufe.push(["uebernehmen", r.id, wert]); await warte(); if (nein[r.id]) return { ok: false, text: nein[r.id] }; const vorher = r.heute.wert, beleg = { id: r.id, vorher }; verlauf = [{ am: "2026-12-22T09:20:00.000Z", wannText: "22.12.2026, 10:20", wer: "Geschäftsführung", name: r.name, vorherText: r.heute.text, nachherText: wertText(r, wert), wirkung: null, beleg }, ...verlauf]; stellen(r.id, wert); return { ok: true, text: TEXT.gespeichert, beleg }; },
    async zurueck(b) { rufe.push(["zurueck", b.id, b.vorher]); await warte(); stellen(b.id, b.vorher); verlauf = verlauf.filter((x) => x.beleg !== b); return { ok: true, text: TEXT.zurueck }; },
  };
}
