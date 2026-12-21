// ============================================================
//  22.11.2026 · M3.w11d, LOT PAIE — lohn:gruppe_maid_1122 : LE SIGNAL « Nicht zugeordnet ».
//  Sous AN, ce que la clé ne range à AUCUNE fiche (sans maId, nom partagé) n'est ni payé ni retenu :
//  les Anträge (`kategorienOffeneAntraege`), les retenues (`res.abzuegeOffen`), les Schichten
//  (`doppelzeilenUngeklaert`). Le Lohn-Monat le DIT. AUS : rien ne s'affiche (rendu vide, à l'octet).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { DOPPELZEILE_SCHALTER } from "../../modules/lohn/doppelzeile.js";
import { lohnUngeklaert } from "../../modules/lohn/lohnUngeklaert.js";
import LohnUngeklaertSignal from "../../modules/lohn/components/LohnUngeklaertSignal.jsx";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo" };
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true); };   // la Doppelzeile (C2) allumée : seule la clé gruppe_maid décide
afterEach(() => { schalter.an = {}; lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, null); });
const sd = () => normSd({ mitarbeiter: [H1, H2, SOLO] });
const ANTRAEGE = [
  { id: "a1", typ: "urlaub", status: "genehmigt", name: H1.name, von: "2026-11-09", bis: "2026-11-10" },             // sans maId, nom partagé
  { id: "a2", typ: "urlaub", status: "genehmigt", name: H1.name, maId: H2.id, von: "2026-11-11", bis: "2026-11-11" }, // a sa fiche
  { id: "a3", typ: "krank", status: "genehmigt", name: SOLO.name, von: "2026-11-12", bis: "2026-11-12" },             // nom non partagé
];
const EINSAETZE = [
  { id: "ERF-1_0_0_0", name: H1.name, date: new Date("2026-11-02T08:00:00Z"), maId: "", bauStatus: "Erfolgreich" },
  { id: "ERF-1_0_0_1", name: H1.name, date: new Date("2026-11-02T08:00:00Z"), maId: H1.id, bauStatus: "Erfolgreich" },
];
const RES = { rows: [], abzuegeOffen: [{ name: H1.name, maId: null, betrag: 50, bezeichnung: "Vorschuss" }] };
const props = () => ({ sd: sd(), monat: "2026-11", antraege: ANTRAEGE, einsaetze: EINSAETZE, res: RES, konfig: { nurBestaetigt: false }, statusMap: null });

describe("AN — le Lohn-Monat dit ce qui n'est à personne", () => {
  it("la liste : l'Antrag sans maId (une fois), la retenue, la Schicht", () => {
    setze(true);
    const u = lohnUngeklaert(props());
    expect(u.antraege.map((a) => a.id)).toEqual(["a1"]);
    expect(u.abzuege.length).toBe(1);
    expect(u.schichten.map((e) => e.id)).toEqual(["ERF-1_0_0_0"]);
  });
  it("le signal s'affiche, dit le motif, et qu'on ne paie ni ne retient", () => {
    setze(true);
    const html = renderToStaticMarkup(<LohnUngeklaertSignal {...props()} />);
    expect(html).toContain("Nicht zugeordnet — gleicher Name, ohne Mitarbeiter-ID");
    expect(html).toContain("weder bezahlt noch abgezogen");
    expect(html).toContain("2026-11-09");
    expect(html).toContain("50,00 €");
    expect(html).toContain('data-testid="lohn-ungeklaert"');
  });
  it("rien d'ouvert : rien ne s'affiche", () => {
    setze(true);
    expect(renderToStaticMarkup(<LohnUngeklaertSignal {...props()} antraege={[]} einsaetze={[]} res={{ rows: [] }} />)).toBe("");
  });
});

describe("AN — w11d3 : la retenue AVEC maId sans ligne du mois n'est pas « ohne Mitarbeiter-ID »", () => {
  const MIT_ID = { rows: [], abzuegeOffen: [{ name: H2.name, maId: H2.id, betrag: 30, bezeichnung: "Vorschuss", grund: "keine Lohnzeile im Monat" }] };
  it("la liste la range à part", () => {
    setze(true);
    const u = lohnUngeklaert({ ...props(), res: MIT_ID });
    expect(u.abzuege.length).toBe(0);
    expect(u.abzuegeOhneZeile.length).toBe(1);
  });
  it("seule : le titre « ohne Mitarbeiter-ID » ne s'affiche pas, la sous-liste « Abzug ohne Lohnzeile im Monat » oui", () => {
    setze(true);
    const html = renderToStaticMarkup(<LohnUngeklaertSignal {...props()} antraege={[]} einsaetze={[]} res={MIT_ID} />);
    expect(html).not.toContain("ohne Mitarbeiter-ID");
    expect(html).toContain("Abzug ohne Lohnzeile im Monat");
    expect(html).toContain("weder bezahlt noch abgezogen");
    expect(html).toContain("30,00 €");
  });
  it("avec l'autre : chacune sous SON titre", () => {
    setze(true);
    const html = renderToStaticMarkup(<LohnUngeklaertSignal {...props()} res={{ rows: [], abzuegeOffen: [...RES.abzuegeOffen, ...MIT_ID.abzuegeOffen] }} />);
    const ohneId = html.indexOf("ohne Mitarbeiter-ID"), ohneZeile = html.indexOf("Abzug ohne Lohnzeile im Monat");
    expect(ohneId).toBeGreaterThan(-1); expect(ohneZeile).toBeGreaterThan(ohneId);
    expect(html.slice(ohneId, ohneZeile)).toContain("50,00 €"); expect(html.slice(ohneId, ohneZeile)).not.toContain("30,00 €");
    expect(html.slice(ohneZeile)).toContain("30,00 €");
  });
});

describe("AUS — rien, à l'octet", () => {
  it("liste nulle, rendu vide", () => {
    setze(false);
    expect(lohnUngeklaert(props())).toBe(null);
    expect(renderToStaticMarkup(<LohnUngeklaertSignal {...props()} />)).toBe("");
  });
});

//  rot-g 10.12 (PIN) : 2807 → 2840. Les 33 lignes de plus viennent de gros-1 (1304bed6b9, 08.12, constats de l'audit
//  gros-1 sous read_from["stamm:fix_gros1_1208"]), ajout délibéré qui ne touche ni la ligne du signal ni son import.
//  Le signal, lui, reste posé à la place d'une ligne (aucun commit depuis 3efcec9684 n'insère de ligne pour lui).
describe("LohnBereich : le signal posé dans le Lohn-Monat (ligne remplacée, 2807 lignes ; 2840 depuis gros-1 1304bed6b9)", () => {
  const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
  it("monté avec les données du mois, sans ligne insérée", () => {
    expect(src).toContain("<LohnUngeklaertSignal sd={sd} monat={mk} antraege={antraegeQ.data} einsaetze={einsaetze} res={resA} konfig={konfig} statusMap={statusMap} />");
    expect(src).toContain('import LohnUngeklaertSignal from "./LohnUngeklaertSignal.jsx";');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
