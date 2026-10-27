// ============================================================
//  R34 · 27.10.2026 — DIE SPALTE IST DER CHECKLISTE WIRD GEFÜLLT.
//  Vorher übergab kein Schirm den bestätigten Verbrauch an checklisteEntwurf:
//  IST blieb auf Schirm und PDF IMMER leer, auch wenn der Verbrauch im
//  Material-Modul bestätigt war. `verbrauchIndexFuer` baut den Index mit den
//  Funktionen des Moduls (planBedarf → schichtBilanz → istJeArtikel).
//  Fixture: die Wochen des Bancs u3 (erfundene Daten).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../woche.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, verbrauchIndexFuer } from "../checkliste.js";

const NAME = "Musterstrecke Nord";
const KUNDE = "Muster Infra AG";
const ANR = "A-MUSTER-1";
const FREMDFIRMA = "Fremdbau Muster GmbH";
const LEUTE = [
  { name: "Anna Muster", funktion: "150 SA", zweit: "" },
  { name: "Bodo Muster", funktion: "200 ARB", zweit: "250 BAE" },
  { name: "Cem Muster", funktion: "200 ARB", zweit: "" },
];
const EIGENTUM = { massnahme: "fremd", material: "fremd", personal: "josan", firma: FREMDFIRMA };

function person(p, tage) {
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of tage) perDay[d] = { gemeldet: p.name, funktion: p.funktion, zweitfunktion: p.zweit };
  return { perDay };
}
function woche(tag, monday, tage, mat = []) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of tage) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR,
      ap: "Muster Ansprech · 0000 000000", z: { eigentum: EIGENTUM, sipla: "SIPLA-MUSTER-7" } };
  }
  b.pers = LEUTE.map((p) => person(p, tage));
  b.mat = mat;
  return { tag, monday, blocks: [b] };
}
const WEEKS = [
  woche("03.08-09.08.26", new Date(2026, 7, 3).toISOString(), [0, 1, 2], [
    { tag: 0, name: "FA Fremdbau 600", menge: "600", einheit: "m" },
    { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
  ]),
  woche("10.08-16.08.26", new Date(2026, 7, 10).toISOString(), [0, 1, 2, 3, 4]),
  woche("24.08-30.08.26", new Date(2026, 7, 24).toISOString(), [0, 1]),
];


const INVENTAR = [{ id: "std-sh2-scheibe", name: "SH2 Scheibe", einheit: "Stk" }];
const verbrauchAm = (tag, menge, baustelle = NAME, extra = {}) => ({ id: "v-" + tag + menge, artikelId: "std-sh2-scheibe",
  name: "SH2 Scheibe", menge, einheit: "Stk", schicht: { sid: null, baustelle, tag }, storniert: false,
  ts: tag + "T15:00:00.000Z", ...extra });
const bund = () => postfachDerGruppe(WEEKS, checklisteGrappen({ weeks: WEEKS })[0]);
const istZeile = (e) => [...(e.tabellen.a4 || []), ...(e.tabellen.b4 || [])].find((z) => /SH2/i.test(z.material || ""));

describe("R34 · IST aus dem bestätigten Verbrauch", () => {
  it("ohne Verbrauch bleibt IST leer und steht unter „zu ergänzen“", () => {
    const b = bund();
    const e = checklisteEntwurf(b, { verbrauchIndex: verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR }) });
    expect(istZeile(e).ist).toBeNull();
    expect(e.zuErgaenzen.some((o) => o.feld === "ist")).toBe(true);
  });
  it("bestätigter Verbrauch am Plantag der Baustelle → IST „6 Stk“", () => {
    const b = bund();
    const idx = verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR, verbrauch: [verbrauchAm("2026-08-04", 6)] });
    expect(istZeile(checklisteEntwurf(b, { verbrauchIndex: idx })).ist).toBe("6 Stk");
  });
  it("Verbrauch an zwei Tagen der Grappe wird addiert; fremde Baustelle und stornierter Eintrag zählen nicht", () => {
    const b = bund();
    const idx = verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR, verbrauch: [
      verbrauchAm("2026-08-04", 4), verbrauchAm("2026-08-03", 2),
      verbrauchAm("2026-08-04", 9, "Andere Baustelle Süd"),
      verbrauchAm("2026-08-04", 7, NAME, { id: "v-storno", storniert: true }),
    ] });
    expect(istZeile(checklisteEntwurf(b, { verbrauchIndex: idx })).ist).toBe("6 Stk");
  });
  it("die Schirme übergeben den Index (PhaseC und Checkliste)", () => {
    const phasec = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    expect((phasec.match(/verbrauchIndex: matQuelle \? verbrauchIndexFuer\(bund, weeks, matQuelle\)/g) || []).length).toBe(2);
    expect(phasec).toContain("material={matQuelle}");
    const ckl = readFileSync("src/modules/projekte/components/Checkliste.jsx", "utf8");
    expect(ckl).toContain("verbrauchIndex: material ? verbrauchIndexFuer(bund, weeks, material) : null");
  });
});
