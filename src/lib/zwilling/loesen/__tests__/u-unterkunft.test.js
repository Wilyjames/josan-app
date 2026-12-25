// FONCTIONS-1 (25.12.2026) · ein bezahltes, leeres Haus : drei Wege, jeder geht zurück ; die Meldung nennt das Haus nur als Fingerabdruck.
import { describe, expect, it, beforeEach } from "vitest";
import { kurzHash } from "../../../../modules/zwillingZustand/kurzHash.js";
import { gemeintVon, meldungLesen, meldungVergessen } from "../meldung.js";
import { knoepfeFuer } from "../register.js";
import { LOESUNGEN } from "../u-unterkunft.js";
import { ukTueren } from "../u-unterkunft-tueren.js";
beforeEach(() => meldungVergessen());
const H16 = kurzHash("unterkunft:h-1"), D = `haus-leer:${H16}`, ID = `stoerungen:assistent:unterkunft_leerstand:unterkunft:${H16}`, UK = { drole: "unterkunft", name: "Test" };
function haus(m = {}) { const tat = []; return { tat, heute: () => "2026-12-25", lage: async () => ({ haeuser: [{ id: "h-1", name: "Haus Probe" }], vertraege: [{ id: "v-1", unterkunftId: "h-1", von: "2026-01-01", bis: "2027-03-31", betrag: 900, status: "Aktiv", kuendigungsfristTage: 30 }], zuordnungen: [] }), vertraege: async () => ({ beenden: async (...a) => tat.push(["ende", ...a]), wiederOeffnen: async (...a) => tat.push(["auf", ...a]) }), koordination: async () => ({ todoSpeichern: async (t) => { tat.push(["todo", t]); return { id: "t-1" }; } }), ...m }; }
describe("Der Zwilling löst · das leere Haus", () => {
  it("die Meldung bekommt die drei Wege, auch unter « Anderer Grund »", async () => { const d = { id: ID, name: "Leerstand" }; expect(await meldungLesen("anders", [d], { H: {} })).toBe(true); expect(gemeintVon("anders", d)).toMatchObject([{ u: "bett", id: D, von: [ID] }]); const k = knoepfeFuer("anders", [d], UK).knoepfe; expect(k.map((x) => x.id)).toEqual(["leer-kuendigen", "leer-fragen", "leer-mietende"]); expect(k[0].dinge).toEqual([ID]); expect(knoepfeFuer("anders", [d], { drole: "lohn" }).knoepfe.map((x) => x.id)).not.toContain("leer-mietende"); });
  it("die Aufgabe nennt Vertragsende und Frist, keine Miete ; die Frage geht an die Einsatzleitung", async () => { const H = haus(), T = ukTueren(H); for (const l of LOESUNGEN.slice(0, 2)) expect((await T[l.porte](l.args([{ id: D }]), UK)).getan).toEqual([D]); const [a, b] = H.tat.map((x) => x[1]); expect(a).toMatchObject({ besitzerRolle: "verwaltung", titel: "Kündigung prüfen, das Haus steht leer: Haus Probe", beschreibung: "Haus Probe: heute niemand dort. Mietvertrag bis 31.03.2027, Kündigungsfrist 30 Tage." }); expect(JSON.stringify(a)).not.toMatch(/900|€/u); expect(b).toMatchObject({ besitzerRolle: "einsatzleiter" }); });
  it("Mietende : eintragen und zurück ; bewohnt, ohne Vertrag oder ohne Recht : nichts geschrieben, der Grund steht da", async () => {
    const H = haus(), T = ukTueren(H), r = await T.ukMietende({ dinge: [D], bis: "2027-01-31" }, UK); expect(H.tat[0].slice(0, 3)).toEqual(["ende", "v-1", "2027-01-31"]); expect((await T[r.zurueck.porte](r.zurueck.args, UK)).getan).toEqual([D]); expect(H.tat[1].slice(0, 2)).toEqual(["auf", "v-1"]);
    const S = await H.lage(), G = haus({ lage: async () => ({ ...S, zuordnungen: [{ id: "z", unterkunftId: "h-1", maId: "p", name: "Test Anna", von: "2026-12-01", bis: "", geplant: 1, status: "Bestätigt" }] }) }); expect((await ukTueren(G).ukMietende({ dinge: [D], bis: "2027-01-31" }, UK)).text).toMatch(/wohnt wieder/u); expect((await ukTueren(haus({ lage: async () => ({ ...S, vertraege: [] }) })).ukMietende({ dinge: [D], bis: "2027-01-31" }, UK)).text).toMatch(/kein laufender Mietvertrag/u);
    expect((await T.ukMietende({ dinge: [D], bis: "2027-01-31" }, { drole: "lohn" })).getan).toEqual([]); expect((await T.ukMietende({ dinge: [D], bis: "" }, UK)).getan).toEqual([]); expect(G.tat).toEqual([]); expect(H.tat).toHaveLength(2);
  });
  it("Tankgeld prüfen : der Fingerabdruck führt zur Anfrage", async () => { const d = { id: `stoerungen:assistent:kraftstoff:anfrage:${kurzHash("a-7")}` }; await meldungLesen("beleg", [d], { H: { tanken: async () => [{ id: "a-7" }] } }); expect(gemeintVon("beleg", d)).toMatchObject([{ u: "ja", id: "anfrage:a-7" }]); });
  it("LV fast verbraucht : der Fingerabdruck führt zum Projekt, mit Nachtrag prüfen und erfassen", async () => {
    const H = { projekte: async () => [{ id: "pj-1", lose: [{ id: "los-1" }] }, { id: "pj-2", lose: [{ id: "los-2" }] }] }, d = { id: `voraus:assistent:lv_waechter:los:${kurzHash("pj-2:los-2")}:ursache` }, g = { id: `voraus:assistent:lv_waechter:los:${kurzHash("pj-1:gesamt")}:ursache` };
    await meldungLesen("termin", [d, g], { H }); expect(gemeintVon("termin", d)).toMatchObject([{ u: "projekt", id: "kompass:lv_waechter:lv-ursache:pj-2:los-2", von: [d.id] }]); expect(gemeintVon("termin", g)[0].id).toBe("kompass:lv_waechter:lv-ursache:pj-1:gesamt");
    const k = knoepfeFuer("termin", [d], { drole: "chefin" }).knoepfe; expect(k.map((x) => x.id)).toEqual(expect.arrayContaining(["vertrag-nachtrag", "projekt-nachtrag"])); expect(k[0].dinge).toEqual([d.id]);
  });
  it("verschiedene Sachen in einem Fenster : der volle Knopf löst die meisten, seine Alternativen stehen daneben", async () => {
    const tank = { id: `voraus:assistent:kraftstoff:anfrage:${kurzHash("a-8")}` }, haeuser = ["h-1", "h-2", "h-3"].map((x) => ({ id: `voraus:assistent:unterkunft_leerstand:unterkunft:${kurzHash(`unterkunft:${x}`)}` }));
    await meldungLesen("termin", [tank, ...haeuser], { H: { tanken: async () => [{ id: "a-8" }] } }); const k = knoepfeFuer("termin", [tank, ...haeuser], { drole: "chefin" }).knoepfe;
    expect(k.slice(0, 2).map((x) => [x.id, x.n, x.haupt])).toEqual([["leer-kuendigen", 3, true], ["leer-fragen", 3, false]]); expect(k.filter((x) => x.haupt)).toHaveLength(1); expect(k.map((x) => x.id)).toContain("ja-tankgeld-freigeben");
  });
  it("viele verschiedene Meldungen : oben höchstens sechs Knöpfe, auf der Zeile bleiben alle", async () => {
    const A = "voraus:assistent:", haus = { id: `${A}unterkunft_leerstand:unterkunft:${kurzHash("unterkunft:h-1")}` }, tank = { id: `${A}kraftstoff:anfrage:${kurzHash("a-8")}` }, lv = { id: `${A}lv_waechter:los:${kurzHash("p:l")}:ursache` }, mn = { id: `${A}statistik:entscheidung:${kurzHash("e")}`, name: "Maßnahme fällig · Ort · Vorgeschlagen" }, l = [haus, tank, lv, mn], C = { drole: "chefin" };
    await meldungLesen("termin", l, { H: { tanken: async () => [{ id: "a-8" }], projekte: async () => [{ id: "p", lose: [{ id: "l" }] }] } }); const r = knoepfeFuer("termin", l, C); expect(r.knoepfe.length).toBeLessThanOrEqual(6); expect(r.knoepfe.filter((x) => x.haupt)).toHaveLength(1);
    expect(r.zeilen[haus.id].map((x) => x.id)).toEqual(expect.arrayContaining(["leer-kuendigen", "leer-fragen", "leer-mietende"])); expect(r.zeilen[mn.id][0].id).toBe("massnahme-annehmen"); expect(knoepfeFuer("termin", [haus], C).knoepfe.map((x) => x.id)).toContain("leer-mietende");
  });
});
