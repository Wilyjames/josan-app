// 25.12.2026 · JUMEAU-2 — VOR JEDER GESTE · Unterkunft, Fahrgemeinschaft, Abweichung, Rechnung (hausVier.js). Welt erfunden, keine echte Datenbank.
import { describe, expect, it } from "vitest";
import { vierFolge, VIER_GESTEN } from "../hausVier.js";
import { duerfen, hausRechnen } from "../haus1225.js";
import { loesungMit } from "../../../lib/zwilling/loesen/register.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const heute = berlinTag(new Date()), wt = (new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7, MO = berlinTagPlus(heute, 7 - wt), DI = berlinTagPlus(MO, 1);   // nächste Woche
const person = (name, maId) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { funktion: "SiPo", gemeldet: name, abgerechnet: "", maId } : {})) });
const weeks = [{ tag: "KW1", monday: new Date(`${MO}T12:00:00`), blocks: [{ titles: Array(7).fill("Testort Bf"), days: Array.from({ length: 7 }, (_, d) => (d < 5 ? { status: "", uhrzeit: "07:00 - 15:00" } : {})), pers: [person("Ada Alt", "a"), person("Bo Bach", "b")] }] }];
const belegt = (id, maId, name) => ({ id, maId, mitarbeiterId: maId, name, von: berlinTagPlus(heute, -5), bis: "" });
const haus = (id, name, plaetze, belegungen = []) => ({ id, name, plaetze, status: "Aktiv", adresse: "Weg 1, 12345 Testort", baustelle: "Testort Bf", belegungen });
const W = (haeuser) => ({ weeks, haeuser, leute: [{ id: "a", name: "Ada Alt", start: "Fern 1, 99999 Weit" }, { id: "b", name: "Bo Bach", start: "Fern 1, 99999 Weit" }], sd: { baustellenAdr: { "Testort Bf": "Weg 9, 12345 Testort" } }, regeln: null, zuordnungen: [], heute });
const echt = (s) => { for (const x of s.schritte) expect(loesungMit(x.loesung, x.ursache, x.dinge, { drole: "chefin", name: "T", jetzt: new Date() }), x.loesung).toBeTruthy(); };

describe("Unterkunft", () => {
  const h1 = haus("h1", "Haus Eins", 2, [belegt("b1", "a", "Ada Alt"), belegt("b2", "b", "Bo Bach")]);
  it("Haus löschen : wer kein Bett mehr hat, und das freie Haus als Lösung", () => {
    const s = vierFolge("uk_weg", { id: "h1" }, W([h1, haus("h2", "Haus Zwei", 3)])); expect(s).toMatchObject({ art: "folgen", zahl: "2", knopf: "in Haus Zwei buchen" }); expect(s.schritte[0]).toMatchObject({ loesung: "bett-buchen", eingabe: "h2" }); expect(s.teile.map((t) => t.label).sort()).toEqual(["Ada Alt", "Bo Bach"]); echt(s);
  });
  it("kein Haus frei : der Grund steht da, eine Aufgabe sucht eines ; Auszug nennt nur die eine Person", () => {
    const s = vierFolge("uk_auszug", { id: "h1", belegungId: "b1" }, W([h1])); expect(s.zahl).toBe("Ada Alt"); expect(s.schritte[0].loesung).toBe("aufgabe-bett"); echt(s); expect(s.loesung.satz).toContain("Kein anderes Haus");
  });
  it("ein Datum oder ein Status fragt nur, wenn jemand etwas verliert", async () => {
    const { folgeWennSchwer } = await import("../folge.js"), { folgenVorGesteSetzen } = await import("../schalter.js"); expect(vierFolge("uk_periode", { id: "h1", belegungId: "b1", feld: "bis", wert: heute }, W([h1])).zahl).toBe("Ada Alt"); expect(vierFolge("uk_periode", { id: "h1", belegungId: "b1", feld: "bis", wert: "2099-01-01" }, W([h1])).art).toBe("ruhig");
    const s = vierFolge("uk_status", { id: "h1", status: "Beendet" }, W([h1])); expect(s.zahl).toBe("2"); echt(s); expect(vierFolge("uk_status", { id: "h1", status: "Aktiv" }, W([h1]))).toBeNull(); folgenVorGesteSetzen(true); const r = (x) => ({ rechnen: async () => x });
    expect(await folgeWennSchwer("uk_periode", {}, "Ändern", r({ art: "folgen" }))).toMatchObject({ tat: "Ändern" }); expect(await folgeWennSchwer("uk_periode", {}, "", r({ art: "ruhig" }))).toBeNull(); expect(await folgeWennSchwer("uk_periode", {}, "", { rechnen: async () => { throw new Error("x"); } })).toBeNull(); folgenVorGesteSetzen(null);
  });
  it("wer nicht im Plan steht, braucht kein Bett : ruhig ; unbekanntes Haus : nichts", () => { expect(vierFolge("uk_aufenthalt_weg", { id: "h1", belegungId: "x" }, W([h1])).art).toBe("ruhig"); expect(vierFolge("uk_weg", { id: "zz" }, W([h1]))).toBeNull(); });
});
describe("Fahrgemeinschaft", () => {
  const f = { id: "f1", datum: DI, baustelle: "Testort Bf", status: "Bestätigt", fahrer: { maId: "a", name: "Ada Alt" }, mitfahrer: [{ maId: "b", name: "Bo Bach" }] }, w = { weeks, heute, fgs: [f] };
  it("ablehnen : wer ohne gültigen Führerschein ohne Fahrt bleibt, wird genannt, mit einem Schritt ; sonst kein geratenes « jede für sich »", () => {
    const n = (scheine) => vierFolge("fg_nein", { v: f }, { ...w, scheine }), alle = n({}); expect(alle).toMatchObject({ zahl: "2", knopf: "Aufgabe anlegen" }); echt(alle); expect(alle.schritte[0].loesung).toBe("aufgabe-fahrt"); expect(alle.was).toContain("keinen gültigen Führerschein");
    expect(n(null)).toMatchObject({ art: "ruhig" }); expect(n(null).satz).toContain("2 Personen haben dann keine gemeinsame Fahrt"); expect(vierFolge("fg_nein", { v: { ...f, datum: "2020-01-01" } }, { ...w, scheine: {} }).art).toBe("ruhig");
  });
  it("auflösen : nur wer dort arbeitet, zählt ; vorbei : ruhig ; Woche nicht gelesen : nichts", () => {
    const s = vierFolge("fg_aufloesen", { f }, w); expect(s).toMatchObject({ zahl: "2", knopf: "Aufgabe anlegen" }); echt(s); expect(vierFolge("fg_aufloesen", { f: { ...f, mitfahrer: [], fahrer: { name: "Zed" } } }, w).art).toBe("ruhig"); expect(vierFolge("fg_aufloesen", { f: { ...f, datum: "2020-01-01" } }, w).satz).toContain("vorbei"); expect(vierFolge("fg_aufloesen", { f: { ...f, datum: "2099-01-01" } }, w)).toBeNull();
  });
  it("aussteigen, Fahrer wechseln, Vorschlag ablehnen", () => {
    for (const s of [vierFolge("fg_aussteigen", { f, person: f.mitfahrer[0] }, w), vierFolge("fg_fahrer", { f, neu: f.mitfahrer[0] }, w)]) { expect(s).toMatchObject({ knopf: "Aufgabe anlegen" }); expect(s.schritte[0].loesung).toBe("aufgabe-fahrt"); echt(s); }
    expect(vierFolge("fg_aussteigen", { f, person: f.mitfahrer[0] }, w).zahl).toBe("Bo Bach"); expect(vierFolge("fg_aussteigen", { f, person: { name: "Zed" } }, w).art).toBe("ruhig"); expect(vierFolge("fg_fahrer", { f, neu: f.mitfahrer[0] }, w).zahl).toBe("Ada Alt");
    expect(vierFolge("fg_fahrer", { f, neu: { maId: "z", name: "Zed" } }, { ...w, fgs: [f, { ...f, id: "f2", baustelle: "Nord", fahrer: { maId: "z", name: "Zed" }, mitfahrer: [] }] }).was).toContain("schon nach Nord"); expect(vierFolge("fg_fahrer", { f, neu: f.mitfahrer[0] }, { ...w, scheine: {} }).was).toBe("hat keinen Führerschein in der App"); expect(vierFolge("fg_nein", { v: { ...f, kmErsparnis: 41.6 } }, w).satz).toContain("42 km");
  });
});
describe("Abweichung und Rechnung", () => {
  const n = { id: "NK-20261222-1", titel: "Zaun", massnahmen: [{ id: "m1" }], fehlendeSchritte: ["ursache", "korrektur", "wirksamkeit", "abschluss"] };
  it("die letzte Maßnahme zurückziehen oder nicht wirksam : eine neue ; sonst sagt die Zeile, was noch fehlt", () => {
    for (const s of [vierFolge("nk_zurueck", { n, massnahmeId: "m1" }), vierFolge("nk_wirksam", { n, wirksam: "nein" })]) { expect(s.schritte[0].loesung).toBe("nk-massnahme"); echt(s); } expect(vierFolge("nk_wirksam", { n, wirksam: "" })).toBeNull(); expect(vierFolge("nk_ursache", { n }).satz).toBe("Danach fehlen noch: die Erledigung der Maßnahme, die Prüfung der Wirkung."); expect(vierFolge("nk_erledigt", { n, massnahmeId: "m1" }).satz).toContain("die Prüfung der Wirkung");
  });
  it("Rechnung aufheben : Betrag und Tage, danach eine Aufgabe ; ohne Betrag wird keiner erfunden", async () => {
    const s = await hausRechnen("re_auf", { e: { title: "Testort Bf", tage: [1, 2], betrag: 1200 } }); expect(s.was).toMatch(/2 Tage, 1\.200,00\s€/u); echt(s); expect(vierFolge("re_auf", { e: { title: "Testort Bf" } }).was).toBe("hat danach keine Rechnung mehr"); echt(vierFolge("re_nein", { e: { title: "Testort Bf" } }));
  });
  it("der Knopf steht auch da, wenn der Schritt eine Aufgabe ist", async () => { const V = await import("../../../lib/verlauf.js"); V.setVerlaufAkteur({ drole: "lnb", name: "T" }); expect((await duerfen(vierFolge("re_nein", { e: { title: "Testort Bf" } }).schritte)).length).toBe(1); V.setVerlaufAkteur(null); });
  it("jede Geste, die ein Schirm nennt, gibt es", async () => {
    const fs = await import("node:fs"), l = ["unterkunft/components/UnterkunftHaeuser.jsx", "unterkunft/components/UnterkunftVertraege.jsx", "fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "fahrgemeinschaft/components/FgVorschlaege.jsx", "audit/components/NkRegister.jsx", "ln/hooks.js"].flatMap((p) => [...fs.readFileSync(`src/modules/${p}`, "utf8").matchAll(/"((?:uk|fg|nk|re)_[a-z_]+)"/gu)].map((m) => m[1])).filter((x) => !/^re_[a-z]+_/u.test(x)); expect(VIER_GESTEN.filter((g) => !l.includes(g))).toEqual([]);
  });
  it("nach der Geste des Schirms geht nur die Lösung zurück, und das steht da", async () => {
    const { wegGehen } = await import("../haus1225.js"), { getanVon } = await import("../getan.js"), { direktZurueck } = await import("../direkt.js");
    const tun = { ausfuehren: async () => ({ ok: true, text: "In deinen Aufgaben", getan: ["x"], nicht: [], zurueck: { porte: "p" } }), zuruecknehmen: async () => ({ ok: true }) }, S = [{ ursache: "rechnung", loesung: "aufgabe-rechnung", dinge: ["x"] }];
    await wegGehen(S, { tun, zeigen: () => {}, id: "a", tat: "Aufheben" }); expect(getanVon("a").knopf).toBe("Aufgabe zurücknehmen"); await direktZurueck("a", getanVon("a")); expect(getanVon("a").text).toBe("Die Aufgabe ist zurückgenommen. „Aufheben“ bleibt.");
    await wegGehen([{ ursache: "bett", loesung: "bett-buchen", dinge: ["x"] }], { tun, zeigen: () => {}, id: "b", tat: "Löschen" }); expect(getanVon("b").knopf).toBe("Lösung zurücknehmen");
    await wegGehen(S, { tun, zeigen: () => {}, id: "c" }); expect(getanVon("c").knopf).toBe("Rückgängig"); await direktZurueck("c", getanVon("c")); expect(getanVon("c").text).toBe("Zurückgenommen.");
  });
});
