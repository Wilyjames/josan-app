// ============================================================
//  C2-SEUL-RANG (I124, compte 2, 19.12.2026) — clés du lot AUS = l'app de la pose n, À L'OCTET (empreintes sha256 du DOM).
//  Le lot (C2-INVERSE-REEL 221143c4ed + C2-ABWAEGUNG-RANG 77bbaba382 + correctif 9c44dfa2fa) touche Choix.jsx, choixWelt.js,
//  StrategieGF.jsx (InverseEcht) : avec concept:v2_inverse_reel_1219 et concept:v2_abwaegung_rang_1219 absentes ou ≠ « an »,
//  le Vergleich (Strategie GF + Choix) et l'écran Choix rendent exactement ce que rendait la pose n 1127c6eda2, AVANT le lot.
//  Fixture rang-aus-empreinte-1219.json : écrite par CE fichier (RANG_AUS_SCHREIBEN=1), d'abord sur la pose n 1127c6eda2, puis (I145, après hotfix3/4 et #149) sur b5537e74a9 SANS le lot (câblage de StrategieGF/Choix/choixWelt défait) ;
//  I170 (19.12, compte 2) : fixture réécrite par RANG_AUS_SCHREIBEN=1 sur la tête f6a860c6f8 — cause bissectée : 9f027c75d4 (REPRISE, TERRAIN
//  aus-octet 4/19) sort les 2 règles 2.75rem de V2E_CSS (sans clé) vers ZUGANG_C1_CSS (concept:v2_zugang_c1_1219) : V2E_CSS = octet prod
//  0cfa530676 ; chaque écran perd ces 257 octets de CSS et rien d'autre (même fixture à 9f027c75d4 et à f6a860c6f8).
//  ce banc n'importe aucun fichier du lot (il tourne tel quel sur la pose n). Données fictives des écrans. UTC et Berlin.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2_ECRAN_VERGLEICH } from "../../schalter.js";
import { V2Vergleich } from "../../V2Vergleich.jsx";
import { V2_INVERSE } from "../../inverse/schalter.js";
import { V2_ECRAN_CHOIX } from "../schalter.js";
import { Inhalt } from "../Choix.jsx";

const DATEI = new URL("./rang-aus-empreinte-1219.json", import.meta.url);
const LOT = ["concept:v2_inverse_reel_1219", "concept:v2_abwaegung_rang_1219"];
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

function releve(lotWert) {
  const lot = lotWert === undefined ? {} : Object.fromEntries(LOT.map((k) => [k, lotWert]));
  const out = {};
  for (const drole of ["chefin", "disposition", "mitarbeiter"]) for (const inv of ["an", "aus"]) for (const choix of ["an", "aus"]) {
    akteurLeserSetzen(() => ({ drole }));
    schalterLeserSetzen(() => ({ [V2_ECRAN_VERGLEICH]: "an", [V2_INVERSE]: inv, [V2_ECRAN_CHOIX]: choix, ...lot }));
    const m = r(h(V2Vergleich));
    out[`vergleich · ${drole} · inverse ${inv} · choix ${choix}`] = [sha(m), m.length];
  }
  for (const drole of ["chefin", "disposition"]) {
    akteurLeserSetzen(() => ({ drole }));
    schalterLeserSetzen(() => ({ [V2_ECRAN_CHOIX]: "an", ...lot }));
    const m = r(h(Inhalt));
    out[`choix · ${drole}`] = [sha(m), m.length];
  }
  return out;
}

describe("C2-SEUL-RANG · clés du lot AUS = DOM de la pose n 1127c6eda2, à l'octet", () => {
  if (process.env.RANG_AUS_SCHREIBEN === "1") fs.writeFileSync(DATEI, `${JSON.stringify(releve(undefined), null, 1)}\n`);
  const REF = JSON.parse(fs.readFileSync(DATEI, "utf8"));
  it("le relevé couvre le Vergleich (3 profils × Strategie × Choix) et l'écran Choix (2 profils)", () => {
    expect(Object.keys(REF)).toHaveLength(14);
  });
  for (const [name, wert] of [["absentes", undefined], ["« aus »", "aus"], ["« AN »", "AN"], ["« true »", "true"], ["vides", ""]]) {
    it(`clés ${name}`, () => { expect(releve(wert)).toEqual(REF); });
  }
});
