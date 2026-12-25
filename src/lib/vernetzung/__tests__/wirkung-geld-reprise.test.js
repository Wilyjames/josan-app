// ============================================================
//  VERNETZUNG V6.reprise · geld (17.12.2026) — recadrage de la Chefin : l'argent n'est plus un plafond.
//   ① paires inverses ≤ 4 : Kostenmodell, Zuordnung, eigene Kosten, Leistungszeitraum, Wirtschafts-Regel (relue avant),
//     Befund, Dossier (aufschieben / entscheiden / Lösung ↔ wieder öffnen)
//   ② ≤ 3 : Zurücksetzen (au moins une id), Entscheidung-Status, Wörterbuch ; Entscheidung sans texte : refus
//   ③ raisons nommées (objet de la vue, commandes du Zwilling, question à un humain, fait vor Ort, écran)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, porte } = vi.hoisted(() => { const R = { rufe: [], regeln: { margeRot: 5 } };
  const porte = (praefix, namen) => Object.fromEntries(namen.map((n) => [n, async (...a) => { R.rufe.push([`${praefix}.${n}`, ...a]); return {}; }]));
  return { R, porte }; });
vi.mock("../../../modules/statistik/repository.js", async (orig) => ({ ...(await orig()), statistikRepository: porte("st", ["kostenmodellSetzen", "kostenmodellZuruecksetzen",
  "zuordnungSetzen", "zuordnungenZuruecksetzen", "eigeneKostenLoeschen", "eigeneKostenWiederherstellen", "rechnungZeitraumSetzen", "rechnungZeitraumZuruecksetzen"]) }));
vi.mock("../../../modules/statistik/befunde.js", async (orig) => ({ ...(await orig()), befundRepository: porte("bf", ["aufgabeVerknuepfen", "aufgabeTrennen", "befundAbschliessen", "befundWiedereroeffnen"]) }));
vi.mock("../../../modules/statistik/entscheidungen.js", async (orig) => ({ ...(await orig()), entscheidungRepository: porte("ent", ["statusSetzen"]),
  wirtschaftRegelnRepository: { lesen: async () => ({ ...R.regeln }), setzen: async (p, ak) => { R.rufe.push(["regeln.setzen", p, ak]); Object.assign(R.regeln, p); return {}; } } }));
vi.mock("../../../modules/smart/dossierRepository.js", async (orig) => ({ ...(await orig()), dossierRepository: porte("dos", ["aufschieben", "entscheiden", "loesungBestaetigen", "wiederOeffnen"]) }));
vi.mock("../../../modules/smart/woerterbuchRepository.js", async (orig) => ({ ...(await orig()), woerterbuchRepository: porte("wb", ["annehmen"]) }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, GELD_GESTEN } from "../wirkung/geld.js";
import { GELD_REPRISE, GELD_GRUENDE } from "../wirkung/geldReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; R.regeln = { margeRot: 5 }; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · geld · ① paires inverses ≤ 4", () => {
  it("chaque exécution est défaite par la porte inverse", async () => {
    const faelle = [
      ["gd.statistik.kostenmodell.kostenmodellSetzen", { kategorie: "miete", wirkung: "fix", monat: "2026-12" }, "st.kostenmodellSetzen", "st.kostenmodellZuruecksetzen"],
      ["gd.statistik.kostenZuordnung.kostenZuordnen", { kostenId: "k1", baustelle: "BS-1", datum: "2026-12-14" }, "st.zuordnungSetzen", "st.zuordnungenZuruecksetzen"],
      ["gd.statistik.eigeneKosten.eigeneKostenLoeschen", { id: "e1" }, "st.eigeneKostenLoeschen", "st.eigeneKostenWiederherstellen"],
      ["gd.statistik.befund.befundAufgabeVerknuepfen", { id: "b1" }, "bf.aufgabeVerknuepfen", "bf.aufgabeTrennen"],
      ["gd.statistik.befund.befundAbschliessen", { id: "b1", nachherWert: "3" }, "bf.befundAbschliessen", "bf.befundWiedereroeffnen"],
      ["gd.smart.dossierFall.dossierAufschieben", { id: "d1", bis: "2026-12-20" }, "dos.aufschieben", "dos.wiederOeffnen"],
      ["gd.smart.dossierFall.dossierEntscheiden", { id: "d1", text: "Fahrzeug tauschen" }, "dos.entscheiden", "dos.wiederOeffnen"],
      ["gd.smart.dossierFall.dossierLoesungBestaetigen", { id: "d1" }, "dos.loesungBestaetigen", "dos.wiederOeffnen"],
    ];
    for (const [id, ctx, hin, zurueck] of faelle) {
      const r = await lauf(id, ctx); expect(letzter()[0], id).toBe(hin);
      await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[0], id).toBe(zurueck);
      expect(gesteDeckel(r.x), id).toBe(4);
    }
    const w = await lauf("gd.statistik.wirtschaftsAlarme.wirtschaftRegelnSetzen", { feld: "margeRot", wert: "8" });
    expect(R.regeln.margeRot).toBe(8); expect(w.erg).toEqual({ feld: "margeRot", vorher: 5 });
    await w.x.rueckgaengig(w.e, {}, w.erg); expect(R.regeln.margeRot).toBe(5);
  });
});

describe("V6.reprise · geld · ② ≤ 3", () => {
  it("25.12. : den Leistungszeitraum speichert nur der Bildschirm ; der Zwilling sagt nie « übernommen », ohne dass sich etwas ändert", () => { for (const k of ["Uebernehmen", "Setzen", "Zuruecksetzen"]) { const x = g(`gd.statistik.leistungszeitraum.rechnungZeitraum${k}`); expect(gesteDeckel(x)).toBe(1); expect(x.ausfuehren).toBe(null); } });
  it("Zurücksetzen exige une id ; Entscheidung sans texte refusée ; Wörterbuch ; tous les 3 sans Rückgängig", async () => {
    await expect(lauf("gd.statistik.zuordnungenZuruecksetzen.zuordnungenZuruecksetzen", { kostenIds: " , " })).rejects.toThrow(/Keine/);
    await lauf("gd.statistik.zuordnungenZuruecksetzen.zuordnungenZuruecksetzen", { kostenIds: "k1,k2" }); expect(letzter()[1].kostenIds).toEqual(["k1", "k2"]);
    R.rufe = []; await expect(lauf("gd.smart.dossierFall.dossierEntscheiden", { id: "d1", text: "" })).rejects.toThrow(/Text/); expect(R.rufe).toEqual([]);
    await lauf("gd.smart.woerterbuch.woerterbuchAnnehmen", { id: "w1" }); expect(letzter()[0]).toBe("wb.annehmen");
    expect(GELD_GESTEN.filter((x) => gesteDeckel(x, {}) === 3).every((x) => typeof x.ausfuehren === "function" && !x.rueckgaengig)).toBe(true);
  });
});

describe("V6.reprise · geld · ③ raisons", () => {
  it("chaque plafond sans exécuteur a sa raison nommée ; plus aucune « Geld und Buchhaltung: nur von Hand »", () => {
    for (const [id, r] of Object.entries(GELD_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(GELD_GRUENDE)).toContain(x.deckelGrund); }
    const erlaubt = new Set([...Object.values(GELD_GRUENDE), "Ohne Rückweg in der Porte: nur nach Ja", "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an"]);
    expect(GELD_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund)).map((x) => [x.id, x.deckelGrund])).toEqual([]);
  });
});
