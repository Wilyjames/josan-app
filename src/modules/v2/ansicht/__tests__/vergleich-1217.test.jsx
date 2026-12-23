// ============================================================
//  V2 · ÉCRANS · Vergleich (plan 1217, fenêtre V2) — P0 · P1 · P2 sur l'état de référence fictif du ch. 09.
//  ① les variantes (moteurs V2 en prod) : équipes, véhicules, Std., verdict jamais « bereit » si une confirmation manque ;
//  ② coûts : seul le lit a un prix ; « nicht gemessen » ailleurs ; total partiel jamais un total ; aucun 320/465/545 € ;
//  ③ au moins deux variantes ; ④ clé AUS : rien ; AN : tableau ET cartes, boutons, Kopie ; ⑤ montage sans ligne de plus.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { vergleichRechnen, varianteRechnen, auswahlUmschalten } from "../vergleich.js";
import { kriseWelt } from "../kriseWelt.js";
import { V2_ECRAN_VERGLEICH } from "../schalter.js";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { KOPIE_SATZ } from "../tranche172.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));

describe("① les variantes", () => {
  const z = Object.fromEntries(vergleichRechnen().varianten.map((v) => [v.id, v]));
  it("équipes, véhicules et Std. du tableau 9.3", () => {
    expect(z.P0.teams).toBe("A: R-A + E-A · B: R-B + S1");
    expect(z.P1.teams).toBe("A: R-A + E-A · B: R-B + S1 · C: R-C + S2");
    expect(z.P2.teams).toBe("A: R-A + S1 · B: R-B + E-B · C: R-C + S2");
    expect(z.P1.fahrzeuge).toBe("A: V-A · B: V-R · C: V-L");
    expect([z.P0.stunden, z.P1.stunden, z.P2.stunden]).toEqual(["32 Std.", "48 Std.", "48 Std."]);
  });
  it("verdict : « zu bestätigen » tant qu'un renfort, un véhicule ou un lit doit confirmer — et la raison le dit", () => {
    for (const v of Object.values(z)) expect(v.zustand).toBe("zu_bestaetigen");
    expect(z.P0.grund).toBe("Noch zu bestätigen: A Personal.");
    expect(z.P1.grund).toBe("Noch zu bestätigen: A Personal, C Fahrzeug, C Bett.");
  });
  it("copie : l'état de référence n'est pas modifié", () => {
    const vor = JSON.stringify(kriseWelt());
    varianteRechnen("P1"); varianteRechnen("P2");
    expect(JSON.stringify(kriseWelt())).toBe(vor);
  });
});

describe("② coûts", () => {
  const z = Object.fromEntries(vergleichRechnen().varianten.map((v) => [v.id, v]));
  it("le lit seul a un prix ; renfort et location « nicht gemessen » ; total partiel jamais un total", () => {
    expect(z.P1.kosten).toEqual([{ id: "E-A", text: "Verstärkung E-A", betrag: null }, { id: "V-L", text: "Mietwagen V-L", betrag: null }, { id: "Bett-C", text: "Bett C · 1 Nacht", betrag: "55 €" }]);
    expect(z.P1.total).toEqual({ gemessen: false, text: "nicht gemessen", hinweis: "2 von 3 Preisen fehlen" });
    expect(z.P0.total).toEqual({ gemessen: false, text: "nicht gemessen", hinweis: "1 von 1 Preisen fehlen" });
  });
  it("aucun montant inventé du concept (320, 465, 545 €)", () => {
    const s = JSON.stringify(vergleichRechnen().varianten.map((v) => ({ ...v, bild: undefined })));
    expect(s).not.toMatch(/320|465|545/);
  });
});

describe("③ au moins deux variantes", () => {
  it("on ne descend pas sous deux ; on rajoute dans l'ordre P0, P1, P2", () => {
    expect(auswahlUmschalten(["P0", "P1"], "P0")).toEqual(["P0", "P1"]);
    expect(auswahlUmschalten(["P0", "P1", "P2"], "P1")).toEqual(["P0", "P2"]);
    expect(auswahlUmschalten(["P0", "P2"], "P1")).toEqual(["P0", "P1", "P2"]);
    expect(vergleichRechnen(["P2"]).auswahl).toEqual(["P0", "P1"]);
  });
});

describe("④ l'écran", () => {
  it.each([[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]])("clé %s : rien", (v) => {
    schalterLeserSetzen(() => (v === undefined ? {} : { [V2_ECRAN_VERGLEICH]: v }));
    expect(r(h(V2Vergleich))).toBe("");
  });
  it("AN : neu · V2, Kopie, trois boutons, tableau et cartes, « nicht gemessen », pas de <select>", () => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_VERGLEICH]: "an" }));
    const html = r(h(V2Vergleich));
    expect(html).toContain("neu · V2");
    expect(html).toContain(KOPIE_SATZ);
    for (const id of ["P0", "P1", "P2"]) expect(html).toContain(`data-variante="${id}"`);
    expect(html).toContain('data-ansicht="tabelle"');
    expect(html).toContain('data-ansicht="karten"');
    expect(html).toContain("2 von 3 Preisen fehlen");
    expect(html).toContain("55 €");
    expect(html).not.toMatch(/<select/);
    expect(html).not.toContain("bereit<");
  });
});

describe("⑤ montage", () => {
  it("ReglerSeite.jsx : aucune ligne ajoutée (ligne de l'onglet Vergleich complétée)", () => {
    const p = "src/modules/zwillingRegler/etape7/ReglerSeite.jsx";
    const basis = execFileSync("git", ["show", `5c0eafa262:${p}`], { cwd: WURZEL, encoding: "utf8" });
    const WC = (s) => (s.match(/\n/g) || []).length;
    // RECHTE-1223 (23.12, d132fa7c007) : deux lignes entières, nommées, une fois chacune — qui règle le Soll, et la phrase « Nur ansehen »
    const RECHTE = ["  const darfSoll = tiefDarf(darf), darfSim = simulierenDarf(darf);   // RECHTE-1223\n", '      <NurAnsehen darf={darf} klasse="zrg-hinweis" />\n'];
    const ohne = RECHTE.reduce((s, z) => { expect(s.split(z).length - 1, z).toBe(1); return s.replace(z, ""); }, lies(p));
    expect(WC(ohne)).toBe(WC(basis));
    expect(lies(p)).toContain('{ok && tab === "vergleich" && leitstandAn() ? <V2Vergleich /> : null}');
  });
  it("la fiche dit son Rückweg et l'index la porte", () => {
    expect(lies("docs/schalter/concept-v2-ecran-vergleich-1217.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[V2_ECRAN_VERGLEICH]).toBe(true);
  });
});
