// 25.12.2026 · LA LISTE DE SMART DANS LA VILLE (clé zwilling:dossier_1225) : même ordre, même nombre, mêmes phrases ; un appui dans la ville compte aussi chez Smart. Mondes INVENTÉS.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { erledigtLeer, erledigtLegen, erledigtLesen, schluessel } from "../../../components/loesen/erledigt.js";
import { dossierRein } from "../../../lib/zwilling/dossier1225.js";
import { werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { alsProfil } from "../../v2/anschluss/__tests__/_rechte.js";
import { wocheFertig } from "../daten/smartDossier.js";
import { dingeVon, stadtListe, wegSicht } from "../daten/stadtListe1225.js";
import { getanMerken, getanNachziehen, schonGetan } from "../dossierWeg.js";
import { dossierReihe, ergebnis, sender, STADT_MAX_MS, wennStadtSteht } from "../stadtPost1225.js";
import { empfangNeu } from "../../planspielFassung/loesen/empfang.js";
import { Weg } from "../WegZurNull.jsx";

const JETZT = Date.parse("2026-12-24T17:42:00Z"), tt = (x) => x, ctx = { tt, tueren: { gehZu: () => true } };
const e = (id, mehr = {}) => ({ id, regel: "tuev", was: `Sache ${id}`, wer: `Ort ${id}`, folge: "Das Fahrzeug steht.", schwere: "orange", tag: "2026-12-26", meins: true, ...mehr });
const loesen = (l) => (l[0].regel === "ohne" ? null : { ursache: "fahrzeug", dinge: l.map((x) => ({ id: `fahrzeug:${x.id}`, name: `XX-UE ${x.id}` })), eigen: true, erste: l[0].regel === "alle" ? "eins" : l[0].id });
const liste = (eintraege, mehr = {}) => ({ gelesen: true, eintraege, laedt: [], nichtGelesen: [], gruppen: [{ regel: "alle", thema: "TÜV läuft ab" }], ...mehr });
const woche = (l, mehr = {}, entscheidungen = null) => wocheFertig(liste(l, mehr), { jetzt: JETZT, loesen, entscheidungen });
const text = (html) => html.replace(/<[^>]+>/g, "\n").replace(/&amp;/g, "&").split("\n").map((x) => x.trim()).filter(Boolean);
beforeEach(() => { erledigtLeer(); getanMerken([]); alsProfil("fuhrpark"); });

describe("Smart und die Stadt sagen dasselbe", () => {
  const faelle = {
    "drei Schritte": [woche([e("a"), e("b"), e("c")])], "einer": [woche([e("a")])], "eine Quelle fehlt": [woche([e("a"), e("b")], { nichtGelesen: ["Belege", "Lohn", "Material"] })], "lädt": [woche([e("a")], { laedt: ["Belege"], nichtGelesen: ["Belege"] })],
    "später, hier lösbar": [woche([e("z", { tag: "2027-01-04" })])], "helfen": [woche([e("h", { meins: false, warumDu: "Du bekommst es am Telefon." })])], "nichts mehr, später etwas": [woche([e("z", { tag: "2027-01-04", regel: "ohne" })])], "nichts": [woche([])], "nichts, aber eine Quelle fehlt": [woche([], { nichtGelesen: ["Belege"] })], "Entscheidungen": [woche([e("a")], {}, { id: "entscheidungen", meine: 2 })],
  };
  for (const [name, [w]] of Object.entries(faelle)) it(name, () => {
    const m = stadtListe(w), da = text(renderToStaticMarkup(<Weg ctx={ctx} woche={w} />)); expect(da).toContain(m.titel); if (m.neben) expect(da).toContain(m.neben); for (const x of m.dann) expect(da).toContain(x);
    for (const f of m.faelle.slice(0, 3)) { expect(da).toContain(f.titel); if (f.ort) expect(da).toContain(f.ort); } if (name === "helfen") expect([m.noch, m.titel, da.includes(m.faelle[0].warum)]).toEqual([0, "Hier kannst du helfen", true]); if (m.noch) expect(m.titel).toContain(`Noch ${m.noch}`); expect(!m.noch || m.noch === m.faelle.length).toBe(true);
  });
  it("die Reihenfolge der Liste ; eine Entscheidung ohne Knöpfe hat kein Dossier ; lädt : keine Zahl", () => {
    const m = stadtListe(woche([e("a", { schwere: "rot" }), e("b"), e("x", { regel: "ohne" })], {}, { id: "entscheidungen", meine: 1 }), { dossierVon: (x) => ({ fuer: x.id }) });
    expect(m.faelle.map((x) => [x.titel, !!x.dossier])).toEqual([["Sache a", true], ["Eine Entscheidung wartet auf dich", false], ["Sache b", true], ["Sache x", false]]); expect(m.noch).toBe(4);
    expect(m.faelle[0].sonst).toBe("Das Fahrzeug steht."); expect(stadtListe(woche([e("a")], { laedt: ["Belege"] }))).toMatchObject({ stand: "laedt", noch: null }); expect(stadtListe(null)).toMatchObject({ stand: "laedt", noch: null, faelle: [] });
  });
});

describe("in der Stadt gedrückt", () => {
  const druck = (dinge, r = {}, ursache = "fahrzeug") => erledigtLegen(schluessel(ursache, dinge, werJetzt()), { ok: true, getan: dinge.map((d) => d.id), nicht: [], text: "Erledigt.", ...r });
  it("ganz : der Schritt ist weg, hier und bei Smart, mit seinem Ergebnis ; zurückgenommen oder wieder offen : er ist wieder da", () => {
    const w = woche([e("a"), e("b")]), D = [{ id: "fahrzeug:a" }]; druck(D); let f = getanNachziehen(w.schritte); expect(f.map((x) => x.titel)).toEqual(["Sache a"]); expect(wegSicht(w, { fertig: f }).zeig.map((x) => x.titel)).toEqual(["Sache b"]);
    const m = stadtListe(w, { fertig: f }); expect(m).toMatchObject({ noch: 1, titel: "Noch 1, dann ist deine Woche fertig", neben: "1 noch nicht bestätigt" }); expect(m.fertig).toMatchObject([{ titel: "Sache a" }]); expect(schonGetan(null).map((x) => x.titel)).toEqual(["Sache a"]);
    expect(stadtListe(w, { fertig: f, geprueft: new Set(f.flatMap(dingeVon)) }).neben).toBe(""); f = getanNachziehen(w.schritte); expect(f).toHaveLength(1);
    druck(D, { beweis: { stand: "offen", offen: [["fahrzeug:a"]], satz: "" } }); expect(getanNachziehen(w.schritte)).toEqual([]); druck(D); erledigtLegen(schluessel("fahrzeug", D, werJetzt()), null); expect(getanNachziehen(w.schritte)).toEqual([]);
  });
  it("nur ein Teil : der Rest bleibt ein Schritt ; ein Druck, der nichts tat, zählt nicht", () => {
    const w = woche([e("a", { regel: "alle", was: "TÜV" }), e("b", { regel: "alle", was: "TÜV" })]); expect(w.schritte).toHaveLength(1); druck([{ id: "fahrzeug:a" }]); const f = getanNachziehen(w.schritte), offen = wegSicht(w, { fertig: f }).zeig;
    expect(f[0].titel).toBe("XX-UE a"); expect(offen[0].loesen.dinge.map((d) => d.id)).toEqual(["fahrzeug:b"]); expect(stadtListe(w, { fertig: f }).noch).toBe(1); druck([{ id: "fahrzeug:b" }], { getan: [], nicht: ["fahrzeug:b"] }); expect(getanNachziehen(w.schritte)).toHaveLength(1);
  });
});

describe("die Stadt lädt sich nach einem Druck neu", () => {
  it("Ergebnis und Rückweg stehen in der Liste ; der Rückweg gilt auch für die neu geöffnete Stadt", async () => {
    const lauf = new Map(), zurueck = vi.fn(async () => ({ ok: true, getan: ["fahrzeug:a"], nicht: [], text: "Zurückgenommen." })), neu = () => empfangNeu({ lauf, tun: async () => ({ ok: true, getan: ["fahrzeug:a"], nicht: [], text: "Termin eingetragen, 07:12", namen: [], zurueck: { x: 1 } }), zurueck, darf: () => true, dossier: () => true, mappe: () => null, warten: async () => null, ohneNetz: () => false, vorab: null }), D = [{ id: "fahrzeug:a" }], sag = vi.fn();
    await neu()({ kanal: "josan-planspiel", v: 1, art: "loesung-tun", nr: "l9", ursache: "fahrzeug", loesung: "x", dinge: D }, sag); expect(erledigtLesen(schluessel("fahrzeug", D, werJetzt()))).toMatchObject({ text: "Termin eingetragen, 07:12", druckNr: "l9" });
    const w = woche([e("a"), e("b")]), m = stadtListe(w, { fertig: getanNachziehen(w.schritte), ergebnis }); expect(m.fertig).toMatchObject([{ titel: "Sache a", text: "Termin eingetragen, 07:12", beweis: null, zurueck: "l9" }]);
    await neu()({ kanal: "josan-planspiel", v: 1, art: "loesung-zurueck", nr: "l10", von: "l9" }, sag); expect(zurueck).toHaveBeenCalledTimes(1); expect(getanNachziehen(w.schritte)).toEqual([]);
  });
});

describe("die Dossiers und der Versand", () => {
  it("sofort ein Dossier des Vertrags, dann mit seinen Lösungen, eins nach dem anderen ; unverändert wird nichts zweimal gerechnet ; kein Recht : keins", async () => {
    let gleichzeitig = 0, max = 0; const melden = vi.fn(), gerechnet = [], los = async (d, _w, zeigen) => { gerechnet.push(d.titel); gleichzeitig += 1; max = Math.max(max, gleichzeitig); await null; zeigen({ ...d, loesungen: [{ id: "x", knopf: "Termin eintragen", wirkung: "", beste: true }] }); gleichzeitig -= 1; };
    const r = dossierReihe({ loesen: los, melden, warten: (f) => setTimeout(f, 0) }), w = woche([e("a"), e("b")]); r.setzen(w.schritte); const d = r.von(w.schritte[0]); expect(d).toEqual(dossierRein(d)); expect(d).toMatchObject({ titel: "Sache a", art: "fahrzeug", loesungen: [] });
    await vi.waitFor(() => expect(melden).toHaveBeenCalledTimes(2)); expect(max).toBe(1); expect(r.von(w.schritte[1]).loesungen[0].knopf).toBe("Termin eintragen"); r.setzen(w.schritte); await new Promise((ok) => setTimeout(ok, 20)); expect(gerechnet).toEqual(["Sache a", "Sache b"]);
    alsProfil("mitarbeiter"); const m = dossierReihe({ loesen: los, melden, warten: (f) => setTimeout(f, 0) }); m.setzen(w.schritte); expect(m.von(w.schritte[0])).toBe(null);
  });
  it("dasselbe geht nur einmal hinaus ; die Nummer wächst weiter, auch nach « Neu laden »", () => {
    const post = [], an = { postMessage: (m) => post.push(m) }, m = stadtListe(woche([e("a")])), s = sender(an, "https://x"); expect([s(m), s({ ...m })]).toEqual([true, false]); sender(an, "https://x")(m); expect(post).toHaveLength(2); expect(post[1].nr).toBeGreaterThan(post[0].nr); expect(post[0]).toMatchObject({ kanal: "josan-planspiel", v: 1, art: "dossier-liste", noch: 1 });
  });
});

describe("K7: die Stadt zuerst, dann die Rechnung der Liste", () => {
  const welt = (phase) => { const W = { phase, dok: { querySelector: (q) => (q === ".pfh" && W.phase ? { getAttribute: () => W.phase } : null) } }; return W; }, ruhe = (g) => g();
  it("wartet, solange die Stadt sich zeichnet ; keine Stadt, oder sie steht schon: sofort", () => {
    vi.useFakeTimers(); try {
      const f = vi.fn(), W = welt("laden"); wennStadtSteht(f, { dok: W.dok, ruhe }); vi.advanceTimersByTime(1000); expect(f).not.toHaveBeenCalled(); W.phase = "seite"; vi.advanceTimersByTime(100); expect(f).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(0);
      for (const p of [null, "seite", "fehler"]) { const g = vi.fn(); wennStadtSteht(g, { dok: welt(p).dok, ruhe }); expect(g).toHaveBeenCalledTimes(1); }
    } finally { vi.useRealTimers(); }
  });
  it("nie länger als STADT_MAX_MS ; zugemacht: nichts mehr", () => {
    vi.useFakeTimers(); try {
      const f = vi.fn(), g = vi.fn(); wennStadtSteht(f, { dok: welt("laden").dok, ruhe }); const ab = wennStadtSteht(g, { dok: welt("laden").dok, ruhe }); ab(); vi.advanceTimersByTime(STADT_MAX_MS + 100); expect(f).toHaveBeenCalledTimes(1); expect(g).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
    } finally { vi.useRealTimers(); }
  });
});
