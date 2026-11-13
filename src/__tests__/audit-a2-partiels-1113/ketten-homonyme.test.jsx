// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-07 (ketten, homonymes).
// REVUE-1111 R-2 (gravité haute) : deux homonymes ⇒ aucun identifiant. Le seul hôte
// en prod (App.jsx:12230) passe maIdVon = maByName(...)?.id : maByName rend le PREMIER
// homonyme (lohn.js:1099) et ersatzKennung (ErsatzKetteHost.jsx:44) le croit sans contrôle.
// La cloche de confirmation (étape 2) part chez une autre personne. Harnais copié de
// src/modules/ketten/__tests__/rev-ketten-1111-host.test.jsx (lignes 1-87). Monde inventé.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = { st: [], i: 0, eff: [], ei: 0, faellig: [], schmutzig: false };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.st)) H.st[k] = typeof init === "function" ? init() : init;
    return [H.st[k], (v) => {
      const neu = typeof v === "function" ? v(H.st[k]) : v;
      if (!Object.is(neu, H.st[k])) { H.st[k] = neu; H.schmutzig = true; }
    }];
  };
  const useEffect = (fn, deps) => {
    const k = H.ei++;
    const alt = H.eff[k];
    const gleich = alt && deps && alt.deps && deps.length === alt.deps.length
      && deps.every((d, j) => Object.is(d, alt.deps[j]));
    if (!gleich) H.faellig.push({ k, fn, deps });
  };
  const useCallback = (fn) => fn;
  const useMemo = (fn) => fn();
  return { ...R, useState, useEffect, useCallback, useMemo, default: { ...R.default, useState, useEffect, useCallback, useMemo } };
});

const { default: ErsatzKetteHost } = await import("../../modules/ketten/components/ErsatzKetteHost.jsx");
const { default: ErsatzVorbereiten } = await import("../../modules/ketten/components/ErsatzVorbereiten.jsx");
const { kettenRepository: K } = await import("../../lib/ketten/repository.js");
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { _resetDemo } = await import("../../modules/notifications/repository.js");
const { planungRepository } = await import("../../data/repositories/planung.js");

const TAG = "KW40-26";
const VON = "Gerda Muster";
const DROLE = "einsatzleiter";
const welt = () => ({ tag: TAG, monday: "2026-09-28",
  blocks: [{ titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { sid: "sid-muster-1", uhrzeit: "22:00-06:00" }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: "Karim Muster", maId: "ma-karim", funktion: "150 SA" }, {}, {}] }] }] });

function rendre(props) {
  let t, n = 0;
  do { H.schmutzig = false; H.i = 0; H.ei = 0; H.faellig = []; t = ErsatzKetteHost(props); } while (H.schmutzig && ++n < 10);
  for (const e of H.faellig) {
    const alt = H.eff[e.k];
    if (alt && typeof alt.ab === "function") alt.ab();
    H.eff[e.k] = { deps: e.deps, ab: e.fn() };
  }
  return t;
}
const kinder = (n) => (n && n.props ? [].concat(n.props.children ?? []) : []);
function trouve(n, vrai) {
  if (!n || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const x of n) { const t = trouve(x, vrai); if (t) return t; } return null; }
  if (vrai(n)) return n;
  return trouve(kinder(n), vrai);
}
const schirm = (t) => trouve(t, (n) => n.type === ErsatzVorbereiten).props;
const ruhe = async () => { for (let i = 0; i < 25; i++) await new Promise((r) => setTimeout(r, 0)); };

let woche;
const props = () => ({ kontext: { weekTag: TAG, block: 0, tag: 4, pi: 0, abwesender: "Karim Muster",
  baustelle: "Musterstadt", datum: "2026-10-02", funktion: "150 SA" }, woche,
  befund: { kandidaten: ["Adel Muster"], gesperrt: null, nachgereiht: null },
  drole: DROLE, von: VON, darfEingeplant: () => true, toast: () => {}, onWoche: (w) => { woche = w; } });

beforeEach(async () => {
  H.st = []; H.eff = [];
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await planungRepository.writeWeek(TAG, welt());
  woche = await planungRepository.readWeek(TAG);
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: "Karim Muster", von: "2026-10-02", bis: "2026-10-02", status: "genehmigt" }]);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" }, { id: "ma-adel", name: "Adel Muster" }] });
  setVerlaufAkteur({ name: VON, drole: DROLE });
});
const { maIdEindeutig } = await import("../../modules/ketten/ersatzKennung.js");
const { readFileSync } = await import("node:fs");

describe("FAUTE-A2-partiels-07 · homonymes, avec le maIdVon de l'hôte du Wochenplan", () => {
  it("deux « Adel Muster » : aucun identifiant (pas celui du premier)", async () => {
    const sd = { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" },
      { id: "ma-adel-1", name: "Adel Muster" }, { id: "ma-adel-2", name: "Adel Muster" }] };
    await sSet("app:stammdaten", sd);
    const p = () => ({ ...props(), maIdVon: (n) => maIdEindeutig(sd, n) });   // = App.jsx:12230 après la correction
    rendre(p()); await ruhe();
    await schirm(rendre(p())).onErsatzWaehlen("Adel Muster"); await ruhe();
    const kette = schirm(rendre(p())).kette;
    expect(kette.kontext.ersatz).toBe("Adel Muster");
    expect(kette.kontext.ersatzMaId, "avant la correction : ma-adel-1").toBe("");
  });
  it("un seul porteur du nom : son identifiant", () => {
    expect(maIdEindeutig({ mitarbeiter: [{ id: "ma-adel", name: "Adel Muster" }] }, "Adel Muster")).toBe("ma-adel");
    expect(maIdEindeutig({ mitarbeiter: [] }, "Adel Muster")).toBeNull();
  });
  it("l'hôte du Wochenplan (App.jsx) passe maIdEindeutig, plus maByName", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("maIdVon={(n)=>maIdEindeutig(data.stammdaten,n)}");
    expect(app).not.toContain("maIdVon={(n)=>maByName(");
  });
});
