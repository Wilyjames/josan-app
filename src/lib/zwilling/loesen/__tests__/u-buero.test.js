// JUMEAU-3 (24.12.2026) · der Zwilling löst, Büro: recht, konto, niemand. Erfundenes Haus, keine Datenbank.
import { describe, it, expect, afterEach } from "vitest";
import { LOESUNGEN, abteilungVon } from "../u-buero.js";
import { bueroTueren, mitRecht, rechtDing, werBleibt } from "../u-buero-tueren.js";
import { knoepfeFuer, loesungenSetzen } from "../register.js"; import { loesungFehler } from "../vertrag.js";

const U = (n) => `00000000-0000-4000-8000-00000000000${n}`, jetzt = new Date("2026-12-24T22:00:00Z"), GF = { drole: "chefin", name: "Probe", jetzt }, ADMIN = { ...GF, drole: "master" }, VERW = { ...GF, drole: "verwaltung" }, TL = { ...GF, drole: "teamleiter" }, QM = { ...GF, drole: "qm" };
const TOR = `kompass:traeger_ohne_recht:tor:${U(1)}:fuhrpark_uebergabe:haupt:ansicht.fzprotokoll`, VER = `kompass:traeger_ohne_recht:tor:${U(1)}:qm:vertretung:ansicht.abweichungen`;
const haus = () => {
  const S = { funktionen: [{ id: "fuhrpark_uebergabe" }, { id: "qm" }], zuordnungen: [{ id: U(8), profil_id: U(1), funktion_id: "fuhrpark_uebergabe", art: "haupt", gueltig_ab: "2026-11-01", gueltig_bis: null, archiviert: false }, { id: U(9), profil_id: U(1), funktion_id: "qm", art: "vertretung", gueltig_ab: "2026-11-01", gueltig_bis: null, archiviert: false }] };
  const R = { "ansicht.fzprotokoll": ["fuhrpark", "chefin", "master"], "ansicht.abweichungen": ["qm"] }, Z = { todos: [], glocken: [], rpc: [], aktiv: [], ein: [], S, R };
  const konten = [{ id: U(1), name: "Lia Probe", drole: "kraftstoff", profile: ["kraftstoff"] }, { id: U(2), name: "Ben Übung", drole: "fuhrpark", profile: ["fuhrpark"] }, { id: U(3), name: "Ada Muster", drole: "chefin", profile: ["chefin"] }, { id: U(4), name: "Kai Test", drole: "master", profile: ["master", "qm"] }];
  Z.profile = [{ id: "k1", role: "mitarbeiter", email: "a@x.de", mitarbeiter_id: "m1", aktiv: true, confirmed: true, last_sign_in_at: "2026-12-20T08:00:00Z" }, { id: "k2", role: "mitarbeiter", email: "b@x.de", mitarbeiter_id: "m1", aktiv: true, confirmed: true, last_sign_in_at: "2026-11-01T08:00:00Z" }, { id: "k3", role: "mitarbeiter", email: "c@x.de", name: "Nora Beispiel", mitarbeiter_id: null, aktiv: true, confirmed: true }];
  Z.H = {
    stamm: async () => structuredClone(S), stammSchreiben: async (ops) => { for (const o of ops) { const i = S.zuordnungen.findIndex((z) => z.id === o.id), n = { id: o.id, profil_id: o.profil_id, funktion_id: o.funktion_id, art: o.rolle, gueltig_ab: o.gueltig_ab, gueltig_bis: o.gueltig_bis, archiviert: !!o.archiviert }; if (i < 0) S.zuordnungen.push(n); else S.zuordnungen[i] = n; } },
    traeger: async () => ({ konten, profile: konten.map((k) => ({ profil: k.drole, konten: [k.id] })) }),
    konten: async () => Z.profile, akten: async () => [{ id: "m1", name: "Tom Muster", email: "a@x.de" }, { id: "m2", name: "Nora Beispiel" }, { id: "m3", name: "Ute Probe", email: "ute@x.de" }], einladen: async (id, m) => { Z.ein.push([id, m]); }, rpc: async (n, a) => { Z.rpc.push([n, a]); }, aktivSetzen: async (k) => { Z.aktiv.push([k.userId, k.aktiv]); },
    rechte: async () => ({ rechteGeladen: () => true, rollenMitRecht: (r) => R[r] || [], rechteKatalog: () => [{ recht: "ansicht.fzprotokoll", label: "Fahrzeugprotokoll" }], nurAdministrator: () => false, rechtImSchirm: () => true, maSpalteGesperrt: () => false, setzen: async (l) => { for (const x of l) R[x.recht] = x.an ? [...R[x.recht], x.drole] : R[x.recht].filter((y) => y !== x.drole); } }),
    spur: async () => {}, glocke: async (n) => { Z.glocken.push(n); }, glockeWeg: async (id) => { Z.glocken = Z.glocken.filter((g) => g.id !== id); },
    koordination: async () => ({ todoSpeichern: async (t) => { const x = { ...t, id: `t${Z.todos.length + 1}`, status: "offen" }; Z.todos.push(x); return x; }, uebersicht: async () => ({ todos: Z.todos }), todoLoeschen: async (id) => { Z.todos = Z.todos.filter((t) => t.id !== id); } }),
  }; Z.T = bueroTueren(Z.H); return Z;
};
const haupt = (Z, f, art) => Z.S.zuordnungen.filter((z) => z.funktion_id === f && z.art === art && !z.archiviert && !z.gueltig_bis).map((z) => z.profil_id), zurueck = (Z, r, w) => Z.T[r.zurueck.porte](r.zurueck.args, w);
afterEach(() => loesungenSetzen(null));

describe("Büro · die Knöpfe", () => {
  it("jede Lösung hält den Vertrag, und jedes Ding hat einen vollen Knopf und mindestens zwei andere Wege", () => {
    for (const l of LOESUNGEN) expect(loesungFehler(l), l.id).toEqual([]); loesungenSetzen(LOESUNGEN);
    for (const [u, id] of [["recht", TOR], ["konto", "zugang:m3"], ["konto", "doppelt:m1"], ["konto", "konto:k3"], ["niemand", "signal:9"]]) { const z = knoepfeFuer(u, [{ id, name: "Fahrzeug" }], GF).zeilen[id]; expect(z.filter((k) => k.haupt), id).toHaveLength(1); expect(z.length, id).toBeGreaterThan(2); }
    expect(knoepfeFuer("konto", [{ id: "zugang:m3" }, { id: "zugang:m4" }, { id: "doppelt:m1" }], GF).knoepfe.map((k) => [k.knopf, k.n])).toContainEqual(["2 Personen zur App einladen", 2]);
  });
  it("niemand zuständig: der Knopf nennt die Abteilung, zu der die Sache gehört", () => {
    loesungenSetzen(LOESUNGEN); expect(knoepfeFuer("niemand", [{ id: "signal:1", name: "TÜV läuft ab" }], GF).knoepfe.slice(0, 2).map((k) => k.knopf)).toEqual(["Fuhrpark zuständig machen", "Teamleitung zuständig machen"]);
    expect(["Tankbeleg fehlt", "Leistungsnachweis offen", "Schicht ohne Antwort", "Etwas"].map((name) => abteilungVon({ name }))).toEqual(["kraftstoff", "lnb", "einsatzleiter", "teamleiter"]);
  });
});
describe("Büro · recht", () => {
  it("gibt die Aufgabe dem Besten mit Recht, nie der Geschäftsführung, und holt sie genau so zurück", async () => {
    const Z = haus(), vorher = structuredClone(Z.S.zuordnungen), r = await Z.T.bueroAufgabeUebergeben({ dinge: [TOR, VER] }, GF); expect(r.nicht).toEqual([]); expect(r.getan).toEqual([TOR, VER]); expect(r.namen).toEqual(["Ben Übung", "Kai Test"]);
    expect(haupt(Z, "fuhrpark_uebergabe", "haupt")).toEqual([U(2)]); expect(haupt(Z, "qm", "vertretung")).toEqual([U(4)]);
    expect((await zurueck(Z, r, GF)).getan).toHaveLength(2); expect(Z.S.zuordnungen.filter((z) => !z.archiviert)).toEqual(vorher);
    const w = await Z.T.bueroMitRecht({ dinge: [TOR] }, GF); expect(w.map((x) => x[1])).toEqual(["Ben Übung", "Kai Test"]);
  });
  it("wurde inzwischen etwas geändert, überschreibt der Weg zurück nichts ; die Teamleitung schreibt hier nicht", async () => {
    const Z = haus(), r = await Z.T.bueroAufgabeUebergeben({ dinge: [TOR] }, GF); Z.S.zuordnungen.find((z) => z.profil_id === U(2)).gueltig_bis = "2026-12-31"; expect((await zurueck(Z, r, GF)).nicht[0][1]).toContain("inzwischen geändert"); expect((await Z.T.bueroAufgabeUebergeben({ dinge: [TOR] }, TL)).getan).toEqual([]);
  });
  it("Recht geben: der Administrator sofort, die Geschäftsführung als Aufgabe an ihn", async () => {
    const Z = haus(); Z.R["ansicht.fzprotokoll"].push("kraftstoff"); expect((await Z.T.bueroRechtGeben({ dinge: [TOR] }, GF)).nicht[0][1]).toContain("schon"); expect(Z.todos).toEqual([]); Z.R["ansicht.fzprotokoll"].pop(); const g = await Z.T.bueroRechtGeben({ dinge: [TOR] }, GF); expect(Z.todos[0].besitzerRolle).toBe("master"); expect(Z.R["ansicht.fzprotokoll"]).not.toContain("kraftstoff"); await zurueck(Z, g, GF); expect(Z.todos).toEqual([]);
    const a = await Z.T.bueroRechtGeben({ dinge: [TOR] }, ADMIN); expect(Z.R["ansicht.fzprotokoll"]).toContain("kraftstoff"); await zurueck(Z, a, ADMIN); expect(Z.R["ansicht.fzprotokoll"]).not.toContain("kraftstoff");
  });
  it("ein Konto ohne Namen: nie seine E-Mail", () => { const K = [{ id: U(5), name: "x@bank.test", drole: "fuhrpark", profile: ["fuhrpark"] }]; expect(mitRecht({ ding: rechtDing(TOR), stamm: { zuordnungen: [] }, konten: K, rollen: ["fuhrpark"], tag: "2026-12-24" })[0].name).toBe("Fuhrpark (ohne Namen)"); });
  it("die Stadt nennt das Signal mit « stoerungen: » davor: dieselben Knöpfe, dieselbe Aufgabe", async () => {
    loesungenSetzen(LOESUNGEN); expect(knoepfeFuer("recht", [{ id: `stoerungen:${TOR}` }], GF).knoepfe.map((k) => k.id)).toEqual(expect.arrayContaining(["recht-person", "recht-wahl", "recht-bitten"])); const Z = haus(); expect((await Z.T.bueroAufgabeUebergeben({ dinge: [`stoerungen:${TOR}`] }, GF)).namen).toEqual(["Ben Übung"]);
    const wort = (w) => knoepfeFuer("recht", [{ id: TOR }], w).knoepfe.map((k) => k.knopf); expect(wort(GF)).toContain("Administrator um das Recht bitten"); expect(wort(GF)).not.toContain("Recht geben"); expect(wort(ADMIN)).toContain("Recht geben"); expect(wort(ADMIN)).not.toContain("Administrator um das Recht bitten");
  });
  it("ein fremdes Ding wird nicht verstanden", () => { expect(rechtDing("signal:1")).toBe(null); expect(mitRecht({ ding: rechtDing(TOR), stamm: { zuordnungen: [] }, konten: [], rollen: ["fuhrpark"], tag: "2026-12-24" })).toEqual([]); });
});
describe("Büro · konto", () => {
  it("lädt genau die gezeigten Personen ein ; ohne E-Mail steht der Grund da, mit einer anderen E-Mail geht es", async () => {
    const Z = haus(), r = await Z.T.bueroEinladen({ dinge: ["zugang:m3", "zugang:m2", "zugang:m1"] }, VERW); expect(Z.ein).toEqual([["m3", "ute@x.de"]]); expect(r.nicht.map(([d, g]) => [d, /E-Mail|Zugang/.test(g)])).toEqual([["zugang:m2", true], ["zugang:m1", true]]);
    expect((await Z.T.bueroEinladen({ dinge: ["zugang:m2"], mail: "n@x.de" }, VERW)).getan).toEqual(["zugang:m2"]); expect((await Z.T.bueroEinladen({ dinge: ["zugang:m2"] }, TL)).getan).toEqual([]);
  });
  it("der Knopf zählt nur, wer eine E-Mail hat ; die anderen gehen als Aufgabe an die Verwaltung, mit Weg zurück", async () => {
    loesungenSetzen(LOESUNGEN); const Z = haus(), D = [{ id: "zugang:m3" }, { id: "zugang:m2" }], kn = () => knoepfeFuer("konto", D, GF); expect(kn().knoepfe[0].n).toBe(2);
    await Z.T.bueroKontoWissen({ ursache: "konto", dinge: D }, GF); expect(kn().knoepfe.map((k) => [k.knopf, k.n])).toEqual(expect.arrayContaining([["Zur App einladen", 1], ["E-Mail eintragen lassen", 1]])); expect(kn().zeilen["zugang:m2"].map((k) => k.kurz)).toEqual(expect.arrayContaining(["E-Mail eingeben", "E-Mail eintragen lassen"]));
    const r = await Z.T.bueroMailNachtragen({ dinge: ["zugang:m2", "zugang:m3"] }, GF); expect(r.getan).toEqual(["zugang:m2"]); expect(Z.todos.map((t) => [t.besitzerRolle, t.titel])).toEqual([["verwaltung", "E-Mail eintragen: Nora Beispiel"]]); await zurueck(Z, r, GF); expect(Z.todos).toEqual([]);
    Z.H.akten = async () => [{ id: "m2", name: "Nora Beispiel", email: "n@x.de" }, { id: "m3", name: "Ute Probe", email: "ute@x.de" }]; await Z.T.bueroKontoWissen({ dinge: D }, GF); expect(kn().knoepfe[0].n).toBe(2);
    await Z.T.bueroKontoWissen({ dinge: [...D, { id: "zugang:m1" }] }, GF); expect(knoepfeFuer("konto", [...D, { id: "zugang:m1" }], GF).knoepfe[0].dinge).not.toContain("zugang:m1");
  });
  it("Versand-Grenze: der Rest wartet mit demselben Grund, ohne neuen Versuch", async () => { const Z = haus(); let n = 0; Z.H.akten = async () => ["m5", "m6"].map((id) => ({ id, name: id, email: `${id}@x.de` })); Z.H.einladen = async () => { n++; throw Object.assign(new Error("Grenze"), { status: 429 }); }; expect((await Z.T.bueroEinladen({ dinge: ["zugang:m5", "zugang:m6"] }, GF)).nicht).toEqual([["zugang:m5", "Grenze"], ["zugang:m6", "Grenze"]]); expect(n).toBe(1); });
  it("doppelt: der zuletzt benutzte bleibt ; unklar: die Person wählt ; kein Weg zurück, weil der Server ihn ablehnt", async () => {
    const Z = haus(), r = await Z.T.bueroDoppeltSchliessen({ dinge: ["doppelt:m1"] }, GF); expect(Z.rpc).toEqual([["konto_zweitkonto_deaktivieren", { p_profil: "k2" }]]); expect(r.zurueck).toBe(null);
    expect(werBleibt([{ id: "a", confirmed: true }, { id: "b", confirmed: true }])).toBe(null); await Z.T.bueroDoppeltSchliessen({ dinge: ["doppelt:m1"], bleibt: "k2" }, GF); expect(Z.rpc[1][1].p_profil).toBe("k1");
  });
  it("ohne Akte: verbindet nur bei genau einem gleichen Namen ; sperren und wieder öffnen", async () => {
    const Z = haus(); expect((await Z.T.bueroAkteVerbinden({ dinge: ["konto:k3"] }, GF)).namen).toEqual(["Nora Beispiel"]); expect(Z.rpc[0][1]).toEqual({ p_profil: "k3", p_akte: "m2" }); expect((await Z.T.bueroFreieAkten({ dinge: ["konto:k3"] }, GF))[0]).toEqual(["m2", "Nora Beispiel", "ähnlicher Name"]);
    const r = await Z.T.bueroZugangSperren({ dinge: ["konto:k3"] }, GF); await zurueck(Z, r, GF); expect(Z.aktiv).toEqual([["k3", false], ["k3", true]]); await Z.T.bueroZugangSperren({ dinge: ["konto:k3"] }, VERW); expect(Z.todos[0].besitzerRolle).toBe("chefin");
  });
  it("nicht gelesen: nichts wird geschrieben", async () => { const Z = haus(); Z.H.akten = async () => null; const r = await Z.T.bueroDoppeltSchliessen({ dinge: ["doppelt:m1"] }, GF); expect([r.getan, Z.rpc]).toEqual([[], []]); expect(r.text).toContain("nicht gelesen"); });
});
describe("Büro · niemand", () => {
  it("eine Aufgabe je Abteilung, mit den Namen der Sachen ; zurückgenommen ist sie weg ; das QM gibt einen Hinweis", async () => {
    const Z = haus(), l = LOESUNGEN.find((x) => x.id === "niemand-passend"), D = [{ id: "signal:1", name: "TÜV läuft ab" }, { id: "signal:2", name: "Fahrzeug fehlt" }, { id: "ablauf:3", name: "Tankbeleg" }], r = await Z.T[l.porte](l.args(D), TL);
    expect(Z.todos.map((t) => [t.besitzerRolle, t.titel])).toEqual([["fuhrpark", "Du bist zuständig: TÜV läuft ab, Fahrzeug fehlt"], ["kraftstoff", "Du bist zuständig: Tankbeleg"]]); expect(r.namen).toEqual(["Ben Übung", "Lia Probe"]); await zurueck(Z, r, TL); expect(Z.todos).toEqual([]);
    const q = await Z.T[l.porte](l.args([D[0]]), QM); expect([Z.todos.length, Z.glocken.length]).toEqual([0, 1]); await zurueck(Z, q, QM); expect(Z.glocken).toEqual([]);
  });
});
