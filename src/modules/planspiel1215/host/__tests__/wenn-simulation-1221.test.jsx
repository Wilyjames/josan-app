// ============================================================
//  PLANSPIEL · WENN-SIMULATION (C2, 21.12.2026, paquet P1, clé planspiel:wenn_simulation_1221).
//   ① la clé : lue « an » seulement ; AUS → wennSimAnlegen ne pose RIEN (même objet, Object.keys et descripteurs identiques) ;
//   ② AN : accesseur NON énumérable, une seule fois ;
//   ③ la Probe sur une semaine inventée (monde de banc _echtWelt.js) : « Jemand fällt aus » = EXACTEMENT ausfall() de
//     Zwilling-Steuerung › Szenarien ; « Ein Fahrzeug fällt weg » = fahrzeugWeg() ; dates TT.MM.JJJJ ; aucun id technique ;
//   ④ sans semaine lue : « Wochenplan: nicht gelesen », aucune question ; Fuhrpark absent : « Fuhrpark: nicht gelesen » ;
//   ⑤ les étiquettes de la ville : sans chiffre (règle de la ville dans l'app), couleur par état, Projekte der Woche touchés ;
//   ⑥ la ville : le conteneur n'est posé que si PL_APP.wennSim existe (clé AUS : la liste d'hier) ; aucune écriture ;
//   ⑦ la source : aucun <select>, aucun px sauf 1px, aucun supabase, aucun lookbehind.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { echtStand } from "../../../v2/anschluss/__tests__/_echtWelt.js";
import * as M from "../../../v2/ansicht/szenarienEcht/modell.js";
import { WENN_SIM_SCHALTER, wennSimAn, wennSimAnlegen, stadtMarken } from "../wennSimulation1221.js";
import { WennSimulation } from "../WennSimulation1221.jsx";

const H = "2026-12-15";
const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const FP = () => ({ fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 }],
  zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
const TECHNISCH = /KW51-2026\||v2·|\bv2-[0-9a-f]{6}|\be0[1-6]\b|\bF1\b|\bz1\b|engagementId|ressourceId/;
const an = (wert) => (k) => (k === WENN_SIM_SCHALTER ? wert : false);
const tief = (o) => { Object.freeze(o); Object.values(o).forEach((v) => { if (v && typeof v === "object" && !Object.isFrozen(v)) tief(v); }); return o; };

describe("① ② la clé et l'accesseur", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(WENN_SIM_SCHALTER).toBe("planspiel:wenn_simulation_1221");
    for (const w of [false, undefined, "an", "aus", 1]) expect(wennSimAn(an(w))).toBe(false);
    expect(wennSimAn(() => { throw new Error("x"); })).toBe(false);
    expect(wennSimAn(an(true))).toBe(true);
  });
  it("AUS : rien n'est posé — même objet, mêmes clés, mêmes descripteurs", () => {
    const app = { lesen: {}, _heute: H, _profil: "chefin" };
    const vorher = Object.getOwnPropertyDescriptors(app);
    expect(wennSimAnlegen(app, { an: () => false })).toBe(app);
    expect(Object.getOwnPropertyDescriptors(app)).toEqual(vorher);
    expect("wennSim" in app).toBe(false);
    expect(wennSimAnlegen(null, { an: () => true })).toBe(null);
  });
  it("AN : accesseur non énumérable, posé une fois", () => {
    const app = { lesen: {} };
    wennSimAnlegen(app, { an: () => true });
    const d = Object.getOwnPropertyDescriptor(app, "wennSim");
    expect(d && d.enumerable).toBe(false);
    expect(Object.keys(app)).toEqual(["lesen"]);
    const erst = app.wennSim; wennSimAnlegen(app, { an: () => true }); expect(app.wennSim).toBe(erst);
    expect(typeof app.wennSim.montieren).toBe("function");
  });
});

describe("③ ④ la Probe sur la semaine réelle (monde inventé)", () => {
  const html = (props) => renderToStaticMarkup(createElement(WennSimulation, { heute: H, profil: "chefin", ...props }));
  it("rien choisi : les deux questions, la semaine en TT.MM.JJJJ, la phrase Probe", () => {
    const h = html({ stand: echtStand() });
    expect(h).toMatch(/data-gelesen="1"/);
    expect(h).toMatch(/Jemand fällt aus/); expect(h).toMatch(/Ein Fahrzeug fällt weg/);
    expect(h).toMatch(/Woche \d{2}\.\d{2}\.\d{4} – \d{2}\.\d{2}\.\d{4}/);
    expect(h).toMatch(/im Einsatzplan wird nichts geändert/);
    expect(h).not.toMatch(/<select/);
  });
  it("« Jemand fällt aus » : le résultat = ausfall() des Szenarien, ligne pour ligne ; aucun id technique", () => {
    const st = echtStand(); const w = M.wocheLesen(st, { heute: H, profil: "chefin" });
    const P = M.personenDerWoche(w); expect(P.length).toBeGreaterThan(0);
    let getroffen = 0;
    for (const p of P) {
      const r = M.ausfall(w, p.schluessel);
      const h = html({ stand: st, merk: { art: "person", wahl: p.schluessel } });
      expect(h, p.name).toMatch(/Wer fällt aus\?/);
      if (r.fehler) { expect(h).toContain("data-wenn-fehler"); continue; }
      if (!r.zeilen.length) { expect(h).toMatch(/Keine Schicht dieser Woche ist betroffen/); continue; }
      getroffen += 1;
      for (const z of r.zeilen) expect(h).toContain(`${z.wo} · ${z.wann}`.replace(/&/g, "&amp;"));
      expect((h.match(/data-zustand=/g) || []).length).toBe(r.zeilen.length);
      expect(h).toMatch(/In der Stadt markiert: Einsatzleitung, Teamleitung/);
      const ohneTitel = h.replace(/aria-label="[^"]*"/g, "");
      expect(ohneTitel).not.toMatch(TECHNISCH);
      expect(ohneTitel).toMatch(/\d{2}\.\d{2}\.\d{4}/);
    }
    expect(getroffen, "au moins une personne touche une Schicht dans le monde de banc").toBeGreaterThan(0);
  });
  it("« Ein Fahrzeug fällt weg » : fahrzeugWeg() ; Fuhrpark absent → nicht gelesen", () => {
    const st = { ...echtStand(), fuhrpark: FP() };
    const r = M.fahrzeugWeg(st, "F1", { heute: H });
    const h = html({ stand: st, merk: { art: "fahrzeug", wahl: "F1" } });
    expect(h).toMatch(/Welches Fahrzeug fällt weg\?/); expect(h).toContain("XX-1");
    if (r.keineWirkung) expect(h).toMatch(/Keine Schicht dieser Woche wird dadurch schlechter/);
    else for (const z of r.zeilen) expect(h).toContain(z.wo);
    const ohne = { ...echtStand() }; delete ohne.fuhrpark;
    expect(html({ stand: ohne, merk: { art: "fahrzeug", wahl: null } })).toMatch(/Fuhrpark: nicht gelesen/);
  });
  it("sans semaine lue : « Wochenplan: nicht gelesen », aucune question", () => {
    for (const st of [null, {}, { weeks: [] }]) {
      const h = html({ stand: st });
      expect(h).toMatch(/Wochenplan: nicht gelesen/); expect(h).toMatch(/data-gelesen="0"/);
      expect(h).not.toMatch(/data-wenn-frage/);
    }
  });
  it("aucune écriture : l'état de l'app gelé en profondeur ressort identique", () => {
    const st = tief(echtStand()); const avant = JSON.stringify(st);
    const w = M.wocheLesen(st, { heute: H, profil: "chefin" }); const p = M.personenDerWoche(w)[0];
    html({ stand: st, merk: { art: "person", wahl: p.schluessel } });
    expect(JSON.stringify(st)).toBe(avant);
  });
});

describe("⑤ les étiquettes de la ville", () => {
  it("mots seulement, couleur par état, Projekte der Woche touchés", () => {
    expect(stadtMarken(null, "person")).toBe(null);
    expect(stadtMarken({ fehler: "x", zeilen: [] }, "person")).toBe(null);
    expect(stadtMarken({ zeilen: [] }, "person").karte["prof.einsatzleiter"]).toEqual(["Probe: nicht betroffen", "ok"]);
    const r = { zeilen: [{ wo: "Bau Nord", ersatz: "Ersatz möglich: eine Person" }, { wo: "Bau Süd", ersatz: null, fehlt: "1 × 100 SI" }] };
    const m = stadtMarken(r, "person", [{ name: "Bau Süd" }, { name: "Bau Nord" }, null]);
    expect(m.karte["prof.einsatzleiter"]).toEqual(["Probe: Schicht ohne Ersatz", "rot"]);
    expect(m.karte["prof.teamleiter"]).toEqual(["Probe: Schicht ohne Ersatz", "rot"]);
    expect(m.karte["bs.A"]).toEqual(["Probe: Schicht ohne Ersatz", "rot"]);
    expect(m.karte["bs.B"]).toEqual(["Probe: Ersatz gefunden", "gold"]);
    expect(m.karte["bs.C"]).toBeUndefined();
    const f = stadtMarken({ zeilen: [{ wo: "Bau Nord", zustand: "zu_bestaetigen" }] }, "fahrzeug");
    expect(f.karte["prof.fuhrpark"]).toEqual(["Probe: Ersatz gefunden", "gold"]);
    for (const v of Object.values(m.karte).concat(Object.values(f.karte))) expect(v[0]).not.toMatch(/\d/);
  });
});

describe("⑥ ⑦ la ville et la source", () => {
  it("la ville ne pose le conteneur et ne monte que si PL_APP.wennSim existe (clé AUS : la liste d'hier)", () => {
    const p1b = lies("docs/planspiel-1215/plan/p1b-app.js"), p6 = lies("docs/planspiel-1215/plan/p6-seite.js");
    expect(p1b).toContain('(A0 && A0.wennSim ? `<div class="pl-wenn-sim" data-wenn-sim="1"></div>` : "") + wennListe()');
    expect((p6.match(/const WS = window\.PL_APP && window\.PL_APP\.wennSim; if \(WS\)/g) || []).length).toBe(2);
    const gen = lies("src/modules/planspiel1215/host/planspiel.gen.js");
    expect(gen).toContain("A0.wennSim"); expect(gen).toContain("window.PL_APP.wennSim");
  });
  it("aucun <select>, aucun px sauf 1px, aucun supabase, aucun lookbehind", () => {
    for (const f of ["src/modules/planspiel1215/host/wennSimulation1221.js", "src/modules/planspiel1215/host/WennSimulation1221.jsx"]) {
      const s = lies(f);
      expect(s, f).not.toMatch(/<select/); expect(s, f).not.toMatch(/supabase/i); expect(s, f).not.toMatch(/\(\?<[=!]/);
      expect((s.match(/\b(?!1px)\d+px\b/g) || []), f).toEqual([]);
    }
    expect(lies("src/modules/planspiel1215/host/wennSimulation1221.js")).not.toMatch(/from "[^"]*\/v2\//);
  });
});
