// ============================================================
//  PROJEKTIERUNG · LE MUR DE LA DÉMO GLOBALE (storage.js, `inDemoWelt`)
//
//  Défaut grave trouvé le 16.11.2026 : la porte qui redirige une écriture
//  vers `demo:<clé>` pendant la démo globale (Wortlaut 42 : « tout ce qu'ils
//  font ne compte pas ») ne connaissait pas `projektierung:`. Un dossier créé,
//  modifié ou effacé pendant une démo globale l'était dans le monde RÉEL,
//  partagé par tout le monde. Même famille de trou que `foto:` (06.08) et
//  `geo:`/`route:` (13.10, n-geo-cache-pas-isole-de-la-demo-globale).
//
//  Correctif : `|projektierung:` dans l'expression de `inDemoWelt`. Ce banc
//  garde : (1) en démo globale, un dossier s'écrit sous `demo:projektierung:…`
//  et le monde réel n'est pas touché ; (2) la lecture par préfixe (l'index des
//  dossiers) ne voit que le monde où l'on est ; (3) hors démo, la clé reste
//  telle quelle. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, sGetPraefix } from "../../../lib/storage.js";
import { _resetDemo } from "../../notifications/repository.js";
import { globalDemoAktivieren, globalDemoDeaktivieren } from "../../demo/global.js";
import { PROJEKTIERUNG_DOSSIER_PRAEFIX } from "../repository.js";

const ADMIN = "Administrator";
const K = PROJEKTIERUNG_DOSSIER_PRAEFIX + "x";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  _resetDemo();
});
afterEach(() => setGlobalDemo(false));

const inDerDemo = async (fn) => {
  await globalDemoAktivieren(ADMIN, "master");
  try { await fn(); } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
};

describe("le mur de la démo globale connaît les dossiers de Projektierung", () => {
  it("la clé du magasin est bien de la famille `projektierung:`", () => {
    expect(K).toBe("projektierung:dossier:x");
  });

  it("en démo globale, un dossier s'écrit sous le préfixe de la démo, et le monde réel n'est pas touché", async () => {
    await sSet(K, { id: "x", stand: "echt" });
    await globalDemoAktivieren(ADMIN, "master");
    try {
      await sSet(K, { id: "x", stand: "demo" });
      expect(await sGet(K, null)).toEqual({ id: "x", stand: "demo" });
      expect(Object.keys(MEM).some((k) => k.endsWith("demo:" + K))).toBe(true);
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
    expect(await sGet(K, null)).toEqual({ id: "x", stand: "echt" });
  });

  it("un dossier NEUF écrit en démo n'atterrit pas dans le monde réel", async () => {
    await inDerDemo(async () => { await sSet(PROJEKTIERUNG_DOSSIER_PRAEFIX + "neu", { id: "neu" }); });
    expect(await sGet(PROJEKTIERUNG_DOSSIER_PRAEFIX + "neu", null)).toBeNull();
  });

  it("la lecture par préfixe ne voit que le monde où l'on est, sous les clés d'origine", async () => {
    await sSet(PROJEKTIERUNG_DOSSIER_PRAEFIX + "echt", { id: "echt" });
    await inDerDemo(async () => {
      await sSet(PROJEKTIERUNG_DOSSIER_PRAEFIX + "spiel", { id: "spiel" });
      const r = await sGetPraefix(PROJEKTIERUNG_DOSSIER_PRAEFIX);
      const schluessel = ((r && r.zeilen) || []).map((z) => z.key);
      expect(schluessel).toEqual([PROJEKTIERUNG_DOSSIER_PRAEFIX + "spiel"]);
    });
    const r = await sGetPraefix(PROJEKTIERUNG_DOSSIER_PRAEFIX);
    const schluessel = ((r && r.zeilen) || []).map((z) => z.key);
    expect(schluessel).toEqual([PROJEKTIERUNG_DOSSIER_PRAEFIX + "echt"]);
  });

  it("hors démo globale, la clé reste telle quelle", async () => {
    await sSet(K, { id: "x" });
    expect(Object.keys(MEM).some((k) => k.includes("demo:" + K))).toBe(false);
  });
});
