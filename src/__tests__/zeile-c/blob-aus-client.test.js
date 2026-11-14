// ============================================================
//  E3 / ZEILE-C (14.11.2026, M4.SOCLE-RESEAU) — « BLOB AUS » CÔTÉ NAVIGATEUR,
//  ET SA PREUVE D'INERTIE AU TRAIN 42.
//
//  Le banc serveur de la source (`src/__tests__/zeile-c/blob-aus-pglite.test.js`,
//  feat/r3638-zeile-c) demande les migrations de la marque (`kv_blob_aus_setzen`),
//  qui sont à A.mig : il ne peut pas tourner ici. Celui-ci pèse la part CLIENT,
//  sans serveur, et surtout ce que le train 42 promet : RIEN NE CHANGE.
//
//  Décision : le propriétaire (14.11, 07:03Z) veut « Blob aus » EN DERNIER, après
//  le train 43, un domaine à la fois. M4 (12:15Z) a écrit que le CODE entre au 42
//  mais INERTE. Ce banc est la garde de cette promesse : si un jour quelqu'un pose
//  une clé `<domaine>:blob` dans le train, le cas ① rougit.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { blobAus, blobAusLeserSetzen, _blobAusFuerBank, BLOB_AUS_SUFFIX } from "../../data/blobAus.js";
import { blobAusFuer, zeileFehlt, zeilenLesenUmhuellen } from "../../lib/liesZeile.js";

beforeEach(() => { _blobAusFuerBank(); });
afterEach(() => { _blobAusFuerBank(); vi.restoreAllMocks(); });

describe("E3 ① INERTE au 42 : sans lecteur et sans clé, rien ne change", () => {
  it("sans lecteur posé, aucun domaine n'est en « blob aus »", () => {
    for (const d of ["fuelwk", "chat", "lohn", "planung", "material"]) expect(blobAus(d)).toBe(false);
  });

  it("un lecteur qui ne trouve pas la clé répond NON", () => {
    const karte = { "lies_zeile.fuelwk": "ein", "schreib_zeile.fuelwk": "ein" };   // la carte d'aujourd'hui : pas de clé :blob
    blobAusLeserSetzen((d) => karte[d + BLOB_AUS_SUFFIX] === "aus");
    expect(blobAus("fuelwk")).toBe(false);
  });

  it("un lecteur qui jette ne rend pas « aus » — le repli est le plus sûr", () => {
    blobAusLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(blobAus("fuelwk")).toBe(false);
  });

  it("le suffixe de la clé est connu d'un SEUL endroit", () => {
    expect(BLOB_AUS_SUFFIX).toBe(":blob");
  });
});

describe("E3 ② EIN : la lacune se DIT, le blob gelé n'est jamais servi", () => {
  // `ZEILEN_DOMAENEN` se remplit à l'exécution ; les domaines lisibles sans
  // inscription sont ceux de LIES_ZEILE_ZUSATZ (chat, dokumente, bestaetigungen).
  const KEY = "chat:konv:1";
  const einSchalten = () => blobAusLeserSetzen((d) => d === "chat");

  function umhuellt({ antwort, tuerJetten = false }) {
    const z = { blob: 0, tuer: 0 };
    const speicher = {
      async get() { z.blob += 1; return { value: JSON.stringify({ alt: true }), version: 1, da: true }; },
      async getViele(keys) { z.blob += 1; return Object.fromEntries(keys.map((k) => [k, { value: "{}", version: 1, da: true }])); },
    };
    const rpc = async (_n, { p_keys }) => {
      z.tuer += 1;
      if (tuerJetten) return { data: null, error: { message: "porte muette" } };
      return { data: p_keys.map((key) => ({ key, ...antwort })), error: null };
    };
    zeilenLesenUmhuellen(speicher, { rpc, eigen: () => false });
    return { z, speicher };
  }

  it("`blobAusFuer` suit la domaine de la clef", () => {
    einSchalten();
    expect(blobAusFuer(KEY)).toBe(true);
    expect(blobAusFuer("state:dokumente"), "un autre domaine n'est pas touché").toBe(false);
  });

  it("une lacune annoncée par la porte (quelle « fehler ») LÈVE, et le blob n'est pas lu", async () => {
    einSchalten();
    const { z, speicher } = umhuellt({ antwort: { quelle: "fehler", grund: "fehlt" } });
    await expect(speicher.get(KEY, true)).rejects.toMatchObject({ code: "ZEILE_FEHLT" });
    expect(z.blob, "le blob gelé n'a PAS été lu").toBe(0);
  });

  it("la porte muette LÈVE aussi — jamais de repli sur le blob gelé", async () => {
    einSchalten();
    const { z, speicher } = umhuellt({ antwort: {}, tuerJetten: true });
    await expect(speicher.get(KEY, true)).rejects.toMatchObject({ code: "ZEILE_FEHLT", grund: "tuer" });
    expect(z.blob).toBe(0);
  });

  it("AUS (le cas d'aujourd'hui) : la porte muette retombe sur le blob, comme avant", async () => {
    const { z, speicher } = umhuellt({ antwort: {}, tuerJetten: true });   // aucun lecteur : AUS
    const r = await speicher.get(KEY, true);
    expect(r && r.da, "la lecture d'aujourd'hui aboutit").toBe(true);
    expect(z.blob, "et elle passe bien par le blob").toBe(1);
  });

  it("le texte de l'erreur nomme la clef et la cause, sans jamais donner de valeur", () => {
    const e = zeileFehlt("chat:konv:1", "fehlt");
    expect(e.code).toBe("ZEILE_FEHLT");
    expect(e.message).toContain("chat:konv:1");
    expect(e.message).toContain("Blob aus");
  });
});

describe("E3 ③ le train ne pose AUCUNE clé « <domaine>:blob »", () => {
  it("aucune source du navigateur n'écrit une clé :blob dans la carte", () => {
    // La garde de la promesse d'inertie. `blobAus.js` et `backendFlag.js` LISENT
    // le suffixe ; personne ne doit l'ÉCRIRE dans read_from côté client.
    for (const f of ["src/data/blobAus.js", "src/data/backendFlag.js", "src/lib/liesZeile.js"]) {
      const brut = readFileSync(new URL("../../../" + f, import.meta.url), "utf8");
      const src = brut.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");   // sans commentaires : ils CITENT la clé
      expect(src, `${f} ne doit pas poser de clé :blob`).not.toMatch(/read_from\s*\[[^\]]*:blob[^\]]*\]\s*=/);
      expect(src, `${f} ne doit pas écrire "aus" dans une clé :blob`).not.toMatch(/:blob"\]\s*=\s*"aus"/);
    }
  });
});
