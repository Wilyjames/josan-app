import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { lageVon, passtZu, stufeVon } from "../lage.js";
import MeinZwillingNeu from "../MeinZwillingNeu.jsx";
import { lohnFall, lohnSatz, lohnStand, lohnStandSetzen, lohnStandVergessen, monatWort } from "../../../zwillingZustand/lohnStand1223.js";
import { bandStand } from "../../../zwillingRegler/etape5/gesten.js";
const H = "2030-01-09";   // un mercredi
const e = (id, tag, m = {}) => ({ id, ids: [id], was: `Fall ${id}`, regel: "x", tag, bis: tag, dringend: false, meins: true, folge: null, geste: "Öffnen", warumDu: "", ziel: { pfad: "/lage" }, ...m });
const K = [e("p", H, { regel: "panne", bis: "heute" }), e("alt", "2030-01-07"), e("mo", "2030-01-10", { bis: "morgen, 06:00 Uhr" }), e("so", "2030-01-13"), e("nw", "2030-01-14"), e("ohne", null), e("fremd", "2030-01-11", { meins: false })];
afterEach(() => { lohnStandVergessen(); vi.restoreAllMocks(); });

describe("die Lage in einem Satz", () => {
  it("jede Karte steht in genau einer Gruppe ; eine Panne von morgen passiert nicht gerade", () => {
    expect(K.map((x) => stufeVon(x, H))).toEqual(["jetzt", "heute", "heute", "woche", "spaeter", "spaeter", "woche"]); expect(stufeVon(e("q", "2030-01-11", { regel: "panne" }), H)).toBe("woche");
    expect(stufeVon(e("s", "2030-01-13"), "2030-01-13")).toBe("heute"); const l = lageVon(K, H); expect(l.stufen.reduce((n, x) => n + x.eintraege.length, 0)).toBe(K.length); expect(new Set(l.stufen.flatMap((x) => x.eintraege.map((y) => y.id))).size).toBe(K.length);
  });
  it("der Satz zählt nur das Eigene, nennt Überfälliges und die nächste Frist", () => {
    expect(lageVon(K, H).satz).toBe("3 Sachen brauchen dich heute, eine ist überfällig. Nächste Frist: heute. 3 weitere haben noch Zeit. Eine Sache liegt bei anderen.");
    expect(lageVon([K[1]], H).satz).toBe("Eine Sache braucht dich heute, sie ist überfällig."); expect(lageVon([K[4]], H).satz).toBe("Heute eilt nichts bei dir. Eine Sache hat noch Zeit."); expect(lageVon([K[6]], H).satz).toBe("Dir selbst ist nichts zugeteilt. Eine Sache liegt bei anderen.");
  });
  it("Suche in dem, was die Karte schreibt", () => { expect(K.filter((x) => passtZu(x, "FALL so")).map((x) => x.id)).toEqual(["so"]); expect(passtZu(K[0], "  ")).toBe(true); });
  const bild = (l, p = {}) => renderToStaticMarkup(<MeinZwillingNeu heute={H} liste={{ eintraege: K, karten: K, vorn: K.slice(0, 5), gruppen: [], danach: [], nichtGelesen: [], laedt: [], neue: 0, ...l }} vorschlaege={{ gruppen: [], mindestens: false }} getan={{ zeilen: [], andere: null, mehr: 0 }} onZiel={() => {}} {...p} />);
  it("ein Knopf je Gruppe mit ihrer Zahl ; solange noch geladen wird, keine Zahl", () => {
    const h = bild(); expect([...h.matchAll(/data-stufe="(\w+)"[^>]*><b>(\d+)/g)].map((m) => `${m[1]} ${m[2]}`)).toEqual(["jetzt 1", "heute 2", "woche 2", "spaeter 2"]); expect(h).toContain("(7)"); expect(h.indexOf("zn.dringlichkeit")).toBeGreaterThan(h.indexOf("zn.jetzt")); expect(h.match(/data-art="haupt"/g).length).toBe(1);
    expect(bild({ laedt: ["Aufgaben"] })).not.toContain("zn-stufe"); expect(bild({ vorlaeufig: true })).not.toContain("brauchen dich");
  });
  it("Lohn : eine Zahl, kein Name, kein Betrag ; ohne Angabe steht nichts da", () => { expect(bild({}, { lohnStand: { was: "Dezember 2029: 3 schwere Punkte verhindern den Abschluss", unter: "x", geste: "Punkte ansehen", ziel: { pfad: "/lohnauto" }, punkte: 3 } })).toContain('data-lohn="3"'); expect(bild()).not.toContain("zn.lohn");
    const h = bild({}, { lohnStand: { was: "x", unter: "y", eigen: true } }); expect(h.indexOf("zn.lohn")).toBeLessThan(h.indexOf("zn.jetzt")); expect(lageVon([K[6]], H, { sonst: true }).satz).toContain("Sonst ist dir nichts zugeteilt."); });
});
describe("das Band « Zwilling · Lohn »", () => {
  const band = (view, lohn) => bandStand({ profil: "lohn", view, welt: {}, ansichten: ["lohn", "lohnauto"], faelle: [], lohn });
  it("noch nicht geprüft ist nicht « ruhig », sondern nicht gemessen, mit dem Weg zur Prüfung", () => {
    const f = lohnFall("lohn", ["lohn", "lohnauto"]), s = band("lohn", f); expect([s.anzahl, s.ungemessen, s.beste.sicht]).toEqual([0, 1, "lohnauto"]); expect(band("lohn", lohnFall("lohn", ["lohn"])).beste).toBe(null);
  });
  it("119 Punkte : eine Ursache, eine dringende Zeile mit der Zahl ; geschlossen oder frei : ruhig", () => {
    lohnStandSetzen({ monat: "2029-12", punkte: 119, geschlossen: false }); const s = band("lohnauto", lohnFall("lohnauto", ["lohnauto"])); expect([s.anzahl, s.schwere, s.beste.text]).toEqual([1, "rot", "Dezember 2029: 119 schwere Punkte verhindern den Abschluss"]);
    lohnStandSetzen({ monat: "2029-12", punkte: 119, geschlossen: true }); expect(lohnFall("lohnauto", ["lohnauto"])).toBe(null); lohnStandSetzen({ monat: "2029-12", punkte: 0 }); expect(band("lohn", lohnFall("lohn", ["lohnauto"]))).toMatchObject({ anzahl: 0, ungemessen: 0 });
  });
  it("Unlesbares ändert nichts ; andere Bildschirme und Schlüssel aus : das Band von gestern", () => {
    lohnStandSetzen({ monat: "Dezember", punkte: 3 }); lohnStandSetzen({ monat: "2029-12", punkte: NaN }); expect(lohnStand()).toBe(null); expect(monatWort("2029-13")).toBe(null); expect(lohnSatz({ monat: "2029-12", punkte: 1 })).toBe("Dezember 2029: 1 schwerer Punkt verhindert den Abschluss");
    // rien de grave, mais la clôture compte encore des points : l'écran ne dit pas « nichts verhindert den Abschluss »
    lohnStandSetzen({ monat: "2029-12", punkte: 24, leicht: true }); expect(lohnSatz(lohnStand())).toBe("Dezember 2029: 24 Punkte sind vor dem Abschluss noch offen"); expect(band("lohnauto", lohnFall("lohnauto", ["lohnauto"]))).toMatchObject({ anzahl: 1, schwere: "orange" }); lohnStandVergessen();
    expect(lohnFall("plan", ["lohnauto"])).toBe(null); expect(band("lohn", null)).toMatchObject({ anzahl: 0, ungemessen: 0, beste: null });
  });
});
