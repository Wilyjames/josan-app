// ============================================================
//  LOT G DU 455 . LE SCORE D EFFICACITE PAR VEHICULE, DANS LA FAHRZEUGLISTE
//  (concept OPTIMIERUNG §4.1). `fahrzeugEffizienz` n etait lu par aucun ecran.
//
//  Ce que le banc tient :
//   . les donnees viennent des sources officielles du Fuhrpark, sur le mois ;
//   . ce que le Fuhrpark ne mesure pas (km, consommation reelle, places
//     occupees, immobilisation) est NOMME « nicht gemessen », jamais zero ;
//   . « ... ohne einen gefahrenen Kilometer » n est affirme que si le
//     kilometrage a ete MESURE (un chiffre absent ne s ecrit pas zero) ;
//   . la carte du vehicule porte le score, et rend sans les donnees.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import {
  effizienzDatenJeFahrzeug, effizienzAnzeige, effizienzLuecken, EFFIZIENZ_LUECKEN,
  fahrzeugEffizienz, unnoetigeFahrzeuge,
} from "../effizienz.js";
import { FahrzeugEffizienz } from "../components/FuhrparkBereich.jsx";

const SRC = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const MONAT = "2026-10";
const FZ = [
  { id: "fz-1", kennzeichen: "SP-JS 1", sitze: 4 },
  { id: "fz-2", kennzeichen: "SP-JS 2", sitze: 4 },
];

describe("les donnees du mois, lues dans les sources du Fuhrpark", () => {
  const daten = effizienzDatenJeFahrzeug({
    fahrzeuge: FZ, monat: MONAT,
    zuordnungen: [{ fahrzeugId: "fz-1", von: "2026-09-15", bis: "" }, { fahrzeugId: "fz-2", von: "2026-01-01", bis: "2026-08-31" }],
    ereignisse: [
      { fahrzeugId: "fz-1", datum: "2026-10-03", typ: "panne", kosten: 120 },
      { fahrzeugId: "fz-1", datum: "2026-09-30", typ: "panne", kosten: 999 },
    ],
    kfzKosten: [{ fahrzeugId: "fz-1", datum: "2026-10-01", betrag: 80 }],
  });

  // BUGS-947 S137-6 : cette clause disait « 30 jours » pour OCTOBRE, qui en
  // porte 31 — parce que la lecture posait `einsatzTage = periodeTage` des
  // qu une Zuordnung TOUCHAIT le mois, et que `periodeTage` valait 30 pour
  // tous les mois de l annee. Elle compte maintenant les jours REELLEMENT
  // couverts, et la periode est le vrai mois. Ce qu elle garde ne change pas :
  // une affectation qui couvre tout le mois le couvre, une affectation
  // terminee en aout ne couvre rien.
  it("une affectation qui couvre le mois le couvre en entier, sinon zero", () => {
    expect(daten["fz-1"].einsatzTage, "ouverte depuis septembre : tout octobre").toBe(31);
    expect(daten["fz-2"].einsatzTage, "affectation terminee en aout").toBe(0);
    expect(daten["fz-1"].periodeTage, "octobre porte 31 jours").toBe(31);
  });

  it("les couts et les pannes sont ceux du MOIS, pas d un autre", () => {
    expect(daten["fz-1"].kostenMonat).toBe(200);
    expect(daten["fz-1"].pannen).toBe(1);
    expect(daten["fz-2"].kostenMonat).toBe(0);
  });

  it("les chiffres que le Fuhrpark ne mesure pas ne sont PAS declares", () => {
    for (const f of ["fz-1", "fz-2"])
      for (const k of ["km", "liter", "personenSchnitt", "stillstandTage"])
        expect(daten[f][k], `${f}.${k}`).toBeUndefined();
  });
});

describe("le score dit ce qu il ne sait pas", () => {
  const daten = { periodeTage: 30, einsatzTage: 30, kostenMonat: 200, pannen: 0 };

  it("les quatre criteres sans source sont nommes", () => {
    expect(effizienzLuecken(daten)).toEqual(Object.values(EFFIZIENZ_LUECKEN));
    expect(effizienzLuecken({ ...daten, km: 900, liter: 70, personenSchnitt: 3, stillstandTage: 0 })).toEqual([]);
  });

  it("un vehicule utilise, sans panne : « In Ordnung », et les trous restent dits", () => {
    const a = effizienzAnzeige(FZ[0], daten);
    expect(a.wort).toBe("In Ordnung");
    expect(a.luecken).toContain("Kilometer");
    expect(a.punkte.map((p) => p.grund).join(" ")).toContain("100 % der Tage");
  });

  it("un cout du mois SANS kilometrage mesure n affirme pas « zero kilometre »", () => {
    const e = fahrzeugEffizienz(FZ[0], { ...daten, einsatzTage: 0 });
    expect(e.punkte.map((p) => p.grund).join(" ")).not.toContain("ohne einen gefahrenen Kilometer");
    // mesure a zero : alors seulement, la phrase est vraie
    const mesure = fahrzeugEffizienz(FZ[0], { ...daten, einsatzTage: 0, km: 0 });
    expect(mesure.punkte.map((p) => p.grund).join(" ")).toContain("ohne einen gefahrenen Kilometer");
  });

  it("le motif « kosten_ohne_aktivitaet » ne naît que d un kilometrage mesure", () => {
    const ohne = unnoetigeFahrzeuge(FZ, { "fz-1": { ...daten } });
    expect(ohne.find((u) => u.typ === "kosten_ohne_aktivitaet")).toBeUndefined();
    const mit = unnoetigeFahrzeuge(FZ, { "fz-1": { ...daten, km: 0 } });
    expect(mit.find((u) => u.typ === "kosten_ohne_aktivitaet")).toBeTruthy();
  });

  it("un vehicule non affecte ce mois-ci est « kaum genutzt », avec sa raison", () => {
    const a = effizienzAnzeige(FZ[1], { periodeTage: 30, einsatzTage: 0, kostenMonat: 0, pannen: 0 });
    expect(a.punkte[0].grund).toContain("kaum genutzt");
    expect(a.stufe).toBe("unwirtschaftlich");
  });
});

describe("la carte du vehicule", () => {
  it("rend le mot, les points, les raisons et les criteres non mesures", () => {
    const e = effizienzAnzeige(FZ[0], { periodeTage: 30, einsatzTage: 30, kostenMonat: 0, pannen: 0 });
    const html = renderToStaticMarkup(<FahrzeugEffizienz e={e} />);
    expect(html).toContain('data-anker="fp.effizienz"');
    expect(html).toContain('data-anker="fp.effizienz-luecken"');
    expect(html).toContain("In Ordnung");
    expect(html).toContain("Punkte");
    expect(html).toContain("Kilometer");
    expect(html).toContain("nicht gelesen");
    // N6 24.12 : gelesen und leer ist ein anderes Wort, und ein gelesener Wert steht als Zahl da
    const g = effizienzAnzeige(FZ[0], { periodeTage: 30, einsatzTage: 30, kostenMonat: 0, pannen: 0, km: 120, kmFahrten: 3, liter: null, personenSchnitt: null, stillstandTage: 0 });
    const h2 = renderToStaticMarkup(<FahrzeugEffizienz e={g} />);
    expect(h2).toContain("120 km in 3 erfassten Fahrten"); expect(h2).toContain("nicht eingetragen"); expect(h2).not.toMatch(/nicht gelesen|nicht gemessen/);
  });
  it("sans score, rien ne s affiche", () => {
    expect(renderToStaticMarkup(<FahrzeugEffizienz e={null} />)).toBe("");
  });
  it("la liste passe le score a la carte, et ne recalcule pas les donnees deux fois", () => {
    expect(SRC).toContain("effizienz={effizienz[f.id]}");
    expect(SRC).toContain("{effizienz && <FahrzeugEffizienz e={effizienz} />}");
    // une seule source de donnees pour « unnoetig » et pour le score
    expect(SRC).toContain("unnoetigeFahrzeuge(fp.fahrzeuge || [], effizienzDaten");
    expect((SRC.match(/effizienzDatenJeFahrzeug\(/g) || []).length).toBe(1);
  });
});
