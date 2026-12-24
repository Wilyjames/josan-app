// ============================================================
//  R34 · R1 (Écran-Test, 28.10) — « ✓ Rechnung dieser Baustelle zuordnen » :
//  le PREMIER clic n'écrivait que state:rechnungzuordnung. La Nr. et les RE du
//  Kasten partaient par `updateWeek` → la file de sauvegarde de l'écran
//  (400 ms, sans attente) : au rechargement, la box disait « OHNE RE » et
//  ZUGEORDNET (0) alors que le magasin de la Zuordnung disait « zugeordnet ».
//
//  UN GESTE = LA ZUORDNUNG ET LE PLAN, ATTENDUS TOUS LES DEUX. Le plan est
//  écrit ici, sur la semaine relue du magasin (sans déplacer la base de
//  l'écran), par la porte qui fusionne. S'il ne prend pas, la Zuordnung est
//  remise où elle était et le refus remonte à l'écran : aucun des deux
//  magasins ne dit une chose que l'autre ne dit pas.
// ============================================================
import { planungRepository } from "../../data/repositories/planung.js";
import { rechnungRepository, zuordnungGlockenZurueck, lnRechnungRueckwegAn, dokLesenR9 } from "./rechnungRepository.js";
import { dbPflichtenAn, reOhneLnGrund, kastenHatAngenommenesDokument } from "./rechnungLnPflicht.js";
import { DAYS_S, dayDate, isoDay } from "../../lib/dates.js";
import { rechnungZeitraum } from "./rechnung.js";
import { tt } from "../../i18n.js";
import { clean } from "../../lib/format.js";
import { kaestenJeRechnungsNr, istSammelZeile, nrmBst } from "../../lib/geld.js";

/** Le tag de semaine d'une box (`<tag>|<bi>`, management.js). */
export const tagDerBox = (e) => clean(String((e && e.key) || "").split("|")[0]);

// ============================================================
//  23.12.2026 — LE RE JOUR PAR JOUR. Une facture de lundi ne pouvait pas être confirmée tant que mardi n'avait
//  pas de LN : le geste posait le RE sur TOUS les jours du Kasten, le serveur (trg_05, R9) refusait la semaine
//  entière et l'écran montrait son texte brut. Un jour sans LN reste maintenant sans RE ; l'écran le nomme.
// ============================================================
/** Les documents acceptés au Postfach, lus seulement si un jour du Kasten n'a pas de LN. Illisibles : null (aucun jour couvert, comme au serveur). */
async function kastenGedeckt(key) {
  try { return kastenHatAngenommenesDokument(await dokLesenR9(), key); } catch { return false; }
}
/** Pur : les jours qui reçoivent le RE, et ceux qui attendent leur LN. */
export function reTageTeilen(block, tage, gedeckt = false) {
  const mit = [], ohne = [];
  for (const d of tage || []) {
    const D = block && block.days && block.days[d]; if (!D) continue;
    (gedeckt || clean(D.re) || !reOhneLnGrund(D) ? mit : ohne).push(d);
  }
  return { mit, ohne };
}
/** La même question pour plusieurs Kästen d'une semaine déjà lue ; `ziele` : { bi, key, gedeckteTage }. Rend Map bi → { mit, ohne }. */
export async function reTageJeZiel(woche, ziele) {
  const aus = new Map(), pflicht = dbPflichtenAn();
  for (const z of ziele || []) {
    const b = woche && woche.blocks && woche.blocks[z.bi];
    let t = reTageTeilen(b, z.gedeckteTage, !pflicht);
    if (t.ohne.length && await kastenGedeckt(z.key)) t = reTageTeilen(b, z.gedeckteTage, true);
    aus.set(z.bi, t);
  }
  return aus;
}
/** « RE noch offen: Di, Mi (LN fehlt) », ou "". */
export const reOffenText = (tage) => (tage && tage.length ? `${tt("RE noch offen")}: ${[...tage].sort((a, b) => a - b).map((d) => tt(DAYS_S[d])).join(", ")} (${tt("LN fehlt")})` : "");

// ============================================================
//  23.12.2026 — LE LN ET LE RE D'UN KASTEN DÉJÀ FACTURÉ MARCHENT ENSEMBLE.
//  · LN accepté après la facture : le jour restait « RE fehlt » jusqu'à ce que quelqu'un y pense. Il reçoit son RE,
//    sauf si la facture porte un Leistungszeitraum qui ne couvre pas ce jour (la personne décide alors).
//  · LN repris ou refusé après la facture : le RE restait seul, et le serveur (trg_05, R9) refusait alors TOUTE la
//    semaine — le refus du LN ne s'enregistrait pas dans le plan. Le RE du jour tombe avec son LN ; la Nr. reste.
// ============================================================
/** Pur : la facture `row` couvre-t-elle le jour `d` ? Sans Leistungszeitraum : oui, comme au geste « zuordnen ». */
export function rechnungDecktTag(row, monday, d) {
  const z = rechnungZeitraum(row); if (!z.hat) return true;
  const tag = isoDay(dayDate(monday, d));
  return isoDay(z.von) <= tag && tag <= isoDay(z.bis);
}
/** Écrit la case LN de `tage` dans le bloc (semaine en cours d'écriture), et le RE qui en découle. */
export function lnSetzenMitRe(w, bi, tage, an, rechnreg = null) {
  const b = w && w.blocks && w.blocks[bi]; if (!b) return;
  const nr = clean(b.rechnr);
  const row = nr ? ((rechnreg && rechnreg.rows) || []).find((r) => r && clean(r.nr) === nr) || null : null;
  (tage || []).forEach((d) => {
    const D = b.days && b.days[d]; if (!D) return;
    D.ln = an ? "X" : "";
    if (an) { if (nr && row && !clean(D.re) && rechnungDecktTag(row, w.monday, d)) D.re = "X"; }
    else if (clean(D.re) && dbPflichtenAn()) D.re = "";
  });
}

/** « RE fehlt », mit den Tagen und dem Grund: « RE fehlt: Mi · Di nicht im Leistungszeitraum · Do, Fr LN fehlt ».
 *  Woche oder Kasten nicht lesbar: nur « RE fehlt ». */
export function reFehltText(week, e, rechnreg = null) {
  const b = week && week.blocks && week.blocks[e && e.bi]; const kurz = tt("RE fehlt");
  if (!b) return kurz;
  const nr = clean(e.rechnr), row = ((rechnreg && rechnreg.rows) || []).find((r) => r && clean(r.nr) === nr) || null;
  const frei = [], fern = [], ohneLn = [];
  for (const d of e.tage || []) {
    const D = b.days && b.days[d]; if (!D || clean(D.re)) continue;
    (row && week.monday && !rechnungDecktTag(row, week.monday, d) ? fern : reOhneLnGrund(D) ? ohneLn : frei).push(d);
  }
  const namen = (l) => l.map((d) => tt(DAYS_S[d])).join(", ");
  const teile = [];
  if (fern.length) teile.push(`${namen(fern)} ${tt("nicht im Leistungszeitraum der Rechnung")}`);
  if (ohneLn.length) teile.push(`${namen(ohneLn)} ${tt("LN fehlt")}`);
  return `${kurz}${frei.length ? `: ${namen(frei)}` : ""}${teile.length ? ` · ${teile.join(" · ")}` : ""}`;
}

/** Pose (ou retire) la Nr. et les RE de la box dans la semaine DU MAGASIN, et
 *  attend l'écriture. Rend la semaine écrite. Lève si le plan ne la porte pas.
 *  `ohneLn` (tableau, facultatif) reçoit les jours laissés sans RE. */
export async function rechnungImPlanSetzen(e, nr, reOn, ohneLn = null) {
  const tag = tagDerBox(e);
  const server = tag ? await planungRepository.readWeek(tag, { basis: false }) : null;
  if (!server || !server.blocks || !server.blocks[e.bi])
    throw new Error(tt("Die Woche ist nicht geladen — der Plan wurde nicht geschrieben."));
  const w = JSON.parse(JSON.stringify(server));
  const b = w.blocks[e.bi];
  b.rechnr = nr || "";
  let tage = e.tage || [];
  if (reOn && dbPflichtenAn()) {
    let t = reTageTeilen(b, tage);
    if (t.ohne.length && await kastenGedeckt(e.key)) t = reTageTeilen(b, tage, true);
    tage = t.mit; if (ohneLn) ohneLn.push(...t.ohne);
  }
  tage.forEach((d) => { if (b.days && b.days[d]) b.days[d].re = reOn ? "X" : ""; });
  const r = await planungRepository.writeWeekZusammengefuehrt(tag, w);
  const woche = (r && r.woche) || w;
  const geschrieben = woche.blocks && woche.blocks[e.bi];
  if (!geschrieben || clean(geschrieben.rechnr) !== clean(nr || ""))
    throw new Error(tt("Der Plan hat die Rechnungs-Nr. nicht übernommen."));
  return woche;
}

/** LE GESTE ENTIER : la Zuordnung (la porte, qui note un mois clos depuis le
 *  28.10.2026 au lieu de le refuser), puis le plan.
 *  Le plan refusé → la Zuordnung revient à son état d'avant, et l'erreur dit
 *  les deux choses. Rend `{ woche, ohneLn }` (les jours sans LN, laissés sans RE). */
export async function rechnungZuordnenMitPlan({ e, nr, betrag = null, akteur, manuell = false }) {
  const vorher = ((await rechnungRepository.list()) || {})[e.key] || null;
  await rechnungRepository.bestaetigen({ key: e.key, nr, betrag, akteur, baustelle: e.title, manuell, tage: e.tage });
  try {
    const ohneLn = [];
    return { woche: await rechnungImPlanSetzen(e, nr, true, ohneLn), ohneLn };
  } catch (err) {
    const grund = String((err && err.message) || err);
    try {
      if (!vorher) await rechnungRepository.aufheben({ key: e.key, akteur, baustelle: e.title, grund: "Plan nicht gespeichert: " + grund, tage: e.tage });
      else if (vorher.abgelehnt) await rechnungRepository.ablehnen({ key: e.key, nr: vorher.nr, betrag: vorher.betrag, akteur: vorher.abgelehnt_von || akteur, baustelle: e.title, tage: e.tage, grund: vorher.abgelehnt_grund || "Plan nicht gespeichert" }); /* MOD-LN 1111 · 13 : l'état d'avant était un REFUS — il revient refusé, pas « bestätigt » */ else if (clean(vorher.nr) !== clean(nr) || String(vorher.betrag) !== String(betrag))
        await rechnungRepository[lnRechnungRueckwegAn() ? "zuruecksetzen" : "bestaetigen"]({ key: e.key, vorher, nr: vorher.nr, betrag: vorher.betrag, akteur, baustelle: e.title, manuell: !!vorher.manuell, grund: "Plan nicht gespeichert: " + grund, tage: e.tage });   // P3 P40 (F-PLAN-08) : sous ln:rechnung_rueckweg, `zuruecksetzen` rend l'état d'avant TEL QUEL (Zeitraum, auteur) ; AUS = ré-bestaetigen d'hier (`vorher` et `grund` ignorés par bestaetigen)
    } catch (zurueck) { console.warn("[ln] Zuordnung zurücksetzen", zurueck); } if (!vorher || String(vorher.nr || "") !== String(nr || "")) await zuordnungGlockenZurueck(e.key, nr);   // 24.12 · A5 : la Zuordnung est reprise, sa cloche aussi (elle partait quand même à la direction)
    throw new Error(`${tt("Rechnung nicht zugeordnet — der Plan wurde nicht gespeichert:")} ${grund}`, { cause: err });   // REV-LN 1111 · D9 : la cause voyage (eslint preserve-caught-error)
  }
}

// ============================================================
//  R34 · R2 — que la facture est DÉJÀ sur un autre chantier (et que son
//  Erlös sera donc partagé pro-rata) ne se lisait qu'APRÈS le geste. On le
//  dit au choix ①, avec la même autorité que l'après (`kaestenJeRechnungsNr`,
//  Sammelrechnung assumée exclue — geld.js#doppelteZuordnung).
// ============================================================
/** Les AUTRES chantiers qui portent déjà la facture `nr` — `[]` sinon. */
export function schonZugeordnetAuf(data, rechnreg, nr, eigenTitel = "") {
  const n = clean(nr || "");
  if (!n) return [];
  const rows = (rechnreg && rechnreg.rows) || [];
  if (istSammelZeile(rows.find((r) => r && clean(r.nr) === n))) return [];
  const eigen = nrmBst(eigenTitel);
  const namen = [];
  const gesehen = new Set();
  (kaestenJeRechnungsNr(data)[n] || []).forEach((k) => {
    const s = nrmBst(k.titel);
    if (!s || s === eigen || gesehen.has(s)) return;
    gesehen.add(s); namen.push(k.titel);
  });
  return namen;
}
