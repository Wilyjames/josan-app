// Gemeinsamer Aufbau der Bänke paie-1224-* : Demo-Welt, erfundene Personen und Beträge.
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { kraftstoffRepository as ks, FUELREQ_KEY } from "../repository.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { berlinTag } from "../../../lib/dates.js";

export const KF = { bearbeiter: "Test-Manager", rolle: "kraftstoff" };
export const MONAT = berlinTag(new Date()).slice(0, 7);
export const monatPlus = (ym, n) => { const [y, m] = ym.split("-").map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
export const VORMONAT = monatPlus(MONAT, -1);
export function weltNeu(schalter = {}) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); _readFromFuerBank(schalter);
}
export const S = async () => (await sGet(FUELREQ_KEY, null)) || {};
export const saldo = async (id = "ma-x") => (await ks.uebersicht(id)).saldo;
export const lohnSumme = async () => ((await S()).lohnabzuege || []).filter((l) => l.status === "bestaetigt").reduce((s, l) => s + l.betrag, 0);
export const monatZu = (monat) => sSet("state:monatsabschluss", { [monat]: { status: "geschlossen" } });
export const lohnFrei = (monat, maId = "ma-x", status = "freigegeben") => sSet("state:lohnfreigabe", { [`${monat}|${maId}`]: { status, monat, mitarbeiterId: maId, brutto: 1990 } });
/** `betrag` € freigegeben ; mit `monat` für eine Schicht dieses Monats. */
export async function vorschuss({ betrag = 50, monat = null, id = "ma-x", name = "Test Person" } = {}) {
  const a = await ks.einreichen({ maId: id, name, zielAdresse: "Speyer", betragVorschlag: betrag,
    ...(monat ? { schichtId: "w_0_1_0", schichtInfo: { datum: `10.${monat.slice(5)}.${monat.slice(2, 4)}` } } : {}) });
  const r = await ks.annehmen({ anfrageId: a.id, betragFreigegeben: betrag, notiz: "ok", ...KF });
  return { a, tx: r.transaktionId };
}
export const fordern = (a, betrag = 50) => ks.rueckzahlungAnfordern({ anfrageId: a.id, maId: "ma-x", maName: "Test Person", betrag, grund: "Schicht storniert", ...KF });
export const glocke = async (id) => (await notificationsRepository.meldungenVomTyp()).find((n) => n && n.id === id) || null;
