// ============================================================
//  MOTEUR « AUTOPILOT » (ordre du Chef, 25.12.2026) : ce qu'il dit avoir fait seul, après un Ja, raté, repris ; semaine par semaine ; et ce qu'il a le droit de faire.
//  Cas inventés ; l'attendu est compté ICI, sans rien importer du moteur. ZWILLING-SMART-3. Tableau : MOTEURS-PREUVE-1225.md (bus).
// ============================================================
import { describe, expect, it } from "vitest";
import { autopilotModell } from "../../modules/planspiel1215/host/plan1222/motor/autopilot.js";
import { autonomieModell } from "../../modules/planspiel1215/host/plan1222/motor/autonomie.js";

const JETZT = Date.parse("2026-12-25T14:00:00Z");
// ---------- le calcul à part : le jour de Berlin, écrit à la main (UTC+1 l'hiver, +2 du dernier dimanche de mars au dernier d'octobre, à 01:00 UTC) ----------
const sonntag = (j, m) => { const d = new Date(Date.UTC(j, m + 1, 0, 1)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.getTime(); };
const tagNr = (iso) => { const t = Date.parse(iso), j = new Date(t).getUTCFullYear(); return Math.floor((t + (t >= sonntag(j, 2) && t < sonntag(j, 9) ? 2 : 1) * 3600000) / 86400000); };
const de = (nr) => new Date(nr * 86400000).toISOString().slice(0, 10).split("-").reverse().join("."), wort = (n) => `${n} ${n === 1 ? "Schritt" : "Schritte"}`;
/** L = [{ um, stufe, wie: "gut"|"fehler"|"zurueck"|"wartet"|"probe", lohn, wer: "netz"|"auftrag" }] */
function soll(L, jetzt) {
  const heute = tagNr(new Date(jetzt).toISOString()), l = L.filter((x) => !["wartet", "probe"].includes(x.wie) && !x.lohn && Date.parse(x.um) <= jetzt && heute - tagNr(x.um) < 28);
  const ja = l.filter((x) => x.stufe < 4).length, allein = l.length - ja, f = l.filter((x) => x.wie === "fehler").length, z = l.filter((x) => x.wie === "zurueck").length;
  const satz = !l.length ? "In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht." : `In 28 Tagen hat der Zwilling ${allein ? wort(allein) : "nichts"} selbst gemacht${ja ? `, ${allein ? ja : wort(ja)} nach einem Ja` : ""}${f ? `, ${f} davon nicht gelungen` : ""}${z ? `, ${z} zurückgenommen` : ""}.`;
  const wochen = [0, 1, 2, 3].map((i) => { const w = l.filter((x) => { const a = heute - tagNr(x.um); return a >= i * 7 && a < i * 7 + 7; }); return [`${de(heute - i * 7 - 6)} bis ${de(heute - i * 7)}`, w.length, w.filter((x) => x.wie === "fehler").length]; });
  return { satz, wochen };
}
function moteur(L, jetzt) {
  const netz = L.filter((x) => x.wer === "netz").map((x, i) => ({ id: `n${i}`, ref: `n${i}`, aktion: "erinnern", ablauf_id: x.lohn ? "lohn.abschluss" : "ln_x", zustand: x.wie === "wartet" ? "vorgeschlagen" : "ausgefuehrt", durch_motor: true, simuliert: x.wie === "probe", stufe: x.stufe, erledigt_am: x.um, erstellt_am: x.um }));
  const auftraege = L.filter((x) => x.wer !== "netz").map((x, i) => ({ id: `a${i}`, geste: "z", ablauf: x.lohn ? "lohn.abschluss" : "ln_x", stufe: x.stufe, status: { gut: "ausgefuehrt", fehler: "fehler", zurueck: "rueckgaengig", wartet: "wartet_ja" }[x.wie], ausgefuehrt_am: x.wie === "wartet" ? null : x.um, erstellt_am: x.um }));
  const a = autopilotModell({ netzVerlauf: { aktionen: netz }, auftraege }, { jetzt }); return { satz: a.satz, wochen: a.wochen.map((w) => [w.text, w.anzahl, w.fehler]) };
}
const A = (um, stufe = 4, wie = "gut", mehr = {}) => ({ um, stufe, wie, ...mehr }), NETZ = { wer: "netz" };
export const FAELLE = [
  ["leer", []], ["einer allein", [A("2026-12-25T09:00:00Z")]], ["einer nach einem Ja", [A("2026-12-25T09:00:00Z", 3)]], ["aus einem Vorschlag gewählt", [A("2026-12-25T09:00:00Z", 2)]], ["allein und nach Ja", [A("2026-12-25T09:00:00Z"), A("2026-12-24T09:00:00Z", 3), A("2026-12-23T09:00:00Z", 3)]],
  ["nicht gelungen", [A("2026-12-25T09:00:00Z", 4, "fehler"), A("2026-12-25T08:00:00Z")]], ["zurückgenommen", [A("2026-12-25T09:00:00Z", 4, "zurueck")]], ["nach Ja, dann zurückgenommen", [A("2026-12-25T09:00:00Z", 3, "zurueck"), A("2026-12-25T07:00:00Z")]], ["wartet noch: nichts gemacht", [A("2026-12-25T09:00:00Z", 3, "wartet")]],
  ["nur zur Probe", [A("2026-12-25T09:00:00Z", 4, "probe", NETZ)]], ["Netz allein", [A("2026-12-25T09:00:00Z", 4, "gut", NETZ)]], ["Netz nach einem Ja", [A("2026-12-25T09:00:00Z", 3, "gut", NETZ)]], ["Lohn wird nie genannt", [A("2026-12-25T09:00:00Z", 4, "gut", { lohn: true })]],
  ["kurz nach Mitternacht in Berlin, noch gestern in UTC", [A("2026-12-18T23:30:00Z")]], ["kurz vor Mitternacht in Berlin", [A("2026-12-18T22:30:00Z")]], ["Feiertag", [A("2026-12-25T00:30:00Z")]], ["vor sechs Tagen am Abend: diese Woche", [A("2026-12-19T20:00:00Z")]], ["vor sieben Tagen am Abend: die Woche davor", [A("2026-12-18T15:00:00Z")]],
  ["27 Tage alt zählt", [A("2026-11-28T06:00:00Z")]], ["28 Tage alt zählt nicht", [A("2026-11-27T20:00:00Z")]], ["morgen datiert zählt nicht", [A("2026-12-26T09:00:00Z")]],
  ["über KW 53 auf KW 1", [A("2026-12-31T22:59:00Z"), A("2026-12-31T23:01:00Z", 3), A("2027-01-04T08:00:00Z")], Date.parse("2027-01-07T12:00:00Z")], ["über die Umstellung auf Sommerzeit", [A("2027-03-27T23:30:00Z"), A("2027-03-28T22:30:00Z"), A("2027-03-21T23:30:00Z")], Date.parse("2027-04-03T12:00:00Z")],
];
const zeile = (m, name, soll, da) => { if (process.env.TABELLE) console.log(`[tab] ${m} | ${name} | ${soll} | ${da}`); };   // TABELLE=1 : die Zeilen für MOTEURS-PREUVE-1225.md
describe("Autopilot : compté à part, et ce qu'il dit", () => {
  for (const [name, l, jetzt = JETZT] of FAELLE) it(name, () => { zeile("Autopilot", name, soll(l, jetzt).satz, moteur(l, jetzt).satz); expect(moteur(l, jetzt)).toEqual(soll(l, jetzt)); });
  it("300 zufällige Verläufe: Satz und Wochen wie von Hand gezählt; die Wochen ergeben zusammen alles", () => {
    let k = 7; const n = (x) => { k = (k * 1103515245 + 12345) % 2147483648; return Math.floor((k / 2147483648) * x); };
    for (let i = 0; i < 300; i += 1) { const jetzt = JETZT + n(400) * 3600000 * 24 + n(86400) * 1000, l = Array.from({ length: n(25) }, () => A(new Date(jetzt - n(32 * 86400) * 1000).toISOString(), 2 + n(3), ["gut", "fehler", "zurueck", "wartet"][n(4)])); expect(moteur(l, jetzt)).toEqual(soll(l, jetzt)); }
  });
  it("was er darf: jede Aktion auf ihrer Stufe, nichts verloren; nicht gelesen bleibt nicht gelesen", () => {
    const st = [1, 2, 3, 4, 5, 4, 3, null, 9], m = autonomieModell({ zeilen: st.map((stufe, i) => ({ id: `k${i}`, e: `Aktion ${i}`, stufe, grenze: 5, verlauf: { ausgefuehrt: i, korrigiert: 0, fehler: 0, erlaubt: 1 } })) });
    expect(m.jeStufe.map((s) => s.anzahl)).toEqual([1, 1, 2, 2, 1]); expect(m.ohneStufe).toBe(2); expect(m.satz).toBe("3 Aktionen von 9 macht der Zwilling selbst. Du kannst immer widersprechen."); expect(m.summe.ausgefuehrt).toBe(36);
    expect(autonomieModell(null).satz).toMatch(/nicht gelesen/); expect(autopilotModell({}, { jetzt: JETZT }).satz).toMatch(/nicht gelesen/);
  });
  it("schnell : 5 000 Schritte", () => {
    const l = Array.from({ length: 5000 }, (_, i) => A(new Date(JETZT - i * 480000).toISOString(), i % 3 ? 4 : 3)); moteur(l.slice(0, 50), JETZT); const t0 = performance.now(), r = moteur(l, JETZT), t = performance.now() - t0; console.log(`[zeit] Autopilot 5000 Schritte: ${Math.round(t)} ms`); expect(moteur(l, JETZT)).toEqual(r); expect(t).toBeLessThan(400);
  });
});
