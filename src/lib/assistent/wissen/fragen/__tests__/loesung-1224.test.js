// WILY LÖST (josan:loesung_knopf_1224, 24.12.2026) : après chaque réponse qui montre un problème, un bouton ; sa phrase est un ordre que Wily exécute déjà, pour CE profil. Noms INVENTÉS.
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = {};
vi.mock("../../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { FOLGEN, FOLGEN_STADT, wasJetzt } from "../folgen.js";
import { loesungFuer, DIREKT, AN, LOESUNG_SCHALTER } from "../loesung1224.js";
import { darfFrage, frageAntworten } from "../index.js";
import { LESER } from "../leser/index.js";
import { formulieren } from "../../../formulierung.js";
import { DROLE_ORDER, DROLE_LABEL } from "../../../../roles.js";
import { bueroBefehl } from "../../../../../modules/assistent/handelnBuero.js";
import { abteilungIm } from "../../../../../modules/assistent/handelnBueroHilfe.js";
import { empfaengerBefehl } from "../../../../../modules/assistent/handelnEmpfaenger.js";
import { auftragAusSatz } from "../../../auftragAusSatz.js";
import { woerterDerWelt } from "../../../faktenraum.js";
import { unterwegs } from "../../../../../modules/assistent/unterwegs.js";
import { gesteLesen } from "../../../../../modules/planspielFassung/stadtSprechen/frage.js";

const JETZT = new Date("2026-12-24T10:00:00Z"), WELT = { wissen: {}, data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Testmann" }] }, weeks: [] } };
const ZEILE = { "plan-f4": "Alba Testmann: Freitag, 25.12.2026, 06:00–14:00, Testdorf", "plan-f6": "Freitag, 25.12.2026, Testdorf, 06:00–14:00: 1 × SI offen", "pers-f6": "Alba Testmann: Abwesenheit 24.12.2026 bis 26.12.2026, steht an 2 Tagen noch im Wochenplan", "plan-f8": "Alba Testmann: 24.12.2026 bis 26.12.2026, steht noch im Wochenplan", "pers-f1": "Alba Testmann: Ausweis, bis 30.12.2026 (in 6 Tagen)", "fz-f2": "MU-ST 1: bei Alba Testmann, ohne Protokoll", "unt-f1": "Alba Testmann: Testdorf, 28.12.2026 bis 30.12.2026, 2 Nächte", "fg-f2": "Alba Testmann: Testdorf, dorthin ist keine Fahrt eingetragen", "kom-f3": "Alba Testmann: Freitag, 25.12.2026, Testdorf", "lohn-f7": "Tankbeleg: Alba Testmann, 20.12.2026" };
/** Une réponse qui déclenche « Was jetzt? » pour cette question. */
const KOPF = { "pers-f5": "kein Anspruch eingetragen", "ln-f7": "3 warten auf die Prüfung", "lohn-f10": "nicht mehr aktuell", "lohn-f15": "noch abzuziehen", "lohn-f16": "noch nicht freigegeben", "lohn-f17": "Stundensatz fehlt bei 2", "wi-f10": "2 überfällig", "fg-f2": "noch keinen Platz" };
const antwort = (id) => ({ gemessen: true, kopf: KOPF[id] || "2 sind offen.", zeilen: [{ text: ZEILE[id] || "Eine Zeile" }] });
const frag = (id, drole, a = antwort(id)) => loesungFuer(id, a, { kontext: { drole }, titel: LESER[id] ? LESER[id].titel : "", morgen: "25.12.2026", tag: "24.12.2026" });
beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein", [LOESUNG_SCHALTER]: "an" }); schalterLeserSetzen(() => KARTE); });

/** La phrase est-elle un ordre lisible, permis à ce profil ? */
function istOrdre(satz, drole) {
  const kontext = { drole, person: { name: "X" } }, b = bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT });
  if (b) return b.buero ? (b.buero.fremd || b.buero.unklar ? `fremd:${b.buero.id}` : b.buero.id) : (b.entwurf && b.entwurf.art) || "?";
  if (gesteLesen(satz, () => null)) return "genehmigen";
  const a = empfaengerBefehl(auftragAusSatz(satz, { tueren: { sende: async () => ({}), gehZu: () => {}, empfaengerFuer: async () => null }, woerter: woerterDerWelt(WELT), jetzt: JETZT.toISOString() }), satz, { welt: WELT, jetzt: JETZT }); return a && a.gruppe ? "gruppe" : null;
}
describe("der Knopf, der es löst", () => {
  it("clé AUS : aucune réponse ne change", () => { delete KARTE[LOESUNG_SCHALTER]; for (const id of Object.keys(FOLGEN)) for (const p of DROLE_ORDER) expect(frag(id, p)).toBe(null); });
  it("chaque question à problème, chaque profil qui la voit : la phrase est un ordre permis ; sinon c'est à lui et l'écran s'ouvre", async () => {
    const falsch = [], ohne = [], direkt = []; let n = 0;
    for (const id of [...Object.keys(FOLGEN), ...Object.keys(FOLGEN_STADT)]) for (const p of DROLE_ORDER) {
      if (FOLGEN[id] ? !darfFrage(id, { drole: p }) : p !== "chefin") continue;
      const e = FOLGEN[id] || FOLGEN_STADT[id]; if (!wasJetzt(id, antwort(id), p).length) { falsch.push(`${id} ${p}: kein Fall im Essai`); continue; }
      n++; const r = frag(id, p); if (!r) { if (e.dran && e.dran !== p && e.dran !== "master") falsch.push(`${id} ${p}: kein Knopf`); else ohne.push(`${id} ${p}`); continue; } if (DIREKT[id] && !/^(Weise|Frag) /.test(r.satz)) direkt.push(`${id} ${p}: ${istOrdre(r.satz, p)}`);
      const o = istOrdre(r.satz, p); if (!o || o.startsWith("fremd")) falsch.push(`${id} ${p}: ${o} « ${r.satz} »`);
      expect(r.text).toMatch(/^Ja\b/); expect(r.frage).toMatch(/\?$/);
    }
if (process.env.MESURE) (await import("node:fs")).writeFileSync(process.env.MESURE, `${n} réponses, ${n - ohne.length} avec un bouton\nsans : ${ohne.join(", ")}\ndirect : ${direkt.join(", ")}\n`);
    expect(n - ohne.length).toBeGreaterThan(250); expect(direkt.length).toBeGreaterThan(15);
    expect(falsch).toEqual([]);
  });
  it("la tâche d'un autre service ne porte aucun nom ni aucun mot des lignes", () => {
    for (const id of Object.keys(FOLGEN)) for (const p of DROLE_ORDER) { const r = darfFrage(id, { drole: p }) && frag(id, p); if (r && /^(Weise|Frag) /.test(r.satz)) expect([id, /Alba|Testmann|Eine Zeile|€/.test(r.satz)]).toEqual([id, false]); }
  });
  it("chaque service nommé est celui que Wily lit", () => { for (const [p, l] of Object.entries(AN)) for (const w of l) expect([w, abteilungIm(w)]).toEqual([w, p]); for (const id of Object.keys(DIREKT)) expect([id, !!(FOLGEN[id])]).toEqual([id, true]); expect(Object.keys(AN).every((p) => DROLE_LABEL[p])).toBe(true); });
  it("la phrase finit par la question, et « Mach das » ou « Ja » rend l'ordre", () => {
    const n = frag("ln-f1", "lnb"), f = formulieren({ erkannt: true, refus: null, antwort: { art: "wissen", katalog: "ln-f1", titel: "LN", quelle: "Plan", domain: "x", ...antwort("ln-f1"), nachfrage: n } }, "de");
    expect(f.saetze.at(-1).text).toBe("Soll ich die fehlenden Leistungsnachweise anmahnen?"); expect(f.saetze.some((s) => !s.text)).toBe(false);
    for (const t of ["Mach das", "Ja", "ok"]) expect([t, (unterwegs(t, { kontext: { drole: "lnb" }, welt: null, faden: [{ id: "a", f }] }) || {}).satz]).toEqual([t, "Mahne die fehlenden Leistungsnachweise an"]);
  });
  it("rien à résoudre : pas de bouton (aucune ligne, pas lu, un bouton déjà sur la ligne, app du Mitarbeiter)", () => {
    expect(frag("ln-f1", "lnb", { gemessen: true, zeilen: [] })).toBe(null); expect(frag("ln-f1", "lnb", { gemessen: false, zeilen: [{ text: "a" }] })).toBe(null);
    expect(frag("ln-f1", "lnb", { gemessen: true, zeilen: [{ text: "a", tun: { text: "x" } }] })).toBe(null); expect(frag("ln-f1", null)).toBe(null); expect(typeof frageAntworten).toBe("function");
  });
});
