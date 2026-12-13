// Z1 · F5b (13.12.2026) — scènes du groupe « qm » (module 10), données INVENTÉES, aucune personne réelle.
// Chaque entrée : { el } ou { rechne, daten, ueber } — voir f5b-szenen.js.
import { wirksamkeitBefund, mappeUrsacheBefund, kontrollRisikoBefund, koordAufgabenBefund, aufgabenReiheBefund } from "../../verhalten/qmZwilling.js";

const bst = (id) => ({ art: "baustelle", id, bezeichnung: id });
const nk = (id, ziel, titel, x = {}) => ({ id, erfasstAm: "2026-11-02T08:00:00Z", ziel, titel, herkunft: { art: "kontrolle" }, bewertung: { schwere: "mittel" }, sofortmassnahme: { text: "x" }, ursache: null, massnahmen: [], wirksamkeit: null, abschluss: null, ...x });
const m = (gemeldetAm) => [{ id: "M1", art: "korrektur", gemeldetAm }];
const W5 = ["Absperrung nicht geprüft", "Checkliste fehlte", "Neue Kolonne", "Einweisung zu kurz", "Kein Pate benannt"];
export const QM_NKS = [
  nk("NK-20261102-0001", bst("Baustelle Nord"), "Absperrung unvollständig", { massnahmen: m("2026-11-10T10:00:00Z"), wirksamkeit: { wirksam: true, am: "2026-11-20T10:00:00Z" }, ursache: { warum: W5, ergebnis: "Einweisung neuer Kolonnen ohne Checkliste" } }),
  nk("NK-20261205-0007", bst("Baustelle Nord"), "Absperrung unvollständig", { erfasstAm: "2026-12-05T07:30:00Z", bewertung: { schwere: "hoch" } }),
  nk("NK-20261103-0002", bst("Baustelle West an der Autobahnausfahrt"), "Warnleuchte defekt", { massnahmen: m("2026-11-12T10:00:00Z"), ursache: { warum: W5.slice(0, 2) } }),
  nk("NK-20261201-0005", bst("Baustelle West an der Autobahnausfahrt"), "Leitkegel fehlen", { erfasstAm: "2026-12-01T09:00:00Z" }),
  nk("NK-20261104-0003", bst("Baustelle Süd"), "Bericht ohne Unterschrift", { massnahmen: m("2026-11-15T10:00:00Z"), ursache: { warum: W5, ergebnis: "Bericht am Abend nicht vorgelegt" } }),
  nk("NK-20261106-0004", { art: "", id: "" }, "PSA nicht quittiert", { massnahmen: m("2026-11-18T10:00:00Z") }),
];
const glied = (stand, kurz) => ({ code: "abweichungen", stand, kurz });
export const QM_KETTEN = [
  { aNummer: "4711", baustelle: "Baustelle Nord", glieder: [glied("fehlt", "Wirksamkeit nicht geprüft")] },
  { aNummer: "5522", baustelle: "Baustelle West an der Autobahnausfahrt", glieder: [glied("fehlt", "Maßnahme fehlt")] },
  { aNummer: "6633", baustelle: "Baustelle Süd", glieder: [glied("vorhanden")] },
];
export const QM_FAELLE = [
  { id: "schicht_problem:s1", regel: "schicht_problem", schwere: "rot", text: "Schicht mit Problem", ursache: "Die Schicht ist als Problem gemeldet.", baustelle: "Baustelle Nord", frist: "2026-12-15", stunden: 16 },
  { id: "ln_fehlt:b2", regel: "ln_fehlt", schwere: "orange", text: "Leistungsnachweis fehlt", ursache: "Kein LN zur Schicht.", baustelle: "Baustelle West an der Autobahnausfahrt", frist: "2026-12-12" },
  { id: "kontrolle_offen:b3", regel: "kontrolle_offen", schwere: "orange", text: "Kontrolle zu vervollständigen", ursache: "Eine begonnene Kontrolle ist nicht abgeschlossen.", baustelle: "Baustelle Süd", frist: "2026-12-14" },
  { id: "einweisung_fehlt:s4", regel: "einweisung_fehlt", schwere: "rot", text: "Einweisung fehlt vor Schicht", ursache: "Die Schicht beginnt, ohne dass die Einweisung unterschrieben vorliegt.", baustelle: "Baustelle Nord", frist: "2026-12-14" },
];
const t = (id, titel, x = {}) => ({ id, titel, status: "zugewiesen", besitzerRolle: "einsatzleiter", deadline: "2026-12-16", ...x });
export const QM_TODOS = [
  t("t1", "LN nachfordern", { refTabelle: "entscheidungen", refId: "ln_fehlt:b9", baustelle: "Baustelle Ost" }),
  t("t2", "Problem der Schicht klären", { refTabelle: "entscheidungen", refId: "schicht_problem:s1", baustelle: "Baustelle Nord" }),
  t("t3", "Kontrolle abschließen", { refTabelle: "entscheidungen", refId: "kontrolle_offen:b3", baustelle: "Baustelle Süd", deadline: "2026-12-14" }),
  t("t4", "Schulungsplan 2027 entwerfen", { deadline: "2026-12-20" }),
  t("t5", "Ordner im Lager sortieren", { deadline: "2026-12-18", baustelle: "Lager Mitte" }),
];
const ABGLEICH = { "ln_fehlt:b9": "erledigt", "schicht_problem:s1": "offen", "kontrolle_offen:b3": "offen" };

export const SZENEN_QM = {
  abweichungen: [{ rechne: wirksamkeitBefund, daten: { nks: QM_NKS }, ueber: "Zwilling · Wirksamkeit" }, { rechne: wirksamkeitBefund, daten: { nks: [QM_NKS[4]] }, ueber: "Zwilling · Wirksamkeit" }],
  auditmappe: [{ rechne: mappeUrsacheBefund, daten: { ketten: QM_KETTEN, nks: QM_NKS }, ueber: "Zwilling · Ursache in der Kette" }],
  qmcockpit: [{ rechne: kontrollRisikoBefund, daten: { faelle: QM_FAELLE, nks: QM_NKS, oeffnen: () => {} }, ueber: "Zwilling · Kontrollen nach Risiko" }],
  ueberwachung: [{ rechne: kontrollRisikoBefund, daten: { faelle: QM_FAELLE, nks: null }, ueber: "Zwilling · Kontrollen nach Risiko" }, { rechne: kontrollRisikoBefund, daten: { faelle: [], nks: [] }, ueber: "Zwilling · Kontrollen nach Risiko" }],
  koord: [{ rechne: koordAufgabenBefund, daten: { faelle: QM_FAELLE, todos: QM_TODOS, abgleich: ABGLEICH, jetzt: "2026-12-13T16:30:00Z" }, ueber: "Zwilling · Aufgaben aus Abweichungen" }],
  todosall: [{ rechne: aufgabenReiheBefund, daten: { faelle: QM_FAELLE, todos: QM_TODOS, jetzt: "2026-12-13T16:30:00Z" }, ueber: "Zwilling · Aufgaben nach Wirkung" }],
};
