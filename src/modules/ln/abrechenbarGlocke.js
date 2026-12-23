// ============================================================
//  NUIT 30.11 · L3 vague 2 (C10-LN, étape 6a) — LN ACCEPTÉ → LA FACTURE.
//
//  LE MANQUE (base eab71a3d38) : l'acceptation posait la croix LN et
//  s'arrêtait là ; aucune cloche ne disait « ce chantier est abrechenbar ».
//  Le coordinateur a tranché (30.11) : la personne qui facture est le
//  LN-Management. La liste « Ohne RE » existe, mais rien ne l'appelait.
//
//  LE GESTE, sous read_from["ln:abrechenbar_glocke_1130"] = "an" (AUS : rien) :
//   · acceptation d'un jour (`akzeptieren`), réception papier (`alsErhalten`)
//     ou d'un Leistungszeitraum (`boxAkzeptieren`) d'un Kasten SANS RE →
//     `ln_abrechenbar` à `dispo:lnb`, id stable `ln-abrechenbar:<clé>` ;
//   · la RE posée (« RE setzen », Rechnung zugeordnet), le refus ou la reprise
//     de l'acceptation la retirent.
//  Best-effort : une cloche muette n'annule jamais une décision.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { notificationsRepository } from "../notifications/repository.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { D_ANGENOMMEN } from "../../lib/dokument/objekt.js";
import { rechnungRepository } from "./rechnungRepository.js";

export const LN_ABRECHENBAR_SCHALTER = "ln:abrechenbar_glocke_1130";

export function lnAbrechenbarGlockeAn() {
  try { return schalterAn(LN_ABRECHENBAR_SCHALTER) === true; } catch { return false; }
}

export const abrechenbarId = (key) => `ln-abrechenbar:${key}`;
const txt = (v) => String(v == null ? "" : v).trim();

/** La cloche « abrechenbar » d'une entrée de la liste LN-Management (jour ou box), ou null. */
export function abrechenbarGlocke(e, { weekTag = "", datum = "" } = {}) {
  if (!lnAbrechenbarGlockeAn() || !e || e.reFlag || !txt(e.key)) return null;
  return {
    id: abrechenbarId(e.key), an: "dispo:lnb", typ: "ln_abrechenbar", prioritaet: "wichtig",   // Z1 audit-fix 13.12 (audit business HAUT 7) : une LN abrechenbar attend une facture — pas « normal »
    titel: "LN akzeptiert — abrechenbar",
    text: [txt(e.title) || "Baustelle", txt(datum), "Rechnung zuordnen"].filter(Boolean).join(" · "),
    ziel: { view: "ln", weekTag, bi: e.bi, ...(e.d != null ? { tag: e.d } : {}), lnKey: e.key },
  };
}

export async function lnAbrechenbarMelden(e, opt) {
  const g = abrechenbarGlocke(e, opt);
  if (!g) return null;
  try { await notificationsRepository.sende(g); } catch (err) { console.warn("[ln] abrechenbar", err); }
  return g;
}

/** Retire les cloches « abrechenbar » des clés données (AUS : rien). */
export async function lnAbrechenbarErledigt(keys = []) {
  if (!lnAbrechenbarGlockeAn()) return;
  for (const k of [...new Set((keys || []).map(txt).filter(Boolean))]) {
    try { await notificationsRepository.zurueckziehen(abrechenbarId(k)); } catch (err) { console.warn("[ln] abrechenbar zurück", err); }
  }
}

// ---- P4-LN-AUTO (23.12.2026) : un LN DOCUMENT accepté au Postfach se facture comme un dépôt papier accepté. ----
const tagDe = (iso) => txt(iso).split("-").reverse().join(".");
const kaestenVon = (dok) => [...new Set([...(Array.isArray(dok && dok.baustellen) ? dok.baustellen : []), dok && dok.baustelle].map(txt))].filter((k) => /^.+\|\d+$/.test(k));

/** Les entrées à annoncer : un Kasten = une cloche, au premier jour couvert, seulement s'il n'a pas encore sa facture. PUR. */
export function dokumentAbrechenbar(dok, { weeks = [], zuordnung = {} } = {}) {
  const von = txt(dok && dok.zeitraum && dok.zeitraum.von), bis = txt(dok && dok.zeitraum && dok.zeitraum.bis) || von;
  if (!von) return [];
  return kaestenVon(dok).flatMap((kasten) => {
    const i = kasten.lastIndexOf("|"), weekTag = kasten.slice(0, i), bi = Number(kasten.slice(i + 1));
    const w = (weeks || []).find((x) => x && x.tag === weekTag); const b = w && (w.blocks || [])[bi];
    if (!b || !w.monday) return [];
    const tage = [0, 1, 2, 3, 4, 5, 6].filter((d) => { const t = isoDay(dayDate(w.monday, d)); return t && t >= von && t <= bis; });
    const z = (zuordnung || {})[kasten];
    if (!tage.length || txt(b.rechnr) || (z && z.bestaetigt) || tage.some((d) => txt(b.days && b.days[d] && b.days[d].re) === "X")) return [];
    const d = tage[0];
    return [{ e: { key: `${kasten}|${d}`, bi, d, title: txt((b.titles || [])[d]) }, opt: { weekTag, datum: bis === von ? tagDe(von) : `${tagDe(von)} – ${tagDe(bis)}` } }];
  });
}
/** Après un geste sur un document (`r` = la réponse de l'ablage) : accepté → la cloche ; Korrektur après acceptation → retirée.
 *  Clé AUS ou autre geste : rien. Best-effort : ne lève jamais, une facturation illisible se tait plutôt que d'annoncer à tort. */
export async function lnDokumentAbrechenbar(r, { weeks = [], zuordnungLesen = () => rechnungRepository.list() } = {}) {
  try {
    const dok = r && !r.refus && r.dokument;
    if (!dok || !lnAbrechenbarGlockeAn()) return;
    if (r.annahme) { for (const x of dokumentAbrechenbar(dok, { weeks, zuordnung: await zuordnungLesen() })) await lnAbrechenbarMelden(x.e, x.opt); return; }
    if (r.korrektur && (dok.entscheidungen || []).some((e) => e && e.art === D_ANGENOMMEN)) await lnAbrechenbarErledigt(kaestenVon(dok).flatMap((k) => [0, 1, 2, 3, 4, 5, 6].map((d) => `${k}|${d}`)));
  } catch (err) { console.warn("[ln] abrechenbar Dokument", err); }
}
