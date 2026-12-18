// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « KOMMUNIKATION » (clé planspiel:innen_kommunikation_1218, AUS par défaut).
//  Ordre COORD LOT 8 (repris de PLANSPIEL-2). Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées).
//  La KW = celle de « heute » : les fils où il s'est passé quelque chose dans la KW, et les Aufgaben encore ouvertes.
//
//  QUELLEN (formes passées par l'hôte, lues dans l'app) — toutes facultatives ; absente → « nicht gelesen » :
//   · nachrichten = dispoNachrichtenRepository (src/modules/dispoteam/nachrichtenRepository.js, state:dispomsgs) :
//       [{ id, faden, art, ts, dringend, aufgabe: { erledigt } }]. JAMAIS LUS : text, von, an, email, anhang, reaktionen,
//       antworten (contenu et personnes).
//   · faeden    = [{ id, art: "gruppe" | "team" | "alle" | "direkt", name }] : le nom d'un groupe est lu ; un fil DIRECT
//       n'est jamais nommé (il porte deux personnes) — « Direktnachricht ».
//   · signale   = la file des signaux.
//  Un fil s'identifie par l'empreinte de son id (adresse.js#empreinte) : un id de fil direct peut contenir des e-mails.
// ============================================================
import {
  NICHT_GELESEN, txt, liste, istObj, istFehler, darfInnen, verweigert, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, standKw } from "./kw.js";
import { empreinte } from "../../../../lib/navigation/adresse.js";

export const DOMAENE = "kommunikation";
export const INNEN_KOMMUNIKATION_SCHALTER = "planspiel:innen_kommunikation_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["msgs"]);
export const QUELLEN = Object.freeze(["nachrichten", "faeden", "signale"]);
export const ABLAUF_IDS = Object.freeze([
  "d1_dispoteam_direktnachricht", "d1_dispoteam_direktnachricht_empfangen", "d1_dispoteam_aufgabe_geben", "d1_dispoteam_aufgabe_erledigen",
  "d1_dispoteam_erinnerung", "d1_dispoteam_ganzes_team", "d1_dispoteam_alle_mitarbeiter", "d1_dispoteam_team_gruppe", "d1_dispoteam_umfrage",
  "d1_dispoteam_anfragen", "d1_dispoteam_mitarbeiter_faden",
]);
export const SIGNALE = Object.freeze({ aufgabe_ueberfaellig: "Aufgabe überfällig", aufgabe_blockiert: "Aufgabe blockiert" });
export const SCHIRME = [
  [/^src\/modules\/(dispoteam|chat|mitteilungen)\//, { view: "msgs" }],
  [/^src\/modules\/(ma|maTeamB1|maTeamB2)\//, { ma: "chat" }],
  [/./, null],
];
const ART_TEXT = Object.freeze({ gruppe: "Gruppe", team: "Ganzes Team", alle: "Alle Mitarbeiter", direkt: "Direktnachricht" });

export function lesenInnenKommunikation(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null } = {}) {
  void namen; void profil;
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const M = Array.isArray(q.nachrichten) && !istFehler(q.nachrichten) ? q.nachrichten.filter(istObj) : null;
  if (!M) nichtGelesen.push(nichtGelesenEintrag("nachrichten"));
  const F = Array.isArray(q.faeden) ? q.faeden.filter(istObj) : null;
  if (!F) nichtGelesen.push(nichtGelesenEintrag("faeden"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const fadenInfo = new Map(liste(F).filter((f) => txt(f.id)).map((f) => [txt(f.id), f]));

  const proFaden = new Map();
  const ab = { aufgabeOffen: [], umfrage: [] };
  if (g) for (const m of liste(M)) {
    const f = txt(m.faden);
    if (!f) continue;
    const inW = inKw(isoTag(m.ts), g);
    const aufgabeOffen = txt(m.art) === "aufgabe" && !(istObj(m.aufgabe) && m.aufgabe.erledigt === true);
    if (!inW && !aufgabeOffen) continue;
    if (!proFaden.has(f)) proFaden.set(f, { nachrichten: 0, dringend: 0, aufgabenOffen: 0, umfragen: 0 });
    const e = proFaden.get(f);
    if (inW) { e.nachrichten++; if (m.dringend === true) e.dringend++; if (txt(m.art) === "umfrage") e.umfragen++; }
    if (aufgabeOffen) e.aufgabenOffen++;
  }
  const objekte = [], links = [];
  for (const [f, e] of proFaden) {
    const info = fadenInfo.get(f) || {};
    const art = ART_TEXT[txt(info.art)] ? txt(info.art) : f.includes("@") || f.includes("|") ? "direkt" : null;
    const id = `faden:${empreinte(f)}`;
    objekte.push({ id, art: "faden", titel: art === "direkt" ? ART_TEXT.direkt : txt(info.name) || (art ? ART_TEXT[art] : "Faden"),
      zustand: e.aufgabenOffen ? "aufgabe_offen" : "ruhig", zustandText: e.aufgabenOffen ? `${e.aufgabenOffen} Aufgabe(n) offen` : "keine offene Aufgabe",
      stand: NICHT_GELESEN, werte: { nachrichtenInKw: e.nachrichten, dringend: e.dringend, aufgabenOffen: e.aufgabenOffen, umfragen: e.umfragen, art: art ? ART_TEXT[art] : NICHT_GELESEN }, innen: null });
    if (e.aufgabenOffen) ab.aufgabeOffen.push(id);
    if (e.umfragen) ab.umfrage.push(id);
  }
  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (M && g) { imAblauf.set("d1_dispoteam_aufgabe_erledigen", ab.aufgabeOffen); imAblauf.set("d1_dispoteam_umfrage", ab.umfrage); }
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  return {
    domaene: DOMAENE, titel: "Kommunikation",
    stand: standKw(standBauen(q, QUELLEN, tag), g),
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, (e) => txt(e.objektId) || null),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
}
