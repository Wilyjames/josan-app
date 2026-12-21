// C2-PS-EING paquet 3 (21.12.2026) — chaque signal V2 relié à son Ablauf (déduit du Ablauf#Schritt). Pur. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { lesenSignalAblauf1221, signalLink, WIRKUNG } from "../signalAblauf1221.js";
import { SIGNALE } from "../../../signale1216/signalPlan.js";

const AN = { schalter: { "planspiel:eingestellt_1221": "an" } };
describe("signalAblauf1221", () => {
  it("clé AUS : rien n'est calculé", () => {
    expect(lesenSignalAblauf1221({ schalter: {} })).toEqual({ aktiv: false });
    expect(lesenSignalAblauf1221(null)).toEqual({ aktiv: false });
  });
  it("AN : chaque signal actif a un lien ou la raison de son absence ; aucun lien inventé", () => {
    const r = lesenSignalAblauf1221(AN, { profil: "chefin", heute: "2026-12-21" });
    expect(r.aktiv).toBe(true);
    const s = r.stand.signale;
    expect(s.startet + s.meldet + s.jeder + s.ohne).toBe(s.gesamt);
    expect(s.startet + s.meldet).toBeGreaterThan(90);
    for (const x of r.signale) {
      if (x.wirkung === WIRKUNG.startet || x.wirkung === WIRKUNG.meldet) { expect(x.ablauf).toBeTruthy(); expect(x.name).toBeTruthy(); expect(Number.isInteger(x.schritt)).toBe(true); }
      if (x.wirkung === WIRKUNG.ohne) expect(x.grund).toBeTruthy();
    }
  });
  it("Schritt 1 → startet ; Schritt > 1 → meldet ; sans Ablauf → ohne", () => {
    expect(signalLink({ typ: "x", ablauf: "kraftstoff_ablauf_leitstand_entscheidung#1" }).wirkung).toBe(WIRKUNG.startet);
    const s2 = SIGNALE.find((z) => typeof z.ablauf === "string" && /#([2-9])$/.test(z.ablauf));
    if (s2) expect(signalLink(s2).wirkung).toBe(WIRKUNG.meldet);
    expect(signalLink({ typ: "y", ablauf: null, ohneAblauf: "außerhalb der App" })).toMatchObject({ wirkung: WIRKUNG.ohne, grund: "außerhalb der App" });
    expect(signalLink({ typ: "z", ablauf: "gibt_es_nicht#1" })).toMatchObject({ wirkung: WIRKUNG.ohne, grund: "Ablauf nicht im Katalog" });
  });
  it("Ereignisse : seuls les départs du serveur (START_ZIEL) sont reliés", () => {
    const r = lesenSignalAblauf1221(AN);
    const e = Object.fromEntries(r.ereignisse.map((x) => [x.id, x]));
    expect(e.neuer_auftrag).toMatchObject({ wirkung: WIRKUNG.startet, ablauf: "neue_baustelle" });
    expect(e.ln_abgelehnt.wirkung).toBe(WIRKUNG.meldet);
    expect(e.arbeitsunfall.wirkung).toBe(WIRKUNG.ohne);   // le serveur ne démarre rien (n3_ereignis_start_ziel)
  });
});

describe("signalAblauf1221 · dans alleLesen", () => {
  it("AN : lesen.signalAblauf présent ; AUS : absent", async () => {
    const { alleLesen } = await import("../../host/leser.js");
    expect(alleLesen({ karte: { "planspiel:eingestellt_1221": "an" } }, { profil: "chefin", heute: "2026-12-21" }, {}).signalAblauf.aktiv).toBe(true);
    expect(alleLesen({ karte: {} }, { profil: "chefin", heute: "2026-12-21" }, {})).not.toHaveProperty("signalAblauf");
  });
});
