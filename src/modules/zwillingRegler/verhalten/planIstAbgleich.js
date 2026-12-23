// ============================================================
//  Z1 · fix 5 (13.12.2026) — DURCHFÜHRUNG et ZEITBEFUND : le rapprochement Plan/Ist (concept ch. 6, Planung).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  « Durchführung : compare le prévu et le constaté, ne montre que les contradictions, propose la constatation en lot
//    quand tout concorde. »
//  « Zeitbefund : rapproche plan, check-in, LN et heures déclarées. Ne présente que les écarts. Propose la Freigabe quand
//    tout concorde. »
//
//  UNE SEULE AUTORITÉ : le Zeitbefund (zeitbefund/leser.js#befundKarte → plan, promesse, présence, heures réelles,
//  constat, absence accordée). Les deux comportements posent la même question à la même fiche ; rien n'est relu à part.
//  Règles lisibles, chacune écrite en clair :
//   · contradiction — présence « abwesend » ; heures réelles hors du plan au-delà de la tolérance ; constat « nicht
//     durchgeführt » alors que présence ou heures existent ; absence accordée ce jour (sans son type : aucune donnée de
//     santé) ; Schicht refusée ou non confirmée ;
//   · concordance  — aucune contradiction ET au moins une preuve (présence « anwesend », heures réelles dans le plan,
//     constat « durchgeführt ») ;
//   · sans preuve  — ni contradiction ni preuve : rien n'est proposé, la ligne le dit (on ne constate pas sur un silence).
//  F5b (13.12) — le Zeitbefund lit AUSSI le check-in du téléphone (state:sonstige_antraege.checkins, « Ich bin vor Ort »)
//  et le LN du Kasten-jour (state:ln, `${weekTag}|${bi}|${d}`), seulement dans `zeitbefundAbgleich` (rapprochement de la
//  Zeiterfassung) et seulement quand l'hôte les donne :
//   · preuve  — un check-in pour cette Schicht et cette personne ; un LN déposé (hochgeladen, digital avec document,
//     whatsapp, excel, geprüft) pour ce chantier ce jour ;
//   · contradiction — check-in alors que la présence dit « abwesend » ; Ist-Beginn plus de 15 min AVANT le check-in ;
//     LN refusé (« abgelehnt ») pour ce chantier ce jour. Un LN absent n'est PAS une contradiction (il arrive après).
// ============================================================
import { istAbweichung } from "../../durchfuehrung/differenz.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { berlinTeile } from "../../../lib/dates.js";

export const TOLERANZ_MIN = 15;

const hm = (x) => (x && x.von && x.bis ? { von: x.von, bis: x.bis } : null);

/**
 * Le rapprochement d'une fiche (Zeitbefund, ou ligne de la Zeiterfassung qui en porte les branches).
 * → { art: "stimmt" | "widerspruch" | "ohneBeleg", widersprueche: string[], belege: string[] }
 */
export function planIstAbgleich(zb, { toleranz = TOLERANZ_MIN, unbestaetigt = false } = {}) {
  const w = [], b = [];
  if (!zb) return { art: "ohneBeleg", widersprueche: w, belege: b };
  const pr = zb.praesenz && zb.praesenz.status;
  const ist = hm(zb.ist);
  const plan = hm(zb.plan);
  const df = zb.durchfuehrung && zb.durchfuehrung.status;
  if (pr === "abwesend") w.push("Präsenz: abwesend gemeldet");
  else if (pr === "anwesend") b.push("Präsenz: anwesend");
  if (ist && plan) {
    const a = zb.abweichung && typeof zb.abweichung.minuten === "number" ? zb.abweichung : istAbweichung({ plan, ist, datum: zb.tag || null });
    if (a && Math.abs(a.minuten) > toleranz) w.push(`Ist-Zeit weicht vom Plan ab (${a.text})`);
    else if (a) b.push("Ist-Zeit wie geplant");
  } else if (ist) b.push("Ist-Zeit gemeldet");
  if (df === "nicht_durchgefuehrt" && (ist || pr === "anwesend")) w.push("als nicht durchgeführt festgestellt, aber Präsenz oder Stunden vorhanden");
  else if (df === "durchgefuehrt") b.push("Durchführung festgestellt");
  if (df === "durchgefuehrt" && pr === "abwesend") w.push("als durchgeführt festgestellt, aber abwesend gemeldet");
  if (zb.abwesenheit) w.push("genehmigte Abwesenheit an diesem Tag");
  if (zb.versprechen && zb.versprechen.st === "abgelehnt") w.push("Schicht war abgelehnt");
  if (unbestaetigt) w.push("Schicht nicht bestätigt");
  return { art: w.length ? "widerspruch" : b.length ? "stimmt" : "ohneBeleg", widersprueche: [...new Set(w)], belege: b };
}

/**
 * DURCHFÜHRUNG — les lignes OUVERTES du board, rapprochées par le Zeitbefund.
 * `zeilen` : df.liste ; `machbar` : les lignes que le geste de masse peut constater (mois ouvert) ; `ist`, `anwesen` : les
 * magasins que le board reçoit déjà. → { stimmt, widerspruch: [{ z, gruende }], ohneBeleg, je(z) }
 */
export function durchfuehrungAbgleich({ zeilen = [], machbar = null, ist = null, anwesen = null, toleranz = TOLERANZ_MIN } = {}) {
  const karte = befundKarte({ ist: ist || {}, anwesen: anwesen || {} });
  const darf = machbar ? new Set(machbar) : null;
  const stimmt = [], widerspruch = [], ohneBeleg = [];
  const je = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || z.status !== "offen") continue;
    let zb;
    try { zb = karte.fuerEinsatz(z.weekTag ? z : { ...z, weekTag: z.weekTag || "" }); } catch { zb = null; }
    const r = planIstAbgleich(zb, { toleranz, unbestaetigt: !!z.unbestaetigt });
    je.set(z, r);
    if (r.art === "widerspruch") widerspruch.push({ z, gruende: r.widersprueche });
    else if (r.art === "stimmt" && (!darf || darf.has(z))) stimmt.push(z);
    else ohneBeleg.push(z);
  }
  return { stimmt, widerspruch, ohneBeleg, je: (z) => je.get(z) || null };
}

/**
 * ZEITBEFUND — les lignes de la Zeiterfassung : les écarts seuls, et la Freigabe proposée pour les heures qui
 * concordent et ne sont pas encore libérées. `istOk` : la marque de libération (abrechnung.js IST_MARKE_OK).
 * → { freigeben: [z], abweichungen: [{ z, gruende }], ohneBeleg: [z] }
 */
export function zeitbefundAbgleich({ zeilen = [], istOk = "ok", toleranz = TOLERANZ_MIN, checkins = null, ln = null } = {}) {
  const freigeben = [], abweichungen = [], ohneBeleg = [];
  const ci = checkinIndex(checkins);
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || z.zukunft) continue;   // A2-TERRAIN 1223 : avant le jour de la Schicht, il n'y a pas d'Ist à comparer au plan
    const r = feldBelege(z, planIstAbgleich(z, { toleranz }), { ci, ln, toleranz });
    if (r.art === "widerspruch") { abweichungen.push({ z, gruende: r.widersprueche }); continue; }
    const ist = hm(z.ist);
    if (!ist) { ohneBeleg.push(z); continue; }
    if (z.ist.abgleich === istOk) continue;            // déjà libérée : rien à proposer
    if (r.art === "stimmt" && hm(z.plan)) freigeben.push(z);
    else ohneBeleg.push(z);
  }
  return { freigeben, abweichungen, ohneBeleg };
}

// ---------- F5b : check-in du téléphone et LN ----------
const LN_DECKT = new Set(["hochgeladen", "whatsapp", "excel", "geprueft"]);
const minVon = (t) => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : NaN; };
const uhr = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

/** Les check-ins par Schicht et personne : `${weekTag}:${bi}:${d}:${maId}` (antraege/logic.js#checkinRef). */
export function checkinIndex(checkins) {
  const m = new Map();
  for (const c of Array.isArray(checkins) ? checkins : []) if (c && c.zuweisungRef && !m.has(c.zuweisungRef)) m.set(c.zuweisungRef, c);
  return m;
}
/** Le check-in d'une ligne de la Zeiterfassung (ort + maId), ou null. */
export function checkinFuerZeile(z, ci) {
  const o = z && z.ort, id = z && z.person && z.person.maId;
  if (!o || o.weekTag == null || !id || !ci) return null;
  return ci.get(`${o.weekTag}:${o.bi}:${o.d}:${id}`) || null;
}
/** Le LN du Kasten-jour d'une ligne : « deckt » | « abgelehnt » | null. */
export function lnFuerZeile(z, ln) {
  const o = z && z.ort;
  if (!o || o.weekTag == null || !ln || typeof ln !== "object") return null;
  const r = ln[`${o.weekTag}|${o.bi}|${o.d}`];
  if (!r || !r.st) return null;
  if (r.st === "abgelehnt") return "abgelehnt";
  if (LN_DECKT.has(r.st) || (r.st === "digital" && (r.fileId || r.dokumentId))) return "deckt";
  return null;
}
/** Ajoute au rapprochement d'une ligne ce que disent le check-in et le LN. */
export function feldBelege(z, r, { ci = null, ln = null, toleranz = TOLERANZ_MIN } = {}) {
  const w = [...r.widersprueche], b = [...r.belege];
  const c = checkinFuerZeile(z, ci);
  if (c) {
    const pr = z.praesenz && z.praesenz.status;
    if (pr === "abwesend") w.push("Check-in per Telefon, aber abwesend gemeldet");
    else b.push("Check-in per Telefon");
    const t = berlinTeile(c.am), ist = hm(z.ist);
    if (t && ist) {
      const ciMin = t.stunde * 60 + t.minute, von = minVon(ist.von);
      if (Number.isFinite(von) && ciMin - von > toleranz) w.push(`Ist-Beginn ${ist.von} liegt vor dem Check-in (${uhr(ciMin)})`);
    }
  }
  const l = lnFuerZeile(z, ln);
  if (l === "deckt") b.push("Leistungsnachweis liegt vor");
  else if (l === "abgelehnt") w.push("Leistungsnachweis dieses Tages abgelehnt");
  return { art: w.length ? "widerspruch" : b.length ? "stimmt" : "ohneBeleg", widersprueche: [...new Set(w)], belege: b };
}
