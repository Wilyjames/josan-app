// Z5 · 23.12.2026 — LE CONDUCTEUR EST ABSENT : SES PASSAGERS L'APPRENNENT.
// Joué dans l'app montée : 05:15, le conducteur se dit malade, l'Einsatzleitung confirme. Sa Fahrgemeinschaft restait « Bestätigt »,
// Fahrer à son nom ; ni les deux passagers ni la Dispo Fahrgemeinschaft n'apprenaient rien, même en ouvrant l'écran : le contrôle
// du jour ne lisait que les noms du plan, jamais les absences.
// Sous `fahrgemeinschaft:fahrer_abwesend_1223` = "an" (AUS sinon). Le motif (krank, Urlaub) n'est jamais dit : « fällt aus ».
import { schalterAn } from "../../lib/schalterKarte.js";
import { sGet } from "../../lib/storage.js";
import { clean, gleicherName } from "../../lib/format.js";
import { heuteIso, berlinDatum } from "../../lib/dates.js";
import { buildAbsences, isAbsent } from "../../lib/woche.js";
import { abwesenheitUnentschieden } from "../abwesenheit/logic.js";
import { fgFahrerFehltGlockenId } from "./glocken.js"; import { mitHandfahrten } from "./handfahrten1223.js";

export const FAHRER_ABWESEND_SCHALTER = "fahrgemeinschaft:fahrer_abwesend_1223";
export const fahrerAbwesendAn = () => { try { return schalterAn(FAHRER_ABWESEND_SCHALTER) === true; } catch { return false; } };
const tag = (x) => clean(x).slice(0, 10);
const ist = (p, a) => !!p && (clean(p.maId) && clean(a.maId) ? clean(p.maId) === clean(a.maId) : gleicherName(p.name, a.name));
/** Le même id que le contrôle du jour (repository.js, aktualitaetPruefen) : un passager n'est prévenu qu'une fois. */
const mitfahrerId = (fg, m) => `fg-ausfall:${fg.id}:${m.maId}`;

/** Les trajets confirmés (« Problem » : le contrôle du jour est déjà passé), d'aujourd'hui à la fin de l'absence, que la personne absente devait conduire. */
export function fahrtenOhneFahrer(a, liste, heute = heuteIso()) {
  const von = tag(a && a.von), bis = tag(a && a.bis) || von;
  if (!von) return [];
  return (Array.isArray(liste) ? liste : []).filter((fg) => fg && ["Bestätigt", "Problem"].includes(fg.status) && !fg.durchgefuehrt && !fg.fahrerFehlt && ist(fg.fahrer, a)
    && tag(fg.datum) >= heute && tag(fg.datum) >= von && tag(fg.datum) <= bis).sort((x, y) => tag(x.datum).localeCompare(tag(y.datum)));
}

const wann = (fg, heute) => `${tag(fg.datum) === heute ? "heute" : berlinDatum(tag(fg.datum))}${clean(fg.abfahrtZeit) ? `, ${clean(fg.abfahrtZeit)}` : ""}`;
/** Les cloches, pures : une à la Dispo Fahrgemeinschaft par jour, une par passager. */
export function fahrerAbwesendGlocken(a, liste, heute = heuteIso(), seit = new Date().toISOString()) {   // `seit` : retirée puis confirmée de nouveau, la même cloche re-sonne (glocke:keine_auferstehung_1064)
  const fgs = fahrtenOhneFahrer(a, liste, heute), raus = [], maId = clean(a && a.maId), fahrer = clean(a && a.name) || "Der Fahrer";
  for (const t of [...new Set(fgs.map((fg) => tag(fg.datum)))]) {
    const l = fgs.filter((fg) => tag(fg.datum) === t), leute = l.flatMap((fg) => fg.mitfahrer || []).filter((m) => m && !ist(m, a));
    raus.push({ id: fgFahrerFehltGlockenId(maId || fahrer, t), an: "dispo:fahrgemeinschaft", typ: "fahrgemeinschaft_fahrer_fehlt",
      prioritaet: t === heute ? "kritisch" : "wichtig", titel: `Fahrer fällt aus: ${wann(l[0], heute)}`,
      text: `${fahrer} fährt nicht: ${l.map((fg) => fg.baustelle || "—").join(", ")}. `
        + (leute.length ? `Ohne Fahrt: ${leute.map((m) => clean(m.name)).filter(Boolean).join(", ")}. Bitte neuen Fahrer setzen.` : "Es fährt niemand mit."),
      ziel: { view: "fahrgemeinschaft" }, seit });
  }
  for (const fg of fgs) for (const m of fg.mitfahrer || []) if (m && clean(m.maId) && !ist(m, a))
    raus.push({ id: mitfahrerId(fg, m), an: "ma:" + m.maId, typ: "fahrgemeinschaft_fahrer_ausgefallen", prioritaet: tag(fg.datum) === heute ? "kritisch" : "wichtig",
      titel: `Deine Fahrt ${wann(fg, heute)}: Fahrer fällt aus`,
      text: `${fg.baustelle || "Deine Schicht"}: ${fahrer} fährt nicht. Du bekommst Bescheid, sobald ein neuer Fahrer feststeht.`, ziel: { view: "plan" }, seit, fahrtTag: tag(fg.datum), fahrerWeg: fahrer });
  return raus;
}
const dochId = (fg, m) => `fg-faehrt-doch:${fg.id}:${m.maId}`;
/** L'accord est retiré. Le passager a pu lire la première cloche, ou la recevoir sur son téléphone : on lui dit où cela en est.
 *  « → offen » : rien n'est décidé, on ne promet pas que le conducteur roule. Refusée ou annulée : il roule. */
export function fahrerDochGlocken(a, liste, heute = heuteIso(), seit = new Date().toISOString(), offen = false) {
  const fahrer = clean(a && a.name) || "Der Fahrer";
  return fahrtenOhneFahrer(a, liste, heute).flatMap((fg) => (fg.mitfahrer || []).filter((m) => m && clean(m.maId) && !ist(m, a)).map((m) => ({
    id: dochId(fg, m), an: "ma:" + m.maId, typ: "fahrgemeinschaft_fahrer_ausgefallen", prioritaet: tag(fg.datum) === heute ? "kritisch" : "wichtig",
    titel: `Deine Fahrt ${wann(fg, heute)}: ${offen ? "Fahrer noch offen" : "Der Fahrer fährt doch"}`, text: `${fg.baustelle || "Deine Schicht"}: ${offen ? `Ob ${fahrer} fährt, wird noch geprüft. Du bekommst Bescheid.` : `${fahrer} fährt.`}`, ziel: { view: "plan" }, seit })));
}
/** Le Plan du passager : ce conducteur, ce jour-là, est-il annoncé absent par une cloche encore debout ? */
export const fahrerFehltLaut = (glocken, datum, fahrer) => (glocken || []).some((g) => g && g.fahrerWeg && clean(g.fahrtTag) === tag(datum)
  && (fahrer || []).some((n) => gleicherName(n, g.fahrerWeg)));

/** Les deux registres : les Fahrgemeinschaften confirmées et les Fahrten saisies au bureau (« Neue Fahrt »). */
const fgListe = async () => { const [s, h] = await Promise.all([sGet("state:fahrgemeinschaften", null), sGet("state:fahrgemeinschaft", null).catch(() => null)]);
  return mitHandfahrten((s && s.fahrgemeinschaften) || [], (h && h.fahrten) || []); };
const port = async () => (await import("../notifications/repository.js")).notificationsRepository;
// « → offen » écrit « eingereicht » dans l'app (MA-RECETTE, 23.12) : le juge des absences décide, pas une seconde liste.
const nochOffen = (status) => abwesenheitUnentschieden(status) || clean(status) === "offen";
/** Rouverte puis refusée, annulée ou effacée : aucun accord ne change, mais le passager attend encore la réponse. */
export const fahrerNachWiederoeffnen = (vorher, nachher) => !!vorher && nochOffen(vorher.status) && !!clean(vorher.entscheidGrund)
  && (!nachher || ["abgelehnt", "storniert"].includes(clean(nachher.status)));
/** Refusée ou annulée, puis remise « → offen » (MA-RECETTE, 23.12) : « Der Fahrer fährt doch » n'est plus vrai, rien n'est décidé. */
export const fahrerWiederOffen = (vorher, nachher) => !!vorher && !!nachher && ["abgelehnt", "storniert"].includes(clean(vorher.status)) && nochOffen(nachher.status);
/** À l'accord d'une absence (« an »), à son retrait (« ab ») ou quand un refus est rouvert (« frage »). Ne jette jamais : la décision est déjà écrite. */
export async function fahrerAbwesendFolge(uebergang, a, { sage = () => {}, liste = null, glocke = null } = {}) {
  if (!fahrerAbwesendAn() || !a || !uebergang) return null;
  try {
    if (uebergang === "frage") {   // seul un passager à qui l'on a déjà écrit reçoit la suite : sans cloche debout, il n'a jamais rien su et n'apprend rien
      const n = glocke || await port(); let ersetzt = 0;
      for (const g of fahrerDochGlocken(a, liste || await fgListe(), undefined, undefined, true)) if (((await n.zurueckziehenAlle([g.id])) || {}).entfernt > 0) { await n.sende(g); ersetzt++; }
      return { ersetzt };
    }
    const alle = liste || await fgListe(), l = fahrerAbwesendGlocken(a, alle),
      n = glocke || await port();
    if (!l.length) return { gemeldet: 0 };
    if (uebergang === "ab") {
      await n.zurueckziehenAlle(l.map((g) => g.id));
      for (const g of fahrerDochGlocken(a, alle, undefined, undefined, nochOffen(a.status))) await n.sende(g);
      return { zurueck: l.length };
    }
    const doch = fahrerDochGlocken(a, alle).map((g) => g.id); if (doch.length) await n.zurueckziehenAlle(doch);   // le « fährt doch » d'avant ne vaut plus
    for (const g of l) await n.sende(g);
    const m = new Set(l.map((g) => g.an).filter((x) => x.startsWith("ma:"))).size;
    if (m) sage(`⚠ ${clean(a.name)} war Fahrer: ${m === 1 ? "1 Mitfahrer" : `${m} Mitfahrer`} ohne Fahrt. Die Fahrgemeinschaft weiß Bescheid.`, "warn");
    return { gemeldet: l.length };
  } catch (e) { console.warn("[fahrgemeinschaft] Fahrer abwesend", e); sage("⚠ Mitfahrer nicht benachrichtigt: bitte direkt Bescheid geben", "warn"); return { fehler: true }; }
}

/** Le contrôle du jour : un absent n'est plus « eingeplant ». AUS, ou absences non lues : la liste telle quelle. */
export async function ohneAbwesende(eintraege, datum) {
  if (!fahrerAbwesendAn()) return eintraege;
  const antraege = await sGet("state:antraege", null).catch(() => null);
  if (!Array.isArray(antraege)) return eintraege;
  const abs = buildAbsences(antraege), d = new Date(`${tag(datum)}T12:00:00`);
  return (eintraege || []).filter((e) => !(e && e.name && isAbsent(abs, e.name, d)));
}
