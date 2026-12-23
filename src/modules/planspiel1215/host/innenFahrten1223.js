// ============================================================
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — LES TRAJETS DE CHAQUE VÉHICULE, par la règle de l'écran « Fahrten je Fahrzeug »
//  (fuhrpark/logic.js#fahrtenJeFahrzeug : la case Auto du Wochenplan et les Tankanfragen autorisées). LECTURE SEULE.
//  LE DROIT : cet écran (fzfahrten). Sans lui { zu: true }, et rien n'est demandé.
//  SORT D'ICI : véhicule, jour, personne, Baustelle, kilomètres. Jamais une adresse, un montant ni un Grund.
// ============================================================
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { serverZu } from "./serverSicht1223.js";

export const FAHRTEN_ANSICHT = "fzfahrten";
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? "").trim();
const PORTE = {
  uebersicht: async () => (await import("../../fuhrpark/repository.js")).fuhrparkRepository.uebersicht(),
  leitstand: async () => (await import("../../kraftstoff/repository.js")).kraftstoffRepository.leitstand(),
  rechnen: async () => (await import("../../fuhrpark/logic.js")).fahrtenJeFahrzeug,
};
const oder = (f) => Promise.resolve().then(f).then((v) => v ?? null, () => null);
/** Une demande sans ses textes privés : ce que la règle lit pour compter, le nom de la Baustelle pour lieu. */
const ohnePrivates = (a) => ({ ...a, startAdresse: null, zielAdresse: null, besonderheitGrund: null, umwege: L(a.umwege).map((u) => ({ km: u && u.km })) });

/** { zu: true } sans l'écran ; { tank, wagen: [{ id, fahrten: [{ tag, wer, ort, km, tank }] }] } ; null : le parc ou les semaines ne sont pas lus. `tank` false : les Tankanfragen manquent. */
export async function fahrtenLesen({ weeks, mitarbeiter, ...basis } = {}, rechte, porte = PORTE) {
  if (!L(rechte).includes(FAHRTEN_ANSICHT) || serverZu(basis, "state:fuhrpark")) return { zu: true };
  if (!Array.isArray(weeks) || !Array.isArray(mitarbeiter)) return null;
  const [U, T, rechnen] = await Promise.all([oder(porte.uebersicht), oder(porte.leitstand), porte.rechnen()]);
  if (!U || !Array.isArray(U.fahrzeuge)) return null;
  const tank = !serverZu(basis, "state:fuelreq") && !!T && Array.isArray(T.anfragen);
  const einsaetze = allEinsaetze({ weeks }).filter((e) => e.auto && !/storn|abgesagt/i.test(txt(e.status))).map((e) => { const d = dayDate(e.monday, e.tag); return { id: e.id, name: e.name, auto: true, baustelle: e.baustelle, datumIso: d ? isoDay(d) : null }; }).filter((e) => e.datumIso);
  const je = rechnen({ fahrzeuge: U.fahrzeuge, mitarbeiter, einsaetze, anfragen: tank ? T.anfragen.filter(Boolean).map(ohnePrivates) : [], zuordnungen: U.zuordnungen, periode: "monat", ankerIso: null });
  return { tank, wagen: je.map(({ fahrzeug, fahrten }) => ({ id: txt(fahrzeug.id), fahrten: fahrten.map((f) => ({ tag: txt(f.datumIso).slice(0, 10), wer: txt(f.name), ort: txt(f.nach), km: Number(f.km) > 0 ? Number(f.km) : null, tank: f.quelle === "anfrage" })) })) };
}
