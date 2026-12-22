// C2-PS-INTERIEURS-3 · 22.12.2026 — l'audit du Chef (AU-3b.8, 4.1, 4.2a, 4.5, 11.1) : une pièce vide dit pourquoi, une porte fermée dit sa cause et
// son rôle, les objets nombreux se groupent par sorte, le chemin descend au téléphone, un remplaçant se cherche depuis la Schicht.
import { afterEach, describe, it, expect, vi } from "vitest";
import { raeumeVon, leerText, rolleVon, LEER_WORT, zeileText } from "../_vertrag.js";
import { zumZeichnen } from "../uebernehmen.js";
import { grundriss, breiteBei, ganzFaktor, treppen, PFAD_Y, HOECHSTENS } from "../bild/geometrie.js";
import { naechstesDing } from "../bild/schilder.js";
import { einsatzleitungModell } from "../einsatzleitung.js";
import { mitAblaeufen } from "../ablaufWege.js";
import { ORTE } from "./_orte.js";
import { basis, modell } from "./_szene.js";
import { ersatzSucherVon, schichtOrt } from "../../../../host/innenErsatz1222.js";
import { idPasst, objektVormerken, ortMerken, rueckwegLeeren, vorgemerktFuer, vorgemerktGenommen } from "../../../../host/rueckweg1222.js";

afterEach(() => { rueckwegLeeren(); vi.unstubAllGlobals(); });
describe("AU-4.1", () => {
  it.each(Object.keys(ORTE))("%s : chaque pièce vide dit l'une des trois raisons ; chaque porte fermée, sa cause et son rôle", (d) => {
    for (const r of raeumeVon(zumZeichnen(ORTE[d]()))) {
      if (!r.objekte.length) { expect(Object.keys(LEER_WORT)).toContain(r.leerArt); expect(zeileText(r)).toContain(LEER_WORT[r.leerArt]); expect(leerText(r)).toMatch(/^(Erledigt|Nichts erwartet|Quelle fehlt): \S/); } else expect(r.leerArt).toBeUndefined();
      expect(!!r.halt).toBe(r.zu); if (r.zu) { expect(r.halt.grund, r.name).toBeTruthy(); for (const o of r.halt.objekte) expect(rolleVon(o), `${d} ${o.id}`).toBeTruthy(); }
    }
  }, 60000);
  it("« erledigt » n'est jamais dit d'une étape dont la source manque", async () => {
    const b = basis(), M = await modell({ basisWert: b }), wort = (X) => Object.fromEntries(raeumeVon(einsatzleitungModell(X)).map((r) => [r.id, r.leerArt]));
    const alt = new Set(M.schichten.filter((s) => s.vergangen).map((s) => s.id)), leer = { ...M, schichten: M.schichten.filter((s) => alt.has(s.id)), tage: M.tage.map((t) => ({ ...t, schichten: t.schichten.filter((x) => alt.has(x)) })), baustellen: [], fahrzeuge: [], haeuser: [], personen: M.personen.map((p) => ({ ...p, schichten: p.schichten.filter((x) => alt.has(x)) })).filter((p) => p.schichten.length) }; expect(wort(leer).besetzung).toBe("erledigt"); expect(wort(leer).bestaetigung).toBe("erledigt");
    const blind = wort({ ...leer, nichtGelesen: ["Zusagen", "Abwesenheiten"] }); expect(blind.bestaetigung).toBe("quelle"); expect(blind.besetzung).toBe("quelle");
  });
});
describe("AU-4.5 et AU-11.1", () => {
  const viele = (n) => { const S = ORTE.wochenplan(), o = S.objekte.find((x) => x.stufe && x.zustand === "blockiert"), A = ["schicht", "fahrzeug", "person"]; return raeumeVon(zumZeichnen({ ...S, objekte: [o, ...Array.from({ length: n - 1 }, (_, i) => ({ ...o, id: `x:${i}`, art: A[i % 3], zustand: "ok", grund: null }))] })); };
  it.each([false, true])("quarante objets, trois sortes : un groupe par sorte ; déplier une sorte la montre entière ; rien n'est perdu (téléphone : %s)", (hochkant) => {
    const R = viele(40), id = R.find((r) => r.objekte.length).id, teil = (offen) => grundriss(R, offen, { hochkant }).raeume.filter((r) => r.id === id), zahl = (l) => l.reduce((n, r) => n + r.sichtbar.length + r.gruppen.reduce((m, g) => m + g.objekte.length, 0), 0);
    const zu = teil(null); expect(zahl(zu)).toBe(40); expect(new Set(zu.flatMap((r) => r.gruppen).map((g) => g.art)).size).toBe(zu.flatMap((r) => r.gruppen).length); expect(zu.flatMap((r) => r.gruppen).every((g) => g.art)).toBe(true); expect(zu.flatMap((r) => r.sichtbar)[0].o.zustand).toBe("blockiert");
    const auf = teil(`${id}|fahrzeug`); expect(zahl(auf)).toBe(40); expect(auf.flatMap((r) => r.sichtbar).filter((s) => s.o.art === "fahrzeug").length).toBe(R.find((r) => r.id === id).objekte.filter((o) => o.art === "fahrzeug").length);
    if (hochkant) for (const r of auf) expect(r.sichtbar.length + r.gruppen.length).toBeLessThanOrEqual(HOECHSTENS);
  });
  it.each(Object.keys(ORTE))("%s : au téléphone, une pièce sous l'autre, tout tient dans la largeur, le chemin ne remonte jamais", (d) => {
    const R = raeumeVon(zumZeichnen(ORTE[d]())), P = grundriss(R, null, { hochkant: true }), f = ganzFaktor(P, 346); expect(breiteBei(P, f)).toBeLessThanOrEqual(346); expect(f).toBeGreaterThan(0.5);
    P.raeume.forEach((r, i) => { for (const [x, y] of [[r.x0, 0], [r.x1, 0], [r.x0, 15], [r.x1, 15]]) { const p = r.pt(x, y); expect(p[0]).toBeGreaterThanOrEqual(0); expect(p[0]).toBeLessThanOrEqual(P.breite); }
      if (i) { const v = P.raeume[i - 1]; expect(r.pt(r.x0, PFAD_Y)[1]).toBeGreaterThan(v.pt(v.x1, PFAD_Y)[1]); } });
    expect(treppen(P)).toHaveLength(P.raeume.length - 1); expect(treppen(grundriss(R))).toEqual([]);
  }, 60000);
  it("un doigt à côté : le plus proche, à 14 points au plus", () => {
    const z = [{ id: "a", k: { left: 0, right: 20, top: 0, bottom: 20 } }, { id: "b", k: { left: 50, right: 70, top: 0, bottom: 20 } }];
    expect(naechstesDing(30, 10, z)).toBe("a"); expect(naechstesDing(41, 10, z)).toBe("b"); expect(naechstesDing(35, 60, z)).toBeNull();
  });
});
describe("AU-3b.8 : l'objet choisi dans la ville reste choisi quand le toit s'ouvre", () => {
  it("les ids de la ville", () => {
    expect(idPasst("schicht:KW51|1|3", "schicht:1-3")).toBe(true); expect(idPasst("schicht:KW51|1|3", "schicht:2026-12-14:1-3")).toBe(true); expect(idPasst("schicht:KW51|1|3", "schicht:11-3")).toBe(false);
    expect(idPasst("person:m1", "mitarbeiter:m1")).toBe(true); expect(idPasst("fahrzeug:f1", "fahrzeug:f2")).toBe(false);
  });
  it("posé ou éclairé par la ville ; une personne mène à la Schicht où elle est attendue ; repris une fois ; le retour d'un écran l'emporte", async () => {
    const M = { ...zumZeichnen(einsatzleitungModell(await modell())), ort: { schluessel: "profil:einsatzleiter" } }; expect(vorgemerktFuer(M)).toBeNull();
    objektVormerken("schicht:KW51|1|3"); expect(vorgemerktFuer(M)).toBe("schicht:1-3"); expect(vorgemerktFuer({ ...M, objekte: [] })).toBeNull(); vorgemerktGenommen(M); expect(vorgemerktFuer(M)).toBeNull();
    expect(vorgemerktFuer({ ...M, ort: { schluessel: "wochenplan" } })).toBe("schicht:1-3");   // un autre bâtiment : le même objet
    const weg = M.objekte.find((o) => o.id === "schicht:1-3").ersatz.fuer[0]; objektVormerken(`person:${weg}`); const z = vorgemerktFuer(M); expect(M.objekte.find((o) => o.id === z).stufe).toBeTruthy(); expect(M.objekte.find((o) => o.id === z).zustand).toBe("blockiert");
    ortMerken({ zurueck: true }); expect(vorgemerktFuer(M)).toBeNull(); rueckwegLeeren();
    vi.stubGlobal("window", { PL: { p22Dinge: { zustand: { wahl: "schicht:KW51|1|3" } } } }); expect(vorgemerktFuer(M)).toBe("schicht:1-3");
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
