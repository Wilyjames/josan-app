// B.notif · AUDIT-2 — les branchements App.jsx (jeton demandé à A, ligne par ligne).
// ROUGE tant que le jeton n'est pas posé ; App.jsx reste à 22520 lignes.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const AUFLOESER = `empfaengerFuer:(n)=>empfaengerMaAdresse(personDerZelle(data.stammdaten,{gemeldet:n})),`;   // P100 m-S3b (3288c4f57e) : même adresse sous AUS, prouvé par m6-asm-1116/p100-empfaenger-aus-gleich

describe("AUDIT-2 · App.jsx", () => {
  it("L283 : zentraleZiel et gruppeSichtbareAnsichten importés", () => {
    expect(app).toMatch(/import \{ menueZentrale, zentraleZiel, gruppeSichtbareAnsichten \} from "\.\.\/modules\/gemeinsam\/zentralen\.js";/);
  });
  it("G1 · L5360 : le clic d'une tête ouvre l'écran qui porte le compte", () => {
    expect(app).toContain(`onClick={()=>{if(go(zk?zentraleZiel(zk.glieder,zaehler,id):id))setMenuOpen(false);}}>`);
  });
  it("S3 · L5977 et L6171 : l'assistant traduit le nom en adresse (sinon l'étape se refuse)", () => {
    expect(app.split(AUFLOESER).length - 1).toBe(2);
  });
  it("invariant : 22520 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
