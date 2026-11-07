// C.aud-notif · AUDIT-2 N1 — une Info NON LUE de plus de 30 jours est comptée par le badge
// (zaehleUngelesen) mais rangée dans l'« Archiv » REPLIÉ : le panneau ne la montre pas.
// Même défaut que Q32 (« le badge compte ce que son propre panneau cache »). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NotificationCenter from "../../modules/notifications/components/NotificationCenter.jsx";
import { zaehleUngelesen } from "../../modules/notifications/logic.js";

const alt = new Date(Date.now() - 40 * 86400000).toISOString();
const n = { id: "x1", an: "dispo", typ: "info", prioritaet: "info", titel: "Neue Unterweisung verfügbar", text: "",
  created_at: alt, gelesen_am: null, bestaetigt_am: null };

describe("N1 · badge et panneau disent la même chose", () => {
  it("la cloche compte 1", () => { expect(zaehleUngelesen([n])).toBe(1); });
  it("ROUGE aujourd'hui : le panneau (période par défaut) montre l'avis non lu sans dépliage", () => {
    const html = renderToStaticMarkup(createElement(NotificationCenter, { list: [n], laedt: false,
      onOeffnen: () => {}, onAktion: () => {}, toast: () => {} }));
    expect(html).toContain("Neue Unterweisung verfügbar");
  });
});
