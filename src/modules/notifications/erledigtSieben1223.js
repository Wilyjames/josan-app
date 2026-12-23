// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — UNE CLOCHE SE FERME QUAND SON AFFAIRE EST RÉGLÉE.
//  Sept sortes n'avaient personne pour les fermer (inventaire/A5-CLOCHES-FERMETURE.md) : Absage d'une Schicht, Problem auf der
//  Baustelle, Abwesenheit contre une Zuweisung, AU eingegangen, Belegverlust, QM-Freigabe, Foto im Baustellen-Postfach.
//  Elles se ferment chez TOUT LE MONDE, par `glocke_zurueckziehen` : rien n'est effacé. On ne juge que ce qu'on a LU : un message, un
//  Antrag ou une semaine qui manque ici ne ferme rien (ce profil ne le voit peut-être pas).
//  Clé `glocke:erledigt_sieben_1223`, éteinte : aucun appel. Fiche : docs/schalter/glocke-erledigt-sieben-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { gleicherName } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { istAutomatisch } from "../dispoteam/komm/maFaeden.js";
import { MA_MELDUNG_PRAEFIX, maMeldungEmpfaenger, maMeldungNotifs } from "./maMeldung.js";

export const ERLEDIGT_SIEBEN_SCHALTER = "glocke:erledigt_sieben_1223";
export const erledigtSiebenAn = () => { try { return schalterAn(ERLEDIGT_SIEBEN_SCHALTER) === true; } catch { return false; } };
export const ERLEDIGT_TYPEN = Object.freeze(["ma_absage", "ma_problem", "abwesenheit_konflikt", "au_eingegangen"]);

const t = (v) => String(v ?? "").trim(), glatt = (v) => t(v).replace(/\s+/g, " ").toLowerCase();
const iso = (tt, mm, jjjj) => `${jjjj}-${mm}-${tt}`;
const KONFLIKT = /^(.+?): Abwesenheit \([\s\S]*\) am (\d\d)\.(\d\d)\.(\d{4}) trotz /, KONFLIKT_MA = / · (\d\d)\.(\d\d)\.(\d{4}): Abwesenheit \(/;

/** Les Schichten qui comptent ce jour-là : `null` = la semaine n'est pas chargée (on ne juge pas). */
export function planAmTag(weeks, tag) {
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday || !Array.isArray(w.blocks)) continue;
    for (let d = 0; d < 7; d++) if (isoDay(dayDate(w.monday, d)) === tag)
      return weekEinsaetze(w).filter((e) => e.tag === d && e.wirk && (e.wirk.zaehlt || e.unbestaetigt));
  }
  return null;
}
const seine = (e, { maId, name }) => (t(maId) && t(e.maId) ? t(e.maId) === t(maId) : !!t(name) && gleicherName(e.name, name));
const nachrichtVon = (n, msgs) => {
  const id = t(n.id).startsWith(MA_MELDUNG_PRAEFIX) ? t(n.id).slice(MA_MELDUNG_PRAEFIX.length).split(":")[0] : "";
  return id ? (Array.isArray(msgs) ? msgs : []).find((m) => m && t(m.id) === id) || null : null;
};

/** Pur : l'affaire de cette cloche est-elle réglée ? `absage` = { lesen(text), zugesagt(m) } (lecteurs existants, chargés à la demande). */
export function istErledigt(n, { heute, weeks, msgs, antraege, absage = null } = {}) {
  const typ = n && n.typ;
  if (typ === "abwesenheit_konflikt") {
    const m = KONFLIKT.exec(t(n.text));
    // la personne : sa cloche lui dit « du musst nicht antreten » ; elle la garde jusqu'à ce que le jour soit passé
    if (!m) { const x = KONFLIKT_MA.exec(t(n.text)); return !!x && iso(x[1], x[2], x[3]) < heute; }
    const tag = iso(m[2], m[3], m[4]);
    if (tag < heute) return true;
    const plan = planAmTag(weeks, tag);
    return !!plan && !plan.some((e) => seine(e, { name: m[1] }));
  }
  if (typ === "ma_problem") {
    const m = nachrichtVon(n, msgs);
    return !!m && !!t(m.maId) && msgs.some((x) => x && x.from === "dispo" && t(x.maId) === t(m.maId) && t(x.ts) > t(m.ts) && !istAutomatisch(x));
  }
  if (typ === "ma_absage") {
    const a = absage && absage.lesen(t(n.text));
    if (!a || !a.tag) return false;
    if (a.tag < heute) return true;
    const m = nachrichtVon(n, msgs); if (!m) return false;
    if (absage.zugesagt(m)) return true;
    const plan = planAmTag(weeks, a.tag); if (!plan) return false;
    const hat = plan.filter((e) => seine(e, m));
    // une Baustelle renommée ne ferme rien : son ancien nom doit encore exister au plan de ce jour
    return !hat.length || (!hat.some((e) => glatt(e.baustelle) === glatt(a.baustelle)) && plan.some((e) => glatt(e.baustelle) === glatt(a.baustelle)));
  }
  if (typ === "au_eingegangen") {
    const id = t(n.id).replace(/^au-eingegangen:/, ""), a = (Array.isArray(antraege) ? antraege : []).find((x) => x && t(x.id) === id);
    if (!a) return false;
    const da = a.auNachgereicht && typeof a.auNachgereicht === "object" ? t(a.auNachgereicht.am) : "";
    return ["genehmigt", "abgelehnt", "storniert"].includes(a.status) && !!t(a.entschieden) && t(a.entschieden) > da;
  }
  return false;
}
export const erledigteIds = (liste, kontext) => [...new Set((liste || []).filter((n) => n && n.id && istErledigt(n, kontext)).map((n) => String(n.id)))];

const tor = async () => (await import("./repository.js")).notificationsRepository;
const still = (p) => p.catch((e) => { console.warn("[notifications] erledigte Glocke", e && e.message); return { entfernt: 0, ids: [] }; });
/** Ferme ces cloches, chez tout le monde. Jamais attendu, ne lève jamais. */
export function glockenErledigt(ids, { an = erledigtSiebenAn(), repo = tor } = {}) {
  const liste = an ? [...new Set((ids || []).filter(Boolean).map(String))] : [];
  return liste.length ? still((async () => ({ ids: liste, entfernt: Number(((await (await repo()).zurueckziehenAlle(liste)) || {}).entfernt) || 0 }))()) : null;
}
/** Ferme les cloches posées de ces types que `welche` désigne (identifiants qui portent une heure : on les relit). */
export function glockenErledigtWo(typen, welche, { an = erledigtSiebenAn(), repo = tor } = {}) {
  if (!an) return null;
  return still((async () => {
    const r = await repo(), ids = ((await r.meldungenVomTyp(typen)) || []).filter((n) => n && n.id && welche(n)).map((n) => String(n.id));
    return { ids, entfernt: ids.length ? Number(((await r.zurueckziehenAlle(ids)) || {}).entfernt) || 0 : 0 };
  })());
}
/** Le Mitarbeiter a supprimé son « Problem » : ses cloches tombent (l'Absage a déjà ce geste, absageZurueck1124.js). */
export function problemGlockeWeg(m, wege = {}) {
  if (!m || m.from !== "ma" || m.topic !== "problem" || !m.id || /^🚨/u.test(t(m.text))) return null;   // un Notfall supprimé garde sa cloche (voulu, M3 22.11) : il porte le même Thema et les mêmes identifiants
  let rollen; try { rollen = maMeldungEmpfaenger(); } catch { return null; }
  return glockenErledigt(maMeldungNotifs("problem", { msgId: m.id, text: "·", rollen }).map((n) => n.id), wege);
}
/** Les lecteurs de l'Absage : ceux du Fall « Absage gemeldet », jamais recopiés. */
export async function absageLeser(liste) {
  if (!(liste || []).some((n) => n && n.typ === "ma_absage")) return null;
  const [{ absageLesen, ohneZugesagte }, { wochenEintrag }, { sGetStand }] = await Promise.all([
    import("../planspielFassung/direkt/teile/absage_gemeldet.js"), import("../../lib/wochenEintrag.js"), import("../../lib/storage.js")]);
  const c = await sGetStand("state:conf2", null).catch(() => ({ wert: null, gefallen: true }));
  return { lesen: absageLesen, zugesagt: (m) => !c.gefallen && !!c.wert && ohneZugesagte([m], c.wert, wochenEintrag).length === 0 };
}
/** Un tour du bureau : les cloches posées, celles qui sont réglées, un seul retrait. */
export async function erledigtLauf(kontext, repo = tor) {
  const r = await repo(), liste = await r.meldungenVomTyp([...ERLEDIGT_TYPEN]);
  const ids = erledigteIds(liste, { ...kontext, absage: await absageLeser(liste) });
  if (ids.length) await r.zurueckziehenAlle(ids);
  return ids;
}
/** L'Einsatzleitung (la seule à qui l'avis s'adresse) a cette Baustelle sous les yeux depuis deux secondes : ses « Foto hinzugefügt » tombent.
 *  Un autre profil qui regarde ne ferme rien. Rend le nettoyage de l'effet. */
export function postfachGesehen(baustelleKey, drole, { an = erledigtSiebenAn(), repo = tor, warte = 2000 } = {}) {
  if (!an || !baustelleKey || drole !== "einsatzleiter") return undefined;
  const z = setTimeout(() => { glockenErledigtWo(["postfach_eingang"], (n) => String(n.id).startsWith(`postfach-eingang:${baustelleKey}:`), { an, repo }); }, warte);
  return () => clearTimeout(z);
}
