// ============================================================
//  BUGS-947 / L10 · S130-7 — LA PURGE DU JEU D'ESSAI EMPORTAIT LES
//  DISTANCES D'ADRESSES REELLES.
//
//  Le fait : elle retirait toute cle CONTENANT les 24 premiers caracteres
//  d'une adresse du semis. Une adresse reelle qui partage ce prefixe — meme
//  rue, meme debut de libelle — perdait TOUTES ses distances, qu'il faut
//  ensuite redemander au service public. Et la comparaison portait sur la
//  cle entiere, donc un prefixe a cheval sur le separateur emportait des
//  paires sans rapport.
//
//  Une cle est `dist:<art>:<von>:<nach>`, et `schluesselTeil` — celle qui
//  l'a ecrite — remplace les deux-points : les quatre segments se relisent
//  donc sans ambiguite.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { distanzenPurgieren, saatAdressen } from "../../../modules/einsatzsteuerung/saat.js";
import { distanzSchluessel, MATRIX_ART, LAGE } from "../../../modules/einsatzsteuerung/logic.js";
import { sGet, sSet } from "../../../lib/storage.js";

const DISTANZ_KEY = "state:distanzmatrix";
const EINTRAG = { km: 42, lage: LAGE.GEMESSEN, quelle: "route", am: "2026-06-02" };

const kl = (von, nach) => distanzSchluessel({ art: MATRIX_ART.MA_BAU, von, nach });

describe("S130-7 · la purge compare des adresses entieres", () => {
  it("une adresse du semis existe bien, et elle est longue", () => {
    const a = saatAdressen();
    expect(a.length).toBeGreaterThan(0);
    expect(a.some((x) => String(x).length > 24)).toBe(true);
  });

  it("la case du semis part, et celle qui partage son prefixe RESTE", async () => {
    const saat = saatAdressen().find((x) => String(x).length > 24);
    // Une adresse REELLE qui commence exactement comme celle du semis.
    const echt = String(saat).slice(0, 24) + " — Hinterhof 12b";
    const ziel = saatAdressen()[0];
    await sSet(DISTANZ_KEY, { eintraege: {
      [kl(saat, ziel)]: EINTRAG,
      [kl(echt, "Reale Baustelle, Beispielstadt")]: EINTRAG,
    } });
    await distanzenPurgieren("banc");
    const s = await sGet(DISTANZ_KEY, {});
    expect(s.eintraege[kl(saat, ziel)]).toBeUndefined();
    expect(s.eintraege[kl(echt, "Reale Baustelle, Beispielstadt")]).toMatchObject({ km: 42 });
  });

  it("une paire entierement reelle n'est jamais touchee", async () => {
    const paar = kl("Echtweg 1, 24103 Hansestadt", "Echte Baustelle, 81675 Beispielstadt");
    await sSet(DISTANZ_KEY, { eintraege: { [paar]: EINTRAG } });
    await distanzenPurgieren("banc");
    const s = await sGet(DISTANZ_KEY, {});
    expect(s.eintraege[paar]).toMatchObject({ km: 42 });
  });

  it("toutes les cases du semis partent, des deux cotes de la cle", async () => {
    const [a, b] = saatAdressen();
    await sSet(DISTANZ_KEY, { eintraege: {
      [kl(a, "Echte Baustelle, Beispielstadt")]: EINTRAG,
      [kl("Echtweg 1, Hansestadt", b)]: EINTRAG,
    } });
    await distanzenPurgieren("banc");
    const s = await sGet(DISTANZ_KEY, {});
    expect(Object.keys(s.eintraege || {})).toEqual([]);
  });
});
