// ============================================================
//  fix:kein_falsches_gruen_1219 — Basis 0 et KILOMETER (DOSSIER, 19.12.2026, ordre COORD 09:03Z).
//  ① lecteur pur basisNullStand : AUS → null ; Basis > 0, non mesurée ou absente → null ; toutes les semaines du fenêtre lues
//     → « leer » ; une semaine manque → « ungelesen » ; le fenêtre n'a pas à commencer un lundi.
//  ② KetteResteKarte : le maillon 1 mesuré à 0 Std. → AN « keine beauftragte Stunde im Zeitraum gelesen » ou « Basis nicht
//     gelesen », jamais « Basis 0 » sec ; AUS → le rendu de la prod À L'OCTET (le fichier de prod rendu avec les mêmes données).
//     ketteBerechnen est remplacé par un double (vi.mock) : le banc choisit le maillon 1, le reste de wahrheit.js reste réel.
//  ③ KILOMETER du Wochenrückblick : lecture du Kraftstoff tombée → « nicht gelesen » sous la clé (même condition que Kraftstoff).
//  ④ chaque fichier touché : même nombre de lignes que la prod, chaque ligne changée porte la clé ou sa valeur.
//  Données inventées. Aucun fichier de paie ouvert ; wahrheit.js est exécuté (paie transitive tolérée), jamais lu par le banc.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { basisNullStand, montageImFenster, BASIS_NULL_TEXT } from "../../../lib/basisNull1219.js";
import { basisOrdner } from "../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const G1 = { wert: null };
vi.mock("../kettePremium/wahrheit.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, ketteBerechnen: (...a) => {
    const w = echt.ketteBerechnen(...a);
    if (!G1.wert || !w || !w.kette) return w;
    return { ...w, kette: { ...w.kette, glieder: [{ ...w.kette.glieder[0], ...G1.wert }, ...w.kette.glieder.slice(1)] } };
  } };
});

const WURZEL = path.resolve(__dirname, "../../../..");
const PROD = "43a3f1851e";
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const prod = (p) => execFileSync("git", ["show", `${PROD}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const KARTE = "src/modules/zwillingRegler/ketteReste1214/KetteResteKarte.jsx";
const KM = "src/modules/fuhrpark/components/FahrzeugBedarf.jsx";

const schalter = (an) => schalterLeserSetzen(() => ({ "hotfix:lesbar_1215": "an", ...(an ? { "fix:kein_falsches_gruen_1219": "an" } : {}) }));
afterEach(() => { schalterLeserSetzen(null); G1.wert = null; });

const mo = (j, m, t) => new Date(j, m, t).toISOString();
const WOCHEN = [{ monday: mo(2026, 11, 7), blocks: [] }, { monday: mo(2026, 11, 14), blocks: [] }];

describe("① basisNullStand", () => {
  const g0 = { gemessen: true, wirksam: 0 };
  const W = { von: "2026-12-07", bis: "2026-12-16", weeks: WOCHEN };
  it("AUS, Basis > 0, non mesurée ou absente → null (l'affichage d'avant)", () => {
    expect(basisNullStand({ an: false, g1: g0, ...W })).toBe(null);
    expect(basisNullStand({ an: "an", g1: g0, ...W })).toBe(null);
    expect(basisNullStand({ an: true, g1: { gemessen: true, wirksam: 113.5 }, ...W })).toBe(null);
    expect(basisNullStand({ an: true, g1: { gemessen: false, wirksam: 0 }, ...W })).toBe(null);
    expect(basisNullStand({ an: true, g1: { gemessen: true, wirksam: null }, ...W })).toBe(null);
    expect(basisNullStand({ an: true, g1: null, ...W })).toBe(null);
  });
  it("toutes les semaines du fenêtre lues → « leer » ; une manque → « ungelesen »", () => {
    expect(basisNullStand({ an: true, g1: g0, ...W })).toBe("leer");
    expect(basisNullStand({ an: true, g1: { gemessen: true, wirksam: "0" }, ...W })).toBe("leer");
    expect(basisNullStand({ an: true, g1: g0, ...W, weeks: WOCHEN.slice(0, 1) })).toBe("ungelesen");
    expect(basisNullStand({ an: true, g1: g0, ...W, weeks: null })).toBe("ungelesen");
    expect(basisNullStand({ an: true, g1: g0, ...W, von: null })).toBe("ungelesen");
  });
  it("le fenêtre est ramené à son lundi", () => {
    expect(montageImFenster("2026-12-09", "2026-12-16")).toEqual(["2026-12-07", "2026-12-14"]);
    expect(montageImFenster("2026-12-07", "2026-12-07")).toEqual(["2026-12-07"]);
    expect(montageImFenster("x", "2026-12-07")).toEqual([]);
  });
});

describe("② KetteResteKarte", () => {
  const rahmen = (html) => { const m = html.match(/data-lesbar="rahmen">([^<]*)</); return m ? m[1] : null; };
  const karte = async (Comp, wochen) => r(h(Comp, { heute: "2026-12-16", jetzt: new Date("2026-12-16T09:00:00Z"), sk: { weeks: wochen, projekte: [], stand: null } }));
  const neu = async () => (await import("../ketteReste1214/KetteResteKarte.jsx")).default;
  // Premier rendu du processus : la carte n'a pas encore sa ligne « rahmen » (constaté : le 1er test, quel qu'il soit, la perd).
  // Un rendu à blanc, jeté, avant les cas ; les quatre cas se comparent ensuite dans le même état.
  beforeAll(async () => { schalter(true); await karte(await neu(), WOCHEN); schalterLeserSetzen(null); });
  it("AN, maillon 1 mesuré à 0, fenêtre lu → « keine beauftragte Stunde im Zeitraum gelesen »", async () => {
    schalter(true); G1.wert = { gemessen: true, wirksam: 0 };
    const t = rahmen(await karte(await neu(), WOCHEN));
    expect(t).toContain(BASIS_NULL_TEXT.leer);
    expect(t).not.toMatch(/Basis 0/);
  });
  it("AN, une semaine du fenêtre manque → « Basis nicht gelesen »", async () => {
    schalter(true); G1.wert = { gemessen: true, wirksam: 0 };
    const t = rahmen(await karte(await neu(), WOCHEN.slice(1)));
    expect(t).toContain(BASIS_NULL_TEXT.ungelesen);
    expect(t).not.toMatch(/Basis 0/);
  });
  it("AN, Basis > 0 → la phrase d'avant (contre-épreuve)", async () => {
    schalter(true); G1.wert = { gemessen: true, wirksam: 113.5 };
    expect(rahmen(await karte(await neu(), WOCHEN))).toMatch(/113,5/);
  });
  it("AUS → le rendu de la prod à l'octet (0, > 0, semaine manquante)", async () => {
    const B = basisOrdner(WURZEL);
    const tmp = B.datei(KARTE.replace(/\.jsx$/, ".prod-banc.tmp.jsx"), prod(KARTE));
    try {
      const Alt = (await import(/* @vite-ignore */ tmp)).default;
      const Neu = await neu();
      schalter(false);
      let gesehen = 0;
      for (const [g, wochen] of [[{ gemessen: true, wirksam: 0 }, WOCHEN], [{ gemessen: true, wirksam: 0 }, WOCHEN.slice(1)], [{ gemessen: true, wirksam: 113.5 }, WOCHEN]]) {
        G1.wert = g;
        const a = await karte(Alt, wochen);
        expect((await karte(Neu, wochen)).replace(/(Basis [^<·]*?) aus beendeten Schichten/, "$1 beauftragt")).toBe(a);   // 24.12, Punkt 10 : ein Wort, die Basis zählt beendete Schichten
        if (/Basis 0/.test(rahmen(a) || "")) gesehen += 1;
      }
      expect(gesehen).toBe(2);   // contre-épreuve : la prod montre bien « Basis 0 … » dans les deux cas à 0
    } finally { B.weg(); }
  });
});

describe("③ KILOMETER du Wochenrückblick", () => {
  it("lecture du Kraftstoff tombée → « nicht gelesen » sous la clé ; AUS : l'expression d'avant, mêmes nœuds", () => {
    const z = lies(KM).split("\n").find((l) => l.includes('{tt("Kilometer")}'));
    expect(z).toContain('<b>{keinFalschesGruenAn() && lt && lt.gelesen === false ? (lt.laedt ? "…" : tt("nicht gelesen")) : <>{String(r.km).replace(".", ",")} km</>}</b>');
    const alt = prod(KM).split("\n").find((l) => l.includes('{tt("Kilometer")}'));
    expect(alt).toContain('<b>{String(r.km).replace(".", ",")} km</b>');
  });
  it("AUS : le fragment rend les mêmes nœuds que l'expression d'avant", () => {
    const km = 0;
    expect(r(h("b", null, h((p) => p.children, null, String(km).replace(".", ","), " km")))).toBe(r(h("b", null, String(km).replace(".", ","), " km")));
  });
});

import { vorMa3Zeilen } from "../../../__tests__/_ma3-nicht-gelesen-1223.js";
// CSS-BUERO (25.12) : une adresse qui répète le nom de la Baustelle ne s'écrit qu'une fois, avec ou sans clé.
// A4 (23.12) : ressourcen:zuweisen_ab_heute_1223 — deux compléments nommés de FahrzeugBedarf.jsx, retirés mot pour mot avant la comparaison.
import { ohneUngelesen } from "../../../__tests__/_ohneUngelesen1223.js";   // A4 23.12
import { vorKarten } from "../../../__tests__/c4-gardes-1223/_kartenVorher1226.js";   // CSS-BUERO 26.12 : lange Listen gleiten am Telefon
const ohneAbHeute = (roh) => [' import { abHeute } from "../../../lib/abHeute1223.js";', " const b = abHeute(roh);   // ressourcen:zuweisen_ab_heute_1223 (AUS : l'objet reçu)",
  " && r.adresse !== ort.baustelle",
  // LOTS-VILLE (25.12) : « die Woche über jedem Reiter » (5109978369), quatre compléments nommés de FahrzeugBedarf.jsx
  "kopf = null, ", "andere={andere} ", 'andere = "", '].reduce((t, k) => t.split(k).join(""), ohneUngelesen(roh)).replace('const andere = kopf && kopf.andere ? kopf.montag : ""; const wochen = useMemo(() => bedarfWochen(heute || (andere ? new Date(`${andere}T12:00:00`) : new Date())), [heute, andere]);   // 25.12 : die gewählte Woche und die nächste', "const wochen = useMemo(() => bedarfWochen(heute || new Date()), [heute]);").replace("const laufend = bedarfWochen(new Date())[0]; return wochen.map((m, j) => { const i = !andere ? j : m > laufend ? 1 : 0;   // 1 : die Woche kommt noch (Vorschau)", "return wochen.map((m, i) => {").replace("const zuordnen = async (roh, v) => {", "const zuordnen = async (b, v) => {").replace("fp.zuordnungen || [], protokolle: fp.protokolle || [], fuehrerscheine", "fp.zuordnungen || [], fuehrerscheine").replace("fp.zuordnungen, fp.protokolle, fp.fuehrerscheine]", "fp.zuordnungen, fp.fuehrerscheine]").replace(' import { platzAn } from "../../gemeinsam/platz1223.js"; import { Erklaerung } from "../../gemeinsam/Platz1223.jsx";', "").replace("setNurOffen] = useState(() => platzAn());", "setNurOffen] = useState(false);").replace("<Erklaerung>", "").replace("</Erklaerung>", "");   // ressourcen:platz_1223 ; les deux d'avant derniers : voiture pas encore rendue après un départ
describe("④ clé AUS · chaque fichier touché, ligne à ligne contre la prod", () => {
  for (const d of [KARTE, KM]) it(d, () => {
    const alt = prod(d).split("\n");
    const neu = vorMa3Zeilen(d, ohneAbHeute(vorKarten(lies(d)))).split("\n");
    expect(neu.length).toBe(alt.length);
    neu.forEach((l, i) => { if (l !== alt[i]) expect(/keinFalschesGruen|basisNull|BASIS_NULL/.test(l), `ligne ${i + 1}`).toBe(true); });
  });
});
