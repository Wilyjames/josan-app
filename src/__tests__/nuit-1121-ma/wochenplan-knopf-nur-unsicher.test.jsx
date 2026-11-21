// 21.11.2026 · nuit 1121 · M8.ma — « ✓✓ WOCHENPLAN BESTÄTIGEN » QUI NE CONFIRME RIEN ET NE DIT RIEN.
//  Le circuit : le travailleur a confirmé sa semaine ; la Disposition AJOUTE une Schicht et renvoie le plan ; il répond
//  « Noch unsicher » sur la carte. Le Plan (maDesign2/plan/Plan.jsx) compte alors cette carte dans « 1 Schicht wartet auf
//  deine Antwort » et pose à côté le bouton « ✓✓ Wochenplan bestätigen », armé. Or, semaine déjà confirmée = mode update
//  (ordre du propriétaire du 06.11, wochenplanBestaetigen.js) : le clic ne prend QUE les Schichten « offen » et « geändert »,
//  jamais un « unsicher ». Il rend 0, et MaPlan.wocheOk ne parle que si n > 0 : bouton armé, aucun effet, aucun mot.
//  Sous ma:wochenplan_knopf_ehrlich_1121 (AUS par défaut) : le bouton n'est montré que si le clic confirmerait quelque chose ;
//  la ligne « 1 Schicht wartet … » reste (la réponse se donne sur la carte). AUS : l'app d'avant, octet pour octet.
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";

const SCHALTER = "ma:wochenplan_knopf_ehrlich_1121";
const AN = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => AN.has(k) }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined, isLoading: false }) }));

const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { weekEinsaetze, geplanteSchicht, setBestaetigungsTor } = await import("../../lib/woche.js");
const { demoData } = await import("../../lib/demoData.js");
const L = await import("../../modules/bestaetigung/logic.js");
const { fingerprint } = L;
const { wochenplanListe } = await import("../../modules/bestaetigung/wochenplanBestaetigen.js");
const { Plan } = await import("../../modules/maDesign2/plan/Plan.jsx");

const TAG = "09.11-15.11.26";
let W;   // { d, week, name, a, b }
/** Le monde APRÈS les gestes : `a` confirmée par « Wochenplan bestätigen » (gedeckt), `b` ajoutée ensuite, réponse `stB`. */
function welt(stB) {
  const { week, name, a, b } = W;
  const snap = (e) => L.schnappschuss(e, week.monday);
  const eintrag = (e, st, ts) => ({ st, ts, quelle: "app", v: fingerprint(snap(e)), snap: snap(e) });
  const schichten = { [L.sKey(a)]: eintrag(a, "bestaetigt", "2026-11-07T10:00:00.000Z") };
  const schluessel = [L.sKey(a)];
  if (stB) { schichten[L.sKey(b)] = eintrag(b, stB, "2026-11-08T09:00:00.000Z"); schluessel.push(L.sKey(b)); }   // répondre = avoir vu (repository.antwort)
  const conf2 = { [L.wKey(TAG, name)]: { ts: "2026-11-08T09:00:00.000Z", gedeckt: { am: "2026-11-07T10:00:00.000Z", schluessel }, schichten } };
  setBestaetigungsTor({ conf: {}, conf2 });
  const all = weekEinsaetze(week);
  const eins = all.filter((e) => e.name === name);
  const map = L.wochenStatus(week, {}, conf2);
  const liste = wochenplanListe(week, name, map, { conf2 });
  const best = { conf2, statusVon: (e) => map.get(e.id) || { st: "offen" }, neueSeit: () => L.neueSeitBestaetigung(week, name, conf2, map),
    faellige: liste.faellige, geaenderte: L.geaenderteVon(week, name, map) };
  return { all, eins, map, liste, best };
}
const rendu = ({ all, eins, best }) => renderToStaticMarkup(createElement(Plan, { k: {
  data: { weeks: [W.week], stammdaten: W.d.stammdaten }, name: W.name, me: { id: "ma-x", name: W.name }, week: W.week, wi: 0, abs: new Map(),
  eins, all, karten: eins.filter((e) => [W.a.id, W.b.id].includes(e.id)), total: 0, hinweise: [], toast: () => {}, nurLesen: false, wocheFreigegeben: true,
  bstBusy: false, nurUnbest: false, setNurUnbest: () => {}, antworte: () => {}, wocheOk: () => {}, ist: {}, lnState: {}, anwesen: {}, psaq: {}, best } }));
const knopf = (html) => /<button[^>]*>✓✓ Wochenplan bestätigen<\/button>/.exec(html);

beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-08T12:00:00+01:00"));   // dimanche : toute la semaine est à venir
  const d = demoData();
  const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: TAG, monday: new Date(2026, 10, 9).toISOString() };
  setBestaetigungsTor({ conf: {}, conf2: {} });
  const alle = weekEinsaetze(week).filter(geplanteSchicht);
  const name = [...new Set(alle.map((e) => e.name))].find((n) => alle.filter((e) => e.name === n).length === 2)
    || [...new Set(alle.map((e) => e.name))].find((n) => alle.filter((e) => e.name === n).length >= 2);
  const [a, b] = alle.filter((e) => e.name === name);
  W = { d, week, name, a, b };
});
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });
beforeEach(() => { AN.clear(); });

describe("nuit 1121 · « Wochenplan bestätigen » après un « Noch unsicher » en mode update", () => {
  it("prémisse : la carte « unsicher » attend une réponse, et le clic de la semaine ne confirmerait RIEN", () => {
    const w = welt("pendeln");
    expect(w.map.get(W.a.id).st).toBe("bestaetigt");
    expect(w.map.get(W.b.id).st).toBe("pendeln");
    expect(w.liste).toEqual({ faellige: [], aktualisiert: [] });
    expect(rendu(w)).toContain("Schicht wartet auf deine Antwort");
  });
  it("ROUGE sur la base : sous l'interrupteur, pas de bouton armé pour un clic sans effet ; la ligne d'attente reste", () => {
    AN.add(SCHALTER);
    const html = rendu(welt("pendeln"));
    expect(html).toContain("Schicht wartet auf deine Antwort");
    expect(knopf(html)).toBeNull();
  });
  it("témoin AUS : l'app d'avant — le bouton est là", () => {
    expect(knopf(rendu(welt("pendeln")))).not.toBeNull();
  });
  it("sous l'interrupteur, une Schicht ajoutée et encore « offen » garde le bouton (le clic la confirme)", () => {
    AN.add(SCHALTER);
    const w = welt(null);
    expect(w.liste.faellige.map((e) => e.id)).toEqual([W.b.id]);
    expect(knopf(rendu(w))).not.toBeNull();
  });
});
