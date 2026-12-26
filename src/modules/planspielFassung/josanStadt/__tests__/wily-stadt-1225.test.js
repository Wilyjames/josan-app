/* global S -- im Browser der Bank gesetzt */
// S2, 25.12.2026 : Wily antwortet in der Stadt. Was auf dem Schirm steht wird zu einem Satz ; der Spiegel liest die echte Karte ab und drückt den echten Knopf ; ein alter Knopf gehört keiner neuen Antwort. Erfundene Namen.
import { it, expect, vi, describe, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { hierRein, satzHier, wahlNr, dreiFragen } from "../hier1225.js"; import { josanStadtAnschliessen } from "../anschluss.js"; import { FRAGE, FRAGEN, FRAGEN_LESEN } from "../vertrag.js"; import { DROLE_ORDER } from "../../../../lib/roles.js";

const D = (id, art = "beleg") => ({ v: 1, id: `probe-${id}`, art, titel: "Tankbelege fehlen", ort: "Kraftstoff", modus: "jetzt", dinge: [{ id: `beleg:${id}`, name: "Beleg", gewaehlt: true }] });
describe("was auf dem Schirm steht", () => {
  const bs = hierRein({ haus: "bs.0", name: "Hanau Nord", tag: "2026-12-28" }), haus = hierRein({ haus: "fuhrpark", name: "Fuhrpark" }), wer = hierRein({ haus: "ma.3", name: "Max Muster" });
  it("« hier » bekommt seinen Namen und den gewählten Tag", () => {
    for (const [s, h, z] of [["was fehlt hier?", bs, "Was fehlt für Hanau Nord am 28.12.2026?"], ["Was fehlt hier noch", { ...bs, tag: "" }, "Was fehlt für Hanau Nord?"], ["was ist hier los", haus, "Was ist im Bereich Fuhrpark offen?"], ["Was fehlt hier?", wer, "Was fehlt Max Muster noch?"], ["Wer arbeitet hier morgen?", bs, "Wer arbeitet in Hanau Nord morgen?"], ["Plane Max Muster hier ein", bs, "Plane Max Muster in Hanau Nord ein am 28.12.2026"], ["Wer fehlt heute?", bs, "Wer fehlt heute?"], ["was fehlt hier?", null, "was fehlt hier?"]]) expect(satzHier(s, h), s).toBe(z);
  });
  it("« nimm die zweite » ist der zweite Fall der Tafel, sonst nichts", () => {
    const h = hierRein({ faelle: [D(1), D(2)] }); expect(h.faelle.length).toBe(2); expect(["nimm die zweite", "die erste bitte", "Nummer zwei", "mach das zweite"].map((s) => wahlNr(s, h))).toEqual([1, 0, 1, 1]);
    for (const s of ["nimm die dritte", "die zweite Schicht am Montag absagen", "Wer fehlt?"]) expect(wahlNr(s, h), s).toBe(-1);
  });
  it("Fremdes kommt nicht durch", () => { for (const x of [null, "x", {}, { haus: "<b>" }, { tag: "morgen" }, { faelle: [{ a: 1 }] }]) expect(hierRein(x)).toBe(null); });
  it("jedes Profil hat drei Fragen ; ein Fall und eine Baustelle haben ihre eigenen", () => { for (const d of DROLE_ORDER) expect(new Set(dreiFragen(d)).size, d).toBe(3); expect(dreiFragen("chefin", bs)[0]).toBe("Was fehlt für Hanau Nord?"); expect(dreiFragen("chefin", hierRein({ dossier: D(1) }))[0]).toBe("Mach das"); });
});
describe("der Anschluss", () => {
  const bau = ({ wily, antwort = async () => null }) => { const h = new Set(), post = [], seite = { postMessage: (m) => post.push(m) }, fenster = { location: { origin: "https://a" }, sessionStorage: { setItem() {}, removeItem() {} }, addEventListener: (_, f) => h.add(f), removeEventListener: (_, f) => h.delete(f) }; const ab = josanStadtAnschliessen({ rahmen: () => seite, stand: () => null, profil: "chefin", k: "gf", fenster, an: () => true, darf: () => true, laden: async () => ({ antwort, bloecke: async () => null, werk: { frage: async () => null, halt() {} } }), wilyAn: () => !!wily, wilyLaden: async () => wily }); return { post, ab, sag: (d) => Promise.all([...h].map((f) => f({ origin: "https://a", source: seite, data: d }))) }; };
  it("zuerst der Knopf, dann die Stadt, dann Wily ; ohne Schlüssel wie vorher", async () => {
    const W = () => ({ druck: vi.fn(() => false), frage: vi.fn(async (f, sag) => { sag({ stand: "antwort", antwort: { titel: "Wily" } }); return true; }), halt: vi.fn() }); let w = W(), b = bau({ wily: w }); await b.sag({ art: FRAGE, nr: 1, text: "Schick Max eine Nachricht" }); expect(b.post.map((x) => x.stand)).toEqual(["liest", "antwort"]);
    w = W(); w.druck = vi.fn(() => true); b = bau({ wily: w }); await b.sag({ art: FRAGE, nr: 2, text: "Ja, ausführen" }); expect(w.frage).not.toHaveBeenCalled(); expect(b.post.length).toBe(1);
    w = W(); b = bau({ wily: w, antwort: async () => ({ titel: "Stadt" }) }); await b.sag({ art: FRAGE, nr: 3, text: "Was brennt?" }); expect(w.frage).not.toHaveBeenCalled(); expect(w.halt).toHaveBeenCalled(); expect(b.post.at(-1).antwort.titel).toBe("Stadt");
    b = bau({ wily: null }); await b.sag({ art: FRAGE, nr: 4, text: "Schick Max eine Nachricht" }); expect(b.post.at(-1).stand).toBe("nein"); await b.sag({ art: FRAGEN_LESEN }); expect(b.post.some((x) => x.art === FRAGEN)).toBe(false);
    b = bau({ wily: W() }); await b.sag({ art: FRAGEN_LESEN, hier: { haus: "bs.1", name: "Hanau Nord" } }); expect(b.post.at(-1)).toMatchObject({ von: "josan-app", art: FRAGEN }); expect(b.post.at(-1).fragen.length).toBe(3);
  });
});
describe("der Spiegel, im Browser", () => {
  let B, p; const SEITE = `import { abbild, druecken, letzter } from "src/modules/planspielFassung/josanStadt/spiegel1225.js"; import { wilyNeu } from "src/modules/planspielFassung/josanStadt/wilyAntwort1225.js"; window.S = { abbild, druecken, letzter, wilyNeu };`;
  const KARTE = (rest) => `<div data-anker="assistent.faden"><div class="ja-wechsel"><section data-anker="assistent.befehl"><h4 class="jab-t">Nachricht senden</h4><p class="jab-sub">Entwurf — wartet auf dein Ja</p><dl><div><dt>An</dt><dd>Max Muster</dd></div></dl><ul><li>Wily führt das erst nach deinem Ja aus.</li></ul>${rest}</section></div></div>`, KNOPF = `<div class="ja-gesten"><button class="ja-btn" data-anker="assistent.befehl.ja" onclick="window.ja=(window.ja||0)+1">Ja, ausführen</button><button class="ja-btn">Nein</button><button disabled>Gesperrt</button><button class="ja-ic" aria-label="Vorlesen">x</button></div>`;
  beforeAll(async () => { B = (await chromiumOeffnen()).browser; p = await B.newPage(); await p.setContent("<div id=w hidden></div>"); await p.addScriptTag({ content: await buendeln(SEITE) }); }, 120000); afterAll(async () => { if (B) await B.close(); });
  it("Karte, Knöpfe und der volle Knopf ; ein Druck ist ein Klick auf genau diesen", async () => {
    const r = await p.evaluate((h) => { const w = document.getElementById("w"); w.innerHTML = h; const a = S.abbild(w); return { a, gut: S.druecken(w, "Ja, ausführen"), nein: S.druecken(w, "Gesperrt"), ja: window.ja }; }, KARTE(KNOPF));
    expect(r.a).toMatchObject({ titel: "Nachricht senden. Entwurf — wartet auf dein Ja", karten: [{ name: "Nachricht senden", zeilen: ["An: Max Muster"] }], fragen: [{ text: "Ja, ausführen", frage: "Ja, ausführen", haupt: true }, { text: "Nein", frage: "Nein" }] }); expect([r.gut, r.nein, r.ja]).toEqual([true, false, 1]);
  });
  it("nach dem Nein steht da, dass nichts geschah", async () => {
    const r = await p.evaluate(() => { const w = document.getElementById("w"); w.innerHTML = '<div data-anker="assistent.faden"><div class="ja-wechsel"><section data-anker="assistent.befehl"><h4 class="jab-t">Nachricht senden</h4><p class="jab-sub">Entwurf</p><ul><li>An: Max Muster</li></ul><p class="ja-stumm" data-anker="assistent.befehl.verworfen">Nicht ausgeführt: du hast Nein gesagt.</p></section></div></div>'; const a = S.abbild(w); return [a.titel, a.karten[0].zeilen.join("|")]; });
    expect(r).toEqual(["Nicht ausgeführt: du hast Nein gesagt.", "An: Max Muster"]);
  });
  it("nach dem Ja steht zuerst, wie es ausging : Erledigt, Zurückgenommen, Nicht ausgeführt", async () => {
    const r = await p.evaluate(() => { const w = document.getElementById("w"), K = (...subs) => { w.innerHTML = `<div data-anker="assistent.faden"><div class="ja-wechsel"><section data-anker="assistent.befehl"><h4 class="jab-t">Uhrzeit ändern</h4><p class="jab-sub">Dein Auftrag</p><ul><li>07:00 wird 08:00</li></ul>${subs.map((x) => `<p class="jab-sub">${x}</p>`).join("")}</section></div></div>`; const a = S.abbild(w); return [a.titel, a.karten[0].zeilen.join("|")]; }; return [K("Ausgeführt. Was geschehen ist:"), K("Ausgeführt. Was geschehen ist:", "Zurückgenommen. Was geschehen ist:"), K("Nicht ausgeführt."), K("Nicht vollständig ausgeführt. Was geschehen ist:")]; });
    expect(r).toEqual([["Erledigt.", "07:00 wird 08:00"], ["Zurückgenommen.", "07:00 wird 08:00"], ["Nicht ausgeführt.", "07:00 wird 08:00"], ["Nicht vollständig ausgeführt.", "07:00 wird 08:00"]]);
  });
  it("ein Knopf unter der Karte ist kein Satz ; wie ein Schritt ausging, steht hinter einem Punkt (SMART-1, 26.12.)", async () => {
    const a = await p.evaluate(() => { const w = document.getElementById("w"); w.innerHTML = '<div data-anker="assistent.faden"><div class="ja-wechsel"><section data-anker="assistent.befehl"><h4 class="jab-t">Aufgabe zuweisen</h4><p class="jab-sub">Dein Auftrag</p><p class="jab-sub">Ausgeführt. Was geschehen ist:</p><ol><li><span>Die Aufgabe an Verwaltung geben</span> <b class="jab-stand">durchgeführt</b></li></ol></section><button class="ja-falsch">Falsch verstanden?</button></div></div>'; return S.abbild(w); });
    expect(a.titel).toBe("Erledigt."); expect(a.saetze).toEqual([]); expect(a.karten[0].zeilen).toEqual(["Die Aufgabe an Verwaltung geben · durchgeführt"]); expect(a.fragen.map((f) => f.text)).toEqual(["Falsch verstanden?"]);
  });
  it("eine Antwort : Satz, Karten, Grenze und Quelle, mit Abständen zwischen den Teilen", async () => {
    const a = await p.evaluate(() => { const w = document.getElementById("w"); w.innerHTML = `<div data-anker="assistent.faden"><div class="ja-wechsel"><article><p class="ja-kopf"><span class="jz-titel">Freitag</span><span class="kpi"><span>3</span><span>Personen fehlen</span></span></p><h4 class="ja-block-t">Fakten</h4><ul><li class="ja-karte"><span class="ja-karte-kopf"><b class="ja-name">Hanau</b><span class="ja-pille">7 Std.</span></span><span>Es fehlt die Unterschrift.</span></li></ul><p class="ja-satz">Max Muster: bis Montag</p><p data-anker="assistent.grenze">Den Grund nenne ich nicht.</p><p class="ja-quelle">Quelle: Abwesenheiten</p></article></div></div>`; return S.abbild(w); });
    expect(a).toMatchObject({ titel: "Freitag: 3 Personen fehlen", saetze: ["Max Muster: bis Montag"], karten: [{ name: "Hanau", zahl: "7 Std.", zeilen: ["Es fehlt die Unterschrift."] }], grenzen: ["Den Grund nenne ich nicht."], quelle: "Abwesenheiten" });
  });
  it("« ja » ändert denselben Kasten, und das kommt an ; nach einer Antwort der Stadt drückt « Nein » keine alte Karte", async () => {
    const r = await p.evaluate(async (h) => { const w = document.getElementById("w"); w.innerHTML = h; const post = [], sag = (x) => post.push(x.antwort.titel), W = { wurzel: () => w, fragen: () => setTimeout(() => { w.querySelector(".jab-sub").textContent = "Dein Auftrag"; }, 100) }, Y = S.wilyNeu({ holen: async () => W, jetzt: () => W, wach: () => {}, wer: async () => null }), vor = Y.druck({ text: "Nein" }, sag); await Y.frage({ text: "ja" }, sag); await new Promise((f) => setTimeout(f, 900)); const da = [...post], druck = Y.druck({ text: "Nein" }, sag); Y.halt(); return { vor, da, druck, alt: Y.druck({ text: "Nein" }, sag) }; }, KARTE(KNOPF));
    expect(r).toEqual({ vor: false, da: ["Nachricht senden"], druck: true, alt: false });
  });
  it("« Mach das rückgängig » drückt den Knopf, der es schon erklärt", async () => {
    const r = await p.evaluate(async (h) => { const w = document.getElementById("w"); w.innerHTML = h; window.weg = 0; const W = { wurzel: () => w, fragen() {} }, Y = S.wilyNeu({ holen: async () => W, jetzt: () => W, wach: () => {}, wer: async () => null }); await Y.frage({ text: "ja" }, () => {}); const l = ["Mach das rückgängig", "Rückgängig", "rückgängig machen!", "Nimm die Schicht zurück"].map((text) => Y.druck({ text }, () => {})); Y.halt(); return [l, window.weg]; }, KARTE(`<button onclick="window.weg++">Ja, rückgängig machen</button>`));
    expect(r).toEqual([[true, true, true, false], 3]);
  });
  it("« Erinnere alle » drückt « 3 Personen jetzt erinnern », nur wenn genau einer dasteht", async () => {
    const r = await p.evaluate(async (hh) => { const w = document.getElementById("w"), aus = []; for (const h of hh) { w.innerHTML = h; window.ruf = 0; const W = { wurzel: () => w, fragen() {} }, Y = S.wilyNeu({ holen: async () => W, jetzt: () => W, wach: () => {}, wer: async () => null }); await Y.frage({ text: "x" }, () => {}); aus.push(Y.druck({ text: "Erinnere alle" }, () => {}), window.ruf); Y.halt(); } return aus; }, [KARTE(`<button onclick="window.ruf++">3 Personen jetzt erinnern</button><button>Nein</button>`), KARTE(`<button onclick="window.ruf++">3 Personen jetzt erinnern</button><button onclick="window.ruf++">Max Muster jetzt erinnern</button>`), KARTE(KNOPF)]);
    expect(r).toEqual([true, 1, false, 0, false, 0]);
  });
  it("ein Fall, den das Profil nicht löst : bei wem er liegt, und weitergeben", async () => {
    const r = await p.evaluate(async (d) => { const w = document.getElementById("w"), aus = []; w.innerHTML = ""; let gefragt = 0; const W = { wurzel: () => w, fragen: () => { gefragt++; } }, Y = S.wilyNeu({ holen: async () => W, jetzt: () => W, wach: () => {}, wer: async () => ({ drole: "kraftstoff", id: "k1" }) }); await Y.frage({ text: "mach das", hier: { dossier: d, faelle: [] } }, (x) => aus.push(x.antwort)); Y.halt(); return { aus, gefragt }; }, { ...D(1, "ln"), titel: "Nachweis fehlt", ort: "Musterstadt Gbf", dinge: [{ id: "ln:1", name: "Musterstadt Gbf", gewaehlt: true }] });
    expect(r.gefragt).toBe(0); expect(r.aus[0]).toMatchObject({ titel: "Dieser Fall liegt nicht bei dir. Er geht an das LN-Management.", fragen: [{ text: "An das LN-Management geben", frage: "Gib eine Aufgabe an das LN-Management: Nachweis fehlt, Musterstadt Gbf", haupt: true }] });
  });
});
