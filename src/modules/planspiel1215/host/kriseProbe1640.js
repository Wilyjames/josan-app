// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P2 (compte 2, 21.12.2026) — concept V2 §9.5 (chronologie d'une décision) et §9.6 (l'écran
//  de décision de 16 h 40), DANS la section « Krise durchspielen » du lieu « Störungen ».
//  Sur la Probe : on CHOISIT un des trois plans calculés (P1, host/konzeptKriseModell1221.js) ; l'écran dit « Schon erreicht »
//  (rien n'est exécuté : nur Probe), « Offen » (ce que le plan demande encore, lu du moteur), « Rückzug jetzt » et les deux
//  coûts (§9.6 : depuis la première décision ET encore évitable) — le coût est celui du moteur, sinon « nicht gemessen » ;
//  rien n'est jamais dépensé ici, donc « ausgegeben: nichts ». La chronologie : les gestes de la personne, à l'heure réelle
//  (TT.MM.JJJJ HH:MM, Berlin). Sur un dossier RÉEL : l'écran existant v2/ansicht/kriseEcht/KriseEcht1640.jsx, monté tel quel.
//  Clé planspiel:konzept_krise_1640_1221, livrée AUS (lecteur pur : exactement « an ») : AUS = la section du P1 à l'octet.
//  PUR : l'heure est passée, aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const KRISE_1640_SCHALTER = "planspiel:konzept_krise_1640_1221";
export function krise1640An(an = schalterAn) {
  try { return an(KRISE_1640_SCHALTER) === true; } catch { return false; }
}
export const NICHT_GEMESSEN = "nicht gemessen";
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

const FMT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
/** Une heure (ms) → « TT.MM.JJJJ HH:MM » (Berlin) ; illisible → "". */
export function zeitText(ms) {
  if (!Number.isFinite(ms)) return "";
  const t = {}; for (const p of FMT.formatToParts(new Date(ms))) t[p.type] = p.value;
  return t.day && t.year ? `${t.day}.${t.month}.${t.year} ${t.hour === "24" ? "00" : t.hour}:${t.minute}` : "";
}

/** Un événement de la chronologie de la Probe. */
export const ereignis = (uhr, text, art) => Object.freeze({ uhr, zeit: zeitText(uhr), text: txt(text), art });

/** L'événement « crise durchgespielt » (après le calcul du P1). */
export function durchgespieltEreignis(r, uhr) {
  if (!r || !r.gelesen) return ereignis(uhr, "Krise durchgespielt: Plan nicht gelesen", "gerechnet");
  const n = liste(r.plaene).filter((p) => !p.fehlt).length;
  return ereignis(uhr, `Krise durchgespielt: ${r.ausgang && r.ausgang.datum ? `engste Nacht ${r.ausgang.datum}, ` : ""}${n} ${n === 1 ? "eigener Plan" : "eigene Pläne"} von 3`, "gerechnet");
}

/** L'événement « plan choisi » (ou changé). */
export function wahlEreignis(plan, vorher, uhr) {
  const t = txt(plan && plan.titel) || "ein Plan";
  return ereignis(uhr, vorher && vorher !== t ? `„${t}“ statt „${vorher}“ gewählt (nur Probe)` : `„${t}“ gewählt (nur Probe)`, "gewaehlt");
}

/**
 * L'écran de 16:40 sur la Probe. → null si le plan n'existe pas ou n'a pas de solution propre.
 * { kopf, unter, erreicht[], offen[], rueckzug, kosten: { seitErster, vermeidbar, satz }, chronik[] }
 */
export function probeBild1640(r, key, chronik = []) {
  if (!r || !r.gelesen) return null;
  const p = liste(r.plaene).find((x) => x.key === key);
  if (!p || p.fehlt) return null;
  const offen = [];
  if (p.zustand === "zu_bestaetigen") offen.push("Bestätigungen einholen: der Plan ist „zu bestätigen“.");
  if (p.zustand === "nicht_moeglich") offen.push("Der Plan deckt nicht alle festen Einsätze: neu entscheiden oder einen anderen Plan wählen.");
  if (p.haelt === false) offen.push("Hält die Absage nicht aus: einen Rückfall vorbereiten.");
  if (r.goulot) offen.push(r.goulot);
  const ng = liste(r.nichtGelesen);
  if (ng.length) offen.push(`${ng.length} ${ng.length === 1 ? "Quelle" : "Quellen"} nicht gelesen (${ng.join(", ")}): erst prüfen.`);
  if (!offen.length) offen.push("Nichts offen im Plan.");
  const kosten = txt(p.kosten) || NICHT_GEMESSEN;
  return Object.freeze({
    kopf: `„${p.titel}“ gewählt — ${p.zustandText}. Nur Probe: nichts ausgeführt.`,
    unter: `${p.stunden} möglich, wenn bestätigt · Kosten des Plans: ${kosten}.`,
    erreicht: ["Nichts ausgeführt, nichts gebucht, nichts gesendet (nur Probe)."],
    offen,
    rueckzug: "Rückzug jetzt: nichts zurückzunehmen — in der Probe wurde nichts gebucht oder gesendet.",
    kosten: { seitErster: `ausgegeben: nichts (Plan: ${kosten})`, vermeidbar: `noch alles vermeidbar (Plan: ${kosten})`,
      satz: "In der Probe wird nichts ausgegeben. Ein Betrag steht nur da, wo der Plan einen Preis gelesen hat; sonst „nicht gemessen“." },
    chronik: liste(chronik).filter((e) => e && e.zeit).map((e) => ({ zeit: e.zeit, text: e.text, art: e.art })),
  });
}
