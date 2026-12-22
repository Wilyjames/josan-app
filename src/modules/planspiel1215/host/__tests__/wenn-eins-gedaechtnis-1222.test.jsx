// ============================================================
//  PLANSPIEL · AU-6.8 (audit du Chef §6) — « une solution souvent proposée a été refusée plusieurs fois » : le refus se note avec son motif et sa
//  situation, on le retrouve, le contexte se compare, et aucune règle ne change d'elle-même. Personnes, chantiers et dates inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as rs } from "react-dom/server";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as M from "../wennEinsModell1222.js";
import * as O from "../wennEinsOptionen1222.js";
import { lageVonWenn, vorschlagVon, ablehnungZeile, ablehnen, praezedenz, vergleichText, ABLEHNUNG, GRUENDE } from "../wennEinsGedaechtnis1222.js";
import { Gedaechtnis } from "../WennEinsHand1222.jsx";
import { handPlan, handAusfuehren } from "../plan1222/hand/index.js";
import { tagebuchAus, lehreAus, TAGEBUCH_AKTIONEN } from "../plan1222/hand/tagebuch.js";
import { falscheWelt, AKTIONEN } from "../plan1222/hand/__tests__/_falsch.js";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }))); afterEach(() => schalterLeserSetzen(null));
const spiel = async () => { const stand = weltStand(), b = M.basisLesen(stand, { heute: H, profil: "chefin", leser: LESER }), E = [M.ereignis("person", P[Object.keys(P)[0]])], r = M.durchspielen(b, E), x = await O.optionenRechnen(b, E, r, { rechnen: async (w) => gesamtPruefen(w) }); return { b, E, r, L: x.optionen, o: x.optionen[0] }; };
const LAGE = { arten: ["krank"], orte: ["Nord"], funktionen: ["100 SI"], offen: 480 };
const nein = (id, ts, grund, lage = LAGE, option = "tausch") => ({ id, ts, ...ablehnungZeile({ vorschlag: { option, lage, alternativen: [{ id: "ersatz", name: "Ersatz", offen: 960 }, { id: option, name: "Tausch", offen: 480 }] }, name: "B: Tausch", grund, wer: "Leitung Probe", rolle: "x", ref: id }) });

describe("ce que le Verlauf dit d'une possibilité", () => {
  const V = [nein("1", "2026-12-01T08:00:00Z", "weg"), nein("2", "2026-12-08T08:00:00Z", "weg", { ...LAGE, orte: ["Süd"] }), nein("3", "2026-12-10T08:00:00Z", "kunde"), nein("4", "2026-12-11T08:00:00Z", "weg", LAGE, "ersatz"), nein("5", "2026-12-12T08:00:00Z", "weg", { ...LAGE, arten: ["fahrzeug"] }),
    { id: "6", ts: "2026-12-05T08:00:00Z", aktion: "szenario_uebernommen", ref: "r6", nachher: "ganz", details: { vorschlag: { option: "tausch", lage: LAGE, alternativen: [] }, schritte: [] } }, { id: "7", ts: "2026-12-05T09:00:00Z", aktion: "szenario_zurueckgenommen", ref: "r6", nachher: "zurueck", details: {} }];
  it("refusée plusieurs fois : combien, quand, pourquoi ; seulement la même possibilité face aux mêmes événements ; aucune règle", () => {
    const p = praezedenz(V, LAGE, "tausch"); expect(p).toMatchObject({ abgelehnt: 3, uebernommen: 1, gruende: [{ text: "Der Weg ist zu weit", n: 2 }, { text: "Der Kunde will das nicht", n: 1 }] });
    expect(p.satz).toBe("In ähnlichen Fällen schon 3-mal abgelehnt, zuletzt am 10.12.2026. 2 × Der Weg ist zu weit, Der Kunde will das nicht. Einmal übernommen. Schau dir die Fälle an, bevor du daraus eine Regel machst. Von selbst ändert sich nichts.");
    expect(p.zeilen.map((z) => z.id)).toEqual(["3", "6", "1", "2"]); expect(p.zeilen[1].wort).toBe("übernommen, dann zurückgenommen");
    expect(p.zeilen[0]).toMatchObject({ vergleich: "Gleich: Nord, 100 SI. Damals 8 Std. ungedeckt, jetzt 8 Std.", sonst: "Zur Wahl stand auch: Ersatz (16 Std. ungedeckt)." });
  });
  it("pas lu, ou jamais décidé : null, jamais un faux zéro ; un contexte tout autre est dit", () => {
    expect(praezedenz(null, LAGE, "tausch")).toBeNull(); expect(praezedenz([], LAGE, "tausch")).toBeNull();
    expect(vergleichText({ orte: ["West"], funktionen: ["150 SA"] }, LAGE)).toBe("Andere Baustelle und andere Funktion. Die Stunden von damals sind nicht gelesen.");
  });
  it("le journal montre le refus ; la leçon des gestes ne le compte pas comme un geste", () => {
    expect(TAGEBUCH_AKTIONEN).toContain(ABLEHNUNG); expect(tagebuchAus([V[0]])[0]).toMatchObject({ titel: "B: Tausch", wort: "abgelehnt", wirkung: null }); expect(lehreAus(V.slice(0, 3), ["plan.ersatz"])).toBeNull();
  });
});

describe("la situation gardée", () => {
  it("les possibilités comparées et la situation, sans aucun nom de personne ni id", async () => {
    const { b, E, r, L, o } = await spiel(), v = vorschlagVon(o.id, lageVonWenn(b, E, o.r), L); expect(v.lage.orte.length).toBeGreaterThan(0); expect(v.lage.arten.length).toBe(1); expect(v.alternativen).toHaveLength(L.length);
    const t = JSON.stringify(v); for (const m of b.stand.sd.mitarbeiter) { expect(t).not.toContain(m.name); expect(t).not.toContain(`"${m.id}"`); } expect(r.schreibt).toBe(false);
  });
  it("« Übernehmen » garde aussi ce qui était sur la table", async () => {
    const F = falscheWelt(), plan = await handPlan([AKTIONEN.fahrzeug], { titel: "Probe", vorschlag: { option: "tausch", lage: LAGE, alternativen: [] }, porten: F.p }); await handAusfuehren(plan, { ja: true, porten: F.p });
    const z = F.ruf.filter((x) => x[0] === "verlauf").map((x) => x[1]).at(-1); expect(z.details.vorschlag).toMatchObject({ option: "tausch", lage: LAGE });
    const ohne = await handPlan([AKTIONEN.fahrzeug], { porten: F.p }); expect("vorschlag" in ohne).toBe(false);
  });
});

describe("refuser", () => {
  it("rien sans motif ; avec un motif, UNE ligne au Verlauf, que la relecture retrouve ; le plan n'est pas touché", async () => {
    const { b, E, L, o } = await spiel(), avant = JSON.stringify(b.stand), J = [], verlauf = vi.fn(async (x) => { J.push({ id: `v${J.length}`, ts: "2026-12-22T10:00:00Z", ...x }); });
    const porten = { wer: () => ({ name: "Leitung Probe", drole: "chefin" }), profilName: (x) => x, jetzt: () => new Date("2026-12-22T10:00:00Z"), verlauf }, lage = lageVonWenn(b, E, o.r), was = { option: o.id, name: o.name, lage, optionen: L };
    await expect(ablehnen({ ...was, grund: null }, porten)).rejects.toThrow(/Grund/); expect(verlauf).not.toHaveBeenCalled();
    await ablehnen({ ...was, grund: "weg" }, porten); expect(verlauf).toHaveBeenCalledTimes(1); expect(J[0]).toMatchObject({ aktion: ABLEHNUNG, nachher: "abgelehnt", details: { grund: "weg", vorschlag: { option: o.id } } });
    expect(praezedenz(J, lage, o.id).satz).toBe("In ähnlichen Fällen schon einmal abgelehnt, zuletzt am 22.12.2026. Der Weg ist zu weit."); expect(JSON.stringify(b.stand)).toBe(avant);
    await expect(ablehnen({ ...was, grund: "weg" }, { ...porten, verlauf: async () => { throw new Error("netz"); } })).rejects.toThrow("netz");
  });
  it("l'écran avant la lecture : « werden gelesen », jamais « noch nie » ; des boutons, aucun <select>", async () => {
    const { b, E, L, o } = await spiel(), t = rs(h(Gedaechtnis, { b, r: o.r, ereignisse: E, optionen: L, option: o.id, name: o.name })); expect(t).toContain("werden gelesen"); expect(t).not.toContain("noch nie"); expect(t).toContain("Ablehnen"); expect(t).not.toMatch(/<select|\dpx/); expect(GRUENDE).toHaveLength(6);
  });
});
