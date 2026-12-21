// ============================================================
//  V2 · ANSICHT · zeitluecken1220/vierDaten.js (n°105, lot 16, compte 3, 20.12.2026) — concept §13.2 l. 941 « conserver la date
//  d'effet, de déclaration, de réception par Josan et de dernière vérification ». Clé concept:v2_vier_daten_basis_1220 (AUS) ET
//  concept:v2_echte_daten_1217 : sinon rien n'est lu, rien n'est calculé, l'écran Zeit est celui d'hier à l'octet.
//  SOURCE RÉELLE : les faits DÉJÀ servis à ce profil par zwilling_fakten_lesen (porte v2FaktenLesen, anschluss/signaleTor.js) ;
//  aucune requête, aucune écriture. Sans la migration (BESOIN COORD2) la RPC ne sert ni wirkung_am, ni gemeldet_am, ni
//  letzte_am : ces dates disent « nicht hinterlegt ».
//  Ce qui sort : la sorte d'objet, la source et les quatre dates. Jamais le titre libre, l'objet référencé, les `daten`, l'id,
//  un nom, un motif ou un montant. Règles de paie et d'absence écartées (comme fristen/fristenEcht.js). Mitarbeiter : rien lu.
//  PUR (sauf la lecture de la porte et des clés, injectables).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { v2FaktenLesen } from "../../anschluss/signaleTor.js";
import { meineProfile } from "../pilot/meineProfileRein.js";
import { vierDatenBasis, VIER_DATEN_SPALTEN, NICHT_HINTERLEGT } from "../../zeit/genau.js";

export const V2_VIER_DATEN = "concept:v2_vier_daten_basis_1220";
export { NICHT_HINTERLEGT };
export const NICHT_GELESEN = "nicht gelesen";
export const MA_SATZ = "Ein Mitarbeiter sieht hier nur sich selbst: keine Fakten anderer.";
/** Au plus tant de lignes à l'écran (les plus récemment reçues) ; le reste est compté. */
export const MAX_ZEILEN = 20;
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict (toute erreur → AUS). */
export const vierDatenAn = () => { try { return schalterAn(V2_VIER_DATEN) === true && v2EchteDatenAn() === true; } catch { return false; } };

/** = fristen/fristenEcht.js GESCHUETZT_V2 + motif : paie et absences, jamais à l'écran V2. */
const GESCHUETZT = new Set(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung"]);
const HEIKEL = /lohn|gehalt|abwes|krank|urlaub|abrechnung|monat_nicht/i;
const geschuetzt = (f) => GESCHUETZT.has(f.regel) || [f.regel, f.herkunft, f.katalog_id].some((x) => x != null && HEIKEL.test(String(x)));
const ART = new Map(Object.entries({ schicht: "Schicht", baustelle: "Baustelle", fahrzeug: "Fahrzeug", unterkunft: "Unterkunft", ln: "Leistungsnachweis",
  dokument: "Dokument", projekt: "Projekt", ablauf: "Ablauf", lv_position: "LV-Position", person: "Mitarbeiter (ohne Namen)" }));
const QUELLE = new Map(Object.entries({ ereignis: "Ereignis", netz: "Netz", kompass: "Kompass", assistent: "Assistent" }));
const SPALTEN = Object.values(VIER_DATEN_SPALTEN);

/**
 * @param fakten  zwilling_fakten_lesen().fakten déjà lus, ou null
 * @param profile les profils du compte connecté
 * @returns { gelesen, grund?, zeilen[{ art, quelle, daten[4], vollstaendig }], gesamt, vollstaendig, weitere, verborgen, spaltenFehlen[], text }
 */
export function vierDatenModell({ fakten, profile }) {
  const p = (Array.isArray(profile) ? profile : []).map(String).filter(Boolean);
  const leer = (grund) => ({ gelesen: false, grund, zeilen: [], gesamt: 0, vollstaendig: 0, weitere: 0, verborgen: 0, spaltenFehlen: [], text: grund });
  if (!p.length || p.every((x) => x === "mitarbeiter")) return leer(MA_SATZ);
  if (!Array.isArray(fakten)) return leer(`Fakten: ${NICHT_GELESEN}`);
  let verborgen = 0, vollstaendig = 0;
  const gesehen = new Set();
  const alle = [];
  for (const f of fakten) {
    if (!f || typeof f !== "object" || f.offen === false) continue;
    if (geschuetzt(f)) { verborgen += 1; continue; }
    for (const s of SPALTEN) if (Object.prototype.hasOwnProperty.call(f, s)) gesehen.add(s);
    const daten = vierDatenBasis(f);
    const voll = daten.every((d) => d.minute != null);
    if (voll) vollstaendig += 1;
    const eingang = daten[2].minute;
    alle.push({ art: ART.get(f.objekt_art) || "Entscheidung", quelle: QUELLE.get(f.quelle) || "Zwilling", daten, vollstaendig: voll, eingang: eingang == null ? -Infinity : eingang });
  }
  alle.sort((a, b) => b.eingang - a.eingang);
  const zeilen = alle.slice(0, MAX_ZEILEN).map(({ eingang, ...z }) => z);
  const spaltenFehlen = alle.length ? SPALTEN.filter((s) => !gesehen.has(s)) : [];
  const text = alle.length ? `${vollstaendig} von ${alle.length} ${alle.length === 1 ? "Fakt" : "Fakten"} mit allen vier Daten` : "Keine offenen Fakten gelesen";
  return { gelesen: true, zeilen, gesamt: alle.length, vollstaendig, weitere: alle.length - zeilen.length, verborgen, spaltenFehlen, text };
}

/** Lu UNE fois, au montage de la carte (clé AN). Injectables (banc). */
export function vierDatenLesen({ fakten = v2FaktenLesen, profile = meineProfile } = {}) {
  let p = [];
  try { p = profile(); } catch { p = []; }
  const nurMa = !p.length || p.every((x) => x === "mitarbeiter");
  return vierDatenModell({ fakten: nurMa ? null : fakten(), profile: p });   // MA : la porte n'est même pas lue
}
