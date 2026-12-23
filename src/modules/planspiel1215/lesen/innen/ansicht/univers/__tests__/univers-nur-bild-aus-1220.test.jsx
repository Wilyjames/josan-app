// P-INNEN-NUR-BILD · 20.12.2026 (ordres n°95 et n°96) — BANC EXACT : clé fix:planspiel_innen_nur_bild_1220 AUS (absente, « aus »,
// autre valeur, lecteur qui tombe) = le rendu de ca35a877e5 À L'OCTET ; Projekte : clé planspiel:innen_projekte_1218 AUS = la vue de
// ca35a877e5 à l'octet, quelles que soient les autres clés.
// La référence (_nurBildRef.json : l'empreinte sha256 de chaque HTML) a été ÉCRITE SUR ca35a877e5, avant toute ligne de cette fenêtre
// (NUR_BILD_REF=schreiben) ; elle ne se réécrit jamais pour faire passer ce banc : c'est le code qui revient à la référence.
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { universHuelle } from "../UniversAnsicht.jsx";
import { ALLE, PROJEKTE } from "./_nurBildFaelle.js";

// Le CATALOGUE est une donnée générée : un geste de plus inscrit à la dissection change les comptes, pas le rendu. LISTE FERMÉE des gestes inscrits
// depuis la référence, retirés ici un par un (chacun doit exister, une fois) ; tout autre écart reste rouge.
//  · projekte.vertragsdatenSpeichern (Konzept-Daten 1222, « Art des Auftrags und Vertragspriorität setzen », inscrit à D2 le 23.12.2026)
//  · tagesbericht/ablaufRepository.js, schreiben (l'état d'un Ablauf, h97b, trouvé par le relevé du code le 23.12.2026) : un Ablauf d'un seul geste, absent du catalogue 1217
const GESTEN_SEIT = vi.hoisted(() => ({ ohne: async (laden, katalog = false) => {
  const m = await laden(), j = JSON.parse(JSON.stringify(m.default));
  for (const g of ["projekte.vertragsdatenSpeichern", "tagesbericht/ablaufRepository.js"]) {
    const a = j.ablaeufe.filter((x) => x.schritte.some((s) => s.gesteId === g || s.gesteId.startsWith(`scan.src/modules/${g}:`))); if (!a.length && katalog && g.endsWith(".js")) continue; if (a.length !== 1) throw new Error(`${g} : ${a.length} Ablauf`);
    a[0].schritte = a[0].schritte.filter((s) => s.gesteId !== g && !s.gesteId.startsWith(`scan.src/modules/${g}:`)); if (!a[0].schritte.length) j.ablaeufe.splice(j.ablaeufe.indexOf(a[0]), 1);
  }
  return { default: j };
} }));
vi.mock("../../../../ablaeufeV2_1216.gen.json", (laden) => GESTEN_SEIT.ohne(laden)); vi.mock("../../../../ablaeufeKatalog1217.gen.json", (laden) => GESTEN_SEIT.ohne(laden, true));

const REF = path.join(__dirname, "_nurBildRef.json");
const SCHREIBEN = process.env.NUR_BILD_REF === "schreiben";
const U = "concept:planspiel_innen_univers_1220", NB = "fix:planspiel_innen_nur_bild_1220", PJ = "planspiel:innen_projekte_1218";
afterEach(() => schalterLeserSetzen(null));
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

// les cartes où la clé nur_bild n'est PAS « an » (null = lecteur qui tombe)
const KARTEN_AUS = {
  leer: {}, univers: { [U]: "an" }, nbAus: { [U]: "an", [NB]: "aus" }, nbEin: { [U]: "an", [NB]: "ein" }, nbWahr: { [U]: "an", [NB]: true },
  nbOhneUnivers: { [NB]: "an" }, fallen: null,
};
// Projekte : clé projekte AUS (ou absente), toutes les autres AN
const KARTEN_PROJEKTE = { univers: { [U]: "an" }, alle: { [U]: "an", [NB]: "an" }, pjAus: { [U]: "an", [NB]: "an", [PJ]: "aus" }, pjEin: { [U]: "an", [NB]: "an", [PJ]: "ein" } };

const setzen = (m) => { if (m === null) schalterLeserSetzen(() => { throw new Error("x"); }); else schalterLeserSetzen(() => m); };
async function rendern(F, m, start) {
  setzen(m);
  const A = await ansichtFuer(F.domaene);
  const C = start === "liste" && A && A.liste ? universHuelle(A.liste, F.domaene, { start: "liste" }) : A;
  return renderToStaticMarkup(<C {...props(F.lesen(F.voll()), F.titel)} />);
}

async function alleEmpreintes() {
  const out = {};
  for (const F of ALLE) {
    for (const [k, m] of Object.entries(KARTEN_AUS)) {
      out[`${F.domaene}|${k}|bild`] = sha(await rendern(F, m, "bild"));
      if (m && m[U] === "an" && !(NB in m && m[NB] === "an")) out[`${F.domaene}|${k}|liste`] = sha(await rendern(F, m, "liste"));
    }
  }
  for (const [k, m] of Object.entries(KARTEN_PROJEKTE)) out[`projekte|${k}|bild`] = sha(await rendern(PROJEKTE, m, "bild"));
  return out;
}

describe("nur Bild AUS et Projekte AUS : le rendu de ca35a877e5, à l'octet", () => {
  it("référence écrite sur ca35a877e5 ; chaque HTML a la même empreinte", async () => {
    const jetzt = await alleEmpreintes();
    if (SCHREIBEN) fs.writeFileSync(REF, `${JSON.stringify(jetzt, null, 1)}\n`);
    const ref = JSON.parse(fs.readFileSync(REF, "utf8"));
    expect(Object.keys(jetzt).length).toBe(17 * 7 + 17 * 4 + 4)   // 17 domaines × 7 cartes (Bild) + 17 × 4 cartes avec univers AN (Liste) + Projekte × 4;
    expect(jetzt).toEqual(ref);
  }, 60000);
  it("Projekte, clé projekte AUS : InnenAnsicht elle-même (même avec univers et nur_bild AN)", async () => {
    for (const m of Object.values(KARTEN_PROJEKTE)) { setzen(m); expect(await ansichtFuer("projekte")).toBe(InnenAnsicht); }
  });
});
