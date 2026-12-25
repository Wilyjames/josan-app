// JUMEAU-2 (25.12.2026) · Un dossier pour chaque problème : déjà résolu, sans bouton qui dit non, Frist seulement si elle est lue, tous les mêmes d'un coup avec ce qui reste.
import { afterEach, describe, expect, it, vi } from "vitest";
import { alleLoesungen, loesungenSetzen } from "../loesen/register.js";
import { tuerenSetzen } from "../loesen/ausfuehren.js";
import { bilanz, dossierNachDruck, fristSatz, fristVon, gleicheZusammen, mitTagImNamen, problemDossier } from "../problemDossier1225.js";
import { dossierLoesen, dossierStand } from "../dossier1225.js";
import { NUR_VORSCHLAG } from "../loesen/u-verwaltung.js";
import { NUR_VORSCHLAG_ROLLEN } from "../../../modules/koordination/logic.js";
import { darf } from "../loesen/register.js";
import { qualitaetTueren } from "../loesen/u-qualitaet-tueren.js";

const echt = alleLoesungen(); afterEach(() => { loesungenSetzen(echt); tuerenSetzen(null); });
const W = { drole: "chefin", name: "Test", id: "k1", schreibRechte: null, jetzt: new Date("2026-12-25T08:00:00Z") }, LEER = { fahrzeuge: async () => new Map(), abweichungen: async () => new Map() };
// die sechs Arten des Auftrags, mit der Kennung, die ihre Zeile trägt
const SECHS = [["beleg", "anfrage:a1"], ["ln", "ln:2026-12-21:0-1"], ["bett", "bedarf:m1:Hanau"], ["fahrzeug", "fahrzeug:f1", "TÜV endet in 5 Tagen"], ["lohn", "kompass:lohn_ist_abweichung:alle"], ["abweichung", "abweichung:NK-20261201-001"]];

describe("ein Dossier für jedes Problem", () => {
  it.each(SECHS)("%s : offen, mit seinen Wegen, der beste zuerst, und derselbe Knopf im Register", async (ursache, id, grund) => {
    tuerenSetzen({}); const d = await problemDossier({ ursache, dinge: [{ id, name: "Sache", ...(grund ? { grund } : {}), von: "07:00" }] }, { wer: W, haus: LEER });
    expect(d.art).toBe(ursache); expect(d.titel).toBe("Sache"); expect(d.loesungen.length).toBeGreaterThan(0); expect(d.loesungen.length).toBeLessThanOrEqual(3); expect(d.loesungen.map((x) => x.beste)).toEqual(d.loesungen.map((_x, i) => i === 0));
    expect(d.dinge[0].von).toBe("07:00"); expect(d.frist).toBe(null); expect(dossierLoesen(d)).toMatchObject({ ursache, dinge: [{ id }] });
  });
  it("ein Knopf, der hier nur nein sagen kann, ist nicht im Dossier ; ein anderer Weg ist dann der beste", async () => {
    const B = { ursache: "beleg", recht: null, einzeln: true, knopf: (n) => `x${n}`, wirkung: () => "w", porte: "p" }; loesungenSetzen([{ ...B, id: "beleg-a", haupt: true, kann: "k" }, { ...B, id: "beleg-b" }]); tuerenSetzen({ k: async () => [] });
    const d = await problemDossier({ ursache: "beleg", dinge: [{ id: "anfrage:1" }, { id: "anfrage:2" }] }, { wer: W, haus: LEER }); expect(d.loesungen[0]).toMatchObject({ id: "beleg-b", knopf: "x2", beste: true }); expect(d.loesungen.some((x) => x.id === "beleg-a")).toBe(false); expect(d.titel).toBe("2 Tankbelege");
  });
  it("keine Sache, kein Profil, unbekannte Ursache : kein Dossier", async () => { expect(await problemDossier({ ursache: "beleg", dinge: [] }, { wer: W })).toBe(null); expect(await problemDossier({ ursache: "beleg", dinge: ["anfrage:1"] }, { wer: { drole: null } })).toBe(null); tuerenSetzen({}); expect(await problemDossier({ ursache: "gibtsnicht", dinge: ["x:1"] }, { wer: W, haus: LEER })).toBe(null); });
});

describe("die Frist kommt aus echten Daten oder gar nicht", () => {
  const H = { fahrzeuge: async () => new Map([["fahrzeug:f1", { am: "2026-12-30", warum: "Bis dahin gilt der TÜV" }], ["fahrzeug:f2", { am: "2026-12-01", warum: "x" }]]), abweichungen: async () => { throw new Error("weg"); } };
  it("die nächste vor uns, nie eine vergangene, nie eine geratene", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await fristVon("fahrzeug", [{ id: "fahrzeug:f1" }, { id: "fahrzeug:f2" }], "2026-12-25", H)).toEqual({ am: "2026-12-30", warum: "Bis dahin gilt der TÜV" }); expect(await fristVon("fahrzeug", [{ id: "fahrzeug:f2" }], "2026-12-25", H)).toBe(null); expect(await fristVon("abweichung", [{ id: "abweichung:NK-1" }], "2026-12-25", H)).toBe(null);
    expect(await fristVon("person", [{ id: "schicht:2026-12-21:0-6", tag: "2026-12-28" }, { id: "schicht:2026-12-21:1-6", tag: "2026-12-27" }], "2026-12-25", H)).toMatchObject({ am: "2026-12-27" }); expect(await fristVon("beleg", [{ id: "anfrage:1", tag: "2026-12-28" }], "2026-12-25", H)).toBe(null); expect(await fristVon("fahrzeug", [{ id: "schein:a", tag: "2027-01-06" }], "2026-12-25", H)).toBe(null); expect(await fristVon("ln", [{ id: "schicht:2026-12-21:0-6", tag: "2026-12-27" }], "2026-12-25", H)).toBe(null);
    expect(fristSatz({ am: "2026-12-30", warum: "Bis dahin gilt der TÜV" })).toBe("Zeit bis 30.12.2026. Bis dahin gilt der TÜV."); expect(fristSatz(null)).toBe("");
  });
});

describe("alle gleichen auf einmal", () => {
  it("dieselbe Ursache wird ein Paket, jede Sache einmal, was abgewählt ist bleibt draußen", () => {
    const l = [{ ursache: "beleg", dinge: [{ id: "anfrage:1" }, { id: "anfrage:2" }] }, { art: "beleg", dinge: [{ id: "anfrage:2" }, { id: "anfrage:3" }, { id: "anfrage:4", gewaehlt: false }] }, { ursache: "ln", dinge: [{ id: "ln:1" }] }];
    const r = gleicheZusammen(l, "beleg"); expect(r.dinge.map((d) => d.id)).toEqual(["anfrage:1", "anfrage:2", "anfrage:3"]); expect(r.aus).toBe(2); expect(gleicheZusammen(l, "ln")).toBe(null);
  });
  it("« 17 erinnert, 2 ohne Konto » : gezählt, mit Grund, und nie « erledigt »", () => {
    const getan = Array.from({ length: 17 }, (_x, i) => `a${i}`), r = bilanz({ getan, worte: Object.fromEntries(getan.map((x) => [x, "erinnert"])), nicht: [["b1", "Diese Anfrage hat keine Person mit Konto."], ["b2", "Diese Person hat keinen Zugang zur App."]] });
    expect(r.satz).toBe("17 erinnert, 2 ohne Konto"); expect(r.offen.map((o) => o.dinge)).toEqual([["b1"], ["b2"]]); expect(bilanz({ getan: ["a"], nicht: [["b", "Etwas anderes"]] }).satz).toBe("1 gemacht, 1 offen"); expect(bilanz(null)).toEqual({ satz: "", offen: [] });
  });
  it("der Druck schreibt « eingetragen » ins Dossier, nie « geprüft »", async () => { tuerenSetzen({}); const d = await problemDossier({ ursache: "beleg", dinge: ["anfrage:1", "anfrage:2"] }, { wer: W, haus: LEER }), n = dossierNachDruck(d, { getan: ["anfrage:1", "fremd"] }); expect(n.beweis.map((b) => [b.ding, b.stand])).toEqual([["anfrage:1", "eingetragen"]]); expect(dossierStand(n)).toBe("unterwegs"); });
});

describe("ein Knopf, der nur nein sagt, steht nicht da", () => {
  it("der QM schlägt vor und weist nicht zu ; dieselbe Liste wie die Koordination", () => { expect([...NUR_VORSCHLAG]).toEqual([...NUR_VORSCHLAG_ROLLEN]); const l = echt.filter((x) => /-ersatz$/.test(x.id) && x.porte && /ntrag|rsatz/i.test(x.porte) && x.darf); expect(l.length).toBeGreaterThan(0); for (const x of l) { expect(darf(x, { drole: "qm" })).toBe(false); expect(darf(x, { drole: "chefin" })).toBe(true); } });
  it("« 7 Tage mehr » nur mit einer offenen Maßnahme ; nicht gelesen : bleibt", async () => {
    const N = [{ id: "NK-20261201-001", massnahmen: [{ id: "1" }] }, { id: "NK-20261201-002", massnahmen: [{ id: "1", gemeldetAm: "x" }] }, { id: "NK-20261201-003", massnahmen: [{ id: "1" }], abschluss: {} }], ids = N.map((n) => `abweichung:${n.id}`);
    expect(await qualitaetTueren({ nk: { liste: async () => N } }).qualitaetFristKann({ dinge: ids })).toEqual([ids[0]]); expect(await qualitaetTueren({ nk: { liste: async () => { throw new Error("x"); } } }).qualitaetFristKann({ dinge: ids })).toBe(null);
    expect(await qualitaetTueren({ nk: { liste: async () => N } }).qualitaetSchliessenKann({ dinge: ids })).toEqual([]);
  });
});

describe("Drei Zeilen mit demselben Namen", () => {
  it("jede nennt ihren Tag ; ein einziger Name bleibt, wie er ist ; ohne Tag in der Nummer : nichts erfunden", () => {
    expect(mitTagImNamen([{ id: "ln:2026-12-21:0-0", name: "Beispielhausen Bf" }, { id: "ln:2026-12-21:1-0", name: "Testdorf BÜ" }, { id: "ln:2026-12-21:1-2", name: "Testdorf BÜ" }]).map((d) => [d.name, d.tag])).toEqual([["Beispielhausen Bf", "2026-12-21"], ["Testdorf BÜ, Mo 21.12.", "2026-12-21"], ["Testdorf BÜ, Mi 23.12.", "2026-12-23"]]);
    expect(mitTagImNamen([{ id: "projekt:1", name: "A" }, { id: "projekt:2", name: "A" }])).toEqual([{ id: "projekt:1", name: "A" }, { id: "projekt:2", name: "A" }]);
  });
  it("die Frist einer Schicht steht schon in ihrer Nummer", async () => { expect(await fristVon("person", [{ id: "schicht:2026-12-28:0-1" }], "2026-12-25")).toEqual({ am: "2026-12-29", warum: "An dem Tag beginnt die Arbeit" }); });
});
