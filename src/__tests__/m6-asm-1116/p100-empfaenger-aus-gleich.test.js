// ============================================================
//  M6.ASM-41-42 (16.11.2026) — PREUVE : P100 m-S3b (3288c4f57e) ne change
//  pas l'adresse du destinataire sous AUS (glocke:erinnerung_homonym_refus).
//
//  Avant (prod 643d), App.jsx l.5977 et l.6171 :
//    empfaengerFuer:(n)=>{const m=maByName(data.stammdaten,n);return m&&m.id?"ma:"+m.id:null;}
//  Après (gel du 42) :
//    empfaengerFuer:(n)=>empfaengerMaAdresse(personDerZelle(data.stammdaten,{gemeldet:n}))
//
//  Banc DIFFÉRENTIEL : les deux lambdas, recopiées mot pour mot, sur une
//  grille de stammdaten et de noms. Sous AUS : même résultat partout, sauf
//  deux cas limites écrits en ③ (aucun ne se produit avec des données réelles
//  saines : un MA sans nom ; un id numérique 0).
// ============================================================
import { describe, it, expect } from "vitest";
import { maByName } from "../../lib/lohn.js";
import { personDerZelle } from "../../modules/einsatzsteuerung/logic.js";
import { empfaengerMaAdresse } from "../../modules/notifications/logic.js";

const alt = (sd) => (n) => { const m = maByName(sd, n); return m && m.id ? "ma:" + m.id : null; };
const neuAus = (sd) => (n) => empfaengerMaAdresse(personDerZelle(sd, { gemeldet: n }), { an: false });
const neuSchalter = (sd) => (n) => empfaengerMaAdresse(personDerZelle(sd, { gemeldet: n }));   // tel qu'App.jsx l'appelle : l'interrupteur, non allumé au banc

const SD = [
  { mitarbeiter: [] },
  {},
  null,
  { mitarbeiter: [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bert Muster" }] },
  { mitarbeiter: [{ id: "m1", name: "Anna Beispiel" }, { id: "m9", name: "anna beispiel " }] },        // homonymes : AUS prend le premier
  { mitarbeiter: [null, { id: "m3", name: "  Carl   Test " }, { id: "", name: "Ohne Id" }] },
  { mitarbeiter: [{ name: "Kein Id Feld" }, { id: "m4", name: "Dora Probe" }] },
  { mitarbeiter: [{ id: "m5", name: "Émile Àccent" }, { id: "m6", name: "ÉMILE ÀCCENT" }] },
];
const NAMEN = ["Anna Beispiel", "anna beispiel", " ANNA BEISPIEL ", "Bert Muster", "Carl Test", "  Carl   Test ",
  "Ohne Id", "Kein Id Feld", "Dora Probe", "Émile Àccent", "émile àccent", "Niemand", "Anna", "A", "x y"];

describe("M6.ASM 1116 · P100 m-S3b : sous AUS, empfaengerFuer rend la même adresse qu'avant", () => {
  it("① grille : ancienne lambda = nouvelle (AUS explicite) pour chaque stammdaten × nom", () => {
    let n = 0;
    for (const sd of SD) for (const name of NAMEN) {
      expect(neuAus(sd)(name), JSON.stringify({ sd, name })).toBe(alt(sd)(name)); n++;
    }
    expect(n).toBe(SD.length * NAMEN.length);
  });
  it("② sans interrupteur allumé (l'appel d'App.jsx) : même chose", () => {
    for (const sd of SD) for (const name of NAMEN) expect(neuSchalter(sd)(name)).toBe(alt(sd)(name));
  });
  it("②b homonymes : AUS garde le premier, comme avant", () => {
    const sd = SD[4];
    expect(alt(sd)("Anna Beispiel")).toBe("ma:m1");
    expect(neuSchalter(sd)("Anna Beispiel")).toBe("ma:m1");
  });
  it("③ les deux seuls écarts, écrits : nom vide face à un MA sans nom ; id numérique 0", () => {
    const sansNom = { mitarbeiter: [{ id: "m7", name: "" }] };
    expect(alt(sansNom)("")).toBe("ma:m7");          // avant : un nom vide trouvait le MA sans nom
    expect(neuSchalter(sansNom)("")).toBe(null);     // après : cellule vide, personne
    const idNull = { mitarbeiter: [{ id: 0, name: "Null Id" }] };
    expect(alt(idNull)("Null Id")).toBe(null);       // avant : 0 est faux
    expect(neuSchalter(idNull)("Null Id")).toBe("ma:0");
  });
});
