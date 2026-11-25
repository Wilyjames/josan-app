// ============================================================
//  TAGESBERICHT · A-ersatz (fiche TB.2 FICHE 1, 25.11.2026) — GF ▸ « Berichte » renvoie vers « Tagesberichte Team ».
//  MONDE INVENTÉ : rôles seulement, aucune personne. Décision du propriétaire 25.11 : Teamleiter = « GF seule »
//  (aucun droit neuf : le lien ne paraît que là où la vue est déjà au menu).
//   ② AUS identique : BerichteTab sans `onTagesberichteTeam` = la base (34f37f969b, reconstruite ligne pour ligne),
//      octet pour octet ; la ligne 1214 sous la clé AUS → aucun lien, même si `istErreichbar` rend vrai
//   ⑧ lisible : un ancien Bericht `periode: "tag"` reste chez la GF (« ☀ Tagesbericht »), dans `berichteEingang`
//      et chez le Teamleiter (BerichteBlock)
//   ⑨ lien : AN + `istErreichbar("tagesberichte_team")` → lien, clic = goto("tagesberichte_team") ;
//      refus si la vue n'est pas au menu (Teamleiter, QM) → pas de lien
//  Remplacement de lignes seulement : GfCockpit.jsx garde son nombre de lignes ; seules 102, 756, 932, 1214 changent.
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const DATEI = path.join(ROOT, "src", "modules", "koordination", "components", "GfCockpit.jsx");
const ZEILEN = fs.readFileSync(DATEI, "utf8").split("\n");
// Les lignes de la base (34f37f969b) que la fiche fait REMPLACER — mot pour mot.
const AVANT = Object.freeze({
  "102": "import BerichtLeser from \"./BerichtLeser.jsx\";",
  "756": "export function BerichteTab({ ko, toast, akteur = \"chefin\", drole = akteur, person = \"\" }) {",
  "932": "          <div className=\"hint\">{tt(\"Jede Abteilung meldet ihre Lage hoch — hier laufen alle Berichte zusammen.\")}</div>",
  "1214": "    case \"berichte\": return <BerichteTab ko={ko} toast={toast} akteur={akteur} person={person} />;"
});
const BASIS = ZEILEN.map((z, i) => (AVANT[i + 1] !== undefined ? AVANT[i + 1] : z)).join("\n");
const KOPIE = path.join(path.dirname(DATEI), `.tb-ersatz-basis-${process.pid}-${Math.random().toString(36).slice(2, 8)}.jsx`);
fs.writeFileSync(KOPIE, BASIS);
const weg = () => { try { fs.rmSync(KOPIE, { force: true }); } catch { /* déjà parti */ } };
afterAll(weg); process.once("exit", weg);

const TEAM = "tagesberichte_team";
const HINT = "Die täglichen Berichte der Büros stehen unter „Tagesberichte Team“.";
const LINK = "Zu „Tagesberichte Team“";
const BERICHTE = [
  { id: "b-tag", abteilung: "kraftstoff", titel: "Lage des Tages (erfunden)", periode: "tag", datum: "2026-11-20", createdAt: "2026-11-20T15:00:00.000Z", status: "neu" },
  { id: "b-woche", abteilung: "material", titel: "Lage der Woche (erfunden)", periode: "woche", datum: "2026-11-16", createdAt: "2026-11-16T15:00:00.000Z", status: "neu" },
];

describe("remplacement de lignes seulement", () => {
  it("GfCockpit.jsx garde son nombre de lignes ; seules les lignes de la fiche ont changé", () => {
    expect(ZEILEN.length).toBe(1290);   // 1289 lignes + la fin de fichier
    const b = BASIS.split("\n");
    expect(b.length).toBe(ZEILEN.length);
    expect(ZEILEN.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([102, 756, 932, 1214]);
    expect(ZEILEN[101]).toContain('import { tagesberichtAn, TEAM_ANSICHT } from "../../tagesbericht/schalter.js";');
    expect(ZEILEN[101].startsWith('import BerichtLeser from "./BerichtLeser.jsx";')).toBe(true);   // épingle agenten-gf-berichte-lesen
    expect(ZEILEN[755]).toContain("onTagesberichteTeam = null");
    expect(ZEILEN[931].startsWith(AVANT[932])).toBe(true);                // le hint d'hier, mot pour mot, en tête de ligne
    expect(ZEILEN[1094]).toBe("  istErreichbar = () => true,");           // le défaut d'hier ne bouge pas
  });
});

describe("② ⑧ ⑨ GF ▸ Berichte", async () => {
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const G = await import("../components/GfCockpit.jsx");
  const B = await import(/* @vite-ignore */ KOPIE);
  const { BerichteBlock } = await import("../components/TeamleiterBereich.jsx");
  const { berichteEingang, berichtPeriode } = await import("../logic.js");
  const S = await import("../../tagesbericht/schalter.js");
  const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
  const { _readFromFuerBank, readFromKarte } = await import("../../../data/backendFlag.js");
  const { ansichtenVon, istAdmin } = await import("../../../lib/roles.js");
  const karte = (k) => { schalterLeserSetzen(readFromKarte); _readFromFuerBank(k); };
  afterEach(() => { _readFromFuerBank(null); });
  const tab = (X, extra = {}) => renderToStaticMarkup(h(X.BerichteTab, { ko: { berichte: BERICHTE, todos: [] }, toast: () => {}, akteur: "chefin", ...extra }));

  // la ligne 1214, rejouée telle qu'écrite : l'expression passée à `onTagesberichteTeam`
  const ausdruck = /onTagesberichteTeam=\{(.*)\} \/>;$/.exec(ZEILEN[1213]);
  const zeile1214 = ({ istErreichbar, goto }) => new Function("tagesberichtAn", "istErreichbar", "goto", "TEAM_ANSICHT", `return (${ausdruck[1]});`)(S.tagesberichtAn, istErreichbar, goto, S.TEAM_ANSICHT);
  /** Le menu du profil, comme la coque le bâtit (A10 : tagesberichtMenue, leitung = istAdmin). */
  const erreichbarFuer = (drole) => { const allow = S.tagesberichtMenue(ansichtenVon(drole), drole, { istLeitung: istAdmin(drole) }); return (v) => allow.includes(v); };

  it.each([["clé absente", null], ["carte vide", {}], ["« aus »", { "tagesbericht:modul": "aus" }], ["AN, sans la prop", { "tagesbericht:modul": "an" }]])(
    "② %s : BerichteTab sans `onTagesberichteTeam` = la base, octet pour octet", (_n, k) => {
      karte(k);
      const basis = tab(B);
      expect(tab(G)).toBe(basis);
      expect(tab(G, { onTagesberichteTeam: null })).toBe(basis);
      expect(basis).toContain("Jede Abteilung meldet ihre Lage hoch — hier laufen alle Berichte zusammen.");
      expect(basis).not.toContain(LINK);
    });

  it("② clé AUS : la ligne 1214 ne donne aucun lien, même si istErreichbar rend vrai (et même au défaut `() => true`)", () => {
    expect(ausdruck).not.toBeNull();
    const goto = vi.fn();
    for (const k of [null, {}, { "tagesbericht:modul": "aus" }]) {
      karte(k);
      expect(zeile1214({ istErreichbar: () => true, goto })).toBeNull();
      expect(zeile1214({ istErreichbar: erreichbarFuer("chefin"), goto })).toBeNull();
    }
    expect(goto).not.toHaveBeenCalled();
    expect(ZEILEN[1213]).toBe('    case "berichte": return <BerichteTab ko={ko} toast={toast} akteur={akteur} person={person} onTagesberichteTeam={tagesberichtAn() && istErreichbar(TEAM_ANSICHT) === true ? () => goto(TEAM_ANSICHT) : null} />;');
  });

  it("⑨ AN + la vue au menu (GF, Administrator) : le lien, et son clic = goto(\"tagesberichte_team\")", () => {
    karte({ "tagesbericht:modul": "an" });
    for (const drole of ["chefin", "master"]) {
      const goto = vi.fn();
      const ziel = zeile1214({ istErreichbar: erreichbarFuer(drole), goto });
      expect(ziel, drole).toBeTypeOf("function");
      ziel();
      expect(goto).toHaveBeenCalledWith(TEAM);
      const html = tab(G, { onTagesberichteTeam: ziel });
      expect(html).toContain(HINT);
      expect(html).toMatch(new RegExp(`<button type="button" class="linkbtn">${LINK}</button>`));
      // le hint d'hier reste, et vient d'abord
      expect(html.indexOf("Jede Abteilung meldet ihre Lage hoch")).toBeLessThan(html.indexOf(HINT));
    }
  });

  it.each([["teamleiter"], ["qm"], ["kraftstoff"]])("⑨ refus · %s : la vue n'est pas au menu → pas de lien (aucun droit neuf)", (drole) => {
    karte({ "tagesbericht:modul": "an" });
    expect(erreichbarFuer(drole)(TEAM)).toBe(false);
    const goto = vi.fn();
    expect(zeile1214({ istErreichbar: erreichbarFuer(drole), goto })).toBeNull();
    expect(goto).not.toHaveBeenCalled();
    expect(tab(G, { onTagesberichteTeam: zeile1214({ istErreichbar: erreichbarFuer(drole), goto }) })).not.toContain(LINK);
  });

  it("⑧ lisible : l'ancien Bericht `tag` reste chez la GF, dans berichteEingang et chez le Teamleiter, avec « ☀ Tagesbericht »", () => {
    karte({ "tagesbericht:modul": "an" });
    const html = tab(G, { onTagesberichteTeam: () => {} });
    expect(html).toContain("Lage des Tages (erfunden)");
    expect(html).toMatch(/class="kf-chip blau">☀ Tagesbericht<\/span>/);
    expect(berichteEingang(BERICHTE, { archiv: false }).map((b) => b.id)).toContain("b-tag");
    expect(berichtPeriode(BERICHTE[0])).toMatchObject({ periode: "tag", label: "Tagesbericht", ic: "☀" });
    const tl = renderToStaticMarkup(h(BerichteBlock, { ko: { berichte: BERICHTE }, toast: () => {}, akteur: "teamleiter" }));
    expect(tl).toContain("Lage des Tages (erfunden)");
    expect(tl).toMatch(/class="kf-chip blau">☀ Tagesbericht<\/span>/);
    expect(tl).not.toContain(LINK);   // le Teamleiter n'a pas de lien (décision 25.11 : GF seule)
  });
});

describe("⑨ le clic (miniHooks, sans navigateur)", async () => {
  vi.resetModules();
  const { miniReact, rendern, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const G = await import("../components/GfCockpit.jsx");
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };

  it("le bouton « Zu „Tagesberichte Team“ » appelle la porte reçue, une fois", async () => {
    zuruecksetzen();
    const ziel = vi.fn();
    const b = await rendern(<G.BerichteTab ko={{ berichte: BERICHTE, todos: [] }} toast={() => {}} akteur="chefin" onTagesberichteTeam={ziel} />, R, 2);
    const k = alle(b, (n) => n.type === "button" && text(n) === LINK);
    expect(k.length).toBe(1);
    expect(k[0].props.className).toBe("linkbtn");
    k[0].props.onClick();
    expect(ziel).toHaveBeenCalledTimes(1);
    zuruecksetzen();
    const ohne = await rendern(<G.BerichteTab ko={{ berichte: BERICHTE, todos: [] }} toast={() => {}} akteur="chefin" />, R, 2);
    expect(alle(ohne, (n) => n.type === "button" && text(n) === LINK).length).toBe(0);
  });
});
