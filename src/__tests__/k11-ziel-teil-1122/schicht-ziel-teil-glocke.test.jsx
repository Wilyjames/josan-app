// ============================================================
//  K11 · 22.11.2026 — LE GESTE, DE LA CLOCHE À L'HÔTE : AUCUNE BESTÄTIGUNG
//  ÉCRITE NI EFFACÉE PAR LE REPLI.
//
//  On passe CHAQUE action qu'offre `aktionenFuer` à la vraie
//  `NotificationBell` (`onAktion`), avec un hôte qui recopie la garde
//  d'App.jsx `onEntscheidung` (`if(z.block==null||z.tag==null)return true;`,
//  puis l'écriture de la VRAIE Bestätigung pour une Schicht trouvée).
//   ① AN, ziel partiel (4 formes, dont `{ view }`, la seule vue en prod) : l'avis n'est ni acquitté (`bestaetigen`)
//      ni refusé (`ablehnen`), l'hôte n'est jamais appelé, aucune Bestätigung
//      n'est écrite ni défaite ; « Im Plan öffnen » ne fait que lire et ouvrir
//      le plan. ROUGE sur 1b24a72e31 (l'avis passait « erledigt » à vide).
//   ② témoin : ziel complet — « Bestätigen » atteint l'hôte, qui écrit la
//      Bestätigung de CETTE Schicht, puis l'avis est acquitté.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const spion = vi.hoisted(() => ({ props: null, liste: [], ruf: {} }));
const tuer = (name) => (...a) => { (spion.ruf[name] = spion.ruf[name] || []).push(a); return Promise.resolve(); };
vi.mock("../../modules/notifications/hooks.js", () => ({
  useNotifications: () => ({
    list: spion.liste, laedt: false, bereit: true, lesemarkierungOffen: false,
    markGelesen: tuer("markGelesen"), markAlleGelesen: tuer("markAlleGelesen"),
    bestaetigen: tuer("bestaetigen"), ablehnen: tuer("ablehnen"), erinnern: tuer("erinnern"),
    refresh: () => Promise.resolve(),
    markUngelesen: tuer("markUngelesen"), quittungZuruecknehmen: tuer("quittungZuruecknehmen"),
    letzteLesemarkierungZuruecknehmen: tuer("letzteLesemarkierungZuruecknehmen"),
    ablehnungGrundKorrigieren: tuer("ablehnungGrundKorrigieren"),
  }),
}));
vi.mock("../../modules/notifications/components/NotificationCenter.jsx", () => ({
  default: (props) => { spion.props = props; return null; },
}));

const { queryClient } = await import("../../data/queryClient.js");
const { default: NotificationBell } = await import("../../modules/notifications/components/NotificationBell.jsx");
const { aktionenFuer } = await import("../../modules/notifications/logic.js");

const JETZT = new Date("2026-11-22T10:00:00.000Z");
const ZUKUNFT = "07.12-13.12.26";
const WHO = { art: "ma", id: "m-1" };
const TEILE = [
  ["{ view } (prod : 66 schicht_zuweisung + 5 schicht_aenderung ouverts, mesure M6 du 22.11)", { view: "plan" }],
  ["{ tab: \"plan\" }", { tab: "plan" }],
  ["{ view, weekTag, tag: null }", { view: "plan", weekTag: ZUKUNFT, tag: null }],
  ["{ weekTag }", { weekTag: ZUKUNFT }],
];
const VOLL = { tab: "plan", weekTag: ZUKUNFT, block: 0, tag: 2 };
const avis = (typ, ziel) => ({ id: "k11-glocke:" + typ, an: "ma:m-1", typ, prioritaet: "wichtig",
  titel: "Neue Schicht", text: "", ziel, created_at: "2026-11-20T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null });

// L'hôte, recopié d'App.jsx (`onEntscheidung`) : le registre `bestaetigungen`
// tient les VRAIES Bestätigungen (une par Schicht trouvée).
let bestaetigungen; let hostRufe; let geoeffnet;
const host = async (n, kind, opt = {}) => {
  opt.protokoll = 2;
  hostRufe.push([n.ziel, kind]);
  const z = (n && n.ziel) || {};
  if (z.block == null || z.tag == null) return true;   // App.jsx l.19848 : « simple accusé »
  bestaetigungen.set(`${z.weekTag}|b${z.block}|t${z.tag}`, kind === "bestaetigen" ? "bestaetigt" : "abgelehnt");
  return true;
};
const rendere = (n) => {
  spion.liste = [n];
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(NotificationBell, { who: WHO, onEntscheidung: host, onOpen: (x) => geoeffnet.push(x), toast: () => {} })));
  expect(spion.props, "panneau ouvert (tieflink)").toBeTruthy();
  return spion.props;
};
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0)); };
const SCHREIBEN = ["bestaetigen", "ablehnen", "quittungZuruecknehmen", "ablehnungGrundKorrigieren"];

beforeEach(() => {
  spion.props = null; spion.ruf = {}; bestaetigungen = new Map([["vorher|b9|t9", "bestaetigt"]]); hostRufe = []; geoeffnet = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { location: { href: "https://app.example/?notif=k11-glocke%3Aschicht_zuweisung" } });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); queryClient.clear(); });

describe("① AN, ziel partiel : rien n'est acquitté, aucune Bestätigung écrite ni effacée", () => {
  for (const typ of ["schicht_zuweisung", "schicht_aenderung"]) for (const [nom, ziel] of TEILE) {
    it(`${typ} ${nom} : chaque geste offert passe par la cloche sans rien écrire`, async () => {
      const n = avis(typ, ziel);
      window.location.href = "https://app.example/?notif=" + encodeURIComponent(n.id);
      const p = rendere(n);
      const gesten = aktionenFuer(n, { now: JETZT, zielTeil: true });
      for (const a of gesten) { await p.onAktion(n, a, { grund: "x" }); await ruhe(); }
      for (const tuerName of SCHREIBEN) expect(spion.ruf[tuerName] || [], tuerName).toEqual([]);
      expect(hostRufe, "l'hôte n'est jamais appelé").toEqual([]);
      expect([...bestaetigungen]).toEqual([["vorher|b9|t9", "bestaetigt"]]);   // ni écrite, ni effacée
      // le repli ne fait que LIRE et ouvrir le plan
      const plan = geoeffnet.find((x) => x.ziel && x.ziel.tab === "plan" && Object.keys(x.ziel).length === 1);
      expect(plan, "« Im Plan öffnen » ouvre le plan").toBeTruthy();
    });
  }
});

describe("② témoin : ziel complet — le geste atteint l'hôte et écrit la Bestätigung", () => {
  it("schicht_zuweisung complète : Bestätigen → Bestätigung écrite pour CETTE Schicht, puis l'avis acquitté", async () => {
    const n = avis("schicht_zuweisung", VOLL);
    window.location.href = "https://app.example/?notif=" + encodeURIComponent(n.id);
    const p = rendere(n);
    const best = aktionenFuer(n, { now: JETZT, zielTeil: true }).find((a) => a.kind === "bestaetigen");
    expect(best, "le bouton est gardé").toBeTruthy();
    await p.onAktion(n, best); await ruhe();
    expect(hostRufe).toEqual([[VOLL, "bestaetigen"]]);
    expect(bestaetigungen.get(`${ZUKUNFT}|b0|t2`)).toBe("bestaetigt");
    expect(bestaetigungen.get("vorher|b9|t9")).toBe("bestaetigt");
    expect((spion.ruf.bestaetigen || []).map((r) => r[0])).toEqual([n.id]);
  });
});
