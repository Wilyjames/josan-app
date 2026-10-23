// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — CONSTRUCTION D (bestaetigung).
//
//  A1-20 (`audit-bestaetigung-kacheln-2026-09-04.md`) :
//    `UnbestaetigtBoard.jsx:190` — « ✕ Verwerfen » appelait
//    `rueckRepository.verwerfen({id, entschiedenVon})` SANS RIEN DEMANDER.
//    Ce qui part est la réponse d'un Mitarbeiter, recueillie au téléphone ou
//    par WhatsApp — souvent la seule trace de ce qu'il a dit. Le registre la
//    marque « verworfen » et la file ne la repropose jamais : il n'y a pas de
//    corbeille (§0.3 de l'audit).
//
//  Audit des champs, territoire 6 :
//    `UnbestaetigtBoard.jsx:301-305` et `SchichtBestaetigung.jsx:93-95` — le
//    MÊME champ, écrit deux fois : un `<input>` mono-ligne `maxLength=140`
//    pour un motif, avec le placeholder pour seule étiquette.
//
//  Audit des cadres, § confort :
//    `UnbestaetigtBoard.jsx:264-268` — un `.kf-chip` portant une phrase de
//    relance de ~140 caractères en majuscules. Un jeton porte un ÉTAT.
//
//  CE QUE CE BANC RENDD VRAIMENT. `SchichtBestaetigung` ne dépend que de ses
//  props : il se rend pour de bon (`react-dom/server`). `UnbestaetigtBoard`
//  monte sur `useUnbestaetigt` et sur le magasin ; ce qui doit être prouvé
//  chez lui — l'ordre « question, PUIS acte » — se lit à l'endroit où cet
//  ordre se décide.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { rueckRepository, RUECK_KEY } from "../repository.js";
import { neueRueckmeldung } from "../rueck.js";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

const lies = (rel) => fs.readFileSync(
  path.resolve(process.cwd(), "src/modules/bestaetigung", rel), "utf8");
const UB = lies("components/UnbestaetigtBoard.jsx");

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
});

describe("BESTÄTIGUNG · A1-20 — jeter la parole d'un Mitarbeiter se demande", () => {
  const k = korpus(UB, "const verwerfe = async (r) => {");

  it("la fonction existe et appelle toujours la porte du registre", () => {
    expect(k, "verwerfe introuvable").not.toBe("");
    expect(k).toContain("rueckRepository.verwerfen({");
  });

  it("LA QUESTION EST POSÉE AVANT L'ACTE", () => {
    const iFrage = k.indexOf("await frage({");
    const iAkt = k.indexOf("rueckRepository.verwerfen({");
    expect(iFrage, "aucune frage() : c'était exactement le relevé A1-20").toBeGreaterThan(-1);
    expect(iFrage).toBeLessThan(iAkt);
    // Et rien ne s'écrit non plus si la personne annule : le `setBusy(true)`
    // lui-même vient après la réponse.
    expect(k.indexOf("setBusy(true)")).toBeGreaterThan(iFrage);
  });

  it("rouge, motif OBLIGATOIRE, acte nommé, et la phrase d'irréversibilité", () => {
    expect(k).toContain("gefahr: true");
    expect(k).toMatch(/eingabe:\s*\{[^}]*pflicht:\s*true/);
    expect(k).toMatch(/okLabel:\s*tt\("Rückmeldung verwerfen"\)/);
    // §0.2 de l'audit : l'un des trois mots. Ici, il n'y a pas de corbeille —
    // la phrase est vraie.
    expect(k).toContain("kann nicht rückgängig gemacht werden");
  });

  it("AVEC `eingabe`, on lit `a.ok` — et le motif part avec l'acte", () => {
    expect(k).toMatch(/if\s*\(!a\.ok\)\s*return;/);
    expect(k).toMatch(/verwerfen\(\{ id: r\.id, entschiedenVon: wer, grund: a\.text\.trim\(\) \}\)/);
  });

  it("la boîte NOMME l'objet : la personne, l'étendue, la réponse jetée", () => {
    const arg = k.slice(k.indexOf("await frage({"), k.indexOf("if (!a.ok)"));
    expect(arg).toContain("r.name");
    expect(arg).toMatch(/Ganze Woche|Schicht/);
  });

  it("LE REGISTRE GARDE LE MOTIF — sinon « verworfen » sans personne pour dire pourquoi", async () => {
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: "2026-09-07", name: "Alex Nguefack", umfang: "woche",
      antwort: "abgelehnt", grund: "krank", quelle: "telefon", erfasstVon: "Disposition" }));
    await rueckRepository.verwerfen({ id: r.id, entschiedenVon: "Einsatzleitung",
      grund: "Doppelt erfasst — die App-Antwort ist neuer" });
    const alle = MEM[RUECK_KEY] || [];
    const nach = alle.find((x) => x.id === r.id);
    expect(nach.st).toBe("verworfen");
    expect(nach.entscheid_grund).toBe("Doppelt erfasst — die App-Antwort ist neuer");
  });

  it("un appel SANS motif reste possible : le paramètre est facultatif", async () => {
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: "2026-09-07", name: "Alex Nguefack", umfang: "woche",
      antwort: "bestaetigt", quelle: "whatsapp", erfasstVon: "Disposition" }));
    await rueckRepository.verwerfen({ id: r.id, entschiedenVon: "Einsatzleitung" });
    const nach = (MEM[RUECK_KEY] || []).find((x) => x.id === r.id);
    expect(nach.st).toBe("verworfen");
    expect(nach.entscheid_grund).toBe(null);
  });
});

describe("BESTÄTIGUNG · §F — la décision positive demande aussi, sans crier à l'irréversible", () => {
  const k = korpus(UB, "const validiere = async (r) => {");

  it("« ✓ Validieren & übernehmen » pose la question AVANT d'écrire dans le plan", () => {
    expect(k, "validiere introuvable").not.toBe("");
    const iFrage = k.indexOf("await frage({");
    const iAkt = k.indexOf("rueckmeldungValidieren({");
    expect(iFrage, "décision de la session du 04.09 (audit §F)").toBeGreaterThan(-1);
    expect(iFrage).toBeLessThan(iAkt);
    expect(k.indexOf("setBusy(true)")).toBeGreaterThan(iFrage);
  });

  it("`gefahr:false` ASSUMÉ, acte nommé, et AUCUN mot d'irréversibilité", () => {
    const arg = k.slice(k.indexOf("await frage({"), k.indexOf("})) return;"));
    expect(arg).toContain("gefahr: false");
    expect(arg).toMatch(/okLabel:\s*tt\("Validieren & übernehmen"\)/);
    // Elle reste révisable : « es gilt immer die ZULETZT getroffene
    // Entscheidung ». Le mot serait un mensonge.
    expect(arg).not.toMatch(/unwiderruflich|endgültig|kann nicht rückgängig/);
  });

  it("elle NOMME l'objet : qui, quelle étendue, quelle réponse, par quel canal", () => {
    const arg = k.slice(k.indexOf("await frage({"), k.indexOf("})) return;"));
    expect(arg).toContain("r.name");
    expect(arg).toMatch(/Ganze Woche|Schicht/);
    expect(arg).toContain("QUELLE_WORT");
  });
});

describe("BESTÄTIGUNG · le champ de motif — le même, écrit deux fois", () => {
  it("UnbestaetigtBoard : label + textarea `.inp ta`, plus d'input mono-ligne", () => {
    expect(UB).toMatch(/<label className="lbl grow">\{tt\("Grund"\)\}/);
    expect(UB).toMatch(/<textarea className="inp ta" rows=\{2\} value=\{grund\} maxLength=\{140\}/);
    expect(UB, "l'input mono-ligne de 140 caractères a disparu")
      .not.toMatch(/<input className="inp" value=\{grund\} maxLength=\{140\}/);
  });

  it("SchichtBestaetigung : LE RENDU MONTRE le champ de la maison", () => {
    // Le panneau de refus s'ouvre sur un clic ; le rendu serveur montre l'état
    // initial. On prouve d'abord que la carte se rend et porte ses deux
    // boutons, puis on lit la forme du champ dans la source.
    const e = { id: "e1", name: "Alex", wirk: { zaehlt: true } };
    const html = renderToStaticMarkup(
      <SchichtBestaetigung e={e} status={{ st: "offen" }} onAntwort={() => {}} />);
    expect(html).toContain("bst-ok");
    expect(html).toContain("bst-nein");

    const SB = lies("components/SchichtBestaetigung.jsx");
    expect(SB).toMatch(/<label className="lbl grow">\{tt\("Grund"\)\}/);
    expect(SB).toMatch(/<textarea className="inp ta" rows=\{2\} value=\{grund\} maxLength=\{140\}/);
    expect(SB).toMatch(/aria-label=\{tt\("Grund \(Pflicht\)"\)\}/);
    expect(SB, "plus d'input mono-ligne pour 140 caractères")
      .not.toMatch(/<input className="inp" value=\{grund\} maxLength=\{140\}/);
  });
});

describe("BESTÄTIGUNG · le jeton de relance ne porte plus une phrase", () => {
  it("l'ÉTAT reste dans le `.kf-chip` coloré, l'ACTION descend en `.fns`", () => {
    // « verfügbar: Nom, Nom, Nom » pouvait faire ~140 caractères en majuscules
    // dans une pastille. La couleur — le signal — reste sur l'état.
    expect(UB).toMatch(/className=\{"kf-chip " \+ \(RELANCE_FARBE\[rel\.stufe\] \|\| "grau"\)\}/);
    expect(UB).toMatch(/\{rel\.aktion && <span className="fns"[\s\S]{0,120}\{tt\(rel\.aktion\)\}/);
    expect(UB, "et le jeton ne concatène plus l'action")
      .not.toMatch(/\{rel\.aktion \? ` · \$\{tt\(rel\.aktion\)\}` : ""\}/);
  });
});
