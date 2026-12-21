// C2, suite (17.11.2026) · l'ancienne impression « Lohnabrechnung » (legacy/App.jsx, printLohn…) dressait sa liste brute :
// la personne posée sur deux lignes du même Kasten y figurait deux fois, alors que le Lohn-Monat ne la paie qu'une fois
// sous lohn:doppelzeile_einmal_1117. Sous la MÊME clé, le bulletin retire la seconde ligne. AUS = la même liste. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { DOPPELZEILE_SCHALTER, ohneDoppelzeilen, doppelzeilenVon } from "../../modules/lohn/doppelzeile.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "19.10-25.10.26", A = "Testperson Alpha", B = "Testperson Beta";
const E = (bi, d, pi, name) => ({ id: `${TAG}_${bi}_${d}_${pi}`, name, funktion: pi ? "150 SA" : "100 SI" });
// A : lun., Kasten 0, lignes 0 ET 2 (deux fonctions) ; mar., Kasten 0, ligne 0 ; lun., Kasten 1, ligne 1 (autre Kasten) · B : lun., Kasten 0, ligne 1
const liste = [E(0, 0, 2, A), E(0, 0, 0, A), E(0, 1, 0, A), E(1, 0, 1, A), E(0, 0, 1, B)];

afterEach(() => lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, null));

describe("C2 · la liste du bulletin suit le Lohn-Monat", () => {
  it("AUS (défaut) : la même liste, le même objet", () => {
    expect(ohneDoppelzeilen(liste)).toBe(liste);
  });
  it("AN : la seconde ligne du même Kasten et du même jour disparaît ; la première (plus petite ligne) reste", () => {
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    expect(ohneDoppelzeilen(liste).map((e) => e.id)).toEqual([`${TAG}_0_0_0`, `${TAG}_0_1_0`, `${TAG}_1_0_1`, `${TAG}_0_0_1`]);
  });
  it("AN : c'est exactement la règle du Lohn-Monat (doppelzeilenVon) ; une liste sans doublon reste le même objet", () => {
    lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true);
    expect([...doppelzeilenVon(liste)]).toEqual([[`${TAG}_0_0_2`, `${TAG}_0_0_0`]]);
    const sauber = [E(0, 0, 0, A), E(0, 1, 0, A)];
    expect(ohneDoppelzeilen(sauber)).toBe(sauber);
  });
  // PIN 11.12 : bd391de374 (app:fix_tranche3_1208, AUS = maId3 null → gleicherName comme avant) a posé le choix par maId dans le filtre ; la liste passe toujours par ohneDoppelzeilen après ses filtres.
  it("le bulletin passe sa liste par ohneDoppelzeilen, après ses propres filtres ; App.jsx garde ses 22 520 lignes", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("const all=ohneDoppelzeilenBulletin(allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt&&(maId3?einsatzGehoert(e,{sd,name,maId:maId3}):gleicherName(e.name,name))&&monthKey(e.date)===mk&&(!bisK||zaehltMitBulletin(e,bisK,null))).sort((a,b)=>a.date-b.date));");
    expect(app).toContain('import { ohneDoppelzeilen as ohneDoppelzeilenBulletin } from "../modules/lohn/doppelzeile.js";');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
