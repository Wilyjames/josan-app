// FONCTIONS-1 (25.12.2026) · eine Meldung bekommt die Knöpfe ihrer Sache ; der Druck handelt auf die Sache, die Seite hört wieder ihre Meldung.
import { afterEach, describe, expect, it } from "vitest";
import { alleLoesungen, knoepfeFuer, loesungenSetzen } from "../register.js";
import { ausfuehren, tuerenSetzen, wissenLesen, zuruecknehmen } from "../ausfuehren.js";
import { gemeintVon, meldungLesen, meldungVergessen } from "../meldung.js";
import { emptyBlock } from "../../../woche.js";
const echt = alleLoesungen(); afterEach(() => { loesungenSetzen(echt); tuerenSetzen(null); meldungVergessen(); });
const W = { drole: "chefin", name: "Test", jetzt: new Date("2026-12-25T10:00:00Z") }, K = "stoerungen:kompass:", ids = (u, d, drole = "chefin") => knoepfeFuer(u, [d], { drole }).knoepfe.map((x) => x.id), nurAufgabe = (l) => l.every((x) => /^aufgabe-/.test(x));
describe("Der Zwilling löst · die Meldung und ihre Sache", () => {
  it("jede Meldung, deren Kennung die Sache nennt, hat mehr als die Aufgabe ; die Seite bekommt ihre eigene Kennung zurück", () => {
    for (const [u, id, name, grund] of [["fahrzeug", `${K}fahrzeug_tuev_laeuft_ab:f-2`, "TÜV eines Fahrzeugs ist abgelaufen", "Kein neues Datum."], ["termin", "voraus:kompass:fahrzeug_tuev_laeuft_ab:f-3", "TÜV eines Fahrzeugs läuft ab", "in 7 Tagen"], ["termin", "voraus:kompass:fuehrerschein_laeuft_ab:fs|p-1", "Führerschein", "in 12 Tagen"], ["lager", `${K}bestand_niedrig:m-3`, "Bestand niedrig", "unter der Mindestmenge"],
      ["abweichung", `${K}nk_bewertung_offen:nk-1`, "Nichtkonformität", "x"], ["abweichung", "stoerungen:schirm:nk:nk-1", "Nichtkonformität offen", "x"], ["fahrzeug", "stoerungen:schirm:fahrzeug:f-5:werkstatt", "Fahrzeug in der Werkstatt: X", "steht nicht bereit"], ["pruefen", `${K}ma_nicht_planbar:gesamt`, "Nachweis fehlt für einen Einsatz", "abgelaufen"],
      ["pruefen", "ln:2026-12-21:1-2", "Ort", "Leistungsnachweis eingereicht, noch nicht geprüft."], ["zusage", "bestaetigung:p-1", "Bestätigung", "4 Schichten noch nicht bestätigt"], ["nachweis", "ohne-sakra:2026-12-21:2-3", "Ort", "Nachweis gilt nicht: X"]]) {
      const r = knoepfeFuer(u, [{ id, name, grund }], { drole: "chefin" }); expect(nurAufgabe(r.knoepfe.map((x) => x.id)), id).toBe(false); expect(r.knoepfe[0].haupt, id).toBe(true); expect(r.knoepfe[0].dinge, id).toEqual([id]); expect(Object.keys(r.zeilen)).toEqual([id]);
    }
  });
  it("hat eine Meldung eigene Knöpfe, bleiben es ihre ; eine unbekannte bekommt nur die Aufgabe", () => {
    expect(ids("rechnung", { id: `${K}rechnung_fehlt:aelter|ort` })[0]).toBe("rechnung-loesen"); expect(ids("anders", { id: `${K}gibt_es_nicht:1`, name: "x" }).every((x) => /^aufgabe-/.test(x))).toBe(true); expect(gemeintVon("lager", { id: `${K}bestand_niedrig` })).toEqual([]);
  });
  it("der Druck geht an die Sache, einmal, auch wenn Zeile und Meldung sie nennen ; beide sind getan ; und zurück", async () => {
    const ruf = [], B = { recht: null, einzeln: true, knopf: (n) => `x${n}`, wirkung: () => "w" }; loesungenSetzen([{ ...B, id: "bestand-a", ursache: "bestand", haupt: true, porte: "p" }]);
    tuerenSetzen({ p: async (a) => { ruf.push(a.dinge); return { getan: ["artikel:m-1"], nicht: [["artikel:m-2", "Nein."]], text: "Bestellt", zurueck: { porte: "z", args: { dinge: ["artikel:m-1"] } } }; }, z: async (a) => ({ getan: a.dinge, nicht: [], text: "Zurück" }) });
    const D = [`${K}bestand_niedrig:m-1`, "stoerungen:kompass:bestand_niedrig:m-2", "voraus:kompass:bestand_niedrig:m-1"].map((id) => ({ id })); expect(knoepfeFuer("lager", D, W).knoepfe[0]).toMatchObject({ knopf: "x2", dinge: [D[0].id, D[2].id, D[1].id] });
    const r = await ausfuehren({ ursache: "lager", loesung: "bestand-a", dinge: D, wer: W }); expect(ruf).toEqual([["artikel:m-1", "artikel:m-2"]]); expect(r.ok).toBe(true); expect(r.getan).toEqual([D[0].id, D[2].id]); expect(r.nicht).toEqual([[D[1].id, "Nein."]]);
    const z = await zuruecknehmen(r.zurueck, r.getan, W); expect(z.ok).toBe(true); expect(z.getan).toEqual(r.getan);
  });
  it("was erst eine Lesung sagt : Belege, Tankanfragen, Panne, Nachweis je Datei, Tag der Person ; nicht gelesen heißt nichts", async () => {
    const b = { ...emptyBlock(), titles: Array(7).fill("Test Nord") }; b.days = b.days.map((d, i) => ({ ...d, sid: `S-${i}`, uhrzeit: "07:00-15:00" })); b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < 2 ? "100 SI" : "", gemeldet: d < 2 ? "Test Anna" : "", abgerechnet: "", auto: "" })) }];
    const H = { wochen: async () => [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21).toISOString(), blocks: [null, b] }], ln: async () => ({ "21.12-27.12.26|1|2": { fileId: "F-9" } }), fuhrpark: async () => ({ ereignisse: [{ id: "e-1", fahrzeugId: "f-4" }] }), tanken: async () => [{ id: "a-1", status: "eingereicht", schichtDatum: "2026-12-24" }, { id: "a-2", status: "genehmigt", schichtDatum: "2026-12-01", transaktion: { gesendetAm: "2026-12-01T10:00:00Z" } }] };
    const ziel = async (u, d) => { await meldungLesen(u, [d], { H, jetzt: W.jetzt }); return gemeintVon(u, d).map((x) => [x.u, x.id]); };
    expect(await ziel("beleg", { id: `${K}beleg_fehlt:gesamt` })).toEqual([["beleg", "anfrage:a-2"]]); expect(await ziel("ja", { id: `${K}kraftstoff_offen:gesamt` })).toEqual([["ja", "anfrage:a-1"]]); expect(await ziel("ja", { id: "tank:2026-12-24:0" })).toEqual([["ja", "anfrage:a-1"]]); expect(await ziel("ja", { id: "tank:2026-12-24:0", leute: ["p-9"] })).toEqual([]);
    H.zusagen = async () => null; expect(await ziel("zusage", { id: `${K}schicht_unbestaetigt:gesamt` })).toEqual([]); H.zusagen = async () => ({ n: 1, dinge: [{ id: "schicht:2026-12-21:1-4", name: "Test Nord" }] }); expect(await ziel("zusage", { id: `${K}schicht_unbestaetigt:gesamt` })).toEqual([["zusage", "schicht:2026-12-21:1-4"]]);
    expect(await ziel("fahrzeug", { id: "stoerungen:schirm:ereignis:e-1" })).toEqual([["fahrzeug", "fahrzeug:f-4"]]);
    expect(await ziel("pruefen", { id: `${K}ln_ruecklauf_zu_pruefen:kl:21.12-27.12.26|1#f-9` })).toEqual([["ln", "ln:2026-12-21:1-2"]]); expect(await ziel("ln", { id: `${K}ln_fehlt:s-1` })).toEqual([["ln", "ln:2026-12-21:1-1"]]); expect(await ziel("ln", { id: "mitarbeiter:x", name: "Test Anna", grund: "Leistungsnachweis offen vom 22.12.2026, 24.12.2026." })).toEqual([["ln", "ln:2026-12-21:1-1"]]); expect(await ziel("ln", { id: "baustelle:Test Nord", grund: "22.12.2026: Leistungsnachweis: abgelehnt." })).toEqual([["ln", "ln:2026-12-21:1-1"]]);
    meldungVergessen(); expect(await meldungLesen("beleg", [{ id: `${K}beleg_fehlt:gesamt` }], { H: { ...H, tanken: async () => { throw new Error("Netz"); } } })).toBe(false); expect(gemeintVon("beleg", { id: `${K}beleg_fehlt:gesamt` })).toEqual([]);
  });
  it("abwesend an einer Schicht : der Ersatz zuerst, die Aufgabe daneben ; am Antrag bleiben seine Knöpfe", () => {
    const l = ids("abwesend", { id: "schicht:2026-12-21:4-5", name: "Nord", grund: "Max Muster ist abwesend" }); expect(l[0]).toBe("person-beste-loesung"); expect(l.some((x) => /^aufgabe-/.test(x))).toBe(true); expect(ids("abwesend", { id: "abwesenheit:a1", name: "Urlaub" })).not.toContain("person-beste-loesung");
  });
  it("wissen : fällt ein Knopf nach der ersten Lesung weg, wird der nachrückende auch gelesen (absage → zusage)", async () => {
    let fehlt = true, offen = true; const l = [], K = { recht: null, einzeln: true, knopf: () => "x", wirkung: () => "w", porte: "p" }, D = [{ id: "mitarbeiter:m1", grund: "Bestätigt: abgelehnt am 22.12.2026." }];
    loesungenSetzen([{ ...K, id: "absage-a", ursache: "absage", wissen: "wa", passt: () => fehlt }, { ...K, id: "zusage-a", ursache: "zusage", wissen: "wz", passt: () => offen }]);
    tuerenSetzen({ wa: async () => { l.push("wa"); fehlt = false; }, wz: async () => { l.push("wz"); offen = false; } });
    expect(await wissenLesen({ ursache: "absage", dinge: D, wer: { drole: "einsatzleiter", jetzt: new Date("2026-12-25T12:00:00Z") } })).toBe(true); expect(l).toEqual(["wa", "wz"]);
    expect(knoepfeFuer("absage", D, { drole: "einsatzleiter" }).knoepfe.map((k) => k.id)).not.toContain("zusage-a");
  });
  it("wissen : die Lesung der Sache bekommt die Sache", async () => { const l = []; loesungenSetzen([{ id: "bestand-a", ursache: "bestand", recht: null, einzeln: true, knopf: () => "x", wirkung: () => "w", porte: "p", wissen: "w" }]); tuerenSetzen({ w: async (a) => l.push([a.ursache, a.dinge.map((d) => d.id)]) }); expect(await wissenLesen({ ursache: "lager", dinge: [{ id: `${K}bestand_niedrig:m-1` }], wer: W })).toBe(true); expect(l[0][0]).toBe("bestand"); expect(l[0][1]).toContain("artikel:m-1"); });
});
