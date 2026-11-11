// c-antraege 1111 · F1 (fonction) — LA CLOCHE « Vorschuss genehmigt — vom Lohn abziehen »
// SE RETIRE CHEZ TOUS CEUX QUI L'ONT REÇUE.
//
// Depuis Q-144 (30.10.2026) cette cloche part chez CHAQUE profil qui peut couper
// (`lohn_abzuege` : Administrator, Geschäftsführung, Lohnbuchhaltung), sous une clef par
// profil : `antrag-lohn:<id>` (Lohn, clef historique), `…:p:master`, `…:p:chefin`.
// `vorschussAbziehen` ne retirait, la coupe faite, que la clef historique : la cloche
// restait pendue chez la Geschäftsführung et l'Administrator pour une dette soldée —
// « le fait est réglé, la laisser sonner ferait chercher un travail déjà fait » (§11.1).
// Les portes voisines (`genehmigungZuruecknehmen`, `antragLoeschen`) retirent déjà les trois.
import { describe, it, expect, beforeEach, vi } from "vitest";

const GESENDET = [], ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); GESENDET.length = 0; ZURUECK.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("F1 — la coupe faite, la cloche du Lohn tombe chez tous ses lecteurs", () => {
  it("coupe complète : les clefs de la GF et de l'Administrator sont retirées aussi", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    await repo.antragBearbeiten({ id: v.id, status: "genehmigt", bearbeitetVon: "chefin" });
    const geläutet = GESENDET.filter((n) => n.typ === "vorschuss_genehmigt").map((n) => n.id).sort();
    expect(geläutet).toEqual(["antrag-lohn:" + v.id, "antrag-lohn:" + v.id + ":p:chefin", "antrag-lohn:" + v.id + ":p:master"]);
    ZURUECK.length = 0;
    const r = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "lohn", rolle: "lohn" });
    expect(r.status).toBe("abgezogen");
    for (const id of geläutet) expect(ZURUECK, id).toContain(id);
  });

  it("coupe partielle : il reste à couper — aucune de ces cloches ne tombe", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    await repo.antragBearbeiten({ id: v.id, status: "genehmigt", bearbeitetVon: "chefin" });
    ZURUECK.length = 0;
    const r = await repo.vorschussAbziehen({ id: v.id, abgezogenVon: "lohn", rolle: "lohn", betrag: 50, aenderungsGrund: "Rate" });
    expect(r.status).toBe("genehmigt");
    expect(ZURUECK.filter((id) => id.startsWith("antrag-lohn:"))).toEqual([]);
  });
});
