// Z3 24.12.2026 — die Knöpfe des Zwillings für Abweichung, Unfall und Schulung : wahre Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
const KARTE = {};
vi.mock("../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { MEM, setDemo } = await import("../../../storage.js"), { nichtkonformitaetenRepository: nk } = await import("../../../audit/nichtkonformitaeten.js"), { verwaltungRepository: vw } = await import("../../../../modules/verwaltung/repository.js");
const { ABWEICHUNG, UNFALL, SCHULUNG, qualitaetTueren, unfallFehlt, werWarDa, schulungTag } = await import("../u-qualitaet-tueren.js"), { LOESUNGEN: KNOEPFE } = await import("../u-qualitaet.js"), LOESUNGEN = [...ABWEICHUNG, ...UNFALL, ...SCHULUNG], { berlinTagPlus, berlinTag } = await import("../../../dates.js");
const HEUTE = berlinTag(new Date()), K = { akteur: { name: "Quin Prüfer" }, drole: "teamleiter", heute: HEUTE, nr: "n1" }, l = (id) => LOESUNGEN.find((x) => x.id === id), neu = (ort, titel) => nk.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: ort, bezeichnung: ort }, titel, beschreibung: titel, von: "Quin Prüfer", drole: "qm" }).then((r) => r.nichtkonformitaet);
const eins = async (id) => (await nk.liste()).find((x) => x.id === id);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); });

it("Maßnahmen : genau die gezeigten Zeilen, Frist nach Schwere, zweimal gedrückt bleibt eine, und zurück", async () => {
  const a = await neu("Hanau", "Zaun fehlt"), b = await neu("Kassel", "Helm fehlt"), c = await neu("Fulda", "Schild fehlt"); await nk.bewerten({ id: a.id, schwere: "hoch", wesentlich: true, von: "Q", drole: "teamleiter" });
  const x = l("nk-massnahme"), dinge = [{ id: `abweichung:${a.id}` }, { id: `abweichung:${b.id}` }, { id: "abweichung:weg" }], r = await x.tun(dinge, K); expect(r.getan).toHaveLength(2); expect(r.nicht.map((y) => y[1])).toEqual(["Diese Abweichung steht nicht mehr im Register"]);
  expect((await eins(a.id)).massnahmen[0]).toMatchObject({ verantwortlich: "Einsatzleitung", frist: berlinTagPlus(HEUTE, 3), text: "Zaun fehlt: in Ordnung bringen" }); expect((await eins(b.id)).massnahmen[0].frist).toBe(berlinTagPlus(HEUTE, 7)); expect((await eins(c.id)).massnahmen).toHaveLength(0);
  const zwei = await x.tun(dinge.slice(0, 2), K); expect(zwei.getan).toHaveLength(0); expect(zwei.nicht[0][1]).toContain("schon eine offene Maßnahme");
  const z = await x.zurueck(r.getan, K); expect(z.nicht).toEqual([]); expect((await eins(a.id)).massnahmen.every((m) => m.zurueckgezogenAm)).toBe(true); expect((await x.tun(dinge.slice(0, 1), { ...K, nr: "n2" })).getan).toHaveLength(1);
});
it("Stellungnahme : die Aufsicht jenes Tages, nie ein geratener Name ; Schließen sagt, was fehlt", async () => {
  const a = await neu("Hanau", "Zaun fehlt"), plan = [{ maId: "m1", name: "Max Muster", datum: HEUTE, funktion: "100 SI", baustelle: "Hanau" }, { maId: "m2", name: "Erika Beispiel", datum: HEUTE, funktion: "150 SA", baustelle: "Hanau" }]; const x = l("nk-stellungnahme"), d = [`abweichung:${a.id}`];
  expect((await x.tun(d, { ...K, schichten: [] })).nicht[0][1]).toContain("niemand"); const r = await x.tun(d, { ...K, schichten: plan }); expect(r.nicht).toEqual([]); expect((await eins(a.id)).erklaerungen[0]).toMatchObject({ maId: "m2", name: "Erika Beispiel" });
  expect((await x.tun(d, { ...K, schichten: plan })).nicht[0][1]).toBe("Erika Beispiel ist schon gefragt"); await x.zurueck(r.getan, K); expect((await eins(a.id)).erklaerungen[0].zurueckgezogenAm).toBeTruthy(); expect(werWarDa(a, [])).toBe(null);
  const s = await l("nk-schliessen").tun(d, K); expect(s.getan).toEqual([]); expect(s.nicht[0][1]).toContain("Noch offen: Bewertung fehlt"); expect((await eins(a.id)).abschluss).toBeFalsy();
});
it("Unfall : fehlende Angaben ohne ein Wort zur Verletzung ; bearbeitet nie an der BG-Anzeige vorbei", async () => {
  const U = [{ id: "u1", ma_id: "m1", ma_name: "Max Muster", unfall_am: new Date().toISOString(), baustelle: "Hanau", hergang: "gestolpert", koerperteil: "Knie", arbeitsunfaehig: false }, { id: "u2", ma_id: "m2", ma_name: "Erika Beispiel", unfall_am: new Date().toISOString(), baustelle: "Kassel", hergang: "x", koerperteil: "Hand", zeuge: "keiner", foto_datei: "f", arbeitsunfaehig: true }];
  const G = [], weg = [], fertig = [], k = { ...K, ub: { verbandbuch: async () => U, bearbeiten: async (id) => fertig.push(id) }, glocke: { sende: async (n) => G.push(n), zurueckziehen: async (id) => weg.push(id) } }, d = [{ id: "unfall:u1" }, { id: "unfall:u2" }];
  const r = await l("unfall-angaben").tun(d, k); expect(G).toHaveLength(1); expect(G[0].an).toBe("ma:m1"); expect(JSON.stringify(G)).not.toMatch(/Knie|gestolpert|Hand/); expect(G[0].text).toContain("Zeuge"); expect(r.nicht[0][1]).toContain("liegen vor"); await l("unfall-angaben").zurueck(r.getan, k); expect(weg).toEqual(["unfall-angaben:u1"]);
  const f = await l("unfall-fertig").tun(d, k); expect(fertig).toEqual(["u1"]); expect(f.nicht[0][1]).toContain("BG-Unfallanzeige"); expect(unfallFehlt(U[1])).toEqual([]);
});
it("Schulung : ein freier Werktag, kein zweiter Termin, und zurück", async () => {
  const s = await vw.schulungSpeichern({ mitarbeiterId: "m1", thema: "Erste Hilfe", von: berlinTagPlus(HEUTE, -300), bis: berlinTagPlus(HEUTE, -300), ablaufAm: berlinTagPlus(HEUTE, 5) }); const x = l("schulung-termin"), voll = [0, 1, 2, 3].map((i) => ({ maId: "m1", name: "Max Muster", datum: berlinTagPlus(HEUTE, 7 + i) })), k = { ...K, drole: "verwaltung", akteur: "Eva Probe", mitarbeiter: [{ id: "m1", name: "Max Muster" }], schichten: voll };
  const tag = schulungTag("m1", "Max Muster", voll, HEUTE); expect(voll.map((v) => v.datum)).not.toContain(tag); expect([0, 6]).not.toContain(new Date(`${tag}T12:00:00Z`).getUTCDay());
  const r = await x.tun([{ id: `schulung:${s.id}` }], k); expect(r.nicht).toEqual([]); expect((await vw.uebersicht()).schulungen.filter((y) => y.thema === "Erste Hilfe").map((y) => y.von)).toContain(tag); expect((await x.tun([{ id: `schulung:${s.id}` }], k)).nicht[0][1]).toContain("steht schon"); await x.zurueck(r.getan, k); expect((await vw.uebersicht()).schulungen).toHaveLength(1);
});
it("jeder Knopf sagt seine Wirkung mit der Zahl, hat seine Tat ; genau einer ist der erste je Ursache", () => {
  for (const x of KNOEPFE) { expect(x.knopf(1)).toBeTruthy(); if (!x.nurEinzeln) expect(x.knopf(6)).toContain("6"); expect(x.wirkung(6)).toBeTruthy(); expect(l(x.id).recht).toBe(x.recht[0]); expect(l(x.id).fertig(2)).toContain("2"); }
  expect(KNOEPFE.map((x) => x.id).sort()).toEqual(LOESUNGEN.map((x) => x.id).sort()); for (const u of ["abweichung", "unfall", "nachweis"]) expect(KNOEPFE.filter((x) => x.ursache === u && x.haupt)).toHaveLength(1);
});
it("die Tür : die gezeigten Kennungen, das Recht zuerst, der Rückweg als reine Daten ; auch über die Glocke", async () => {
  const a = await neu("Hanau", "Zaun fehlt"), b = await neu("Kassel", "Helm fehlt"), T = qualitaetTueren({ schichten: async () => [], mitarbeiter: async () => [] }), x = KNOEPFE.find((y) => y.id === "nk-massnahme"), wer = { drole: "qm", name: "Quin Prüfer" };
  expect(x.passt({ id: `nk-bewerten:${b.id}:qm` })).toBe(true); const args = x.args([{ id: `abweichung:${a.id}` }, { id: `nk-bewerten:${b.id}:qm` }]); expect((await T[x.porte](args, { drole: "fuhrpark" })).text).toContain("darf das nicht"); expect((await eins(a.id)).massnahmen).toHaveLength(0);
  const r = await T[x.porte](args, wer); expect(r.getan).toEqual(args.dinge); expect(r.nicht).toEqual([]); expect(r.text).toMatch(/^2 Maßnahmen festgelegt, \d\d:\d\d$/u); expect(JSON.parse(JSON.stringify(r.zurueck))).toEqual(r.zurueck);
  const z = await T[r.zurueck.porte](r.zurueck.args, wer); expect(z.getan).toEqual(args.dinge); expect(z.text).toMatch(/^Zurückgenommen/u); expect((await eins(b.id)).massnahmen[0].zurueckgezogenAm).toBeTruthy();
  const s = await T.qualitaetTun({ loesung: "nk-schliessen", dinge: [`abweichung:${a.id}`] }, wer); expect(s.getan).toEqual([]); expect(s.text).toContain("darf das nicht");
});
it("über Register und Druck : jeder Dienst sieht seinen vollen Knopf, eine eigene Maßnahme geht mit Wort, Dienst und Frist, und zurück", async () => {
  const { knoepfeFuer } = await import("../register.js"), { ausfuehren, zuruecknehmen } = await import("../ausfuehren.js"), a = await neu("Hanau", "Zaun fehlt"), dinge = [{ id: `abweichung:${a.id}`, name: "Zaun fehlt" }], wer = { drole: "qm", name: "Quin Prüfer", jetzt: new Date() };
  const k = knoepfeFuer("abweichung", dinge, wer); expect(k.knoepfe[0]).toMatchObject({ id: "nk-massnahme", haupt: true, knopf: "Maßnahme festlegen" }); const e = k.zeilen[dinge[0].id].find((x) => x.id === "nk-massnahme-eigene").eingabe; expect(e.map((x) => x.art)).toEqual(["text", "wahl", "tag"]); expect(e[0].vor).toBe("Zaun fehlt: in Ordnung bringen");
  expect(knoepfeFuer("abweichung", dinge, { drole: "fuhrpark" }).knoepfe.map((x) => x.id)).toEqual(["aufgabe-abweichung"]); expect(knoepfeFuer("unfall", [{ id: "unfall:u1" }], { drole: "verwaltung" }).knoepfe[0].id).toBe("unfall-angaben"); expect(knoepfeFuer("nachweis", [{ id: "schulung:s1" }], { drole: "verwaltung" }).knoepfe.map((x) => x.id)).toContain("schulung-termin");
  const r = await ausfuehren({ ursache: "abweichung", loesung: "nk-massnahme-eigene", dinge, eingabe: { text: "Neuer Zaun", wer: "Materialwirtschaft", frist: berlinTagPlus(HEUTE, 2) }, wer }); expect(r).toMatchObject({ ok: true, getan: [dinge[0].id], nicht: [] }); expect((await eins(a.id)).massnahmen[0]).toMatchObject({ text: "Neuer Zaun", verantwortlich: "Materialwirtschaft", frist: berlinTagPlus(HEUTE, 2) });
  expect((await zuruecknehmen(r.zurueck, r.getan, wer)).ok).toBe(true); expect((await eins(a.id)).massnahmen[0].zurueckgezogenAm).toBeTruthy();
});
it("Frist und Abschließen stehen nur da, wo der Druck etwas ausrichtet", async () => {
  const a = await neu("Hanau", "Zaun fehlt"), b = await neu("Kassel", "Helm fehlt"), T = qualitaetTueren(), d = [`abweichung:${a.id}`, `abweichung:${b.id}`, "abweichung:weg"];
  expect(await T.qualitaetFristKann({ dinge: d })).toEqual([]); expect(await T.qualitaetSchliessenKann({ dinge: d })).toEqual([]);
  await l("nk-massnahme").tun([{ id: d[0] }], K); expect(await T.qualitaetFristKann({ dinge: d })).toEqual([d[0]]);
  expect(await qualitaetTueren({ nk: { liste: async () => null } }).qualitaetFristKann({ dinge: d })).toBe(null);
});
