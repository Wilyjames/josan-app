// ============================================================
//  08.11.2026 · MA-DESIGN (A1, Heute) — la liste à faire comme la palette (heute-*.png), en prod aussi.
//  ① l'ordre : documents, PSA, Einweisung, Präsenz, LN manquants, Fahrgemeinschaft, Schichten à confirmer
//     (mutant tué : Einweisung remise après la Präsenz) ;
//  ② « Einweisung SAS · 06:45 / am Stellwerk · MA-3 · Pflicht für diese Schicht / geplant » lu du Zusatz et de son
//     contact einweisung_sas (mutant tué : le contact ignoré) ;
//  ③ PSA « 8 Punkte · 150 SA » (psaFuer) ; FG « Di., 10.11. · MA-14 fährt · Abfahrt 06:15 », jamais l'ISO
//     (mutant tué : datum brut) ;
//  ④ m1 (Heute frei) : « Unterweisung » ne quitte « Für dich » que si la carte Aushänge la montre ;
//  ⑤ Unterweisung de Team (DÉCIDÉ A 07:28Z) : « Arbeiten im Gleisbereich · im Team » / « bis Di., 10.11. », lue de
//     team_gruppen_meine, jamais en viewAs (mutant tué : enabled sans !nurLesen) ; sans groupe ouvert : null ;
//  ⑥ DÉCIDÉ A 08:54Z, borné A 09:09Z (prod aussi) : en g 1 / g 2, à urgence égale (retards datés `seit`), le plus ancien
//     d'abord ; DRINGEND garde l'ordre par type (mutants tués : aeltesteZuerst retiré ; appliqué aussi à g 0) ;
//  ⑦ DÉCIDÉ A 08:54Z : « Verfügbarkeit pflegen » en HEUTE & MORGEN (g 1) un jour sans Schicht, en SPÄTER (g 2) un jour
//     de Schicht (mutant tué : g 2 fixe).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben, tagKurz, teamUnterweisung, aeltesteZuerst } from "../aufgabenQuellen.js";
import { readFileSync } from "node:fs";
import MaHeute from "../../ma-design/MaHeute.jsx";
import { heuteSeed } from "../../ma-design/vorschau/heuteSeed.js";

const qcMit = (fg = []) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fg);
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  return qc;
};

function liste(props, fg = []) {
  const aus = {};
  function Sonde() { aus.r = useHeuteAufgaben(props); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qcMit(fg)}><Sonde /></QueryClientProvider>);
  return aus.r.liste;
}

const jetzt = new Date(2026, 10, 9, 6, 40);
const schicht = { id: "s5", baustelle: "BS-014 · Nordring · Gleis 3", von: "07:00", bis: "16:00", funktion: "150 SA", binSakra: true,
  team: [{ id: "ma-14", name: "MA-14" }, { id: "ma-17", name: "MA-17" }] };
const mappe = { schichten: [{ einsatz: { id: "s5", weekTag: "KW46", block: 0, tag: 0 }, einweisung: { gemessen: true, einweisung: { pflicht: true, status: "geplant", label: "Geplant", offen: true } } }] };
const zusatzFuer = () => ({ einweisung: { pflicht: true, status: "geplant", zeit: "06:45" },
  kontakte: [{ art: "einweisung_sas", name: "MA-3", ort: "Stellwerk", zeit: "06:45" }] });
const basis = [
  { id: "unterschreiben", g: 0, verb: "Dokumente zur Unterschrift", zahl: 2 },
  { id: "ln", g: 0, verb: "Leistungsnachweise offen", zahl: 3 },
  { id: "bestaetigen", g: 1, verb: "Schichten bestätigen" },
];
const fg = [{ id: "fg1", datum: "2026-11-10", status: "Bestätigt", fahrer: { name: "MA-14", maId: "ma-14" }, abfahrtZeit: "06:15",
  mitfahrer: [{ name: "MA-13", maId: "ma-13" }] }];
const props = { basis, me: { id: "ma-13", name: "MA-13" }, name: "MA-13", heute: [schicht], mappe, zusatzFuer, sd: null, jetzt, psaq: {}, anwesen: {} };

describe("Heute · la liste à faire comme la palette", () => {
  it("① l'ordre des lignes de la palette", () => {
    const L = liste(props, fg);
    const gruppe = (g) => L.filter((z) => (z.g ?? 1) === g).map((z) => z.id);
    expect(gruppe(0)).toEqual(["unterschreiben", "psa-s5", "einweisung-s5", "praesenz-s5", "ln"]);
    expect(gruppe(1)).toEqual(["fg", "bestaetigen"]);
  });
  it("② Einweisung SAS · 06:45, am Stellwerk · MA-3 · Pflicht für diese Schicht, geplant", () => {
    const e = liste(props, fg).find((z) => z.id === "einweisung-s5");
    expect(e.verb).toBe("Einweisung SAS · 06:45");
    expect(e.sub).toBe("am Stellwerk · MA-3 · Pflicht für diese Schicht");
    expect(e.due).toBe("geplant");
    // Sans contact d'Einweisung : le mot seul et l'heure du Zusatz, rien d'inventé.
    const ohne = liste({ ...props, zusatzFuer: () => ({ einweisung: { zeit: "06:45" } }) }, fg).find((z) => z.id === "einweisung-s5");
    expect(ohne.verb).toBe("Einweisung · 06:45");
    expect(ohne.sub).toBe("Pflicht für diese Schicht");
  });
  it("③ PSA « 8 Punkte · 150 SA » ; FG « Di., 10.11. · MA-14 fährt · Abfahrt 06:15 »", () => {
    const L = liste(props, fg);
    expect(L.find((z) => z.id === "psa-s5").sub).toBe("8 Punkte · 150 SA · sonst fehlt dein Nachweis für diese Schicht");
    expect(L.find((z) => z.id === "fg").sub).toBe("Di., 10.11. · MA-14 fährt · Abfahrt 06:15");
    expect(tagKurz("2026-11-10")).toBe("Di., 10.11.");
    expect(tagKurz("2026-11-02T08:00:00.000Z")).toBe("Mo., 02.11.");
  });
  it("④ m1 : « Unterweisung » reste dans « Für dich » tant que la carte Aushänge ne la montre pas", () => {
    const rend = (aushaenge) => {
      const seed = heuteSeed("frei");
      const unt = { id: "unterweisung", g: 1, verb: "Unterweisung lesen und bestätigen", sub: "Schwarzes Brett", due: "offen", tuer: () => {} };
      const vorgabe = { ...seed.props.vorgabe, aushaenge, aufgaben: { liste: [unt], erledigt: 0, gelesen: true } };
      return renderToStaticMarkup(<QueryClientProvider client={qcMit()}><MaHeute {...seed.props} vorgabe={vorgabe} /></QueryClientProvider>);
    };
    expect(rend([])).toContain("Unterweisung lesen und bestätigen");
    const mit = rend([{ id: "au1", titel: "Sicherheitsunterweisung Winterbetrieb", grund: "neu", autor: "Geschäftsführung", gueltigBis: "31.12.2026" }]);
    expect(mit).toContain("Sicherheitsunterweisung Winterbetrieb");
    expect(mit).not.toContain("Unterweisung lesen und bestätigen");
  });
  it("⑤ Unterweisung de Team : thème, « im Team », Frist ; rien sans groupe ouvert ; jamais lue en viewAs", () => {
    const z = teamUnterweisung({ gruppen: [
      { id: "g1", typ: "gruppe", offen: 3 },
      { id: "g-unt", typ: "unterweisung", name: "Unterweisung Gleisbereich", offen: 1, frist: "2026-11-10",
        letzte: { text: "Unterweisung: Arbeiten im Gleisbereich" } }] });
    expect(z.id).toBe("team-unterweisung");
    expect(z.verb).toBe("Unterweisung lesen und bestätigen");
    expect(z.sub).toBe("Arbeiten im Gleisbereich · im Team");
    expect(z.due).toBe("bis Di., 10.11.");
    expect(teamUnterweisung({ gruppen: [{ id: "g-unt", typ: "unterweisung", offen: 0 }] })).toBeNull();
    expect(teamUnterweisung(null)).toBeNull();
    expect(teamUnterweisung({ gruppen: [{ id: "u", typ: "unterweisung", name: "Gleis", offen: 2 }] }).due).toBe("offen");
    const q = readFileSync(new URL("../aufgabenQuellen.js", import.meta.url), "utf8");
    expect(q).toContain('queryFn: () => gruppenServer.meine().catch(() => qc.getQueryData(["team-gruppen-meine", "heute"]) ?? null), enabled: !nurLesen');
    expect(q).toContain("const tu = nurLesen ? null : teamUnterweisung(gruppenQ.data);");
  });
  it("⑥ g 1 / g 2 : le plus ancien d'abord, entre leurs seules places ; DRINGEND garde l'ordre par type (A 09:09Z)", () => {
    const L = aeltesteZuerst([{ id: "a", g: 1 }, { id: "ln1", g: 1, seit: "2026-11-06" }, { id: "b", g: 1 },
      { id: "tank1", g: 1, seit: "2026-11-02T08:00:00.000Z" }, { id: "ln0", g: 0, seit: "2026-11-06" }, { id: "tank0", g: 0, seit: "2026-11-01" }]);
    expect(L.map((z) => z.id)).toEqual(["a", "tank1", "b", "ln1", "ln0", "tank0"]);
    // dans la liste de Heute : deux retards datés de HEUTE & MORGEN, le plus ancien passe devant ; en DRINGEND, rien ne bouge
    const mitSeit = [...basis, { id: "neu1", g: 1, verb: "Neu", seit: "2026-11-06" }, { id: "alt1", g: 1, verb: "Alt", seit: "2026-11-02" },
      { id: "neu0", g: 0, verb: "Neu0", seit: "2026-11-06" }, { id: "alt0", g: 0, verb: "Alt0", seit: "2026-11-02" }];
    const L2 = liste({ ...props, basis: mitSeit }, fg);
    const ids = (g) => L2.filter((z) => (z.g ?? 1) === g).map((z) => z.id);
    expect(ids(1).indexOf("alt1")).toBeLessThan(ids(1).indexOf("neu1"));
    expect(ids(0).indexOf("neu0")).toBeLessThan(ids(0).indexOf("alt0"));
    expect(ids(0).slice(0, 4)).toEqual(["unterschreiben", "psa-s5", "einweisung-s5", "praesenz-s5"]);
  });
  it("⑦ Verfügbarkeit : HEUTE & MORGEN un jour sans Schicht, SPÄTER un jour de Schicht", () => {
    const v = (heute) => liste({ ...props, heute, mappe: { schichten: [] }, verf: undefined }, fg).find((z) => z.id === "verfuegbarkeit");
    expect(v([]).g).toBe(1);
    expect(v([schicht]).g).toBe(2);
  });
});
