// ============================================================
//  SIM5 · 23.10.2026 — TRAIN 5 : L'ATTENTE DU MAGASIN DU PLAN SE DIT À L'ÉCRAN.
//
//  Relecture Kraftstoff (eefdb78e9 ②, sur 1997ef73f) : `readWeek`, `listWeeks`
//  et `wocheAblage.ablegen` attendent `planungBackendBereit()` (la décision
//  d'équipe, « kv » ou « tables », bornée 3 s). L'attente était MUETTE : au
//  démarrage, l'écran de boot ne disait que « wird geladen ».
//
//  Ce banc appelle la VRAIE porte (`planungBackendBereit`, client Supabase
//  remplacé, hôte d'équipe muet — même décor que
//  src/data/__tests__/sim5-plan-magazin-standard-ohne-flag.test.js) et rend
//  l'écran HORS LIGNE (`react-dom/server`, comme audit-schirm-rendu). Il
//  mesure : ① tant que la décision n'a pas tranché, l'écran MONTRE l'attente
//  (phrase + ancre `data-testid="plan-speicher-wartet"`) ; ② elle DISPARAÎT
//  une fois la décision lue ; ③ une décision déjà connue ne fait rien
//  clignoter ; ④ l'écran de boot d'App.jsx porte le composant, ses deux
//  lignes remplacées 1:1 ; ⑤ la phrase parle les cinq langues.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const faux = vi.hoisted(() => ({ konfig: null }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async () => ({ data: null, error: null }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => {
      const k = faux.konfig;
      return typeof k === "function" ? k() : (k || { data: null, error: null });
    } }) }) }),
  },
}));

import PlanSpeicherWartet from "../PlanSpeicherWartet.jsx";
import { planSpeicherBeobachten, planSpeicherZustand, _planSpeicherZuruecksetzen } from "../../lib/planSpeicherWarten.js";
import { setDemo } from "../../lib/storage.js";

const TABELLEN = { data: { value: { planung: "tables" } }, error: null };
const rendu = () => renderToStaticMarkup(createElement(PlanSpeicherWartet));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

beforeEach(() => {
  const store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } };
  // MODE ÉQUIPE, aucun drapeau local : le navigateur neuf du relevé.
  globalThis.window = { storage: { kontoId() { return null; }, async get() { return null; }, async set() { return {}; }, subscribe() { return () => {}; } } };
  setDemo(false);
  _planSpeicherZuruecksetzen();
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

describe("SIM5 T5 · l'attente du magasin du plan dite à l'écran", () => {
  // L'ORDRE COMPTE : la décision lue reste en mémoire de module (planung.js),
  // comme dans un onglet. Le cas où elle n'est pas encore lue passe d'abord.
  it("① tant que planungBackendBereit() n'a pas tranché, l'écran MONTRE l'attente ; ② elle DISPARAÎT une fois la décision lue", async () => {
    let antworten;
    faux.konfig = () => new Promise((r) => { antworten = () => r(TABELLEN); });
    const beobachtung = planSpeicherBeobachten({ verzug: 20 });
    await pause(60);
    expect(planSpeicherZustand()).toBe("wartet");
    const html = rendu();
    expect(html, "l'ancre de l'attente").toContain('data-testid="plan-speicher-wartet"');
    expect(html, "la phrase de l'attente").toContain("Plan-Speicher wird geladen …");

    expect(typeof antworten, "la décision est bien demandée à app_config").toBe("function");
    antworten();
    expect(await beobachtung, "la décision lue").toBe("tables");
    expect(planSpeicherZustand()).toBe("still");
    expect(rendu(), "la décision lue, la phrase s'éteint").toBe("");
  });

  it("③ une décision déjà connue ne fait rien clignoter (aucune phrase, ni avant ni après)", async () => {
    const beobachtung = planSpeicherBeobachten({ verzug: 20 });
    expect(rendu()).toBe("");
    expect(await beobachtung).toBe("tables");
    await pause(40);
    expect(rendu()).toBe("");
  });

  it("③bis la borne de la porte passe sans réponse : la phrase s'éteint aussi (la porte répond « tables »), jamais un écran figé", async () => {
    let n = 0;
    const beobachtung = planSpeicherBeobachten({ verzug: 10, bereit: () => new Promise((r) => { n += 1; setTimeout(() => r("tables"), 50); }) });
    await pause(30);
    expect(rendu()).toContain('data-testid="plan-speicher-wartet"');
    expect(await beobachtung).toBe("tables");
    expect(rendu()).toBe("");
    expect(n, "une seule question posée").toBe(1);
  });

  it("③ter hors mode équipe (pas de window.storage) : rien à attendre, rien à dire", async () => {
    delete globalThis.window;
    const beobachtung = planSpeicherBeobachten({ verzug: 10 });
    expect(await beobachtung).toBe("kv");
    await pause(30);
    expect(rendu()).toBe("");
  });
});

describe("SIM5 T5 · l'écran de boot porte l'attente (App.jsx, 1:1)", () => {
  const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8").split("\n");
  it("④ la ligne du sous-titre de boot (l.3051) porte <PlanSpeicherWartet/>, à la même place", () => {
    expect(APP[3050]).toMatch(/^\s*<div className="boot-sub">\{tt\("wird geladen"\)\}<\/div><PlanSpeicherWartet\/>/);
  });
  it("④ l'import vit sur la ligne de l'import du repository du plan (l.377), à la même place", () => {
    expect(APP[376]).toMatch(/^import \{ planungRepository, planBasisUebernehmen, istRechtRefus \} from "\.\.\/data\/repositories\/planung\.js"; import PlanSpeicherWartet from "\.\.\/components\/PlanSpeicherWartet\.jsx";/);
  });
});

describe("SIM5 T5 · la phrase parle les cinq langues", () => {
  it("⑤ fr, en, tr, pl, ro dans i18n.auto.js", async () => {
    const AUTO = (await import("../../i18n.auto.js")).default;
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const v = AUTO[l] && AUTO[l]["Plan-Speicher wird geladen …"];
      expect(v, `traduction ${l}`).toBeTruthy();
      expect(v, `traduction ${l} distincte de l'allemand`).not.toBe("Plan-Speicher wird geladen …");
    }
  });
});
