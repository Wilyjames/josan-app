// BUGS-947 / L03 — S070-4 et S070-5 (lnw.js)
//
// S070-4 : `sakraDesTages` rendait le nom NOMME meme quand cette personne ne
//   travaille pas ce jour-la (`if (b) return b;`). Avec un nom perime ou
//   renomme dans `z.lnw.sakra`, plus AUCUNE ligne de la feuille ne portait
//   `sakra: true` : les colonnes de materiel et la remarque restaient vides,
//   le jour n entrait pas dans la liste « zu ergänzen » et rien ne bloquait
//   l envoi — une feuille fausse qui part au donneur d ordre.
//
// S070-5 : `sakraDesTages` lit TOUS les Einsaetze du jour, Storniert et
//   Ausfall compris, et un Helfer est ecarte du papier. Quand la ligne de la
//   Sakra retenue est l une de celles-la, elle est jetee APRES coup : plus
//   aucune ligne imprimee ne porte le materiel, et le jour n etait ni signale
//   ni bloque.
import { describe, it, expect } from "vitest";
import { lnwZeilen, sakraDesTages } from "../../../lib/lnw.js";
import { normKunde, LNW_FWD } from "../../../lib/kunden.js";

const TAG = "2026-10-05";
const e = (name, funktion, status = "") => ({
  id: `${TAG}-${name}`, datum: TAG, name, funktion, zweitfunktion: "",
  von: "07:00", bis: "15:30", status, sid: null,
});
// Les codes de fonction sont poses : sans eux la feuille bloque pour une
// AUTRE raison (« kein Muster ») et le banc ne mesurerait plus la sienne.
const KUNDE = normKunde({
  name: "P-Beispiel Bahn GmbH", lnwTyp: LNW_FWD,
  rollenCodes: { "150 SA": "SAS", "100 SI": "SIPO" },
});
const zeilen = (einsaetze, sakraProTag = {}) => lnwZeilen(einsaetze, {
  kunde: KUNDE, sakraProTag, materialVorhanden: true,
});

describe("S070-4 — une Sakra nommee qui ne travaille pas ce jour-la n est pas la Sakra", () => {
  it("un nom perime ne se rend plus", () => {
    const liste = [e("P-Berta Muster", "150 SA"), e("P-Cem Muster", "100 SI")];
    // « P-Dora Alt » a quitte la maison ou a ete renommee : elle n est pas
    // dans la liste du jour. On retombe sur la premiere fonction 150.
    expect(sakraDesTages(liste, "P-Dora Alt")).toBe("P-Berta Muster");
  });

  it("sans aucune fonction 150/300, on retombe sur le vide qui signale", () => {
    expect(sakraDesTages([e("P-Cem Muster", "100 SI")], "P-Dora Alt")).toBe("");
  });

  it("une Sakra nommee QUI TRAVAILLE ce jour-la se rend toujours", () => {
    const liste = [e("P-Berta Muster", "150 SA"), e("P-Cem Muster", "100 SI")];
    expect(sakraDesTages(liste, "P-Cem Muster")).toBe("P-Cem Muster");
  });

  it("le jour tout entier reprend sa marque, et la feuille bloque", () => {
    const r = zeilen([e("P-Cem Muster", "100 SI")], { [TAG]: "P-Dora Alt" });
    expect(r.sakren[TAG]).toBeNull();
    expect(r.blockiert).toBe(true);
    expect(r.offen.some((o) => o.feld === `sakra_${TAG}`)).toBe(true);
  });

  it("et avec une vraie Sakra la ligne la porte", () => {
    const r = zeilen([e("P-Berta Muster", "150 SA"), e("P-Cem Muster", "100 SI")]);
    expect(r.sakren[TAG]).toBe("P-Berta Muster");
    expect(r.blockiert).toBe(false);
    expect(r.zeilen.filter((z) => z.sakra)).toHaveLength(1);
  });
});

describe("S070-5 — une Sakra dont la ligne ne s imprime pas se signale", () => {
  it("la Sakra STORNIERT ne laisse plus la feuille muette", () => {
    const r = zeilen([e("P-Berta Muster", "150 SA", "Storniert"), e("P-Cem Muster", "100 SI")]);
    // Sa ligne n est pas imprimee : aucune ligne ne porte le materiel.
    expect(r.zeilen.some((z) => z.sakra)).toBe(false);
    expect(r.zeilen.length).toBeGreaterThan(0);
    expect(r.offen.some((o) => o.feld === `sakra_zeile_${TAG}`)).toBe(true);
    expect(r.blockiert).toBe(true);
  });

  it("sans materiel a poser, le manque se dit mais ne bloque pas", () => {
    const r = lnwZeilen([e("P-Berta Muster", "150 SA", "Storniert"), e("P-Cem Muster", "100 SI")],
      { kunde: KUNDE, sakraProTag: {}, materialVorhanden: false });
    const o = r.offen.find((x) => x.feld === `sakra_zeile_${TAG}`);
    expect(o).toBeTruthy();
    expect(o.pflicht).toBe(false);
  });

  it("quand la ligne de la Sakra s imprime, rien ne se signale", () => {
    const r = zeilen([e("P-Berta Muster", "150 SA"), e("P-Cem Muster", "100 SI", "Storniert")]);
    expect(r.zeilen.some((z) => z.sakra)).toBe(true);
    expect(r.offen.some((o) => o.feld === `sakra_zeile_${TAG}`)).toBe(false);
    expect(r.blockiert).toBe(false);
  });

  it("un jour SANS aucune ligne imprimee ne fabrique pas un faux manque", () => {
    const r = zeilen([e("P-Berta Muster", "150 SA", "Storniert"), e("P-Cem Muster", "100 SI", "Storniert")]);
    expect(r.zeilen).toEqual([]);
    expect(r.offen.some((o) => o.feld === `sakra_zeile_${TAG}`)).toBe(false);
  });
});
