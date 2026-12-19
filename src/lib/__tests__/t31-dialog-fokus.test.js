// ============================================================
//  13.11.2026 · T31 (M3.css37) — FENÊTRES ET BOUTONS « × » ACCESSIBLES.
//  Repris le 14.11 par A11Y-TUTO (M4, train 41) avec l'interrupteur
//  ui:barrierefrei, exigé par M4 pour tout nouveau comportement.
//  ③ dialogA11y : {} sous AUS ; rôle, aria-modal, nom, tabIndex sous EIN ;
//  ④ le focus entre dans la fenêtre à l'ouverture, sauf si un champ l'a déjà ;
//  ⑤ Tab et Maj+Tab tournent dans la fenêtre.
//  ① chaque `.modal` des modules et composants a le rôle dialog ;
//  ② chaque bouton « × » (.m-x) porte un nom accessible.
//  ① et ② lisent la SOURCE : ils tiennent sous AUS comme sous EIN, puisque les
//  attributs viennent de dialogA11y (vide sous AUS) et les aria-label sont fixes.
//  App.jsx (fichier de remplacements, lignes déposées dans le bus) est hors de ce banc.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";

// Le même chargement que le banc de gemeinsam/barrierefrei.js : l'interrupteur est
// lu au module, donc on le pose AVANT d'importer dialogFokus.js.
async function lade(an) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null),
    setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k),
    key: () => null, length: 0,
  });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(an ? { "ui:barrierefrei": "an" } : {});
  return import("../dialogFokus.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const RACINE = path.resolve(__dirname, "../../..");
function jsx(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (n === "__tests__" || n === "node_modules") continue;
    if (statSync(p).isDirectory()) jsx(p, out); else if (/\.jsx$/.test(n)) out.push(p);
  }
  return out;
}
const DATEIEN = [...jsx(path.join(RACINE, "src/modules")), ...jsx(path.join(RACINE, "src/components"))];
const rel = (p) => path.relative(RACINE, p);

//  Deux fichiers de J1 ne sont pas ecrits par cette fenetre (un fichier, un seul
//  ecrivain) : DatencenterView.jsx est a la fenetre DATENCENTER, MaPlan.jsx a
//  M3.plan-b (M4, 14.11). Leurs lignes leur ont ete transmises. Tant qu'elles ne
//  sont pas posees, ces deux fichiers restent en attente ICI, nommes un par un.
//  La regle du banc n'est pas affaiblie : tout AUTRE fichier doit etre propre, et
//  une faute neuve dans ces deux-la (une ligne non listee) fait rougir aussi.
//  Quand les deux fenetres ont pose, la liste se vide et les attentes disparaissent
//  sans toucher aux assertions.
const EN_ATTENTE = [
  // DATENCENTER : 2 fenetres (842, 887) et leurs 2 boutons « × » (846, 891)
  "src/modules/datencenter/components/DatencenterView.jsx:842",
  "src/modules/datencenter/components/DatencenterView.jsx:846",
  "src/modules/datencenter/components/DatencenterView.jsx:887",
  "src/modules/datencenter/components/DatencenterView.jsx:891",
  // M3.plan-b : 2 fenetres (762, 778) et leurs 2 boutons « × » (763, 780)
  "src/modules/ma/MaPlan.jsx:762",
  "src/modules/ma/MaPlan.jsx:763",
  "src/modules/ma/MaPlan.jsx:778",
  "src/modules/ma/MaPlan.jsx:780",
];
const reste = (fautes) => fautes.filter((f) => !EN_ATTENTE.includes(f));

describe("T31 \u00b7 fen\u00eatres et boutons \u00d7 accessibles (source)", () => {
  it("\u2460 chaque `.modal` a le r\u00f4le dialog (sur elle ou sur son fond, 2 lignes au-dessus)", () => {
    const fautes = [];
    for (const f of DATEIEN) {
      const L = readFileSync(f, "utf8").split("\n");
      L.forEach((s, i) => {
        if (!/<div className="modal(?: [^"]*)?"/.test(s)) return;
        const fenster = [L[i - 2] || "", L[i - 1] || "", s, L[i + 1] || ""].join(" ");
        if (!/role="dialog"|dialogA11y\(/.test(fenster)) fautes.push(`${rel(f)}:${i + 1}`);
      });
    }
    expect(reste(fautes)).toEqual([]);
  });
  it("\u2461 chaque bouton \u00ab \u00d7 \u00bb (.m-x) porte un nom (aria-label)", () => {
    const fautes = [];
    for (const f of DATEIEN) {
      readFileSync(f, "utf8").split("\n").forEach((s, i) => {
        for (const m of s.matchAll(/<button className="m-x"[^>]*>/g)) if (!/aria-label=/.test(m[0])) fautes.push(`${rel(f)}:${i + 1}`);
      });
    }
    expect(reste(fautes)).toEqual([]);
  });
  it("\u2460\u2461 l'attente ne couvre QUE les deux fichiers d'autres fen\u00eatres", () => {
    expect(EN_ATTENTE.every((f) => /^src\/modules\/(datencenter\/components\/DatencenterView|ma\/MaPlan)\.jsx:\d+$/.test(f))).toBe(true);
    expect(EN_ATTENTE.length).toBeLessThanOrEqual(8);
  });
});

describe("T31 · dialogA11y et l'interrupteur ui:barrierefrei", () => {
  it("③ AUS (standard) : dialogA11y ne rend aucun attribut", async () => {
    const { dialogA11y } = await lade(false);
    expect(dialogA11y("Dokument prüfen")).toEqual({});
    expect(dialogA11y(null)).toEqual({});
  });
  it("③ EIN : rôle, aria-modal, nom, tabIndex", async () => {
    const { dialogA11y } = await lade(true);
    const a = dialogA11y("Dokument prüfen");
    expect(a.role).toBe("dialog");
    expect(a["aria-modal"]).toBe("true");
    expect(a["aria-label"]).toBe("Dokument prüfen");
    expect(a.tabIndex).toBe(-1);
    expect(dialogA11y(null)["aria-label"]).toBeUndefined();
  });
  it("③ EIN : la fenêtre reçoit bien le focus et le piège de Tab", async () => {
    const { dialogA11y, dialogFokus, dialogTab } = await lade(true);
    const a = dialogA11y("Fenster");
    expect(a.ref).toBe(dialogFokus);
    expect(a.onKeyDown).toBe(dialogTab);
  });
});

// Faux DOM minimal (le dépôt n'a pas jsdom) : un document, des éléments focusables.
const welt = () => {
  const doc = { activeElement: null };
  const el = (id, o = {}) => ({ id, hidden: false, ownerDocument: doc, getAttribute: () => null, focus() { doc.activeElement = this; }, ...o });
  return { doc, el };
};

describe("T31 · focus et Tab dans la fenêtre", () => {
  it("④ le focus entre dans la fenêtre ; un champ autoFocus le garde", async () => {
    const { dialogFokus } = await lade(true);
    const { doc, el } = welt();
    const feld = el("feld"); const dehors = el("dehors");
    const box = el("box", { contains: (x) => x === box || x === feld });
    dehors.focus();
    dialogFokus(box);
    expect(doc.activeElement.id).toBe("box");
    feld.focus();
    dialogFokus(box);
    expect(doc.activeElement.id).toBe("feld");
    expect(() => dialogFokus(null)).not.toThrow();
  });
  it("⑤ Tab et Maj+Tab tournent dans la fenêtre", async () => {
    const { dialogTab } = await lade(true);
    const { doc, el } = welt();
    const a = el("a"), b = el("b"), d = el("d");
    const box = el("box", { querySelectorAll: () => [a, b, d] });
    const taste = (shiftKey) => { let verhindert = false; dialogTab({ key: "Tab", shiftKey, currentTarget: box, preventDefault: () => { verhindert = true; } }); return verhindert; };
    d.focus();
    expect(taste(false)).toBe(true);
    expect(doc.activeElement.id).toBe("a");
    expect(taste(true)).toBe(true);
    expect(doc.activeElement.id).toBe("d");
    b.focus();
    expect(taste(false)).toBe(false);   // au milieu : le navigateur fait son travail
    box.focus();
    expect(taste(true)).toBe(true);     // depuis la fenêtre elle-même, Maj+Tab va au dernier
    expect(doc.activeElement.id).toBe("d");
    expect(() => dialogTab({ key: "Escape", currentTarget: box, preventDefault: () => { throw new Error("non"); } })).not.toThrow();
  });
});

// Relecture s-lib37 (…wsx3) : ① Tab déjà traité par une fenêtre fille → la mère ne fait rien ; ② la boîte n'a pas de contour.
describe("T31 · remarques s-lib37", () => {
  it("① dialogTab ignore un Tab déjà prévenu", async () => {
    const { dialogTab } = await lade(true);
    let pris = false;
    dialogTab({ key: "Tab", defaultPrevented: true, preventDefault() { pris = true; }, currentTarget: { querySelectorAll: () => [] } });
    expect(pris).toBe(false);
  });
  it("② dialogFokus éteint le contour de la boîte, sans écraser un contour posé", async () => {
    const { dialogFokus } = await lade(true);
    const box = { style: { outline: "" }, ownerDocument: { activeElement: null }, contains: () => false, focus() {} };
    dialogFokus(box); expect(box.style.outline).toBe("none");
    const b2 = { style: { outline: "1px solid red" }, ownerDocument: { activeElement: null }, contains: () => false, focus() {} };
    dialogFokus(b2); expect(b2.style.outline).toBe("1px solid red");
  });
});
