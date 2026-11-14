// ============================================================
//  LAUF 4 · P3 P90 (train 42) — « planSenden ATTEND L'ÉCRITURE DE state:wa ».
//  CE BANC MESURE, IL NE SUPPOSE PAS.
//
//  POURQUOI ÇA COMPTE. `waGesendet` écrit deux choses : la liste des orphelines
//  (state:wa_ohne) et les heures d'envoi (state:wa). Si la seconde écriture
//  n'était pas attendue, l'écran dirait « envoyé » avant de savoir si l'heure
//  est au magasin — et un refus (droit, réseau) passerait sans un mot. La
//  cellule repasserait alors pour « jamais envoyée » au rendu suivant, sans que
//  personne ait vu d'erreur.
//
//  CE QUI EST ATTENDU : `waGesendet` rend la promesse de l'écriture, et son
//  appelant la lit pour dire « Sendezeit nicht gespeichert » quand elle est
//  fausse.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { waGesendet } from "../../modules/einsatzsteuerung/planSenden.js";

const PS = readFileSync(new URL("../../modules/einsatzsteuerung/planSenden.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

const SD = { mitarbeiter: [{ id: "ma-1", name: "Marek Wolf", telefon: "+49 170 0000000" }] };
const WEEK = {
  tag: "2026-W47", monday: "2026-11-16",
  blocks: [{ baustelle: "Baustelle A", personen: [{ name: "Marek Wolf", maId: "ma-1" }],
             tage: [{ von: "07:00", bis: "16:00" }, {}, {}, {}, {}, {}, {}] }],
};

describe("P90 · l'écriture de state:wa est attendue, et son refus se voit", () => {
  it("① un refus d'écriture de state:wa rend FALSE (il n'est pas avalé)", async () => {
    const eins = [{ id: "2026-W47_0_0_0", name: "Marek Wolf", maId: "ma-1", bi: 0, tag: 0, pi: 0,
                    baustelle: "Baustelle A", von: "07:00", bis: "16:00" }];
    const r = await waGesendet({
      week: WEEK, eins, name: "Marek Wolf", stammdaten: SD, waState: {},
      setWaState: async () => false,            // le magasin refuse
      setWaOhne: async (fn) => { fn({}); return true; },
    });
    expect(r, "le refus remonte").toBe(false);
  });

  it("② et un succès rend TRUE", async () => {
    const eins = [{ id: "2026-W47_0_0_0", name: "Marek Wolf", maId: "ma-1", bi: 0, tag: 0, pi: 0,
                    baustelle: "Baustelle A", von: "07:00", bis: "16:00" }];
    const r = await waGesendet({
      week: WEEK, eins, name: "Marek Wolf", stammdaten: SD, waState: {},
      setWaState: async () => true,
      setWaOhne: async (fn) => { fn({}); return true; },
    });
    expect(r).toBe(true);
  });

  it("③ la source rend bien la promesse de l'écriture (pas un appel orphelin)", () => {
    const i = PS.indexOf("export async function waGesendet(");
    const corps = PS.slice(i, PS.indexOf("\n}", i));
    expect(corps, "l'écriture de state:wa est RENDUE").toMatch(/return setWaState\(\(p\) => \(\{/);
    expect(corps, "et celle des orphelines est attendue").toMatch(/const ok = await setWaOhne\(/);
  });

  it("④ l'appelant lit la réponse et le dit à l'écran", () => {
    const i = APP.indexOf("const gesendet=()=>{");
    const ligne = APP.slice(i, APP.indexOf("\n", i));
    expect(ligne, "waGesendet(...).then(ok => …)").toMatch(/waGesendet\([^)]*\)\.then\(/);
    expect(ligne, "un refus se dit").toMatch(/Sendezeit nicht gespeichert/);
  });
});
