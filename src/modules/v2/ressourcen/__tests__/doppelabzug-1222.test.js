// §7.8 « Éviter le double retrait » pour l'ARTICLE déjà sorti — fix:v2_material_doppelabzug_1222 (C2-KONZEPT-RESTE, 22.12.2026).
// Les pièces déjà sorties sur la Baustelle A sont la PREUVE de la ligne du plan de A : elles ne quittent pas le Lager deux fois.
// Chemin réel : materialAusApp avec `artikelStand` et `materialVerlauf` du module Material. Données fictives.
import { describe, it, expect, afterEach } from "vitest";
import { materialPruefen } from "../material.js";
import { materialAusApp } from "../lesen/materialLesen.js";
import { reservierungenAbziehen, V2_DOPPELABZUG_1222, ABGLEICH_TEXT } from "../doppelabzug1222.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { artikelStand, materialVerlauf } from "../../../material/logic.js";

const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [V2_DOPPELABZUG_1222]: wert }));
afterEach(() => schalterLeserSetzen(null));

const kasten = (name, menge) => ({ titles: Array(7).fill(name), days: Array.from({ length: 7 }, () => ({ status: "" })), mat: [{ tag: 1, name: "Funkgerät", artikelId: "f", menge }] });
const app = ({ bestand = 4, draussen = 2, plan = 2, ort = "Baustelle A" } = {}) => materialAusApp({
  inventar: [{ id: "f", name: "Funkgerät", bestand }],
  bewegungen: draussen ? [{ id: "b1", artikelId: "f", typ: "ausgabe", baustelle: ort, menge: draussen }] : [],
  weeks: [{ tag: "KW 51", monday: "2026-12-14", blocks: [kasten("Baustelle A", plan)] }],
}, { artikelStand, materialVerlauf });
const fuerB = (m, menge) => materialPruefen({ bedarfe: [{ engagementId: "B", baustelle: "Baustelle B", segment: m.reservierungen[0].segment, posten: [{ name: "Funkgerät", menge }] }], ...m });
const codes = (r) => r.verdikte[0].gruende.map((g) => g.code);

describe("§7.8 · article déjà sorti : pas de double retrait", () => {
  it("AN : 4 pièces, 2 sorties sur A et prévues pour A → B en a 2 (elles sont au Lager)", () => {
    karte("an");
    const r = fuerB(app(), 2);
    expect(r.verdikte[0].zustand).toBe("bereit");
    expect(r.zuteilungen).toEqual([expect.objectContaining({ engagementId: "B", rolle: "menge:2" })]);
  });
  it("AUS, absente ou autre valeur : le calcul d'avant (« 0 frei »), à l'octet entre eux", () => {
    const sorties = [undefined, "aus", "AN", true].map((w) => { karte(w); return JSON.stringify(fuerB(app(), 2)); });
    expect(new Set(sorties).size).toBe(1);
    expect(sorties[0]).toContain("0 frei");
    expect(sorties[0]).not.toContain("MAT_ABGLEICH");
  });
  it("AN : seul ce qui n'est PAS encore sorti quitte le Lager (plan A : 3, sorti 2 → 1 au Lager pour A, 1 reste)", () => {
    karte("an");
    expect(fuerB(app({ plan: 3 }), 1).verdikte[0].zustand).toBe("bereit");
    const zwei = fuerB(app({ plan: 3 }), 2).verdikte[0];
    expect(zwei.positionen[0].fehlt).toBe(1);
  });
  it("AN : rien de sorti → même résultat qu'AUS (la réservation prend le Lager)", () => {
    karte("an"); const an = JSON.stringify(fuerB(app({ draussen: 0 }), 3));
    karte("aus"); expect(an).toBe(JSON.stringify(fuerB(app({ draussen: 0 }), 3)));
  });
  it("AN : les pièces sorties sur A et prises par le plan de A ne servent pas une deuxième demande sur A", () => {
    karte("an");
    const m = app({ bestand: 2 });
    const r = materialPruefen({ bedarfe: [{ engagementId: "A2", baustelle: "Baustelle A", segment: m.reservierungen[0].segment, posten: [{ name: "Funkgerät", menge: 2 }] }], ...m });
    expect(r.verdikte[0].positionen[0].fehlt).toBe(2);
  });
  it("AN : sortie sur une AUTRE Baustelle que le plan → pas une preuve, le Lager est bien réservé", () => {
    karte("an");
    expect(fuerB(app({ ort: "Baustelle C" }), 2).verdikte[0].positionen[0].fehlt).toBe(2);
  });
  it("AN : réservation sans Baustelle, pièces dehors → rapprochement demandé, jamais « nicht möglich » ni « bereit »", () => {
    karte("an");
    const m = app({ bestand: 4 }); m.reservierungen[0].baustelle = "—";
    const r = fuerB(m, 2);
    expect(r.verdikte[0].zustand).toBe("zu_bestaetigen");
    expect(codes(r)).toContain("MAT_ABGLEICH");
    expect(r.verdikte[0].gruende.map((g) => g.text).join(" ")).toContain(ABGLEICH_TEXT);
  });
  it("la règle seule : plusieurs réservations se partagent les pièces sur place, le Lager ne descend jamais sous 0", () => {
    const vorOrt = new Map([["a", 3]]);
    expect(reservierungenAbziehen({ lager: 1, vorOrt, reservierungen: [{ baustelle: "A", menge: 2 }, { baustelle: " a ", menge: 2 }, { baustelle: "A", menge: 5 }] })).toEqual({ lager: 0, offen: 0 });
    expect(vorOrt.get("a")).toBe(0);
    expect(reservierungenAbziehen({ lager: 5, vorOrt: new Map(), reservierungen: [{ baustelle: "", menge: 2 }] })).toEqual({ lager: 3, offen: 0 });
  });
});
