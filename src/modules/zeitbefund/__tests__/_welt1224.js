// Petit monde inventé pour les essais 1224 : magasin en mémoire, clés nommées, aucune cloche ni réseau.
import { vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { emptyBlock } from "../../../lib/woche.js";
import { istEinsatz } from "../../../lib/lohn.js";
import { lohnEinsaetzeAus } from "../../lohn/lohnMonatQuelle.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { zeitbefundRepository } from "../repository.js";
import { zeitbefundAus } from "../adapter.js";
import { befundKarte } from "../leser.js";

export const TAG = "07.12-13.12.26", MO = "2026-12-07";
/** Les clés allumées en production dont ces chemins dépendent. */
const PROD = { "zeitbefund:abrechnung_ohne_sid": "an", "zeitbefund:ist_folgt_person": "an", "zeitbefund:anwesen_folgt_person_1121": "an", "lohn:ohne_pause_schicht": "an" };
export function weltNeu(mehr = {}, wer = "Lohn Person", drole = "lohn") {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo(); schalterSetzen(mehr);
  vi.spyOn(notificationsRepository, "sende").mockResolvedValue({ ok: true });
  setVerlaufAkteur({ name: wer, drole });
}
export const schalterSetzen = (mehr = {}) => { const k = { ...PROD, ...mehr }; schalterLeserSetzen(() => k); };
export function weltZu() { vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); schalterLeserSetzen(null); }
export function kasten(leute, uhrzeit = "07:00-15:00", sid = "sid-x") {
  const b = emptyBlock(); b.titles[0] = "Baustelle X";
  b.days[0] = { ...b.days[0], uhrzeit, kunde: "K", status: "bestätigt", sid };
  b.pers = leute.map((l) => ({ perDay: Array(7).fill(null).map((_, d) => (d ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }
    : { funktion: "100 SI", gemeldet: l.name, abgerechnet: "", auto: "", maId: l.maId })) }));
  return b;
}
export const woche = (...blocks) => ({ tag: TAG, monday: new Date(2026, 11, 7).toISOString(), blocks });
export const planSetzen = (w) => sSet("plan:week:" + TAG, w);
export const ort = (bi = 0, pi = 0) => ({ weekTag: TAG, bi, d: 0, pi });
async function stand() {
  return { ist: await sGet("state:ist", {}), anwesen: await sGet("state:anwesen", {}), antraege: await sGet("state:antraege", []),
    zusatz: await zeitbefundRepository.list(), durchfuehrung: {} };
}
/** Ce que l'ÉCRAN lit (les Zeitbefunde du lundi). */
export const schirm = async (w) => zeitbefundAus({ week: w, ...(await stand()) }).filter((z) => z.tag === MO);
/** Ce que la PAIE compte : [nom, maId, minutes]. */
export async function lohnMinuten(w) {
  const k = befundKarte(await stand());
  return lohnEinsaetzeAus({ weeks: [w] }).filter((e) => e.tag === 0).map((e) => [e.name, e.maId, istEinsatz(e, k.istFuer(e), e.date).e.net]);
}
export const abrechnen = (person, o, minuten, sid = "sid-x") => zeitbefundRepository.abrechnungSetzen({ sid, tag: MO, person, ort: o, minuten,
  kategorie: "schicht_vor_ort_geaendert", text: "länger", funktion: "100 SI", akteur: "Lohn Person", rolle: "lohn" });
