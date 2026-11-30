// FIX-TANK 08.11 · Material : les trois issues d'une Übergabe (« ✓ Alles annehmen », « ◐ Nur teilweise … », « ✗ Ablehnen »)
// mènent en UN clic à la feuille palette MaterialBlattUebergabe, plus à l'ancien MaterialMaBereich où il fallait recliquer.
// La feuille écrit par la même porte que l'ancien écran (mat.uebergabeBestaetigen) avec les mêmes règles :
// Menge 1 … min(draußen, menge − 1) pour teilweise, Grund Pflicht pour teilweise / abgelehnt, Mängel Pflicht si defekt / beschädigt.
// Mutants : un bouton qui rouvre l'ancien écran → ROUGE ; deux issues échangées → ROUGE ; sans Grund obligatoire → ROUGE ;
//           un plafond qui laisse passer la totalité → ROUGE ; sans Mängel obligatoires → ROUGE ; « abgelehnt » envoyé comme « voll » → ROUGE.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import MaterialBlattUebergabe from "../../modules/maB3/MaterialBlattUebergabe.jsx";
import { uebGrund, teilMax } from "../../modules/maB3/materialUebergabe.js";

const lies = (f) => readFileSync(fileURLToPath(new URL("../../modules/maB3/" + f, import.meta.url)), "utf8");
const MA = lies("MaterialMa.jsx"), BLATT = lies("MaterialBlattUebergabe.jsx"), REGELN = lies("materialUebergabe.js");

const knopf = (q, v) => (q.match(new RegExp('<button[^\\n]*data-v=\\{b\\.id \\+ "\\|' + v + '"\\}[^\\n]*>')) || [""])[0];
const einKlick = (q) => [["all", "voll"], ["teil", "teil"], ["ab", "ab"]].every(([v, art]) => {
  const k = knopf(q, v);
  return k.includes(`onClick={() => setBlatt({ art: "${art}", id: b.id })}`) && !/setAlt/.test(k);
}) && /blatt && \["voll", "teil", "ab"\]\.includes\(blatt\.art\) && [\s\S]{0,200}<MaterialBlattUebergabe [^>]*art=\{blatt\.art\}[^>]*onBestaetigen=\{mat\.uebergabeBestaetigen\}[^>]*onClose=\{\(\) => setBlatt\(null\)\}/.test(q);
const gleichePorte = (q) => /await onBestaetigen\(b\.id, maName, \{ zustand, notiz: grund\.trim\(\), maengel: maengel\.trim\(\), fotoId, fotoName: foto \? foto\.name : null,\s*annahme: UEB_ARTEN\[art\], \.\.\.\(art === "teil" \? \{ mengeErhalten: n \} : \{\}\) \}\)/.test(q)
  && /disabled=\{busy \|\| !!fehlt\}/.test(q) && /className="mx-x mxb3-x" data-a="close"[^>]*onClick=\{onClose\}/.test(q);

// La source de materialUebergabe.js, chargée telle quelle (clean = trim) : sert aux mutants.
const lade = (q) => new Function("clean", q.replace(/^import .*$/m, "").replace(/export (function|const)/g, "$1") + "; return { uebGrund, teilMax, UEB_ARTEN };")((x) => String(x ?? "").trim());
const regelnOk = ({ uebGrund: g, teilMax: max, UEB_ARTEN: arten }) => {
  const f = (o) => g({ menge: 5, draussen: 5, erhalten: "3", grund: "x", zustand: "einsatzbereit", maengel: "", ...o });
  return max(5, 5) === 4 && max(5, 2) === 2 && max(1, 1) === 0
    && arten.voll === "voll" && arten.teil === "teilweise" && arten.ab === "abgelehnt"
    && f({ art: "teil", erhalten: "" }) !== "" && f({ art: "teil", erhalten: "5" }) !== "" && f({ art: "teil", erhalten: "0" }) !== "" && f({ art: "teil", erhalten: "2.5" }) !== ""
    && f({ art: "teil" }) === "" && f({ art: "teil", grund: "  " }) === "Grund angeben — Pflicht"
    && f({ art: "ab", grund: "" }) === "Grund angeben — Pflicht" && f({ art: "ab", erhalten: "" }) === ""
    && f({ art: "voll", grund: "", erhalten: "" }) === ""
    && f({ art: "voll", zustand: "defekt" }) === "Mängel beschreiben — Pflicht" && f({ art: "ab", zustand: "beschaedigt" }) === "Mängel beschreiben — Pflicht"
    && f({ art: "voll", zustand: "defekt", maengel: "Kabel gerissen" }) === "" && f({ art: "voll", zustand: "gebraucht" }) === ""
    && f({ art: "x" }) !== "";
};

const B = { id: "u1", artikelId: "art-1", menge: 5, baustelle: "BS-014" };
const html = (art, p = {}) => renderToStaticMarkup(<MaterialBlattUebergabe art={art} b={B} artikel={{ name: "Bauzaun" }} draussen={5} maName="MA-13" onBestaetigen={() => {}} onClose={() => {}} {...p} />);

describe("Material · les trois issues d'une Übergabe en un clic, dans une feuille palette", () => {
  it("MaterialMa : Alles annehmen / Nur teilweise / Ablehnen ouvrent chacun SA feuille (pas l'ancien écran)", () => { expect(einKlick(MA)).toBe(true); });
  it("la feuille écrit par mat.uebergabeBestaetigen, comme l'ancien écran ; envoi inerte tant qu'il manque quelque chose ; ✕ ferme", () => { expect(gleichePorte(BLATT)).toBe(true); });
  it("règles : Menge, Grund, Mängel — comme l'ancien écran et le dépôt", () => { expect(regelnOk({ uebGrund, teilMax, UEB_ARTEN: lade(REGELN).UEB_ARTEN })).toBe(true); });
  it("contre-épreuve : le chargeur rend les règles telles quelles", () => { expect(regelnOk(lade(REGELN))).toBe(true); });
  it("rendu « voll » : la confirmation de l'ancienne boîte, envoi actif, aucun emoji pictographique", () => {
    const h = html("voll");
    expect(h).toContain("Material geprüft und ALLES erhalten?");
    expect(h).toMatch(/class="mx-btn gold" data-a="uebSenden">Ja, alles erhalten</);
    expect(h).toMatch(/<label class="mx-fld">Zustand \/ Besonderheiten \(optional\)<textarea/);
    expect(h).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  });
  it("rendu « teil » : Menge, reste, Grund ; envoi inerte et qui dit pourquoi", () => {
    const h = html("teil");
    expect(h).toMatch(/<label class="mx-fld">Angenommen \(Stück\)<input type="text" inputMode="numeric"[^>]*max="4"/);   // HF-IOS 30.11 : champ texte + clavier chiffré (type=number avalait « 2,5 » sur iOS de-DE)
    expect(h).toMatch(/data-a="uebSenden" disabled="" title="Angenommene Menge zwischen 1 und 4 angeben">Teilannahme bestätigen</);
  });
  it("rendu « ab » : la destination (Lager, ou la Baustelle source d'un transfert), Grund Pflicht, bouton rouge", () => {
    expect(html("ab")).toMatch(/data-a="abZiel">Es geht zurück ins Lager\./);
    expect(html("ab", { strittigAuf: "BS-007" })).toMatch(/Transfer: BS-007 → BS-014 · Ausgabe in Prüfung/);
    expect(html("ab")).toMatch(/class="mx-btn line mx-no" data-a="uebSenden" disabled="" title="Grund angeben — Pflicht">Ja, komplett ablehnen</);
    expect(html("ab", { strittigAuf: "BS-007" })).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  });
  it("mutant : « Alles annehmen » rouvre l'ancien écran, ROUGE", () => {
    expect(einKlick(MA.replace('onClick={() => setBlatt({ art: "voll", id: b.id })}', "onClick={() => setAlt({ id: null })}"))).toBe(false);
  });
  it("mutant : « Ablehnen » ouvre la feuille « voll », ROUGE", () => {
    expect(einKlick(MA.replace('onClick={() => setBlatt({ art: "ab", id: b.id })}', 'onClick={() => setBlatt({ art: "voll", id: b.id })}'))).toBe(false);
  });
  it("mutant : sans Grund obligatoire, ROUGE", () => {
    expect(regelnOk(lade(REGELN.replace('if (art !== "voll" && !clean(grund)) return "Grund angeben — Pflicht";', "")))).toBe(false);
  });
  it("mutant : un plafond qui laisse passer la totalité, ROUGE", () => {
    expect(regelnOk(lade(REGELN.replace("(Number(menge) || 0) - 1", "(Number(menge) || 0)")))).toBe(false);
  });
  it("mutant : sans Mängel obligatoires, ROUGE", () => {
    expect(regelnOk(lade(REGELN.replace('if (mitMaengeln(zustand) && !clean(maengel)) return "Mängel beschreiben — Pflicht";', "")))).toBe(false);
  });
  it("mutant : « ab » envoyé comme « voll », ROUGE", () => {
    expect(regelnOk(lade(REGELN.replace('ab: "abgelehnt"', 'ab: "voll"')))).toBe(false);
  });
});
