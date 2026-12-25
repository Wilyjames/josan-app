// ============================================================
//  CONCEPT 1 N° 6 (25.12.2026, ZWILLING-SMART-3) — « LN ANFORDERN » GEHT ALLEIN LOS, WENN SEINE STUFE ES SAGT.
//  Schlüssel vernetzung:ln_anfordern_1225 (AUS : kein Auslöser, wie gestern). Bisher stieß nur das Ende anderer Abläufe diesen Schritt an, mit leeren Feldern.
//  Der Fund : eine Baustelle dieser oder der letzten Woche, deren letzte Schicht vorbei ist, deren Nachweis fehlt und bei der noch niemand gefragt hat.
//  Dieselbe Lesung und dieselbe zuständige Person wie der Knopf « Erinnern » (u-erinnern-tueren.js) ; eine Anfrage je Baustelle und Woche.
//  Zurückgegeben, oder schon ausgefüllt und nur noch zu unterschreiben : das ist keine fehlende Meldung, eine Person entscheidet. Ablage nicht gelesen : niemand wird gefragt.
//  Länger als sieben Tage her : kein Fund mehr, die Sache steht im Zwilling und eine Person entscheidet (dieselbe Grenze wie plafonds1223.js).
//  Vor dem Schreiben wird neu gelesen (plafonds1223.js, FUND_NEU_LESEN) : Nachweis inzwischen da oder schon angefragt = nichts geht hinaus.
// ============================================================
import { berlinTag, berlinTagPlus, isoDay } from "../../dates.js";
import { lesungenGefallenSeitLaden } from "../../lesungGefallen.js";
import { ERINNERN_TAGE } from "../plafonds1223.js";

export const LN_ANFORDERN_SCHALTER = "vernetzung:ln_anfordern_1225";
const GESTE = "ln.ln.anfordern.lnAnfordern", txt = (v) => String(v ?? "").trim();
const montagVon = (tag) => berlinTagPlus(tag, -((new Date(`${tag}T12:00:00Z`).getUTCDay() + 6) % 7));

/** [{ schluessel, ctx }] ; null : nicht gelesen. Kein Name im Entwurf, nur die Nummern der Personen. */
export async function lnFehltFunde(jetzt = new Date()) {
  const [{ lnFehlt }, { lnAnfrageRepository }] = await Promise.all([import("../../zwilling/loesen/u-erinnern-tueren.js"), import("../../../modules/ln/anfrageRepository.js")]);
  const vor = lesungenGefallenSeitLaden(), heute = berlinTag(jetzt), diese = montagVon(heute), ab = berlinTagPlus(heute, -ERINNERN_TAGE);
  const [r, anfragen] = await Promise.all([lnFehlt([], { jetzt }, [berlinTagPlus(diese, -7), diese]), lnAnfrageRepository.list()]);
  if (!r || !r.dokumente || !Array.isArray(anfragen) || lesungenGefallenSeitLaden() !== vor) return null;   // eine gefallene Lesung sieht aus wie « nichts da » : dann wird niemand gefragt
  const gefragt = new Set(anfragen.filter(Boolean).map((a) => a.key));   // offen oder erledigt : schon einmal gefragt, dann entscheidet eine Person
  return r.los.filter((x) => x.stand === "fehlt" && x.vorbei && x.ende >= ab && x.b.key && !gefragt.has(x.b.key)).map(({ b, w, wen, team }) => ({ schluessel: `${GESTE}:${b.key}`,
    ctx: { key: txt(b.key), tag: txt(w.tag), bi: String(b.bi), titel: txt(b.title), anr: txt(b.anr), von: isoDay(b.von), bis: isoDay(b.bis), empfaenger: wen.map((p) => txt(p.id)).join(", "), ...(team ? { ganzesTeam: true } : {}) } }));
}
export const LN_FEHLT_AUSLOESER = Object.freeze({ id: GESTE, geste: GESTE, domaene: "ln", ablauf: "D2.ln.anfordern", schritt: "ln.lnAnfordern",
  async finden(cache, jetzt = new Date()) { if (!cache.has("ln:fehlt")) cache.set("ln:fehlt", lnFehltFunde(jetzt).catch(() => null)); return (await cache.get("ln:fehlt")) || []; } });
