// ============================================================
//  VITESSE 1218 — lot 1 (le JS du démarrage) : « même résultat », prouvé.
//  ① interrupteur de build VITE_PERF_VITESSE_1218 : AUS = le plan de découpage d'avant (un plugin, aucune redirection) ;
//    AN = les DEUX imports d'App.jsx seuls sont redirigés vers leur relais ; rien d'autre ; « 1 »/« true » ≠ AN ;
//  ② le relais des hôtes f5b relaie TOUS les exports de f5bAppHosts.js, sous le même nom ; une fois chargé, chaque hôte
//    rend EXACTEMENT ce que rend l'hôte direct (mêmes props) ;
//  ③ la bande : une fois chargée, ZwillingModulBandFaul rend exactement ZwillingModulBand ;
//  ④ le pont : pontHoerer charge pont.js par le relais pontLaden.js, qui installe pont.js tel quel (même valeur) ;
//    App.jsx et ses lignes épinglées : intouchés (22520 lignes, imports d'origine).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup as roh } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, afterEach, vi } from "vitest";
import { chunkPlan, VITESSE_1218_UMLEITUNGEN } from "../../../scripts/lib/chunk-plan.mjs";
import * as Direkt from "../../modules/zwillingRegler/f5bAppHosts.js";
import * as Faul from "../../modules/zwillingRegler/f5bAppHostsFaul.jsx";
import F5bHost from "../../modules/zwillingRegler/f5bAppHostsAlle.jsx";
import BandDirekt from "../../modules/zwillingRegler/etape5/ZwillingModulBand.jsx";
import BandFaul from "../../modules/zwillingRegler/etape5/ZwillingModulBandFaul.js";

const ROOT = path.resolve(__dirname, "../../..");
// les deux rendus (relais et direct) dans le MÊME cadre : un QueryClient neuf, sans réseau
const renderToStaticMarkup = (el) => roh(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { enabled: false, retry: false } } })}>{el}</QueryClientProvider>);
const lies = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

describe("① interrupteur de build VITE_PERF_VITESSE_1218", () => {
  const avant = process.env.VITE_PERF_VITESSE_1218;
  const exportAvant = process.env.VITE_PERF_VENDOR_EXPORT_1216;
  afterEach(() => {
    if (avant === undefined) delete process.env.VITE_PERF_VITESSE_1218; else process.env.VITE_PERF_VITESSE_1218 = avant;
    if (exportAvant === undefined) delete process.env.VITE_PERF_VENDOR_EXPORT_1216; else process.env.VITE_PERF_VENDOR_EXPORT_1216 = exportAvant;
  });
  it("AUS : un seul plugin (objet), sans resolveId — le plan d'avant", () => {
    delete process.env.VITE_PERF_VITESSE_1218; delete process.env.VITE_PERF_VENDOR_EXPORT_1216;
    const p = chunkPlan();
    expect(Array.isArray(p.plugin)).toBe(false);
    expect(p.plugin.resolveId).toBeUndefined();
  });
  it("« 1 », « true », « AN » ne valent pas AN", () => {
    delete process.env.VITE_PERF_VENDOR_EXPORT_1216;
    for (const v of ["1", "true", "AN"]) { process.env.VITE_PERF_VITESSE_1218 = v; expect(Array.isArray(chunkPlan().plugin)).toBe(false); }
  });
  it("AN : seuls les deux imports d'App.jsx sont redirigés, vers des fichiers qui existent", async () => {
    delete process.env.VITE_PERF_VENDOR_EXPORT_1216;
    process.env.VITE_PERF_VITESSE_1218 = "an";
    const [, v] = chunkPlan().plugin;
    expect(v.name).toBe("vitesse-1218-faul-hosts");
    expect(v.enforce).toBe("pre");
    expect(v.apply).toBe("build");
    const ctx = { resolve: async (s) => ({ id: s }) };
    for (const u of VITESSE_1218_UMLEITUNGEN) {
      expect(fs.existsSync(path.join(ROOT, u.nach))).toBe(true);
      expect(lies("src/legacy/App.jsx")).toContain(`from "${u.quelle}"`);   // l'import d'origine est toujours là, tel quel
      expect((await v.resolveId.call(ctx, u.quelle, "/r" + u.von)).id).toBe("." + u.nach);
      expect(await v.resolveId.call(ctx, u.quelle, "/r/src/modules/x/Autre.jsx")).toBeNull();   // ailleurs : rien
    }
    expect(await v.resolveId.call(ctx, "./ZwillingModulBand.jsx", "/r/src/modules/zwillingRegler/etape5/ZwillingModulBandFaul.js")).toBeNull();   // pas de boucle
    expect(VITESSE_1218_UMLEITUNGEN).toHaveLength(2);
  });
  it("AN avec FIX-VITESSE 1216 AN : les deux redirections coexistent, dans l'ordre", () => {
    process.env.VITE_PERF_VENDOR_EXPORT_1216 = "an"; process.env.VITE_PERF_VITESSE_1218 = "an";
    expect(chunkPlan().plugin.map((x) => x.name)).toEqual(["k4-chunk-plan", "fix-vitesse-1216-xlsx-zellen", "vitesse-1218-faul-hosts"]);
  });
  it("build-schalter.json allume l'interrupteur (« an »)", () => {
    expect(JSON.parse(lies("build-schalter.json")).VITE_PERF_VITESSE_1218).toBe("an");
  });
});

describe("② hôtes f5b : même rendu par le relais", () => {
  it("le relais exporte TOUS les hôtes de f5bAppHosts.js, et seulement eux", () => {
    expect([...Faul.HOSTS].sort()).toEqual(Object.keys(Direkt).sort());
    for (const n of Faul.HOSTS) expect(typeof Faul[n]).toBe("function");
  });
  it("le morceau à la demande pose l'hôte demandé, rien pour un nom inconnu", () => {
    for (const n of Faul.HOSTS) expect(renderToStaticMarkup(<F5bHost was={n} />)).toBe(renderToStaticMarkup(React.createElement(Direkt[n])));
    expect(renderToStaticMarkup(<F5bHost was="Inconnu" />)).toBe("");
  });
  it("une fois chargé (préchargement), chaque hôte relayé rend exactement l'hôte direct", async () => {
    await Faul.ZwillingWaErinnerung({}).type.vorladen();   // l'instance F de faul : même chargement pour tous les hôtes
    const props = { drole: "chefin", view: "plan", week: null, toast: () => {} };
    for (const n of Faul.HOSTS) expect(renderToStaticMarkup(React.createElement(Faul[n], props))).toBe(renderToStaticMarkup(React.createElement(Direkt[n], props)));
  });
});

describe("③ bande Zwilling : même rendu par le relais", () => {
  it("une fois chargée, la bande relayée rend exactement la bande (écran avec et sans bande)", async () => {
    await BandFaul.vorladen();
    for (const view of ["plan", "lage", "fuel", "durchfuehrung"]) {
      const p = { view, drole: "chefin", welt: null, ansichten: null, go: () => {} };
      expect(renderToStaticMarkup(<BandFaul {...p} />)).toBe(renderToStaticMarkup(<BandDirekt {...p} />));
    }
  });
});

describe("④ pont : par le relais, même installation", () => {
  it("pontLaden() renvoie ce que renvoie pontInstallieren() de pont.js", async () => {
    vi.resetModules();
    vi.doMock("../../lib/vernetzung/pont.js", () => ({ pontInstallieren: () => "installé" }));
    const { pontLaden } = await import("../../lib/vernetzung/pontLaden.js");
    expect(await pontLaden()).toBe("installé");
    vi.doUnmock("../../lib/vernetzung/pont.js");
  });
  it("pontHoerer charge le relais, plus pont.js directement ; même condition, même mémoire", () => {
    const h = lies("src/lib/vernetzung/pontHoerer.js");
    expect(h).toContain('import("./pontLaden.js").then((m) => m.pontLaden())');
    expect(h).not.toContain('import("./pont.js")');
    expect(lies("src/lib/vernetzung/pontLaden.js")).toContain('import("./pont.js").then((m) => m.pontInstallieren())');
  });
  it("App.jsx intouché : 22520 lignes", () => {
    expect((lies("src/legacy/App.jsx").match(/\n/g) || []).length).toBe(22520);
  });
});
