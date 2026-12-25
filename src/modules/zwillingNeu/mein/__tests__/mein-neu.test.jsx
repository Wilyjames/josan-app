import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import MeinZwillingNeu, { MeinZwillingKarte } from "../MeinZwillingNeu.jsx";
import { mitZwillingNeu } from "../MeinZwillingTor.jsx";
import { wasLiegtBei } from "../../kern/liste.js";
import { getanHeute, inhaltVon, unklareVon } from "../auftraege.js";
import { obenDanach } from "../rollen.js";
import { lvSatz } from "../../kern/worte.js";
import { BEISPIEL_JETZT, BEISPIEL_TEILE } from "../../kern/beispiel.js";
const nichts = () => {};
const LISTE = wasLiegtBei({ profil: "einsatzleiter", teile: BEISPIEL_TEILE, jetzt: BEISPIEL_JETZT });
const GETAN = { zeilen: [], andere: null, mehr: 0 };
const bild = (p) => renderToStaticMarkup(<MeinZwillingNeu liste={LISTE} vorschlaege={{ gruppen: [], mindestens: false }} getan={GETAN} onZiel={nichts} onRueck={nichts} onEiner={nichts} onAlle={nichts} gruppeLaden={nichts} {...p} />);
const zahl = (h, re) => (h.match(re) || []).length;

describe("Mein digitaler Zwilling, neu (Z1)", () => {
  it("zeigt die ganze gemeinsame Liste in ihrem Rahmen, die vorderen fünf zuerst, ein Hauptknopf (Chef, 23.12., 22:31)", () => {
    const h = bild(), alle = [...LISTE.vorn, ...LISTE.karten.filter((k) => !LISTE.vorn.some((v) => v.id === k.id))];
    expect([...h.matchAll(/data-eintrag="([^"]+)"/g)].map((m) => m[1])).toEqual([...alle.filter((e) => e.meins !== false), ...alle.filter((e) => e.meins === false)].map((e) => e.id));
    expect(h).toMatch(/class="zn-rolle" role="region" tabindex="0"/i); expect(h).toMatch(new RegExp(`<b>${LISTE.zeilen.length}</b> Zeilen<span data-ton="rot">, \\d+ dringend </span>· <b>${LISTE.faelleOffen}</b> Fälle`));
    expect(LISTE.vorn.length).toBeLessThanOrEqual(5); expect(zahl(h, /data-art="haupt"/g)).toBe(1);
  });
  it("Reihenfolge: jetzt, getan, danach, dann die Vorschläge", () => {
    const h = bild(), o = ["zn.jetzt", "zn.getan", "zn.danach", "zn.vorschlaege"].map((a) => h.indexOf(a));
    expect(o.every((x) => x > 0)).toBe(true); expect([...o].sort((a, b) => a - b)).toEqual(o);
  });
  it("lädt, nicht gelesen und leer sind drei verschiedene Sätze", () => {
    const l = bild({ liste: null, getan: undefined, vorschlaege: undefined }); expect(l).toContain("Wird gelesen"); expect(l).not.toMatch(/liegt nichts|Nichts offen|noch nichts/);
    const n = bild({ liste: wasLiegtBei({ profil: "einsatzleiter", teile: {}, jetzt: BEISPIEL_JETZT }), getan: null, vorschlaege: null });
    expect(n).toContain("Nichts offen, soweit gelesen."); expect(n).toContain("Nicht gelesen: Aufträge des Zwillings"); expect(n).not.toContain("Gerade liegt nichts bei dir.");
    expect(bild({ liste: { ...LISTE, eintraege: [], vorn: [], nichtGelesen: [] } })).toContain("Gerade liegt nichts bei dir.");
  });
  it("ein Thema, das niemand gemessen hat, steht unter « Nach Thema » als nicht gelesen, ohne Zahl und ohne Knopf", () => {
    const h = bild({ liste: { ...LISTE, themenOffen: [{ regel: "rechnung_fehlt", thema: "Fehlende Rechnungen" }] } });
    expect(h).toContain('data-thema="rechnung_fehlt" data-ungelesen=""><b>–</b><span>Fehlende Rechnungen<small>nicht gelesen</small></span></li>'); expect(bild({ liste: { ...LISTE, themenOffen: [] } })).not.toContain("data-ungelesen=\"\"><b>");
  });
  it("sagt, dass die Aufträge die des ganzen Büros sind, und dass 200 nicht alle sind", () => {
    expect(bild()).toContain("im ganzen Büro"); expect(bild()).not.toContain("für dich getan");
    expect(bild({ getan: { ...GETAN, luecke: true } })).toContain("Heute nichts gefunden, soweit gelesen.");
    expect(bild({ vorschlaege: { mindestens: true, gruppen: [{ id: "g", thema: "Thema", status: "vorschlag", sammel: "nein", meins: true, anzahl: 200, ids: [], bis: null, auftraege: [] }] } })).toMatch(/mindestens <\/small>200/);
  });
  it("mit der Lesung von Z5: für dich, die anderen eingeklappt, der Grund wird genannt", () => {
    const h = bild({ jeProfil: true, getan: { zeilen: [], andere: [{ id: "x", um: "08:10", was: "Aufgabe" }], mehr: 3 }, vorschlaege: null, weil: { auftraege: "für dein Profil nicht sichtbar" } });
    expect(h).toContain("für dich"); expect(h).not.toContain("im ganzen Büro"); expect(h).toContain("Für dich heute noch nichts."); expect(h).toContain("Heute für andere im Büro erledigt: 1 Schritt"); expect(h).toContain("3 weitere Schritte von heute"); expect(h).toContain("für dein Profil nicht sichtbar");
  });
  it("rechnet noch: kein « nichts liegt bei dir »; Vertretung und « Eilig bei anderen » werden gezeigt", () => {
    const l = { ...LISTE, eintraege: [], karten: [], vorn: [], nichtGelesen: ["Aufgaben"], laedt: ["Aufgaben"], hinweis: "Heute vertritt dich Büro.", andere: LISTE.vorn.slice(0, 1) }, h = bild({ liste: l });
    expect(h).toContain("Weitere Fälle werden noch gelesen"); expect(h).toContain("Wird geladen …"); expect(h).not.toContain("Nicht gelesen"); expect(h).not.toContain("Gerade liegt nichts bei dir."); expect(h).toContain("Heute vertritt dich Büro."); expect(h).toContain("Eilig bei anderen");
  });
  it("was nur mitgesehen wird, steht unter eigenem Titel, nach dem Eigenen", () => {
    const [a, b] = LISTE.vorn, h = bild({ liste: { ...LISTE, vorn: [{ ...a, meins: false }, { ...b, meins: true }] } }), i = h.indexOf("zuständig sind andere");
    expect(h.indexOf(`data-eintrag="${b.id}"`)).toBeLessThan(i); expect(h.indexOf(`data-eintrag="${a.id}"`)).toBeGreaterThan(i); expect(zahl(h, /data-art="haupt"/g)).toBe(1); expect(bild({ liste: { ...LISTE, vorn: [{ ...b, meins: true }], karten: [{ ...b, meins: true }], eintraege: [{ ...b, meins: true }] } })).not.toContain("zuständig sind andere");
  });
  it("Eiliges bei anderen steht vor dem, was man nur mitsieht, und nur einmal", () => {
    const [a, b, c] = LISTE.vorn, h = bild({ liste: { ...LISTE, vorn: [{ ...a, meins: true }, { ...b, meins: false }], andere: [{ ...c, id: "eilig-1", bei: "einsatzleiter" }] } }), o = [`data-eintrag="${a.id}"`, "Eilig bei anderen", 'data-eintrag="eilig-1"', "zuständig sind andere", `data-eintrag="${b.id}"`].map((x) => h.indexOf(x));
    expect(o.every((x) => x > 0)).toBe(true); expect([...o].sort((x, y) => x - y)).toEqual(o); expect(zahl(h, /Eilig bei anderen/g)).toBe(1); expect(zahl(h, /data-art="haupt"/g)).toBe(1);
  });
  it("oben steht dieselbe Zahl wie in der Lage; « Alle zeigen » kommt erst nach achtzig Karten und nennt ihre Zahl", () => {
    const l = { ...LISTE, karten: [...LISTE.vorn, { ...LISTE.vorn[0], id: "mehr" }], eintraege: [...LISTE.vorn, ...LISTE.vorn, ...LISTE.vorn], laedt: [] }, h = bild({ liste: l });
    expect(h).toMatch(new RegExp(`<b>${l.zeilen.length}</b> Zeilen(<span data-ton="rot">, \\d+ dringend </span>| )· <b>${l.faelleOffen}</b> Fälle`)); expect(h).toContain('data-eintrag="mehr"'); expect(h).not.toContain('data-geste="zn-alle"');   // « Alle zeigen » d'un sujet déplie ses cas : un autre bouton
    const viele = Array.from({ length: 95 }, (_, i) => ({ ...LISTE.vorn[0], id: `k${i}` })), v = bild({ liste: { ...LISTE, karten: viele, eintraege: viele, vorn: viele.slice(0, 5), andere: [], laedt: [] } });
    expect(zahl(v, /data-eintrag="k/g)).toBe(80); expect(v).toContain("Alle zeigen (95)");
  });
  it("LV-Wächter in einem einfachen Satz; eine Sammelkarte sagt, wo man anfängt", () => {
    expect(lvSatz("LV-Wächter · Projekt Muster · Los 9: LV fast verbraucht (geleistet, LN, offene RE) — Nachtrag prüfen")).toEqual({ wo: "Projekt Muster, Los 9", was: "Fast alles ist abgerufen", geste: "Nachtrag prüfen" });
    expect(lvSatz("LV-Wächter · Muster · Los 9: Leistung über dem LV — Nachtrag beantragen")).toMatchObject({ geste: "Nachtrag beantragen" }); expect(lvSatz("LV-Wächter · etwas anderes")).toBeNull();
    const x = (id, baustelle, fristIso, mehr = {}) => ({ id, sorte: "Leistungsnachweis fehlt", zustaendig: "lnb", zustand: "offen", baustelle, fristIso, titel: "x", ...mehr });
    const l = wasLiegtBei({ profil: "chefin", jetzt: BEISPIEL_JETZT, teile: { FILES: { chefin: { faelle: [{ id: "ln_fehlt:alle", regel: "ln_fehlt", text: "LN fehlen", anzahl: 16, schwere: "orange" }] } }, FAELLE: { faelle: [x("a", "Beispielheim", "2030-01-08T06:00"), x("b", "Musterstadt", "2030-01-07T06:00"), x("c", "Altdorf", "2030-01-01T06:00", { zustand: "geschlossen" })], nichtGelesen: [] } } });
    expect(l.eintraege[0]).toMatchObject({ anzahl: 16, wo: "zuerst: Musterstadt, bis Mo 07.01.2030" });
  });
  it("unklarer Auftrag: was, worauf, warum, wo prüfen, zwei Knöpfe; ohne Ort kein Knopf ins Leere", () => {
    const u = unklareVon({ anzahl: 3, zeilen: [{ id: "u1", geste: "x", ablauf: "D2.ln.probe", entwurf: { id: "7", Baustelle: "Musterstadt", bis: "2030-01-09" }, ausgefuehrt_am: "2030-01-09T07:35:00Z" }, { id: "u2", geste: "y", ablauf: "D4.unbekannt.z", entwurf: {} }, { id: "u3", geste: "y", ablauf: null }] }, () => ({ text: "Nachweis anfordern" }));
    const h = bild({ unklar: u, onKlaeren: nichts }); for (const t of ["Ist das schon passiert?", "Nachweis anfordern", "Baustelle: Musterstadt · 09.01.2030", "09.01.2030, 08:35 Uhr", "Leistungsnachweise.", "Ist erledigt", "Noch einmal ausführen", "Alle ansehen: 3 unklare Aufträge"]) expect(h).toContain(t);
    expect(zahl(h, /data-unklar=/g)).toBe(1); expect(zahl(h, /data-geste="zn-pruefen"/g)).toBe(1); expect(inhaltVon({ id: "7", stufe: 3, art: "ln_x", Zahl: 4 })).toBe("Zahl: 4");
    expect(bild({ unklar: null })).toContain("Nicht gelesen: Unklare Aufträge"); expect(bild({ unklar: u, onKlaeren: nichts, liste: { ...LISTE, eintraege: [], vorn: [], nichtGelesen: [], laedt: [] } })).not.toContain("Gerade liegt nichts bei dir."); expect(bild()).not.toContain("zn.unklar");
    expect(getanHeute([{ id: "g", geste: "x", status: "ausgefuehrt", ausgefuehrt_am: "2030-01-09T08:00:00Z", ergebnis: { geklaert: "erledigt" } }], "2030-01-09", () => ({ text: "t", rueckgaengig: nichts }))[0]).toMatchObject({ rueck: false, geklaert: true });
  });
  it("die Antwort steht beim berührten Knopf: unter seiner Zeile, oder an ihrem Platz, wenn sie weg ist; nie oben", () => {
    const z = (id) => ({ id, um: "08:10", was: `Schritt ${id}`, rueck: true }), wo = { liste: "getan", id: "b", index: 1 }, folge = (h) => [...h.matchAll(/data-getan="(\w)"|(data-antwort)/g)].map((m) => m[1] || "!").join("");
    const g = (ids, m = {}) => bild({ getan: { ...GETAN, zeilen: ids.map(z) }, meldung: { text: "Rückgängig gemacht.", wo, ...m } });
    expect(folge(g(["a", "b", "c"]))).toBe("ab!c"); expect(folge(g(["a", "c"]))).toBe("a!c"); expect(folge(g([]))).toBe("!"); expect(g(["a"], { fehler: true })).toContain('role="alert"');
    expect(zahl(bild({ getan: null, meldung: { text: "x", wo } }), /data-antwort/g)).toBe(1);
    const e = LISTE.vorn[1], h = bild({ meldung: { fehler: true, text: "Dieser Bildschirm ist für dein Profil nicht offen.", wo: { liste: "jetzt", id: e.id, index: 1 } } });
    expect(h.indexOf("data-antwort")).toBeGreaterThan(h.indexOf(`data-eintrag="${e.id}"`)); expect(h.indexOf("data-antwort")).toBeLessThan(h.indexOf(`data-eintrag="${LISTE.vorn[2].id}"`));
    const v = (id) => ({ id, geste: id, thema: id, status: "wartet_ja", sammel: null, meins: true, anzahl: 2, ids: [], bis: null, auftraege: null }), k = (ids) => [...bild({ vorschlaege: { mindestens: false, gruppen: ids.map(v) }, meldung: { text: "Ausgeführt.", wo: { liste: "mein", id: "q", index: 0, reihe: { liste: "q", id: "1", index: 0 } } } }).matchAll(/data-gruppe="(\w)"|(data-antwort)/g)].map((m) => m[1] || "!").join("");
    expect(k(["q", "r"])).toBe("q!r"); expect(k(["r"])).toBe("!r"); expect(k([])).toBe("!");
  });
  it("gestoppter Bereich: « angehalten », nicht « gleich »; zum Teil; nicht gelesen; ein Fehler sagt, warum", () => {
    const g = (p) => bild({ vorschlaege: { mindestens: false, gruppen: [{ id: "g", geste: "g", thema: "Thema", status: "faellig", sammel: null, meins: true, anzahl: 2, ids: [], bis: null, auftraege: null, ...p }] } });
    expect(g({})).toContain("Aufträge, werden gleich ausgeführt"); expect(g({ angehalten: 0 })).toContain("Aufträge, werden gleich ausgeführt");
    const h = g({ angehalten: 2 }); expect(h).toContain("Aufträge, angehalten, bis der Bereich wieder startet"); expect(h).not.toContain("gleich ausgeführt");
    expect(g({ angehalten: 1 })).toContain("Aufträge, werden gleich ausgeführt, davon 1 angehalten, bis der Bereich wieder startet");
    const u = g({ angehalten: null }); expect(u).toContain("Aufträge, bereit. Nicht gelesen, ob der Bereich gestoppt ist"); expect(u).not.toContain("gleich");
    const f = g({ status: "einspruch_frist", anzahl: 1, angehalten: 1, bis: "2030-01-09T08:00:00Z" }); expect(f).toContain("Auftrag, angehalten, bis der Bereich wieder startet"); expect(f).not.toContain("09:00");
  });
  it("Neues wird gezählt, nicht dazwischengeschoben; erster Lauf: « werden geladen », nicht « 0 von 7 »; « Alle zeigen » zeigt die Karten", () => {
    const h = bild({ liste: { ...LISTE, neue: 3, neueZeigen: nichts } }); expect(h).toContain('data-geste="zn-neue"'); expect(h).toContain("3 neue anzeigen"); expect(h.indexOf("zn-neue")).toBeGreaterThan(h.lastIndexOf("data-eintrag=")); expect(bild()).not.toContain("zn-neue");
    const v = bild({ liste: { ...LISTE, vorn: [], vorlaeufig: true, neue: 2 } }); expect(zahl(v, /data-eintrag=/g)).toBe(LISTE.karten.length); expect(v).toContain("wird gelesen …"); expect(v).not.toMatch(/0 von|Alle zeigen|Gerade liegt nichts|<b>\d+<\/b> (offen|Zeile)/);   // Prod, 23.12., 23:31: 14 Sekunden ohne eine Zeile ; was gelesen ist, steht sofort da, nur die Zahl wartet
    const F = { ...LISTE.eintraege[0], id: "fremd", ids: ["fremd"], meins: false }, w = bild({ liste: { ...LISTE, eintraege: [F], karten: [F], vorn: [F], vorlaeufig: true } });   // K11: der Platz des Eigenen steht oben, « nichts zugeteilt » wäre noch nicht wahr
    expect(w).toContain("Deine Fälle werden geladen"); expect(w).toContain("Das siehst du mit, zuständig sind andere"); expect(w).not.toContain("Dir selbst ist nichts zugeteilt"); expect(w.indexOf("Deine Fälle werden geladen")).toBeLessThan(w.indexOf("Das siehst du mit"));
    expect(bild({ liste: { ...LISTE, karten: [], vorn: [], vorlaeufig: false, laedt: [] } })).toMatch(/Deine Fälle werden geladen/);   // nie « 0 von 2 », auch ohne das Zeichen
    const viele = { ...LISTE, karten: [...LISTE.vorn, { ...LISTE.vorn[0], id: "mehr" }] }, t = bild({ liste: { ...viele, laedt: ["Aufgaben"] } }); expect(t).toContain('data-eintrag="mehr"'); expect(t).not.toMatch(/\d+ von \d+|Alle zeigen|<b>\d+<\/b> (offen|Zeile)/);   // kein Gesamt, solange etwas unterwegs ist
    expect(bild({ liste: { ...LISTE, eintraege: [], karten: [], vorn: [], vorlaeufig: false, nichtGelesen: [], laedt: [] } })).toContain("Gerade liegt nichts bei dir.");
    const k = [...LISTE.vorn, { ...LISTE.vorn[0], id: "mehr" }]; expect(bild({ liste: { ...LISTE, karten: k } })).toContain('data-eintrag="mehr"');
  });
  it("ein anderer Bildschirm öffnet oben; ein Nein lässt die Seite, wo sie ist", () => {
    const flaeche = { scrollTop: 900, scrollHeight: 2000, clientHeight: 700, scrollTo({ top, behavior }) { if (behavior === "instant") this.scrollTop = top; } }, el = { parentElement: flaeche }; vi.stubGlobal("document", { body: {}, scrollingElement: null }); vi.stubGlobal("getComputedStyle", () => ({ overflowY: "auto" }));
    try { expect(obenDanach(el, () => "nicht_offen")).toBe("nicht_offen"); expect(flaeche.scrollTop).toBe(900); obenDanach(el, () => ""); expect(flaeche.scrollTop).toBe(0); } finally { vi.unstubAllGlobals(); }
  });
  it("Schlüssel AUS, ohne Büroprofil: genau der Schirm von gestern, nichts wird gelesen", () => {
    const Alt = (p) => <i>{JSON.stringify(p)}</i>, porten = new Proxy({}, { get: () => { throw new Error("gelesen"); } });
    const mal = (an, drole, p = {}) => { const W = mitZwillingNeu(Alt, { an: () => an, akteur: () => ({ drole }), porten }); return renderToStaticMarkup(<W {...p} />); };
    const gestern = renderToStaticMarkup(<Alt />);
    expect(mal(false, "chefin")).toBe(gestern); expect(mal(true, "mitarbeiter")).toBe(gestern); expect(mal(true, null)).toBe(gestern);
    expect(mal(false, "chefin", { eingebettet: true })).toBe(renderToStaticMarkup(<Alt eingebettet />));
  });
  it("in der Lage: der Block von früher (Signale, Vertretung), darunter die kleine Karte auf einer geschlossenen Zeile, ohne zweite Liste; Zahlen der Aufträge und ein Knopf zur Seite", () => {
    const Alt = vi.fn(() => <i>alt</i>), W = mitZwillingNeu(Alt, { an: () => true, akteur: () => ({ drole: "chefin" }), porten: { jetzt: () => BEISPIEL_JETZT, stand: () => null, abonnieren: () => () => {} } });
    const g = (status, anzahl, meins = true) => ({ status, anzahl, meins }), k = (p) => renderToStaticMarkup(<MeinZwillingKarte getan={GETAN} vorschlaege={{ mindestens: false, gruppen: [g("wartet_ja", 1), g("vorschlag", 30), g("vorschlag", 9, false)] }} {...p} />);
    const h = renderToStaticMarkup(<W eingebettet />); expect(h).toContain("Was dein Zwilling getan hat"); expect(h).not.toContain("mein-zwilling-karte"); /* Z1 25.12 : geschlossen zeichnet und liest sie nichts */ expect(h).not.toContain("Was jetzt bei dir liegt"); expect(h.indexOf("<i>alt</i>")).toBeGreaterThan(-1); expect(h.indexOf("<i>alt</i>")).toBeLessThan(h.indexOf("lage.zwilling-karte")); expect(k()).toContain("mein-zwilling-karte"); expect(h).toMatch(/<details[^>]*lage\.zwilling-karte/); expect(h).not.toMatch(/<details[^>]* open/); expect(Alt.mock.calls[0][0]).toMatchObject({ eingebettet: true });
    expect(k()).toContain("1 Auftrag wartet auf ein Ja · 30 Vorschläge sind noch offen"); expect(k({ vorschlaege: null })).toContain("Nicht gelesen: Aufträge des Zwillings"); expect(k({ vorschlaege: null, getan: null }).match(/Nicht gelesen/g)).toHaveLength(1);
  });
  it("Schlüssel AN: der alte Schirm wird erst auf Wunsch gebaut", () => {
    const Alt = vi.fn(() => <i>alt</i>), W = mitZwillingNeu(Alt, { an: () => true, akteur: () => ({ drole: "chefin" }), porten: { jetzt: () => BEISPIEL_JETZT, useListe: () => LISTE, stand: () => null, abonnieren: () => () => {} } });
    const h = renderToStaticMarkup(<W />); expect(h).toContain("mein-zwilling-neu"); expect(h).toContain("Alle Funktionen und Abläufe"); expect(Alt).not.toHaveBeenCalled();
  });
  it("Stil: keine px außer 1px, keine Farbe im Klartext", () => {
    const css = fs.readFileSync(new URL("../mein.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect((css.match(/[\d.]+px/g) || []).filter((x) => x !== "1px")).toEqual([]); expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
  it("ordre que ce profil ne décide pas : la phrase du serveur à la place des boutons ; clé éteinte : comme hier", () => {
    const E = "Das entscheidet: Fuhrpark, Einsatzleitung, Geschäftsführung.", g = (p) => bild({ vorschlaege: { mindestens: false, gruppen: [{ id: "g", geste: "g", thema: "Thema", status: "vorschlag", sammel: "nein", meins: true, anzahl: 2, ids: ["1", "2"], bis: null, auftraege: null, ...p }] } });
    expect(g({ darf: false, meins: false, entscheidet: E })).toContain(E); expect(g({ darf: false, meins: false, entscheidet: E })).not.toContain("Alle verwerfen"); expect(g({ darf: false, meins: false, entscheidet: E })).toContain("Ansehen");
    expect(g({ darf: true })).toBe(g({})); expect(g({})).toContain("Alle verwerfen"); expect(g({ darf: "teils" })).toContain("Alle verwerfen");
    const u = (a) => bild({ onKlaeren: nichts, unklar: unklareVon({ anzahl: 1, zeilen: [{ id: "u", geste: "x", status: "fehler", entwurf: {}, ...a }] }) });
    expect(u({ darf_entscheiden: false, entscheidet: E })).toContain(E); expect(u({ darf_entscheiden: false, entscheidet: E })).not.toContain("Noch einmal ausführen"); expect(u({ darf_entscheiden: true, entscheidet: E })).toBe(u({}));
  });
  it("ordre du Chef, 19:40 : la liste d'abord, une ligne par chose ; tout le reste fermé dessous, avec son nombre ; « nicht gelesen » se voit sans ouvrir", () => {
    const h = bild({ liste: { ...LISTE, nichtGelesen: ["Fuhrpark"], laedt: [] }, unklar: null, getan: null, weiteres: () => null }), vor = h.slice(0, h.indexOf("zn-fach"));
    expect(vor).not.toMatch(/Sonst:|Mehr dazu|Stand \d|Nicht gelesen|class="zn-karte"/); expect(h).not.toMatch(/<details[^>]* open/);
    for (const a of ["zn.getan", "zn.danach", "zn.vorschlaege", "zn.weiteres", "zn.seite"]) expect(h.indexOf(a)).toBeGreaterThan(vor.length);
    expect(h).toContain("<small>2 Teile nicht gelesen</small>"); expect(h).toContain("<small>nicht gelesen</small>"); expect(h).toContain("Nicht gelesen: Unklare Aufträge · Fuhrpark");
  });
});
