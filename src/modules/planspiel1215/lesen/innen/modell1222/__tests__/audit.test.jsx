// C2-PS-INTERIEURS-3 · 22.12.2026 — l'audit du Chef (AU-4.1, AU-4.2a), sans changer le dessin : une pièce vide dit pourquoi, chaque arrêt a son
// rôle, un remplaçant se cherche depuis la Schicht, le Teamleiter voit le chemin de la Schicht.
import { afterEach, describe, it, expect, vi } from "vitest";
import { raeumeVon, leerText, rolleVon, LEER_WORT, zeileText } from "../_vertrag.js";
import { zumZeichnen } from "../uebernehmen.js";
import { einsatzleitungModell } from "../einsatzleitung.js";
import { mitAblaeufen } from "../ablaufWege.js";
import { ORTE } from "./_orte.js";
import { basis, modell } from "./_szene.js";
import { ersatzSucherVon, schichtOrt } from "../../../../host/innenErsatz1222.js";

afterEach(() => { vi.unstubAllGlobals(); });
describe("AU-4.1", () => {
  it.each(Object.keys(ORTE))("%s : chaque pièce vide dit l'une des trois raisons ; chaque porte fermée, sa cause et son rôle", (d) => {
    for (const r of raeumeVon(zumZeichnen(ORTE[d]()))) {
      if (!r.objekte.length) { expect(Object.keys(LEER_WORT)).toContain(r.leerArt); expect(zeileText(r)).toContain(LEER_WORT[r.leerArt]); expect(leerText(r)).toMatch(/^(Erledigt|Nichts erwartet|Nicht gelesen): \S/); } else expect(r.leerArt).toBeUndefined();
      expect(!!r.halt).toBe(r.zu); if (r.zu) { expect(r.halt.grund, r.name).toBeTruthy(); for (const o of r.halt.objekte) expect(rolleVon(o), `${d} ${o.id}`).toBeTruthy(); }
    }
  }, 60000);
  it("« erledigt » n'est jamais dit d'une étape dont la source manque", async () => {
    const b = basis(), M = await modell({ basisWert: b }), wort = (X) => Object.fromEntries(raeumeVon(einsatzleitungModell(X)).map((r) => [r.id, r.leerArt]));
    const alt = new Set(M.schichten.filter((s) => s.vergangen).map((s) => s.id)), leer = { ...M, schichten: M.schichten.filter((s) => alt.has(s.id)), tage: M.tage.map((t) => ({ ...t, schichten: t.schichten.filter((x) => alt.has(x)) })), baustellen: [], fahrzeuge: [], haeuser: [], personen: M.personen.map((p) => ({ ...p, schichten: p.schichten.filter((x) => alt.has(x)) })).filter((p) => p.schichten.length) }; expect(wort(leer).besetzung).toBe("erledigt"); expect(wort(leer).bestaetigung).toBe("erledigt");
    const blind = wort({ ...leer, nichtGelesen: ["Zusagen", "Abwesenheiten"] }); expect(blind.bestaetigung).toBe("quelle"); expect(blind.besetzung).toBe("quelle");
  });
});
describe("AU-4.2a : chercher un remplaçant depuis la Schicht", () => {
  it("qui manque, qui a répondu, qui est libre ce jour-là ; une Schicht passée n'en cherche pas", async () => {
    const S = Object.fromEntries(einsatzleitungModell(await modell()).objekte.map((o) => [o.id, o])), e = S["schicht:1-3"].ersatz;
    expect(e.noetig).toBe(true); expect(e.fuer).toHaveLength(1); expect(e.antworten.filter((a) => a.text === "abwesend")).toHaveLength(1); expect(e.antworten.length).toBe(3);
    const drin = new Set(e.antworten.map((a) => a.id)); expect(e.frei.length).toBeGreaterThan(0); for (const p of e.frei) expect(drin.has(p.id)).toBe(false);
    expect(S["schicht:0-1"].ersatz).toBeNull();
  });
  it("le moteur de la ville : le poste de la personne absente ; sans plan, sans lecture ou pour un Mitarbeiter : rien", async () => {
    const posten = [{ person: "m1" }, { person: "m3" }], zoom = vi.fn(() => ({ ersatz: [{ nr: 0, funktion: "Sipo", jetzt: "A", offen: false, gelesen: true, text: "x", sofort: [], klaeren: [] }, { nr: 1, funktion: "Sipo", jetzt: "C", offen: false, gelesen: true, text: "Sofort möglich: 1 Person", sofort: [{ person: "m9", name: "Probe", gruende: [] }], klaeren: [{ person: "m8", name: "Muster", gruende: ["Ruhezeit zu kurz"] }] }] }));
    const laden = vi.fn(async () => "graph"), porten = { laden: async () => ({ dingeLaden: laden }), zoom: async () => ({ schichtZoom: zoom }), graph: async () => ({ dingeDerArt: () => [{ id: "schicht:KW51|11|3", roh: { id: "KW51|11|3", posten: [] } }, { id: "schicht:KW51|1|3", roh: { id: "KW51|1|3", posten } }] }) };
    const o = { stadt: { leitstand: { weeks: [] } }, heute: "2026-12-16", profil: "einsatzleiter", rechte: ["plan"], kw: "2026-W51" }, r = await ersatzSucherVon(o, porten)({ id: "schicht:1-3", ersatz: { fuer: ["m3"] } });
    expect(laden.mock.calls[0][0].montag).toBe("2026-12-14"); expect(zoom).toHaveBeenCalledWith("graph", "schicht:KW51|1|3");
    expect(r).toEqual({ posten: [{ nr: 1, funktion: "Sipo, für C", text: "Sofort möglich: 1 Person", gelesen: true, sofort: [{ id: "mitarbeiter:m9", name: "Probe", grund: "bitte klären" }], klaeren: [{ id: "mitarbeiter:m8", name: "Muster", grund: "Ruhezeit zu kurz" }] }] });
    expect(await laden.mock.calls[0][1].nachtraege()).toBeNull(); expect(ersatzSucherVon({ ...o, rechte: [] })).toBeNull(); expect(await ersatzSucherVon({ ...o, stadt: null }, porten)({ id: "schicht:1-3" })).toBeNull(); vi.stubGlobal("window", { PL_APP: { _q: { leitstand: {} } } }); expect((await ersatzSucherVon({ ...o, stadt: null }, porten)({ id: "schicht:1-3", ersatz: { fuer: ["m3"] } })).posten).toHaveLength(1); expect(ersatzSucherVon({ ...o, profil: "mitarbeiter" })).toBeNull();
    expect(schichtOrt("schicht:2026-12-14:2-0")).toEqual({ montag: "2026-12-14", kasten: "2", tag: "0" }); expect(schichtOrt("fahrzeug:1")).toBeNull();
  });
  it("Teamleiter : le chemin de la Schicht et, dans la première pièce, tout ce que montraient ses Abläufe", async () => {
    const W = einsatzleitungModell(await modell()), A = ORTE.teamleiter(), M = mitAblaeufen(W, A), R = raeumeVon(M);
    expect(R.map((r) => r.id)).toEqual(["ablaeufe", ...W.achse.stufen.map((s) => s.id)]); expect(R[0].objekte.length).toBe(A.objekte.filter((o) => o.stufe).length); expect(R[0].inhalte.length).toBe(A.inhalte.length); expect(M.objekte.length).toBe(A.objekte.length + W.objekte.length);
  });
});
