// ============================================================
//  Fenêtre C · lot LANGUE-2 (19.12.2026 ; AUDIT-14-15 E-L1 à E-L4, CORRECTIONS-AUDIT A24) — clé fix:v2_sprache_1219, AUS.
//  Les moteurs ausfuehrung et autonomie sont « an » en prod : leurs textes ne changent que sous la clé, lue dans la carte que
//  l'appelant leur passe déjà (aucun import ajouté, moteurs purs).
//   E-L1 « Keine Tür des Moduls angeschlossen. » → « Keine Schnittstelle des Moduls angeschlossen. » (ausfuehren.js)
//   E-L2 « Kein bestehender Autopilot-Geste … » → « Kein bestehender Autopilot-Schritt … » (tore.js)
//   E-L3 « … den bestehenden Geste aus. » → « … den bestehenden Schritt aus. » (tore.js)
//   E-L4 « Geste und eigene Schutzregel » → « Schritt und eigene Schutzregel » (zulaessigkeit.js, punkte[1])
//  Clé AUS (absente, « aus », « AN », « true », vide) : la sortie d'avant, à l'octet.
// ============================================================
import { describe, it, expect } from "vitest";
import { torPruefen } from "../tore.js";
import { ausfuehren } from "../ausfuehren.js";
import { vorAnwendung } from "../vorpruefung.js";
import { gesteZulaessig } from "../../autonomie/zulaessigkeit.js";
import { dossierBereit, LAGE, GELESEN, alleRechte } from "./_bank.js";

const K = "fix:v2_sprache_1219";
const AUS = [undefined, "aus", "AN", "true", ""];
const mitKey = (lage, w) => ({ ...lage, karte: { ...lage.karte, ...(w === undefined ? {} : { [K]: w }) } });
const mit = (stufe, w) => mitKey({ ...LAGE, stufen: { res: stufe, geld: 5, verw: 4, plan: 5 } }, w);
const res = (geste, mehr = {}) => ({ geste, modul: "fuhrpark", art: "umkehrbar", ...mehr });

describe("E-L2 / E-L3 · tore.js", () => {
  it("allein : « den bestehenden Schritt » sous la clé ; AUS : « Geste » comme avant", () => {
    const o = res("res-fz-bedarf-zuordnen");
    for (const w of AUS) expect(torPruefen(o, mit(4, w), { recht: true }).grund, String(w)).toBe("Stufe 4: Josan führt den bestehenden Geste aus.");
    expect(torPruefen(o, mit(4, "an"), { recht: true })).toMatchObject({ modus: "allein", grund: "Stufe 4: Josan führt den bestehenden Schritt aus." });
  });
  it("geste inconnu : « Kein bestehender Autopilot-Schritt » sous la clé ; AUS : comme avant ; même modus", () => {
    const o = res("gibt-es-nicht-1219");
    for (const w of AUS) expect(torPruefen(o, mit(4, w), { recht: true }).grund, String(w)).toBe("Kein bestehender Autopilot-Geste „gibt-es-nicht-1219“: die V2 erfindet keinen neuen.");
    expect(torPruefen(o, mit(4, "an"), { recht: true })).toMatchObject({ modus: "verboten", grund: "Kein bestehender Autopilot-Schritt „gibt-es-nicht-1219“: die V2 erfindet keinen neuen." });
  });
  it("seul le texte change : modus, domaene, stufe identiques AN / AUS", () => {
    for (const g of ["res-fz-bedarf-zuordnen", "gibt-es-nicht-1219", "res-fg-bestaetigen"]) {
      const a = torPruefen(res(g), mit(4), { recht: true }), b = torPruefen(res(g), mit(4, "an"), { recht: true });
      expect({ ...b, grund: null }, g).toEqual({ ...a, grund: null });
    }
  });
});

describe("E-L1 · ausfuehren.js (sans main du module)", () => {
  const lauf = async (w) => { const d = dossierBereit(); return ausfuehren(d, { lage: mitKey(LAGE, w), haende: {}, nachsehen: async () => "unbekannt", pruefung: vorAnwendung(d, { quellen: GELESEN }), rechte: alleRechte(d) }); };
  it("« Keine Schnittstelle des Moduls angeschlossen. » sous la clé ; AUS : « Tür » comme avant ; même protocole sinon", async () => {
    const alt = await lauf(undefined);
    const ohne = alt.protokoll.filter((p) => p.stand === "ohne_hand");
    expect(ohne.length).toBeGreaterThan(0);
    expect(ohne.every((p) => p.grund === "Keine Tür des Moduls angeschlossen.")).toBe(true);
    for (const w of AUS) expect(JSON.stringify((await lauf(w)).protokoll), String(w)).toBe(JSON.stringify(alt.protokoll));
    const neu = await lauf("an");
    expect(neu.protokoll.filter((p) => p.stand === "ohne_hand").map((p) => p.grund)).toEqual(ohne.map(() => "Keine Schnittstelle des Moduls angeschlossen."));
    expect(neu.protokoll.map((p) => ({ ...p, grund: p.stand === "ohne_hand" ? null : p.grund }))).toEqual(alt.protokoll.map((p) => ({ ...p, grund: p.stand === "ohne_hand" ? null : p.grund })));
  });
});

describe("E-L4 · zulaessigkeit.js (punkte[1])", () => {
  const lage = (w) => ({ karte: { "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an", ...(w === undefined ? {} : { [K]: w }) }, seite: { global: 4 }, recht: { verantwortlich: true, ausfuehrend: true }, quellen: { plan: "gelesen" }, jetzt: "2026-12-16T10:00:00Z" });
  const g = { id: "res-fz-bedarf-zuordnen", domaene: "res", noetig: 4 };
  it("« Schritt und eigene Schutzregel » sous la clé ; AUS : le même objet qu'avant", () => {
    const alt = gesteZulaessig(g, lage());
    expect(alt.punkte[1]).toBe("Geste und eigene Schutzregel");
    for (const w of AUS) expect(gesteZulaessig(g, lage(w)).punkte, String(w)).toBe(alt.punkte);
    const neu = gesteZulaessig(g, lage("an"));
    expect(neu.punkte).toEqual({ ...alt.punkte, 1: "Schritt und eigene Schutzregel" });
    expect(Object.isFrozen(neu.punkte)).toBe(true);
    expect({ ...neu, punkte: null }).toEqual({ ...alt, punkte: null });
  });
});
