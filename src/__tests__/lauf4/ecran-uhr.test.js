// ============================================================
//  LAUF 4 · K9 · L'HORLOGE INJECTÉE DE L'ÉCRAN (Wortlaut 540, Wortlaut 541).
//
//  Le joueur Playwright n'utilise JAMAIS page.clock (concept §4.2, limite 1 :
//  le 10.09, l'horloge qui faussait Date dans la bibliothèque
//  d'authentification faisait rafraîchir le jeton en boucle jusqu'au 429).
//  Il injecte l'horloge de la maison (scripts/v10/schirm/schirm.mjs,
//  uhrQuelle) par addInitScript. Ce banc garde :
//    ① le texte injecté est celui de schirm.mjs, instruction pour instruction,
//      au geste d'activité près (correctif du LAUF 3, l3-diag-401) ;
//    ② il rend l'heure RÉELLE aux appels venus de /assets/supabase-* et du
//      morceau d'entrée, l'heure du geste à tout le reste ;
//    ③ poser l'heure émet un pointerdown sur window : un saut de 06:00 à 13:00
//      n'est pas sept heures d'inactivité pour le garde de 25 minutes ;
//    ④ l'heure de Berlin vient du module pur de la maison, hiver et été ;
//    ⑤ aucun fichier du joueur n'appelle l'horloge de Playwright.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { uhrQuelle, berlinIso, versatzFuer, PRAESENZ_QUELLE } from "../../../scripts/v10/lauf4/ecran/uhr.mjs";
import { sitzungsLage, AKTIVITAET_EREIGNISSE } from "../../lib/sitzungsablauf.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ECRAN = join(RACINE, "scripts", "v10", "lauf4", "ecran");

/** Le texte de l'horloge de schirm.mjs, tel qu'il part dans la page. */
function schirmUhr(offsetMs) {
  const src = readFileSync(join(RACINE, "scripts", "v10", "schirm", "schirm.mjs"), "utf8");
  const m = src.match(/const uhrQuelle = \(offsetMs\) => `([\s\S]*?\}\)\(\);)`;/);
  if (!m) throw new Error("horloge introuvable dans schirm.mjs");
  return new Function("offsetMs", "return `" + m[1] + "`;")(offsetMs);
}

/** Les instructions d'un texte d'horloge : sans commentaires, sans blancs. */
const instruktionen = (t) => t.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//"))
  .join("\n").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
const PRAESENZ = 'try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} ';

/**
 * Une page factice : `stack` décide d'où vient l'appel (la bibliothèque
 * d'authentification ou l'app). Rend { window, appel(depuis, fn) }.
 */
function seite(code) {
  const store = new Map();
  let pile = "";
  // V8 pose une pile PROPRE à chaque instance : on la remplace après coup.
  class FalscherError extends Error { constructor(...a) { super(...a); Object.defineProperty(this, "stack", { value: pile }); } }
  const ctx = vm.createContext({
    Date, String, Event, EventTarget, Error: FalscherError,
    sessionStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
    document: { querySelector: (s) => (s === 'script[type="module"][src]' ? { src: "http://lauf4.staging.localhost:4609/assets/index-B5qs7fIN.js" } : null) },
  });
  vm.runInContext("var window = new EventTarget();", ctx);
  vm.runInContext(code.replace(/window\.Date = /, "window.Date = globalThis.Date = "), ctx);
  const appel = (depuis) => {
    pile = `Error\n    at __josanUhrNow (eval)\n    at f (${depuis}:1:100)\n    at g (${depuis}:1:200)`;
    return vm.runInContext("Date.now()", ctx);
  };
  return { window: ctx.window, appel };
}

describe("LAUF 4 · K9 · l'horloge de la maison injectée par addInitScript", () => {
  it("① même texte que schirm.mjs, au geste d'activité près", () => {
    const k9 = instruktionen(uhrQuelle(12345));
    const maison = instruktionen(schirmUhr(12345));
    // Sur le socle sans le correctif l3-diag-401, schirm.mjs n'a pas encore le pointerdown ;
    // après la phase A, les deux textes sont égaux. Dans les deux cas, rien d'autre ne diffère.
    expect(k9.replace(PRAESENZ, "")).toBe(maison.replace(PRAESENZ, ""));
    expect(k9).toContain(PRAESENZ.trim());
  });

  it("② l'heure réelle pour la bibliothèque d'authentification, l'heure du geste pour l'app", () => {
    const versatz = versatzFuer("2026-11-26T05:40");
    const { appel } = seite(uhrQuelle(versatz));
    const echt = Date.now();
    for (const quelle of ["http://lauf4.staging.localhost:4609/assets/supabase-AbCd.js", "http://lauf4.staging.localhost:4609/assets/index-B5qs7fIN.js",
      // 05.11.2026 : depuis le découpage du 30.10 (vite.config.js, groups), la bibliothèque
      // d'authentification vit dans vendor-start-* — sans ce nom, chaque session mourait au chargement.
      "http://lauf4.staging.localhost:4609/assets/vendor-start-BpEw5Cig.js"])
      expect(Math.abs(appel(quelle) - echt)).toBeLessThan(5000);
    const app = appel("http://lauf4.staging.localhost:4609/assets/App-XyZ.js");
    expect(new Date(app).toISOString().slice(0, 16)).toBe("2026-11-26T04:40");
  });

  it("③ poser l'heure émet un pointerdown sur window : le saut de 06:00 à 13:00 ne déconnecte pas", () => {
    expect(AKTIVITAET_EREIGNISSE).toContain("pointerdown");
    const { window, appel } = seite(uhrQuelle(versatzFuer("2026-11-26T06:00")));
    const app = "http://lauf4.staging.localhost:4609/assets/App-XyZ.js";
    let letzte = appel(app);
    window.addEventListener("pointerdown", () => { letzte = appel(app); });
    window.__josanUhr.setzen(berlinIso("2026-11-26T13:00"));
    const lage = sitzungsLage(letzte, appel(app));
    expect(lage.lesbar).toBe(true);
    expect(lage.abgelaufen).toBe(false);
    // et la présence entre deux gestes est le même geste, sur window
    expect(PRAESENZ_QUELLE).toContain('window.dispatchEvent(new Event("pointerdown"))');
  });

  it("③ bis le garde qui RELIT avant d'honorer (BUGS-947 S010-1) : un saut de 51 min ne déconnecte pas", async () => {
    // 05.11.2026 : depuis S010-1, SitzungsWache passe chaque geste de présence
    // par praesenzGeste — un geste qui arrive APRÈS le délai ferme la session au
    // lieu de la réarmer. Le joueur sautait d'un coup de 07:15 à 08:06 (51 min) :
    // le pointerdown unique arrivait trop tard, master et material retombaient au
    // formulaire de connexion en plein jeu. L'horloge avance désormais par pas de
    // 20 min, un geste de présence à chaque pas — quelqu'un qui travaille.
    const { praesenzGeste } = await import("../../components/sitzungsPraesenz.js");
    const { window, appel } = seite(uhrQuelle(versatzFuer("2026-11-26T07:15")));
    const app = "http://lauf4.staging.localhost:4609/assets/App-XyZ.js";
    let letzte = appel(app), abgemeldet = false;
    window.addEventListener("pointerdown", () => {
      const { tun } = praesenzGeste(letzte, appel(app));
      if (tun === "abmelden") abgemeldet = true; else letzte = appel(app);
    });
    window.__josanUhr.setzen(berlinIso("2026-11-26T08:06"));
    expect(abgemeldet, "le saut d'horloge a fermé la session").toBe(false);
    expect(new Date(appel(app)).toISOString().slice(0, 16)).toBe("2026-11-26T07:06");
    window.__josanUhr.setzen(berlinIso("2026-11-26T19:45"));   // la journée entière
    expect(abgemeldet).toBe(false);
  });

  it("④ l'heure de Berlin vient de _berlin-zeit.mjs : +01:00 sur toute la fenêtre, +02:00 l'été", () => {
    expect(berlinIso("2026-11-26T05:40")).toBe("2026-11-26T05:40:00+01:00");
    expect(berlinIso("2026-12-16T23:59")).toBe("2026-12-16T23:59:00+01:00");
    expect(berlinIso("2026-07-01T12:00")).toBe("2026-07-01T12:00:00+02:00");
    expect(() => berlinIso("2026-11-26 05:40")).toThrow(/illisible/);
    const src = readFileSync(join(ECRAN, "uhr.mjs"), "utf8");
    expect(src).toMatch(/from "\.\.\/\.\.\/schirm\/proben\/_berlin-zeit\.mjs"/);
  });

  it("⑤ aucun fichier du joueur n'appelle l'horloge de Playwright (page.clock, context.clock)", () => {
    for (const f of readdirSync(ECRAN).filter((n) => n.endsWith(".mjs"))) {
      const code = readFileSync(join(ECRAN, f), "utf8").split("\n").filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*")).join("\n");
      expect(code, f).not.toMatch(/\.clock\s*\.\s*(install|setFixedTime|setSystemTime|fastForward|runFor|pauseAt)/);
      expect(code, f).not.toMatch(/\b(page|context|ctx)\.clock\b/);
    }
  });
});
