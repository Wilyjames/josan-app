// ============================================================
//  HF 19.11 · planung:bestaetigte_schicht_schutz_1119 — banc d'ÉCRAN.
//  ① Plan (Einsatzleitung) : la question part par la VRAIE boîte (`frage`, lib/frage.js) ;
//     « Abbrechen » = rien n'est écrit, rien ne sonne ; « Trotzdem ändern » = écrit une fois,
//     et la cloche « schicht_entfernt » qui existe part à la personne retirée.
//     Plusieurs cases : UNE question avec le nombre de Schichten confirmées.
//  ② Mitarbeiter : la ligne grise « Schicht am <Tag> geändert – nicht mehr für dich eingeplant ».
//  ③ AUS : aucune question, aucune ligne, la cloche d'hier telle quelle.
//  ④ Le câblage d'App.jsx et de Plan.jsx (le moins de lignes possible) est bien là.
//  Rouge sur 1dedacd2e7 (module absent). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { frage, frageHostSetzen } from "../../frage.js";
import {
  schichtSchutzSetzen, schutzTor, schutzMengeTor, schutzZusatz, zieleImKasten, zieleAusAktionen,
  eintragDerSchicht, entzugMeldung, schichtOrt,
} from "../bestaetigteSchichtSchutz.js";
import { EntzogeneSchichten } from "../../../modules/maDesign2/plan/EntzogeneSchichten.jsx";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const TAG = "16.11-22.11.26";
const SNAP = { d: "2026-11-18", u: "07:00-15:00", b: "BST-TEST-NORD", t: "", f: "200 HELFER" };
const zelle = (gemeldet, maId) => ({ gemeldet, maId, abgerechnet: "", abMaId: "", funktion: "200 HELFER" });
const woche = (mi, do_ = {}) => ({ tag: TAG, monday: "2026-11-16", blocks: [
  { titles: ["", "", "BST-TEST-NORD", "BST-TEST-NORD", "", "", ""], days: [{}, {}, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, {}, {}, {}],
    pers: mi.map((pd, i) => ({ perDay: [{}, {}, pd, i === 0 ? do_ : {}, {}, {}, {}] })) },
] });
const CONF2 = {
  [`${TAG}_testa eins`]: { ts: "x", schichten: {
    "b0:t2:p0": { st: "bestaetigt", ts: "x", snap: SNAP },
    "b0:t3:p0": { st: "bestaetigt", ts: "x", snap: { ...SNAP, d: "2026-11-19" } } } },
  [`${TAG}_testo zwei`]: { ts: "x", schichten: { "b0:t2:p1": { st: "abgelehnt", ts: "x", snap: SNAP } } },
};

// Un hôte de boîte qui note la question et répond comme on le lui dit.
let fragen = [];
const antwortMit = (ja) => frageHostSetzen((e) => { fragen.push(e); e.aufloesen(ja); });
const ruhe = async () => { for (let k = 0; k < 10; k++) await Promise.resolve(); };
beforeEach(() => { fragen = []; });
afterEach(() => { schichtSchutzSetzen(null); frageHostSetzen(null); vi.useRealTimers(); });

/** Le geste du plan tel qu'App.jsx le câble : `setP`/`delP` → schutzTorP, puis l'écriture et
 *  `meldeEntfernt` (dont la cloche, sous AN, devient `entzugMeldung`). */
function planHarnais(week) {
  const durch = { current: false }; const geschrieben = []; const glocken = [];
  const meldeEntfernt = (bi, pi, d, name, maId) => {
    const sgB = [eintragDerSchicht(CONF2, week.tag, { name, maId }, bi, d, pi)].find((x) => x && x.st === "bestaetigt") || null;
    if (!sgB) return;
    glocken.push(entzugMeldung({ maId, ort: schichtOrt({ week, bi, d, eintrag: sgB }), wi: 0, weekTag: week.tag, bi, grund: "" }));
  };
  const delP = (bi, pi, d) => {
    const pd = week.blocks[bi].pers[pi].perDay[d]; const eff = { name: pd.gemeldet, maId: pd.maId };
    if (schutzTor({ durch, conf2: CONF2, week, bi, pi, d, entfallen: [eff], frage, weiter: () => delP(bi, pi, d) })) return false;
    meldeEntfernt(bi, pi, d, eff.name, eff.maId); geschrieben.push(["del", bi, pi, d]); return true;
  };
  const tagLoeschen = (bi, d) => {
    if (schutzMengeTor({ durch, conf2: CONF2, week, ziele: () => zieleImKasten({ week, bi, tage: [d] }), frage, weiter: () => tagLoeschen(bi, d) })) return false;
    week.blocks[bi].pers.forEach((r, pi) => { const pd = r.perDay[d]; if (pd.gemeldet) meldeEntfernt(bi, pi, d, pd.gemeldet, pd.maId); });
    geschrieben.push(["tag", bi, d]); return true;
  };
  return { delP, tagLoeschen, geschrieben, glocken };
}

describe("① le plan, sous AN", () => {
  it("retirer qui a confirmé : la boîte dit le nom ; Abbrechen = rien n'est écrit, rien ne sonne", async () => {
    schichtSchutzSetzen(true); antwortMit(false);
    const h = planHarnais(woche([zelle("Testa Eins", "t-ma-1")]));
    expect(h.delP(0, 0, 2)).toBe(false);
    await ruhe();
    expect(fragen).toHaveLength(1);
    expect(fragen[0].text).toBe("Testa Eins hat diese Schicht bestätigt. Trotzdem ändern? Die Person wird benachrichtigt.");
    expect(fragen[0].okLabel).toBe("Trotzdem ändern");
    expect(h.geschrieben).toEqual([]); expect(h.glocken).toEqual([]);
  });
  it("Trotzdem ändern : écrit UNE fois, la cloche existante part à la personne retirée", async () => {
    schichtSchutzSetzen(true); antwortMit(true);
    const h = planHarnais(woche([zelle("Testa Eins", "t-ma-1")]));
    h.delP(0, 0, 2); await ruhe();
    expect(h.geschrieben).toEqual([["del", 0, 0, 2]]);
    expect(h.glocken).toHaveLength(1);
    expect(h.glocken[0]).toMatchObject({ an: "ma:t-ma-1", typ: "schicht_entfernt", prioritaet: "kritisch",
      ziel: { tab: "plan", weekTag: TAG, block: 0, tag: 2 } });
    expect(h.glocken[0].text).toContain("Mittwoch 18.11. · 07:00-15:00 · BST-TEST-NORD");
  });
  it("une case refusée (abgelehnt) ou vide : aucune question", async () => {
    schichtSchutzSetzen(true); antwortMit(false);
    const h = planHarnais(woche([zelle("Testa Eins", "t-ma-1"), zelle("Testo Zwei", "t-ma-2")]));
    expect(h.delP(0, 1, 2)).toBe(true); await ruhe();
    expect(fragen).toHaveLength(0);
  });
  it("un jour entier : UNE question avec le nombre ; Abbrechen = rien ; OK = tout, une cloche par confirmé", async () => {
    schichtSchutzSetzen(true); antwortMit(false);
    const W = woche([zelle("Testa Eins", "t-ma-1"), zelle("Testo Zwei", "t-ma-2")]);
    const h = planHarnais(W);
    h.tagLoeschen(0, 2); await ruhe();
    expect(fragen).toHaveLength(1);
    expect(fragen[0].text).toBe("1 bestätigte Schicht betroffen: Testa Eins (Mittwoch 18.11.). Trotzdem ändern? Die Person wird benachrichtigt.");
    expect(h.geschrieben).toEqual([]);
    antwortMit(true);
    h.tagLoeschen(0, 2); await ruhe();
    expect(h.geschrieben).toEqual([["tag", 0, 2]]);
    expect(h.glocken.map((g) => g.an)).toEqual(["ma:t-ma-1"]);
  });
  it("plusieurs cases : le compte au pluriel (Personenzeile sur deux jours)", () => {
    schichtSchutzSetzen(true);
    const W = woche([zelle("Testa Eins", "t-ma-1")], zelle("Testa Eins", "t-ma-1"));
    const z = schutzZusatz({ conf2: CONF2, week: W, ziele: () => zieleImKasten({ week: W, bi: 0, zeilen: [0] }) });
    expect(z).toBe(" · 2 bestätigte Schichten betroffen: Testa Eins (Mittwoch 18.11.), Testa Eins (Donnerstag 19.11.). Trotzdem ändern? Die Personen werden benachrichtigt.");
  });
  it("Zwilling : seules les actions qui RETIRENT quelqu'un comptent", () => {
    const W = woche([zelle("Testa Eins", "t-ma-1"), zelle("Testo Zwei", "t-ma-2")]);
    const z = zieleAusAktionen(W, [
      { art: "zuweisen", bi: 0, pi: 0, tag: 2, wert: "Testa Eins" },   // la même personne : rien
      { art: "funktion", bi: 0, pi: 0, tag: 2, wert: "SAKRA" },
      { art: "entfernen", bi: 0, pi: 1, tag: 2, wert: "" },
      { art: "zuweisen", bi: 0, pi: 0, tag: 3, wert: "Testo Zwei" },   // case vide : rien
    ]);
    expect(z).toEqual([{ bi: 0, pi: 1, d: 2, person: { name: "Testo Zwei", maId: "t-ma-2" } }]);
  });
});

describe("② la vue du Mitarbeiter", () => {
  const rendu = (week) => renderToStaticMarkup(createElement(EntzogeneSchichten, { week, conf2: CONF2, name: "Testa Eins", maId: "t-ma-1" }));
  it("AN : la Schicht confirmée qui n'est plus à lui → une ligne grise par jour", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 19, 9, 0));
    schichtSchutzSetzen(true);
    const html = rendu(woche([zelle("Testo Drei", "t-ma-3")]));
    expect(html).toContain('data-anker="ma-plan.entzogen"');
    expect(html).toContain("mx-q-ws-leer");
    expect(html).toContain("Schicht am Mittwoch 18.11. geändert – nicht mehr für dich eingeplant");
    expect(html).toContain("Schicht am Donnerstag 19.11. geändert – nicht mehr für dich eingeplant");
  });
  it("AN : encore à lui → rien ; semaine lointaine → rien", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 19, 9, 0));
    schichtSchutzSetzen(true);
    expect(rendu(woche([zelle("Testa Eins", "t-ma-1")], zelle("Testa Eins", "t-ma-1")))).toBe("");
    vi.setSystemTime(new Date(2026, 11, 20, 9, 0));
    expect(rendu(woche([zelle("Testo Drei", "t-ma-3")]))).toBe("");
  });
});

describe("③ AUS = la prod", () => {
  it("aucune question, aucun compte, aucune ligne grise", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 19, 9, 0));
    antwortMit(false);
    const W = woche([zelle("Testa Eins", "t-ma-1")]);
    const weiter = vi.fn(); const ziele = vi.fn(() => zieleImKasten({ week: W, bi: 0 }));
    expect(schutzTor({ durch: { current: false }, conf2: CONF2, week: W, bi: 0, pi: 0, d: 2, entfallen: [{ name: "Testa Eins" }], frage, weiter })).toBe(false);
    expect(schutzMengeTor({ durch: { current: false }, conf2: CONF2, week: W, ziele, frage, weiter })).toBe(false);
    expect(schutzZusatz({ conf2: CONF2, week: W, ziele })).toBe("");
    expect(ziele).not.toHaveBeenCalled();   // rien n'est même calculé
    await ruhe();
    expect(fragen).toHaveLength(0); expect(weiter).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(createElement(EntzogeneSchichten, { week: woche([zelle("Testo Drei", "t-ma-3")]), conf2: CONF2, name: "Testa Eins", maId: "t-ma-1" }))).toBe("");
  });
});

describe("④ le câblage", () => {
  const APP = lies("../../../legacy/App.jsx");
  const PLAN = lies("../../../modules/maDesign2/plan/Plan.jsx");
  it("App.jsx : setP, delP, jour entier, Personenzeile, Kasten, Zwilling, duplication", () => {
    expect(APP).toMatch(/if\(schutzTorP\(bi,pi,d,empfaengerWechsel\(e\.zelleVorher,e\.zelleNachher,data\.stammdaten\)\.entfallen,\(\)=>setP\(bi,pi,d,f,v\)\)\)return false;/);
    expect(APP).toContain("if(schutzTorP(bi,pi,d,[eff],()=>delP(bi,pi,d)))return;");
    expect(APP).toContain('].join(" · ")+schutzZusatzP(()=>zieleImKasten({week,bi,tage:[d]}))});');
    expect(APP).toContain("+schutzZusatzP(()=>zieleImKasten({week,bi,zeilen:[pi]})),");
    expect(APP).toContain("+schutzZusatzP(()=>zieleImKasten({week,bi}),");
    expect(APP).toContain("if(!schutzMengeP(()=>zieleAusAktionen(week,(plan.anwendbar||[]).map(v=>v.aktion)),los))los();");
    expect(APP).toContain("()=>dupAusfuehren(bogen)))return;");
    // la cloche : celle qui existe (`melde`, typ schicht_entfernt), avec jour/heure/Baustelle sous AN
    expect(APP).toContain("melde(sgB?entzugMeldung({maId:id,ort:schichtOrt({week,bi,d,eintrag:sgB}),wi,weekTag:week.tag,bi,grund},tt):{an:\"ma:\"+id,typ:\"schicht_entfernt\"");
    expect(APP).toContain("const sgB=schichtSchutzAn()?");
  });
  it("Plan.jsx : la ligne grise dans les deux rendus (semaine pleine et semaine vide)", () => {
    expect(PLAN.match(/<EntzogeneSchichten week=\{week\} conf2=\{best\.conf2\} name=\{name\} maId=\{me && me\.id\} \/>/g)).toHaveLength(2);
  });
});
