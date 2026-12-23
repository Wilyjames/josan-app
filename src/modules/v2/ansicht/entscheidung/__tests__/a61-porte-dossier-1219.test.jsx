// A61 (DOSSIER, 19.12.2026) — EntscheidungAnlegen.jsx (A2) et V2Ausfuehrung.jsx (Lot E) passent par la porte commune
// kern/appTor.js : la base (appSupabase, déposée par supabase.js), le droit (appHatRecht, rechte.js) et les gestes de
// l'exécuteur unique (« vernetzungGesten », déposés par lib/vernetzung/ausfuehren.js). Preuves :
//  ① clés AUS : rien n'est rendu et la porte n'est JAMAIS lue (porte piégée qui lève à chaque accès) ;
//  ② porte vide : les réponses d'un échec ({ fehler, code: "" }, { lief: false }, null, droit fermé) — jamais une exception ;
//  ③ porte remplie : les mêmes appels, avec les mêmes arguments, que les imports directs d'avant ;
//  ④ ausfuehren.js dépose ses gestes au chargement, AUFTRAG_PORTEN lié ; l'hôte le charge avant les écrans ;
//  ⑤ traceur de paie : 0 pour les deux écrans.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { appTorSetzen, appTorTeil, _appTorLeeren } from "../../../kern/appTor.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { ANLEGEN_SCHALTER } from "../schalter.js";
import { AUSFUEHRUNG_SCHALTER } from "../../ausfuehrung/schalter.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { ECHTE_DIENSTE as A2, entscheidungDazu } from "../EntscheidungAnlegen.jsx";
import { ECHTE_DIENSTE as E, ausfuehrungDazu } from "../../ausfuehrung/V2Ausfuehrung.jsx";
import { paieSpur } from "../../../__tests__/_paieSpur.js";

const V2 = join(process.cwd(), "src/modules/v2");
const R = join(process.cwd(), "src");
afterEach(() => _appTorLeeren());

/** Une porte piégée : chaque lecture compte et lève. */
function falle() {
  const z = { n: 0 };
  const boom = () => { z.n += 1; throw new Error("porte lue"); };
  const gesten = new Proxy({}, { get: () => { boom(); } });
  appTorSetzen({ supabase: boom, hatRecht: boom, vernetzungGesten: gesten });
  return z;
}

describe("① clés AUS : rien, et la porte n'est pas lue", () => {
  it("A2 et Lot E rendent null sans un seul accès à la porte", () => {
    const z = falle();
    for (const karte of [() => false, (k) => k === SPEICHER_SCHALTER, (k) => k === ANLEGEN_SCHALTER, (k) => k === AUSFUEHRUNG_SCHALTER]) {
      expect(entscheidungDazu(karte, undefined, () => true)).toBe(null);
      expect(ausfuehrungDazu(karte)).toBe(null);
    }
    expect(z.n).toBe(0);
  });
});

describe("② porte vide : la réponse d'un échec", () => {
  it("rpc → { fehler: true, code: \"\" } ; gestes → { lief: false } ; lecture d'un ordre → null", async () => {
    _appTorLeeren();
    for (const d of [A2, E]) expect(await d.rpc("zwilling_entscheidungen_lesen", { p_id: null })).toEqual({ fehler: true, code: "" });
    expect(await A2.handeln({ geste: "x" })).toEqual({ lief: false });
    expect(await A2.nein({ id: "a" }, "g")).toEqual({ lief: false });
    expect(await E.ja({ id: "a" })).toEqual({ lief: false });
    expect(await E.nein({ id: "a" })).toEqual({ lief: false });
    expect(await E.rueckgaengig({ id: "a" })).toEqual({ lief: false });
    expect(await E.auftragLesen("a")).toBe(null);
  });
  it("droit : porte vide → fermé, l'écran A2 ne s'ouvre pas (clés AN, bureau)", () => {
    _appTorLeeren();
    const karte = (k) => k === SPEICHER_SCHALTER || k === ANLEGEN_SCHALTER;
    expect(entscheidungDazu(karte, undefined, () => true)).toBe(null);
  });
});

describe("③ porte remplie : les mêmes appels qu'avant", () => {
  it("rpc : supabase.rpc(name, args) ; réponse et erreur traduites comme avant", async () => {
    const calls = [];
    const client = { rpc: async (n, a) => { calls.push([n, a]); return n === "kaputt" ? { data: null, error: { code: "42501" } } : { data: [1], error: null }; } };
    appTorSetzen({ supabase: () => client });
    expect(await A2.rpc("zwilling_entscheidungen_lesen", { p_id: null })).toEqual([1]);
    expect(await E.rpc("kaputt", { p: 1 })).toEqual({ fehler: true, code: "42501" });
    expect(calls).toEqual([["zwilling_entscheidungen_lesen", { p_id: null }], ["kaputt", { p: 1 }]]);
  });
  it("gestes : stufeHandeln(a), neinSagen(a, grund), jaSagen(a, {}), rueckgaengigMachen(a, {}), lesen({ p_status })", async () => {
    const calls = [];
    const spy = (n, r) => async (...x) => { calls.push([n, ...x]); return r; };
    appTorSetzen({ vernetzungGesten: { stufeHandeln: spy("stufe", { lief: true }), neinSagen: spy("nein", { lief: true }), jaSagen: spy("ja", { lief: true }),
      rueckgaengigMachen: spy("rueck", { lief: true, status: "rueckgaengig" }), auftraegeLesen: spy("lesen", [{ id: "b" }, { id: "a", x: 1 }]) } });
    expect(await A2.handeln({ geste: "g" })).toEqual({ lief: true });
    expect(await A2.nein({ id: "o" }, "weil")).toEqual({ lief: true });
    expect(await E.ja({ id: "o" })).toEqual({ lief: true });
    expect(await E.nein({ id: "o" })).toEqual({ lief: true });
    expect(await E.rueckgaengig({ id: "o" })).toEqual({ lief: true, status: "rueckgaengig" });
    expect(await E.auftragLesen("a")).toEqual({ id: "a", x: 1 });
    expect(calls).toEqual([["stufe", { geste: "g" }], ["nein", { id: "o" }, "weil"], ["ja", { id: "o" }, {}], ["nein", { id: "o" }, ""],
      ["rueck", { id: "o" }, {}], ["lesen", { p_status: ["ausgefuehrt"] }]]);
  });
  it("droit : appHatRecht(name) → hatRecht(name) du profil courant (A2) ; (name, profils) pour Zweite Verantwortung", () => {
    const calls = [];
    appTorSetzen({ hatRecht: (n, p) => { calls.push([n, p]); return true; } });
    const karte = (k) => k === SPEICHER_SCHALTER || k === ANLEGEN_SCHALTER;
    akteurLeserSetzen(() => ({ drole: "chefin" }));   // G14 (23.12.2026) : le profil de l'acteur, plus `undefined` (profil global jamais posé : refusé à tous)
    try { expect(entscheidungDazu(karte, undefined, () => true)).not.toBe(null); } finally { akteurLeserSetzen(null); }
    expect(calls).toEqual([["ansicht.entscheidungen", "chefin"]]);
  });
});

describe("④ le déposant", () => {
  it("lib/vernetzung/ausfuehren.js dépose les cinq gestes au chargement", async () => {
    _appTorLeeren();
    expect(appTorTeil("vernetzungGesten")).toBe(null);
    await import("../../../../../lib/vernetzung/ausfuehren.js?depot=" + Date.now());
    const g = appTorTeil("vernetzungGesten");
    expect(Object.keys(g).sort()).toEqual(["auftraegeLesen", "jaSagen", "neinSagen", "rueckgaengigMachen", "stufeHandeln"]);
    expect(Object.isFrozen(g)).toBe(true);
  });
  it("le dépôt lie AUFTRAG_PORTEN (une ligne complétée, la dernière du fichier)", () => {
    const s = readFileSync(join(R, "lib/vernetzung/ausfuehren.js"), "utf8").trimEnd().split("\n");
    const z = s[s.length - 1];
    expect(z.startsWith("} import { appTorSetzen } from \"../../modules/v2/kern/appTor.js\"; appTorSetzen({ vernetzungGesten:")).toBe(true);
    for (const t of ["jaSagen(a, ctx, AUFTRAG_PORTEN)", "neinSagen(a, grund, AUFTRAG_PORTEN)", "rueckgaengigMachen(a, ctx, AUFTRAG_PORTEN)", "AUFTRAG_PORTEN.lesen(f)", "stufeHandeln,"]) expect(z).toContain(t);
  });
  it("l'hôte (MeinZwillingD1) charge ausfuehren.js de façon statique avant de rendre les écrans", () => {
    expect(readFileSync(join(R, "modules/zwillingRegler/premium/MeinZwillingD1.jsx"), "utf8")).toMatch(/import ZwillingAuftraege from "\.\.\/vernetzung\/ZwillingAuftraege\.jsx";/);
    expect(readFileSync(join(R, "modules/zwillingRegler/vernetzung/ZwillingAuftraege.jsx"), "utf8")).toMatch(/^import \{[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/vernetzung\/ausfuehren\.js";/m);
  });
});

describe("⑤ sans paie", () => {
  it("les deux écrans : 0 fichier de paie, et plus aucun import de supabase.js, rechte.js ni ausfuehren.js", () => {
    for (const f of ["ansicht/entscheidung/EntscheidungAnlegen.jsx", "ansicht/ausfuehrung/V2Ausfuehrung.jsx"]) {
      expect(paieSpur(join(V2, f)).paie, f).toEqual([]);
      const imp = (readFileSync(join(V2, f), "utf8").match(/(?:from\s+|import\(\s*)"[^"]+"/g) || []).join("\n");
      expect(imp, f).not.toMatch(/supabase\.js|lib\/rechte\.js|vernetzung\/ausfuehren\.js/);
    }
  });
});
