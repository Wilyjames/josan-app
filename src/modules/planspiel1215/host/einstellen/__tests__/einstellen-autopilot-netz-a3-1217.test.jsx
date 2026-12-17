// ============================================================
//  PLANSPIEL A3 17.12. — l'onglet « Einstellen » avec la clé planspiel:autopilot_netz_1217 (données INVENTÉES, espions à la
//  place des portes ; le banc PGlite gesten-autopilot-netz-a3-1217-pglite joue le vrai serveur).
//   ① clé AUS : aucune ligne, aucune valeur ; l'onglet d'un élément est celui d'hier
//   ② Autopilot : une ligne par domaine (jamais Geld), « Autopilot aus » quand la maîtresse est AUS ; GF seule règle
//   ③ Netz : la Stufe 0–3 d'un signal que le Netz connaît, plafond du Schutz ; Grund → Simulieren → Übernehmen ; Probe sans appel
//   ④ le source : aucun <select>, pas de px sauf 1px ; les textes : ni « h » pour les heures, ni identifiant
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import Einstellen from "../Einstellen.jsx";
import { zeilenFuer, probeMachen, jaMachen, eingabeAus, TEXT } from "../steuerung.js";
import { autopilotZusatz, netzZusatz, a3Wert, a3Eingabe, autopilotNetzAn, AUTOPILOT_NETZ_SCHALTER, AUTOPILOT_BEREICH } from "../../gestenBruecke.js";

const STUFEN = { netz: 2, plan: 3, terrain: 2, ln: 2, geld: 1, res: 2, verw: 2, komm: 2 };
// un verlauf du Netz inventé : deux signaux connus (l'un protégé « Person »), aucune ligne de Stufe
const VERLAUF = { stand: "0".repeat(32), tage: 28, stichtag: "2026-12-14", einstellungen: { version: 7, werte: {} }, stufen: [{ art: "signal", element: "frei_signal", aktion: "alle", stufe: 2 }],
  schutz: { "signal:frei_signal": null, "signal:person_signal": "person" }, funktionen: [] };
const AUTOPILOT_EL = { id: "ap", name: "Autopilot", einstellungen: [{ k: "autopilot.meister", n: "Autopilot (Hauptschlüssel)", art: "schalter" }] };

describe("① clé AUS", () => {
  it("aucune ligne, aucune valeur, l'onglet d'hier", () => {
    expect(AUTOPILOT_NETZ_SCHALTER).toBe("planspiel:autopilot_netz_1217");
    expect(autopilotNetzAn({})).toBe(false);
    expect(autopilotNetzAn({ [AUTOPILOT_NETZ_SCHALTER]: "an" })).toBe(true);
    expect(autopilotZusatz(AUTOPILOT_EL, { stufen: STUFEN, an: false })).toEqual([]);
    expect(netzZusatz("sig.frei_signal", { verlauf: VERLAUF, an: false })).toEqual([]);
    const vorher = r(h(Einstellen, { element: AUTOPILOT_EL, profil: "chefin", rechte: { selbstDarf: true }, porten: {} }));
    const el2 = { ...AUTOPILOT_EL, einstellungen: [...AUTOPILOT_EL.einstellungen, ...autopilotZusatz(AUTOPILOT_EL, { stufen: STUFEN, an: false })] };
    expect(r(h(Einstellen, { element: el2, profil: "chefin", rechte: { selbstDarf: true }, porten: {} }))).toBe(vorher);
    expect(a3Wert("soll.glied.3", { stufen: STUFEN })).toBeUndefined();
  });
});

describe("② Autopilot par domaine", () => {
  it("sept domaines (sans Geld), valeur lue, « Autopilot aus » ; GF seule ; Ja = selbst avec le Bereich", async () => {
    const z = autopilotZusatz(AUTOPILOT_EL, { stufen: STUFEN, an: true });
    expect(z.map((x) => x.key)).toEqual(Object.keys(AUTOPILOT_BEREICH).map((d) => `autopilot.stufe.${d}`));
    expect(z.some((x) => /geld/.test(x.key))).toBe(false);
    expect(z.every((x) => x.optionen.find((o) => o.w === 5).zu)).toBe(true);
    expect(a3Wert("autopilot.stufe.plan", { stufen: STUFEN })).toBe(3);
    expect(a3Wert("autopilot.stufe.plan", { stufen: {} })).toBe("Autopilot aus");
    expect(a3Wert("autopilot.stufe.plan", { stufen: null })).toBe(null);
    expect(eingabeAus("autopilot.stufe.verw", 4)).toEqual({ id: "selbst", eingabe: { stufe: 4, bereich: "konformitaet" } });
    const el = { ...AUTOPILOT_EL, einstellungen: [...AUTOPILOT_EL.einstellungen, ...z] };
    const wert = (k) => a3Wert(k, { stufen: STUFEN });
    const gf = zeilenFuer(el, "chefin", { selbstDarf: true }, { wert }).find((x) => x.key === "autopilot.stufe.plan");
    expect(gf).toMatchObject({ stand: "geste", gesteId: "selbst", darf: true, heute: 3 });
    expect(zeilenFuer(el, "master", { selbstDarf: true }, { wert }).find((x) => x.key === "autopilot.stufe.plan")).toMatchObject({ darf: false, warum: TEXT.nurGf });
    const P = { setzen: vi.fn(async (a) => ({ ok: true, ...a })) };
    const pr = await probeMachen(gf, 4, { porten: { quellen: { selbst: { lesen: { global: 2, bereiche: [{ bereich: "planung", stufe: 3 }] } } } } });
    expect(pr).toMatchObject({ ok: true, geschrieben: false, bereich: "planung", vorher: 3, nachher: 4 });
    expect(P.setzen).not.toHaveBeenCalled();
    const ja = await jaMachen(gf, pr, { profil: "chefin", rechte: { selbstDarf: true }, porten: { jaOptionen: { selbst: { porten: P } } } });
    expect(ja.ok).toBe(true);
    expect(P.setzen).toHaveBeenCalledWith({ stufe: 4, bereich: "planung" });
    expect(ja.eintrag.rueck).toEqual({ stufe: 3, bereich: "planung" });
    const html = r(h(Einstellen, { element: el, profil: "chefin", rechte: { selbstDarf: true }, porten: { wert }, offen: "autopilot.stufe.plan" }));
    expect(html).toContain("Autopilot · Planung · Stufe");
    expect(html).toContain("Stufe 3 · Ich mache es nach deinem Ja");
  });
});

describe("③ Netz-Stufe d'un signal", () => {
  it("signal connu seulement ; plafond du Schutz ; Grund → Simulieren → Übernehmen", async () => {
    expect(netzZusatz("sig.inconnu", { verlauf: VERLAUF, an: true })).toEqual([]);
    expect(netzZusatz("kat.frei_signal", { verlauf: VERLAUF, an: true })).toEqual([]);
    expect(netzZusatz("sig.frei_signal", { verlauf: null, an: true })).toEqual([]);
    const [p] = netzZusatz("sig.person_signal", { verlauf: VERLAUF, an: true });
    expect(p.optionen.filter((o) => o.zu).map((o) => o.w)).toEqual([2, 3]);
    const [z] = netzZusatz("sig.frei_signal", { verlauf: VERLAUF, an: true });
    expect(z).toMatchObject({ key: "netz.signal.frei_signal", name: "Netz-Stufe bei diesem Signal", art: "wahl" });
    expect(z.optionen.every((o) => !o.zu)).toBe(true);
    expect(a3Wert(z.key, { verlauf: VERLAUF })).toBe(2);
    expect(a3Wert("netz.signal.person_signal", { verlauf: VERLAUF })).toBe("Standard");
    const wert = (k) => a3Wert(k, { verlauf: VERLAUF });
    const zeile = zeilenFuer({ einstellungen: [z] }, "chefin", { netzLeitung: true }, { wert })[0];
    expect(zeile).toMatchObject({ stand: "geste", gesteId: "netz", darf: true, heute: 2 });
    expect(zeilenFuer({ einstellungen: [z] }, "teamleiter", { netzLeitung: true }, { wert })[0]).toMatchObject({ darf: false, warum: TEXT.nurLesen });
    // ohne Grund : keine Probe
    expect(await probeMachen(zeile, 3, { grund: "x", porten: { quellen: { netz: { verlauf: VERLAUF } } } })).toMatchObject({ ok: false, satz: TEXT.grund });
    const pr = await probeMachen(zeile, 3, { grund: "Banc: Signal automatisch", porten: { quellen: { netz: { verlauf: VERLAUF } } } });
    expect(pr).toMatchObject({ ok: true, geschrieben: false, id: "netz" });
    expect(pr.eingabe.entwurf).toEqual({ werte: {}, stufen: { "signal|frei_signal|alle": 3 } });
    const repo = { simulationMelden: vi.fn(async () => ({ simulation_id: "sim-1" })), anwenden: vi.fn(async () => ({ version: 8 })) };
    const ja = await jaMachen(zeile, pr, { profil: "chefin", rechte: { netzLeitung: true }, grund: "Banc: Signal automatisch", porten: { quellen: { netz: { verlauf: VERLAUF } }, jaOptionen: { netz: { repo } } } });
    expect(ja.ok).toBe(true);
    expect(repo.simulationMelden).toHaveBeenCalledTimes(1);
    expect(repo.anwenden).toHaveBeenCalledWith(expect.objectContaining({ stufen: [{ art: "signal", element: "frei_signal", aktion: "alle", stufe: 3 }], grund: "Banc: Signal automatisch", version: 7, simulation: "sim-1" }));
    expect(a3Eingabe("netz.signal.frei_signal", 3, { grund: "g" }).id).toBe("netz");
    // l'écran : le choix 0–3 et le Grund sont là, « Simulieren » / « Übernehmen »
    const html = r(h(Einstellen, { element: { id: "sig.frei_signal", einstellungen: [z] }, profil: "chefin", rechte: { netzLeitung: true }, porten: { wert }, offen: z.key }));
    for (const t of ["0 · Aus", "1 · Vorschlagen", "3 · Automatisch", "Grund (nötig", "Simulieren", "Übernehmen", "Heute in der App"]) expect(html, t).toContain(t);
  });
});

describe("④ le source et les textes", () => {
  it("aucun <select>, pas de px sauf 1px, pas de « h » d'heure, aucun identifiant à l'écran", () => {
    const wurzel = path.resolve(__dirname, "../../..");
    for (const f of ["host/gestenBruecke.js", "host/einstellen/Einstellen.jsx", "host/einstellen/steuerung.js", "host/appDaten.jsx", "gesten/index.js"]) {
      const t = fs.readFileSync(path.join(wurzel, f), "utf8");
      expect(t, f).not.toMatch(/<select/i);
      expect(t.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
    }
    const zeilen = [...autopilotZusatz(AUTOPILOT_EL, { stufen: {}, an: true }), ...netzZusatz("sig.person_signal", { verlauf: VERLAUF, an: true })];
    const text = zeilen.map((x) => [x.name, ...x.optionen.map((o) => o.n), ...x.regeln].join(" ")).join(" ");
    expect(text).not.toMatch(/\d\s?h\b|_1214|autopilot_|zwilling_/);
  });
});
