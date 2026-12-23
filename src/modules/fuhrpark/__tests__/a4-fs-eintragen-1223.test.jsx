// A4 23.12 (décision COORD4 16:03) — sans permis enregistré : le refus reste, la phrase dit qui l'enregistre, et le bouton est là pour qui a le droit.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import FsEintragen from "../components/FsEintragen1223.jsx";
import { fuehrerscheinSperre, fuehrerscheinSperreHinweis, fuehrerscheinStatus, fuehrerscheinSperrText } from "../logic.js";
import { fuehrerscheinPruefen } from "../../fahrgemeinschaft/logic.js";

const zeig = (x) => renderToStaticMarkup(<FsEintragen fp={{ fuehrerscheinSetzen: vi.fn() }} maId="m-1" name="Anna Übung" {...x} />);
describe("Führerschein nicht eingetragen", () => {
  it("le refus reste, et dit qui peut l'enregistrer et où", () => {
    const st = fuehrerscheinStatus(undefined); expect(st.fahrbereit).toBe(false);
    const sp = fuehrerscheinSperre(st);
    for (const t of [sp.hinweis, fuehrerscheinSperrText(undefined, "Anna Übung")]) expect(t).toMatch(/Fuhrpark oder Geschäftsführung .*„Führerscheine“/);
    expect(fuehrerscheinSperreHinweis(sp, true)).toMatch(/Melde dich beim Fuhrpark/);
    expect(() => fuehrerscheinPruefen("m-1", {}, "2026-12-23")).toThrow(/nicht eingetragen.*Fuhrpark oder Geschäftsführung/);
    expect(() => fuehrerscheinPruefen("m-1", {}, "2026-12-23")).not.toThrow(/Wortlaut/);
  });
  it("le bouton : seulement avec le droit, jamais sans personne", () => {
    for (const r of ["fuhrpark", "chefin", "master"]) expect(zeig({ drole: r })).toContain("Führerschein eintragen: Anna Übung");
    for (const r of ["einsatzleiter", "teamleiter", "mitarbeiter", ""]) expect(zeig({ drole: r })).toBe("");
    expect(zeig({ drole: "fuhrpark", maId: null })).toBe("");
  });
  it("le périmé garde sa phrase et n'a pas ce bouton", () => {
    expect(fuehrerscheinSperre(fuehrerscheinStatus({ nummer: "1", gueltigBis: "2020-01-01" })).art).toBe("abgelaufen");
    for (const f of ["components/FahrzeugProtokollSheet.jsx", "josanSheet.jsx"]) expect(readFileSync(`src/modules/fuhrpark/${f}`, "utf8")).toMatch(/sp\.art === "fehlt" && !selbst && fsRolle && <FsEintragen1223/);
  });
});
