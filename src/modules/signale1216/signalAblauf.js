// ============================================================
//  LES SORTES QUI ONT DEUX ÉTATS : « läuft ab » et « abgelaufen » (C2-STUFE4, 23.12.2026, relevé de C2-PLAN-ABNAHME). PUR.
//  Le type est le même pour les deux ; l'état est dans la Meldung : son palier (identifiant), sa date, son titre. La date décide aussi après
//  coup : une Meldung envoyée avant l'échéance devient « abgelaufen » le lendemain de sa date. Du titre et du texte, rien d'autre n'est lu.
// ============================================================
import { signalName } from "./signalName.js";
import { berlinTag } from "../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v).trim());
/** typ → [le nom une fois passé, le nom qui vaut pour les deux (là où l'état n'est pas lu : un compte par sorte)]. */
export const ZWEI_STAENDE = Object.freeze({
  fz_tuev: ["TÜV abgelaufen", "TÜV läuft ab oder ist abgelaufen"], fahrzeug_tuev: ["TÜV abgelaufen", "TÜV läuft ab oder ist abgelaufen"],
  fz_adac: ["ADAC-Schutz abgelaufen", "ADAC-Schutz läuft ab oder ist abgelaufen"], adac_laeuft_ab: ["ADAC-Schutz abgelaufen", "ADAC-Schutz läuft ab oder ist abgelaufen"],
  fz_versicherung: ["Kfz-Versicherung abgelaufen", "Kfz-Versicherung läuft ab oder ist abgelaufen"],
  fz_fuehrerschein: ["Führerschein abgelaufen", "Führerschein läuft ab oder ist abgelaufen"], fuehrerschein_laeuft_ab: ["Führerschein abgelaufen", "Führerschein läuft ab oder ist abgelaufen"],
  dokument_ablauf: ["Nachweis abgelaufen", "Nachweis läuft ab oder ist abgelaufen"], eskalation_dokument_ablauf: ["Nachweis abgelaufen", "Nachweis läuft ab oder ist abgelaufen"],
  unterweisung_faellig: ["Unterweisung abgelaufen", "Unterweisung fällig oder abgelaufen"],
  unterkunft_vertrag_ablauf: ["Unterkunftsvertrag abgelaufen", "Unterkunftsvertrag läuft ab oder ist abgelaufen"], unterkunft_kuendigungsfrist: ["Kündigungsfrist einer Unterkunft vorbei", "Kündigungsfrist einer Unterkunft"],
  unterkunft_zahlung_faellig: ["Zahlung für eine Unterkunft überfällig", "Zahlung für eine Unterkunft fällig oder überfällig"],
  unterkunft_zahlung_ueberfaellig: ["Zahlung für eine Unterkunft überfällig", "Zahlung für eine Unterkunft überfällig"],
  unterkunft_vertrag_frist: ["Unterkunftsvertrag abgelaufen", "Unterkunftsvertrag läuft ab oder ist abgelaufen"], miete_ende: ["Mietmaterial: Rückgabe überfällig", "Mietmaterial: Rückgabe fällig oder überfällig"],
  mat_miete_ende: ["Mietmaterial: Rückgabe überfällig", "Mietmaterial: Rückgabe fällig oder überfällig"], material_miete_rueckgabe_faellig: ["Mietmaterial: Rückgabe überfällig", "Mietmaterial: Rückgabe fällig oder überfällig"],
});
const hat = (t) => Object.prototype.hasOwnProperty.call(ZWEI_STAENDE, t);
const VORBEI = /(ist|bereits) abgelaufen|abgelaufen seit|dokument abgelaufen|rückgabe überfällig|\bseit\b.*\babgelaufen/i;
const DATUM = /\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b|\b(\d{4}-\d{2}-\d{2})\b/g;
const letztes = (t) => { const l = [...txt(t).matchAll(DATUM)].pop(); return l ? l[4] || `${l[3]}-${l[2].padStart(2, "0")}-${l[1].padStart(2, "0")}` : null; };
/** La date de l'échéance : dans l'identifiant (« fz-tuev:<id>:2026-12-30:30 »), sinon la dernière du titre (« Kündigungsfrist: … » : son texte nomme la fin du contrat), sinon la dernière du texte. */
const bisVon = (m) => (/:(\d{4}-\d{2}-\d{2})(?=:|$)/.exec(txt(m.quelle_id) || txt(m.id)) || [])[1] || letztes(m.titel) || letztes(m.text);
/** @returns null (pas une de ces sortes) ou { bis: "JJJJ-MM-TT"|null, vorbei: bool } */
export function ablaufStand(m, tag = berlinTag(new Date())) {
  const t = txt(m && m.typ); if (!hat(t)) return null;
  if (t === "unterkunft_zahlung_ueberfaellig") return { bis: null, vorbei: true };
  const bis = bisVon(m), stufe = /:(abgelaufen|ueberfaellig)(?=:|$)/.test(txt(m.quelle_id) || txt(m.id));
  return { bis, vorbei: stufe || (!!bis && !!tag && bis < tag) || VORBEI.test(`${txt(m.titel)} ${txt(m.text)}`) };
}
/** La chose et sa date (« fz-tuev:<id>:2026-12-30 ») : les paliers (30, 7, abgelaufen) et les destinataires d'une même échéance ne font qu'un cas. */
export const ablaufSache = (m) => (/^[^:]+:[^:]+:\d{4}-\d{2}-\d{2}(?=:|$)/.exec(txt(m && m.quelle_id) || txt(m && m.id)) || [])[0] || txt(m && m.id);
/** Le nom d'UNE Meldung : comme signalName, mais « abgelaufen » quand c'est passé. */
export function meldungName(m, tag) { const a = ablaufStand(m, tag); return a && a.vorbei ? ZWEI_STAENDE[txt(m.typ)][0] : signalName(m && m.typ); }
/** Le nom d'une sorte quand on ne connaît que le type (un compte par sorte). */
export const sorteName = (typ) => (hat(txt(typ)) ? ZWEI_STAENDE[txt(typ)][1] : signalName(typ));
/** Le véhicule d'une Meldung du Fuhrpark : son identifiant (« fz-tuev:<id>:… »), ou null. */
export const fahrzeugId = (m) => (/^fz-(?:tuev(?:60)?|adac|vers):([^:]+):/.exec(txt(m && m.quelle_id) || txt(m && m.id)) || [])[1] || null;
