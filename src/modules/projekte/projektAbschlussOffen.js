// ============================================================
//  23.12.2026 — CE QUI RESTE OUVERT QUAND ON ARCHIVE UN PROJET. Trouvé en jouant : un projet avec une facture
//  impayée, un LN manquant et des Schichten à venir quittait la liste sans un mot. La fenêtre le dit maintenant ;
//  elle ne bloque rien, la personne décide. Logique pure.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { isRegStorno, istGutschrift } from "../../lib/geld.js";
import { gehoertZuProjekt } from "./logic.js";
import { bezahltNachNr } from "../ln/rechnungBezahlt.js";

const k = (x) => clean(x).toLowerCase();
const NT_OFFEN = ["erfasst", "pruefung", "eingereicht"];

/** Les factures du projet (A-Nr.) au Rechnungsausgang sans paiement : ni solde nul, ni Zahlungseingang noté à la Zuordnung. */
export function offeneRechnungen(projekt, lvDaten) {
  const anrs = new Set(((projekt && projekt.anrs) || []).map(k).filter(Boolean));
  const bezahlt = bezahltNachNr((lvDaten && lvDaten.zuordnung) || {});
  return ((lvDaten && lvDaten.reg) || []).filter((r) => r && k(r.nr) && !isRegStorno(r.status) && !istGutschrift(r)
    && String(r.anr || "").split(/[,;/]+/).some((a) => anrs.has(k(a))) && !(r.offen != null && +r.offen <= 0) && !bezahlt.has(k(r.nr)));
}

/** Les lignes « noch offen » (vide : rien d'ouvert). `lvDaten` null = pas lu : c'est dit, jamais tu. */
export function abschlussOffen({ projekt, weeks = [], nachtraege = [], lvDaten = null, heute = "" } = {}) {
  if (!projekt) return [];
  const kommend = new Set(), ohneLn = new Set(), ohneRe = new Set();
  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    for (const e of weekEinsaetze(w) || []) {
      if (!gehoertZuProjekt(projekt, e)) continue;
      if (/Ausfall/.test((e.wirk && e.wirk.label) || "") || !e.wirk || !(e.wirk.zaehlt || e.unbestaetigt)) continue;
      const d = dayDate(w.monday, e.tag), iso = d ? isoDay(d) : ""; if (!iso) continue;
      const D = ((w.blocks[e.block] || {}).days || [])[e.tag] || {}, tag = `${iso}|${e.block}`;
      if (heute && iso > heute) kommend.add(tag);
      else if (!heute || iso < heute) { if (!clean(D.ln)) ohneLn.add(tag); else if (!clean(D.re)) ohneRe.add(tag); }
    }
  }
  const tage = (n) => `${n} ${n === 1 ? "Tag" : "Tage"}`, aus = [];
  if (kommend.size) aus.push(`${tage(kommend.size)} noch geplant`);
  if (ohneLn.size) aus.push(`${tage(ohneLn.size)} ohne Leistungsnachweis`);
  if (ohneRe.size) aus.push(`${tage(ohneRe.size)} ohne Rechnung`);
  if (!lvDaten) aus.push("Rechnungen: nicht gelesen");
  else {
    const R = offeneRechnungen(projekt, lvDaten), mitBetrag = R.filter((r) => r.offen != null && Number.isFinite(+r.offen));
    if (R.length) aus.push(`${R.length} ${R.length === 1 ? "Rechnung" : "Rechnungen"} nicht bezahlt (${R.slice(0, 3).map((r) => clean(r.nr)).join(", ")}${R.length > 3 ? " …" : ""})${mitBetrag.length ? ` · ${euro(mitBetrag.reduce((s, r) => s + +r.offen, 0))} brutto` : ""}`);
  }
  const nt = (nachtraege || []).filter((n) => n && n.projektId === projekt.id && NT_OFFEN.includes(n.status)).length;
  if (nt) aus.push(`${nt} ${nt === 1 ? "Nachtrag" : "Nachträge"} ohne Entscheidung`);
  return aus;
}
