// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D14-004.
//  « L'Ist du projet compte toute Schicht planifiée sans borne de date
//  (futures comprises) — va dans le PDF client ». La doctrine du fichier le
//  dit pourtant (projekte/logic.js, correction 08.08) : « Le Ist d'un projet,
//  c'est ce qui a été LIVRÉ au client ». Une Schicht de la semaine prochaine
//  n'est pas livrée. `projektIst({ heute })` borne l'Ist au jour de Berlin et
//  range l'avenir à part (`vorschau`) ; les écrans et le PDF passent `heute`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { projektIst } from "../logic.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
// Lundi 02.11.2026 ; Schichten le lundi (passé) et le vendredi (futur au 04.11).
const woche = () => ({ tag: "02.11-08.11.26", monday: "2026-11-02T00:00:00.000Z", blocks: [{
  addr: "", rechnr: "", titles: ["Hbf Speyer", "", "", "", "", "", ""],
  days: [{ uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-1", status: "", pnr: "P-1", ...tagFelder },
    leerTag, leerTag, leerTag,
    { uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-1", status: "", pnr: "P-1", ...tagFelder },
    leerTag, leerTag],
  pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "Lili", abgerechnet: "", auto: "" }, leerPers, leerPers, leerPers,
    { funktion: "100 SI", gemeldet: "Lili", abgerechnet: "", auto: "" }, leerPers, leerPers] }],
  mat: [{ tag: 0, name: "ATWS", menge: 2, status: "", standort: "" }, { tag: 4, name: "ATWS", menge: 3, status: "", standort: "" }],
}] });
const projekt = { id: "pj1", titel: "Speyer", kunde: "DB InfraGO", pnr: "P-1", anrs: [], preise: { 100: 60 } };

describe("AUD-D14-004 · l'Ist s'arrête à aujourd'hui", () => {
  it("avec `heute`, la Schicht future sort de l'Ist et entre dans la Vorschau", () => {
    const ohne = projektIst({ weeks: [woche()], projekt });
    expect(ohne.schichten, "sans borne : comportement des bancs historiques").toBe(2);
    const ist = projektIst({ weeks: [woche()], projekt, heute: "2026-11-04" });
    expect(ist.schichten).toBe(1);
    expect(ist.gesamtStunden).toBe(7.5);
    expect(ist.verbraucht).toBe(450);
    expect(ist.material.ATWS, "le matériel du vendredi n'est pas sorti").toBe(2);
    expect(ist.vorschau).toMatchObject({ schichten: 1, stunden: 7.5, betrag: 450 });
  });
  it("les écrans et le PDF passent la borne du jour de Berlin", () => {
    const pb = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect((pb.match(/projektIst(?:Gemerkt)?\(\{.*heute:/g) || []).length).toBe(2);   // audit 11.11 : la liste passe par `projektIstGemerkt` (même calcul, même borne, retenu) — toujours DEUX appels, tous deux bornés
    expect(pb, "aucun appel sans la borne").not.toMatch(/projektIst(?:Gemerkt)?\(\{(?!.*heute:).*\}\)/);
    const bu = readFileSync(new URL("../../dokumentation/buecher/projekte.js", import.meta.url), "utf8");
    expect(bu).toMatch(/projektIst\(\{.*heute:/);
  });
});
