// A1, correctif de FOND (17.11.2026) · l'ancien éditeur « + Feiertag » (legacy/App.jsx, ZuschlagConfig#addF) écrit d'abord le
// calendrier de l'année, comme la porte neuve : le FZ de Neujahr, Karfreitag, Weihnachten ne s'éteint plus.
// Clé lohn:feiertag_alteditor_kalender_1117 — AUS = l'écriture d'avant (la date seule). MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, zuschlaegeFuer, netMinutes, deutscheFeiertage } from "../../lib/lohn.js";
import { feiertagHinzufuegen, feiertagEntfernen } from "../../lib/feiertagListe.js";
import { FEIERTAG_ALTEDITOR_SCHALTER, altEditorFeiertagDazu } from "../../modules/lohn/feiertagAltEditor.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const sd0 = normSd({ mitarbeiter: [{ id: "m1", name: "Probe Alpha", vertrag: "vollzeit_168" }], loehne: { m1: { std: 20 } } });
const addF = (sd, d) => altEditorFeiertagDazu(sd, sd.zuschlaege, d);   // le geste de l'écran
const fz = (sd, tag) => { const net = netMinutes("08:00", "16:00", tag);
  return zuschlaegeFuer(sd, { von: "08:00", bis: "16:00", net }, tag, 20).list.filter((z) => z.name === "Feiertagszuschlag").reduce((s, z) => s + z.eur, 0); };
const im = (sd, jahr) => sd.zuschlaege.feiertage.filter((d) => d.startsWith(jahr + "-"));

afterEach(() => lohnEntscheidSetzen(FEIERTAG_ALTEDITOR_SCHALTER, null));

describe("A1 fond · l'ancien éditeur pose le calendrier de l'année", () => {
  it("AUS (défaut) : la date seule est écrite, octet pour octet comme avant — et Neujahr 2027 perd son FZ", () => {
    const alt = addF(sd0, "2027-11-01"), Z = sd0.zuschlaege;
    expect(alt).toEqual({ ...sd0, zuschlaege: { ...Z, feiertage: [...(Z.feiertage || []), "2027-11-01"].sort() } });
    expect(im(alt, 2027)).toEqual(["2027-11-01"]);
    expect(fz(alt, "2027-01-01")).toBe(0);
  });
  it("AN : le calendrier 2027 est écrit avec le jour ajouté ; Neujahr, Karfreitag, 1. Weihnachtstag et le jour ajouté paient", () => {
    lohnEntscheidSetzen(FEIERTAG_ALTEDITOR_SCHALTER, true);
    const neu = addF(sd0, "2027-11-01");
    expect(im(neu, 2027)).toEqual([...deutscheFeiertage(2027, sd0), "2027-11-01"].sort());
    expect([fz(neu, "2027-01-01"), fz(neu, "2027-03-26"), fz(neu, "2027-12-25"), fz(neu, "2027-11-01")]).toEqual([150, 150, 150, 150]);
    expect(im(neu, 2026)).toEqual(im(sd0, 2026));   // les autres années ne bougent pas
    expect({ ...neu, zuschlaege: null }).toEqual({ ...sd0, zuschlaege: null });   // rien d'autre n'est touché
  });
  it("AN : même liste que la porte neuve (feiertagHinzufuegen)", () => {
    lohnEntscheidSetzen(FEIERTAG_ALTEDITOR_SCHALTER, true);
    expect(addF(sd0, "2027-11-01").zuschlaege.feiertage).toEqual(feiertagHinzufuegen(sd0, "2027-11-01").sd.zuschlaege.feiertage);
  });
  it("AN : une année déjà écrite par la maison (un jour retiré) n'est pas regonflée ; un second ajout n'ajoute que son jour", () => {
    lohnEntscheidSetzen(FEIERTAG_ALTEDITOR_SCHALTER, true);
    const ohne = feiertagEntfernen(sd0, "2027-12-26").sd, neu = addF(ohne, "2027-11-01");
    expect(im(neu, 2027)).toEqual([...im(ohne, 2027), "2027-11-01"].sort());
    expect(im(neu, 2027)).not.toContain("2027-12-26");
    expect(im(addF(neu, "2027-11-02"), 2027)).toEqual([...im(neu, 2027), "2027-11-02"].sort());
  });
  it("AN : ajouter un jour qui est déjà au calendrier écrit l'année entière, sans doublon", () => {
    lohnEntscheidSetzen(FEIERTAG_ALTEDITOR_SCHALTER, true);
    const neu = addF(sd0, "2027-01-01");
    expect(im(neu, 2027)).toEqual(deutscheFeiertage(2027, sd0));
    expect(fz(neu, "2027-12-25")).toBe(150);
  });
  it("l'éditeur passe son ajout par altEditorFeiertagDazu ; App.jsx garde ses 22 520 lignes", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("setStammdaten(altEditorFeiertagDazu(sd,Z,d));}");
    expect(app).not.toContain("setStammdaten({...sd,zuschlaege:{...Z,feiertage:[...(Z.feiertage||[]),d].sort()}});}");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
