// ============================================================
//  Z1 · LOT N3 (13.12.2026) — LE CIRCUIT LN → RECHNUNG → ZAHLUNG (audit app-BUSINESS-1213, HAUT 4, 5, 6 et MOYEN storno).
//
//  PUR : ni stockage, ni horloge (`heute` = « AAAA-MM-JJ » passé), ni carte. Trois faits, une seule définition chacun :
//
//  ① « FACTURE PAYÉE » — UNE SOURCE (clé fix:rechnung_bezahlt_eine_quelle_1213, avec rechnung:bezahlt_1130) :
//     payée = statut du registre « bez… » OU Zahlungseingang `bezahltAm` de la Zuordnung confirmée (rechnungBezahlt.js,
//     le geste du LN-Management, lu par le LV-Tracker). `rechnregMitZahlung` rend le registre où une ligne payée par
//     la Zuordnung porte le statut « bezahlt » et l'encaissé = netto : la Statistik (buildGeld), le réseau
//     (20261213200100) et le Tracker disent la même chose. Une ligne stornée ne devient jamais payée.
//
//  ② « RECHNUNG ÜBERFÄLLIG » (clé business:rechnung_ueberfaellig_1213) : échéance passée, ni payée (①) ni stornée, encore
//     au registre — SANS limite de 60 jours : elle reste tant qu'elle n'est ni payée ni stornée, avec le compte en jours.
//
//  ③ « RECHNUNG FEHLT » SUR TOUTES LES SEMAINES (clé business:rechnung_fehlt_alle_wochen_1213) : chaque Kasten dont un LN
//     est accepté (même règle que l'écran LN : lnBaustellenboxen avec les documents, plus le LNW accepté au Postfach)
//     et qui n'a pas de RE (ni Rechnungs-Nr., ni RE-Haken sur tous les jours qui comptent), dans la fenêtre réglable
//     (`fensterTage`, 90 par défaut), dès 1 Werktag après l'acceptation et jamais dans la semaine en cours (C2-UEBUNG M4). MOYEN storno : un Kasten dont la Rechnungs-Nr. est stornée au registre (et n'existe
//     pas vivante) redevient « ohne RE ».
// ============================================================
import { clean } from "../../lib/format.js";
import { isRegStorno, istGutschrift, gutschriftenMindern, istSammelZeile, nrmBst } from "../../lib/geld.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { bezahltNachNr, nrSchluessel } from "./rechnungBezahlt.js";
import { lnBaustellenboxen } from "./management.js";
import { rechnungZeitraum, rowAnrs } from "./rechnung.js";
import { lnRecAkzeptiert } from "./logic.js";
import { kastenHatAngenommenesDokument, annahmenAmDokument } from "./lnDokumentAngenommen.js"; import { berlinerTag } from "./klaerungFrist.js"; import { istWerktagRP } from "../tagesbericht/fristen.js";

const tagOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10)) ? String(s).slice(0, 10) : "";
const tageZwischen = (von, bis) => Math.round((Date.UTC(+bis.slice(0, 4), +bis.slice(5, 7) - 1, +bis.slice(8, 10)) - Date.UTC(+von.slice(0, 4), +von.slice(5, 7) - 1, +von.slice(8, 10))) / 86400000);
const zeilenVon = (reg) => (Array.isArray(reg) ? reg : (reg && Array.isArray(reg.rows) ? reg.rows : []));

// ---------- ① ----------
/** Payée ? `idx` = bezahltNachNr(zuordnung). Rend "" (non), sinon "register" ou la date du Zahlungseingang. */
export function bezahltVon(row, idx) {
  if (!row || isRegStorno(row.status)) return "";
  const z = idx && idx.get(nrSchluessel(row.nr));
  if (z) return z;
  return String(row.status || "").trim().toLowerCase().startsWith("bez") ? "register" : "";
}

/** Le registre (objet { rows } ou tableau) où une facture payée par la Zuordnung est « bezahlt », encaissé = netto, plus rien d'offen. */
// 23.12.2026 : `offen` restait plein ; la Rentabilität additionne encaissé + offen, une facture payée y comptait donc deux fois.
export function rechnregMitZahlung(rechnreg, zuordnung) {
  const idx = bezahltNachNr(zuordnung);
  if (!idx.size || !rechnreg) return rechnreg;
  const rows = zeilenVon(rechnreg).map((r) => {
    if (!r || isRegStorno(r.status) || String(r.status || "").trim().toLowerCase().startsWith("bez")) return r;
    const d = idx.get(nrSchluessel(r.nr));
    return d ? { ...r, status: "bezahlt", eingNetto: Number(r.netto) || 0, offen: 0, bezahltAm: d, zahlungQuelle: "zuordnung" } : r;
  });
  return Array.isArray(rechnreg) ? rows : { ...rechnreg, rows };
}

// ---------- ② ----------
/** 24.12.2026 (falsche Alarme) : une facture dont tout l'argent est là, ou que ses avoirs couvrent, n'est plus en retard, même si son statut dit encore « offen ».
 *  Prouvé par des montants lus (> 0) seulement ; un montant absent ne solde rien. `ab` = l'avoir déjà imputé, en cents nets. */
function gedeckt(r, ab) {
  const brutto = Number(r.brutto) || 0, netto = Number(r.netto) || 0;
  if (brutto > 0 && (Number(r.eingB) || 0) >= brutto - 0.005) return true;
  return netto > 0 && (Number(r.eingNetto) || 0) + (ab || 0) / 100 >= netto - 0.005;
}
/** Les factures échues ni payées ni stornées : [{ id, name, frist, grund, tage, stand }], la plus ancienne d'abord. */
export function rechnungUeberfaelligListe(rechnreg, zuordnung, heute) {
  const h = tagOk(heute); if (!h) return [];
  const idx = bezahltNachNr(zuordnung), abzug = gutschriftenMindern(zeilenVon(rechnreg)).abJeZeile;
  const gesehen = new Set();
  const out = [];
  for (const r of zeilenVon(rechnreg)) {
    if (!r || !clean(r.nr) || r.nichtMehrImRegister) continue;
    const f = tagOk(r.faellig);
    if (!f || f >= h || isRegStorno(r.status) || istGutschrift(r) || bezahltVon(r, idx) || gedeckt(r, abzug.get(r))) continue;
    const k = nrSchluessel(r.nr); if (gesehen.has(k)) continue; gesehen.add(k);
    const tage = tageZwischen(f, h);
    out.push({ id: clean(r.nr), name: `Rechnung ${clean(r.nr)}`, frist: f, tage, grund: `${tage} ${tage === 1 ? "Tag" : "Tage"} überfällig`, stand: "offen", baustelle: clean(r.baustelle) });
  }
  return out.sort((a, b) => b.tage - a.tage || a.id.localeCompare(b.id));
}

/** MA-2 23.12 : la semaine d'une facture, pour ouvrir « Rechnungen » au bon endroit. D'abord le Kasten qui porte ce numéro (plusieurs : le plus récent), sinon la Leistungszeit du registre. Rien des deux : null, on ne devine pas. */
export function wocheDerRechnung(nr, weeks, rechnreg) {
  const k = nrSchluessel(nr), alle = (Array.isArray(weeks) ? weeks : []).filter((w) => w && w.tag && w.monday); if (!clean(nr)) return null;
  const mo = (w) => isoDay(dayDate(w.monday, 0)) || "", traegt = alle.filter((w) => (w.blocks || []).some((b) => b && clean(b.rechnr) && nrSchluessel(b.rechnr) === k)).sort((a, b) => mo(b).localeCompare(mo(a)))[0];
  if (traegt) return traegt;
  const z = rechnungZeitraum(zeilenVon(rechnreg).find((r) => r && nrSchluessel(r.nr) === k)), tag = z.hat ? isoDay(z.bis) : null;
  return (tag && alle.find((w) => mo(w) <= tag && tag <= isoDay(dayDate(w.monday, 6)))) || null;
}

// ---------- ③ ----------
/** Les Rechnungs-Nr. stornées qui n'existent pas vivantes au registre (minuscules). */
function stornoOhneErsatz(rechnreg) {
  const tot = new Set(), lebt = new Set();
  for (const r of zeilenVon(rechnreg)) { if (!r || !clean(r.nr)) continue; (isRegStorno(r.status) ? tot : lebt).add(nrSchluessel(r.nr)); }
  return new Set([...tot].filter((n) => !lebt.has(n)));
}

/** Le jour (Berlin) de la DERNIÈRE acceptation d'un LN de ce Kasten : state:ln (pruefTs, sinon ts) et Postfach ; "" si aucune n'a de date. */
export function lnAnnahmeTag(lnState, dokumente, kasten) {
  const am = annahmenAmDokument(dokumente, kasten);
  for (const [k, r] of Object.entries(lnState || {})) if (k.startsWith(`${kasten}|`) && r && (lnRecAkzeptiert(r) || r.bestaetigt)) am.push(r.pruefTs || r.ts);
  return am.map((x) => (x ? berlinerTag(x) : "")).filter(Boolean).sort().pop() || "";
}
/** C2-UEBUNG M4 (23.12.2026) : le premier jour où cette facture MANQUE. signalPlan.js : « 1 Werktag nach dem akzeptierten LN der Woche, nicht in der laufenden Woche ». */
function fehltAb(annahme, sonntag) {
  const plus = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);
  const montag = plus(sonntag); if (!annahme) return montag;
  let d = plus(annahme); while (!istWerktagRP(d)) d = plus(d);
  return d > montag ? d : montag;
}

/** 24.12.2026 (falsche Alarme) : la facture de ce Kasten est au registre, seul son numéro manque au plan : elle ne « fehlt » pas. Certaine seulement :
 *  même A-Nummer ou même Baustelle, UNE seule facture vivante (ni Storno, ni Gutschrift, ni Sammelrechnung), et sa Leistungszeit lue couvre tous les jours du Kasten. */
function imRegister(rechnreg, box, block) {
  const von = box.von ? isoDay(box.von) : "", bis = box.bis ? isoDay(box.bis) : ""; if (!von || !bis) return false;
  const anrs = new Set((block.days || []).map((d) => clean(d && d.anr)).filter(Boolean)), titel = nrmBst(box.title);
  const da = zeilenVon(rechnreg).filter((r) => {
    if (!r || !clean(r.nr) || r.nichtMehrImRegister || isRegStorno(r.status) || istGutschrift(r) || istSammelZeile(r)) return false;
    const ra = rowAnrs(r); if (!((anrs.size && [...anrs].every((a) => ra.includes(a))) || (titel && nrmBst(r.baustelle) === titel))) return false;
    const z = rechnungZeitraum(r); return z.hat && isoDay(z.von) <= von && isoDay(z.bis) >= bis;
  });
  return new Set(da.map((r) => nrSchluessel(r.nr))).size === 1;
}

/** « Rechnung fehlt » de toutes les semaines : [{ baustelle, key, datum, grund, nr }] (key = `${tag}|${bi}`, comme rechnungOffenListe). */
export function rechnungFehltAlleWochen(weeks, { lnState = {}, dokumente = null, rechnreg = null, heute = "", fensterTage = 90 } = {}) {
  const h = tagOk(heute); if (!h) return [];
  const fenster = Number.isFinite(+fensterTage) && +fensterTage > 0 ? +fensterTage : 90;
  const storno = stornoOhneErsatz(rechnreg);
  const out = [];
  for (const week of Array.isArray(weeks) ? weeks : []) {
    if (!week || !week.tag || !week.monday || !Array.isArray(week.blocks)) continue;
    const mo = isoDay(dayDate(week.monday, 0)); const so = isoDay(dayDate(week.monday, 6));
    if (!mo || !so || mo > h || tageZwischen(so, h) > fenster) continue;
    for (const box of lnBaustellenboxen(week, lnState || {}, null, dokumente)) {
      if (!box.zaehlt) continue;
      const kasten = `${week.tag}|${box.bi}`;
      const lnDa = box.lnStatus === "akzeptiert" || kastenHatAngenommenesDokument(dokumente, kasten);   // « akzeptiert » seulement : un LN dérivé ou signé n'est pas encore facturable (R9, rechnungLnPflicht.js)
      if (!lnDa) continue;
      const b = week.blocks[box.bi] || {};
      const nr = clean(b.rechnr);
      const hatRe = !!nr || box.reFlag;
      const gestorniert = !!nr && storno.has(nrSchluessel(nr));
      if (hatRe && !gestorniert) continue;
      if (!hatRe && imRegister(rechnreg, box, b)) continue;
      if (!gestorniert && h < fehltAb(lnAnnahmeTag(lnState, dokumente, kasten), so)) continue;   // une facture stornée existait déjà : elle manque tout de suite
      out.push({ baustelle: box.title, key: kasten, datum: box.bis || null, grund: gestorniert ? "storniert" : "ohne_re", nr: gestorniert ? nr : "" });
    }
  }
  return out;
}
