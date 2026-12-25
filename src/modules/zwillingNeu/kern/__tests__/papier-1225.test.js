// A6, 25.12.2026 : « Abgelaufen: Erste Hilfe » trug die Nummer des Aufenthaltstitels derselben Person ; « Neues Datum eintragen » schrieb das falsche Papier.
import { describe, expect, it } from "vitest";
import { nachweisFall, papierVorn } from "../nachweisZeile.js";
import { dingVon } from "../../../../components/loesen/dingVon.js";

const f = (id, papier) => ({ ids: [id], papier }), TITEL = f("nachweis_laeuft_ab:dokument:person-7:t1", "Aufenthaltstitel"), HILFE = f("nachweis_laeuft_ab:7|madokument|eh-7", "Erste Hilfe"), x = { titel: "Abgelaufen: Erste Hilfe", objekt: "dokument:eh-7" };
describe("ein Fall und sein Papier", () => {
  it("dasselbe Dokument ; ein anderes derselben Person nie ; ohne Namen wie bisher", () => {
    expect(papierVorn([TITEL, HILFE], x)).toEqual([HILFE]); expect(papierVorn([TITEL], x)).toEqual([]); expect(papierVorn([f("a:1", "Erste Hilfe"), TITEL], x)).toHaveLength(1);
    expect(papierVorn([TITEL], { titel: "Ort: Aufenthaltstitel fehlt" })).toEqual([TITEL]); expect(papierVorn([f("a:1", "")], x)).toHaveLength(1); expect(papierVorn([TITEL], { titel: "Abgelaufen: Ein Nachweis" })).toEqual([TITEL]);
  });
  it("ohne Meldung nennt der Fall sein Dokument selbst : der Knopf wirkt genau darauf", () => {
    expect(dingVon({ regel: "nachweis_laeuft_ab", ids: ["nachweis-abgelaufen"], was: "Abgelaufen: Erste Hilfe", anzahl: 1, objekte: ["dokument:eh-7", "schicht:0-4"] })).toMatchObject({ ursache: "nachweis", dinge: [{ id: "dokument:eh-7" }] });
  });
  it("« und 1 mehr » nur für denselben Nachweis auf derselben Baustelle", () => {
    const p = (name, nachweis, baustelle) => ({ name, nachweis, baustelle }), wer = (l) => nachweisFall({ titel: "Ort: SiPo fehlt", person: "Ida", personen: l }, "pflicht_vor_einsatz").wer;
    expect(wer([p("Ida", "SiPo", "Ort"), p("Max", "SiPo", "Dort"), p("Eva", "Erdung", "Ort")])).toBe("Ida"); expect(wer([p("Ida", "SiPo", "Ort"), p("Max", "SiPo", "Ort")])).toBe("Ida und 1 mehr");
  });
});
