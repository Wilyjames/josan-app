// ============================================================
//  22.11.2026 · M3.w10, LOT PAIE — lohn:gruppe_maid_1122, LohnBereich : constats, Prüfliste DATEV, Sammel-Freigabe.
//  Trois portes lisaient encore le NOM : `konstatJeName[namensSchluessel(name)]`, `datevPnrPruefliste(rows → name)`,
//  `maIdVon(A.name)` dans SammelFreigabeKnopf / SammelRuecknahmeKnopf. Deux homonymes partageaient le compteur,
//  la Personalnummer contrôlée et l'id de Freigabe du premier.
//  Sous AN : la FICHE de la ligne ; la ligne sans fiche (« ?nom ») = rien deviné. AUS : aujourd'hui à l'octet.
//  DONNÉES INVENTÉES. Aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { konstatOffenJeName } from "../../modules/lohn/logic.js";
import { datevPnrPruefliste } from "../../lib/datevPersonalnr.js";
import * as F from "../../modules/lohn/lohnBereichFiche.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168", datevPersonalnr: "901" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168", datevPersonalnr: "" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168", datevPersonalnr: "903" };
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const sd = () => normSd({ mitarbeiter: [H1, H2, SOLO] });
const zeile = (ma, maId = ma.id) => ({ name: ma.name, maId });
// Einsätze au constat ouvert : pas d'Ist, pas de befund — konstatOffen dit « ouvert » pour une Schicht passée sans constat.
const ein = (ma, i, maId = ma.id) => ({ id: "e-" + (maId || "x") + "-" + i, date: "2026-10-0" + (i + 1) + "T06:00:00", name: ma.name, maId, von: "06:00", bis: "14:00", status: "bestaetigt", konstatOffen: true });
const welt = () => [ein(H1, 0), ein(H1, 1), ein(H2, 2), ein(SOLO, 3), ein(SOLO, 4), ein(SOLO, 5), ein(H1, 6, null)];
const args = () => ({ einsaetze: welt(), konfig: null, ist: {}, befund: null, monat: "2026-10", statusMap: null });

describe("AN — deux homonymes, chacun sa fiche", () => {
  it("konstat : chaque ligne compte SES Schichten ; la ligne sans fiche ne prend pas celles d'un homonyme", () => {
    setze(true);
    const je = F.konstatJeZeile({ ...args(), sd: sd() });
    const n1 = F.konstatDerZeile(je, sd(), zeile(H1)), n2 = F.konstatDerZeile(je, sd(), zeile(H2)), n0 = F.konstatDerZeile(je, sd(), zeile(H1, null));
    expect(konstatOffenJeName(args())["erfunden gleichname"]).toBe(4);   // AUS : les quatre sous un seul nom
    expect([n1, n2, n0]).toEqual([2, 1, 1]);
  });
  it("Prüfliste DATEV : la ligne de H2 (sans numéro) est refusée, celle de H1 (901) passe ; la ligne sans fiche n'est pas devinée", () => {
    setze(true);
    const pl = F.datevPrueflingeZeilen(sd(), [zeile(H1), zeile(H2), zeile(H1, null)]);
    const fehler = datevPnrPruefliste(pl, sd());
    expect(fehler.map((x) => x.maId)).toEqual([H2.id]);
    expect(pl.some((p) => typeof p === "string")).toBe(false);
  });
});

describe("AUS et monde sans homonyme — aujourd'hui", () => {
  it("AUS : le compteur est konstatOffenJeName, lu par le nom ; la Prüfliste reçoit les noms", () => {
    setze(false);
    const je = F.konstatJeZeile({ ...args(), sd: sd() });
    expect(JSON.stringify(je)).toBe(JSON.stringify(konstatOffenJeName(args())));
    for (const A of [zeile(H1), zeile(H2), zeile(H1, null), zeile(SOLO)]) expect(F.konstatDerZeile(je, sd(), A)).toBe(je[A.name.toLowerCase()] || 0);
    const rows = [zeile(H1), zeile(H2), zeile(SOLO)];
    expect(F.datevPrueflingeZeilen(sd(), rows)).toEqual(rows.map((A) => A.name));
  });
  it("AN, nom non partagé : AN = AUS", () => {
    const vu = {};
    for (const an of [false, true]) { setze(an); const je = F.konstatJeZeile({ ...args(), sd: sd() });
      vu[an] = [F.konstatDerZeile(je, sd(), zeile(SOLO)), JSON.stringify(F.datevPrueflingeZeilen(sd(), [zeile(SOLO)]))]; }
    expect(vu[true]).toEqual(vu[false]);
    expect(vu[true][0]).toBe(konstatOffenJeName(args())["erfunden solo"] || 0);
  });
});

describe("LohnBereich et les boutons Sammel lisent la ligne", () => {
  const lb = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
  const sf = readFileSync(new URL("../../modules/lohn/components/SammelFreigabeKnopf.jsx", import.meta.url), "utf8");
  const sr = readFileSync(new URL("../../modules/lohn/components/SammelRuecknahmeKnopf.jsx", import.meta.url), "utf8");
  it("konstat, Prüfliste DATEV, Sammel : par la ligne A", () => {
    expect(lb).not.toContain("konstatJeName[namensSchluessel(");
    expect(lb).toContain("konstatOffen={konstatDerZeile(konstatJeName, sd, A)}");
    expect(lb).toContain("datevPnrPruefliste(datevPrueflingeZeilen(sd, auswahl.rows), sd)");
    expect(sf).toContain("mitarbeiterId: maIdVon(A.name, A)");
    expect(sr).toContain("mitarbeiterId: maIdVon(A.name, A)");
    expect(sf + sr).not.toContain("maIdVon(A.name)");
  });
});
