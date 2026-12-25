// « Vom Ziel zum Plan » : la page montre chaque pas comme l'app l'a relu, et le reprend par le même chemin que la feuille.
import { describe, expect, it, vi } from "vitest";
import { antwort, wahlLesen } from "../vertrag.js";
import { darfPlanen, PLANT_NUR } from "../../rechte/planspielRechte.js";
import { mitEinemJa, schritteFuer, zurueckVonDerSeite } from "../rueckweg.js";

const pas = (id, stand, mehr = {}) => ({ id, satz: `Satz ${id}`, titel: `Titel ${id}`, stand, grund: "", zurueck: { moeglich: true }, ergebnis: { merk: { a: 1 } }, ...mehr });
const roh = { kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf: "r1", titel: "Ziel", schichten: [{ id: "21.12-27.12.26|1|4", bau: "Muster", personen: [{ name: "Ida Muster", funktion: "200" }] }] };

describe("le message", () => {
  it("`kurz` et `frist` passent, seulement ensemble ; sans eux le message d'hier", () => {
    expect(wahlLesen({ ...roh, kurz: true, frist: 29970120 }).wahl).toMatchObject({ kurz: true, frist: 29970120 });
    const w = wahlLesen({ ...roh, frist: 5 }).wahl; expect("kurz" in w || "frist" in w).toBe(false);
    expect(wahlLesen({ ...roh, kurz: "ja" }).wahl.kurz).toBeUndefined();
    expect(wahlLesen({ ...roh, schichten: [], kurz: true, nurSenden: ["21.12-27.12.26", 7, "|"] }).wahl.nurSenden).toEqual(["21.12-27.12.26"]); expect(wahlLesen({ ...roh, schichten: [], nurSenden: ["21.12-27.12.26"] }).ok).toBe(false);
    expect("schritte" in antwort("r1", "zu", "x")).toBe(false);
  });
});

describe("les pas pour la page", () => {
  it("« erledigt » vient du résultat relu ; ce qui reste à la main est nommé", () => {
    expect(schritteFuer({ schritte: [pas("f1", "erledigt"), pas("f2", "gesperrt", { grund: "Kein Recht" })] }, [{ text: "Von Hand", grund: "Weg" }])).toEqual([
      { id: "f1", text: "Satz f1", stand: "erledigt", grund: "", zurueck: true }, { id: "f2", text: "Satz f2", stand: "gesperrt", grund: "Kein Recht", zurueck: false }, { id: "hand0", text: "Von Hand", stand: "von_hand", grund: "Weg", zurueck: false }]);
    expect(schritteFuer(null)).toEqual([]);
  });
});

describe("le retour demandé par la page", () => {
  const fall = async (opt, d = { ruf: "r1" }) => { const sag = vi.fn(); await zurueckVonDerSeite(d, sag, { darf: () => true, recht: async () => "", letzte: new Map([["r1", { erg: { schritte: [] }, porten: {}, selbst: [] }]]), ...opt }); return sag.mock.calls.map((c) => c[0]); };
  it("inconnu, sans droit ou droit retiré entre-temps : rien n'est fait, la raison est dite", async () => {
    expect((await fall({}, { ruf: "autre" }))[0]).toMatchObject({ stand: "zurueckfehlt", ruf: "autre" });
    expect((await fall({ darf: () => false }))[0]).toMatchObject({ stand: "zurueckfehlt" });
    expect((await fall({ recht: async () => "Nicht erlaubt" }))[0]).toMatchObject({ stand: "zurueckfehlt", satz: "Nicht erlaubt" });
  });
  it("chaque métier reprend le plan (Chef, 25.12. 14:56) ; un appelant sans droit reçoit la phrase ; une Aufgabe seule se reprend par qui l'a donnée", async () => {
    const mit = (art) => new Map([["r1", { erg: { schritte: [{ art }] }, porten: {}, selbst: [] }]]);
    expect((await fall({ plant: () => false, letzte: mit("plan.besetzen") }))[0]).toMatchObject({ stand: "zurueckfehlt", satz: PLANT_NUR });
    expect((await fall({ plant: () => false, recht: async () => "weiter", letzte: mit("aufgabe.zuweisen") }))[0].satz).toBe("weiter");
    const an = () => true; expect(["master", "einsatzleiter", "chefin", "fuhrpark"].map((p) => darfPlanen(p, an))).toEqual([true, true, true, true]); expect(darfPlanen("chefin", () => false)).toBe(true);
  });
  it("deux appuis rapprochés : un seul retour part", async () => {
    expect(await fall({ letzte: new Map([["r1", { laeuft: true, erg: { schritte: [] }, porten: {} }]]) })).toEqual([]);
  });
});

describe("un seul Ja", () => {
  it("« Plan senden » reçoit sa confirmation de la liste, tout le reste passe tel quel", async () => {
    const senden = vi.fn(async (a) => a.bestaetigen()), p = mitEinemJa({ darf: 7, senden: async () => ({ lage: 3, senden }) }), s = await p.senden();
    expect(p).toMatchObject({ darf: 7, einJa: true }); expect(s.lage).toBe(3); expect(await s.senden({ week: 1 })).toBe(true); expect(senden).toHaveBeenCalledWith(expect.objectContaining({ week: 1 }));
  });
});
