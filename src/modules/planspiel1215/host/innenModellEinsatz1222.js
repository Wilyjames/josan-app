// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE de l'intérieur modèle « Einsatzleitung » (clé planspiel:innen_modell_1222,
//  AUS : ce fichier n'est jamais chargé). LECTURE SEULE. Il ne lit que par les portes EXISTANTES des intérieurs (leurs clés, leurs
//  droits, leurs « nicht gelesen ») et réduit chaque source à une liste blanche avant le modèle pur (lesen/innen/modell1222/) :
//   · le Wochenplan que l'hôte a déjà (weeks) → les Einsätze par lib/woche.js#weekEinsaetze, LA règle de l'app pour la Zusage, la
//     Durchführung et les heures nettes ; ne sortent que : Kasten, jour, personne, Funktion, trois états ;
//   · sperren (qui est absent, jamais le motif), Fuhrpark, Fahrgemeinschaft, Unterkunft, Tankanfragen : innenQuellenJe / innenSperren1220 ;
//   · l'état des Leistungsnachweise : lnState que le Leitstand a déjà lu.
//  Une lecture tombée ou refusée : la source manque, le modèle dit « nicht gelesen ». Rien n'est écrit, aucune minuterie.
// ============================================================
import { einsatzModell, NG } from "../lesen/innen/modell1222/einsatzWoche.js";
import { innenSperren1220 } from "./innenSperrenLesen1220.js";
import { innenQuellenJe } from "./innenQuellenJe.js";
import { tankanfragenFlach } from "./innenQuellen1220.js";
import { materialAusWeeks } from "./innenBauMaterial1220.js";
import { schichtIdentitaet } from "./innenSchichtIdentitaet1222.js";   // C2-LUECKEN-A 1222 (concept 5.4)
import { kwGrenzen, kwVon } from "../lesen/innen/kw.js";
import { isoTag } from "../lesen/innen/_innen.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const FREI = "Offene Stelle";   // la place vide ajoutée à une COPIE du jour : sa durée nette est celle de la Schicht, même sans personne

/** La semaine de l'app → les Einsätze réduits, la durée nette et le Soll de chaque Schicht. `P` = { weekEinsaetze, bestaetigungsStand,
 *  bestaetigungsTorLesen, sollNormalisieren } (portes des bancs). null si la semaine manque. */
export function einsaetzeAus(woche, P) {
  if (!istObj(woche) || !Array.isArray(woche.blocks)) return null;
  const blocks = woche.blocks.map((b) => (istObj(b) ? { ...b, pers: [...(Array.isArray(b.pers) ? b.pers : []), { perDay: Array.from({ length: 7 }, () => ({ gemeldet: FREI })) }] } : b));
  const netto = {}, soll = {}, einsaetze = [];
  let durchGelesen = false;
  for (const e of P.weekEinsaetze({ ...woche, blocks })) {
    const k = `${e.block}-${e.tag}`;
    if (e.konstatOffen === true || e.durchgefuehrt === true) durchGelesen = true;
    if (e.name === FREI) { if (Number(e.net) > 0) netto[k] = Number(e.net); continue; }
    const nein = !!(e.wirk && e.wirk.label === "Nicht durchgeführt");
    einsaetze.push({ kasten: e.block, tag: e.tag, maId: e.maId || null, name: e.name, funktion: e.funktion || null, bestaetigt: P.bestaetigungsStand({ ...e, monday: woche.monday }),
      durch: e.durchgefuehrt === true ? "ja" : nein ? "nein" : e.konstatOffen === true ? "offen" : NG, lnHaken: e.ln === true });
  }
  woche.blocks.forEach((b, bi) => {
    const s = istObj(b) ? P.sollNormalisieren(b.soll) : null; if (!s) return;
    const n = s.reduce((a, x) => a + x.anzahl, 0);
    for (let d = 0; d < 7; d++) soll[`${bi}-${d}`] = n;
  });
  return { einsaetze, nettoJeSchicht: netto, soll, bestaetigungGelesen: !!P.bestaetigungsTorLesen(), durchfuehrungGelesen: durchGelesen };
}

const REGELN = () => Promise.all([import("../../../lib/woche.js"), import("../../../lib/sollBesetzung.js")])
  .then(([W, S]) => ({ weekEinsaetze: W.weekEinsaetze, bestaetigungsStand: W.bestaetigungsStand, bestaetigungsTorLesen: W.bestaetigungsTorLesen, sollNormalisieren: S.sollNormalisieren }));

/** Toutes les lectures, puis le modèle. `jeLaden`, `sperrenLaden`, `regeln` : les portes des bancs. null = rien de lisible (la vue d'hier). */
export async function einsatzModellLesen(basis, { profil = null, heute = null, kw = null, rechte = null, an, jeLaden = innenQuellenJe, sperrenLaden = innenSperren1220, regeln = REGELN } = {}) {
  const q = istObj(basis) ? basis : {};
  const je = async (domaene, ansichten) => { try { const r = await jeLaden(domaene, q, { mod: { ANSICHTEN: ansichten }, rechte, an, profil }); return istObj(r) ? r : {}; } catch { return {}; } };
  const [sp, fu, fg, un, kr, P] = await Promise.all([
    Promise.resolve().then(() => sperrenLaden("wochenplan", q, { an, rechte })).catch(() => q),
    je("fuhrpark", ["fzliste", "fzzuord"]), je("fahrgemeinschaft", ["fahrgemeinschaft"]), je("unterkunft", ["unterkunft"]), je("kraftstoff", ["fuel"]),
    Promise.resolve().then(regeln).catch(() => null),
  ]);
  const g = kwGrenzen(kw || (heute ? kwVon(heute) : null));
  const woche = g && Array.isArray(q.weeks) ? q.weeks.find((w) => { const m = istObj(w) ? isoTag(w.monday) : null; return !!m && m >= g.von && m <= g.bis; }) || null : null;
  let E; try { E = P ? einsaetzeAus(woche, P) : null; } catch { E = null; }
  if (woche && !E) return null;   // les règles de l'app n'ont pas répondu : jamais une semaine « vide » à la place
  let mat; try { mat = materialAusWeeks(q.weeks, { baustellen: q.baustellen }); } catch { mat = null; }
  const identitaet = await schichtIdentitaet(woche, { weeks: q.weeks, projekte: q.projekteZeichen, rechte });
  const U = istObj(fu.uebersicht) ? fu.uebersicht : null;
  return einsatzModell({ weeks: q.weeks, mitarbeiter: q.mitarbeiter, baustellen: q.baustellen, lnState: q.lnState, ...(E || {}), identitaet, sperren: sp && sp.sperren, fahrzeuge: U && U.fahrzeuge, zuordnungen: U && U.zuordnungen,
    fahrgemeinschaften: fg.fahrgemeinschaften, vorschlaege: fg.vorschlaege, unterkuenfte: un.unterkuenfte, tankanfragen: tankanfragenFlach(kr.leitstand), material: mat && mat.material }, { profil, heute, kw, rechte });
}
