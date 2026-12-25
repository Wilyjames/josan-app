// A1 (24.12.2026, Schlüssel erfahrung:lehre_wirkt_1224, AUS) — EINE LEHRE VERÄNDERT DEN NÄCHSTEN VORSCHLAG, und der Vorschlag sagt es.
// PUR. Eine Lehre des Wochenplans (« Merke dir für Hanau: immer 5 Leute, 21 bis 5 ») nennt eine Zahl: diese Zahl ersetzt die ANNAHME des Vorschlags
// (Leute je Schicht, Uhrzeit, Posten) und wird genannt. Was die Person gerade selbst sagt, gilt immer; eine Lehre setzt niemanden ein, entscheidet nichts und nennt keine Person.
// Gelesen wird nur Eindeutiges: ein verneinter Satz, ein anderer Tag, eine Rufzeit oder eine Pause ändern nichts.
import { schalterAn } from "../schalterKarte.js";
import { normalisieren, uhrzeitAus } from "../assistent/lesehilfe.js";
import { postenAus, wochentagAus } from "../planung/planSatzLesen.js";
import { lehrenFuer } from "./lehren.js";
import { lehreMeine } from "./lehreMeine1224.js";

export const LEHRE_WIRKT_SCHALTER = "erfahrung:lehre_wirkt_1224";
export const lehreWirktAn = () => { try { return schalterAn(LEHRE_WIRKT_SCHALTER) === true; } catch { return false; } };

const WORT = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, zwolf: 12 };
const ZU = { zweit: 2, dritt: 3, viert: 4, fuenft: 5, funft: 5, sechst: 6, siebt: 7, acht: 8, neunt: 9, zehnt: 10 };
const LEUTE = /(?:^|[^\d:.,])(\d{1,2}|[a-z]+)\s+(?:leuten?|mann|personen|mitarbeitern?|kollegen|kopf)\b/;
const NEIN = /\b(?:nicht|kein|keine|keinen|nie|niemals|ohne)\b/;
const ANDERE_ZEIT = /\b(?:ruf\w*|anruf\w*|telefon\w*|erreich\w*|pause\w*|sperrpause\w*|treff\w*|liefer\w*|schluessel\w*|schlussel\w*|buero\w*|buro\w*|parken|parkplatz|offen|geoeffnet)\b/;
const dauer = (z) => { const m = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)); return (m(z.bis) - m(z.von) + 1440) % 1440; };

/** Was ein Satz an Zahlen nennt: { personen, grenze: null|"min"|"max", von, bis, posten }. `tage` : die Tage, für die gefragt wird. */
export function lehreZahlen(text, { tage = null } = {}) {
  const aus = { personen: null, grenze: null, von: null, bis: null, posten: [] };
  for (const roh of String(text || "").split(/[;!?\n]|\.(?=\s|$)|,(?=\s)/u)) {
    const t = roh.replace(/\bstatt\s+\S+(?:\s*(?:bis|-|–)\s*\S+)?/giu, " "), n = normalisieren(t);
    if (!n || NEIN.test(n)) continue;
    const d = wochentagAus(t); if (d != null && !(Array.isArray(tage) && tage.length === 1 && tage[0] === d)) continue;
    const l = LEUTE.exec(n), z = /\bzu\s+([a-z]+)\b/.exec(n), zahl = l ? Number(l[1]) || WORT[l[1]] || null : z ? ZU[z[1]] || null : null;
    if (zahl > 0 && aus.personen == null) { aus.personen = zahl; aus.grenze = /\b(?:mindestens|wenigstens)\b/.test(n) ? "min" : /\b(?:hoechstens|hochstens|maximal|max)\b/.test(n) ? "max" : null; }
    const u = ANDERE_ZEIT.test(n) ? null : uhrzeitAus(t);
    if (u && !aus.von && dauer(u) >= 240 && dauer(u) <= 720) { aus.von = u.von; aus.bis = u.bis; }
    if (!aus.posten.length) aus.posten = postenAus(t).filter((p) => !p.anzahlAngenommen || /\b(?:ein|eine|einen)\b/.test(n)).map(({ funktion, anzahl }) => ({ funktion, anzahl }));
  }
  return aus;
}

/**
 * Die Lehren des Wochenplans für diesen Kunden, als Zahlen: je Feld die jüngste, die etwas sagt.
 * → null (nichts gelesen, kein Kunde, keine Zahl) oder { personen, grenze, von, bis, posten, aus: { team|zeit|posten: { text, eigen } } }
 */
export function lehreFuerVorschlag(lehren, { kunde = "", tage = null } = {}) {
  if (!Array.isArray(lehren) || !String(kunde || "").trim()) return null;
  const r = lehrenFuer({ lehren, bereich: "plan", kontext: { kunde } }), e = { personen: null, grenze: null, von: null, bis: null, posten: [], aus: {} };
  for (const { lehre: l } of (r && r.treffen) || []) {
    const z = lehreZahlen(l.text, { tage }), von = { text: l.text, eigen: lehreMeine(l) };
    if (z.personen != null && e.personen == null) { e.personen = z.personen; e.grenze = z.grenze; e.aus.team = von; }
    if (z.von && !e.von) { e.von = z.von; e.bis = z.bis; e.aus.zeit = von; }
    if (z.posten.length && !e.posten.length) { e.posten = z.posten; e.aus.posten = von; }
  }
  return Object.keys(e.aus).length ? e : null;
}
export const wegen = (eigen) => (eigen ? "Laut deiner Lehre" : "Laut einer Lehre");
const sagt = (eigen) => (eigen ? "Deine Lehre sagt" : "Eine Lehre sagt");
const leute = (n) => `${n} ${n === 1 ? "Person" : "Leute"} je Schicht`;

/** Die Annahmen von « Ein Ziel, drei Pläne » (Form von hypothesenLernen) mit der Lehre. Die Lehre geht vor dem, was zuletzt gelaufen ist; das Gesagte geht vor der Lehre. */
export function hypothesenMitLehre(L, e, { gesagt = {}, plan = {} } = {}) {
  if (!e) return L;
  const gelernt = [...L.gelernt], aus = { ...L, gelernt }, weg = (feld) => { const i = gelernt.findIndex((x) => x.feld === feld); if (i >= 0) gelernt.splice(i, 1); };
  const jetzt = gesagt.personen != null ? gesagt.personen : aus.personen;
  if (e.personen != null && !(e.grenze === "min" && jetzt >= e.personen) && !(e.grenze === "max" && jetzt != null && jetzt <= e.personen) && jetzt !== e.personen) {
    const eigen = e.aus.team.eigen; weg("team");
    if (gesagt.personen != null) gelernt.unshift({ feld: "team", vorher: gesagt.personen, nachher: e.personen, gilt: false, lehre: true, text: `${sagt(eigen)} ${leute(e.personen)}. Du hast ${gesagt.personen} gesagt, das gilt.` });
    else { gelernt.unshift({ feld: "team", vorher: aus.personen ?? null, nachher: e.personen, gilt: true, lehre: true, text: `${wegen(eigen)}: ${aus.personen != null ? `${e.personen} statt ${leute(aus.personen)}` : leute(e.personen)}.` }); aus.personen = e.personen; }
  }
  if (e.von && !(gesagt.zeit) && (e.von !== (aus.von || plan.von) || e.bis !== (aus.bis || plan.bis))) {
    const alt = aus.von ? `${aus.von}–${aus.bis}` : null; weg("zeit"); aus.von = e.von; aus.bis = e.bis;
    gelernt.unshift({ feld: "zeit", vorher: alt, nachher: `${e.von}–${e.bis}`, gilt: true, lehre: true, text: `${wegen(e.aus.zeit.eigen)}: ${e.von}–${e.bis}${alt ? ` statt ${alt}` : ""} Uhr.` });
  }
  return aus;
}

/** « Plane Hanau am Montag » ohne Uhrzeit oder Posten: die Lehre füllt die Lücke, und `lehre` sagt es. Nichts Gesagtes wird ersetzt. */
export function satzMitLehre(r, e) {
  if (!r || !r.erkannt || !r.werte || !e) return r;
  const werte = { ...r.werte }, je = { true: [], false: [] }; let fehlend = r.fehlend;
  if (fehlend.includes("uhrzeit") && e.von) { werte.von = e.von; werte.bis = e.bis; fehlend = fehlend.filter((f) => f !== "uhrzeit"); je[!!e.aus.zeit.eigen].push("Uhrzeit"); }
  if (fehlend.includes("posten") && e.posten.length) { werte.posten = e.posten.map((p) => ({ ...p, anzahlAngenommen: false })); fehlend = fehlend.filter((f) => f !== "posten"); je[!!e.aus.posten.eigen].push("Posten"); }
  const lehre = [true, false].filter((x) => je[x].length).map((x) => `${je[x].join(" und ")} ${wegen(x).replace("Laut", "laut")}.`);   // die Werte stehen schon darüber
  return lehre.length ? { ...r, werte, fehlend, lehre } : r;
}
