// ============================================================
//  22.11.2026 · M3.w10c, LOT PAIE — lohn:gruppe_maid_1122, Nachweis (document remis au Mitarbeiter) et solde AZK.
//  NachweisTab choisissait la personne par NOM (`maByName`, <option value={m.name}>) et `nachweisMonat` /
//  `azkVormonatAuto` / `azkJournalFuer` filtrent les Einsätze par nom : le second homonyme n'avait pas de Nachweis,
//  et celui du premier portait les heures des deux. Sous AN et nom partagé : la FICHE (maId) ; rien de deviné sans
//  maId. AUS (et nom d'une seule fiche) : aujourd'hui, mêmes objets.
//  DONNÉES INVENTÉES. Aucun montant réel.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd, statusWirkung, maByName } from "../../lib/lohn.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import * as N from "../../modules/lohn/nachweisFiche.js";

const KEY = "lohn:gruppe_maid_1122";
const NAME = "Erfunden Gleichname", SOLO = "Erfunden Solo";
const MONTAG = "2026-09-07T00:00:00.000Z";
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const sd = () => normSd({ mitarbeiter: [{ id: "h1", name: NAME, vertrag: "vollzeit_168" }, { id: "h2", name: NAME, vertrag: "vollzeit_168" }, { id: "s1", name: SOLO, vertrag: "vollzeit_168" }],
  loehne: { h1: { std: 16.8 }, h2: { std: 16.8 }, s1: { std: 16.8 } } });
const schicht = (name, maId, tag, von = "07:00", bis = "15:00") => ({ id: `w_${tag}_${maId || "x"}`, name, maId, monday: MONTAG, tag, funktion: "300 SAS", von, bis,
  baustelle: "Baustelle Test", wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`, date: new Date(Date.parse(MONTAG) + tag * 864e5) });
const welt = () => [schicht(NAME, "h1", 0), schicht(NAME, "h1", 1), schicht(NAME, "h2", 2), schicht(NAME, null, 3), schicht(SOLO, "s1", 0)];
const stunden = (S, ma, eins) => { const v = N.nachweisFicheSicht(S, eins, ma); return nachweisMonat({ monat: "2026-09", name: ma.name, sd: v.sd, einsaetze: v.einsaetze }).zeilen.filter((z) => z.art === "einsatz").length; };

describe("AN — deux homonymes, deux Nachweise", () => {
  it("le choix porte la fiche : le second homonyme se choisit, et se retrouve", () => {
    setze(true); const S = sd();
    const w1 = N.nachweisFicheWert(S, S.mitarbeiter[0]), w2 = N.nachweisFicheWert(S, S.mitarbeiter[1]);
    expect(w1).not.toBe(w2);
    expect(N.nachweisFicheVon(S, w2).id).toBe("h2");
    expect(N.nachweisFicheVon(S, w1).id).toBe("h1");
  });
  it("chaque Nachweis ne porte que les Schichten de SA fiche ; la cellule sans maId n'est à personne", () => {
    setze(true); const S = sd();
    const h1 = stunden(S, S.mitarbeiter[0], welt()), h2 = stunden(S, S.mitarbeiter[1], welt());
    const heute = nachweisMonat({ monat: "2026-09", name: NAME, sd: S, einsaetze: welt() }).zeilen.filter((z) => z.art === "einsatz").length;
    expect(heute).toBe(4);   // aujourd'hui : les 4 Schichten du nom sur UN document
    expect([h1, h2]).toEqual([2, 1]);   // la cellule sans maId : sur aucun
  });
});

describe("AUS et monde sans homonyme — aujourd'hui", () => {
  it("AUS : valeur = nom, fiche = maByName, mêmes objets sd/einsaetze", () => {
    setze(false); const S = sd(), E = welt();
    for (const m of S.mitarbeiter) {
      expect(N.nachweisFicheWert(S, m)).toBe(m.name);
      expect(N.nachweisFicheVon(S, m.name)).toBe(maByName(S, m.name) || null);
      const v = N.nachweisFicheSicht(S, E, m); expect(v.sd).toBe(S); expect(v.einsaetze).toBe(E);
    }
    expect(N.nachweisFicheVon(S, "")).toBe(null);
  });
  it("AN, nom d'une seule fiche : AN = AUS", () => {
    setze(true); const S = sd(), E = welt(), m = S.mitarbeiter[2];
    expect(N.nachweisFicheWert(S, m)).toBe(SOLO);
    expect(N.nachweisFicheVon(S, SOLO)).toBe(maByName(S, SOLO));
    const v = N.nachweisFicheSicht(S, E, m); expect(v.sd).toBe(S); expect(v.einsaetze).toBe(E);
  });
});

describe("NachweisTab lit la fiche", () => {
  const src = readFileSync(new URL("../../modules/lohn/components/NachweisTab.jsx", import.meta.url), "utf8");
  it("choix, Nachweis, Aufteilung et chaînes AZK par la vue de la fiche", () => {
    expect(src).toContain("const ma = nachweisFicheVon(sd, name);");
    expect(src).toContain("value={nachweisFicheWert(sd, m)}");
    expect(src).not.toContain("value={m.name}>{m.name}");
    expect(src).toContain("return nachweisMonat({ monat, name: ma.name, sd: nwSicht.sd, einsaetze: nwSicht.einsaetze, ist, befund,");
    expect(src).toContain("return azkVormonatAuto({ monat, name: ma.name, sd: nwSicht.sd, einsaetze: nwSicht.einsaetze, ist, befund,");
    expect(src).toContain("return azkJournalFuer({ name: ma.name, sd: nwSicht.sd, einsaetze: nwSicht.einsaetze, ist, befund, kategorienVon,");
  });
});
