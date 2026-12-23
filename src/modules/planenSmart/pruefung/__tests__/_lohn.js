// Banc S6-PLANEN : un mois de paie INVENTÉ à la forme de berechneLohnMonat. Aucune personne ni montant réels.
import { offenImMonat } from "../../../abschluss/offen.js";
import { abschlussPruefung } from "../../../abschluss/logic.js";
import { befundKarte } from "../../../zeitbefund/leser.js";

const NAMEN = { ma1: "Adel Muster", ma2: "Stefan Beispiel", ma3: "Ion Muster", ma4: "Malik Beispiel" };
const e = (id, tag, baustelle, std, o = {}) => ({ id: `${id}-${tag}-${baustelle}`, date: tag, baustelle, kunde: o.kunde || "Musterbahn", von: "08:00", bis: "16:30", net: 480, weekTag: "KW52-2026", block: 1, tag: 2, durchgefuehrt: o.durch, L: { netMin: std * 60, von: "08:00", bis: "16:30", brutto: o.brutto ?? std * 20, ist: !!o.ist, zuschlaege: { list: o.uez ? [{ name: "Überstundenzuschlag", h: o.uez, eur: 1 }] : [], sum: 0 } } });
const zeile = (id, rows, o = {}) => ({ name: NAMEN[id], maId: id, netMin: rows.reduce((s, x) => s + x.L.netMin, 0), brutto: rows.reduce((s, x) => s + x.L.brutto, 0), zuschlagSum: 0, ohneSatz: o.ohneSatz || 0, rows });
export const SD = { mitarbeiter: Object.entries(NAMEN).map(([id, name]) => ({ id, name, vertrag: "Vollzeit" })) };
export function mon(monat = "2026-12") {
  const t = (d) => `${monat}-${d}`;
  const res = { monat, rows: [
    zeile("ma1", [e("ma1", t("03"), "Hanau", 8, { durch: false }), e("ma1", t("04"), "Hanau", 8, { durch: true, ist: true }), e("ma1", t("05"), "Hanau", 6, { durch: true, ist: true })]),
    zeile("ma2", [e("ma2", t("03"), "Hanau", 10, { durch: true, ist: true, uez: 2 }), e("ma2", t("10"), "Kandel", 8, { durch: true, kunde: "Beispielnetz" })]),
    zeile("ma3", [e("ma3", t("10"), "Kandel", 8, { durch: true, brutto: 0, kunde: "Beispielnetz" })], { ohneSatz: 1 }),
    zeile("ma4", [e("ma4", t("11"), "Kandel", 8, { durch: true, kunde: "Beispielnetz" })]),
  ] };
  const statusMap = new Map(res.rows.flatMap((r) => r.rows.map((x) => [x.id, { st: ["ma2", "ma4"].includes(r.maId) && x.baustelle === "Kandel" ? "offen" : "bestaetigt" }])));
  return { res, statusMap };
}
export function monate() {
  const jetzt = mon("2026-12"), vor = mon("2026-11");
  return { ...jetzt, statusMap: new Map([...jetzt.statusMap, ...vor.statusMap]), vormonate: [{ monat: "2026-11", res: vor.res }], vorschuesse: [{ id: "v1", typ: "vorschuss", name: "Malik Beispiel", mitarbeiterId: "ma4", status: "genehmigt", betrag: 123 }], kraftstoff: [{ maId: "ma2", maName: "Stefan Beispiel", betrag: 45 }] };
}
/** Les listes ouvertes et la clôture d'un mois, par les VRAIES fonctions : l'Ist d'Adel du 03 manque ; avec `mehr`, le 04 d'Adel est gemeldet mais non tranché et une Schicht non confirmée, sans heures payées, attend Malik. */
export function abschlussWelt({ mehr = false, gelesen = true, jetztMs = Date.parse("2026-12-27T12:00:00+01:00") } = {}) {
  const M = monate(), alle = [M.res, M.vormonate[0].res].flatMap((r) => r.rows.flatMap((z) => z.rows.map((x) => ({ ...x, name: z.name, maId: z.maId, date: new Date(+x.date.slice(0, 4), +x.date.slice(5, 7) - 1, +x.date.slice(8), 12), wirk: { zaehlt: true } }))));
  const statusMap = new Map(M.statusMap), ist = Object.fromEntries(alle.filter((e) => !(e.maId === "ma1" && e.date.getDate() === 3)).map((e) => [e.id, { von: e.von, bis: e.bis, st: "ok" }]));
  if (mehr) {
    alle.push({ id: "offen-1", name: NAMEN.ma4, maId: "ma4", date: new Date(2026, 11, 18, 12), von: "08:00", bis: "16:30", baustelle: "Kandel", kunde: "Beispielnetz", weekTag: "KW51-2026", block: 1, tag: 4, wirk: { zaehlt: false }, unbestaetigt: true });
    alle.push({ id: "nein-1", name: NAMEN.ma2, maId: "ma2", date: new Date(2026, 11, 19, 12), von: "08:00", bis: "16:30", baustelle: "Kandel", kunde: "Beispielnetz", weekTag: "KW51-2026", block: 1, tag: 5, wirk: { zaehlt: false }, unbestaetigt: true });
    statusMap.set("nein-1", { st: "abgelehnt" }); for (const id of ["offen-1", "nein-1"]) ist[id] = { von: "08:00", bis: "16:30", st: "ok" };
    const x = alle.find((e) => e.maId === "ma1" && e.date.getMonth() === 11 && e.date.getDate() === 4); ist[x.id] = { von: "08:00", bis: "15:00", st: "offen" };
  }
  const offenIm = (monat) => offenImMonat({ einsaetze: alle, monat, statusMap: gelesen ? statusMap : null, ist: gelesen ? ist : null, befund: gelesen ? befundKarte({ ist }) : null, jetztMs });
  return { offenIm, pruefung: abschlussPruefung({ einsaetze: alle, statusMap, monat: "2026-12", offeneIstZeiten: (offenIm("2026-12").istOffen || []).length, lohnBlocker: 3 }) };
}
