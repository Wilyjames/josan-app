// ============================================================
//  SMART-FIN-1121 · LOT 5 — LA QUESTION POSÉE EST ILLISIBLE DANS SA BULLE.
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026, écran
//  Josan-Assistent) et présent en prod (adf5082f8f porte les deux règles) :
//  la bulle de la question est « de nuit » (fond #1B2537), son texte est
//  mesuré rgb(28, 32, 39) — foncé sur foncé. On ne lit pas ce qu'on a écrit.
//
//  CAUSE. La refonte (styles/refonte/assistenz.js) donne à `.ja-frage` un fond
//  de nuit et une couleur claire ; mais le texte est dans `.ja-frage-t`, à qui
//  styles.js donne EXPLICITEMENT `color:var(--tinte)` : la couleur claire de
//  la bulle n'est jamais héritée.
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:frage_lesbar_1121` allumée
//  (« an »), une feuille d'UNE règle est posée dans <head> (même geste que
//  smart.ziele_44) : sur le grand écran de l'assistant, le texte de la bulle
//  hérite de la couleur de la bulle. Clé éteinte : rien n'est posé, l'écran
//  est celui d'hier (témoin des cartes).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FRAGE_LESBAR_SCHALTER, FRAGE_LESBAR_CSS, FRAGE_LESBAR_STIL_ID, frageLesbarAn, frageLesbarEinsetzen } from "../frageLesbarStil.js";
import { REFONTE_ASSISTENZ_CSS } from "../../../styles/refonte/assistenz.js";

const CLE = "josan:frage_lesbar_1121";
const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

function docNeu() {
  const kinder = [];
  return {
    kinder,
    head: { appendChild: (el) => { kinder.push(el); } },
    createElement: (tag) => ({ tag, id: "", textContent: "" }),
    getElementById: (id) => kinder.find((k) => k.id === id) || null,
  };
}

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 5 — le défaut, dans les sources", () => {
  it("la bulle du grand écran est de nuit, avec une couleur claire posée sur la bulle", () => {
    expect(REFONTE_ASSISTENZ_CSS).toMatch(/\.shell \.ja\.ja-gross \.ja-frage\{[^}]*background:var\(--rfa-nacht\);color:var\(--rfa-nacht-tx\)/);
  });
  it("le texte de la bulle reçoit ailleurs une couleur explicite : il n'hérite pas", () => {
    expect(lies("../../../styles.js")).toMatch(/\n\.ja-frage-t\{[^}]*color:var\(--tinte\)\}/);
    expect(REFONTE_ASSISTENZ_CSS).not.toMatch(/\.ja-frage-t/);
  });
});

describe("SMART-FIN-1121 · lot 5 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(FRAGE_LESBAR_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(frageLesbarAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(frageLesbarAn()).toBe(true);
  });
});

describe("SMART-FIN-1121 · lot 5 — clé éteinte : rien n'est posé", () => {
  for (const k of [null, { [CLE]: "ein" }, { [CLE]: "AN" }]) it(`carte ${JSON.stringify(k)} : aucune feuille`, () => {
    _readFromFuerBank(k);
    const doc = docNeu();
    expect(frageLesbarEinsetzen(doc)).toBe(false);
    expect(doc.kinder).toEqual([]);
  });
});

describe("SMART-FIN-1121 · lot 5 — clé allumée : le texte hérite de la bulle", () => {
  it("la feuille : une seule règle, bornée au grand écran de l'assistant, plus précise que `.ja-frage-t`", () => {
    expect(FRAGE_LESBAR_CSS.trim()).toBe(".shell .ja.ja-gross .ja-frage .ja-frage-t{color:inherit}");
  });
  it("posée une fois dans <head>, sous son id ; une seconde pose ne fait rien", () => {
    _readFromFuerBank({ [CLE]: "an" });
    const doc = docNeu();
    expect(frageLesbarEinsetzen(doc)).toBe(true);
    expect(doc.kinder).toHaveLength(1);
    expect(doc.kinder[0].tag).toBe("style");
    expect(doc.kinder[0].id).toBe(FRAGE_LESBAR_STIL_ID);
    expect(doc.kinder[0].textContent).toBe(FRAGE_LESBAR_CSS);
    expect(frageLesbarEinsetzen(doc)).toBe(false);
    expect(doc.kinder).toHaveLength(1);
  });
  it("sans document : rien, sans lever", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(frageLesbarEinsetzen(null)).toBe(false);
  });
  it("l'écran la pose : AssistentFrage appelle `frageLesbarEinsetzen` dans un useInsertionEffect", () => {
    const src = lies("../components/AssistentFrage.jsx");
    expect(src).toMatch(/import \{ frageLesbarEinsetzen \} from "\.\.\/frageLesbarStil\.js";/);
    expect(src).toMatch(/useInsertionEffect\(\(\) => \{ frageLesbarEinsetzen\(\); \}\);/);
  });
});
