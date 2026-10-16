// ============================================================
//  BUGS-947 · L04 · S085-3 — LES LIGNES DE PAIE RETIREES N ETAIENT DITES A
//  PERSONNE.  `src/lib/stammdatenZeilen.js` (L742-757).
//
//  `lohnUnterschied` calcule `entfernt.saetze` et `entfernt.zusaetze`, et RIEN
//  ne les lisait : un Lohnsatz ou un Funktionszusatz retire de la saisie
//  restait dans sa table ET le compte rendu n en disait pas un mot — alors
//  qu une fiche disparue, elle, est nommee dans `verschwunden`. Celui qui
//  retire un taux croyait donc l avoir retire.
//
//  ELLES SONT MAINTENANT NOMMEES, par la clef de leur ligne. Les EFFACER
//  demande une primitive d ecriture que ce module n a pas
//  (`STANDARD_SCHREIBER` ne porte que des ecritures, et les quatre vivent hors
//  d ici) : ce volet-la est signale a la coordination, et ④ le mesure pour que
//  personne ne prenne « nomme » pour « efface ».
// ============================================================
import { describe, it, expect } from "vitest";
import { zeilenZuerstSchreiben, lohnUnterschied } from "../../../lib/stammdatenZeilen.js";

const SD = { mitarbeiter: [{ id: "m1", name: "Anna Weber" }, { id: "m2", name: "Bogdan Klein" }] };
const ALT_LS = { loehne: { m1: { normal: 18.75 }, m2: { normal: 17 } }, funktionsZusaetze: { "150 SA": 2 } };
const NEU_LS = { loehne: { m1: { normal: 18.75 } }, funktionsZusaetze: {} };

/** Un ecrivain muet : ce banc mesure le COMPTE RENDU, pas la base. */
const schreiber = () => {
  const vus = [];
  return { vus,
    mitarbeiter: async (z) => { vus.push(["ma", z.ref]); },
    austritt: async (ref) => { vus.push(["austritt", ref]); },
    satz: async (z) => { vus.push(["satz", z.ref]); },
    zusatz: async (z) => { vus.push(["zusatz", z.funktion]); } };
};

describe("BUGS-947 L04 · S085-3 · un taux retire se dit", () => {
  it("① le diff les connaissait deja (sans quoi le banc ne prouverait rien)", () => {
    const d = lohnUnterschied(ALT_LS, NEU_LS);
    expect(d.entfernt.saetze.length).toBe(1);
    expect(d.entfernt.zusaetze.length).toBe(1);
  });

  it("② le compte rendu les NOMME, par la clef de leur ligne", async () => {
    const b = await zeilenZuerstSchreiben({ altSd: SD, neuSd: SD, altLs: ALT_LS, neuLs: NEU_LS,
      darfLohn: true, schreiber: schreiber() });
    expect(b.lohnVerschwunden.saetze, "le taux de Bogdan, retire de la saisie")
      .toEqual(["state:lohnsaetze|loehne|m2|funktionssatz|normal"]);
    expect(b.lohnVerschwunden.zusaetze).toEqual(["state:lohnsaetze|funktionsZusaetze|150 SA"]);
  });

  it("③ sans le droit de regler les taux, la part paie n est pas lue — et rien n est invente", async () => {
    const b = await zeilenZuerstSchreiben({ altSd: SD, neuSd: SD, altLs: ALT_LS, neuLs: NEU_LS,
      darfLohn: false, schreiber: schreiber() });
    expect(b.lohnVerschwunden).toEqual({ saetze: [], zusaetze: [] });
    expect(b.lohnAlleZeilen, "« pas encore lu » n est pas « rien »").toBe(null);
  });

  it("④ NOMME n est pas EFFACE : aucune ecriture de suppression ne part d ici", async () => {
    const s = schreiber();
    await zeilenZuerstSchreiben({ altSd: SD, neuSd: SD, altLs: ALT_LS, neuLs: NEU_LS,
      darfLohn: true, schreiber: s });
    expect(s.vus.filter(([art]) => art === "satz" || art === "zusatz"),
      "rien n a change de valeur, donc rien ne s ecrit").toEqual([]);
  });

  it("⑤ une premiere saisie (aucun ancien etat) ne fabrique aucune disparition", async () => {
    const b = await zeilenZuerstSchreiben({ altSd: SD, neuSd: SD, altLs: null, neuLs: NEU_LS,
      darfLohn: true, schreiber: schreiber() });
    expect(b.lohnVerschwunden).toEqual({ saetze: [], zusaetze: [] });
    expect(b.lohnAlleZeilen, "tout est neuf : toutes les lignes partent").toBe(true);
  });
});
