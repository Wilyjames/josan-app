// ============================================================
//  VERNETZUNG V6.reprise · terrain (17.12.2026) — recadrage de la Chefin : le plafond d'un pas = ce que le code permet.
//   ① QM-Freigabe : erteilen puis Rückgängig zurückziehen ; interrupteur GF : relu avant, la valeur d'avant revient ; ≤ 4
//   ② LN freigeben, Zustand, Archiv (dokumentAblage) : exécutent, ≤ 3 ; un refus de l'Ablage est levé, jamais compté
//   ③ les plafonds restants disent une raison technique ou légale (fait vor Ort, Art. 9, Unterschrift, fenêtre, Vorlage)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, auf } = vi.hoisted(() => { const R = { rufe: [], gf: false, refus: false, liste: [] };
  const auf = (n) => async (...a) => { R.rufe.push([n, ...a]); return R.refus ? { refus: { code: "keine_berechtigung" } } : {}; };
  return { R, auf }; });
vi.mock("../../../modules/projekte/qmFreigabe.js", async (orig) => ({ ...(await orig()), qmFreigabeRepository: { freigabeErteilen: auf("erteilen"), freigabeZurueckziehen: auf("zurueckziehen") } }));
vi.mock("../../dokument/ablage.js", async (orig) => ({ ...(await orig()), dokumentAblage: { liste: async () => R.liste, freigeben: auf("freigeben"), zustand: auf("zustand"), archivieren: auf("archivieren") } }));
vi.mock("../../../modules/maHeute/autopilotTerrain.js", async (orig) => ({ ...(await orig()),
  terrainMeldungGfLesen: async () => R.gf, terrainMeldungGfSetzen: async (an) => { R.rufe.push(["gf", an]); R.gf = an; return an; } }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, TERRAIN_GESTEN } from "../wirkung/terrain.js";
import { TERRAIN_REPRISE, TERRAIN_GRUENDE } from "../wirkung/terrainReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
beforeEach(() => { R.rufe = []; R.gf = false; R.refus = false; R.liste = [{ id: "d1", vorlage: "LNW-FWD", version: 1, zustand: "Entwurf", zuErgaenzen: [] }]; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · terrain · ① ≤ 4 avec Rückgängig", () => {
  it("QM-Freigabe erteilen ↔ zurückziehen ; interrupteur GF relu avant", async () => {
    const q = await lauf("te.phasec.kontrolle.qmFreigabeErteilen", { vorlage: "baustellenkontrolle", version: "3", drole: "qm" });
    expect(R.rufe.at(-1)).toEqual(["erteilen", { vorlage: "baustellenkontrolle", version: "3", von: "Zwilling", drole: "qm" }]);
    await q.x.rueckgaengig(q.e, {}, q.erg); expect(R.rufe.at(-1)[0]).toBe("zurueckziehen");
    const s = await lauf("te.maHeute.terrainEskalation.terrainEskalationGfSetzen", { an: true });
    expect(s.erg).toEqual({ vorher: false, nachher: true });
    await s.x.rueckgaengig(s.e, {}, s.erg); expect(R.gf).toBe(false);
    R.rufe = []; const s2 = await lauf("te.maHeute.terrainEskalation.terrainEskalationGfSetzen", { an: false });
    expect(s2.erg).toEqual({ vorher: false, nachher: false }); expect(R.rufe).toEqual([]);
    expect([gesteDeckel(q.x), gesteDeckel(s.x)]).toEqual([4, 4]);
  });
});

describe("V6.reprise · terrain · ② Ablage : ≤ 3, refus levé", () => {
  it("freigeben, Zustand, Archiv exécutent ; refus de la porte → erreur", async () => {
    await lauf("te.phasec.lnBuero.lnwFreigeben", { id: "d1" }); expect(R.rufe.at(-1)).toEqual(["freigeben", "d1", { von: "Zwilling", grund: "Vorschlag des Zwillings" }]);
    await lauf("te.phasec.lnBuero.dokumentZustandSetzen", { id: "d1", nach: "geprueft" }); expect(R.rufe.at(-1)[2]).toBe("geprueft");
    await lauf("te.phasec.dokumentArchiv.dokumentArchivieren", { id: "d1" }); expect(R.rufe.at(-1)[0]).toBe("archivieren");
    R.refus = true;
    await expect(lauf("te.phasec.dokumentArchiv.dokumentArchivieren", { id: "d2" })).rejects.toThrow(/keine_berechtigung/);
    for (const id of ["te.phasec.lnBuero.lnwFreigeben", "te.phasec.dokumentArchiv.dokumentArchivieren"]) expect(gesteDeckel(g(id))).toBe(3);
    expect(gesteDeckel(g("te.phasec.lnBuero.dokumentZustandSetzen"), { nach: "geprueft" })).toBe(3);   // 24.12. : 4 seulement entre Entwurf et zu ergänzen (terrain-rueckweg-1224.test.js)
  });
});

describe("V6.reprise · terrain · ③ raisons", () => {
  it("chaque plafond de la reprise a sa raison nommée ; plus aucune « Berührt Stunden und Lohn » par prudence", () => {
    for (const [id, r] of Object.entries(TERRAIN_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(TERRAIN_GRUENDE)).toContain(x.deckelGrund); }
    expect(TERRAIN_GESTEN.filter((x) => /Berührt Stunden und Lohn|nur die Chefin|nur ein Mensch$/.test(x.deckelGrund || "")).map((x) => x.id)).toEqual([]);
    expect(g("te.zeitbefund.abwesenheitZeitraum.abwesenheitEintragen").deckelGrund).toMatch(/Art\. 9/);
  });
});

describe("P4 (23.12.2026) · LN freigeben : les faits avant le Ja, jamais un trou non confirmé", () => {
  const LN = "te.phasec.lnBuero.lnwFreigeben";
  const buero = (extra = {}) => ({ id: "d1", vorlage: "LNW-INFRAGO", version: 1, zustand: "Entwurf", lnProjekt: "p1", variante: "infrago_buero", lnNummer: "F-2026-0001",
    zeitraum: { von: "2026-12-14", bis: "2026-12-15" }, zuErgaenzen: [], unterschriften: [{ zone: "ln_management", name: "P-Büro", zeit: "2026-12-16T08:00:00Z", bild: "data:image/png;base64,iVBORw0KGgo=" }], ...extra });
  const trou = { feld: "bestellnummer", label: "Bestellnummer", pflicht: true, grund: "fehlt" };
  const auftrag = { id: "a1", geste: LN, status: "wartet_ja", entwurf: { id: "d1" } };
  const ja = async (antwort, bild = () => {}) => {
    const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
    _readFromFuerBank({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
    const { frageHostSetzen } = await import("../../frage.js"); const L = await import("../leser.js"); const A = await import("../ausfuehren.js");
    expect(L.ausfuehrerAn(), "l'exécuteur est allumé").toBe(true);
    const weg = frageHostSetzen((f) => { bild(f); f.aufloesen(antwort); });
    const server = []; const porten = { ja: async (a) => { server.push(["ja", a]); return { ...auftrag, status: "faellig" }; }, erledigt: async (a) => { server.push(["erledigt", a.p_ok]); return { status: a.p_ok ? "ausgefuehrt" : "fehler" }; } };
    try { return { r: await A.jaSagen(auftrag, {}, porten), server }; } finally { weg(); _readFromFuerBank(null); }
  };
  it("l'exécuteur refuse seul : trou non confirmé, bureau non signé, fiche illisible ; trou quittancé → libère", async () => {
    for (const l of [[buero({ zuErgaenzen: [trou] })], [buero({ unterschriften: [] })], []]) { R.liste = l; await expect(lauf(LN, { id: "d1" })).rejects.toThrow(/pflicht_offen|unterschrift_fehlt|nicht_gelesen/); }
    expect(R.rufe).toEqual([]);
    R.liste = [buero({ zuErgaenzen: [{ ...trou, quittung: { von: "P", motiv: "kommt nach" } }] })];
    await lauf(LN, { id: "d1" }); expect(R.rufe.at(-1)[0]).toBe("freigeben");
  });
  it("Ja : la boîte montre le LN ; « Abbrechen » n'écrit rien au serveur, « freigeben » exécute", async () => {
    R.liste = [buero()]; let gesehen = "";
    const nein = await ja(false, (f) => { gesehen = JSON.stringify(f); });
    expect(gesehen).toContain("F-2026-0001"); expect(gesehen).toContain("14.12.2026");
    expect(nein).toMatchObject({ r: { lief: false, grund: "abgebrochen" }, server: [] }); expect(R.rufe).toEqual([]);
    const oui = await ja(true);
    expect(oui.r.lief).toBe(true); expect(oui.server.map((x) => x[0])).toEqual(["ja", "erledigt"]); expect(R.rufe.at(-1)[0]).toBe("freigeben");
  });
  it("Ja sur un trou : aucune boîte, rien au serveur, la raison est dite", async () => {
    R.liste = [buero({ zuErgaenzen: [trou] })]; let boites = 0;
    const x = await ja(true, () => { boites += 1; });
    expect([boites, x.server.length, x.r.lief, x.r.grund]).toEqual([0, 0, false, "pflicht_offen"]); expect(x.r.text).toMatch(/Offene Angaben/);
  });
});
