// ============================================================
//  C2-PAQUET-SANS-PAIE (I164d, compte 2, 19.12.2026) — banc de l'outil commun paquetOhnePaie.js.
//  ① le paquet de la scène I164c (V2Vergleich réel, porte appTor vide, sans backendFlag ni styles.js) → 0 module de paie ;
//  ② contre-épreuve : la même scène + components/FaulerBildschirm.jsx importé (le vrai `faul` de A61), assemblée par
//     buendelnOhnePaie : chaque module de paie que FaulerBildschirm tire devient un BOUCHON (son contenu n'est jamais lu)
//     dont la région reste dans le paquet → paquetOhnePaie les trouve, et ce sont exactement les bouchons ;
//  ③ l'outil lui-même : régions, liste de modules, chemins absolus / \0 / ?query, PAIE_NAME commun (pas une copie).
//  Les deux paquets passent par buendelnOhnePaie (greffon paieHorsScene AVANT toute lecture : rolldown lit en natif,
//  invisible pour paie-garde.wache.mjs). Aucun fichier de paie n'est lu par ce banc : seuls des NOMS de modules.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { buendelnOhnePaie } from "./buendelnOhnePaie.js";
import { paquetOhnePaie, paquetRegionen, modulName, PAIE_NAME } from "./paquetOhnePaie.js";

/** La scène du banc I164c (c2-vergleich-ng-1219, branche reprise/c2-besoins-i164c-1219 @ 19e2461c4a), à l'identique. */
export const SZENE_I164C = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "src/lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "src/modules/v2/anschluss/sicht.js";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "src/modules/v2/anschluss/echt.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { appTorTeil } from "src/modules/v2/kern/appTor.js";
window.__zeigen = () => { schalterLeserSetzen(() => ({})); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); _laufLeeren(); void appStandMelden; void echtStand; void VERLAUF_RECHT; void DROLE_ZU_ROLLE; void appTorTeil;
  createRoot(document.getElementById("wurzel")).render(h(V2Vergleich)); };
`;
const SZENE_FAUL = `${SZENE_I164C}
import * as _faul from "src/components/FaulerBildschirm.jsx";
import { appTorSetzen } from "src/modules/v2/kern/appTor.js";
appTorSetzen({ faul: _faul.default });   // A61 sans bouchon
`;

let I164C, FAUL;
beforeAll(async () => { I164C = await buendelnOhnePaie(SZENE_I164C); FAUL = await buendelnOhnePaie(SZENE_FAUL); }, 240000);

describe("paquetOhnePaie — paquets Chromium assemblés", () => {
  it("① scène I164c : des centaines de régions, 0 module de paie", () => {
    const r = paquetOhnePaie(I164C.code);
    expect(I164C.bouchons).toEqual([]);   // aucun module de paie n'a même été demandé
    expect(r.regionen).toBeGreaterThan(50);
    expect(r.paie).toEqual([]);
    expect(r.ohnePaie).toBe(true);
    process.stderr.write(`[paquet] I164c : ${r.regionen} régions, ${r.paie.length} paie\n`);
  });
  it("② contre-épreuve : + FaulerBildschirm.jsx → des modules de paie (src/lib/lohn*, src/modules/lohn/**, woche.js), = les bouchons", () => {
    const r = paquetOhnePaie(FAUL.code);
    expect(r.paie).toEqual(FAUL.bouchons);
    expect(r.ohnePaie).toBe(false);
    expect(r.paie.length).toBeGreaterThan(5);
    expect(r.paie.some((n) => /^src\/lib\/lohn/.test(n))).toBe(true);
    expect(r.paie.some((n) => /^src\/modules\/lohn\//.test(n))).toBe(true);
    expect(r.paie).toContain("src/lib/woche.js");
    expect(r.paie.every((n) => PAIE_NAME.test(n))).toBe(true);
    process.stderr.write(`[paquet] FaulerBildschirm (bouchons paieHorsScene) : ${r.regionen} régions, ${r.paie.length} paie\n`);
  });
});

describe("paquetOhnePaie — l'outil", () => {
  it("régions et liste de modules, noms normalisés (absolu, \\0, ?query, \\\\) ; sans doublon", () => {
    expect(modulName("\0/home/u/depot/src/lib/x.js?raw")).toBe("src/lib/x.js");
    expect(modulName("C:\\depot\\src\\a.js")).toBe("src/a.js");
    expect(paquetRegionen("//#region src/a.js\nx\n//#endregion\n\t//#region src/a.js\n  //#region src/b.js")).toEqual(["src/a.js", "src/b.js"]);
    expect(paquetOhnePaie({ code: "//#region src/a.js", module: ["/x/src/modules/lohn/logic.js", "src/a.js"] }))
      .toEqual({ regionen: 2, paie: ["src/modules/lohn/logic.js"], ohnePaie: false });
    expect(paquetOhnePaie("")).toEqual({ regionen: 0, paie: [], ohnePaie: true });
  });
  it("PAIE_NAME est celui de la règle commune (d2-alt-spuren.mjs), pas une copie", async () => {
    const m = await import("../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs");
    expect(PAIE_NAME).toBe(m.PAIE_NAME);
    for (const n of ["src/lib/lohn.js", "src/modules/lohn/logic.js", "src/lib/woche.js", "src/x/AbwesenheitenView.jsx", "src/x/vertretungQuelle.js"]) expect(PAIE_NAME.test(n), n).toBe(true);
    for (const n of ["src/lib/roles.js", "src/modules/v2/anschluss/echt.js"]) expect(PAIE_NAME.test(n), n).toBe(false);
  });
});
