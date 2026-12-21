// AUTO-GELD (14.12.2026) · lot 2 — l'exécuteur des Vorschläge : AUS = rien appelé ; AN = réservé au serveur, fait par la porte
// de l'écran, marqué fait ; un refus de la porte laisse l'unité à la main ; plafond 25 ; le hook ne tente chaque ref qu'une fois.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { geldAutopilotLauf, geldAutopilotTakt, geldZuordnungAutopilot, GELD_AUTOPILOT_ARTEN } from "../../modules/kraftstoff/geldAutopilotLauf1214.js";

const rpcAus = (reserviert) => vi.fn(async (name, args) => {
  if (name === "geld_autopilot_vormerken") return reserviert ? reserviert(args.p_refs) : args.p_refs;
  if (name === "geld_autopilot_erledigt") return true;
  throw new Error("unbekannt " + name);
});

describe("Geld-Autopilot · exécuteur (lot 2)", () => {
  it("clés AUS (défaut) : rien réservé, rien fait", async () => {
    const rpc = rpcAus(); const ausfuehren = vi.fn();
    expect(await geldAutopilotLauf({ art: "zuordnung_tankbeleg", kandidaten: [{ ref: "a" }], ausfuehren, rpc })).toBe(0);
    expect(rpc).not.toHaveBeenCalled();
    expect(ausfuehren).not.toHaveBeenCalled();
  });

  it("geste inconnu ou sans candidat : rien", async () => {
    const rpc = rpcAus(); const an = () => true;
    expect(await geldAutopilotLauf({ art: "lexoffice_freigabe", kandidaten: [{ ref: "a" }], ausfuehren: vi.fn(), rpc, an })).toBe(0);
    expect(await geldAutopilotLauf({ art: "woche_archiviert", kandidaten: [{ ref: "" }, null], ausfuehren: vi.fn(), rpc, an })).toBe(0);
    expect(rpc).not.toHaveBeenCalled();
    expect(GELD_AUTOPILOT_ARTEN).toEqual(["zuordnung_tankbeleg", "woche_archiviert"]);
    expect(await geldAutopilotLauf({ art: "kosten_vorschlag", kandidaten: [{ ref: "a" }], ausfuehren: vi.fn(), rpc, an }), "retiré").toBe(0);
    expect(await geldAutopilotLauf({ art: "leistungszeitraum", kandidaten: [{ ref: "a" }], ausfuehren: vi.fn(), rpc, an }), "retiré").toBe(0);
  });

  it("AN : seul ce que le serveur a réservé est fait ; un refus de la porte n'est pas marqué fait ; plafond 25 ; doublons ignorés", async () => {
    const rpc = rpcAus((refs) => refs.filter((r) => r !== "b"));
    const ausfuehren = vi.fn(async (k) => { if (k.ref === "c") throw new Error("Monat abgeschlossen"); });
    const n = await geldAutopilotLauf({ art: "zuordnung_tankbeleg", an: () => true, rpc, ausfuehren,
      kandidaten: [{ ref: "a" }, { ref: "a" }, { ref: "b" }, { ref: "c" }, { ref: "d" }] });
    expect(n).toBe(2);
    expect(ausfuehren.mock.calls.map((c) => c[0].ref)).toEqual(["a", "c", "d"]);
    expect(rpc.mock.calls).toEqual([
      ["geld_autopilot_vormerken", { p_art: "zuordnung_tankbeleg", p_refs: ["a", "b", "c", "d"] }],
      ["geld_autopilot_erledigt", { p_art: "zuordnung_tankbeleg", p_ref: "a" }],
      ["geld_autopilot_erledigt", { p_art: "zuordnung_tankbeleg", p_ref: "d" }]]);
    const rpc2 = rpcAus();
    await geldAutopilotLauf({ art: "woche_archiviert", an: () => true, rpc: rpc2, ausfuehren: vi.fn(),
      kandidaten: Array.from({ length: 40 }, (_, i) => ({ ref: "w" + i })) });
    expect(rpc2.mock.calls[0][1].p_refs.length).toBe(25);
  });

  it("réservation en panne : rien fait", async () => {
    const rpc = vi.fn(async () => { throw new Error("offline"); }); const ausfuehren = vi.fn();
    expect(await geldAutopilotLauf({ art: "woche_archiviert", an: () => true, rpc, ausfuehren, kandidaten: [{ ref: "2026-12-07" }] })).toBe(0);
    expect(ausfuehren).not.toHaveBeenCalled();
  });

  it("le battement de l'écran : pas prêt = rien ; une fois par ref tant que l'écran est ouvert ; un passage à la fois ; AUS = rien", async () => {
    const rpc = rpcAus(); const ausfuehren = vi.fn(async () => {}); const fertig = vi.fn();
    const z = { versucht: new Set(), laeuft: false };
    const takt = (bereit, refs, an) => geldAutopilotTakt(z, { art: "zuordnung_tankbeleg", bereit, an, rpc, ausfuehren, fertig,
      kandidaten: refs.map((ref) => ({ ref })) });
    expect(takt(true, ["x"], () => false)).toBeNull();
    expect(takt(false, ["x"], () => true)).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
    const p = takt(true, ["x", "y"], () => true);
    expect(takt(true, ["x", "y", "w"], () => true), "un passage à la fois").toBeNull();
    expect(await p).toBe(2);
    expect(fertig).toHaveBeenCalledWith(2);
    expect(takt(true, ["y", "x"], () => true), "déjà tentées").toBeNull();
    expect(await takt(true, ["x", "y", "z"], () => true)).toBe(1);
    expect(ausfuehren.mock.calls.map((c) => c[0].ref)).toEqual(["x", "y", "z"]);
  });

  it("C : la Zuordnung est libérée à la Prüfung (belegAutoZuordnen), par la porte d'hier, au niveau ≥ 4 seulement", async () => {
    const rpc = rpcAus(); const freigeben = vi.fn(async () => ({}));
    expect(await geldZuordnungAutopilot({ belegId: "tb-1", rpc, freigeben }), "niveau non lu / clés AUS").toBe(false);
    expect(await geldZuordnungAutopilot({ belegId: "tb-1", an: () => false, rpc, freigeben })).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
    expect(await geldZuordnungAutopilot({ belegId: "tb-1", an: () => true, rpc, freigeben })).toBe(true);
    expect(freigeben).toHaveBeenCalledWith({ belegId: "tb-1", akteur: "Geld-Autopilot (automatisch)", ohneGlocke: true });
    expect(rpc.mock.calls.map((c) => c[0])).toEqual(["geld_autopilot_vormerken", "geld_autopilot_erledigt"]);
    const nein = vi.fn(async () => { throw new Error("Monat abgeschlossen"); });
    expect(await geldZuordnungAutopilot({ belegId: "tb-2", an: () => true, rpc: rpcAus(), freigeben: nein }), "la porte refuse : reste à la main").toBe(false);
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
    expect(lies("src/modules/kraftstoff/repository.js")).toMatch(/if \(!w\.geschrieben\) return null;[^\n]*\n\s*try \{ await geldZuordnungAutopilot\(\{ belegId: beleg\.id \}\); \} catch/);
    expect(lies("src/modules/ln/managementRepository.js"), "risque C : la cloche par Beleg se tait pour le pilote").toMatch(/async tankbelegZuordnungFreigeben\(\{ belegId, akteur, ohneGlocke = false \}\) \{[^]*\n    if \(!ohneGlocke\) try \{[^\n]*\n      await notificationsRepository\.sende\(\{\n        id: `tankbeleg-frei:\$\{belegId\}`/);
    expect(lies("src/modules/kraftstoff/components/LeitstandZuordnung.jsx"), "plus de prise à l'ouverture de l'écran").not.toMatch(/useGeldAutopilot/);
  });

  it("l'archivage passe par le hook et la porte d'hier ; Statistik n'a plus d'automatisme (D et E retirés)", () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
    const dos = lies("src/modules/kraftstoff/components/KraftstoffDossier.jsx");
    expect(dos).toMatch(/useGeldAutopilot\(\{ art: "woche_archiviert", bereit: darf &&[^]*kraftstoffRepository\.wocheArchivieren\(/);
    expect(lies("src/modules/statistik/components/StatistikBereich.jsx")).not.toMatch(/useGeldAutopilot|geldAutopilotLauf/);
  });
;
});
