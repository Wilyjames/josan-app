// ============================================================
//  Audit 11.11.2026 (mod-lib) — trois fautes de src/lib routées par le
//  coordinateur :
//   L1  rechteSetzen : écriture réussie, relecture en échec → l'appelant
//       recevait une ERREUR (toast rouge) alors que le droit EST enregistré.
//   L2  vorschauBerechnen : deux choix en attente qui se croisent rendaient
//       le même droit « weg » ET « dazu ».
//   L3  Versionswache : rechargement sans la pastille « App aktualisiert ».
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { rechteSetzen } from "../../lib/rechte.js";
import { modulListe, modusVon, vorschauBerechnen } from "../../lib/rechteModule.js";
import { installiereVersionswache } from "../../lib/versionsWache.js";
import { UPDATE_HINWEIS_KEY } from "../../modules/pwa/updateHinweis.js";

describe("L1 · rechteSetzen — une relecture en échec ne fait pas échouer une écriture réussie", () => {
  const welt = ({ rpcFehler = null, leseFehler = null }) => {
    const rpc = vi.fn(async () => ({ error: rpcFehler }));
    const kette = { select: () => kette, order: () => kette, range: async () => (leseFehler ? { data: null, error: leseFehler } : { data: [], error: null }) };
    return { rpc, from: () => kette };
  };
  it("écriture réussie + relecture en échec → true, pas d'exception", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const sb = welt({ leseFehler: { message: "Failed to fetch" } });
    await expect(rechteSetzen(sb, [{ drole: "dispo", recht: "plan.select", an: true }])).resolves.toBe(true);
    expect(sb.rpc).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
  it("écriture REFUSÉE → toujours une erreur, avec le motif du serveur", async () => {
    const sb = welt({ rpcFehler: { message: "Der Administrator behält jedes Recht" } });
    await expect(rechteSetzen(sb, [{ drole: "master", recht: "plan.select", an: false }])).rejects.toThrow("Der Administrator behält jedes Recht");
  });
  it("écriture et relecture réussies → true", async () => {
    await expect(rechteSetzen(welt({}), [{ drole: "dispo", recht: "plan.select", an: true }])).resolves.toBe(true);
  });
});

describe("L2 · vorschauBerechnen — jamais le même droit « weg » ET « dazu »", () => {
  const drole = "dispo";
  // toutes les paires de modules qui partagent un droit de lecture
  const paare = [];
  const liste = modulListe();
  for (const a of liste) for (const b of liste) {
    if (a === b || a.ansicht === "konto" || b.ansicht === "konto") continue;
    if (a.liest.some((p) => b.liest.includes(p))) paare.push([a, b]);
  }
  const anwenden = (hat, aenderungen) => { const s = new Set(hat); for (const x of aenderungen) x.an ? s.add(x.recht) : s.delete(x.recht); return s; };

  it("le monde du banc a des modules qui partagent un droit", () => { expect(paare.length).toBeGreaterThan(0); });

  it("A → Kein puis B → Lesen (droit partagé) : chaque droit au plus une fois, et seulement s'il change", () => {
    let gekreuzt = 0;
    for (const [a, b] of paare) {
      const hat = new Set(["ansicht." + a.ansicht, ...a.liest]);
      if (modusVon(b.ansicht, hat) !== "kein") continue;
      let r;
      try { r = vorschauBerechnen(drole, { [a.ansicht]: "kein", [b.ansicht]: "lesen" }, hat); } catch { continue; }   // module fixe pour ce profil : pas le sujet
      gekreuzt++;
      const namen = r.aenderungen.map((x) => x.recht);
      expect(new Set(namen).size, `${a.ansicht}→kein, ${b.ansicht}→lesen : ${namen.join(",")}`).toBe(namen.length);
      for (const x of r.aenderungen) expect(x.an, `${x.recht} finit comme avant`).not.toBe(hat.has(x.recht));
      expect([...anwenden(hat, r.aenderungen)].sort()).toEqual([...r.danach].sort());
    }
    expect(gekreuzt).toBeGreaterThan(0);
  });

  it("un seul choix : les changements restent ceux d'avant (rien n'est retiré de la liste)", () => {
    const [a] = paare[0];
    const r = vorschauBerechnen(drole, { [a.ansicht]: "lesen" }, new Set());
    expect(r.aenderungen.map((x) => x.recht).sort()).toEqual(["ansicht." + a.ansicht, ...a.liest].sort());
    expect(r.aenderungen.every((x) => x.an === true && x.drole === drole)).toBe(true);
  });
});

describe("L3 · Versionswache — le rechargement laisse la pastille « App aktualisiert »", () => {
  const fenster = (serverBuendel) => {
    const lager = new Map();
    const reload = vi.fn();
    return {
      reload, lager,
      fetch: async () => ({ ok: true, text: async () => `<script src="${serverBuendel}"></script>` }),
      document: { querySelectorAll: () => [{ getAttribute: () => "/assets/index-ALT.js" }], visibilityState: "visible", addEventListener() {}, removeEventListener() {} },
      sessionStorage: { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k) },
      setInterval: () => 1, clearInterval() {}, setTimeout: (f) => { f(); return 1; },
      location: { reload }, navigator: {},
    };
  };
  it("serveur sur un autre bundle → la marque est posée AVANT le rechargement", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const f = fenster("/assets/index-NEU.js");
    let markeBeimReload = null;
    f.reload.mockImplementation(() => { markeBeimReload = f.lager.get(UPDATE_HINWEIS_KEY) ?? null; });
    const stop = installiereVersionswache({ fenster: f });
    await vi.waitFor(() => expect(f.reload).toHaveBeenCalled(), { timeout: 4000 });
    expect(markeBeimReload).toBe("/assets/index-NEU.js");
    stop(); info.mockRestore();
  });
  it("même bundle → ni marque ni rechargement", async () => {
    const f = fenster("/assets/index-ALT.js");
    const stop = installiereVersionswache({ fenster: f });
    await new Promise((r) => setTimeout(r, 50));
    expect(f.reload).not.toHaveBeenCalled();
    expect(f.lager.has(UPDATE_HINWEIS_KEY)).toBe(false);
    stop();
  });
});
