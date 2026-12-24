// ============================================================
//  HOTFIX 20.12. · fix:regler_ketten_einzeln_1220 (ordres n°68, n°72, n°73) — banc.
//   ① la clé : seul « an » allume ; le nom ne contient pas le mot interdit par lot_fini ;
//   ② les comptes RÉELS (ketten.gen.js + pupitre.gen.json) : Ketten avec Projekte, même règle que motor.js#istProjekteAblauf ;
//   ③ clé AN : la ligne d'une Kette avec Projekte n'a aucun bouton de Stufe et dit le texte ; les autres gardent leurs boutons ;
//   ④ clé AN : l'appel est refusé AVANT le serveur (écran Regler, porte de pultPorten.js), y compris si la Kette change après le rendu ;
//   ⑤ un membre inconnu = Projekte = fermé ; un membre de paie inconnu ne ferme rien (le serveur ne le règle pas) ;
//   ⑥ les Abläufe pris un par un restent réglables ;
//   ⑦ clé AUS (absente, « aus », illisible, ≠ "an") : l'écran est IDENTIQUE À L'OCTET à celui de 499e94f188 — la référence est CALCULÉE À
//      L'EXÉCUTION (git show de ce fichier, rendu avec les mêmes entrées), jamais une empreinte figée.
//  DONNÉES INVENTÉES pour les cas isolés ; les comptes « réels » viennent des fichiers générés (sans nom de personne).
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const PRE = vi.hoisted(() => ({ d: null, offen: null, i: 0, direkt: false }));
// KettenRegler lit son état par un effet (invisible au rendu statique) : on pose l'état « geladen » par useState (d = 1er, offen = 3e des 4)
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const n = PRE.i++ % 4;
    const [v, s] = PRE.direkt ? [init, () => {}] : R.useState(init);
    if (PRE.d && n === 0) return [PRE.d, s];
    if (PRE.offen && n === 2) return [PRE.offen, s];
    return [v, s];
  };
  const useEffect = (...a) => (PRE.direkt ? undefined : R.useEffect(...a));
  return { ...R, useState, useEffect };
});

import KettenRegler from "../KettenRegler.jsx";
import { pultPorten } from "../pultPorten.js";
import { KETTE_EINZELN_SCHALTER, KETTE_EINZELN_TEXT, ketteEinzelnAn, istProjekteAblauf, ketteHatProjekte, ketteGesperrt, ketteSetzenGeschuetzt } from "../ketteEinzeln.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { KETTEN } from "../../../../lib/vernetzung/ketten.gen.js";
import { kettenZeilen, istProjekteAblauf as motorIst } from "../../../planspiel1215/host/pupitre/motor.js";
import GEN from "../../../planspiel1215/lesen/pupitre.gen.json";
import { basisOrdner } from "../../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

vi.setConfig({ testTimeout: 120000 });
const BASIS_SHA = "499e94f188";   // le fichier de référence de l'écran Regler (hotfix du Steuerpult) ; sa lecture est faite à l'exécution
const REL = "src/modules/zwillingRegler/vernetzung/KettenRegler.jsx";
const KOPIEN_ORDNER = basisOrdner();
// K7 24.12.2026 : le motif est devenu facultatif partout. La référence reçoit exactement ces trois changements ; tout le reste se compare à l'octet.
const GRUND_1224 = [['const grundOk = grund.trim().length >= 3 && grund.trim().length <= 300;', 'const grundOk = grund.trim().length <= 300;'], ['"Grund (Pflicht)"', '"Grund (freiwillig)"'], ['Erst einen Grund schreiben (3 bis 300 Zeichen)', 'Der Grund ist zu lang (höchstens 300 Zeichen)']];
const mitGrundFrei = (q) => GRUND_1224.reduce((x, [alt, neu]) => { expect(x.includes(alt), alt).toBe(true); return x.split(alt).join(neu); }, q);
let BASIS_QUELLE = null, BASIS_PFAD = null;   // la source d'avant (git show) et le chemin de sa copie (hors de src/)
let Basis;
beforeAll(async () => {
  const quelle = execFileSync("git", ["show", `${BASIS_SHA}:${REL}`], { encoding: "utf8", maxBuffer: 1 << 24 });
  expect(quelle.length).toBeGreaterThan(1000);
  BASIS_QUELLE = quelle;
  BASIS_PFAD = KOPIEN_ORDNER.datei("src/modules/zwillingRegler/vernetzung/KettenRegler.basis1220.tmp.jsx", mitGrundFrei(quelle));
  Basis = (await import(/* @vite-ignore */ BASIS_PFAD)).default;
});
afterAll(() => KOPIEN_ORDNER.weg());
afterEach(() => { schalterLeserSetzen(null); PRE.d = null; PRE.offen = null; PRE.direkt = false; });

const AN = () => true, AUS = () => false;
const darf = (stufen = {}) => ({ stufen, darf: true });
/** rendu statique, état « geladen » posé ; `Comp` = l'écran de la branche ou la référence */
function zeigen(Comp, d, props = {}, offen = null) {
  PRE.d = d; PRE.offen = offen; PRE.i = 0;
  const html = r(h(Comp, { porten: { lesen: async () => d, kette: async () => ({}), ablauf: async () => ({}) }, ...props }));
  expect(PRE.i).toBe(4);   // l'écran a bien 4 états (d, grund, offen, meldung) : le banc pose les bons
  PRE.d = null; PRE.offen = null;
  return html;
}
const zeilen = (html) => [...html.matchAll(/<li class="zrg-zeile" data-kette="([^"]+)">([\s\S]*?)(?=<li class="zrg-zeile" data-kette="|<\/ul><\/section>)/g)].map((m) => ({ id: m[1], html: m[2] }));
const STUFEN_BTN = (html) => (html.match(/aria-label="Stufe der Kette"/g) || []).length;

// les Ketten réelles
const ECHT = Object.entries(KETTEN);
const hatMitglied = ECHT.filter(([, g]) => g.some((x) => !x.paie));
const nurLohn = ECHT.filter(([, g]) => g.every((x) => x.paie));
const PROJEKTE_KETTEN = ECHT.filter(([, g]) => ketteHatProjekte(g));
const OK_ABLAUF = Object.keys(GEN.ablaeufe).find((id) => GEN.ablaeufe[id].d !== "projekte");
const PROJEKTE_ABLAUF = Object.keys(GEN.ablaeufe).find((id) => GEN.ablaeufe[id].d === "projekte");
const G = (id, paie = false) => ({ id, titel: `Titel ${id}`, paie, von: [] });

describe("① la clé", () => {
  it("seul « an » allume ; le nom ne contient pas « projekte »", () => {
    expect(KETTE_EINZELN_SCHALTER).toBe("fix:regler_ketten_einzeln_1220");
    expect(/projekte/i.test(KETTE_EINZELN_SCHALTER)).toBe(false);
    expect(ketteEinzelnAn(() => false)).toBe(false);
    expect(ketteEinzelnAn(() => "an")).toBe(false);
    expect(ketteEinzelnAn(() => undefined)).toBe(false);
    expect(ketteEinzelnAn(() => { throw new Error("x"); })).toBe(false);
    expect(ketteEinzelnAn((k) => k === KETTE_EINZELN_SCHALTER)).toBe(true);
  });
  it("lue dans la carte read_from : « an » allume, tout le reste est AUS", () => {
    schalterLeserSetzen(() => ({ [KETTE_EINZELN_SCHALTER]: "an" })); expect(ketteEinzelnAn()).toBe(true);
    for (const v of ["aus", "AN", true, 1, null, ""]) { schalterLeserSetzen(() => ({ [KETTE_EINZELN_SCHALTER]: v })); expect(ketteEinzelnAn()).toBe(false); }
    schalterLeserSetzen(() => ({})); expect(ketteEinzelnAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(ketteEinzelnAn()).toBe(false);
    schalterLeserSetzen(null); expect(ketteEinzelnAn()).toBe(false);
  });
});

describe("② les comptes réels", () => {
  it("le nombre réel de Ketten avec Projekte (P-PROJEKTE-KETTEN en a trouvé 7 sur 82)", () => {
    expect(hatMitglied.length).toBe(82);
    expect(PROJEKTE_KETTEN.length - nurLohn.filter(([, g]) => ketteHatProjekte(g)).length).toBe(7);
    expect(PROJEKTE_KETTEN.filter(([, g]) => g.some((x) => !x.paie)).length).toBe(7);
    process.stdout.write(`[regler-ketten-einzeln-1220] Ketten réelles : ${ECHT.length} ; avec au moins un membre hors paie : ${hatMitglied.length} ; avec Projekte : ${PROJEKTE_KETTEN.length} ; que de paie : ${nurLohn.length}\n`);
  });
  it("même règle que motor.js#istProjekteAblauf : sur chaque membre réel, sur l'inconnu, sur les entrées bizarres", () => {
    for (const [, g] of ECHT) for (const x of g) expect(istProjekteAblauf(x.id)).toBe(motorIst(x.id));
    for (const id of ["inconnu-1220", "", undefined, null, 5, "constructor", "__proto__", "toString"]) { expect(istProjekteAblauf(id)).toBe(true); expect(motorIst(id)).toBe(true); }
    for (const gen of [null, undefined, {}, { ablaeufe: null }, { ablaeufe: { x: null } }, { ablaeufe: { x: { d: 3 } } }, { ablaeufe: { x: { d: "plan" } } }]) expect(istProjekteAblauf("x", gen)).toBe(motorIst("x", gen));
  });
  it("les mêmes Ketten que le Steuerpult (motor.js#kettenZeilen, einzeln) : même liste de Ketten avec Projekte", () => {
    const motor = kettenZeilen(undefined, KETTEN, true, true).filter((z) => z.projekte > 0).map((z) => z.id).sort();
    expect(motor.length).toBe(7);
    expect(PROJEKTE_KETTEN.filter(([, g]) => g.some((x) => !x.paie)).map(([id]) => id).sort()).toEqual(motor);
    for (const [id] of PROJEKTE_KETTEN) expect(ketteGesperrt(id, KETTEN)).toBe(true);
  });
});

describe("③ clé AN : la ligne", () => {
  const html = zeigen(KettenRegler, darf(), { einzelnGate: AN });
  const z = zeilen(html);
  it("une ligne par Kette réelle", () => { expect(z.length).toBe(ECHT.length); });
  it("chaque Kette avec Projekte : aucun bouton de Stufe, le texte ; 7 lignes", () => {
    const mit = z.filter((x) => x.html.includes(KETTE_EINZELN_TEXT));
    expect(mit.length).toBe(7);
    for (const x of mit) { expect(STUFEN_BTN(x.html)).toBe(0); expect(x.html).not.toContain("zrg-chips"); expect(x.html.match(/<button/g).length).toBe(1); }   // seul reste « Abläufe zeigen »
    expect(mit.map((x) => x.id).sort()).toEqual(PROJEKTE_KETTEN.filter(([, g]) => g.some((m) => !m.paie)).map(([id]) => id).sort());
  });
  it("les autres Ketten gardent leurs 6 boutons (0 à 5) ; les Ketten que de paie n'en ont jamais", () => {
    const reglable = z.filter((x) => !x.html.includes(KETTE_EINZELN_TEXT) && STUFEN_BTN(x.html) === 1);
    expect(reglable.length).toBe(hatMitglied.length - 7);
    for (const x of reglable) expect((x.html.match(/<button/g) || []).length).toBe(7);
    const lohn = z.filter((x) => nurLohn.some(([id]) => id === x.id));
    for (const x of lohn) { expect(STUFEN_BTN(x.html)).toBe(0); expect(x.html).not.toContain(KETTE_EINZELN_TEXT); }
    expect(lohn.length).toBe(nurLohn.length);
  });
  it("sans droit (darf: false) : aucun bouton de Stufe et pas de texte, clé AN ou AUS", () => {
    for (const g of [AN, AUS]) { const x = zeigen(KettenRegler, { stufen: {}, darf: false }, { einzelnGate: g }); expect(STUFEN_BTN(x)).toBe(0); expect(x).not.toContain(KETTE_EINZELN_TEXT); }
  });
});

describe("④ l'appel est refusé avant le serveur", () => {
  it("ketteSetzenGeschuetzt : clé AN + Kette avec Projekte → refus, la porte n'est PAS appelée", async () => {
    for (const [id] of PROJEKTE_KETTEN) {
      const porte = vi.fn(async () => ({ ok: true }));
      expect(await ketteSetzenGeschuetzt(porte, id, { p_kette: id }, { gate: AN, ketten: KETTEN })).toEqual({ fehler: true, code: "einzeln" });
      expect(porte).not.toHaveBeenCalled();
    }
  });
  it("clé AN + Kette sans Projekte → la porte, telle quelle (mêmes arguments, même retour)", async () => {
    const [id] = hatMitglied.find(([k, g]) => !ketteHatProjekte(g));
    const porte = vi.fn(async (a) => ({ kette: a.p_kette }));
    const args = { p_kette: id, p_stufe: 3, p_grund: "Banc Grund" };
    expect(await ketteSetzenGeschuetzt(porte, id, args, { gate: AN, ketten: KETTEN })).toEqual({ kette: id });
    expect(porte).toHaveBeenCalledTimes(1); expect(porte).toHaveBeenCalledWith(args);
  });
  it("clé AN + Kette inconnue du catalogue → refus (fermé par défaut)", async () => {
    const porte = vi.fn(async () => ({ ok: true }));
    expect(await ketteSetzenGeschuetzt(porte, "kette:inconnue-1220", {}, { gate: AN, ketten: KETTEN })).toEqual({ fehler: true, code: "einzeln" });
    expect(porte).not.toHaveBeenCalled();
  });
  it("clé AN sans catalogue donné : tout est fermé (refus, aucun appel)", async () => {
    const porte = vi.fn(async () => ({ ok: true }));
    const [id] = hatMitglied.find(([, g]) => !ketteHatProjekte(g));
    expect(await ketteSetzenGeschuetzt(porte, id, {}, { gate: AN })).toEqual({ fehler: true, code: "einzeln" });
    expect(porte).not.toHaveBeenCalled();
  });
  it("clé AUS : la porte est appelée, même pour une Kette avec Projekte (l'appel d'avant, à l'octet)", async () => {
    const [id] = PROJEKTE_KETTEN[0];
    for (const gate of [AUS, () => { throw new Error("illisible"); }, undefined]) {
      const porte = vi.fn(async () => ({ ok: 1 }));
      const args = { p_kette: id, p_stufe: 4, p_grund: "abc" };
      const opt = gate ? { gate: () => { try { return gate() === true; } catch { return false; } }, ketten: KETTEN } : { gate: () => false, ketten: KETTEN };
      expect(await ketteSetzenGeschuetzt(porte, id, args, opt)).toEqual({ ok: 1 });
      expect(porte).toHaveBeenCalledWith(args);
    }
  });
  it("la porte kette de pultPorten.js : refus sans appel (clé AN), appel normal (clé AUS, ou Kette sans Projekte)", async () => {
    const [pid] = PROJEKTE_KETTEN.find(([, g]) => g.some((x) => !x.paie));
    const [oid] = hatMitglied.find(([, g]) => !ketteHatProjekte(g));
    const spy = vi.fn(async () => ({ ok: 1 }));
    const an = pultPorten({ kettenRpc: spy, selbst: {}, einzelnGate: AN });
    expect(await an.kette({ kette: pid, stufe: 2, grund: "abc" })).toEqual({ fehler: true, code: "einzeln" });
    expect(spy).not.toHaveBeenCalled();
    expect(await an.kette({ kette: oid, stufe: 2, grund: "abc" })).toEqual({ ok: 1 });
    expect(spy).toHaveBeenCalledWith({ p_kette: oid, p_stufe: 2, p_grund: "abc" });
    spy.mockClear();
    const aus = pultPorten({ kettenRpc: spy, selbst: {}, einzelnGate: AUS });
    expect(await aus.kette({ kette: pid, stufe: 2, grund: "abc" })).toEqual({ ok: 1 });
    expect(spy).toHaveBeenCalledWith({ p_kette: pid, p_stufe: 2, p_grund: "abc" });
    spy.mockClear();
    schalterLeserSetzen(() => ({}));   // la porte par défaut lit la vraie clé : absente = AUS
    expect(await pultPorten({ kettenRpc: spy, selbst: {} }).kette({ kette: pid, stufe: 1, grund: "abc" })).toEqual({ ok: 1 });
    schalterLeserSetzen(() => ({ [KETTE_EINZELN_SCHALTER]: "an" }));
    spy.mockClear();
    expect(await pultPorten({ kettenRpc: spy, selbst: {} }).kette({ kette: pid, stufe: 1, grund: "abc" })).toEqual({ fehler: true, code: "einzeln" });
    expect(spy).not.toHaveBeenCalled();
  });
  it("l'écran Regler : le clic relit la garde au moment de l'appel (la Kette change après le rendu → refus, aucun appel)", async () => {
    const ketten = { "kette:a": [G(OK_ABLAUF)] };
    const P = { lesen: async () => darf(), kette: vi.fn(async () => ({ ok: 1 })), ablauf: vi.fn(async () => ({ ok: 1 })) };
    PRE.direkt = true; PRE.d = darf(); PRE.i = 0;
    const baum = KettenRegler({ porten: P, ketten, einzelnGate: AN });
    const knoepfe = alleKnoepfe(baum).filter((b) => b.props.className === "zrg-chip" && /^[0-5]$/.test(String(b.props.children)));
    expect(knoepfe.length).toBe(6);
    await knoepfe[3].props.onClick();   // Kette sans Projekte : l'appel part
    expect(P.kette).toHaveBeenCalledTimes(1); expect(P.kette).toHaveBeenCalledWith({ p_kette: "kette:a", p_stufe: 3, p_grund: "Ohne Grund" });
    P.kette.mockClear();
    ketten["kette:a"].push(G(PROJEKTE_ABLAUF));   // la Kette gagne un Ablauf de Projekte après le rendu
    await knoepfe[4].props.onClick();
    expect(P.kette).not.toHaveBeenCalled();
  });
});

describe("⑤ un membre inconnu = fermé ; la paie ne ferme rien", () => {
  it("inconnu seul, inconnu + connu : sans bouton et le texte ; connu seul : 6 boutons", () => {
    const cas = { "kette:u": [G("inconnu-1220-a")], "kette:g": [G(OK_ABLAUF), G("inconnu-1220-b")], "kette:k": [G(OK_ABLAUF)] };
    const z = zeilen(zeigen(KettenRegler, darf(), { einzelnGate: AN, ketten: cas }));
    const par = Object.fromEntries(z.map((x) => [x.id, x.html]));
    for (const id of ["kette:u", "kette:g"]) { expect(par[id]).toContain(KETTE_EINZELN_TEXT); expect(STUFEN_BTN(par[id])).toBe(0); }
    expect(par["kette:k"]).not.toContain(KETTE_EINZELN_TEXT); expect(STUFEN_BTN(par["kette:k"])).toBe(1);
  });
  it("un membre de paie inconnu ne ferme pas la Kette (le serveur ne règle jamais la paie)", () => {
    const cas = { "kette:p": [G(OK_ABLAUF), G("inconnu-lohn-1220", true)] };
    const x = zeigen(KettenRegler, darf(), { einzelnGate: AN, ketten: cas });
    expect(x).not.toContain(KETTE_EINZELN_TEXT); expect(STUFEN_BTN(x)).toBe(1);
  });
  it("un Bereich lu de façon illisible (GEN sans ablaeufe) = tout fermé", () => {
    expect(ketteHatProjekte([G(OK_ABLAUF)], {})).toBe(true);
    expect(ketteHatProjekte([G(OK_ABLAUF)], null)).toBe(true);
    expect(ketteHatProjekte(null)).toBe(true);
    expect(ketteHatProjekte([])).toBe(false);
  });
});

describe("⑥ les Abläufe un par un restent réglables", () => {
  it("clé AN, Kette avec Projekte dépliée : chaque Ablauf hors paie a ses 6 boutons « Eigene Stufe »", () => {
    const [id, g] = PROJEKTE_KETTEN.find(([, k]) => k.some((x) => !x.paie));
    const x = zeigen(KettenRegler, darf(), { einzelnGate: AN }, id);
    const mein = zeilen(x).find((q) => q.id === id).html;
    const frei = g.filter((m) => !m.paie).length;
    expect((mein.match(/aria-label="Eigene Stufe"/g) || []).length).toBe(frei);
    expect(mein).toContain(KETTE_EINZELN_TEXT); expect(STUFEN_BTN(mein)).toBe(0);
  });
  it("le clic sur un Ablauf passe par la porte « ablauf », jamais refusé par la règle", async () => {
    const [id, g] = PROJEKTE_KETTEN.find(([, k]) => k.some((x) => !x.paie));
    const P = { lesen: async () => darf(), kette: vi.fn(async () => ({})), ablauf: vi.fn(async () => ({ ok: 1 })) };
    PRE.direkt = true; PRE.d = darf(); PRE.offen = id; PRE.i = 0;
    const baum = KettenRegler({ porten: P, ketten: { [id]: g }, einzelnGate: AN });
    const eigene = alleKnoepfe(baum).filter((b) => b.props.className === "zrg-chip" && /^[0-5]$/.test(String(b.props.children)));
    expect(eigene.length).toBe(6 * g.filter((m) => !m.paie).length);
    await eigene[2].props.onClick();
    expect(P.ablauf).toHaveBeenCalledTimes(1); expect(P.kette).not.toHaveBeenCalled();
  });
});

function alleKnoepfe(n, out = []) {
  if (n == null || typeof n === "string" || typeof n === "number" || typeof n === "boolean") return out;
  if (Array.isArray(n)) { for (const k of n) alleKnoepfe(k, out); return out; }
  if (n.type === "button") out.push(n);
  if (n.props) alleKnoepfe(n.props.children, out);
  return out;
}

describe("⑦ clé AUS = l'écran de 499e94f188, À L'OCTET (référence calculée à l'exécution)", () => {
  const motive = {
    "tout réel, sans Stufe": [darf(), null],
    "tout réel, avec des Stufen mêlées": [darf(Object.fromEntries(ECHT.flatMap(([, g], i) => g.filter((x) => !x.paie).map((x, j) => [x.id, { stufe: (i + j) % 6, quelle: (i + j) % 3 ? "kette" : "eigen" }])))), null],
    "sans droit": [{ stufen: {}, darf: false }, null],
    "refus de lecture": [{ fehler: true, code: "42501" }, null],
    "refus inconnu": [{ fehler: true, code: "" }, null],
    "chargement (pas encore lu)": [null, null],
    "Ketten inventées, ids inconnus": [darf(), null],
  };
  const gates = {
    "gate AUS": { einzelnGate: AUS },
    "gate sur une carte illisible": { einzelnGate: () => ketteEinzelnAn(() => { throw new Error("illisible"); }) },
  };
  const kartenAus = { "clé absente": () => ({}), "clé « aus »": () => ({ [KETTE_EINZELN_SCHALTER]: "aus" }), "clé true": () => ({ [KETTE_EINZELN_SCHALTER]: true }), "clé « AN »": () => ({ [KETTE_EINZELN_SCHALTER]: "AN" }), "lecteur illisible": () => { throw new Error("x"); } };
  const erfunden = { "kette:a": [G("a"), G("b"), G("l", true)], "kette:x": [G("x", true)] };
  function vergleich(d, props = {}, offen = null) {
    PRE.d = d; PRE.offen = offen; PRE.i = 0; PRE.i = 0;
    const ref = d ? zeigen(Basis, d, props, offen) : (PRE.i = 0, r(h(Basis, { porten: { lesen: async () => null }, ...props })));
    const neu = d ? zeigen(KettenRegler, d, props, offen) : (PRE.i = 0, r(h(KettenRegler, { porten: { lesen: async () => null }, ...props })));
    return { ref, neu };
  }
  it("la référence existe et n'est PAS le fichier de la branche (sinon la preuve serait vide)", () => {
    expect(fs.existsSync(BASIS_PFAD)).toBe(true);
    expect(BASIS_QUELLE).not.toBe(fs.readFileSync(new URL("../KettenRegler.jsx", import.meta.url), "utf8"));   // la source d'avant elle-même (la copie a ses imports réécrits)
    expect(typeof Basis).toBe("function");
  });
  for (const [nom, [d]] of Object.entries(motive)) {
    it(`${nom} : octet identique (gate AUS, gate sur carte illisible, et la vraie clé absente/aus/illisible)`, () => {
      const ketten = nom.startsWith("Ketten inventées") ? erfunden : KETTEN;
      for (const [gn, g] of Object.entries(gates)) { const { ref, neu } = vergleich(d, { ...g, ketten }); expect(neu, gn).toBe(ref); }
      for (const [kn, leser] of Object.entries(kartenAus)) { schalterLeserSetzen(leser); const { ref, neu } = vergleich(d, { ketten }); expect(neu, kn).toBe(ref); }
      schalterLeserSetzen(null);
      const { ref, neu } = vergleich(d, { ketten }); expect(neu, "sans lecteur").toBe(ref);
    });
  }
  it("chaque Kette dépliée (les 7 avec Projekte et les autres) : octet identique, clé AUS", () => {
    for (const [id] of ECHT) { const { ref, neu } = vergleich(darf(), { einzelnGate: AUS }, id); expect(neu, id).toBe(ref); }
  });
  it("contre-épreuve : clé AN, l'écran réel DIFFÈRE de la référence (sinon l'égalité ci-dessus ne prouve rien) ; sans Ketten avec Projekte il est IDENTIQUE", () => {
    const { ref, neu } = vergleich(darf(), { einzelnGate: AN });
    expect(neu).not.toBe(ref);
    expect(neu).toContain(KETTE_EINZELN_TEXT); expect(ref).not.toContain(KETTE_EINZELN_TEXT);
    const sauber = { "kette:k": [G(OK_ABLAUF)], "kette:l": [G(OK_ABLAUF, false), G("inconnu-lohn", true)] };
    const s = vergleich(darf(), { einzelnGate: AN, ketten: sauber }); expect(s.neu).toBe(s.ref);
    schalterLeserSetzen(() => ({ [KETTE_EINZELN_SCHALTER]: "an" }));
    const echt = vergleich(darf(), {}); expect(echt.neu).not.toBe(echt.ref);
  });
});

describe("⑧ règles de l'app sur les fichiers du lot", () => {
  const dateien = ["../ketteEinzeln.js", "../KettenRegler.jsx", "../pultPorten.js"];
  it("pas de <select>, pas de px (sauf 1px), pas de lookbehind, pas de nom interdit dans le nom de la clé", () => {
    for (const f of dateien) {
      const src = fs.readFileSync(new URL(f, import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
      expect(/<select\b/.test(src), f).toBe(false);
      expect(/\b(?!1px)\d+px\b/.test(src), f).toBe(false);
      expect(/\(\?<[=!]/.test(src), f).toBe(false);
    }
  });
});
