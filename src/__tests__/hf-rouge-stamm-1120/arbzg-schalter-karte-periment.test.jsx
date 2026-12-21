// ============================================================
//  BANC · HF-ROUGE-STAMM 20.11 — L'INTERRUPTEUR « ARBEITSZEITREGELUNG » SANS REQUÊTE AU MONTAGE.
//
//  Banc navigateur perf-stamm-1111 (« GF ≤ 3 ») rouge : au montage, l'écran
//  relisait app_config (GET read_from) — une 4e requête à l'ouverture des
//  Stammdaten pour la GF. Voie A :
//  ① au montage, l'écran lit la carte read_from DÉJÀ chargée au démarrage
//    (arbzgRegelungQuellen.karteLesen → backendFlag.readFromKarte) : aucune lecture d'app_config ;
//  ② carte périmée → au clic, relecture fraîche AVANT d'écrire ; l'état frais
//    diffère de l'état affiché → on affiche l'état frais, on N'ÉCRIT PAS ;
//  ③ état frais = état affiché → on écrit (la RPC), une seule fois ;
//  ④ lecture fraîche tombée → rien n'est écrit.
//  ⑤ le composant branche bien ces deux chemins (source).
//  ROUGE AVANT : arbzgRegelungQuellen.js n'existait pas, le montage appelait leseReadFrom.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const zustand = vi.hoisted(() => ({
  geladen: { "planung:arbzg_streng": "aus" },   // la carte du démarrage (périmée)
  server: { "planung:arbzg_streng": "an" },     // la vérité d'app_config
  frischeLesungen: 0, rpc: [], ausstehend: false, gewartet: 0, lesenFaellt: false,
}));
vi.mock("../../data/backendFlag.js", () => ({
  readFromKarte: () => ({ ...zustand.geladen }),
  konfigAusstehend: () => zustand.ausstehend,
  konfigWarten: async () => { zustand.gewartet += 1; zustand.ausstehend = false; },
  leseReadFrom: async () => {
    zustand.frischeLesungen += 1;
    if (zustand.lesenFaellt) throw new Error("app_config: Netz");
    return { ...zustand.server };
  },
}));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (name, args) => {
      zustand.rpc.push({ name, args });
      zustand.server = { ...zustand.server, "planung:arbzg_streng": args.p_an ? "an" : "aus" };
      return { data: { nachher: args.p_an ? "an" : "aus" }, error: null };
    },
  },
}));

const mod = await import("../../modules/stammdaten/ArbzgRegelungSchalter.jsx");
const { karteLesen, umschalten } = await import("../../modules/stammdaten/arbzgRegelungQuellen.js");
const bf = await import("../../data/backendFlag.js");
const { supabase } = await import("../../supabase.js");
//  les mêmes chemins que les défauts du composant (standardLesen, standardSetzen), sur les doublures ci-dessus
const Q = {
  karte: karteLesen,
  lesen: async () => mod.regelungAusKarte(await bf.leseReadFrom()),
  setzen: async (an) => { const { data } = await supabase.rpc(mod.ARBZG_REGELUNG_RPC, { p_an: !!an }); return !!(data && data.nachher === "an"); },
};
const SRC = fs.readFileSync(path.join(process.cwd(), "src/modules/stammdaten/ArbzgRegelungSchalter.jsx"), "utf8");

beforeEach(() => {
  zustand.geladen = { "planung:arbzg_streng": "aus" };
  zustand.server = { "planung:arbzg_streng": "an" };
  zustand.frischeLesungen = 0; zustand.rpc = []; zustand.ausstehend = false; zustand.gewartet = 0; zustand.lesenFaellt = false;
});

describe("hf-rouge-stamm 20.11 · Arbeitszeitregelung : carte du démarrage, relecture au clic", () => {
  it("① montage : la carte déjà chargée, aucune lecture d'app_config", async () => {
    expect(typeof Q.karte).toBe("function");
    expect(await Q.karte()).toBe(false);
    zustand.geladen = { "planung:arbzg_streng": "an" };
    expect(await Q.karte()).toBe(true);
    expect(zustand.frischeLesungen).toBe(0);
    expect(zustand.rpc).toEqual([]);
    // la lecture du démarrage pas encore rentrée : on l'attend (konfigWarten), on n'en lance pas d'autre
    zustand.ausstehend = true;
    expect(await Q.karte()).toBe(true);
    expect(zustand.gewartet).toBe(1);
    expect(zustand.frischeLesungen).toBe(0);
    // le rendu n'appelle rien non plus
    renderToStaticMarkup(createElement(mod.default, {}));
    expect(zustand.frischeLesungen).toBe(0);
  });

  it("② carte périmée → relit au clic, n'écrit pas si l'état diffère ; il faut un nouveau clic", async () => {
    const angezeigt = await Q.karte();   // « Aus » affiché (carte périmée), le serveur dit « an »
    expect(angezeigt).toBe(false);
    const r1 = await umschalten({ angezeigt, neu: true, lesen: Q.lesen, setzen: Q.setzen });
    expect(zustand.frischeLesungen).toBe(1);
    expect(r1).toEqual({ an: true, geschrieben: false, geaendert: true });
    expect(zustand.rpc).toEqual([]);   // RIEN d'écrit
    // le même cas, l'utilisateur voulait « Aus » : l'état frais (an) diffère de l'affiché (aus) → pas d'écriture non plus
    const r1b = await umschalten({ angezeigt: false, neu: false, lesen: Q.lesen, setzen: Q.setzen });
    expect(r1b.geschrieben).toBe(false);
    expect(zustand.rpc).toEqual([]);
    // nouveau clic, sur l'état frais affiché : relu, égal, écrit
    const r2 = await umschalten({ angezeigt: r1.an, neu: false, lesen: Q.lesen, setzen: Q.setzen });
    expect(zustand.frischeLesungen).toBe(3);
    expect(r2).toEqual({ an: false, geschrieben: true, geaendert: false });
    expect(zustand.rpc).toEqual([{ name: "arbzg_regelung_setzen", args: { p_an: false } }]);
  });

  it("③ carte à jour : relit au clic puis écrit une fois par la RPC", async () => {
    zustand.geladen = { "planung:arbzg_streng": "an" };
    const r = await umschalten({ angezeigt: await Q.karte(), neu: false, lesen: Q.lesen, setzen: Q.setzen });
    expect(zustand.frischeLesungen).toBe(1);
    expect(r).toEqual({ an: false, geschrieben: true, geaendert: false });
    expect(zustand.rpc).toHaveLength(1);
  });

  it("④ lecture fraîche tombée : erreur, rien n'est écrit", async () => {
    zustand.lesenFaellt = true;
    await expect(umschalten({ angezeigt: false, neu: true, lesen: Q.lesen, setzen: Q.setzen })).rejects.toThrow(/app_config/);
    expect(zustand.rpc).toEqual([]);
  });

  it("⑤ le composant : montage par la carte, clic par umschalten ; message allemand ; l'ancre ne change pas", () => {
    expect(SRC).toMatch(/\{ karte = karteLesen, lesen = standardLesen, setzen = standardSetzen,/);
    expect(SRC).toMatch(/\n {4}karte\(\)\.then\(/);
    expect(SRC).not.toMatch(/\n {4}lesen\(\)\.then\(/);
    expect(SRC).toMatch(/await umschalten\(\{ angezeigt: an, neu, lesen, setzen \}\)/);
    expect(SRC).toMatch(/async function standardLesen\(\) \{[^\n]*\n {2}const \{ leseReadFrom \}/);
    expect(mod.ARBZG_REGELUNG_TEXT.geaendert).toMatch(/Nichts gespeichert/);
    expect(renderToStaticMarkup(createElement(mod.default, { anfang: false }))).toMatch(/data-anker="stammdaten\.arbzg_regelung\.schalter"/);
  });
});
