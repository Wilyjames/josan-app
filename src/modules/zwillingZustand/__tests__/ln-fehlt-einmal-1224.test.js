// C4-ABNAHME-3, défaut 2 (24.12.2026) : ouvrir Leistungsnachweise › Postfach faisait passer « LN fehlt » de 4 à 24.
import { describe, it, expect, afterEach } from "vitest";
import { postfachRadarKonstate } from "../assistenten.js";
import { radarEinmal } from "../radarEinmal.js";
import { kurzHash } from "../kurzHash.js";
import { zustandSetzen, zustandStand } from "../zustand.js";
import { ERWARTUNG_STAND as E } from "../../ln/postfach.js";
import { hierSchonDa } from "../../zwillingRegler/verhalten/bandHandlungLn.js";

const e = (sid, stand, k = "w|1") => ({ sid, baustelleKey: k, baustelle: "Musterheim", datum: "2026-12-22", bestaetigt: true, stand });
const server = (l) => l.map((x) => ({ ...x, id: `assistent:ln_postfach_radar:${x.id}`, herkunft: "ln_postfach_radar", quelle: "assistent", offen: true }));
const kompass = (sid) => ({ id: `kompass:ln_fehlt:${sid}`, quelle: "kompass", herkunft: "ln_fehlt", regel: "ln_fehlt", titel: "LN fehlt", daten: { sid, baustelle: "Musterheim" }, offen: true });
const alt = { id: "assistent:ln_postfach_radar:baustelle:x", quelle: "assistent", herkunft: "ln_postfach_radar", regel: "ln_fehlt", titel: "LN fehlt · Musterheim · 2 Schichten", daten: { text: "Bestätigte Schichten ohne LN", anzahl: 2 }, offen: true };
afterEach(() => zustandSetzen(null));

describe("LN fehlt : seulement ce qui manque, une seule fois", () => {
  it("un LN en préparation, attendu, reçu ou excepté ne manque pas", () => {
    for (const st of [E.IN_VORBEREITUNG, E.RUECKLAUF_ERWARTET, E.PRUEFUNG_ERWARTET, E.GEDECKT, E.AUSNAHME, E.ZU_BESTAETIGEN]) expect(postfachRadarKonstate({ gemessen: true, erwartungen: [e("a", st)] }), st).toEqual([]);
    const [k] = postfachRadarKonstate({ gemessen: true, erwartungen: [e("a", E.LN_FEHLT), e("b", E.PRUEFUNG_ERWARTET)] });
    expect(k.titel).toBe("LN fehlt · Musterheim · 1 Schicht"); expect(k.daten).toMatchObject({ anzahl: 1, nr: [kurzHash("a")] }); expect(JSON.stringify(k)).not.toContain('"a"');
  });
  it("la même Schicht dite par le Kompass : une fois ; le reste garde son nombre", () => {
    const r = server(postfachRadarKonstate({ gemessen: true, erwartungen: [e("a", E.LN_FEHLT), e("b", E.LN_FEHLT), e("c", E.LN_FEHLT, "w|2")] }));
    expect(radarEinmal([...r, kompass("a"), kompass("b"), kompass("c")]).map((f) => f.quelle)).toEqual(["kompass", "kompass", "kompass"]);
    const halb = radarEinmal([...r, kompass("a")]); expect(halb.map((f) => [f.titel, f.daten.anzahl])).toEqual([["LN fehlt · Musterheim · 1 Schicht", 1], ["LN fehlt · Musterheim · 1 Schicht", 1], ["LN fehlt", undefined]]);
    expect(radarEinmal([...r, { ...kompass("a"), offen: false }])[0].daten.anzahl).toBe(2);
  });
  it("une ligne écrite par une version d'avant ne se montre plus ; la file sans Radar reste le même tableau", () => {
    zustandSetzen({ fakten: [alt, kompass("a")], ich: ["lnb"] }); expect(zustandStand().fakten).toHaveLength(1); expect(zustandStand().roh).toHaveLength(1);
    const l = [kompass("a")]; expect(radarEinmal(l)).toBe(l); expect(radarEinmal(null)).toBeNull();
  });
  it("aucune demande seule pour un LN que ce navigateur voit déjà", () => {
    const m = (...sids) => ({ gemessen: ["ln_fehlt"], fakten: sids.map((s) => ({ id: `ln_fehlt:${s}`, regel: "ln_fehlt", daten: { sid: s } })) });
    expect(hierSchonDa({ sid: "a" }, m("b"))).toBe(true); expect(hierSchonDa({ sid: "a" }, m())).toBe(true); expect(hierSchonDa({ sid: "a" }, m("a"))).toBe(false);
    expect(hierSchonDa({ sid: "a" }, null)).toBe(false); expect(hierSchonDa({ sid: "a" }, { gemessen: ["ln_fehlt"], fakten: [{ id: "ln_fehlt:gesamt", regel: "ln_fehlt", daten: {} }] })).toBe(false);
  });
});
