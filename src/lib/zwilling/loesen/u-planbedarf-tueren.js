// ============================================================
//  DER ZWILLING LÖST · DAS MATERIAL EINES SICHERUNGSPLANS, DIE TÜREN (FONCTIONS-1, 25.12.2026). Rechnung : projektierung/planBedarf1225.js, dieselbe wie der Reiter « Material » der Projektierung.
//  Reservieren : die Materialzeilen der Schicht, durch die Plan-Tür (planOrdre1224.js : vom Server bestätigt, genau zurücknehmbar). Ausgeben : die Tür der Material-Verfolgung. Bestellen : eine Aufgabe, nie eine Bestellung.
// ============================================================
import { berlinTag, berlinTagPlus, anzeigeTag, dayDate, isoDay } from "../../dates.js"; import { weekEinsaetze } from "../../woche.js";
import { hausJetzt } from "./haus.js"; import { PB_TUER as T, PLANBEDARF, planbedarfWissenSetzen } from "./u-planbedarf.js"; import { SCHON_BESTELLT, bestelltLesen } from "./bestellt.js"; import { nichts, uhr } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), wort = (e) => txt((e && e.message) || e) || "Unbekannter Fehler", zahl = (n) => String(n).replace(".", ","), artikel = (n) => (n === 1 ? "1 Artikel" : `${n} Artikel`);
const UNGELESEN = "Der Plan ist gerade nicht gelesen. Es wurde nichts geändert.", OHNE_LAGER = "Das Lager ist gerade nicht gelesen. Es wurde nichts geändert.", WEG = "Dieser Sicherungsplan braucht nichts mehr.", RUECK = "Im Zwilling zurückgenommen";

/** Was die Türen lesen und schreiben (Bänke : eigene, nie die echte Datenbank). */
export const PB_HAUS = Object.freeze({
  async index(plan) { const P = await import("../../../modules/projektierung/repository.js"), l = await P.projektierungRepository.auflisten(); return P.bedarfNachlesen(Array.isArray(l) ? l : L(l && l.eintraege), plan); },
  async lager() { return (await import("./u-ressourcen-tueren.js")).RS_HAUS.lesen("rsMaterial"); },
  async rechnen(a) { return (await import("../../../modules/projektierung/planBedarf1225.js")).planBedarf(a); },
  async tueren() { return (await import("./u-ressourcen-tueren.js")).RS_HAUS.wily(); },
  async koordination() { return (await import("../../../modules/koordination/repository.js")).koordinationRepository; },
  haus: hausJetzt,
});
const planHaus = (H) => { const h = H.haus() || {}, welt = typeof h.welt === "function" ? h.welt() : h.welt || {}; return { tueren: h.tueren || {}, weeks: ((welt || {}).data || {}).weeks || null }; };
/** Je Ding { eintrag, b } oder { grund } ; frisch gelesen. */
async function lage(dinge, wer, H) {
  const { weeks, tueren } = planHaus(H); if (!Array.isArray(weeks)) return null; const heute = berlinTag(wer.jetzt), je = new Map(), [index, lager] = await Promise.all([H.index({ weeks, heute }), H.lager().catch(() => null)]);
  for (const id of L(dinge)) { const m = PLANBEDARF.exec(id), eintrag = m && index.find((x) => x && txt(x.id) === m[1]), b = eintrag ? await H.rechnen({ eintrag, weeks, lager, heute }) : null; je.set(id, b ? { eintrag, b } : { grund: WEG }); }
  return { je, weeks, tueren, lager, heute };
}
const ausLager = (b) => b.abgleich.zeilen.filter((z) => z.artikel && !z.einheitKonflikt && z.ausLager > 0), neu = (z) => z.lage === "nicht_zugeordnet" && z.bedarf > 0, fehlende = (b) => b.abgleich.zeilen.filter((z) => z.fehlt > 0 || neu(z));   // neu : das Lager führt den Artikel gar nicht
/** Die Zeilen der Bestellung, ohne das, was schon bei den Aufgaben des Materials steht (bestellt.js). */
const bestellZeilen = (b, schon) => { const tag = b.schichten.map((s) => txt(s.datum)).filter(Boolean).sort()[0]; return { tag, zeilen: fehlende(b).map((z) => `${zahl(neu(z) ? z.bedarf : z.fehlt)} × ${z.artikel ? z.artikel.name : z.bezeichnung}${neu(z) ? " (führt das Lager noch nicht)" : ""} für ${b.orte.join(", ")}${tag ? `, bis ${anzeigeTag(tag)}` : ""}`).filter((z) => !schon(z)) }; };
const ende = (getan, nicht, text, wer, mehr = {}) => ({ getan, nicht, text: getan.length ? `${text}, ${uhr(wer.jetzt)}` : (nicht[0] || [])[1] || "Es gab nichts zu tun.", zurueck: null, ...(getan.length ? mehr : {}) });

async function vormerken({ dinge }, wer, H) {
  const W = await lage(dinge, wer, H); if (!W || typeof W.tueren.planSchreiben !== "function") return nichts(dinge, UNGELESEN); if (!W.lager) return nichts(dinge, OHNE_LAGER);   // ohne Lager wäre kein Artikel zugeordnet
  const getan = [], nicht = [], ergebnisse = []; let n = 0;
  for (const [id, x] of W.je) {
    if (x.grund) { nicht.push([id, x.grund]); continue; } const zeilen = x.b.meldung.zeilen; if (!zeilen.length) { nicht.push([id, "Das steht schon alles im Wochenplan."]); continue; }
    const je = new Map(); for (const z of zeilen) je.set(z.wi, [...(je.get(z.wi) || []), z]); const eigene = [];
    try {
      for (const [wi, l] of je) { const r = await W.tueren.planSchreiben({ was: "ordre", art: "material", iso: [...new Set(l.map((z) => isoDay(dayDate(W.weeks[wi].monday, z.tag))))].sort(), zeilen: l.map((z) => ({ bi: z.bi, d: z.tag, zeile: z.zeile })), text: `Material laut Sicherungsplan ${txt(x.eintrag.nummer)}`, von: wer.name }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || UNGELESEN); eigene.push(r); }
      ergebnisse.push(...eigene); getan.push(id); n += x.b.offen.length;
    } catch (e) { let heil = true; for (const r of [...eigene].reverse()) await W.tueren.planZuruecknehmen({ ergebnis: r, von: wer.name }).then((q) => { if (q && q.ok === false) heil = false; }, () => { heil = false; }); nicht.push([id, heil ? wort(e) : `${wort(e)} Ein Teil steht schon im Wochenplan.`]); }
  }
  return ende(getan, nicht, `${artikel(n)} im Wochenplan vorgemerkt`, wer, { zurueck: ergebnisse.length ? { porte: T.ZURUECK, args: { ergebnisse, dinge: getan } } : null });
}
/** Wer es bekommt : die Sakra der ersten Schicht, sonst die erste eingeteilte Person mit Konto. */
function empfaenger(b, weeks) {
  for (const s of [...b.schichten].sort((x, y) => txt(x.datum).localeCompare(txt(y.datum)))) { const l = weekEinsaetze(weeks[s.wi]).filter((p) => p.block === s.bi && p.tag === s.tag && txt(p.name)).map((p) => ({ name: txt(p.name), maId: txt(p.maId), sakra: /sakra|^150/iu.test(txt(p.funktion || p.fkt || p.rolle)) })).sort((x, y) => y.sakra - x.sakra || !!y.maId - !!x.maId); if (l.length) return { ...l[0], iso: isoDay(dayDate(weeks[s.wi].monday, s.tag)), ort: txt((weeks[s.wi].blocks[s.bi].titles || [])[s.tag]) }; } return null;
}
async function ausgeben({ dinge }, wer, H) {
  const W = await lage(dinge, wer, H); if (!W) return nichts(dinge, UNGELESEN); if (!W.lager) return nichts(dinge, OHNE_LAGER); const { tueren, zurueck } = await H.tueren(), w = { profil: wer.drole, schreibRechte: wer.schreibRechte || null, von: wer.name }, getan = [], nicht = [], schritte = [], namen = [], hinweise = [];
  const orte = [...new Set(W.weeks.flatMap((x) => L(x && x.blocks).flatMap((b) => L(b.titles))).map(txt).filter(Boolean))];
  for (const [id, x] of W.je) {
    if (x.grund) { nicht.push([id, x.grund]); continue; } const l = ausLager(x.b), p = empfaenger(x.b, W.weeks); if (!l.length) { nicht.push([id, "Im Lager liegt davon nichts frei."]); continue; } if (!p) { nicht.push([id, `Für ${x.b.orte[0] || "diese Baustelle"} ist noch niemand eingeteilt. Erst die Schicht besetzen.`]); continue; }
    let gut = 0; for (const z of l) try {
      const args = { artikelId: z.artikel.id, menge: z.ausLager, baustelle: p.ort, empfaenger: p.name, empfaengerId: p.maId || null, geplantFuer: p.iso > W.heute ? p.iso : null, orte, ruf: `zwilling-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`, ...w }, r = await tueren.materialAusgeben(args); if (!r || r.ok === false) throw new Error((r && r.refus && r.refus.text) || "Das wurde nicht gespeichert.");
      gut += 1; namen.push(`${zahl(z.ausLager)} × ${z.artikel.name} an ${p.name}`); if (zurueck.materialAusgeben) schritte.push({ ding: id, porte: zurueck.materialAusgeben, args: { ...args, ergebnis: r } });
    } catch (e) { hinweise.push(`${z.artikel.name}: ${wort(e)}`); }
    if (gut) getan.push(id); else nicht.push([id, hinweise.at(-1) || "Das wurde nicht gespeichert."]);
  }
  return ende(getan, nicht, `${artikel(namen.length)} aus dem Lager gegeben`, wer, { namen, hinweis: hinweise.join(" "), zurueck: schritte.length === namen.length && schritte.length ? { porte: "rsZurueck", args: { schritte } } : null });
}
async function bestellen({ dinge }, wer, H) {
  const W = await lage(dinge, wer, H); if (!W) return nichts(dinge, UNGELESEN); if (!W.lager) return nichts(dinge, OHNE_LAGER); const getan = [], nicht = [], zeilen = [], tage = [], schon = await bestelltLesen(H.koordination);
  for (const [id, x] of W.je) { if (x.grund || !fehlende(x.b).length) { nicht.push([id, x.grund || "Im Lager liegt genug. Es fehlt nichts."]); continue; } const b = bestellZeilen(x.b, schon); if (!b.zeilen.length) { nicht.push([id, SCHON_BESTELLT]); continue; } getan.push(id); if (b.tag) tage.push(b.tag); zeilen.push(...b.zeilen); }
  if (!getan.length) return ende(getan, nicht, "", wer); const selbst = wer.drole === "material", morgen = berlinTagPlus(W.heute, 1), erster = tage.sort()[0];
  const t = await (await H.koordination()).todoSpeichern({ titel: zeilen.length === 1 ? `Bestellen: ${zeilen[0]}` : `Bestellen: ${zeilen.length} Artikel aus dem Sicherungsplan`, beschreibung: zeilen.length === 1 ? "" : zeilen.join("\n"), besitzerRolle: "material", deadline: erster && erster < morgen ? W.heute : morgen, prioritaet: "wichtig", quelle: selbst ? "selbst" : "zugewiesen", ...(selbst ? {} : { zugewiesenVon: wer.drole }), gesetztVon: wer.drole });   // ohne relaisFeld : die Bestellung ist eine eigene Arbeit. Sonst schließt das Reservieren sie mit, und niemand bestellt, was fehlt (A4)
  return ende(getan, nicht, `Bestellung für ${artikel(zeilen.length)} ${selbst ? "in deinen Aufgaben" : "beim Material vorgemerkt"}`, wer, { namen: zeilen.slice(0, 12), zurueck: t && t.id ? { porte: "aufgabeZurueck", args: { id: t.id, dinge: getan } } : null });
}
async function wissen({ dinge }, wer, H) {
  const W = await lage(L(dinge).map((d) => txt(d && d.id ? d.id : d)).filter((id) => PLANBEDARF.test(id)), wer, H); if (!W || !W.lager) return null; const schon = await bestelltLesen(H.koordination);
  planbedarfWissenSetzen(Object.fromEntries([...W.je].map(([id, x]) => [id, x.grund ? { offen: 0, lager: 0, fehlt: 0 } : { offen: x.b.offen.length, lager: ausLager(x.b).length, fehlt: bestellZeilen(x.b, schon).zeilen.length }]))); return null;
}
async function zurueck({ ergebnisse, dinge }, wer, H) {
  const f = planHaus(H).tueren.planZuruecknehmen; if (typeof f !== "function") return nichts(dinge, UNGELESEN); let n = 0;
  try { for (const e of [...L(ergebnisse)].reverse()) { const r = await f({ ergebnis: e, von: wer.name, grund: RUECK }); if (r && r.ok === false) throw new Error((r.refus && r.refus.text) || UNGELESEN); n += 1; } } catch (e) { return nichts(dinge, n ? `${n} von ${ergebnisse.length} Wochen zurückgenommen. ${wort(e)}` : wort(e)); }
  return ende(L(dinge), [], "Reservierung zurückgenommen", wer);
}
const alle = { [T.PLAN]: vormerken, [T.LAGER]: ausgeben, [T.BESTELLEN]: bestellen, [T.WISSEN]: wissen, [T.ZURUECK]: zurueck };
export const planbedarfTueren = (H = PB_HAUS) => Object.fromEntries(Object.entries(alle).map(([k, f]) => [k, (a, wer) => f(a || {}, { jetzt: new Date(), ...(wer || {}) }, H)]));
export const TUEREN = Object.freeze(planbedarfTueren());
