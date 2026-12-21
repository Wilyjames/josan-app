// ============================================================
//  V2 · Lot « Büro / Strategie » (fenêtre P, 18.12.2026) — clé concept:v2_zwilling_echt_1218 :
//   AUS (absente, « aus », « AN », « true », « », « ein ») : les écrans rendent la même chose qu'avec la clé absente ;
//   Büro : les quatre listes depuis la réponse du serveur et le CHOIX de l'absent (aucune absence lue), sans paie ;
//   Strategie : le plan réel chargé (forme stockée) → realZustand → strategieVergleich ; semaines non chargées dites ;
//   coût non saisi « nicht gemessen » ; aucune écriture, un seul appel serveur, en lecture.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT } from "../schalter.js";
import { V2Steuerung, V2Szenarien, V2Modi, StrategieEcht } from "../V2Zwilling.jsx";
import { bueroBild, bueroKonten, bueroPorten, bueroFehlerText, strategieEcht, wochenAbdeckung } from "../echt.js";
import { welt4Wochen } from "../../../ziel/__tests__/_welt4wochen.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const D2 = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an" };
const alle = () => [r(h(V2Steuerung, { tabs: [["ziele", "Ziele"]] })), r(h(V2Szenarien)), r(h(V2Modi))].join("\n");

// réponse inventée, forme de zwilling_buero_offen_lesen
export const ANTWORT = Object.freeze({
  profile: [
    { profil: "einsatzleiter", konten: [{ id: "k1", name: "Testkonto Eins" }, { id: "k2", name: "Testkonto Zwei" }], vertretung: "chefin" },
    { profil: "fuhrpark", konten: [{ id: "k3", name: "Testkonto Drei" }], vertretung: "chefin" },
    { profil: "unterkunft", konten: [{ id: "k4", name: "Testkonto Vier" }], vertretung: null },
    { profil: "chefin", konten: [{ id: "k5", name: "Testkonto Fünf" }], vertretung: null },
  ],
  offen: [
    { id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", schwere: "rot", profile: ["einsatzleiter"], inhaber: [] },
    { id: "f2", titel: "Fahrzeug prüfen", frist: "2026-12-22", schwere: "orange", profile: ["fuhrpark"], inhaber: [] },
    { id: "f3", titel: "Bett buchen", frist: "2026-12-20", schwere: "info", profile: ["unterkunft"], inhaber: [] },
    { id: "f4", titel: "Mitarbeitende fragen", frist: null, schwere: "info", profile: ["mitarbeiter"], inhaber: [] },
  ],
  tag: "2026-12-18", gelesen_am: "2026-12-18T20:00:00Z",
});

describe("clé AUS : à l'identique", () => {
  it.each([["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente, à l'octet", (v) => {
    schalterLeserSetzen(() => D2);
    const ohne = alle();
    schalterLeserSetzen(() => ({ ...D2, [V2_ZWILLING_ECHT]: v }));
    expect(alle()).toBe(ohne);
  });
});

describe("Büro (E1-423) sur la réponse du serveur", () => {
  it("les comptes du bureau, triés par nom, une fois chacun", () => {
    expect(bueroKonten(ANTWORT).map((k) => k.name)).toEqual(["Testkonto Drei", "Testkonto Eins", "Testkonto Fünf", "Testkonto Vier", "Testkonto Zwei"]);
  });
  it("personne n'est choisi : rien n'est fällig", () => {
    expect(bueroBild(ANTWORT, []).faellig).toEqual([]);
  });
  it("k1 absent : l'autre Träger du profil reprend", () => {
    const b = bueroBild(ANTWORT, ["k1"]);
    expect(b.faellig.map((x) => x.id)).toEqual(["f1"]);
    expect(b.uebernommen).toMatchObject([{ id: "f1", anProfil: "einsatzleiter", durch: ["Testkonto Zwei"] }]);
  });
  it("k3 et k4 absents : Vertretung = « Kapazität offen » (rien de mesuré), Unterkunft sans Vertretung = ohne Empfänger + 1re échéance", () => {
    const b = bueroBild(ANTWORT, ["k3", "k4"]);
    expect(b.kapazitaet).toMatchObject([{ id: "f2", anProfil: "chefin", grund: "Kapazität der Vertretung nicht gemessen" }]);
    expect(b.ohneEmpfaenger).toMatchObject([{ id: "f3", grund: "keine Vertretung eingestellt" }]);
    expect(b.ersteFrist).toBe("2026-12-20");
    expect(b.text).toBe("2 fällig · 0 übernommen · 1 Kapazität offen · 1 ohne Empfänger.");
  });
  it("Vertretung absente aussi → ohne Empfänger ; « mitarbeiter » n'est pas un profil du bureau", () => {
    const b = bueroBild(ANTWORT, ["k3", "k5"]);
    expect(b.ohneEmpfaenger).toMatchObject([{ id: "f2", grund: "Vertretung ebenfalls abwesend oder ohne Konto" }]);
    expect(JSON.stringify(b)).not.toContain("f4");
  });
  it("porte : un seul appel, en lecture ; refus → motif allemand", async () => {
    const rufe = [];
    const P = bueroPorten(async (n, a) => { rufe.push([n, a]); return ANTWORT; });
    expect(await P.lesen()).toBe(ANTWORT);
    expect(rufe).toEqual([["zwilling_buero_offen_lesen", {}]]);
    const nein = await bueroPorten(async () => { throw Object.assign(new Error("x"), { code: "42501" }); }).lesen();
    expect(bueroFehlerText(nein)).toBe("Nur für das Büro.");
    expect(bueroFehlerText(await bueroPorten(async () => { throw Object.assign(new Error("x"), { code: "55000" }); }).lesen())).toMatch(/^Ausgeschaltet/);
    expect((await bueroPorten(null).lesen()).fehler).toBe(true);
  });
});

describe("Strategie 30/90 sur le plan réel (forme stockée)", () => {
  const w = welt4Wochen({ standorte: 4 });
  const stand = { weeks: w.wochen, sd: w.stammdaten, verf: null };
  it("sans plan chargé : rien calculé, et l'écran le dit", () => {
    expect(strategieEcht(null, { heute: "2026-11-23" })).toMatchObject({ gelesen: false });
    expect(strategieEcht({ weeks: [] }, { heute: "2026-11-23" }).grund).toMatch(/nicht geladen/);
  });
  it("30 jours : 4 semaines lues sur 5, la 5e dite ; options saisies, coût saisi ou « nicht gemessen »", () => {
    const s = strategieEcht(stand, { heute: "2026-11-23", horizontTage: 30, optionen: [{ art: "einstellung", anzahl: 1, abTage: 7 }, { art: "schulung", anzahl: 2, abTage: 14, kosten: 1200 }] });
    expect(s.gelesen).toBe(true);
    expect(s.abdeckung.gelesen.length).toBe(4); expect(s.abdeckung.fehlt).toEqual(["2026-12-21"]);
    const e = s.ergebnis.optionen.find((o) => o.art === "einstellung"), sc = s.ergebnis.optionen.find((o) => o.art === "schulung");
    expect(e.kosten.text).toBe("nicht gemessen"); expect(sc.kosten.betrag).toBe(1200);
    expect(e.verfuegbarAb).toBe("2026-11-30");
    expect(e.annahmen.join(" ")).toMatch(/nie zum bestätigten Personal/);
    expect(s.schreibt).toBe(false);
  });
  it("wochenAbdeckung : 90 jours = 14 lundis", () => { expect(wochenAbdeckung([], "2026-12-18", 90).soll.length).toBe(14); });
  it("rendu sans plan : le bouton « Auf dem Plan rechnen », rien de calculé avant le clic", () => {
    const html = r(h(StrategieEcht, { stand: null, heute: "2026-11-23" }));
    expect(html).toContain('data-geste="v2-strategie-rechnen"');
    expect(html).not.toContain("data-strategie-ergebnis");
  });
});

describe("règles maison", () => {
  it("un seul appel serveur (lecture) ; aucune paie ; aucun <select> ; aucun px hors 1px", () => {
    const d = "src/modules/v2/ansicht/zwilling";
    const porte = lies(`${d}/BueroEcht.jsx`);
    expect(porte.match(/\.rpc\(/g)).toHaveLength(1);
    expect(porte).toMatch(/name !== "zwilling_buero_offen_lesen"/);
    const src = ["V2Zwilling.jsx", "BueroEcht.jsx", "echt.js", "schalter.js"].map((f) => lies(`${d}/${f}`)).join("\n");
    expect(src).not.toMatch(/<select/);
    expect(lies(`${d}/V2Zwilling.jsx`)).not.toMatch(/\.rpc\(|supabase/);
    expect(src).not.toMatch(/from ["'][^"']*(lohn|woche\.js|vertretungQuelle|AbwesenheitenView)/i);
    expect(src.match(/\b\d*\.?\d+px\b/g)?.filter((x) => x !== "1px") || []).toEqual([]);
  });
});
