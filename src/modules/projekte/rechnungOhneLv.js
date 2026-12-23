// ============================================================
//  23.12.2026 — LE LV ET LE RECHNUNGSAUSGANG. Un LV sans aucune facture disait « Alle gestellten Rechnungen sind
//  bezahlt · OK », alors qu'une facture du projet attendait son argent au Rechnungsausgang. Ici : ce que le LV ne
//  sait pas encore. Logique pure ; elle signale, elle n'écrit rien.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { isRegStorno, istGutschrift } from "../../lib/geld.js";
import { isoDay } from "../../lib/dates.js";

const k = (x) => clean(x).toLowerCase();

/** Les numéros (minuscules) dont TOUTES les lignes du registre sont stornierte. */
export function stornierteNr(reg = []) {
  const L = (Array.isArray(reg) ? reg : []).filter((r) => r && k(r.nr) && !istGutschrift(r));
  const lebt = new Set(L.filter((r) => !isRegStorno(r.status)).map((r) => k(r.nr)));
  return new Set(L.map((r) => k(r.nr)).filter((n) => !lebt.has(n)));
}

/** Les factures du Rechnungsausgang qui portent une A-Nr. du projet et qu'aucune ligne LN de ses Lose ne nomme. */
export function rechnungenOhneLv(projekt, reg = []) {
  const anrs = new Set(((projekt && projekt.anrs) || []).map(k).filter(Boolean));
  if (!anrs.size) return [];
  const imLv = new Set(((projekt && projekt.lose) || []).filter(Boolean).flatMap((l) => l.abrufe || []).map((a) => k(a && a.rechnungNr)).filter(Boolean));
  return (Array.isArray(reg) ? reg : []).filter((r) => r && k(r.nr) && !imLv.has(k(r.nr)) && !isRegStorno(r.status) && !istGutschrift(r)
    && String(r.anr || "").split(/[,;/]+/).some((a) => anrs.has(k(a)))).map((r) => ({ nr: clean(r.nr), netto: r.netto ?? null, ...(r.bis || r.von ? { datum: isoDay(new Date(r.bis || r.von)) } : {}) }));
}

/** La ligne « Rechnung » du Handlungsbedarf quand aucune facture du LV n'est ouverte : null = tout est payé, la phrase d'hier. */
export function rechnungHinweis(lz) {
  const L = (lz && lz.ohneLv) || [];
  const alt = lz && lz.storniert ? ((lz.ln || []).find((x) => x && lz.storniert.has(k(x.rechnungNr))) || null) : null;
  if (alt) return { zeile1: `Rechnung ${clean(alt.rechnungNr)} (${clean(alt.ln)}) ist storniert`, badge: "RE fehlt",
    zeile2: `Im Los beim LN die neue Rechnungs-Nr. eintragen${L.length ? ` · im Rechnungsausgang steht ${L.map((r) => r.nr).join(", ")}` : ""}` };
  if (L.length) {
    const r = L[0], betrag = r.netto != null && Number.isFinite(+r.netto) ? ` · ${euro(+r.netto)} netto` : "";
    return { zeile1: `Rechnung ${r.nr} steht im Rechnungsausgang`, badge: "nicht im LV", erfassen: { rechnungNr: r.nr, datum: r.datum || "" },
      zeile2: `Beim Leistungsnachweis im LV eintragen${betrag}${L.length > 1 ? ` · +${L.length - 1} weitere` : ""}` };
  }
  if (((lz && lz.ln) || []).some((x) => clean(x && x.rechnungNr))) return null;
  return { zeile1: "Keine offenen Rechnungen", badge: "noch keine", zeile2: "Im LV ist noch keine Rechnung eingetragen" };
}

/** Ref : fait venir UNE fois à l'écran la saisie ouverte depuis « Rechnung … nicht im LV ». */
export function insBild(el) {
  if (!el || !el.scrollIntoView || el.dataset.gezeigt) return;
  el.dataset.gezeigt = "1"; el.scrollIntoView({ block: "center" });
}
