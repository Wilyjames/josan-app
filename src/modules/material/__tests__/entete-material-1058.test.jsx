// n°1058-a · ENTÊTES : Material (vues `material` et `matverfolgung`) sur le MODÈLE de Personal (ordre du propriétaire,
// relayé M3, bus flgn, 09:15Z : « Je ne veux plus les entêtes … Material … »). Clé `ui:entete_alle_1123` (socle n°1058).
// AN  : l'écran ne rend plus sa scène (ModulKopf : anneau, phrase, gros boutons) ni ModulBereiche ; il ANNONCE ses
//       Bereiche à la bande du Ressort (useModulBandMelden), comme n°1055 (UnterkunftBereich).
// AUS : l'écran d'aujourd'hui, octet pour octet (empreinte du rendu de la base de1b1cdadb, heure figée).
// ROUGE sur de1b1cdadb (la scène est encore là sous AN, rien n'est annoncé), VERT avec le correctif.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { createHash } from "node:crypto";

const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
const MAT = { rueckgaben: [{ id: "r1", status: "pruefung" }], inventar: [{ id: "a1", name: "Bohrhammer", bestand: 1, mindest: 5 }], bewegungen: [], miete: [] };
const MAT_PROPS = { seg: "woche", setSeg: () => {}, mat: MAT, engpass: [{ id: "e1" }], total: 3, wocheText: "KW 48", week: null, weeks: [], stammdaten: null, drole: "admin" };
const QR_PROPS = { mat: { inventar: [], bewegungen: [], rueckgaben: [] }, weeks: [], mitarbeiter: [], wer: "Test", toast: () => {} };

async function lade(karte) {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-23T10:00:00Z"));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const gemeldet = [];
  vi.doMock("../../gemeinsam/enteteModell.js", async (orig) => {
    const M = await orig();
    return { ...M, useModulBandMelden: (view, daten) => { gemeldet.push([view, daten]); return M.useModulBandMelden(view, daten); } };
  });
  const Kopf = (await import("../components/MaterialModulKopf.jsx")).default;
  const Qr = (await import("../components/MaterialVerfolgung.jsx")).default;
  return { Kopf, Qr, gemeldet };
}
afterEach(() => { vi.doUnmock("../../gemeinsam/enteteModell.js"); vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

const AUS = { "ui:entete_modell_1123": "an" };                                   // la carte prod d'aujourd'hui (1055 AN, 1058 absente)
const AN = { "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an" };

describe("n°1058-a · Material sous ui:entete_alle_1123", () => {
  it("AN · Material : ni scène ni ModulBereiche ; recherche, Postfach gardés ; les 5 Bereiche annoncés (l'ouvert = planung)", async () => {
    const { Kopf, gemeldet } = await lade(AN);
    const html = r(h(Kopf, MAT_PROPS));
    expect(html).not.toContain('data-anker="material.kopf"');
    expect(html).not.toContain('data-anker="material.bereiche"');
    expect(html).not.toContain("material.kopf-rueckgaben");
    expect(html).toContain('data-anker="material.postfach"');
    expect(html).toContain("Material durchsuchen");
    const m = gemeldet.filter(([v, d]) => v === "material" && d).pop();
    expect(m).toBeTruthy();
    expect(m[1].bereiche.map((b) => b.id)).toEqual(["planung", "lager", "analyse", "verfolgung", "miete"]);
    expect(m[1].aktiv).toBe("planung");
    expect(typeof m[1].onWahl).toBe("function");
    expect(m[1].zahlReiter.planung).toEqual([{ seg: "woche", n: 1 }, { seg: "ar", n: 1 }]);
  });
  it("AN · Material : chaque cible des gros boutons supprimés reste atteignable par une pastille (ar, woche, miete, verfolgung)", async () => {
    const { Kopf, gemeldet } = await lade(AN);
    const gew = []; r(h(Kopf, { ...MAT_PROPS, setSeg: (x) => gew.push(x) }));
    const m = gemeldet.filter(([v, d]) => v === "material" && d).pop()[1];
    const segs = m.bereiche.flatMap((b) => b.segs);
    for (const ziel of ["ar", "woche", "miete", "verfolgung"]) expect(segs).toContain(ziel);
    m.onWahl("verfolgung"); m.onWahl("miete");
    expect(gew).toEqual(["verfolgung", "miete"]);
  });
  it("AN · Material-QR autonome : ni scène ni ModulBereiche ; les 3 Bereiche annoncés pour `matverfolgung`", async () => {
    const { Qr, gemeldet } = await lade(AN);
    const html = r(h(Qr, QR_PROPS));
    expect(html).not.toContain('data-anker="material-qr.kopf"');
    expect(html).not.toContain('data-anker="material-qr.bereiche"');
    expect(html).toContain('data-anker="matverfolgung"');
    const m = gemeldet.filter(([v, d]) => v === "matverfolgung" && d).pop();
    expect(m).toBeTruthy();
    expect(m[1].bereiche.map((b) => b.id)).toEqual(["ueberblick", "pruefen", "archiv"]);
    expect(m[1].aktiv).toBe("ueberblick");
  });
  it("AN · Material-QR eingebettet (Bereich QR de Material) : rien n'est annoncé pour `matverfolgung` (Material porte la bande)", async () => {
    const { Qr, gemeldet } = await lade(AN);
    r(h(Qr, { ...QR_PROPS, eingebettet: true }));
    expect(gemeldet.filter(([v, d]) => v === "matverfolgung" && d)).toEqual([]);
  });
  it("AN · la bande du Ressort Material (shell) : titre + les pastilles annoncées, l'ouverte en or, ni compacte ni einzeln ; un clic ouvre le Bereich", async () => {
    const { Kopf, gemeldet } = await lade(AN);
    const gew = []; r(h(Kopf, { ...MAT_PROPS, setSeg: (x) => gew.push(x) }));
    const M = await import("../../gemeinsam/enteteModell.js");
    const Z = (await import("../../gemeinsam/ZentraleBand.jsx")).default;
    const NAV = [["MATERIAL", [["material", "Material", null], ["matverfolgung", "Material-QR", null]]]];
    M.modulBandMelden("material", gemeldet.filter(([v, d]) => v === "material" && d).pop()[1]);
    const html = r(h(Z, { view: "material", nav: NAV, go: () => {} }));
    for (const id of ["planung", "lager", "analyse", "verfolgung", "miete"]) expect(html).toContain(`data-anker="zentrale.material.${id}"`);
    expect(html).toMatch(/class="zentrale-glied an"[^>]*data-anker="zentrale.material.planung"/);
    // socle v3 : après les Bereiche, l'autre module du Ressort reste en pastille (Material-QR), et un clic passe par `go`
    expect(html.indexOf('data-anker="zentrale.material.miete"')).toBeLessThan(html.indexOf('data-anker="zentrale.material.matverfolgung"'));
    expect(html).not.toContain('data-anker="zentrale.material.material"');
    expect(html).not.toContain("data-kompakt");
    expect(html).not.toContain("data-einzeln");
    for (const g of M.modulBandGlieder(gemeldet.filter(([v, d]) => v === "material" && d).pop()[1])) g.waehle();
    expect(gew).toEqual(["woche", "bestand", "verbrauch", "verfolgung", "miete"]);
  });
  it("AUS (carte prod) : rien n'est annoncé, et les deux écrans rendent l'octet de la base de1b1cdadb", async () => {
    const { Kopf, Qr, gemeldet } = await lade(AUS);
    const k = r(h(Kopf, MAT_PROPS)), q = r(h(Qr, QR_PROPS)), qe = r(h(Qr, { ...QR_PROPS, eingebettet: true }));
    expect(gemeldet.filter(([, d]) => d)).toEqual([]);
    expect(k).toContain('data-anker="material.kopf"');
    expect(q).toContain('data-anker="material-qr.kopf"');
    // 26.12.2026 : zwei Emojis sind jetzt gezeichnet (Scannen, offene Rückgaben). Zurückgesetzt ergibt sich die alte Ausgabe Zeichen für Zeichen.
    const alt = (s) => { const z = ["📷", "↩"]; return s.replace(/<span class="zeichen"[^>]*>.*?<\/span>/g, () => z.shift() ?? "?"); };
    expect({ k: sha(k), q: sha(alt(q)), qe: sha(alt(qe)) }).toEqual(BASIS);
  });
});
// Empreintes du rendu AUS sur la base de1b1cdadb (mêmes props, 2026-11-23T10:00:00Z).
const BASIS = { k: "9218aea1028cb83b", q: "8455f8847c7a4ef0", qe: "16caf50b8ac5640a" };
