// ============================================================
//  MOTEUR « ABSICHERUNG » (ordre du Chef, 25.12.2026). Chaque personne est retirée à son tour. L'attendu est cherché ICI par une recherche complète (toutes les répartitions possibles),
//  écrite sans rien importer du moteur : l'équipe est indivisible, 11 h de repos, la fonction, l'absence connue. Cas inventés. ZWILLING-SMART-3.
// ============================================================
import { describe, expect, it } from "vitest";
import { schwachstellen } from "../../modules/planspiel1215/host/plan1222/optimum/schwach.js";
import { person, schicht, welt, zufall, auto, zugeordnet } from "../../modules/planspiel1215/host/plan1222/optimum/__tests__/_welt.js";
import { berlinMinuten } from "../../modules/v2/kern/zeit.js";

// ---------- le calcul à part ----------
const pause = (b) => (b >= 600 ? b - 60 : b > 540 ? b - 45 : b > 360 ? b - 30 : b);   // die Pause des Hauses : bis 6 Std. keine, über 6 Std. 30, über 9 Std. 45, ab 10 Std. 60 Minuten
/** @param S [{ id, bau, von, bis (minutes), team: [[personne, fonction]] }] ; P { personne: { kann: [fonction], weg: [[von, bis]] } } */
function verlustOhne(S, P, wer, jetzt, bis) {
  const laeuft = S.filter((s) => s.team.some(([p]) => p === wer) && s.von < jetzt), ab = Math.max(jetzt, ...laeuft.map((s) => s.bis));
  const tot = S.filter((s) => s.bis > jetzt && s.team.some(([p]) => p === wer) && s.bis > ab && s.von < bis), frei = Object.keys(P).filter((p) => p !== wer).sort();
  const ueber = (a, b) => a.von < b.bis && b.von < a.bis, nah = (a, b) => ueber(a, b) || (a.von < b.bis + 660 && b.von < a.bis + 660 && !(a.tag === b.tag && pause(a.bis - a.von) + pause(b.bis - b.von) <= 600)), wert = (s) => pause(s.bis - s.von) * s.team.length;
  let bestes = null;
  for (let maske = 0; maske < 2 ** tot.length; maske += 1) {   // jede Auswahl, welche Schichten fallen ; die anderen müssen besetzt werden. Eingeteilte behalten ihre Funktion ; wer in einer gefallenen Schicht stand, ist frei
    const fallen = tot.filter((_, i) => maske & (1 << i)), bleibt = tot.filter((s) => !fallen.includes(s)), verloren = fallen.reduce((n, s) => n + wert(s), 0);
    if (bestes && verloren >= bestes.verloren) continue;
    const geht = (i, dazu) => i === bleibt.length || frei.some((p) => {
      const s = bleibt[i], rolle = s.team.find(([q]) => q === wer)[1];
      if (!P[p].kann.includes(rolle) || s.team.some(([q]) => q === p) || (P[p].weg || []).some(([v, b]) => v <= s.von && s.von < b)) return false;   // Regel des Hauses: eine Abwesenheit zählt am Beginn der Schicht
      const andere = [...S.filter((x) => x !== s && x.team.some(([q]) => q === p) && !fallen.includes(x)), ...dazu.filter(([q]) => q === p).map(([, x]) => x)];
      return !andere.some((x) => nah(x, s)) && geht(i + 1, [...dazu, [p, s]]);
    });
    if (geht(0, [])) bestes = { verloren, fallen };
  }
  return bestes;
}
function soll(S, P, jetzt, bis) {
  const punkte = {}, bau = {};
  for (const wer of [...new Set(S.filter((s) => s.bis > jetzt && s.von < bis).flatMap((s) => s.team.map(([p]) => p)))]) {
    const v = verlustOhne(S, P, wer, jetzt, bis); if (!v.verloren) continue; punkte[wer] = v.verloren;
    const je = {}; for (const s of v.fallen) je[s.bau] = (je[s.bau] || 0) + pause(s.bis - s.von) * s.team.length;
    for (const [b, m] of Object.entries(je)) { const x = (bau[b] ||= { punkte: 0, minuten: 0 }); x.punkte += 1; x.minuten = Math.max(x.minuten, m); }
  }
  return { punkte, bau };
}
// ---------- le moteur ----------
function gezeigt(S, P, jetzt, bis) {
  const posten = (s) => s.team.reduce((o, [, f]) => ({ ...o, [f]: (o[f] || 0) + 1 }), {});
  const e = S.map((s) => schicht(s.id, s.tag, s.uhr[0], s.uhr[1], posten(s), { baustelle: s.bau }));
  const r = schwachstellen(welt(e, Object.entries(P).map(([id, x]) => person(id, x.kann, { sperren: (x.weg || []).map(([von, b]) => ({ von, bis: b })) })), Object.fromEntries(S.map((s) => [s.id, s.team]))), { jetzt, bis });
  return { r, punkte: Object.fromEntries(r.punkte.filter((p) => p.einzelpunkt).map((p) => [p.id, p.minutenVerloren])), bau: Object.fromEntries(r.baustellen.map((b) => [b.baustelle, { punkte: b.punkte, minuten: b.minuten }])) };
}
const m = berlinMinuten, plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const S = (id, bau, tag, von, bis, team) => ({ id, bau, tag, uhr: [von, bis], von: m(tag, von), bis: m(bis <= von ? plus(tag, 1) : tag, bis), team });
const SI = { kann: ["SI"] }, SA = { kann: ["SA"] }, BEIDE = { kann: ["SI", "SA"] }, MO = "2026-12-21", FR = "2026-12-25", N = m(MO, "00:00"), E = m("2026-12-28", "00:00");
const T = ["07:00", "15:00"], NACHT = ["22:00", "06:00"];
export const FAELLE = [
  ["niemand springt ein", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]])], { a: SI }],
  ["jemand ist frei", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]])], { a: SI, b: SI }],
  ["frei, aber falsche Funktion", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]])], { a: SI, b: SA }],
  ["zwei im Team: einer fehlt, das ganze Team steht", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"], ["s", "SA"]])], { a: SI, s: SA }],
  ["Nacht über Mitternacht", [S("A", "Süd", "2026-12-22", ...NACHT, [["a", "SI"]])], { a: SI }],
  ["Ersatz hat zu wenig Ruhe nach der Nacht", [S("A", "Süd", "2026-12-23", ...T, [["a", "SI"]]), S("B", "Nord", "2026-12-22", ...NACHT, [["b", "SI"]])], { a: SI, b: SI }],
  ["genau 11 Std. Ruhe reichen", [S("A", "Süd", "2026-12-23", "09:00", "17:00", [["a", "SI"]]), S("B", "Nord", "2026-12-22", "14:00", "22:00", [["b", "SI"]])], { a: SI, b: SI }],
  ["eine Minute unter 11 Std.", [S("A", "Süd", "2026-12-23", "08:59", "17:00", [["a", "SI"]]), S("B", "Nord", "2026-12-22", "14:00", "22:00", [["b", "SI"]])], { a: SI, b: SI }],
  ["Feiertag 25.12.", [S("A", "Süd", FR, ...T, [["a", "SI"]])], { a: SI }],
  ["Ersatz ist nur einen Teil der Woche weg", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]]), S("C", "Süd", "2026-12-24", ...T, [["a", "SI"]])], { a: SI, b: { kann: ["SI"], weg: [[m("2026-12-22", "00:00"), m("2026-12-23", "00:00")]] } }],
  ["Abwesenheit endet um 07:00, Schicht beginnt um 07:00", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]])], { a: SI, b: { kann: ["SI"], weg: [[m("2026-12-21", "00:00"), m("2026-12-22", "07:00")]] } }],
  ["zwei Baustellen am selben Tag", [S("A", "Süd", "2026-12-22", "06:00", "10:00", [["a", "SI"]]), S("B", "Nord", "2026-12-22", "12:00", "16:00", [["a", "SI"]])], { a: SI }],
  ["zwei Baustellen, zwei Tage: jede nur mit ihren Stunden", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]]), S("B", "Nord", "2026-12-24", "07:00", "13:00", [["a", "SI"], ["s", "SA"]])], { a: SI, s: SA }],
  ["ein Ersatz für zwei gleichzeitige Lücken gibt es nicht", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]]), S("B", "Nord", "2026-12-22", ...T, [["b", "SI"]])], { a: SI, b: SI, c: SI }],
  ["ein Ersatz darf am selben Tag nur bis 10 Std.: die größere Schicht", [S("A", "Süd", "2026-12-22", "07:00", "11:00", [["a", "SI"]]), S("B", "Nord", "2026-12-22", "13:00", "22:00", [["a", "SI"]])], { a: SI, c: SI }],
  ["geteilter Tag, zusammen 8 Std.: ein Ersatz hält beide", [S("A", "Süd", "2026-12-22", "06:00", "10:00", [["a", "SI"]]), S("B", "Nord", "2026-12-22", "12:00", "16:00", [["a", "SI"]])], { a: SI, c: SI }],
  ["wer zwei Funktionen hat, hilft bei beiden", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"], ["s", "SA"]])], { a: SI, s: SA, c: BEIDE }],
  ["leere Woche", [], { a: SI }],
  ["KW 53 auf KW 1", [S("A", "Süd", "2026-12-31", ...NACHT, [["a", "SI"]]), S("B", "Süd", "2027-01-01", ...NACHT, [["a", "SI"]])], { a: SI }, m("2026-12-28", "00:00"), m("2027-01-11", "00:00")],
  ["die Schicht läuft schon: sie zählt nicht mehr", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]]), S("B", "Süd", "2026-12-23", ...T, [["a", "SI"]])], { a: SI }, m("2026-12-22", "10:00"), E],
  ["gestern vorbei", [S("A", "Süd", "2026-12-22", ...T, [["a", "SI"]])], { a: SI }, m("2026-12-23", "00:00"), E],
  ["Schicht von zehn Stunden: 60 Minuten Pause", [S("A", "Süd", "2026-12-22", "07:00", "17:00", [["a", "SI"]])], { a: SI }],
  ["Schicht von sechs Stunden: keine Pause", [S("A", "Süd", "2026-12-22", "07:00", "13:00", [["a", "SI"]])], { a: SI }],
  ["Nacht der Zeitumstellung: sieben Stunden", [S("A", "Süd", "2027-03-27", ...NACHT, [["a", "SI"]])], { a: SI }, m("2027-03-22", "00:00"), m("2027-03-29", "00:00")],
];
const zeile = (m, name, soll, da) => { if (process.env.TABELLE) console.log(`[tab] ${m} | ${name} | ${soll} | ${da}`); };   // TABELLE=1 : die Zeilen für MOTEURS-PREUVE-1225.md
const kurz = (x) => (Object.entries(x.punkte).map(([k, v]) => `${k}: ${v / 60} Std.`).join(", ") || "nichts") + (Object.keys(x.bau).length ? ` · ${Object.entries(x.bau).sort().map(([k, v]) => `${k} ${v.minuten / 60} Std.`).join(", ")}` : "");
describe("Absicherung : la recherche complète à part et le moteur", () => {
  for (const [name, s, p, von = N, bis = E] of FAELLE) it(name, () => { const g = gezeigt(s, p, von, bis); zeile("Absicherung", name, kurz(soll(s, p, von, bis)), kurz(g)); expect({ punkte: g.punkte, bau: g.bau }).toEqual(soll(s, p, von, bis)); });
  it("das Auto in der Werkstatt: fällt das einzige aus, stehen die Stunden; mit einem zweiten nicht", () => {
    const b = schicht("B", "2026-12-22", "07:00", "15:00", { SI: 1 }, { fahrzeug: {}, baustelle: "Süd" }), p = [person("a", ["SI"], { fuehrerschein: "gueltig" }), person("b", ["SI"], { fuehrerschein: "gueltig" })];
    const f = (...autos) => schwachstellen(welt([b], p, { B: [["a", "SI"]] }, { fahrzeug: { fahrzeuge: autos, belegt: [zugeordnet("F1", "a")], quellen: {} } }), { jetzt: N, bis: E }).punkte.filter((x) => x.art === "fahrzeug" && x.einzelpunkt).map((x) => x.minutenVerloren);
    expect(f(auto("F1"), auto("F2", { status: "werkstatt" }))).toEqual([450]); expect(f(auto("F1"), auto("F2"))).toEqual([]);
  });
  it("schnell: eine Woche mit 60 Schichten und 80 Personen, jeder Schritt kurz genug für den Bildschirm", () => {
    const P = {}, s = []; for (let i = 0; i < 80; i += 1) P[`p${i}`] = i % 3 ? SI : BEIDE;
    for (let i = 0; i < 60; i += 1) s.push(S(`e${i}`, `Ort ${i % 12}`, plus(MO, i % 5), ...(i % 4 ? T : NACHT), [[`p${i}`, "SI"]]));
    const t0 = performance.now(), g = gezeigt(s, P, N, E), t = performance.now() - t0; console.log(`[zeit] Absicherung 60 Schichten, 80 Personen: ${Math.round(t)} ms, ${g.r.geprueft} Ausfälle, je ${(t / g.r.geprueft).toFixed(1)} ms`); expect(g.r.vollstaendig).toBe(true); expect(t / g.r.geprueft).toBeLessThan(100);
  }, 60000);
  it("200 erfundene Wochen: jede Zahl wie die vollständige Suche", () => {
    const falsch = [];
    for (let k = 1; k <= 200; k += 1) {
      const r = zufall(k), n = (x) => Math.floor(r() * x), P = {}, s = [];
      for (let i = 0; i < 5; i += 1) P[`p${i}`] = { kann: [["SI"], ["SA"], ["SI", "SA"]][n(3)], ...(n(4) ? {} : { weg: [[m(plus(MO, n(5)), "00:00"), m(plus(MO, 5 + n(2)), "00:00")]] }) };
      for (let i = 0; i < 5; i += 1) {
        const tag = plus(MO, 1 + n(5)), [v, b] = [["07:00", "15:00"], ["22:00", "06:00"], ["06:00", "12:00"], ["14:00", "00:00"]][n(4)], x = S(`e${i}`, ["Süd", "Nord", "Ost"][n(3)], tag, v, b, []);
        const passt = (p) => !(P[p].weg || []).some(([w, e]) => w < x.bis && x.von < e) && !s.some((y) => y.team.some(([q]) => q === p) && y.von < x.bis + 660 && x.von < y.bis + 660);
        for (const f of n(2) ? ["SI"] : ["SI", "SA"]) { const p = Object.keys(P).find((q) => P[q].kann.includes(f) && passt(q) && !x.team.some(([t]) => t === q)); if (p) x.team.push([p, f]); }
        if (x.team.length) s.push(x);
      }
      const g = gezeigt(s, P, N, E), e = soll(s, P, N, E); if (JSON.stringify(Object.entries(g.punkte).sort()) !== JSON.stringify(Object.entries(e.punkte).sort())) falsch.push({ k, g: g.punkte, e: e.punkte, s: s.map((x) => `${x.bau} ${x.tag} ${x.uhr.join("-")} ${x.team.map((t) => t.join(":"))}`), P });
    }
    expect(falsch).toEqual([]);
  }, 60000);
});
