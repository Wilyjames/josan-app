// (repris du parcours 087, vert depuis rev-notifications) ROUGE AVANT : cloche Dispo — un Baustellen-Hinweis s'affiche « #1 — Zufahrt über Tor 3 … » au lieu du nom de la
// Baustelle : hinweiseZuNotifications est toujours appelé SANS les semaines (notifications/repository.js:485 et :1258),
// et le repository ne peut pas les avoir (la clé « wi_block » indexe `data.weeks` d'App). — à verdir par la correction
// dans src/modules/notifications/logic.js (helper `hinweisMitBaustelle`), NotificationCenter.jsx:254,
// NotificationBell.jsx:42/316 et App.jsx:5580 (une ligne, fenêtre autorisée dans App.jsx seulement).
//
// PARCOURS 087 (11.11.2026) — Material / Lager, monde de banc (PGlite, p-rolle-material) : cloche › INFOS ›
// « Baustellen-Hinweis — #1 — Zufahrt über Tor 3 — Schlüssel beim Fahrdienstleiter. », alors que le bloc 0 de la
// semaine porte un titre. L'utilisateur ne sait pas de quelle Baustelle il s'agit.
import { describe, it, expect } from "vitest";
import * as L from "../../modules/notifications/logic.js";

const WOCHEN = [{ blocks: [{ titles: ["", "Karlsruhe Gbf"], addr: "Gleis 3" }, { titles: [], addr: "BÜ Wiesloch" }] }];

describe("PARCOURS 087 · Baustellen-Hinweis — la cloche nomme la Baustelle", () => {
  it("Kontrolle : avec les semaines, la fonction d'origine nomme déjà la Baustelle", () => {
    expect(L.hinweiseZuNotifications({ "0_0": "Zufahrt über Tor 3" }, WOCHEN)[0].text).toBe("Karlsruhe Gbf — Zufahrt über Tor 3");
  });
  it("le Hinweis tel que le repository le rend (sans semaines) est renommé à l'affichage avec data.weeks", () => {
    const [n] = L.hinweiseZuNotifications({ "0_0": "Zufahrt über Tor 3", "0_1": "Schranke" }, null);
    expect(n.text).toBe("#1 — Zufahrt über Tor 3");   // ce que la cloche montre aujourd'hui
    expect(typeof L.hinweisMitBaustelle, "kein Helfer, der den Hinweis mit data.weeks benennt").toBe("function");
    expect(L.hinweisMitBaustelle(n, WOCHEN).text).toBe("Karlsruhe Gbf — Zufahrt über Tor 3");
    const [, n2] = L.hinweiseZuNotifications({ "0_0": "x", "0_1": "Schranke" }, null);
    expect(L.hinweisMitBaustelle(n2, WOCHEN).text).toBe("BÜ Wiesloch — Schranke");
    // sans semaines, ou une autre notif : inchangée
    expect(L.hinweisMitBaustelle(n, null)).toBe(n);
    const andere = { id: "n-1", typ: "info", text: "#1 — x" };
    expect(L.hinweisMitBaustelle(andere, WOCHEN)).toBe(andere);
  });
});
