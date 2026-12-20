// ============================================================
//  A61 (QUELLEN, 19.12.2026) — la porte commune kern/appTor.js et l'exemple complet (SignalMarken + 6 hôtes FaulerBildschirm).
//  ① appTor.js et appFaul.js : sans paie (traceur qui s'arrête au nom) ; appTor.js sans aucun import.
//  ② appFaul rend EXACTEMENT ce que rend faul (même DOM, still ou non) une fois FaulerBildschirm chargé ; porte vide → rien.
//  ③ SignalMarken : le client vient de la porte ; porte vide → « pas de base », rien n'est écrit.
//  ④ les 9 fichiers touchés : lignes complétées, aucune ajoutée ; les fillers sont HORS V2.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { paieSpur } from "../../__tests__/_paieSpur.js";
import { appTorSetzen, appTorTeil, appSupabase, _appTorLeeren } from "../appTor.js";
import { appFaul } from "../appFaul.js";

const W = process.cwd();
afterEach(() => { _appTorLeeren(); });

describe("A61 · porte commune vers l'app", () => {
  it("① sans paie, et appTor.js sans import", () => {
    for (const f of ["src/modules/v2/kern/appTor.js", "src/modules/v2/kern/appFaul.js", "src/modules/v2/anschluss/SignalMarken.jsx"]) expect(paieSpur(join(W, f)).paie, f).toEqual([]);
    expect(readFileSync(join(W, "src/modules/v2/kern/appTor.js"), "utf8")).not.toMatch(/^\s*import\s/m);
  });

  it("② appFaul = faul : même DOM (still et gabarit), porte vide → rien", async () => {
    const lade = () => new Promise(() => {});   // jamais livré : le rendu serveur montre ce que montre le chargement
    expect(r(h(appFaul(lade, { still: true })))).toBe("");
    const { faul } = await import("../../../../components/FaulerBildschirm.jsx");   // il se dépose lui-même dans la porte
    expect(appTorTeil("faul")).toBe(faul);
    for (const opts of [{ still: true }, {}, undefined]) expect(r(h(appFaul(lade, opts), { a: 1 }))).toBe(r(h(faul(lade, opts), { a: 1 })));
    expect(typeof appFaul(lade).vorladen).toBe("function");
  });

  it("③ le client de la base : déposé → rendu ; vide ou qui lève → null", () => {
    expect(appSupabase()).toBe(null);
    const client = { from: () => null };
    appTorSetzen({ supabase: () => client });
    expect(appSupabase()).toBe(client);
    appTorSetzen({ supabase: () => { throw new Error("x"); } });
    expect(appSupabase()).toBe(null);
    appTorSetzen(null); appTorSetzen("x");
  });

  it("④ lignes complétées (aucune ajoutée) ; plus aucun import de FaulerBildschirm ni de supabase.js dans ces fichiers V2", () => {
    const base = (p) => { try { return execSync(`git show e19e77461b:${p}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
    const V2 = ["anschluss/SignalMarken.jsx", "ansicht/ergebnis/ergebnisHost.jsx", "ansicht/pilot/pilotHost.jsx", "ansicht/ressourcen/nachweisHost.jsx",
      "ansicht/stadt/stadtHost.jsx", "ansicht/stammqualitaet/stammHost.jsx", "ansicht/tafel/tafelHost.jsx"].map((x) => `src/modules/v2/${x}`);
    for (const p of [...V2, "src/supabase.js", "src/components/FaulerBildschirm.jsx"]) {
      const b = base(p);
      if (b != null) expect(readFileSync(join(W, p), "utf8").split("\n").length, p).toBe(b.split("\n").length);
    }
    for (const p of V2) expect(readFileSync(join(W, p), "utf8"), p).not.toMatch(/FaulerBildschirm\.jsx["']|supabase\.js["']/);
  });
  it("⑤ (2) pilot : appHatRecht / appMeineProfile = hatRecht / meineProfile une fois rechte.js et fixProfileSicht1216.js chargés ; vide → fermé", async () => {
    const { appHatRecht, appMeineProfile } = await import("../appTor.js");
    expect(appHatRecht("ansicht.plan", ["chefin"])).toBe(false);
    expect(appMeineProfile({ drole: "chefin" })).toEqual([]);
    const { hatRecht } = await import("../../../../lib/rechte.js");
    const { meineProfile } = await import("../../../../lib/fixProfileSicht1216.js");
    expect(appTorTeil("hatRecht")).toBe(hatRecht);
    expect(appTorTeil("meineProfile")).toBe(meineProfile);
    const ich = [{ drole: "chefin" }, { droles: ["einsatzleiter", "qm"] }, { maId: "m1" }, null];
    for (const x of ich) expect(appMeineProfile(x)).toEqual(meineProfile(x));
    const { PILOT_RECHT } = await import("../../ansicht/pilot/pilotDaten.js");
    for (const p of [["chefin"], ["master"], ["einsatzleiter"], ["mitarbeiter"], []]) for (const n of [PILOT_RECHT, "ansicht.plan"]) expect(appHatRecht(n, p), `${n} ${p}`).toBe(hatRecht(n, p) === true);
    const v = readFileSync(join(W, "src/modules/v2/ansicht/pilot/V2Pilot.jsx"), "utf8");
    expect(v).not.toMatch(/lib\/rechte\.js|fixProfileSicht1216\.js["']/);
  });
});

