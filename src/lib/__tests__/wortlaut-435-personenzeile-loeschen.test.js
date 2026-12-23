// ============================================================
//  WORTLAUT 435 bis (07.10.2026, Proprietaire) : « on doit pouvoir löschen une
//  ligne.. » Seconde lecture : la LIGNE DE PERSONNE du Kasten ouvert.
//  Le banc lit la source d App.jsx et garde : l ancre, le splice, la question
//  avant l acte, meldeAenderung, la trace au Verlauf, l absence en nurLesen.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { bisElementende } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const i0 = APP.indexOf("const delPersonenZeile=async(bi,pi)=>");
const corps = APP.slice(i0, APP.indexOf("const addP=(bi,d)=>", i0));

describe("Wortlaut 435 bis · effacer une ligne de personne", () => {
  it("delPersonenZeile existe, ne fait rien en lecture seule", () => {
    expect(i0).toBeGreaterThan(0);
    expect(corps).toMatch(/if\(nurLesen\)return;/);
  });
  it("la question précède l acte et nomme la personne effective", () => {
    expect(corps).toContain("effektiveZelle(pd).name");
    const q = corps.indexOf("await frage(");
    expect(q).toBeGreaterThan(0);
    expect(q).toBeLessThan(corps.indexOf("splice(pi,1)"));
    // 08.10.2026 · LAUF 3 (Gate Sweep G2) : la question n'est posée que si la
    // rangée porte des noms, et elle demande désormais le motif (pflicht) ;
    // un abandon ou un motif vide n'efface rien.
    expect(corps).toMatch(/if\(namen\.length\)\{\s*const a=await frage\(/);
    expect(corps).toMatch(/eingabe:\{label:tt\("Grund \(Pflicht\)"\),pflicht:true\}/);
    expect(corps).toMatch(/if\(!\(a&&a\.ok\)\)return;/);
    expect(corps).toMatch(/if\(!zeileGrund\)return;/);
  });
  it("les confirmés reconfirment avant le retrait", () => {
    // 27.10.2026 R3.3 (Befund Koordinator/Agent D) : die anderen Bestaetigten
    // reconfirmieren weiter VOR dem Splice — die geloeschte Zeile selbst ist
    // ausgenommen (`ohnePi`) und verliert ihre Glocken ueber meldeEntfernt.
    expect(corps.indexOf("meldeAenderung(bi,d,null,pi)")).toBeGreaterThan(0);
    expect(corps.indexOf("meldeAenderung(bi,d,null,pi)")).toBeLessThan(corps.indexOf("splice(pi,1)"));
    expect(corps.indexOf("meldeEntfernt(bi,pi,d,")).toBeGreaterThan(0);
  });
  it("le splice retire la rangée pi du Kasten bi", () => {
    expect(corps).toContain("w.blocks[bi].pers.splice(pi,1)");
  });
  it("trace au Verlauf et toast", () => {
    expect(corps).toMatch(/logEreignis\(\{domaene:"plan",aktion:"personenzeile_geloescht",ref:week\.tag/);
    // le motif entre au Verlauf avec la rangée (08.10, Gate Sweep G2)
    expect(corps).toContain('details:{bi,pi,grund:zeileGrund,baustelle:');
    expect(corps).toContain('toast(tt("Zeile gelöscht"))');
  });
  it("le bouton porte l ancre, caché en nurLesen, dans la rangée du Kasten", () => {
    const k = APP.indexOf('data-anker="kasten.person-loeschen"');
    expect(k).toBeGreaterThan(APP.indexOf('anker="k2-gemeldet"'));
    const avant = APP.slice(k - 120, k);
    expect(avant).toContain("{!nurLesen&&<button");
    const apres = bisElementende(APP, k);
    expect(apres).toContain('title={tt("Diese Personenzeile löschen")}');
    expect(apres).toContain("delPersonenZeile(bi,pi)");
  });
});
