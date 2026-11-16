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
import { rechnungRepository, lnRechnungRueckwegAn } from "./rechnungRepository.js";
import { tt } from "../../i18n.js";
import { clean } from "../../lib/format.js";
import { kaestenJeRechnungsNr, istSammelZeile, nrmBst } from "../../lib/geld.js";

/** Le tag de semaine d'une box (`<tag>|<bi>`, management.js). */
export const tagDerBox = (e) => clean(String((e && e.key) || "").split("|")[0]);

/** Pose (ou retire) la Nr. et les RE de la box dans la semaine DU MAGASIN, et
 *  attend l'écriture. Rend la semaine écrite. Lève si le plan ne la porte pas. */
export async function rechnungImPlanSetzen(e, nr, reOn) {
  const tag = tagDerBox(e);
  const server = tag ? await planungRepository.readWeek(tag, { basis: false }) : null;
  if (!server || !server.blocks || !server.blocks[e.bi])
    throw new Error(tt("Die Woche ist nicht geladen — der Plan wurde nicht geschrieben."));
  const w = JSON.parse(JSON.stringify(server));
  const b = w.blocks[e.bi];
  b.rechnr = nr || "";
  (e.tage || []).forEach((d) => { if (b.days && b.days[d]) b.days[d].re = reOn ? "X" : ""; });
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
 *  les deux choses. Rend `{ woche }`. */
export async function rechnungZuordnenMitPlan({ e, nr, betrag = null, akteur, manuell = false }) {
  const vorher = ((await rechnungRepository.list()) || {})[e.key] || null;
  await rechnungRepository.bestaetigen({ key: e.key, nr, betrag, akteur, baustelle: e.title, manuell, tage: e.tage });
  try {
    return { woche: await rechnungImPlanSetzen(e, nr, true) };
  } catch (err) {
    const grund = String((err && err.message) || err);
    try {
      if (!vorher) await rechnungRepository.aufheben({ key: e.key, akteur, baustelle: e.title, grund: "Plan nicht gespeichert: " + grund, tage: e.tage });
      else if (vorher.abgelehnt) await rechnungRepository.ablehnen({ key: e.key, nr: vorher.nr, betrag: vorher.betrag, akteur: vorher.abgelehnt_von || akteur, baustelle: e.title, tage: e.tage, grund: vorher.abgelehnt_grund || "Plan nicht gespeichert" }); /* MOD-LN 1111 · 13 : l'état d'avant était un REFUS — il revient refusé, pas « bestätigt » */ else if (clean(vorher.nr) !== clean(nr) || String(vorher.betrag) !== String(betrag))
        await rechnungRepository[lnRechnungRueckwegAn() ? "zuruecksetzen" : "bestaetigen"]({ key: e.key, vorher, nr: vorher.nr, betrag: vorher.betrag, akteur, baustelle: e.title, manuell: !!vorher.manuell, grund: "Plan nicht gespeichert: " + grund, tage: e.tage });   // P3 P40 (F-PLAN-08) : sous ln:rechnung_rueckweg, `zuruecksetzen` rend l'état d'avant TEL QUEL (Zeitraum, auteur) ; AUS = ré-bestaetigen d'hier (`vorher` et `grund` ignorés par bestaetigen)
    } catch (zurueck) { console.warn("[ln] Zuordnung zurücksetzen", zurueck); }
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
