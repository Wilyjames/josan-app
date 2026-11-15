// ============================================================
//  VW-04 · volet 2 (TRAIN-41 l.194) — K26.7e « Contact d'urgence lu par les
//  15 profils bureau » → a) Non : le limiter à la liste retenue en K09.19
//  (⚠ retrait).  Source : feat/qcm-pa1 @9642d99804, describe K26.7e.
//
//  CE QUI ÉTAIT MESURÉ : les colonnes V et W de la feuille « Stammdaten »
//  portaient NOTFALLKONTAKT NAME et NOTFALLKONTAKT TEL de chaque salarié,
//  pour QUICONQUE appuyait sur « Excel exportieren ». Le serveur retient ces
//  deux champs des fiches des autres depuis le 27.10 (`app_state_eigen_spec`,
//  en vigueur depuis 20261027040760) : la mappe sortait de la maison ce que
//  l'écran cachait juste à côté. Un fichier qui quitte la machine est la
//  seule sortie qu'on ne rattrape pas.
//
//  LE POINT QUI COMPTE AUTANT QUE LE RETRAIT : sans le droit, l'en-tête ET
//  les cellules restent VIDES, pas garnies d'un marque-place. `ohneLeere`
//  (excel.js:225) jette "" avant de fusionner : une mappe exportée sans le
//  droit puis réimportée n'efface donc aucun contact d'urgence (cas ④).
//
//  CE QUI N'EST PAS DANS CE BANC : le cas ⑥ de la source n'affirme que du
//  contenu de `src/legacy/App.jsx` (le seul appelant, l.3289), que cette
//  fenêtre ne pose pas. Il est recopié mot pour mot dans
//  `travail/M4/lignes/T42/VW-04-excel.txt`, à ajouter EN MÊME TEMPS que la
//  ligne. Il n'est pas supprimé : il attend sa ligne.  DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import * as XLSX from "xlsx";

// Le même remplacement étroit que `s1.nachweis-modell.test.js` : `exportWorkbook`
// finit sur `XLSX.writeFile`, un téléchargement de navigateur. SEULE cette
// fonction est remplacée ; `write`, `read` et `utils` restent les vraies, et la
// mappe mesurée est celle que l'export a réellement construite.
vi.mock("xlsx", async (echt) => {
  const m = await echt();
  return { ...m, writeFile: (wb) => { globalThis.__pa1_wb = wb; } };
});

import { exportWorkbook, parseWorkbook, stammdatenZusammenfuehren } from "../excel.js";
import { NOTFALL_ALLE_PROFILE, darfNotfallkontaktLesen } from "../../modules/verwaltung/notfallkontakt.js";
import { DROLE_LABEL } from "../roles.js";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const QUELLE = readFileSync(new URL("../excel.js", import.meta.url), "utf8");

const LEUTE = [
  { id: "m1", name: "Beispiel, Chris", tel: "+4915112345", start: "Hanau",
    geburtstag: "1990-03-04", sprache: "de", notfallName: "Beispiel, Alex", notfallTel: "+4915199999" },
  { id: "m2", name: "Beispiel, Dana", tel: "+4915122222", start: "Rodgau",
    geburtstag: "1988-07-12", sprache: "de", notfallName: "Beispiel, Eli", notfallTel: "+4915188888" },
];
const daten = () => ({ weeks: [], stammdaten: { mitarbeiter: LEUTE, verbrauch: 8, preis: 1.7 } });
const gebaut = (opt) => { globalThis.__pa1_wb = null; exportWorkbook(daten(), opt); return globalThis.__pa1_wb; };
const zelle = (wb, a) => { const ws = wb.Sheets.Stammdaten; return ws[a] ? ws[a].v : undefined; };

describe("VW-04 · K26.7e — la mappe ne porte le contact d'urgence qu'avec le droit", () => {
  it("① AVEC le droit, il est dans la mappe, comme avant", () => {
    const wb = gebaut({ notfallkontakt: true });
    expect(zelle(wb, "V3")).toBe("NOTFALLKONTAKT NAME");
    expect(zelle(wb, "W3")).toBe("NOTFALLKONTAKT TEL");
    expect(zelle(wb, "V4")).toBe("Beispiel, Alex");
    expect(zelle(wb, "W5")).toBe("+4915188888");
  });

  it("② SANS le droit, elle ne le porte pas — en-tête et cellules restent vides", () => {
    const wb = gebaut({ notfallkontakt: false });
    for (const a of ["V3", "W3", "V4", "W4", "V5", "W5"])
      expect(zelle(wb, a), `${a} reste vide`).toBe(undefined);
    expect(zelle(wb, "H4"), "le reste de la mappe reste entier").toBe("Beispiel, Chris");
    expect(zelle(wb, "T4"), "le Geburtstag aussi, qui a son propre droit").toBe("1990-03-04");
  });

  it("③ VERROUILLÉ quand personne ne prouve un droit (un appelant qui ne passe rien)", () => {
    const wb = gebaut(undefined);
    expect(zelle(wb, "V3"), "se tromper ici coûte un numéro de téléphone").toBe(undefined);
    expect(zelle(wb, "V4")).toBe(undefined);
  });

  it("④ RETOUR INTACT : exportée sans le droit puis réimportée, elle n'efface rien", () => {
    const buf = XLSX.write(gebaut({ notfallkontakt: false }), { type: "array", bookType: "xlsx" });
    const gelesen = parseWorkbook(XLSX.read(buf, { type: "array", cellDates: true }));
    const neu = stammdatenZusammenfuehren({ mitarbeiter: LEUTE }, gelesen.stammdaten, { dateiName: "Probe" });
    const m1 = neu.mitarbeiter.find((m) => m.id === "m1");
    expect(m1.notfallName, "aucun contact n'est effacé par la relecture").toBe("Beispiel, Alex");
    expect(m1.notfallTel).toBe("+4915199999");
  });

  it("⑤ ⚠ RETRAIT : onze des quinze profils bureau ne le lisent plus", () => {
    const ohne = NOTFALL_ALLE_PROFILE.filter((d) => !darfNotfallkontaktLesen(d));
    expect(ohne).toHaveLength(11);
    for (const d of ohne)
      expect(darfNotfallkontaktLesen(d), `${DROLE_LABEL[d]} ne le lit pas`).toBe(false);
  });

  it("⑥ aucun marque-place n'entre dans ces deux colonnes — il détruirait le retour du cas ④", () => {
    // La source avait une constante `NOTFALL_EXPORT_GESPERRT = "— (kein Recht)"`
    // sans aucun lecteur ; écrite dans la cellule, elle aurait tué le cas ④,
    // parce que `ohneLeere` jette "" mais pas un marque-place. On mesure donc
    // le CODE, commentaires exclus : les quatre `set` des colonnes V et W ne
    // reçoivent que la valeur de la fiche, et seulement sous la garde.
    const code = QUELLE.split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
    expect(code, "pas de garniture pour une colonne verrouillée").not.toMatch(/NOTFALL_EXPORT_GESPERRT/);
    expect(code).toContain('if(notfallkontakt){set("V3","NOTFALLKONTAKT NAME");set("W3","NOTFALLKONTAKT TEL");}');
    expect(code).toContain('if(notfallkontakt){set(`V${4+i}`,m.notfallName||"");set(`W${4+i}`,m.notfallTel||"");}');
  });

  it("⑦ l'écran pose la MÊME règle que celle qui écrit la phrase", () => {
    expect(APP).toContain("exportWorkbook(data,{notfallkontakt:darfNotfallkontaktLesen(session?.drole)})");
  });
});
