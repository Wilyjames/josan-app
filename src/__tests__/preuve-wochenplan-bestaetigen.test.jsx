// ============================================================
//  07.11.2026 · PREUVE (A 7sfi, AUDIT-FONCTIONS-DISPARUES perte n°1) —
//  « Wochenplan bestätigen » sur la tête du train 24.
//  Wilfrid, 06.11 : « ca doit etre eindeutig.. ca doit etre comprehensible ca
//  doit etre Wochenplan bestätigen ». 0b60cc9f6 (03.11) avait livré « Alle N
//  bestätigen » ; 44bf4ae53 (06.11, hotfix Schicht) a remis le libellé.
//  CE QUE LE BANC REND ET FAIT :
//   ① le MA, semaine envoyée, deux Schichten à confirmer : « Deine Woche »
//     (MaWocheKalender, rendu React) porte le bouton « Wochenplan bestätigen » ;
//   ② le clic sur CE bouton (son onClick réel) lance le geste de l'App
//     (wocheOk → best.wocheBestaetigen = wochenplanListe → wochenplanBestaetigen
//     → befehle.wocheBestaetigen) sur le magasin : state:conf2 porte les deux
//     Schichten « bestätigt », et le bouton suivant disparaît (« Woche bestätigt ») ;
//   ③ le câblage App ↔ hook est celui-là (lecture du source, en complément).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const TAG = "09.11-15.11.26";
const MA = "MA-1 Test";
function welt() {
  const tisch = new Map();
  return { speicher: {
    async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value, erw) {
      const r = tisch.get(key);
      if (erw && erw.v != null && erw.da && (!r || r.version !== erw.v)) { const k = new Error("Kollision"); k.kollision = true; throw k; }
      const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v };
    },
    subscribe() { return () => {}; } },
  lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}
const ls = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
let w;
beforeEach(() => {
  w = welt();
  vi.stubGlobal("window", { storage: w.speicher, addEventListener() {}, removeEventListener() {}, location: { search: "", hostname: "localhost" } });
  const l = ls(); l.setItem("v2:read_from", "kv"); vi.stubGlobal("localStorage", l);
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const woche = () => ({ tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [{
  addr: "Musterweg 1", rechnr: "", titles: Array(7).fill("Baustelle Muster"),
  days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 2 ? "07:00-15:00" : "" })),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 2 ? { funktion: "SAS", gemeldet: MA, abgerechnet: "", auto: "" } : leer())) }],
  mat: [] }] });
//  l'arbre React rendu : le bouton par son ancre
function finde(el, anker) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const r = finde(x, anker); if (r) return r; } return null; }
  if (el.props && el.props["data-anker"] === anker) return el;
  return finde(el.props && el.props.children, anker);
}

describe("« Wochenplan bestätigen » — le MA voit le bouton, et le geste confirme la semaine", () => {
  it("①② rendu, clic, magasin", async () => {
    const S = await import("../lib/storage.js"); S.setDemo(false);
    const V = await import("../lib/verlauf.js"); V.setVerlaufAkteur({ name: MA, rolle: "mitarbeiter", drole: "mitarbeiter" });
    const { naechsteAktion, WOCHENPLAN_KNOPF } = await import("../modules/ma/maPlanLogik.js");
    const { MaWocheKalender } = await import("../modules/ma/maWocheKalender.jsx");
    const L = await import("../modules/bestaetigung/logic.js");
    const { wochenplanListe, wochenplanBestaetigen } = await import("../modules/bestaetigung/wochenplanBestaetigen.js");
    const { wocheBestaetigen: wocheBefehl } = await import("../modules/bestaetigung/befehle.js");
    const week = woche();
    const jetzt = new Date("2026-11-07T10:00:00.000Z");
    const zustand = async () => {
      const conf2 = (await S.sGet("state:conf2", {})) || {};
      const map = L.wochenStatus(week, {}, conf2);
      return { conf2, map, liste: wochenplanListe(week, MA, map, { now: jetzt, conf2 }) };
    };
    let z = await zustand();
    expect(z.liste.faellige.length, "deux Schichten à confirmer").toBe(2);
    const akt = naechsteAktion({ faellige: z.liste.faellige.length, geaenderte: 0, alleGruen: false, freigegeben: true, schichten: 2 });
    //  le geste de l'App (wocheOk → best.wocheBestaetigen), corps du hook repris tel quel
    const wocheOk = async () => wochenplanBestaetigen({ liste: z.liste,
      woche: async (faellige) => { await wocheBefehl({ week, name: MA, faellige: faellige
        .map((e) => ({ schichtKey: L.sKey(e), snap: L.schnappschuss(e, week.monday), maId: e.maId || null })) }); },
      einzeln: async () => { throw new Error("aucune Schicht mise à jour ici"); } });
    const tage = [{ key: "0", kurz: "Mo", datum: "09.11.", schichten: [{ id: "a", baustelle: "Baustelle Muster", zeit: "07:00-15:00", punkt: "offen" }] }];
    const el = createElement(MaWocheKalender, { tage, kopf: "Deine Woche", aktion: akt, onAktion: wocheOk });
    const html = renderToStaticMarkup(el);
    expect(html).toContain(">Wochenplan bestätigen</button>");
    expect(html).not.toMatch(/Alle \d+ bestätigen/);
    expect(WOCHENPLAN_KNOPF).toBe("Wochenplan bestätigen");
    const knopf = finde(MaWocheKalender({ tage, kopf: "Deine Woche", aktion: akt, onAktion: wocheOk }), "ma-woche-cta");
    expect(knopf && knopf.props.disabled).toBe(false);
    const n = await knopf.props.onClick();
    expect(n).toBe(2);
    z = await zustand();
    const sch = (z.conf2[L.wKey(TAG, MA)] || {}).schichten || {};
    expect(Object.values(sch).map((x) => x.st)).toEqual(["bestaetigt", "bestaetigt"]);
    expect([...z.map.values()].map((x) => x.st)).toEqual(["bestaetigt", "bestaetigt"]);
    const danach = naechsteAktion({ faellige: z.liste.faellige.length, alleGruen: true, freigegeben: true, schichten: 2 });
    expect(danach).toMatchObject({ art: "ok", knopf: null, text: "Woche bestätigt — danke!" });
  });

  it("③ câblage : le bouton de « Deine Woche » appelle wocheOk, qui appelle best.wocheBestaetigen (la chaîne ci-dessus)", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const hook = fs.readFileSync("src/modules/bestaetigung/hooks.js", "utf8");
    expect(app).toMatch(/<MaWocheKalender[\s\S]{0,1200}onAktion=\{akt\.art==="bestaetigen"\?wocheOk:/);
    expect(app).toMatch(/const wocheOk=async\(\)=>\{[\s\S]{0,400}best\.wocheBestaetigen\(\)/);
    expect(hook).toMatch(/const liste = wochenplanListe\(week, name, statusMap[\s\S]{0,300}wochenplanBestaetigen\(\{ liste,[\s\S]{0,200}wocheBefehl\(/);
  });
});
