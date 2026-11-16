// ============================================================
//  REVUE STAMMDATEN · 11.11.2026 — D1 (décision n°25) : dans « Konto
//  umhängen », une fiche désactivée ou sortie RESTE proposée (rien n'est
//  caché à l'Administrator), mais en fin de liste, nommée « (inaktiv) » /
//  « (ausgetreten) », et la confirmation le dit. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { umhaengZiele, umhaengFrage, zielZustand, zielLabel, kontoUmhaengenAusfuehren } from "../../modules/stammdaten/kontoUmhaengen.js";

const HEUTE = "2026-11-11";
const MA = [
  { id: "a1", name: "Adler, Erfunden", aktiv: false },
  { id: "b1", name: "Bauer, Erfunden", austritt: "2026-10-31" },
  { id: "c1", name: "Christ, Erfunden", austritt: "2026-11-11" },   // sort aujourd'hui : encore active
  { id: "d1", name: "Dorn, Erfunden" },
  { id: "von", name: "Zett, Erfunden" },
];

describe("Revue Stammdaten · D1 : fiches inactives ou sorties dans « Umhängen »", () => {
  it("rien n'est caché : toutes les fiches libres restent, les inactives/sorties en fin de liste", () => {
    const z = umhaengZiele(MA, [], "von", HEUTE);
    expect(z.map((m) => m.id)).toEqual(["c1", "d1", "a1", "b1"]);
    expect(z.map((m) => zielLabel(m, HEUTE))).toEqual(["Christ, Erfunden", "Dorn, Erfunden", "Adler, Erfunden (inaktiv)", "Bauer, Erfunden (ausgetreten)"]);
  });

  it("sans date (ancien appel) : la désactivée passe quand même en fin, la sortie n'est pas jugée", () => {
    expect(umhaengZiele(MA, [], "von").map((m) => m.id)).toEqual(["b1", "c1", "d1", "a1"]);
    expect(zielZustand(MA[1], "")).toBe("");
  });

  it("la confirmation avertit pour une fiche sortie ou désactivée, et se tait pour une active", () => {
    const konto = { id: "u", email: "test@example.invalid" };
    expect(umhaengFrage({ konto, von: MA[4], ziel: MA[1], heute: HEUTE }).details).toMatch(/⚠ Die neue Personalakte ist ausgetreten\./);
    expect(umhaengFrage({ konto, von: MA[4], ziel: MA[0], heute: HEUTE }).details).toMatch(/⚠ Die neue Personalakte ist deaktiviert\./);
    expect(umhaengFrage({ konto, von: MA[4], ziel: MA[3], heute: HEUTE }).details).not.toMatch(/⚠/);
  });

  it("le geste passe `heute` à la question", async () => {
    let gefragt = null;
    await kontoUmhaengenAusfuehren({ konto: { id: "u", email: "t@example.invalid" }, von: MA[4], ziel: MA[1], heute: HEUTE,
      frage: async (q) => { gefragt = q; return false; }, callAdmin: async () => ({}) });
    expect(gefragt.details).toMatch(/ausgetreten/);
  });

  it("l'écran (fermé) se rend toujours", async () => {
    const { default: KontoUmhaengen } = await import("../../modules/stammdaten/KontoUmhaengen.jsx");
    const h = renderToStaticMarkup(createElement(KontoUmhaengen, { konto: { id: "u", role: "mitarbeiter" }, von: MA[4], mitarbeiter: MA, konten: [] }));
    expect(h).toMatch(/Umhängen/);
  });
});
