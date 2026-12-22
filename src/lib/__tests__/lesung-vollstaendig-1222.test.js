// fix:lesung_vollstaendig_1222 — la même semaine, les mêmes chiffres, dans TOUS les ordres de réponse (monde inventé).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../woche.js";
import { einsatzWeltGeaendert } from "../einsatzWelt.js";
import { leseFehlerMelden, leseFehlerFrei, leseFehlerRelesenSetzen, _leseFehlerVergessen } from "../leseFehler.js";
import { LESUNG_VOLLSTAENDIG_SCHALTER as K, lesungFertig, weltFehlt, weltZeichen, beiNeuerWelt, ohneHalbeNachweise, wochenGefallen } from "../lesungVollstaendig1222.js";
import { leitstandRechnen } from "../../modules/zwillingRegler/leitstandPremium/modell.js";
import { vorwocheSichern } from "../../modules/zwillingRegler/leitstand/laden.js";
import * as W from "../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten as WELT } from "../../modules/zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
// Sous vitest, lib/woche.js est un bouchon (garde de paie) : la semaine modèle inventée, plus une porte de même forme — sans porte tout compte, avec elle une Schicht non confirmée ne compte pas.
vi.mock("../woche.js", async (orig) => {
  const { WOCHE_ERFUNDEN: M } = await import("../../__tests__/_erfunden/wocheModellErfunden.js"), { einsatzWeltGeaendert: g } = await import("../einsatzWelt.js"), { namensSchluessel: n } = await import("../format.js");
  let TOR = null;
  return { ...(await orig()), ...M,
    weekEinsaetze: (w) => M.weekEinsaetze(w).map((e) => (!TOR || TOR.conf[`${e.weekTag}_${n(e.name)}`] || !e.wirk.zaehlt ? e : { ...e, unbestaetigt: true })),
    setBestaetigungsTor: (t) => { TOR = t ? { ...(TOR || {}), ...t } : null; g("tor", !!TOR); g("tor:conf", TOR && TOR.conf); g("tor:conf2", TOR && TOR.conf2); },
    setDurchfuehrung: (s) => { g("durchfuehrung", s || {}); g("durchfuehrung:geladen", true); } };
});

const an = (...k) => { const karte = Object.fromEntries(["zwilling:leitstand_voll_1213", "fix:stundenkette_wahrheit_1213", ...k].map((x) => [x, "an"])); schalterLeserSetzen(() => karte); };
const perm = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
const weltLeer = () => { setBestaetigungsTor(null); einsatzWeltGeaendert("tor:conf", undefined); einsatzWeltGeaendert("tor:conf2", undefined); einsatzWeltGeaendert("durchfuehrung", undefined); einsatzWeltGeaendert("durchfuehrung:geladen", false); };
const kurz = (r) => (r ? r.kette.glieder.map((g) => (g.gemessen ? Math.round(g.wirksam * 10) / 10 : "nicht gemessen")).join(" · ") : null);
const T = () => W.bestaetigungsTor();
const LESEN = { conf: () => setBestaetigungsTor(T()), durchfuehrung: () => setDurchfuehrung(WELT().wahr.durch) };
const DATEN = ["weeks", "lnState", "ist", "anwesen"];
/** Une ouverture : les réponses arrivent dans l'ordre donné ; la lecture part quand ses quatre magasins sont là. */
async function oeffnen(ordre) {
  weltLeer(); const da = new Set(), gezeigt = []; let lauf = null, d = null;
  for (const x of ordre) {
    if (LESEN[x]) LESEN[x](); else da.add(x);
    if (!lauf && DATEN.every((n) => da.has(n))) lauf = lesungFertig(WELT(), { heute: W.HEUTE }).then((r) => { d = r; });
    await vi.advanceTimersByTimeAsync(5);
    if (d) gezeigt.push(kurz(leitstandRechnen(d, [], W.HEUTE)));
  }
  await lauf; gezeigt.push(kurz(leitstandRechnen(d, [], W.HEUTE)));
  return { d, gezeigt: [...new Set(gezeigt)] };
}
beforeEach(() => { vi.useFakeTimers({ now: new Date(W.JETZT) }); _leseFehlerVergessen(); weltLeer(); an(K); });
afterEach(() => { vi.useRealTimers(); _leseFehlerVergessen(); weltLeer(); schalterLeserSetzen(null); });

describe("toutes les permutations", () => {
  it("720 ordres : un seul résultat, et jamais un autre chiffre avant lui", async () => {
    const alle = perm([...DATEN, ...Object.keys(LESEN)]), gesehen = new Set();
    expect(alle.length).toBe(720);
    for (const o of alle) for (const z of (await oeffnen(o)).gezeigt) gesehen.add(z);
    expect([...gesehen]).toHaveLength(1); expect([...gesehen][0]).toMatch(/^563\.2 · 563\.2 · 496 /);   // Bestätigt = Geplant − 67,2
  }, 120000);
  it("le défaut, clé AUS : avant la porte, tout compte comme bestätigt", async () => {
    an(); LESEN.durchfuehrung();
    const vorher = kurz(leitstandRechnen(await lesungFertig(WELT(), { heute: W.HEUTE }), [], W.HEUTE)); LESEN.conf();
    expect(kurz(leitstandRechnen(WELT(), [], W.HEUTE))).not.toBe(vorher);
  });
});
describe("ce qui manque se dit", () => {
  it("l'état n'arrive pas : weeks null, le motif, rien d'écrit dans l'historique ; il arrive : prêt", async () => {
    LESEN.durchfuehrung();
    const p = lesungFertig(WELT(), { heute: W.HEUTE }); await vi.advanceTimersByTimeAsync(11000); const d = await p;
    expect(d.weeks).toBe(null); expect(d.weltFehlt).toEqual(["Bestätigungen"]); expect(leitstandRechnen(d, [], W.HEUTE)).toBe(null);
    const historieSchreiben = vi.fn(); await vorwocheSichern(d, W.HEUTE, { porten: { historieSchreiben } }); expect(historieSchreiben).not.toHaveBeenCalled();
    LESEN.conf(); expect(weltFehlt()).toEqual([]);
  });
  it("un repli vide après une lecture tombée n'est pas « rien de bestätigt », même si un autre la relit ensuite ; lu pour de bon, on est prévenu", async () => {
    // une valeur bonne d'une autre épreuve ne compte pas : le repli est vide
    leseFehlerMelden("state:conf", { status: 503 }); setBestaetigungsTor({ conf: {}, conf2: {} }); LESEN.durchfuehrung();
    expect(weltFehlt()).toEqual(["Bestätigungen"]);
    leseFehlerFrei("state:conf"); expect(weltFehlt()).toEqual(["Bestätigungen"]);
    const f = vi.fn(), ab = beiNeuerWelt(f);
    setBestaetigungsTor({ conf: {}, conf2: {} }); await vi.advanceTimersByTimeAsync(400);
    expect(weltFehlt()).toEqual([]); expect(f).toHaveBeenCalledTimes(1); ab();
  });
  it("la lecture remarche pendant qu'un écran est ouvert : l'App relit une fois, l'écran suit", async () => {
    leseFehlerMelden("state:conf", { status: 503 }); setBestaetigungsTor({ conf: {}, conf2: {} }); LESEN.durchfuehrung();
    const relire = vi.fn(async () => { setBestaetigungsTor(T()); }), f = vi.fn(); leseFehlerRelesenSetzen(relire); const ab = beiNeuerWelt(f);
    leseFehlerFrei("state:conf"); await vi.advanceTimersByTimeAsync(400);
    expect(relire).toHaveBeenCalledTimes(1); expect(relire.mock.calls[0][0]).toContain("state:conf"); expect(weltFehlt()).toEqual([]); expect(f).toHaveBeenCalledTimes(1);
    ab(); leseFehlerRelesenSetzen(null);
  });
  it("tombée après une bonne : la dernière bonne reste", () => {
    LESEN.conf(); LESEN.durchfuehrung(); expect(weltFehlt()).toEqual([]);
    leseFehlerMelden("state:conf", { status: 503 }); setBestaetigungsTor(T()); expect(weltFehlt()).toEqual([]);
  });
  it("les mêmes cartes reposées : personne n'est dérangé ; une confirmation : une fois", async () => {
    LESEN.conf(); LESEN.durchfuehrung(); const z = weltZeichen(), f = vi.fn(), ab = beiNeuerWelt(f);
    LESEN.conf(); await vi.advanceTimersByTimeAsync(400); expect(f).not.toHaveBeenCalled(); expect(weltZeichen()).toBe(z);
    setBestaetigungsTor({ conf: { ...T().conf, neu_erfunden: "2026-12-13T10:00:00.000Z|erfunden" } }); await vi.advanceTimersByTimeAsync(400); expect(f).toHaveBeenCalledTimes(1); ab();
  });
  it("une preuve tombée : les quatre se taisent, Geplant et Bestätigt restent ; revenue, tout est là", async () => {
    LESEN.conf(); LESEN.durchfuehrung(); leseFehlerMelden("state:anwesen", { status: 503 });
    const ganz = kurz(leitstandRechnen(WELT(), [], W.HEUTE)).split(" · "), roh = WELT(); roh.wahr.anwesen = null;
    const d = await lesungFertig(roh, { heute: W.HEUTE }); expect(d.gefallen).toEqual(["anwesen"]);
    const r = kurz(leitstandRechnen(d, [], W.HEUTE)).split(" · ");
    expect(r.slice(0, 3)).toEqual(ganz.slice(0, 3)); expect(r.slice(3, 6).every((x) => x === "nicht gemessen"), r.join()).toBe(true);
    const wieder = { ...d, wahr: WELT().wahr }; expect(ohneHalbeNachweise(wieder)).toBe(wieder);
  });
  it("la semaine tombée : « nicht gelesen », pas « 0 Std. »", async () => {
    LESEN.conf(); LESEN.durchfuehrung(); leseFehlerMelden("plan:week:07.12-13.12.26", { status: 503 });
    expect(wochenGefallen([], W.HEUTE)).toEqual(["2026-12-07"]);
    const roh = WELT(); roh.weeks = roh.weeks.filter((w) => w.monday !== "2026-12-07");
    expect(leitstandRechnen(await lesungFertig(roh, { heute: W.HEUTE }), [], W.HEUTE)).toBe(null);
  });
  it("AUS : le même objet, sans attendre", async () => { an(); const d = WELT(); expect(await lesungFertig(d, { heute: W.HEUTE })).toBe(d); });
});
