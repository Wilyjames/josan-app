// HOTFIX material-artikelweise (Inhaber 02.11.2026) — « Le QR code est
// uniquement pour les articles. L'Ausgabe et la Rückgabe se font uniquement par
// rapport au chantier : pour l'Ausgabe il regarde le chantier, il voit tous les
// articles qui doivent partir, et au retour tous les articles qui doivent
// rentrer. » — « il les sort article par article ».
//
// ① Ausgabe-Liste je Baustelle aus dem Plan : geplant / draußen / noch / Vorschlag
// ② nicht geplanter Artikel (Scan / Auswahl) wird angehängt, nie doppelt
// ③ aktive Baustellen mit Plan erscheinen, auch ohne Material draußen
// ④ Artikel für Artikel : eine Ausgabe bucht EINEN Artikel, eine Rückgabe EINE Position
// ⑤ der Schirm : je Zeile ein Knopf, kein Sammel-Knopf mehr, Artikel-QR-Scan
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository as R } from "../repository.js";
import { baustellenGruppen, sammelAusgabePlan, sammelRueckgabePlan, sammelAusfuehren } from "../baustellenSicht.js";
import { ausgabeListe, ausgabeStand, baustellenMitPlan, scanZiel } from "../baustelleArtikelweise.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
});

const plan = (artikelId, name, menge, einheit = "Stück") => ({ artikelId, name, menge, einheit, regel: "vorhaltung", imBestand: !!artikelId });

describe("① Ausgabe-Liste je Baustelle", () => {
  it("geplant − draußen = noch ; Vorschlag durch das Lager begrenzt ; Fehlendes zuerst", () => {
    const gruppe = { baustelle: "Speyer", positionen: [{ artikelId: "a", menge: 4 }, { artikelId: "b", menge: 2 }] };
    const l = ausgabeListe({ planZeilen: [plan("a", "Leitkegel", 10), plan("b", "Bake", 2), plan("c", "Zaun", 6)],
      gruppe, frei: new Map([["a", 3], ["c", 10]]) });
    expect(l.map((z) => z.name)).toEqual(["Leitkegel", "Zaun", "Bake"]);
    expect(l[0]).toMatchObject({ geplant: 10, draussen: 4, noch: 6, imLager: 3, vorschlag: 3 });
    expect(l[1]).toMatchObject({ draussen: 0, noch: 6, vorschlag: 6 });
    expect(l[2]).toMatchObject({ noch: 0, vorschlag: 0 });
    expect(ausgabeStand(l)).toEqual({ artikel: 3, fehlen: 2, komplett: 1 });
  });
  it("ein geplanter Name ohne Lagerartikel bleibt sichtbar, ist aber nicht buchbar", () => {
    const [z] = ausgabeListe({ planZeilen: [plan(null, "Unbekannt", 5)] });
    expect(z).toMatchObject({ name: "Unbekannt", imBestand: false, noch: 5, vorschlag: 0 });
  });
});

describe("② nicht geplanter Artikel", () => {
  it("wird angehängt (geplant 0), ein geplanter nie doppelt", () => {
    const inventar = [{ id: "a", name: "Leitkegel" }, { id: "x", name: "Blitzer" }];
    const l = ausgabeListe({ planZeilen: [plan("a", "Leitkegel", 2)], inventar, frei: new Map([["a", 5], ["x", 2]]), extra: ["a", "x", "x"] });
    expect(l.map((z) => [z.artikelId, z.geplantJa])).toEqual([["a", true], ["x", false]]);
    expect(l[1]).toMatchObject({ geplant: 0, vorschlag: 1 });
    expect(scanZiel("x", { ausgabe: l })).toEqual({ imPlan: false, draussen: false });
    expect(scanZiel("a", { ausgabe: l, gruppe: { positionen: [{ artikelId: "a" }] } })).toEqual({ imPlan: true, draussen: true });
  });
});

describe("③ Baustellen mit Plan erscheinen auch ohne Material draußen", () => {
  const pl = new Map([["mainz", [plan("a", "Leitkegel", 3)]], ["worms", [plan("a", "Leitkegel", 1)]], ["alt", [plan("a", "x", 1)]]]);
  it("nur aktive Baustellen, keine Dopplung, hinter den echten Gruppen", () => {
    const g = [{ baustelle: "Worms", positionen: [{}], zurueck: [], positionenOffen: 1 }];
    const out = baustellenMitPlan(g, pl, ["Mainz", "Worms", "Ohne Plan"]);
    expect(out.map((x) => [x.baustelle, !!x.nurPlan])).toEqual([["Worms", false], ["Mainz", true]]);
  });
  it("ein Stand-Filter zeigt nur echte Gruppen ; Baustellen-Filter und Suche gelten", () => {
    expect(baustellenMitPlan([], pl, ["Mainz"], { status: "offen" })).toEqual([]);
    expect(baustellenMitPlan([], pl, ["Mainz", "Worms"], { baustelle: ["Worms"] }).map((x) => x.baustelle)).toEqual(["Worms"]);
    expect(baustellenMitPlan([], pl, ["Mainz", "Worms"], { suche: "kegel" }).length).toBe(2);
    expect(baustellenMitPlan([], pl, ["Mainz", "Worms"], { suche: "zzz" })).toEqual([]);
  });
});

describe("④ Artikel für Artikel, über die bestehende Tür", () => {
  const artikel = (name, bestand) => R.inventarSpeichern({ rolle: "material", name, kategorie: "absperrung", bestand, mindest: 0, preis: 1 });
  it("eine Ausgabe bucht genau EINEN Artikel auf die Baustelle", async () => {
    const k = await artikel("Leitkegel", 20); const b = await artikel("Bake", 5);
    const u = await R.uebersicht();
    const p = sammelAusgabePlan("Speyer", [{ artikelId: k.id, menge: 4 }], { wer: "Lager", empfaenger: "Timon", inventar: u.inventar });
    expect(p.fehler).toEqual([]);
    expect(p.buchungen).toHaveLength(1);
    const r = await sammelAusfuehren(R, p);
    expect(r.abgelehnt).toEqual([]);
    const g = baustellenGruppen({ ...(await R.uebersicht()), weeks: [] }).find((x) => x.baustelle === "Speyer");
    expect(g.positionen.map((x) => [x.artikelId, x.menge])).toEqual([[k.id, 4]]);
    expect(g.positionen.some((x) => x.artikelId === b.id)).toBe(false);
  });
  it("eine Rückgabe bucht EINE Position, die anderen bleiben offen", async () => {
    const k = await artikel("Leitkegel", 20); const b = await artikel("Bake", 5);
    for (const [a, m] of [[k, 4], [b, 2]]) await R.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "Speyer", menge: m, wer: "Lager", empfaenger: "Timon" });
    const g = baustellenGruppen({ ...(await R.uebersicht()), weeks: [] }).find((x) => x.baustelle === "Speyer");
    const pos = g.positionen.find((x) => x.artikelId === k.id);
    const p = sammelRueckgabePlan({ ...g, positionen: [pos] }, { [k.id]: { ok: 4 } }, { wer: "Lager" });
    expect(p.fehler).toEqual([]);
    expect(p.buchungen.every((x) => x.daten.artikelId === k.id)).toBe(true);
    await sammelAusfuehren(R, p);
    const g2 = baustellenGruppen({ ...(await R.uebersicht()), weeks: [] }).find((x) => x.baustelle === "Speyer");
    expect(g2.positionen.map((x) => [x.artikelId, x.menge])).toEqual([[b.id, 2]]);
  });
});

describe("⑤ der Schirm « Material je Baustelle »", () => {
  const SRC = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");
  it("je Zeile ein Knopf : Ausgeben und Zurück, kein Sammel-Knopf mehr", () => {
    expect(SRC).toMatch(/data-anker="material-artikel-ausgeben"/);
    expect(SRC).toMatch(/data-anker="material-artikel-zurueck"/);
    expect(SRC).not.toMatch(/material-sammel-rueckgabe-buchen/);
    expect(SRC).not.toMatch(/material-sammel-ausgabe-buchen/);
    expect(SRC).toMatch(/sammelAusgabePlan\(bs, \[\{ artikelId: z\.artikelId, menge \}\]/);
    expect(SRC).toMatch(/sammelRueckgabePlan\(\{ \.\.\.g, positionen: \[p\] \}/);
  });
  it("die Ausgabe liest den Plan der Baustelle ; der QR-Scan sucht den ARTIKEL in dieser Liste", () => {
    expect(SRC).toMatch(/planListeJeBaustelle\(weeks, inventar, bewegungen\)/);
    expect(SRC).toMatch(/ausgabeListe\(\{ planZeilen: planListeFuer\(planListe, bs\)/);
    expect(SRC).toMatch(/<MaterialScan inventar=\{inventar\}[^>]*onErkannt=/);
    expect(SRC).not.toMatch(/onBaustelle=/);
  });
  it("der Scan ist Pflicht : ohne Scan kein Knopf, und die Geste prüft es selbst noch einmal", () => {
    expect(SRC).toMatch(/istGescannt\(bs, "ausgabe", z\.artikelId\)\s*\?\s*<button[^>]*material-artikel-ausgeben/);
    expect(SRC).toMatch(/istGescannt\(g\.baustelle, "rueckgabe", p\.artikelId\)\s*\?\s*<button[^>]*material-artikel-zurueck/);
    expect(SRC).toMatch(/const ausgabeArtikel = async \(bs, z\) => \{\s*if \(!istGescannt\(bs, "ausgabe", z\.artikelId\)\) \{[^}]*return; \}/);
    expect(SRC).toMatch(/if \(!istGescannt\(g\.baustelle, "rueckgabe", p\.artikelId\)\) \{[^}]*return; \}/);
    expect((SRC.match(/data-anker="material-artikel-erst-scannen"/g) || []).length).toBe(2);
    // kein Weg an der Kamera vorbei : keine Artikel-Auswahl von Hand mehr
    expect(SRC).not.toMatch(/Weiteren Artikel/);
    expect(SRC).toMatch(/onErkannt=\{\(id, nr\) => gescannt\(id, nr\)\}/);
  });
  it("die Gesten bleiben nur mit Schreibrecht", () => {
    expect(SRC).toMatch(/darfSchreiben && g\.positionenOffen > 0 &&/);
    expect(SRC).toMatch(/darfSchreiben && \(\s*<button className="btn-ghost sm no-print" data-anker="material-sammel-ausgabe-baustelle"/);
  });
});

describe("⑥ die Bilanz einer Baustelle : zu geben, zurück, fehlt, defekt, Probleme", () => {
  it("liest nur, was das Magazin trägt — je Baustelle, ohne Storno", async () => {
    const { baustelleBilanz } = await import("../baustelleArtikelweise.js");
    const ausgabe = [
      { artikelId: "a", name: "Leitkegel", geplantJa: true, imBestand: true, noch: 6, imLager: 2 },
      { artikelId: null, name: "Sonderbake", geplantJa: true, imBestand: false, noch: 2, imLager: 0 },
      { artikelId: "b", name: "Bake", geplantJa: true, imBestand: true, noch: 0, imLager: 9 },
    ];
    const gruppe = { positionen: [{ artikelId: "b", name: "Bake", ueberfaellig: true, alterTage: 12, inPruefung: 1 }] };
    const bewegungen = [
      { typ: "rueckgabe", artikelId: "b", baustelle: "Speyer", menge: 1, zustand: "defekt", einheitNr: 3, ts: "2026-11-01T08:00:00Z" },
      { typ: "rueckgabe", artikelId: "b", baustelle: "Speyer", menge: 1, zustand: "gebraucht" },
      { typ: "schaden", artikelId: "a", baustelle: "Speyer", menge: 1 },
      { typ: "verlust", artikelId: "a", baustelle: "Speyer", menge: 2 },
      { typ: "verlust", artikelId: "a", baustelle: "Speyer", menge: 5, storniert: true },
      { typ: "verlust", artikelId: "a", baustelle: "Mainz", menge: 1 },
    ];
    const meldungen = [{ baustelle: "speyer", artikelId: "a", person: "Timon" }, { baustelle: "Mainz", artikel: "x" }];
    const b = baustelleBilanz({ baustelle: "Speyer", ausgabe, gruppe, bewegungen, meldungen, inventar: [{ id: "a", name: "Leitkegel" }, { id: "b", name: "Bake" }] });
    expect(b.zaehler).toEqual({ zuGeben: 2, zurueck: 1, fehlt: 4, defekt: 2, probleme: 2 });
    expect(b.fehlt.map((x) => x.art).sort()).toEqual(["bestand", "lager", "nichtErhalten", "verlust"]);
    expect(b.fehlt.find((x) => x.art === "lager")).toMatchObject({ name: "Leitkegel", menge: 4 });
    expect(b.defekt.map((x) => x.zustand).sort()).toEqual(["defekt", "schaden"]);
    expect(b.probleme.map((x) => x.art)).toEqual(["ueberfaellig", "pruefung"]);
  });
  it("der Schirm zeigt die Zähler je Baustelle und die Liste beim Öffnen ; Meldungen über den einzigen Richter", () => {
    const SRC = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");
    expect(SRC).toMatch(/data-anker="material-baustelle-bilanz-chips"/);
    expect(SRC).toMatch(/data-anker="material-baustelle-bilanz"/);
    expect(SRC).toMatch(/offeneMeldungen\(mat && mat\.nichtErhalten, bewegungen, \{ inventar \}\)/);
  });
});
