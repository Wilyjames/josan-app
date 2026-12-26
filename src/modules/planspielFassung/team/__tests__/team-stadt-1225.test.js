// JUMEAU-2 (zwilling:team_1225) : ce que la ville touche ouvre le bon fil, jamais un fil deviné. Tout est inventé.
import { describe, it, expect, vi } from "vitest";
import { kollegen, zielZuFaden } from "../ziel.js";
import { gilt, tagRuht } from "../schmal.js";
import { briefStand, dabei, ort } from "../stand.js";
import { gespraechOeffnen, loesungSchreiben } from "../gespraech.js";
import { filmTeam } from "../../direkt/kern/film.js";
import { empfangNeu } from "../../loesen/empfang.js";
const W = { ich: "ich@bank.test", mitarbeiter: [{ id: "m1", name: "Ada Muster", funktion: "SiPo" }, { id: "m2", name: "Doppel Name" }, { id: "m3", name: "Doppel Name" }],
  profile: [{ email: "ich@bank.test", name: "Ich", drole: "einsatzleiter" }, { email: "F1@bank.test", name: "Fee", drole: "fuhrpark" }, { email: "l1@bank.test", name: "Lin", drole: "lohn" }, { email: "l2@bank.test", name: "Lou", drole: "lohn" }], faeden: [{ id: "w|0", baustelle: "Nord", zeitraumLabel: "Mo bis Fr" }] };
describe("ein Ziel, ein Faden", () => {
  const f = (z) => zielZuFaden(z, W);
  it("ein beendeter Baustellen-Chat öffnet keine leere Seite, sondern sagt es und lässt weiterschreiben", () => {
    const zu = { id: "w|1", baustelle: "Alt", archiviert: true }, auf = { id: "w|2", baustelle: "Alt" };
    const r = zielZuFaden({ art: "baustelle", name: "alt" }, { faeden: [zu] }); expect(r.satz).toMatch(/vorbei/); expect(r.statt.faden).toBe("team"); expect(r.faden).toBeUndefined();
    expect(zielZuFaden({ art: "baustelle", name: "alt" }, { faeden: [zu, auf] }).faden).toBe("bs:w|2");
  });
  it("Person, Kollege, Baustelle, Dienst, eigener Faden", () => {
    expect(f({ art: "person", id: "m1", name: "Ada Muster" }).faden).toBe("ma:m1"); expect(f({ art: "person", name: "ada muster" }).faden).toBe("ma:m1");
    expect(f({ art: "person", name: "Fee" }).faden).toBe("dm:f1@bank.test"); expect(f({ art: "baustelle", name: "nord" }).faden).toBe("bs:w|0");
    expect(f({ art: "dienst", id: "fuhrpark" }).faden).toBe("dm:f1@bank.test"); expect(f({ art: "dienst", id: "mitarbeiter" }).faden).toBe("alle"); expect(f({ art: "faden", id: "team" }).faden).toBe("team");
  });
  it("zwei passen : der Mensch wählt ; niemand passt : ein Satz, kein Faden", () => {
    expect(f({ art: "person", name: "Doppel Name" }).wahl.map((w) => w.faden)).toEqual(["ma:m2", "ma:m3"]); expect(f({ art: "dienst", id: "lohn" }).wahl).toHaveLength(2);
    for (const z of [{ art: "person", name: "Fremd" }, { art: "dienst", id: "material" }, { art: "baustelle", name: "Süd" }, { art: "faden", id: "https://x" }, { art: "problem", id: "x:1", name: "X" }, null, { art: "x", id: "1" }]) { const r = f(z); expect(r.satz).toBeTruthy(); expect(r.faden).toBeUndefined(); }
  });
  it("ein Kollege heißt wie in seinem Profil ; ein abgeschaltetes Konto bekommt nichts", () => { const k = kollegen([{ email: "A@bank.test", drole: "qm", aktiv: true }, { email: "b@bank.test", drole: "qm", aktiv: false }], { "a@bank.test": { name: "Ali" } }); expect(k).toEqual([{ email: "a@bank.test", drole: "qm", name: "Ali" }]); expect(zielZuFaden({ art: "dienst", id: "qm" }, { profile: k }).faden).toBe("dm:a@bank.test"); });
  it("mein eigener Dienst : das ganze Team ; ein Dienst ohne Konto : ein Satz und das ganze Team ; ein Problem ohne Dienste : wer es führt, und ich", () => {
    expect(zielZuFaden({ art: "dienst", id: "qm" }, { drole: "qm" }).faden).toBe("team"); expect(zielZuFaden({ art: "dienst", id: "qm" }, { drole: "lnb" }).statt.faden).toBe("team");
    expect(zielZuFaden({ art: "problem", id: "beleg:tank:7", name: "Beleg" }, { drole: "lnb" }).problem).toEqual({ schluessel: "beleg:tank:7", name: "Beleg", dienste: ["kraftstoff", "lnb"] }); expect(zielZuFaden({ art: "problem", id: "fremd:1", name: "X" }, {}).problem).toBeUndefined();
  });
  it("ein Problem öffnet sein Gespräch mit seinen Diensten", () => expect(f({ art: "problem", id: "niemand:7", name: "Nord braucht zwei", dienste: ["einsatzleiter", "einsatzleiter", "<b>"] }).problem).toEqual({ schluessel: "niemand:7", name: "Nord braucht zwei", dienste: ["chefin", "einsatzleiter"] }));
});
it("die Regeln eines Schirms gelten für die Spalte ; eine andere Frage bleibt, wie sie ist", () => {
  expect(gilt("(max-width: 720px)", 430, 800)).toBe(true); expect(gilt("(min-width: 721px)", 430, 800)).toBe(false); expect(gilt("(min-width: 700px) and (max-width: 1100px)", 430, 800)).toBe(false); expect(gilt("(max-width: 45rem)", 430, 800)).toBe(true);
  expect(gilt("(width<=720px),(height<=520px) and (width<=1000px)", 430, 800)).toBe(true); expect(gilt("(width >= 721px) and (height >= 521px)", 430, 800)).toBe(false);
  expect(gilt("(max-width: 720px) and (hover: none)", 430, 800)).toBe(null); expect(gilt("(prefers-color-scheme: dark)", 430, 800)).toBe(null);
});
describe("die Türen", () => {
  it("abgelehnt heißt ein Satz ; der Schalter aus : keine Frage ; ein Fehler hält nichts auf", async () => {
    expect(await gespraechOeffnen({ schluessel: "a:1", name: "N", dienste: ["lohn"] }, async () => ({ error: { code: "42501" } }))).toEqual({ satz: "Dieses Gespräch führen andere Dienste.", fremd: true });
    const ruf = vi.fn(async () => ({ data: 1 })), x = { ursache: "niemand", dinge: ["7", "7"], text: "Ada eingesetzt.", nr: "n1" };
    expect(await loesungSchreiben(x, { an: () => false, ruf })).toBe(0); expect(ruf).not.toHaveBeenCalled(); expect(await loesungSchreiben(x, { an: () => true, ruf })).toBe(1); expect(ruf).toHaveBeenCalledWith("zwilling_gespraech_loesung", { p_schluessel: ["niemand:7"], p_text: "Ada eingesetzt.", p_nr: "n1" });
    const w = vi.spyOn(console, "warn").mockImplementation(() => {}); expect(await loesungSchreiben(x, { an: () => true, ruf: async () => ({ error: { message: "weg" } }) })).toBe(0); w.mockRestore();
  });
  it("nach dem Ja steht die Lösung im Gespräch, nach « Rückgängig » auch das ; was nicht gelang, wird nicht geschrieben", async () => {
    const gespraech = vi.fn(async () => 1), ann = (getan) => empfangNeu({ wer: () => ({ drole: "einsatzleiter" }), darf: () => true, warten: async () => null, ohneNetz: () => false, vorab: null, vorabOffen: null, geaendert: () => {}, gespraech, tun: async () => ({ ok: getan.length > 0, getan, nicht: [], text: "Ada eingesetzt.", namen: [], zurueck: { porte: "p", args: {} } }), zurueck: async () => ({ ok: true, getan, nicht: [], text: "Ada ist wieder frei." }) });
    const d = { v: 1, art: "loesung-tun", nr: "n1", ursache: "niemand", loesung: "x", dinge: [{ id: "7" }] }, a = ann(["7"]);
    await a(d, () => {}); expect(gespraech).toHaveBeenLastCalledWith({ ursache: "niemand", dinge: ["7"], text: "Ada eingesetzt.", nr: "n1" });
    await a({ v: 1, art: "loesung-zurueck", nr: "n2", von: "n1" }, () => {}); expect(gespraech).toHaveBeenLastCalledWith({ ursache: "niemand", dinge: ["7"], text: "Zurückgenommen: Ada ist wieder frei.", nr: "n1:zurueck" });
    gespraech.mockClear(); await ann([])({ ...d, nr: "n3" }, () => {}); expect(gespraech).not.toHaveBeenCalled();
  });
});
describe("ein Zeichen in der Stadt", () => {
  const m = (t) => Date.parse(t) / 60000, o = { person: (id) => ["a", "b"].indexOf(id), minutenVon: (t) => (t ? m(t) : null), von: m("2026-12-20T00:00:00Z"), bis: m("2027-01-04T00:00:00Z"), jetzt: m("2026-12-30T12:00:00Z") };
  it("QM hat nur zwei Buchstaben und zählt trotzdem", () => { const w = (von, d) => filmTeam([{ id: "1", art: "nachricht", am: "2026-12-29T10:00:00Z", von, an: [{ d, gelesen: false }] }], o).vorgaenge[0].schritte[0].weg; expect(w("qm", "lohn")).toEqual({ von: "prof.qm", nach: "prof.lohn" }); expect(w("lohn", "qm")).toEqual({ von: "prof.lohn", nach: "prof.qm" }); });
  const zeig = (l) => Object.fromEntries(filmTeam(l, o).vorgaenge.map((v) => [v.id, v.schritte.map((s) => `${s.zustand} ${s.ort || `${s.weg.von}>${s.weg.nach}`} ${new Date(s.ab * 6e4).toISOString().slice(8, 16)}`)]));
  it("geht los, kommt an, wird gelesen, zu seiner echten Zeit ; ohne Quelle nichts", () => {
    expect(zeig([{ id: "1", art: "nachricht", am: "2026-12-29T10:00:00Z", von: "einsatzleiter", an: [{ d: "lohn", g: "2026-12-29T11:30:00Z", gelesen: true }, { d: "fuhrpark", g: null, gelesen: false }] }, { id: "2", art: "gruppe", am: "2026-12-29T10:00:00Z", von: "lnb", an: [{ d: "lnb", gelesen: null }] }, { id: "3", art: "anforderung", am: "2026-12-29T10:00:00Z", von: "lnb", an: [{ ma: "b", g: null, gelesen: false }, { ma: "fremd", gelesen: false }] }, { id: "4", art: "nachricht", am: null, von: "lnb", an: [{ d: "lohn" }] }, { id: "5", art: "nachricht", am: "2026-12-31T10:00:00Z", von: "lnb", an: [{ d: "lohn" }] }])).toEqual({
      "team:1:lohn:0": ["unterwegs prof.einsatzleiter>prof.lohn 29T10:00", "ungelesen prof.lohn 29T10:01", "gelesen prof.lohn 29T11:30"], "team:1:fuhrpark:1": ["unterwegs prof.einsatzleiter>prof.fuhrpark 29T10:00", "ungelesen prof.fuhrpark 29T10:01"],
      "team:2:lnb:0": ["angekommen prof.lnb 29T10:00"], "team:3:b:0": ["unterwegs prof.lnb>ma.1 29T10:00", "ungelesen ma.1 29T10:01"] });
  });
  it("der Faden steht nur dran, wenn der Server ihn gab ; nicht gelesen wird gesagt", () => {
    const x = { id: "1", art: "nachricht", am: "2026-12-29T10:00:00Z", von: "lnb", an: [{ d: "lohn", gelesen: false }] }; expect(filmTeam([x], o).vorgaenge[0]).not.toHaveProperty("faden"); expect(filmTeam([{ ...x, faden: "dm:a@b.test" }], o).vorgaenge[0].faden).toBe("dm:a@b.test"); expect(filmTeam(null, o).nichtGelesen).toEqual(["Nachrichten im Team"]);
  });
});

describe("die Spalte : Ort und Stand", () => {
  const ich = { email: "ich@x.de", kontoId: "k1" }, m = (von, an, ts, mehr) => ({ id: ts, ts, from: von, to: [an], text: "x", readBy: [], ...mehr });
  it("steht genau in der rechten Spalte der Seite ; am Telefon ein Blatt auf zwei Dritteln", () => {
    expect(ort({ b: 1440, h: 900, seite: { left: 1051.6, top: 104, width: 388, height: 796 } })).toEqual({ links: 1051, oben: 104, breite: 389, hoehe: 796, blatt: false });
    expect(ort({ b: 390, h: 844, seite: { left: 0, top: 500, width: 390, height: 300 } })).toEqual({ links: 0, oben: 287, breite: 390, hoehe: 557, blatt: true });
  });
  it("ist die Spalte zu (Vollbild), bleibt der Kopf der Stadt frei", () => expect(ort({ b: 1440, h: 900, flaeche: { left: 60, top: 104, width: 1380, height: 796 } })).toEqual({ links: 1008, oben: 104, breite: 432, hoehe: 796, blatt: false }));
  it("sagt den Stand meiner letzten Nachricht, nie eine erfundene Uhrzeit", () => {
    const a = m("ich@x.de", "du@x.de", "2026-12-25T10:00:00Z");
    expect(briefStand([], ich, "du@x.de")).toBe("Noch keine Nachricht");
    expect(briefStand([a], ich, "du@x.de")).toBe("Deine letzte Nachricht ist noch nicht gelesen");
    expect(briefStand([{ ...a, readBy: ["du@x.de"] }], ich, "du@x.de")).toBe("Deine letzte Nachricht ist gelesen");
    expect(briefStand([{ ...a, readBy: ["du@x.de"], gelesenAm: { "du@x.de": "2026-12-25T10:05:00Z" } }], ich, "du@x.de")).toBe("Gelesen um 11:05\u00a0Uhr");
    expect(briefStand([a, m("du@x.de", "ich@x.de", "2026-12-25T11:00:00Z")], ich, "du@x.de")).toBe("Schrieb dir um 12:00\u00a0Uhr");
  });
  it("nennt die Dienste, die dabei sind", () => { expect(dabei(["einsatzleiter", "fuhrpark"], true)).toMatch(/ und .* sind dabei$/); expect(dabei(["einsatzleiter", "fuhrpark", "teamleiter"], false)).toBe("Drei Dienste sind dabei"); expect(dabei([])).toBe(""); });
  it("die Regeln vom hellen Tag ruhen nur für Team", () => { expect(tagRuht('html:not([data-theme="dark"]) #komm-maquette.teamapp .row')).toBe("html[data-ts-tag] #komm-maquette.teamapp .row"); expect(tagRuht("html:not([data-theme=dark]) .nc-zeit")).toBe(null); expect(tagRuht(".teamapp .row")).toBe(null); });
});
