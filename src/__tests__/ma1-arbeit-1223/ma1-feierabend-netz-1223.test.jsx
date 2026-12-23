// MA-1 · 23.12.2026 — D20 : l'arrivée notée par l'équipe et la fin touchée arrivent toutes les deux, avec et sans réseau, depuis Heute et depuis Plan ;
// un refus reste gardé et se dit, jamais un « ✓ » faux. DONNÉES INVENTÉES. La porte est rejouée comme en SQL (20261108208100, 20261223560000).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react"; import { renderToStaticMarkup } from "react-dom/server";
const lager = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k), key: (i) => [...lager.keys()][i] ?? null, get length() { return lager.size; } });
let netz = true, verbot = null; const db = {}, rufe = []; const nein = (message) => ({ data: null, error: { code: "22023", message } });
const rpc = async (n, p) => { rufe.push([n, p.p_status]); if (!netz) return { error: { message: "TypeError: Failed to fetch", code: "" } }; if (verbot) return nein(verbot);
  const z = db[p.p_ref] || {}; if (p.p_status === "feierabend" && !z.vor_ort) return nein("erst vor Ort melden");
  db[p.p_ref] = { ...z, [p.p_status]: z[p.p_status] || p.p_am || new Date().toISOString() }; return { data: {}, error: null }; };
vi.mock("../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: "konto-a" } } } }) }, rpc: (...a) => rpc(...a) } }));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), DEMO: false }));
const { statusMelden, wartendeStatusSenden } = await import("../../modules/antraege/checkinStatus.js"), { statusWartende } = await import("../../modules/antraege/statusWarteschlange.js");
const { praesenz } = await import("../../modules/maDesign2/plan/planGesten.js"), S = await import("../../modules/antraege/components/StatusOffen.jsx");
const REF = "21.12-27.12.26:0:2:ma-1", TEAM = new Date(Date.now() - 8 * 3600000).toISOString();
const e = { id: "21.12-27.12.26_0_2_0", bi: 0, tag: 2, pi: 0, uhrzeit: "07:00-15:00", baustelle: "Musterbau" }, week = { tag: "21.12-27.12.26", monday: "2026-12-21T00:00:00" }, anw = { st: "vorort", ts: TEAM, name: "MA Eins" };
const tippen = async (s = "feierabend", a = anw) => { const worte = [], geschrieben = []; await praesenz({ e, s, week, me: { id: "ma-1" }, name: "MA Eins", mutiereAnwesen: async (id, z) => { geschrieben.push(z); }, toast: (t) => worte.push(t), anw: a }); return { worte, geschrieben }; };
const zeile = () => Object.values(db)[0] || {}, haken = (ref, status = "feierabend") => renderToStaticMarkup(createElement("p", null, createElement(S.StatusHaken, { schichtRef: ref, status, ok: "✓" }), createElement(S.StatusWort, { schichtRef: ref, status })));
beforeEach(() => { lager.clear(); rufe.length = 0; netz = true; verbot = null; for (const k of Object.keys(db)) delete db[k]; });

describe("D20 : Feierabend quand l'équipe a noté l'arrivée (la porte commune de Heute et de Plan)", () => {
  it("avec réseau : une seule touche ; la base a l'heure de l'équipe et la fin", async () => {
    const vor = Date.now(), r = await tippen(); expect(zeile().vor_ort).toBe(TEAM); expect(new Date(zeile().feierabend).getTime()).toBeGreaterThanOrEqual(vor); expect(r.worte.join()).toContain("Vor Ort laut Team seit"); expect(statusWartende()).toEqual([]);
  });
  it("sans réseau : les deux attendent dans l'ordre ; pas de ✓ ; au retour la base a 2 heures justes, 0 refus", async () => {
    netz = false; const vor = Date.now(), r = await tippen(), l = statusWartende(); expect(l.map((x) => x.status)).toEqual(["vorort", "feierabend"]); expect(l[0].am).toBe(TEAM); expect(new Date(l[1].am).getTime()).toBeLessThanOrEqual(vor + 2000);
    expect(r.worte).toEqual(["Kein Netz — wird automatisch gesendet, sobald Netz da ist."]); expect(haken(l[1].ref)).toContain("wartet auf Netz"); expect(haken(l[1].ref)).not.toContain("✓");
    netz = true; expect(await wartendeStatusSenden()).toBe(2); expect(zeile()).toEqual({ vor_ort: TEAM, feierabend: l[1].am }); expect(statusWartende()).toEqual([]); expect(haken(l[1].ref)).toBe("<p>✓</p>");
  });
  it("sa propre arrivée est déjà en base : elle garde son heure", async () => {
    await statusMelden({ ref: REF, status: "vorort" }); const am = zeile().vor_ort; netz = false; await statusMelden({ ref: REF, status: "feierabend", vorOrtAm: TEAM }); netz = true; await wartendeStatusSenden(); expect(zeile().vor_ort).toBe(am); expect(zeile().feierabend).toBeTruthy();
  });
  it("la base refuse au retour : le geste reste, l'écran le dit, sans ✓ ; dès qu'elle accepte, il part avec son heure", async () => {
    netz = false; await tippen(); netz = true; verbot = "Schicht nicht im Plan"; expect(await wartendeStatusSenden()).toBe(0);
    const l = statusWartende(), ref = l[1].ref; expect(l.map((x) => x.abgelehnt)).toEqual(["Schicht nicht im Plan", "Schicht nicht im Plan"]); expect(haken(ref)).toContain("nicht angekommen"); expect(haken(ref)).not.toContain("✓");
    const text = renderToStaticMarkup(createElement(S.StatusNichtAngekommen, { meId: ref.split(":").pop() })); expect(text).toContain("Dein Feierabend"); expect(text).toContain("Diese Schicht steht nicht im Plan."); expect(text.match(/<p/g)).toHaveLength(1);
    expect(renderToStaticMarkup(createElement(S.StatusNichtAngekommen, { meId: "ein-kollege" }))).toBe("");
    verbot = null; expect(await wartendeStatusSenden()).toBe(2); expect(zeile()).toEqual({ vor_ort: TEAM, feierabend: l[1].am }); expect(statusWartende()).toEqual([]);
  });
  it("refus avec réseau : gardé et dit", async () => { verbot = "Schicht findet nicht statt"; const r = await tippen(); expect(r.worte[0]).toContain("bleibt auf deinem Telefon"); expect(statusWartende().at(-1)).toMatchObject({ status: "feierabend", abgelehnt: "Schicht findet nicht statt" }); });
  it("aucune arrivée connue : rien n'est inventé, rien ne reste, la phrase demande « vor Ort »", async () => { const r = await tippen("feierabend", null); expect(db).toEqual({}); expect(statusWartende()).toEqual([]); expect(r.worte[0]).toContain("zuerst"); });
  it("« Unterwegs » refusé ne reste pas ; un refus de plus de 3 jours se dit encore mais n'est plus envoyé", async () => {
    netz = false; await statusMelden({ ref: REF, status: "unterwegs" }); netz = true; verbot = "Schicht nicht im Plan"; await wartendeStatusSenden(); expect(statusWartende()).toEqual([]);
    const alt = { konto: "konto-a", ref: REF, status: "feierabend", am: new Date(Date.now() - 4 * 86400000).toISOString(), abgelehnt: "Zeitpunkt unbekannt" }; lager.set("josan:ma:status_wartet", JSON.stringify([alt])); rufe.length = 0; await wartendeStatusSenden(); expect(rufe).toEqual([]); expect(statusWartende()).toEqual([alt]);
  });
});
