// ============================================================
//  EXT-28 · D2 — lib/dokument/einDokument.js : le mode décide qui lit.
//   ① kv (Standard, et tout mode inconnu) : le catalogue, ZÉRO appel serveur ;
//   ② dual : le catalogue fait foi, le serveur se compare, écart et panne se
//     comptent sans rien gêner ;
//   ③ tables : le serveur ; panne → le catalogue ;
//   ④ chaîne : triée par version, comme versionsKette ; id vide.
// ============================================================
import { describe, it, expect } from "vitest";
import { einDokumentAnbinden, D2_DOMAENE } from "../../lib/dokument/einDokument.js";
import { normDokument } from "../../lib/dokument/objekt.js";

const doc = (id, extra = {}) => normDokument({ id, wurzel: id, version: 1, vorlage: "LNW-FWD", zustand: "Entwurf", ...extra });
const KATALOG = [doc("a"), doc("a2", { wurzel: "a", version: 2 }), doc("b")];

function welt({ modus = "kv", server = null, fehler = false } = {}) {
  const aufrufe = { lesen: 0, kette: 0, katalog: 0 };
  const quelle = server || KATALOG;
  const e = einDokumentAnbinden({
    modus: () => modus,
    katalog: async () => { aufrufe.katalog += 1; return KATALOG; },
    lesenRpc: async (id) => {
      aufrufe.lesen += 1;
      if (fehler) throw new Error("rpc tot");
      const d = quelle.find((x) => x.id === id);
      return { da: !!d, dokument: d || null, version: 7, quelle: "spiegel" };
    },
    ketteRpc: async (w) => {
      aufrufe.kette += 1;
      if (fehler) throw new Error("rpc tot");
      return { da: true, kette: quelle.filter((x) => (x.wurzel || x.id) === w).reverse(), version: 7, quelle: "spiegel" };
    },
  });
  return { e, aufrufe };
}

describe("EXT-28 D2 · einDokument", () => {
  it("le domaine est kvs:dokumente", () => expect(D2_DOMAENE).toBe("kvs:dokumente"));

  for (const m of ["kv", undefined, "storage", "Tables"]) {
    it(`① ${String(m)} : le catalogue, aucun appel serveur`, async () => {
      const { e, aufrufe } = welt({ modus: m });
      expect(await e.lesen("a2")).toEqual({ da: true, dokument: KATALOG[1], quelle: "katalog" });
      expect((await e.kette("a")).kette.map((d) => d.id)).toEqual(["a", "a2"]);
      expect(aufrufe).toMatchObject({ lesen: 0, kette: 0 });
      expect((await e.status()).modus).toBe("kv");
    });
  }

  it("① un mode qui lève : kv", async () => {
    const e = einDokumentAnbinden({ modus: () => { throw new Error("x"); }, katalog: async () => KATALOG,
      lesenRpc: async () => { throw new Error("darf nicht"); }, ketteRpc: async () => { throw new Error("darf nicht"); } });
    expect((await e.lesen("b")).quelle).toBe("katalog");
  });

  it("② dual : le catalogue, le serveur comparé ; égal → rien compté", async () => {
    const { e, aufrufe } = welt({ modus: "dual" });
    expect((await e.lesen("a")).quelle).toBe("katalog");
    expect((await e.kette("a")).quelle).toBe("katalog");
    expect(aufrufe).toMatchObject({ lesen: 1, kette: 1 });
    expect(await e.status()).toMatchObject({ modus: "dual", abweichend: 0, rueckfall: 0 });
  });

  it("② dual : un serveur qui diffère se compte, la fiche reste celle du catalogue", async () => {
    const anders = KATALOG.map((d) => (d.id === "a2" ? { ...d, zustand: "archiviert" } : d));
    const { e } = welt({ modus: "dual", server: anders });
    expect((await e.lesen("a2")).dokument).toEqual(KATALOG[1]);
    await e.kette("a");
    expect((await e.status()).abweichend).toBe(2);
  });

  it("② dual : une panne du serveur se compte et ne gêne rien", async () => {
    const { e } = welt({ modus: "dual", fehler: true });
    expect(await e.lesen("b")).toMatchObject({ da: true, quelle: "katalog" });
    expect((await e.status()).rueckfall).toBe(1);
  });

  it("③ tables : le serveur, sans catalogue ; panne → catalogue", async () => {
    const { e, aufrufe } = welt({ modus: "tables" });
    expect(await e.lesen("a2")).toEqual({ da: true, dokument: KATALOG[1], quelle: "spiegel", version: 7 });
    expect(await e.lesen("weg")).toMatchObject({ da: false, dokument: null });
    expect(aufrufe.katalog).toBe(0);
    const p = welt({ modus: "tables", fehler: true });
    expect(await p.e.lesen("a2")).toMatchObject({ da: true, quelle: "katalog" });
    expect((await p.e.status()).rueckfall).toBe(1);
  });

  it("④ chaîne triée par version ; id vide → ohne_id, aucun appel", async () => {
    const { e, aufrufe } = welt({ modus: "tables" });
    expect((await e.kette("a")).kette.map((d) => d.id)).toEqual(["a", "a2"]);
    expect(await e.lesen("  ")).toMatchObject({ da: false, quelle: "ohne_id" });
    expect(await e.kette(null)).toMatchObject({ da: false, quelle: "ohne_id" });
    expect(aufrufe.lesen).toBe(0);
  });
});

describe("EXT-28 D2 · einDokument · égalité de contenu", () => {
  it("dual : le miroir jsonb (clés réordonnées) n'est PAS un écart ; une valeur différente l'est", async () => {
    const umgeordnet = (d) => Object.fromEntries(Object.keys(d).reverse().map((k) => [k, d[k]]));
    const e = einDokumentAnbinden({
      modus: () => "dual", katalog: async () => KATALOG,
      lesenRpc: async (id) => ({ da: true, dokument: umgeordnet(KATALOG.find((x) => x.id === id)), version: 7 }),
      ketteRpc: async (w) => ({ da: true, kette: KATALOG.filter((x) => (x.wurzel || x.id) === w).map(umgeordnet) }),
    });
    await e.lesen("a2"); await e.kette("a");
    expect((await e.status()).abweichend).toBe(0);
  });
});
