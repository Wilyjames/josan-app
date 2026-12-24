// COORD4, 24.12.2026 : « Fristen, die eine Kette brauchen » — une ligne par objet, la plus proche d'abord, aucune Frist perdue.
import { createElement } from "react";
import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { erneuerungVorschlaege, erneuerungVorschlaegeFuer, fristGruppen } from "../erneuerung.js";
import Bild from "../../../modules/ketten/components/ErneuerungVorschlaege.jsx";
const s = (id) => ({ id, sid: id }), JETZT = "2026-12-20T08:00:00Z";
const WELT = { nachweisLaeuftAb: [
  { id: "1", title: "Aufenthaltstitel", person: "Anna Muster", frist: "2026-12-30", betroffen: [s("a"), s("b")] },
  { id: "2", title: "Bahnarzt-Untersuchung", medizinisch: true, person: "Anna Muster", frist: "2026-12-24", betroffen: [s("b"), s("c")] },
  { id: "3", title: "Aufenthaltstitel", person: "Bert Probe", frist: "2026-12-22" }, { id: "4", title: "Erste Hilfe", person: "", frist: "", betroffen: [s("d")] }],
fahrzeugTuevLaeuftAb: [{ id: "f", name: "XX-UE 1", frist: "2026-12-21" }], fuehrerscheinLaeuftAb: [{ id: "x", name: "Anna Muster", person: "Anna Muster", frist: "2027-01-05" }] };
const alle = erneuerungVorschlaege(WELT, { jetzt: JETZT }), bild = (drole) => renderToStaticMarkup(createElement(Bild, { drole, vorschlaege: erneuerungVorschlaegeFuer(drole, alle, { darfOeffnen: true }) }));
test("eine Zeile je Person, Fahrzeug oder Sache, die nächste Frist zuerst, keine verloren", () => {
  const g = fristGruppen(alle);
  expect(g.map((x) => [x.name, x.frist, x.fristen.length, x.schichten])).toEqual([["XX-UE 1", "2026-12-21", 1, 0], ["Bert Probe", "2026-12-22", 1, 0], ["Anna Muster", "2026-12-24", 3, 3], ["Erste Hilfe", null, 1, 1]]);
  expect(g.flatMap((x) => x.fristen.map((v) => v.id)).sort()).toEqual(alle.map((v) => v.id).sort()); expect(fristGruppen(null)).toEqual([]);
});
test("dieselbe Schicht zählt für zwei Papiere einer Person einmal", () => {
  const t = (id) => ({ id, sid: "s1", tag: "2026-12-28", baustelle: "Ort" }), n = (id) => ({ id, title: id, person: "Anna Muster", frist: "2026-12-30", betroffen: [t(`${id}-x`)] });
  expect(fristGruppen(erneuerungVorschlaege({ nachweisLaeuftAb: [n("1"), n("2")] }, { jetzt: JETZT }))[0].schichten).toBe(1);
});
test("jede Frist behält ihre eigenen Ketten; die Zahl nennt Zeilen und Fristen", () => {
  const h = bild("chefin"); expect(h).toContain("4 Zeilen · 6 Fristen"); expect(h.match(/data-anker="lage\.fristkette"/g)).toHaveLength(6);
  expect(h.match(/data-anker="lage\.fristkette\.vorschlag"/g)).toHaveLength(alle.reduce((n, v) => n + v.vorschlaege.length, 0)); expect(h).toContain("Bahnarzt-Untersuchung");
});
test("ohne das Recht steht der Name der medizinischen Untersuchung nicht neben der Person", () => { const h = bild("einsatzleiter"); expect(h).toContain("Anna Muster"); expect(h).toContain("Pflichtnachweis"); expect(h).not.toContain("Bahnarzt"); });
