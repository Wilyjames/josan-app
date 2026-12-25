// ============================================================
//  Z4 · 25.12.2026 — « ANGEKÜNDIGT » UND « SCHON ANGEFORDERT », GELESEN AM FALL SELBST (Schalter zwilling:angekuendigt_1225).
//  « 8 Leistungsnachweise fehlen » sagte nicht, dass Wily morgen selbst fragt, und nicht, dass heute schon gefragt wurde : jemand fragte dann ein zweites Mal.
//  REIN : Sachen des Falls + gelesene Aufträge + gelesene Anforderungen → Sätze. Nicht gelesen : das steht da, nie « nichts angekündigt ». Kein Name.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoDay, montagVonWeekTag } from "../../../lib/dates.js";
import { stelleVon } from "../../../lib/zwilling/loesen/u-erinnern-tueren.js";
import { berlinJetzt, deTag } from "../kern/zeit.js";

export const LN_GESTE = "ln.ln.anfordern.lnAnfordern";
export const lnStandAn = (lies = schalterAn) => { try { return lies("zwilling:angekuendigt_1225") === true; } catch { return false; } };
const L = (x) => (Array.isArray(x) ? x : []);
/** Baustelle und Woche : ein Auftrag und eine Anforderung gelten für beide zusammen. */
const kasten = (x) => { const m = x && x.bi != null && montagVonWeekTag(x.tag); return m ? `${isoDay(m)}|${Number(x.bi)}` : ""; };
const kastenDing = (id, jetzt) => { const s = stelleVon(id, new Date(jetzt)); return s ? `${s.montag}|${s.bi}` : ""; };
/** « heute um 13:05 Uhr », « morgen um … », « gestern um … », sonst das Datum. */
export function wann(ms, jetzt) {
  const b = berlinJetzt(ms), h = Date.parse(`${berlinJetzt(jetzt).tag}T12:00:00Z`), n = Math.round((Date.parse(`${b.tag}T12:00:00Z`) - h) / 864e5);
  return `${{ "-1": "gestern", 0: "heute", 1: "morgen" }[n] || `am ${deTag(b.tag)}`} um ${b.uhr} Uhr`;
}
const wieViele = (n, von) => (n !== von ? `${n} davon` : n === 2 ? "beide" : `alle ${n}`), sind = (n) => (n === 1 ? "ist" : "sind"), gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** @param {{ auftraege: Array|null, anfragen: Array|null, angehalten?: boolean }} r · @returns {{ angekuendigt: string, angefordert: string, ungelesen: string, ende: number|null }} */
export function lnSaetze(dinge, { auftraege, anfragen, angehalten = false }, jetzt) {
  const da = L(dinge).map((d) => kastenDing(d && d.id, jetzt)).filter(Boolean), alle = L(dinge).length, zeit = (m, k, t) => { if (k && Number.isFinite(t)) m.set(k, Math.max(t, m.get(k) || 0)); };
  const bald = new Map(), schon = new Map();
  for (const a of L(auftraege)) if (a && a.geste === LN_GESTE && a.status === "einspruch_frist" && Date.parse(a.einspruch_bis) > jetzt) zeit(bald, kasten(a.entwurf), Date.parse(a.einspruch_bis));
  for (const a of L(anfragen)) if (a) bald.delete(kasten(a));   // schon einmal gefragt : dann geht der angekündigte Auftrag nicht mehr hinaus (wirkung/lnFehlt1225.js liest vorher neu)
  for (const a of L(anfragen)) if (a && a.status === "offen") zeit(schon, kasten(a), Date.parse(a.letzteMahnung || a.createdAt));
  const zahl = (m) => da.filter((k) => m.has(k)), b = zahl(bald), s = zahl(schon), zeiten = [...new Set(b.map((k) => bald.get(k)))].sort((x, y) => x - y), minuten = new Set(zeiten.map((t) => Math.floor(t / 6e4)));
  const wen = alle === 1 ? "ihn" : wieViele(b.length, alle), wer = alle === 1 ? "ihn " : "", ab = `${minuten.size > 1 ? "ab " : ""}${zeiten.length ? wann(zeiten[0], jetzt) : ""}`;
  return {
    angekuendigt: !b.length ? "" : angehalten ? `${alle === 1 ? "Die Anforderung ist" : `${gross(wen)} ${sind(b.length)}`} angekündigt, aber angehalten, bis der Bereich wieder startet.`
      : alle === 1 ? `Wily fordert ${wer}${ab} an, wenn niemand Einspruch einlegt.` : `${gross(wen)} fordert Wily ${ab} an, wenn niemand Einspruch einlegt.`,
    angefordert: !s.length ? "" : `${alle === 1 ? "Schon angefordert" : `${gross(wieViele(s.length, alle))} ${sind(s.length)} schon angefordert`}, ${alle === 1 ? "" : "zuletzt "}${wann(Math.max(...s.map((k) => schon.get(k))), jetzt)}.`,
    ungelesen: !da.length ? "" : [auftraege ? "" : "was Wily angekündigt hat", anfragen ? "" : "was schon angefordert ist"].filter(Boolean).join(", "),
    ende: zeiten.length ? zeiten[0] : null,
  };
}
