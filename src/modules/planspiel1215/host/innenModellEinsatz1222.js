// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — L'HÔTE de l'intérieur modèle « Einsatzleitung » (clé planspiel:innen_modell_1222,
//  AUS : ce fichier n'est jamais chargé). LECTURE SEULE. Il ne lit que par les portes EXISTANTES des intérieurs (leurs clés, leurs
//  droits, leurs « nicht gelesen ») et réduit chaque source à une liste blanche avant le modèle pur (lesen/innen/modell1222/) :
//   · le Wochenplan que l'hôte a déjà (weeks) → les Einsätze par lib/woche.js#weekEinsaetze, LA règle de l'app pour la Zusage, la
//     Durchführung et les heures nettes ; ne sortent que : Kasten, jour, personne, Funktion, trois états ;
//   · sperren (qui est absent, jamais le motif), Fuhrpark, Fahrgemeinschaft, Unterkunft, Tankanfragen : innenQuellenJe / innenSperren1220 ;
//   · l'état des Leistungsnachweise : lnState que le Leitstand a déjà lu ;
//   · « Freigegeben » : le STATUT seul de l'Ist-Zeit (state:ist → nurFreigabeStatus, jamais une heure ni un montant) ; « Bilanz » : les
//     quantités en heures appelées au LV du projet (lvAbrufe.js, jamais un prix) ; « System » : les erreurs répétées de la Diagnose, déjà lues
//     par le Leitstand pour la Geschäftsführung et l'Administrator. Les mêmes lectures que la Kette der Stunde (stundenKetteLaden.js#wahrLesen).
//  Une lecture tombée ou refusée : la source manque, le modèle dit « nicht gelesen ». Rien n'est écrit, aucune minuterie.
// ============================================================
import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { INNEN_QUELLEN } from "./plan1222/innen/grund.js";
import { einsatzModell, NG } from "../lesen/innen/modell1222/einsatzWoche.js";
import { innenSperren1220 } from "./innenSperrenLesen1220.js";
import { innenQuellenJe } from "./innenQuellenJe.js";
import { tankanfragenFlach } from "./innenQuellen1220.js";
import { materialAusWeeks } from "./innenBauMaterial1220.js";
import { schichtIdentitaet } from "./innenSchichtIdentitaet1222.js";   // C2-LUECKEN-A 1222 (concept 5.4)
import { kwGrenzen, kwVon } from "../lesen/innen/kw.js";
import { QUELLEN_F2B } from "../../zwillingRegler/leitstand/quellenF2b.js";
import { uhrVon } from "../lesen/innen/modell1222/schichtZeit1223.js";
import { isoTag } from "../lesen/innen/_innen.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
/** Combien d'erreurs reviennent (règle du Leitstand : la même erreur, deux jours sur quatorze) ; non lue : null. */
export const diagnoseZahl = (rows) => { const r = Array.isArray(rows) ? QUELLEN_F2B.diagnose(rows) : null; return r ? r.faelle.length : null; };
const FREI = "Offene Stelle";   // la place vide ajoutée à une COPIE du jour : sa durée nette est celle de la Schicht, même sans personne

/** La semaine de l'app → les Einsätze réduits, la durée nette et le Soll de chaque Schicht. `P` = { weekEinsaetze, bestaetigungsStand,
 *  bestaetigungsTorLesen, sollNormalisieren } (portes des bancs). null si la semaine manque. */
export function einsaetzeAus(woche, P, { ist = null, projekte = null, durch = undefined } = {}) {
  if (!istObj(woche) || !Array.isArray(woche.blocks)) return null;
  const blocks = woche.blocks.map((b) => (istObj(b) ? { ...b, pers: [...(Array.isArray(b.pers) ? b.pers : []), { perDay: Array.from({ length: 7 }, () => ({ gemeldet: FREI })) }] } : b));
  const netto = {}, soll = {}, fehlen = {}, einsaetze = [], abruf = {}, materialStand = {}, aktiv = Array.isArray(projekte) && P.aktiveProjekte ? P.aktiveProjekte(projekte) : null;
  /* 23.12. : l'état lu par host/innenW1Lesen1222.js (la liste de l'écran Durchführung). Avant, il dépendait d'un écran ouvert plus tôt dans la même session. */
  const montag = isoTag(woche.monday), dj = Array.isArray(durch) ? new Map(durch.filter((x) => x.montag === montag).map((x) => [`${x.bi}|${x.d}|${x.pi}`, x.st])) : null;
  let durchGelesen = !!dj;
  for (const e of P.weekEinsaetze({ ...woche, blocks })) {
    const k = `${e.block}-${e.tag}`;
    if (durch === undefined && (e.konstatOffen === true || e.durchgefuehrt === true)) durchGelesen = true;
    const dst = dj ? dj.get(`${e.block}|${e.tag}|${e.pi}`) || "offen" : null;
    if (e.name === FREI) { if (Number(e.net) > 0) netto[k] = Number(e.net); continue; }
    const nein = !!(e.wirk && e.wirk.label === "Nicht durchgeführt");
    einsaetze.push({ kasten: e.block, tag: e.tag, maId: e.maId || null, name: e.name, funktion: e.funktion || null, bestaetigt: P.bestaetigungsStand({ ...e, monday: woche.monday }),
      durch: dst ? { durchgefuehrt: "ja", nicht_durchgefuehrt: "nein" }[dst] || "offen" : durch === null ? NG : e.durchgefuehrt === true ? "ja" : nein ? "nein" : e.konstatOffen === true ? "offen" : NG, lnHaken: e.ln === true, frei: ist ? !!(ist[e.id] && ist[e.id].st === "ok") : null });
    if (aktiv && abruf[k] == null) { const p = aktiv.find((x) => { try { return P.gehoertZuProjekt(x, e); } catch { return false; } }), tag = p ? P.tagIso(woche.monday, e.tag) : null, h = tag ? P.bilanzStunden(p, tag, tag) : null; abruf[k] = h == null ? "ohne" : h > 0 ? "ja" : "offen"; }
  }
  woche.blocks.forEach((b, bi) => {
    if (!istObj(b)) return;
    const s = P.sollNormalisieren(b.soll), n = s ? s.reduce((a, x) => a + x.anzahl, 0) : 0;
    for (let d = 0; d < 7; d++) {   // une ligne avec Funktion et sans nom est une place demandée (« Posten offen » du Wochenplan)
      const da = einsaetze.filter((e) => e.kasten === bi && e.tag === d).length, l = P.postenOffen ? P.postenOffen(b, d) : null, m = n || (l && l.length ? da + l.reduce((a, x) => a + x.fehlt, 0) : 0);
      if (m) soll[`${bi}-${d}`] = m;
      if (P.materialDerSchicht) materialStand[`${bi}-${d}`] = P.materialDerSchicht(b, d);
      if (l) fehlen[`${bi}-${d}`] = l;   // la règle de l'écran, fonction par fonction : deux personnes d'une autre Funktion ne remplissent pas la place
    }
  });
  return { ...(aktiv ? { abruf } : {}), einsaetze, nettoJeSchicht: netto, soll, fehlen, ...(P.materialDerSchicht ? { materialStand } : {}), bestaetigungGelesen: !!P.bestaetigungsTorLesen(), durchfuehrungGelesen: durchGelesen };
}

export const REGELN = () => Promise.all([import("../../../lib/woche.js"), import("../../../lib/sollBesetzung.js"), import("../../zwillingRegler/leitstand/lvAbrufe.js"), import("../../projekte/logic.js"), import("../../../lib/dates.js"), import("../lesen/innen/modell1222/domaenen/_w1.js")])
  .then(([W, S, L, J, D, W1]) => ({ postenOffen: W1.postenOffen, materialDerSchicht: W1.materialDerSchicht, aktiveProjekte: L.aktiveProjekte, bilanzStunden: L.bilanzStunden, gehoertZuProjekt: J.gehoertZuProjekt, tagIso: (m, i) => { const d = D.dayDate(m, i); return d ? D.isoDay(d) : null; }, weekEinsaetze: W.weekEinsaetze, bestaetigungsStand: W.bestaetigungsStand, bestaetigungsTorLesen: W.bestaetigungsTorLesen, sollNormalisieren: S.sollNormalisieren }));

/** Le statut de Freigabe et les projets, comme la Kette der Stunde les lit ; seulement ce que ce profil ouvre, réduit aussitôt. */
async function freigabeLesen(rechte) {
  const hat = (...v) => Array.isArray(rechte) && v.some((x) => rechte.includes(x));
  const [{ sGetStand }, { nurFreigabeStatus }] = await Promise.all([import("../../../lib/storage.js"), import("../../zwillingRegler/leitstand/laden.js")]);
  const eins = async (k) => { try { const r = await sGetStand(k, null); return r && !r.gefallen ? r.wert : null; } catch { return null; } };
  const [ist, projekte] = await Promise.all([hat("durchfuehrung", "zeitbefund") ? eins("state:ist") : null, hat("projekte") ? eins("state:projekte") : null]);
  return { ist: nurFreigabeStatus(ist), projekte: Array.isArray(projekte) ? projekte : null };
}

/** L'état de la Durchführung (jamais le motif), par la lecture que les autres maisons ont déjà ; sans l'écran : undefined, la règle d'hier. */
async function durchfuehrungLesen(q, rechte) {
  if (!Array.isArray(rechte) || !rechte.includes("durchfuehrung") || !Array.isArray(q.weeks)) return undefined;
  const v = await (await import("./innenW1Lesen1222.js")).W1_LESEN.durchfuehrung(q);
  return Array.isArray(v) ? v : null;
}

/** La porte de planification de l'app sur les Nachweise (host/nachweisGilt1223.js) ; refusée : null. */
const nachweiseLesen = async (q) => (await import("./nachweisGilt1223.js")).nachweisLesen({ weeks: q.weeks, mitarbeiter: q.mitarbeiter });

/** Une clé du magasin tombée rend une liste VIDE ou la copie de l'appareil (sGet ne jette pas) : la source est alors absente, donc « nicht gelesen »,
 *  jamais « kein Fahrzeug zugeordnet » ni « keine Fahrgemeinschaft eingetragen ». */
export function ohneGefallene(domaene, r, fehler = leseFehlerFuer) {
  const weg = Object.entries(INNEN_QUELLEN[domaene] || {}).filter(([n, q]) => { try { return n in r && q.key.length > 0 && !!fehler(q.key); } catch { return false; } }).map(([n]) => n);
  return weg.length ? Object.fromEntries(Object.entries(r).filter(([n]) => !weg.includes(n))) : r;
}

/** Toutes les lectures, puis le modèle. `jeLaden`, `sperrenLaden`, `regeln` : les portes des bancs. null = rien de lisible (la vue d'hier). */
export async function einsatzModellLesen(basis, { profil = null, heute = null, kw = null, rechte = null, an, jeLaden = innenQuellenJe, sperrenLaden = innenSperren1220, regeln = REGELN, freigabe = freigabeLesen, durchLesen = durchfuehrungLesen, merk = null, nachweisLesen = merk ? (q) => merk.w1.nachweise(q, rechte, profil) : nachweiseLesen, uhr = uhrVon(heute), fehler = leseFehlerFuer } = {}) {
  const q = istObj(basis) ? basis : {};
  const je = async (domaene, ansichten) => { try { const r = await jeLaden(domaene, q, { mod: { ANSICHTEN: ansichten }, rechte, an, profil }); return istObj(r) ? ohneGefallene(domaene, r, fehler) : {}; } catch { return {}; } };
  const [sp, fu, fg, un, kr, P, FR, durch, nachweise] = await Promise.all([
    Promise.resolve().then(() => sperrenLaden("wochenplan", q, { an, rechte })).catch(() => q),
    je("fuhrpark", ["fzliste", "fzzuord"]), je("fahrgemeinschaft", ["fahrgemeinschaft"]), je("unterkunft", ["unterkunft"]), je("kraftstoff", ["fuel"]),
    Promise.resolve().then(regeln).catch(() => null), Promise.resolve().then(() => freigabe(rechte)).catch(() => ({})),
    Promise.resolve().then(() => durchLesen(q, rechte)).catch(() => null), Promise.resolve().then(() => nachweisLesen(q)).catch(() => null),
  ]);
  const g = kwGrenzen(kw || (heute ? kwVon(heute) : null));
  const woche = g && Array.isArray(q.weeks) ? q.weeks.find((w) => { const m = istObj(w) ? isoTag(w.monday) : null; return !!m && m >= g.von && m <= g.bis; }) || null : null;
  let E; try { E = P ? einsaetzeAus(woche, P, { ...(FR || {}), durch }) : null; } catch { E = null; }
  if (woche && !E) return null;   // les règles de l'app n'ont pas répondu : jamais une semaine « vide » à la place
  let mat; try { mat = materialAusWeeks(q.weeks, { baustellen: q.baustellen }); } catch { mat = null; }
  const identitaet = await schichtIdentitaet(woche, { weeks: q.weeks, projekte: q.projekteZeichen, rechte });
  const U = istObj(fu.uebersicht) ? fu.uebersicht : null;
  return einsatzModell({ weeks: q.weeks, mitarbeiter: q.mitarbeiter, baustellen: q.baustellen, lnState: q.lnState, ...(E || {}), diagnose: diagnoseZahl(q.diagnose), identitaet, sperren: sp && sp.sperren, fahrzeuge: U && U.fahrzeuge, zuordnungen: U && U.zuordnungen,
    fahrgemeinschaften: fg.fahrgemeinschaften, vorschlaege: fg.vorschlaege, fahrten: fg.fahrten || null, autos: fg.autos || null, nachweise: Array.isArray(nachweise) ? nachweise : null, unterkuenfte: un.unterkuenfte, tankanfragen: tankanfragenFlach(kr.leitstand), material: mat && mat.material }, { profil, heute, uhr, kw, rechte });
}
