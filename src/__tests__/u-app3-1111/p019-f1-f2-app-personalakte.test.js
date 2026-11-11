// u-app3 · 019-F1/F2, part App.jsx : le Name et le « × » d'un Mitarbeiter (Stammdaten › Mitarbeiter)
// s'ouvraient sur maDarf = stammGruppeDarf("mitarbeiter"), Teamleiter compris ; le serveur refuse ensuite
// (mitarbeiter_umbenennen exige schreiben.verwaltung ; le retrait passe la porte `verwaltung`).
// Le banc lit App.jsx : les deux gestes et leurs gardes doivent suivre personalaktenDarf = darfPersonalakte(drole),
// et le juge doit dire non au Teamleiter, oui à la Verwaltung (stammSchirm.js, wagon m2/zero-p019-personalakte-1111).
// Rouge sur la prod 3b3815f013, vert sur u-app3 + ce wagon.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as schirm from "../../modules/stammdaten/stammSchirm.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");

describe("019-F1/F2 · App.jsx : renommer et retirer suivent le juge Personalakte", () => {
  it("le juge est posé dans l'écran Stammdaten", () => {
    expect(APP.some((l) => /personalaktenDarf=darfPersonalakte\(drole\)/.test(l))).toBe(true);
  });
  it("le champ Name s'ouvre sur personalaktenDarf", () => {
    const z = APP.find((l) => /<td data-lbl=\{tt\("Name"\)\}><StammTextFeld [^>]*onSpeichern=\{v=>upd\(m\.id,"name",v\)\}/.test(l));
    expect(z).toBeTruthy();
    expect(z).toMatch(/disabled=\{!personalaktenDarf\}/);
  });
  it("le « × » s'ouvre sur personalaktenDarf, et del() garde la porte", () => {
    const z = APP.find((l) => l.includes('data-anker="verwaltung-stamm-mitarbeiter-entfernen"'));
    expect(z).toMatch(/disabled=\{!personalaktenDarf\}/);
    const i = APP.findIndex((l) => l.includes('data-anker="verwaltung-stamm-mitarbeiter-entfernen"'));
    const del = APP.slice(0, i).filter((l) => /^\s*const del=async\(i\)=>\{/.test(l)).pop();   // le del() de l'écran Mitarbeiter : le dernier avant le « × »
    expect(del).toMatch(/if\(!personalaktenDarf\)return;/);
  });
  it("upd() ne renomme pas sans le juge", () => {
    expect(APP.find((l) => /^\s*const upd=async\(id,f,v\)=>\{/.test(l))).toMatch(/f==="name"\?personalaktenDarf/);
  });
  it("le juge : Teamleiter non, Verwaltung oui", () => {
    expect(typeof schirm.darfPersonalakte).toBe("function");
    expect(schirm.darfPersonalakte("teamleiter")).toBe(false);
    expect(schirm.darfPersonalakte("verwaltung")).toBe(true);
  });
});
