// ============================================================
//  REVUE DU DOMAINE « ketten » (11.11.2026) — L'HÔTE, PAR SES GESTES.
//  Même gabarit que mod-ketten-1111-host : les hooks de React remplacés par
//  un petit registre, l'hôte appelé comme une fonction, les VRAIS
//  gestionnaires lus dans l'arbre rendu, la vraie porte (magasin de démo).
//   ① deux taps du même rendu (double tap) n'envoient qu'UN appel à la porte.
//  DONNÉES INVENTÉES.
// ============================================================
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

const { default: ErsatzKetteHost } = await import("../components/ErsatzKetteHost.jsx");
const { default: ErsatzVorbereiten } = await import("../components/ErsatzVorbereiten.jsx");
const { kettenRepository: K } = await import("../../../lib/ketten/repository.js");
const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");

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
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" }, { id: "ma-adel", name: "Adel Muster" }] });
  setVerlaufAkteur({ name: VON, drole: DROLE });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("rev-ketten ① le double tap", () => {
  it("deux taps sur « Als Ersatz wählen » dans le même rendu : la porte n'est appelée qu'une fois", async () => {
    rendre(props()); await ruhe();
    const spy = vi.spyOn(K, "vorbereiten");
    const s = schirm(rendre(props()));
    const [a, b] = await Promise.all([s.onErsatzWaehlen("Adel Muster"), s.onErsatzWaehlen("Adel Muster")]);
    await ruhe();
    expect(spy).toHaveBeenCalledTimes(1);
    expect([a, b].filter((x) => x === false).length, "le second tap est écarté, pas envoyé").toBe(1);
  });

  it("deux taps sur « Ja geben » : un seul oui part ; après la réponse, un nouveau geste repasse", async () => {
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    const spy = vi.spyOn(K, "freigeben");
    const s = schirm(rendre(props()));
    await Promise.all([s.onJa("plan_ersetzen"), s.onJa("plan_ersetzen")]);
    await ruhe();
    expect(spy).toHaveBeenCalledTimes(1);
    // Le verrou se relâche : le geste suivant n'est pas bloqué pour toujours.
    await schirm(rendre(props())).onJa("bestaetigung_anfordern"); await ruhe();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
