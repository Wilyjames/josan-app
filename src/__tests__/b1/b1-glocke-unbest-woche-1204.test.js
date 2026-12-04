// ============================================================
//  M10-B1 (04.12.2026) — circuit rappels → cloche de l'Einsatzleitung.
//  Le cron serveur `bestaetigung_einsatzplanung_erinnern` (20261130198600)
//  pose `ziel {view:"unbest", weekTag}` ; le bouton principal « Erinnerung
//  senden » (registre : ziel {view:"unbest"}) REMPLAÇAIT le ziel entier :
//  oeffneZiel ne trouvait plus la semaine et ouvrait le board sur celle déjà
//  affichée, où l'homme n'est pas listé. Même écran → le ziel de la notif est
//  gardé et celui de l'action le précise. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { navZiel } from "../../modules/notifications/navZiel.js";
import { aktionenFuer } from "../../modules/notifications/logic.js";

const n = { id: "n1", typ: "bestaetigung_offen", ziel: { view: "unbest", weekTag: "07.12-13.12.26" } };

describe("B1 · « Erinnerung senden » garde la semaine de la cloche", () => {
  it("le ziel de l'action garde le weekTag de la notification (même écran)", () => {
    const a = (aktionenFuer ? aktionenFuer(n) : []).find((x) => x.key === "relance") || { ziel: { view: "unbest" } };
    expect(navZiel(n.ziel, a.ziel)).toEqual({ view: "unbest", weekTag: "07.12-13.12.26" });
  });
  it("un autre écran n'emporte rien de la notification", () => {
    expect(navZiel({ view: "unbest", weekTag: "x", konvId: "k" }, { view: "fuel" })).toEqual({ view: "fuel" });
  });
  it("sans ziel d'action : celui de la notification ; sans ziel de notif : celui de l'action", () => {
    expect(navZiel(n.ziel, null)).toEqual(n.ziel);
    expect(navZiel(null, { view: "unbest" })).toEqual({ view: "unbest" });
  });
  it("la cloche passe par navZiel pour une action nav", () => {
    const src = readFileSync(new URL("../../modules/notifications/components/NotificationBell.jsx", import.meta.url), "utf8");
    expect(src).toContain("if (onOpen) onOpen(aktion.ziel ? { ...n, ziel: navZiel(n.ziel, aktion.ziel) } : n);");
  });
});
