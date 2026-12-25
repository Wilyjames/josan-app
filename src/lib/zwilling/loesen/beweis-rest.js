// ============================================================
//  DER BEWEIS · WAS DER PERSON NOCH FEHLT (ZWILLING-SMART-3, 25.12.2026 ; COORD, gesehen von SMART-4). Die Schicht ist besetzt, aber wer kommt, hat vielleicht keine Fahrt oder kein Bett : dann heißt es nicht « Gelöst » allein.
//  Dieselben Regeln wie die Häuser : Fahrt = fahrtRegel1223.js (eingetragene Fahrt, oder « Auto » im Wochenplan) ; Bett = der Bedarf der Unterkunft (u-wohnen-fahrt-tueren.js), « fährt täglich » zählt.
//  Eine gefallene Lesung ist nie « nichts fehlt » : sie steht als `unklar` da. Liest nur.
// ============================================================
const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), txt = (x) => String(x ?? "").trim(), klein = (x) => txt(x).toLowerCase();

/** « Person eingeteilt · geprüft. Fahrt fehlt noch. » ; nichts fehlt, alles gelesen : "" (dann gilt « Gelöst um … · geprüft »). PUR. */
export function restSatz({ fehlt = [], unklar = [] } = {}) {
  const und = (l) => l.join(" und "), t = [fehlt.length ? `${und(fehlt)} ${fehlt.length > 1 ? "fehlen" : "fehlt"} noch.` : "", unklar.length ? `${und(unklar)} nicht gelesen.` : ""].filter(Boolean); return t.length ? `Person eingeteilt · geprüft. ${t.join(" ")}` : "";
}

/** Wer auf welchem Weg kommt. `leute` : [{ maId, name, baustelle }] ; `weeks` : der frisch gelesene Plan. → true : jemand hat keine Fahrt */
export async function fahrtFehlt(leute, tag, weeks, Q) {
  const [fg, hand, sd, R, A, W, D] = await Promise.all([Q.lies("state:fahrgemeinschaften", null), Q.lies("state:fahrgemeinschaft", null), Q.lies("app:stammdaten", null), import("../../../modules/planspiel1215/lesen/innen/modell1222/fahrtRegel1223.js"), import("../../../modules/planspiel1215/host/innenModellW2Lesen1222.js"), import("../../woche.js"), import("../../dates.js")]);
  if (!fg || !hand) throw new Error("Fahrten nicht gelesen"); const plan = L(weeks).flatMap((w) => W.weekEinsaetze(w).filter((e) => txt(e.maId)).map((e) => ({ ma: txt(e.maId), datum: D.berlinTag(D.dayDate(w.monday, e.tag)), baustelle: e.baustelle })));
  const regel = R.fahrtRegel({ fahrgemeinschaften: L(fg.fahrgemeinschaften), fahrten: L(hand.fahrten), autos: A.autosAusWeeks(weeks, { mitarbeiter: L(sd && sd.mitarbeiter) }), plan }); return leute.some((p) => regel(txt(p.maId), tag, { baustelle: p.baustelle }) === null);
}
/** → true : jemand braucht an diesem Tag noch ein Bett */
export async function bettFehlt(leute, tag) {
  const { TUEREN } = await import("./u-wohnen-fahrt-tueren.js"), ids = new Map(leute.map((p) => [`bedarf:${txt(p.maId)}:${txt(p.baustelle)}`, p])), je = await TUEREN.wfWohnBedarf({ dinge: [...ids.keys()], namen: {} }); if (!je) throw new Error("Unterkunft nicht gelesen");
  return [...je.values()].flat().some((b) => L(b.tage).includes(tag));
}
/**
 * @param leute wer in dieser Schicht steht ; `namen` : wen der Druck eingesetzt hat (leer : alle)
 * @returns { fehlt: ["Fahrt", "Bett"], unklar: [...] } | null : niemand mit einer Nummer, also kein Urteil über Fahrt und Bett
 */
export async function restLage({ leute, namen = [], tag, weeks, stamm = [] }, Q) {
  const idVon = (n) => { const m = L(stamm).filter((x) => klein(x.name) === klein(n)); return m.length === 1 ? txt(m[0].id) : ""; }, neu = new Set(L(namen).map(klein)), da = L(leute).map((p) => ({ name: txt(p.name), baustelle: p.baustelle, maId: txt(p.maId) || idVon(p.name) })).filter((p) => p.maId), l = neu.size ? da.filter((p) => neu.has(klein(p.name))) : da; if (!l.length || !tag) return null; const fehlt = [], unklar = [];
  await Promise.all([["Fahrt", Q.fahrtFehlt || fahrtFehlt], ["Bett", Q.bettFehlt || bettFehlt]].map(async ([wort, f]) => { try { if (await f(l, tag, weeks, Q)) fehlt.push(wort); } catch (e) { console.warn("[beweis]", wort, e && e.message); unklar.push(wort); } }));
  const reihe = (x) => ["Fahrt", "Bett"].filter((w) => x.includes(w)); return { fehlt: reihe(fehlt), unklar: reihe(unklar) };
}
