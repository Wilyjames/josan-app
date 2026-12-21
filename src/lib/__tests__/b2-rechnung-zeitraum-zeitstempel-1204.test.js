// ============================================================
//  M10-B2 (04.12) · CIRCUIT RECHNUNGEN — LE LEISTUNGSZEITRAUM IMPORTÉ NE
//  RECULE PLUS D'UN JOUR À BERLIN.
//
//  L'import du Rechnungsausgang (excel.js parseRegister) range la période
//  comme `z.von.toISOString()` d'un minuit LOCAL : à Berlin, le 11.08.2026
//  devient « 2026-08-10T22:00:00.000Z ». `zuDatum` (derrière tagStart /
//  tagEnde) gardait les dix premiers caractères : toute la période glissait
//  d'un jour vers l'arrière. Mesuré : une facture du 11.08 pour un Einsatz du
//  11.08 donnait Erlös 0 et « offen » à Berlin, 900 € et « vorschlag » en UTC.
//  Règle du module (monatDatum) : un jour seul se lit LOCAL, un horodatage
//  complet garde son instant.
//  Le banc doit passer sous TZ=UTC ET TZ=Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { it, expect } from "vitest";
import { parseZeitraum } from "../excel.js";
import { buildGeld } from "../geld.js";
import { emptyBlock } from "../woche.js";
import { mitStandardStammdaten } from "../stammdaten.js";
import { tagStart, tagEnde, isoDay } from "../dates.js";
import { rechnungAbgleich } from "../../modules/ln/rechnung.js";

function welt() {
  const b = emptyBlock();
  b.titles[1] = "BAU-001";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-100" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  const week = { tag: "10.08-16.08.26", monday: new Date(2026, 7, 10).toISOString(), blocks: [b] };
  const data = { stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }), weeks: [week] };
  // la ligne telle que parseRegister la range (excel.js : z.von.toISOString())
  const z = parseZeitraum("11.08.2026");
  const row = { nr: "26001", anr: "A-100", von: z.von.toISOString(), bis: z.bis.toISOString(), netto: 900, brutto: 1071, eingNetto: 900, offen: 0, status: "bez.", baustelle: "BAU-001", kunde: "InfraGo" };
  return { week, data, rechnreg: { rows: [row] }, row };
}

it("tagStart/tagEnde d'un horodatage rangé par l'import = le jour LOCAL saisi (11.08)", () => {
  const { row } = welt();
  expect(isoDay(tagStart(row.von))).toBe("2026-08-11");
  expect(isoDay(tagEnde(row.bis))).toBe("2026-08-11");
});

it("buildGeld : la facture du 11.08 crédite l'Einsatz du 11.08 (Erlös 900, rien d'unmatched)", () => {
  const { data, rechnreg } = welt();
  const g = buildGeld(data, null, { rechnreg, nurErloes: true });
  expect(Object.values(g.erloes).reduce((s, x) => s + x, 0)).toBe(900);
  expect(g.unmatched.map((u) => u.nr)).toEqual([]);
});

it("rechnungAbgleich : la facture est proposée (vorschlag), pas « offen »", () => {
  const { week, rechnreg } = welt();
  expect(rechnungAbgleich(week, rechnreg, {}, null, null).eintraege.map((e) => e.klasse)).toEqual(["vorschlag"]);
});

it("témoins inchangés : un jour seul se lit LOCAL ; minuit UTC d'une cellule date Excel = même jour", () => {
  expect(isoDay(tagStart("2026-08-11"))).toBe("2026-08-11");
  expect(isoDay(tagEnde("2026-08-11"))).toBe("2026-08-11");
  expect(isoDay(tagStart("2026-08-11T00:00:00.000Z"))).toBe("2026-08-11");
});
