// LEITSTAND, C und G (docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md; Schalter zwilling:leitstand_1226).
// Neun Instrumente, eine Form. Reine Rechnung ohne Bildschirm: Die Stadtseite bekommt sie über den Kern (direkt/kern/eingang.js), die App nimmt sie von hier. Niemand rechnet nach.
// Ein Instrument: { art, stufe, wert, einheit, sinn, mass, zahl, schwelle, warum, dazu, luecken }
//   stufe  gut | achten | handeln, oder rechnet | fehlt | zu, wenn es keinen Wert gibt (dann nie „gut“)
//   mass   was gezählt ist; nur dasselbe Maß wird mit gestern verglichen
//   zahl   dieselbe Zahl wie wert, als Zahl; so viele Zeilen hat die Liste dahinter
// Keine Schwelle ist erfunden: Jede kommt aus einer Regel, die die Seite schon hat (Vorschau: heute und 7 Tage; Kostengrenze des Nutzers; Zusage; Frist).

const zahlT = (n) => Number(n).toLocaleString("de-DE");
const nz = (n) => (Number.isFinite(+n) && +n > 0 ? +n : 0);
const mz = (n, eins, viele) => (n === 1 ? eins : viele);

export const INSTRUMENTE = ["ziel", "machbarkeit", "wirkung", "empfehlung", "absicherung", "fristen", "mehrkosten", "erfahrung", "autopilot"];
export const STUFENWORT = { gut: "gut", achten: "achten", handeln: "handeln", rechnet: "wird gerechnet", fehlt: "nicht gelesen", zu: "nicht freigegeben" };

/** Ab wann „achten“ und ab wann „handeln“ gilt, und warum genau dort. */
export const SCHWELLEN = {
  fristen: ["Handeln, wenn heute etwas fällig ist. Achten, wenn etwas in 7 Tagen fällig ist.", "Was heute abläuft, lässt sich morgen nicht mehr halten."],
  wirkung: ["Handeln, sobald ein Vorgang überfällig ist. Achten, solange einer offen ist.", "Ein überfälliger Vorgang hält die anderen auf."],
  machbarkeit: ["Handeln ab 1 Schicht in Gefahr. Achten, wenn nur eine Zusage fehlt.", "Eine Schicht in Gefahr findet ohne Entscheidung nicht statt."],
  ziel: ["Handeln, wenn heute entschieden werden muss oder eigene Leute fehlen. Achten, wenn noch Zeit ist.", "Nach der letzten Abfahrt kommt kein Ersatz mehr rechtzeitig."],
  empfehlung: ["Handeln, wenn der Plan nicht alles löst. Achten, wenn er auf dein Ja wartet.", "Was der Plan nicht löst, braucht einen anderen Weg."],
  absicherung: ["Achten ab 1 Ausfall ohne gefragten Ersatz. „Handeln“ gibt es hier nicht.", "Es ist noch niemand ausgefallen."],
  mehrkosten: ["Handeln über deiner Kostengrenze. Achten, wenn eine Angabe fehlt.", "Ohne alle Angaben kann der Betrag noch steigen."],
  erfahrung: ["Achten, wenn der Plan jemanden braucht, der oft absagt.", "Dann braucht der Plan einen zweiten Namen."],
  autopilot: ["Handeln, wenn er steht oder etwas auf ein Ja wartet.", "Was auf ein Ja wartet, geschieht ohne dich nicht."],
};

/** Was fehlt, mit dem Griff, der es füllt. griff ist ein Name, den die Oberfläche in ihren Knopf übersetzt. */
const luecke = (n, eins, viele, griff, knopf) => (nz(n) ? [{ n: nz(n), was: `${zahlT(nz(n))} ${mz(nz(n), eins, viele)}`, griff, knopf }] : []);

const RECHNE = {
  fristen: (f) => {
    const h = nz(f.heute), w = nz(f.woche), u = nz(f.vorbei), dazu = u && h ? `Dazu ${mz(u, "ist 1 Frist", `sind ${zahlT(u)} Fristen`)} schon vorbei.` : "";
    if (h) return ["handeln", h, mz(h, "Sache", "Sachen"), "bis heute Abend fällig", "heute", { dazu }];
    if (u) return ["handeln", u, mz(u, "Frist", "Fristen"), "schon vorbei", "vorbei"];
    return w ? ["achten", w, mz(w, "Sache", "Sachen"), "in 7 Tagen fällig", "woche"] : ["gut", 0, "Sachen", "in 7 Tagen fällig", "woche"];
  },
  wirkung: (f) => {
    const n = nz(f.offen), u = Math.min(n, nz(f.ueberfaellig)), rest = Math.max(0, n - nz(f.gelesen));
    return [u ? "handeln" : n ? "achten" : "gut", n, mz(n, "Vorgang", "Vorgänge"), u ? `${rest ? "mindestens " : "davon "}${zahlT(u)} überfällig` : n ? "offen, keiner ist überfällig" : "warten auf etwas", "vorgaenge",
      { luecken: n ? luecke(rest, "Vorgang ohne Einzelheiten", "Vorgänge ohne Einzelheiten", "vorgaenge", "Neu lesen") : [] }];
  },
  machbarkeit: (f) => {
    const g = nz(f.gefahr), z = nz(f.ohneZusage), n = nz(f.schichten);
    if (g) return ["handeln", g, mz(g, "Schicht", "Schichten"), mz(g, "ist in Gefahr", "sind in Gefahr"), "gefahr", { dazu: z ? `Bei ${zahlT(z)} ${mz(z, "weiteren Schicht", "weiteren Schichten")} fehlt eine Zusage.` : "" }];
    return z ? ["achten", z, mz(z, "Schicht", "Schichten"), "noch ohne Zusage", "zusage"] : ["gut", n, mz(n, "Schicht", "Schichten"), n ? "besetzt und zugesagt" : "stehen diese Woche an", "sicher"];
  },
  ziel: (f) => {
    const n = nz(f.offen); if (!n) return ["gut", 0, "Schichten", "offen, dein Ziel hält", "offen"];
    return [f.geht === false || f.heute ? "handeln" : "achten", n, mz(n, "Schicht", "Schichten"), "ohne Person oder Fahrzeug", "offen",
      { dazu: f.geht === false ? "Mit eigenen Leuten geht es nicht." : f.jetzt ? "Entscheide jetzt." : f.bis ? `Entscheide bis ${f.bis}.` : "" }];
  },
  empfehlung: (f) => {
    const n = nz(f.geloest), r = nz(f.restMin);
    if (n) return [r ? "handeln" : "achten", n, mz(n, "Schicht", "Schichten"), r ? "löst der Plan, nicht alle" : "löst der Plan ganz", "geloest", { dazu: r ? `Danach bleiben ${stdT(r)} offen.` : "Er wartet auf dein Ja." }];
    return f.noetig ? ["handeln", 0, "Schichten", "mit eigenen Leuten lösbar", "geloest"] : ["gut", 0, "Schichten", "brauchen einen neuen Plan", "geloest"];
  },
  absicherung: (f) => {
    const o = nz(f.ohneErsatz), k = nz(f.ungefragt);
    if (o) return ["achten", o, mz(o, "Ausfall", "Ausfälle"), "ohne vollen Ersatz", "ohne", { dazu: k ? `Bei ${zahlT(k)} weiteren ist der Ersatz noch nicht gefragt.` : "" }];
    return k ? ["achten", k, mz(k, "Ausfall", "Ausfälle"), "Ersatz noch nicht gefragt", "ungefragt"] : ["gut", nz(f.geprueft), mz(nz(f.geprueft), "Ausfall", "Ausfälle"), nz(f.geprueft) ? "geprüft, Ersatz steht" : "zu prüfen", "geprueft"];
  },
  mehrkosten: (f) => {
    if (!f.plan) return ["gut", 0, f.geld ? "€" : "km", "kein neuer Plan nötig", f.geld ? "euro" : "km"];
    const L = [...luecke(f.ohneKm, "Entfernung fehlt", "Entfernungen fehlen", "entfernung", "Entfernung eintragen"), ...(f.geld ? [...luecke(f.ohnePreis, "Fahrt ohne Preis", "Fahrten ohne Preis", "preis", "Preis eintragen"), ...luecke(f.ohneBett, "Nacht ohne Bettpreis", "Nächte ohne Bettpreis", "bett", "Bettpreis eintragen"), ...luecke(f.ohneWechsel, "Fahrzeugwechsel ohne Betrag", "Fahrzeugwechsel ohne Betrag", "wechsel", "Betrag eintragen")] : [])];
    const v = Math.round(Math.max(0, +(f.geld ? f.euro : f.km) || 0)), e = f.geld ? "€" : "km", ueber = f.geld && f.grenze != null && f.euro > f.grenze + 0.005;
    if (!v && L.length) return ["achten", null, "", "Betrag noch nicht bekannt", "", { luecken: L }];
    return [ueber ? "handeln" : L.length ? "achten" : "gut", v, L.length ? `${e} mindestens` : e, ueber ? "über deiner Grenze" : "für den empfohlenen Plan", f.geld ? "euro" : "km", { luecken: L }];
  },
  erfahrung: (f) => {
    const n = nz(f.personen), p = nz(f.imPlan);
    return [p ? "achten" : "gut", n, mz(n, "Person", "Personen"), mz(n, "sagt oft ab, antwortet spät", "sagen oft ab, antworten spät"), "personen", { dazu: p ? `Der Plan braucht ${mz(p, "eine davon", `${zahlT(p)} davon`)}.` : n ? "Im Plan steht keine davon." : "" }];
  },
  autopilot: (f) => {
    const n = nz(f.warten); if (f.pause) return ["handeln", n, mz(n, "Auftrag", "Aufträge"), "Pause bis zur Freigabe", "warten"];
    const offen = Math.max(0, n - nz(f.einzeln));
    return n ? ["handeln", n, mz(n, "Auftrag", "Aufträge"), mz(n, "wartet auf ein Ja", "warten auf ein Ja"), "warten", { luecken: luecke(offen, "Auftrag nicht einzeln geladen", "Aufträge nicht einzeln geladen", "auftraege", "Aufträge ansehen") }] : ["gut", 0, "Aufträge", "warten auf ein Ja", "warten", { dazu: f.naechster ? `Nächster Durchgang ${f.naechster}.` : "" }];
  },
};

/** „21 Std. 58 Min.“ aus Minuten */
export function stdT(min) { const m = Math.round(nz(min)), h = Math.floor(m / 60), r = m % 60; return [h ? `${zahlT(h)} Std.` : "", r || !h ? `${r} Min.` : ""].filter(Boolean).join(" "); }

/** Ein Instrument aus seinen Fakten. Ohne Fakten oder mit `ohne` gibt es keinen Wert und nie ein „gut“. */
export function instrument(art, fakten, { ohne = "", grund = "" } = {}) {
  if (!RECHNE[art]) throw new Error("Unbekanntes Instrument: " + art);
  const [schwelle, warum] = SCHWELLEN[art], leer = { art, wert: "", zahl: null, einheit: "", mass: "", schwelle, warum, dazu: "", luecken: [] };
  if (ohne || !fakten) return { ...leer, stufe: ["rechnet", "fehlt", "zu"].includes(ohne) ? ohne : "fehlt", sinn: grund || STUFENWORT[ohne] || STUFENWORT.fehlt };
  const [stufe, zahl, einheit, sinn, mass, mehr = {}] = RECHNE[art](fakten);
  return { ...leer, stufe, zahl, wert: zahl == null ? "" : zahlT(zahl), einheit, sinn, mass, dazu: mehr.dazu || "", luecken: mehr.luecken || [] };
}

/** Seit dem letzten anderen Tag: nur bei gleichem Maß, sonst nichts. war: { zahl, mass, tag }, heute: „2026-12-26“. Bei allen neun ist weniger besser, außer beim Plan und bei „besetzt und zugesagt“. */
export function trend(jetzt, war, heute) {
  if (!jetzt || !war || jetzt.zahl == null || !jetzt.mass || jetzt.mass !== war.mass || !Number.isFinite(war.zahl) || !(war.tag < heute)) return null;
  const d = jetzt.zahl - war.zahl, tage = Math.round((Date.parse(heute) - Date.parse(war.tag)) / 864e5), seit = tage === 1 ? "gestern" : `${war.tag.slice(8, 10)}.${war.tag.slice(5, 7)}.`;
  const mehrGut = ["geloest", "sicher", "geprueft"].includes(jetzt.mass);
  return { d, richtung: d > 0 ? "mehr" : d < 0 ? "weniger" : "gleich", besser: d === 0 ? null : d > 0 === mehrGut, text: d === 0 ? `wie ${tage === 1 ? "gestern" : `am ${seit}`}` : `${zahlT(Math.abs(d))} ${d > 0 ? "mehr" : "weniger"} als ${tage === 1 ? "gestern" : `am ${seit}`}` };
}

/** Was für den nächsten Tag gemerkt wird: nur die Zahl und ihr Maß, nie ein Betrag, nie ein Name. ablage: { heute: {tag, w}, war: {tag, w} } */
export function merken(ablage, instrumente, tag) {
  const a = ablage && typeof ablage === "object" ? ablage : {}, alt = a.heute && a.heute.tag ? a.heute : null, w = {};
  for (const i of instrumente) if (i && i.zahl != null && i.mass && i.mass !== "euro") w[i.art] = { zahl: i.zahl, mass: i.mass };
  const gleich = alt && alt.tag === tag;
  return { war: gleich ? a.war || null : alt && alt.tag < tag ? alt : null, heute: { tag, w: gleich ? { ...alt.w, ...w } : w } };
}
export const gestern = (ablage, art) => { const v = ablage && ablage.war; return v && v.w && v.w[art] ? { ...v.w[art], tag: v.tag } : null; };

/** Wie alt die Lesung ist, aus der die Zahl kommt */
export function alterT(min) {
  if (!Number.isFinite(min) || min < 0) return ""; const m = Math.floor(min);
  return m < 1 ? "gerade gelesen" : m < 60 ? `vor ${m} Min. gelesen` : m < 1440 ? `vor ${Math.floor(m / 60)} Std. gelesen` : `vor ${Math.floor(m / 1440)} ${mz(Math.floor(m / 1440), "Tag", "Tagen")} gelesen`;
}

/** EINE Lage der Woche. Bisher zählte die Tafel, was die App als gefährdet führt, und der Rechner, was ohne Person oder Fahrzeug ist: zwei Listen, zwei Zahlen, und eine Schicht ohne Fahrzeug stand unter „sicher“.
 *  In Gefahr ist, was in einer der beiden Listen steht. Jede Schicht (Schlüssel d) zählt genau einmal: Gefahr vor „ohne Zusage“ vor „sicher“.
 *  sonntag (JJJJ-MM-TT): der letzte Tag dieser Woche; ohne ihn zählt alles, was die Tafel führt.
 *  lage: { rot, gelb, ok, n } der Tafel; offen: die offenen Schichten des Rechners [{ d, bn, von, bis, tag, std, gr }] */
export function eineLage(lage, offen, { sonntag = "" } = {}) {
  if (!lage || !Array.isArray(lage.rot) || !Array.isArray(lage.gelb)) return lage;
  if (sonntag) {   // ein Fall kann eine Schicht des nächsten Montags nennen: Sie steht in „spaeter“ und zählt nicht zu dieser Woche, wie in Wilys Antwort „bis Sonntag“
    const spaeter = lage.rot.filter((s) => s.tag > sonntag), diese = (l) => (Array.isArray(l) ? l.filter((s) => !(s.tag > sonntag)) : l);
    if (spaeter.length) lage = { ...lage, rot: diese(lage.rot), n: lage.n - spaeter.length, spaeter };
    offen = diese(offen);
  }
  const da = new Set(lage.rot.map((s) => s.d)), neu = [];
  for (const s of Array.isArray(offen) ? offen : []) if (s && s.d >= 0 && !da.has(s.d)) { da.add(s.d); neu.push(s); }
  if (!neu.length) return lage;
  const weg = new Set(neu.map((s) => s.d)), gelb = lage.gelb.filter((s) => !weg.has(s.d)), rot = [...lage.rot, ...neu].sort((a, b) => a.von - b.von), n = lage.n;
  const ok = Array.isArray(lage.ok) ? lage.ok.filter((s) => !weg.has(s.d)) : Math.max(0, n - rot.length - gelb.length);
  return { ...lage, rot, gelb, ok, n };
}

/** Was der Rechner offen findet, als Liste für eineLage. Eine Stelle für App und Seite: die Stunden seines Wochenziels und, was er nicht zählen kann, weil weder Person noch Funktion eingetragen ist.
 *  ziel: seine Antwort auf { art: "ziel", zid: "woche" }; kern: { welt, eo, wk, jetzt }. Nicht gelesen: null, nie eine leere Liste. */
export function offeneListe(ziel, kern) {
  if (!ziel || !ziel.gelesen || !Array.isArray(ziel.stunden) || !kern || !kern.welt) return null;
  const eo = kern.eo || {}, liste = (x) => (Array.isArray(x) ? x : []), nr = (id) => (eo[id] == null ? -1 : eo[id]), W = kern.welt, da = new Set(liste((W.personal || {}).zuteilungen).map((q) => q.engagementId));
  const ohneFn = liste(W.engagements).filter((e) => String(e.engagementId).startsWith(kern.wk + "|") && !liste(e.posten).length && !da.has(e.engagementId) && e.segment && e.segment.bis > kern.jetzt).map((e) => ({ d: nr(e.engagementId), bn: e.baustelle, von: e.segment.von, bis: e.segment.bis, gr: "niemand eingeteilt, Funktion fehlt" }));
  return [...ziel.stunden.filter((x) => x.off > 0).map((x) => ({ d: nr(x.id), bn: x.bn, von: x.von, bis: x.bis, min: x.off, gr: x.art === "fahrzeug" ? "Fahrzeug fehlt" : "Person fehlt" })), ...ohneFn].sort((a, b) => a.von - b.von);
}
