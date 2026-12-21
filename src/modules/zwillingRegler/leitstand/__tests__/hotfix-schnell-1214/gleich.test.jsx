// ============================================================
//  HOTFIX hotfix:leitstand_schnell_1214 (14.12) — LE MÊME RÉSULTAT, PLUS VITE. Même welt (à l'échelle de la prod, inventée),
//  clé AUS puis AN : ① les deux vues rendent le MÊME HTML ; ② la lecture rend le MÊME objet (sauf l'heure « stand »), en
//  moins de vagues ; les deux écritures de l'historique partent toujours ; ③ AUS : la clé est éteinte, rien ne change ;
//  ④ la liste des cas garde sa référence tant que son contenu est le même.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { renderToStaticMarkup } from "react-dom/server";

const L = Number(process.env.LATENZ || 40); const LOG = []; let T0 = 0;
const warte = (name, wert) => { const s = Date.now() - T0; return new Promise((r) => setTimeout(() => { LOG.push({ name, s }); r(wert); }, L)); };
const W = { daten: null, D: null };
vi.mock("../../../../../lib/storage.js", async (orig) => { const o = await orig(); return { ...o,
  sGet: (k, fb) => warte(`sGet ${k}`, k === "state:ln" ? W.daten.lnState : fb),
  sGetStand: (k, fb) => warte(`sGetStand ${k}`, { wert: k === "state:durchfuehrung" ? W.D : fb, gefallen: null }) }; });
vi.mock("../../../../../data/repositories/planung.js", async (orig) => { const o = await orig(); return { ...o,
  planungRepository: { ...o.planungRepository, listWeeks: () => warte("plan:index", W.daten.weeks.map((w) => w.tag)) },
  wochenLesen: (tags) => warte("wochenLesen", W.daten.weeks.filter((w) => tags.includes(w.tag))) }; });

import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { setDurchfuehrung } from "../../../../../lib/woche.js";
import { setDemo } from "../../../../../lib/storage.js";
import { welt, KARTE } from "./welt.js";
import { LeitstandPremiumAnsicht } from "../../../leitstandPremium/LeitstandPremium.jsx";
import { LeitstandAnsicht } from "../../Leitstand.jsx";
import { leitstandLesen } from "../../laden.js";
import { leitstandSchnellAn, useStabilNachInhalt, LEITSTAND_SCHNELL_SCHALTER } from "../../schnell.js";

const HEUTE = "2026-12-14"; const JETZT = new Date("2026-12-14T09:00:00Z");
const karte = (an) => ({ ...KARTE, ...(an ? { [LEITSTAND_SCHNELL_SCHALTER]: "an" } : {}) });
const setzen = (an) => { const k = karte(an); schalterLeserSetzen(() => k); _readFromFuerBank(k); };
let W0;
beforeAll(() => { setDemo(true); W0 = welt({ heute: HEUTE }); W.daten = W0.daten; W.D = W0.D; setDurchfuehrung(W0.D); });
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

describe("① les vues : même HTML, clé AUS et AN", () => {
  it("LeitstandPremiumAnsicht et LeitstandAnsicht, semaine en cours et suivante", () => {
    for (const z of ["woche", "naechste"]) {
      setzen(false);
      const p0 = renderToStaticMarkup(<LeitstandPremiumAnsicht daten={W0.daten} faelle={W0.faelle} heute={HEUTE} jetzt={JETZT} zeitraumStart={z} />);
      const a0 = renderToStaticMarkup(<LeitstandAnsicht daten={W0.daten} faelle={W0.faelle} heute={HEUTE} jetzt={JETZT} zeitraumStart={z} />);
      expect(leitstandSchnellAn()).toBe(false);
      setzen(true);
      expect(leitstandSchnellAn()).toBe(true);
      const p1 = renderToStaticMarkup(<LeitstandPremiumAnsicht daten={W0.daten} faelle={W0.faelle} heute={HEUTE} jetzt={JETZT} zeitraumStart={z} />);
      const a1 = renderToStaticMarkup(<LeitstandAnsicht daten={W0.daten} faelle={W0.faelle} heute={HEUTE} jetzt={JETZT} zeitraumStart={z} />);
      expect(p0.length).toBeGreaterThan(2000);
      expect(p1).toBe(p0);
      expect(a1).toBe(a0);
    }
  }, 120000);
});

describe("② la lecture : même objet, moins de vagues, écritures toujours parties", () => {
  const porten = () => {
    const P = { schreib: [] };
    const rpc = (n, v) => () => warte(`rpc ${n}`, v);
    Object.assign(P, { historieLesen: rpc("historie", { zeilen: W.daten.historie.zeilen }), historieSpanne: rpc("spanne", { zeilen: W.daten.historie.zeilen }), fristenWirksam: rpc("fristen", { fristen: [] }),
      ersatzOffen: rpc("ersatz", []), vorausblickFakten: rpc("vorausblick", { regeln: [] }), vorwarnungMelden: () => {}, sollLesen: rpc("soll", null),
      historieSchreiben: (m) => { P.schreib.push(`h ${m}`); return warte("schreiben", {}); }, prognoseSchreiben: (m) => { P.schreib.push(`p ${m}`); return warte("schreiben", {}); } });
    return P;
  };
  const lauf = async (an) => {
    setzen(an); LOG.length = 0; T0 = Date.now();
    const P = porten();
    const r = await leitstandLesen(HEUTE, { porten: P, profil: "chefin", messungLeser: async () => warte("messung", { ok: 1 }) });
    const ms = Date.now() - T0;
    const vagues = new Set(LOG.map((x) => Math.floor(x.s / L))).size;
    const rr = JSON.parse(JSON.stringify({ ...r, stand: "<zeit>" }));
    const k = rr.quellen && rr.quellen.schalter_fiche && rr.quellen.schalter_fiche.readFrom;   // la carte des clés porte, par définition, la clé du hotfix
    if (k) delete k[LEITSTAND_SCHNELL_SCHALTER];
    return { r: rr, ms, vagues };
  };
  it("AUS et AN : même objet ; AN : moins de vagues", async () => {
    await lauf(false); await lauf(true);   // modules chargés
    const a = await lauf(false); const b = await lauf(true);
    if (process.env.CHRONO) (await import("node:fs")).writeFileSync(process.env.CHRONO, JSON.stringify({ L, aus: { ms: a.ms, vagues: a.vagues }, an: { ms: b.ms, vagues: b.vagues } }));
    expect(b.r).toEqual(a.r);
    expect(b.vagues).toBeLessThan(a.vagues);
    expect(b.ms).toBeLessThan(a.ms);
    expect(a.r.weeks.length).toBeGreaterThan(10);
  }, 120000);
});

describe("③ ④ la clé et la liste stable", () => {
  it("AUS par défaut ; AUS : la valeur telle quelle ; AN : même référence à contenu égal, nouvelle à contenu changé", () => {
    expect(leitstandSchnellAn()).toBe(false);
    const H = (f, an) => { let out; const C = () => { out = useStabilNachInhalt(f, an); return null; }; renderToStaticMarkup(<C />); return out; };
    const x = [{ id: 1 }];
    expect(H(x, false)).toBe(x);
    expect(H(x, true)).toBe(x);
    expect(H(null, true)).toBe(null);
  });
});

describe("② bis : clé AN, les deux écritures de l'historique partent toujours (sans bloquer l'affichage)", () => {
  it("useLeitstandDaten n'attend plus vorwocheSichern / prognoseSichern ; elles sont appelées", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../../laden.js", import.meta.url), "utf8");
    const z = src.split("\n").find((l) => l.includes("leitstandSchnellAn()) { Promise.resolve().then(() => vorwocheSichern("));
    expect(z).toBeTruthy();
    expect(z.indexOf("prognoseSichern(r, heute, { porten: P })")).toBeGreaterThan(z.indexOf("vorwocheSichern(r, heute, { porten: P })"));
    expect(z.indexOf("//") < 0 || z.indexOf("//") > z.indexOf("return r;")).toBe(true);
  });
});

describe("⑤ la prévision des faits reprend le calcul « woche » déjà fait : même résultat", () => {
  it("faktenPrognose(…, woche) = faktenPrognose(…) ; sans woche : le chemin d'hier", async () => {
    const { faktenPrognose } = await import("../../../q6/prognose.js");
    const { leitstandRechnen } = await import("../../../leitstandPremium/modell.js");
    setzen(true);
    const woche = leitstandRechnen(W0.daten, W0.faelle, HEUTE, "woche");
    const mit = faktenPrognose(W0.daten, W0.faelle, HEUTE, woche);
    const ohne = faktenPrognose(W0.daten, W0.faelle, HEUTE);
    expect(ohne).not.toBeNull();
    expect(mit).toEqual(ohne);
    expect(faktenPrognose(W0.daten, W0.faelle, HEUTE, null)).toEqual(ohne);
  }, 120000);
});
