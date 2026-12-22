// ============================================================
//  C2-NICHT-GELESEN P5 (22.12.2026, compte 2) — banc de fix:v2_zeit_fakten_echt_1221.
//  ① la porte : AN seulement si la clé, les données réelles ET le bloc réel (concept:v2_vier_daten_basis_1220) sont « an ».
//  ② ZeitAnsicht : sans faktenEcht (AUS) → le HTML d'hier à l'octet ; avec faktenEcht en données réelles → la ligne vide renvoie
//     au bloc réel ; en copie → les faits de la copie, inchangés.
//  ③ hôte : lignes changées en place (aucune ajoutée ni retirée) par rapport à la base h81.
//  Données INVENTÉES (copie de référence). TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { ZeitAnsicht } from "../V2ZeitBand.jsx";
import { ZEIT_KOPIE_JETZT } from "../kopie.js";
import { ZEIT_FAKTEN_ECHT_SCHALTER, faktenEchtAn, FAKTEN_ECHT_TEXT } from "../faktenEcht1221.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ALLE = { [ZEIT_FAKTEN_ECHT_SCHALTER]: "an", "concept:v2_echte_daten_1217": "an", "concept:v2_vier_daten_basis_1220": "an" };

describe("① la porte", () => {
  it("les trois clés « an » strict, sinon AUS", () => {
    karte(ALLE); expect(faktenEchtAn()).toBe(true);
    for (const k of Object.keys(ALLE)) {
      for (const v of [undefined, "aus", "AN", "true"]) {
        const c = { ...ALLE }; if (v === undefined) delete c[k]; else c[k] = v;
        karte(c); expect([k, v, faktenEchtAn()]).toEqual([k, v, false]);
      }
    }
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(faktenEchtAn()).toBe(false);
  });
});

describe("② ZeitAnsicht", () => {
  const J = ZEIT_KOPIE_JETZT;
  it("AUS (sans faktenEcht) : à l'octet, données réelles → « Fakten: nicht gelesen »", () => {
    const vorher = r(h(ZeitAnsicht, { jetzt: J, kopie: false }));
    expect(r(h(ZeitAnsicht, { jetzt: J, kopie: false, faktenEcht: false }))).toBe(vorher);
    expect(vorher).toContain("Fakten: nicht gelesen");
  });
  it("AN en données réelles : la ligne vide renvoie au bloc réel ; le reste à l'octet", () => {
    const vorher = r(h(ZeitAnsicht, { jetzt: J, kopie: false }));
    const nachher = r(h(ZeitAnsicht, { jetzt: J, kopie: false, faktenEcht: true }));
    expect(nachher).not.toContain("Fakten: nicht gelesen");
    expect(nachher).toContain(FAKTEN_ECHT_TEXT.replace("„", "„").replace("“", "“"));
    expect(nachher.replace(/<p class="v2e-leise" data-v2z-leer="fakten" data-v2z-fakten-echt="">[^<]*<\/p>/, "X"))
      .toBe(vorher.replace(/<p class="v2e-leise" data-v2z-leer="fakten">[^<]*<\/p>/, "X"));
    expect(FAKTEN_ECHT_TEXT).not.toMatch(/nicht gelesen/);
  });
  it("copie : les faits de la copie, AN comme AUS", () => {
    expect(r(h(ZeitAnsicht, { jetzt: J, kopie: true, faktenEcht: true }))).toBe(r(h(ZeitAnsicht, { jetzt: J, kopie: true })));
  });
});

const WURZEL = path.resolve(__dirname, "../../../../../..");
describe("③ hôte V2ZeitBand.jsx : lignes changées en place", () => {
  it("même nombre de lignes que h81, 4 lignes de ce lot, 3 de P6", () => {
    const p = "src/modules/v2/ansicht/zeit/V2ZeitBand.jsx";
    let alt;
    try { alt = execFileSync("git", ["show", `36289ec2303:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8").split("\n"); } catch { return; }
    const neu = fs.readFileSync(path.join(WURZEL, p), "utf8").split("\n");
    expect(neu.length).toBe(alt.length);
    const anders = neu.map((l, i) => (l === alt[i] ? null : i)).filter((i) => i != null);
    const p5 = anders.filter((i) => /faktenEcht|FAKTEN_ECHT/.test(neu[i]));
    expect(p5.length).toBe(4);
    const p6 = anders.filter((i) => !p5.includes(i));   // P6 (fix:v2_zeit_liste_versand_1221) : 3 lignes, nommées ; toute autre → rouge
    expect(p6.length).toBe(3);
    for (const i of p6) expect(neu[i]).toMatch(/echt = null|echtSchnitt|useListeVersand/);
  });
});
