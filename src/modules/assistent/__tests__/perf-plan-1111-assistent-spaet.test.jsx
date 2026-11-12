// ============================================================
//  M3.perf-plan (11.11.2026) — la coquille « Frage an Josan » du Wochenplan.
//  ① au repos, elle rend EXACTEMENT le DOM du vrai AssistentFrage (non gross,
//    mêmes exemples) : rien ne bouge à l'écran tant qu'on ne s'en sert pas ;
//  ② elle n'importe pas statiquement le vrai composant (sinon le chunk de
//    64 Ko gz repart avec elle) ;
//  ③ (src/__tests__/perf-plan-1111/assistent-wochenplan-spaet.rouge.test.js) :
//    le Wochenplan monte la coquille — rouge jusqu'à la FAUTE fondue par A.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AssistentFrage from "../components/AssistentFrage.jsx";
import AssistentFrageSpaet from "../components/AssistentFrageSpaet.jsx";

const props = { sprache: "de", beispiele: ["tageslage", "wer_kann", "ln_vorbereiten"], kontext: { drole: "einsatzleiter", person: { name: "", maId: "" } } };

describe("perf-plan 1111 — AssistentFrage chargé au premier geste", () => {
  it("① même DOM au repos que le vrai composant", () => {
    expect(renderToStaticMarkup(h(AssistentFrageSpaet, props))).toBe(renderToStaticMarkup(h(AssistentFrage, props)));
  });
  it("① idem sans exemples de l'hôte", () => {
    const p = { sprache: "de", kontext: { drole: "einsatzleiter" } };
    expect(renderToStaticMarkup(h(AssistentFrageSpaet, p))).toBe(renderToStaticMarkup(h(AssistentFrage, p)));
  });
  it("② pas d'import statique du vrai composant", () => {
    const src = readFileSync("src/modules/assistent/components/AssistentFrageSpaet.jsx", "utf8");
    expect(src).not.toMatch(/^import[^\n]*["']\.\/AssistentFrage\.jsx["']/m);
    expect(src).toMatch(/import\("\.\/AssistentFrage\.jsx"\)/);
  });
});
