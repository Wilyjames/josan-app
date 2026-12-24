// ============================================================
//  Z1 · Q3 (13.12.2026) — O2 : le Vorausblick donne aussi la Machbarkeit et la Wochenprognose Kraftstoff des semaines
//  à venir (clé zwilling:q3_konzept_1213). PUR : ni React, ni réseau, ni horloge implicite.
//  Il ne juge rien une seconde fois : il APPELLE les juges de l'app, injectés par l'hôte —
//   · Machbarkeit : `wochePruefen` (einsatzsteuerung/wochePruefen.js → lib/zwilling/machbarkeit.js), le même que
//     « Diese Woche prüfen » ; postes ouverts et lacunes par semaine ;
//   · Kraftstoff : `wochenPrognose` (kraftstoff/wochenPrognose.js), la même que la Wochenprognose du Kraftstoff-Manager,
//     avec le prix des Stammdaten ; ici sans résolution des liens de carte (le repli « geschätzt » le dit).
//  Une source non lue est « nicht gemessen », jamais zéro.
// ============================================================
import { dayDate, isoDay, isoWeek } from "../../../lib/dates.js";
import { euro } from "../../../lib/format.js"; import { lesbarAn, teilweiseText } from "../../../lib/hotfixLesbar1215.js"; import { nennerAn, machbarkeitNenner, nennerKachel } from "../../../lib/hotfixAbdeckungNenner1215.js"; import { kraftstoffUnbekannt, nullFahrten } from "../../../lib/lesbarZahlen1215.js"; import { kraftstoffKachel1215 } from "../../../lib/hotfixChiffresRessourcen1215.js"; import { prognoseKlarAn, kachelMitAnnahmen } from "../../../lib/hotfixPrognoseKlar1216.js";   // hotfix:chiffres_ressourcen_1215 R1 · FIX-CHIFFRES 16.12 G21

export const NICHT_GEMESSEN = "nicht_gemessen";

const montagIso = (w) => { try { const d = dayDate(w && w.monday, 0); return d ? isoDay(d) : ""; } catch { return ""; } };
const kwVon = (w) => { try { const d = dayDate(w && w.monday, 0); return d ? isoWeek(d) : null; } catch { return null; } };

/** Les semaines du plan dont le lundi est ≥ le lundi de `heute` (ISO), triées, au plus `n`. */
export function kommendeWochen(weeks, heute, n = 4) {
  if (!Array.isArray(weeks) || !heute) return null;
  const d = new Date(`${String(heute).slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const ab = d.toISOString().slice(0, 10);
  return weeks.filter((w) => w && w.tag && montagIso(w) >= ab).sort((a, b) => (montagIso(a) < montagIso(b) ? -1 : 1)).slice(0, n);
}

/** Machbarkeit par semaine. `pruefen` : wochePruefen. → { stand, wochen:[{ kw, weekTag, gelesen, posten, luecken, ton }] } */
export function machbarkeitJeKw({ wochen, q = {}, pruefen, jetzt = null }) {
  if (!Array.isArray(wochen) || typeof pruefen !== "function") return { stand: NICHT_GEMESSEN, wochen: [] };
  const vw = q.vw || {};
  const aus = wochen.map((week) => {
    let r = null;
    try {
      r = pruefen({ week, weeks: q.weeks, sd: q.sd, verf: q.verf, antraege: q.antraege, jetzt,
        dokumente: { maDokumente: vw.maDokumente ?? null, dokumentTypen: vw.dokumentTypen ?? null, schulungen: vw.schulungen ?? null, maFunktionen: vw.maFunktionen ?? null, qualis: Array.isArray(q.qualis) ? q.qualis : null } });
    } catch { r = null; }
    const gelesen = !!(r && r.gelesen);
    const luecken = gelesen ? r.luecken : null, posten = gelesen ? r.posten : null, ohne = gelesen && Array.isArray(r.ohneFunktion) ? r.ohneFunktion.length : 0;   // 24.12 : Schichten sans personne et sans fonction
    return { kw: kwVon(week), weekTag: week.tag, gelesen, posten, luecken, ...(ohne ? { ohneFunktion: ohne } : {}), ...(gelesen && nennerAn() ? { nenner: machbarkeitNenner(r, jetzt) } : {}),
      ton: !gelesen ? "grau" : luecken > 0 ? "gefahr" : posten > 0 || ohne > 0 ? "warn" : "ok" };
  });
  return { stand: aus.some((w) => w.gelesen) ? "gemessen" : NICHT_GEMESSEN, wochen: aus };
}

/** Wochenprognose Kraftstoff par semaine. `basis` : { matrix, fahrzeuge, unterkuenfte, wegToleranzProzent } lus ; null → nicht gemessen. */
export function kraftstoffJeKw({ wochen, sd = null, basis = null, prognose }) {
  if (!Array.isArray(wochen) || !basis || typeof prognose !== "function" || !sd || !Array.isArray(sd.mitarbeiter)) return { stand: NICHT_GEMESSEN, wochen: [] };
  const preisEurL = +sd.preis > 0 ? +sd.preis : null;
  const aus = wochen.map((week) => {
    let p = null;
    try {
      p = prognose({ week, mitarbeiter: sd.mitarbeiter, unterkuenfte: basis.unterkuenfte ?? null, matrix: basis.matrix || {},
        fahrzeuge: basis.fahrzeuge || [], preisEurL, wegToleranzProzent: basis.wegToleranzProzent || 0 });
    } catch { p = null; }
    const s = p && p.summe;
    return { kw: kwVon(week), weekTag: week.tag, gemessen: !!s, fahrten: s ? s.anzahl : null, km: s ? s.km : null, liter: s ? s.liter : null,
      eur: s && s.anzahl ? s.eur : s ? 0 : null, offen: s ? s.offen : null, geschaetzt: s ? s.geschaetzt : null, preisFehlt: preisEurL == null, ...(Array.isArray(basis.annahmen) && basis.annahmen.length ? { annahmen: basis.annahmen } : {}), ...(lesbarAn() && p && Array.isArray(p.fahrten) ? { nullen: nullFahrten(p.fahrten) } : {}) };
  });
  return { stand: aus.some((w) => w.gemessen) ? "gemessen" : NICHT_GEMESSEN, wochen: aus };
}

const zahl = (x, st = 0) => (x == null ? "" : Number(x).toLocaleString("de-DE", { minimumFractionDigits: st, maximumFractionDigits: st }));

/** Les tuiles (allemand). */
export function machbarkeitKachel(w) {
  if (!w.gelesen) return { wert: "–", fuss: "nicht gemessen", ton: "grau" }; if (w.nenner && nennerAn()) { const n = nennerKachel(w); if (n) return n; }   // hotfix:abdeckung_nenner_1215 (correction 7, R39)
  if (w.luecken > 0) return { wert: `${w.luecken}`, fuss: `${w.luecken === 1 ? "Lücke" : "Lücken"} · ${w.posten} offen`, ton: "gefahr" };
  if (w.posten > 0) return { wert: `${w.posten}`, fuss: "offen · machbar", ton: "warn" };
  return { wert: "✓", fuss: "nichts offen", ton: "ok" };
}
export function kraftstoffKachel(w) { if (prognoseKlarAn() && Array.isArray(w.annahmen) && w.annahmen.length) return kachelMitAnnahmen(kraftstoffKachelHier({ ...w, annahmen: undefined }), w.annahmen); return kraftstoffKachelHier(w); }   /* FIX-CHIFFRES 16.12 G21 (hotfix:prognose_klar_1216) ; AUS : la tuile d'hier */ function kraftstoffKachelHier(w) {
  if (!w.gemessen) return { wert: "–", fuss: "nicht gemessen", ton: "grau" };
  if (!w.fahrten) return { wert: "0 km", fuss: "keine Fahrt im Plan", ton: "ok" }; if (lesbarAn()) { const u = kraftstoffUnbekannt(w); if (u) return kraftstoffKachel1215(u, w); }   // hotfix:lesbar_1215 (K9, R54) : des montants manquent → « unbekannt », jamais 0,00 €
  const eur = w.eur != null && !w.preisFehlt ? euro(w.eur) : null;
  const teile = [`${zahl(w.km, 0)} km`];
  if (w.liter != null) teile.push(`${zahl(w.liter, 0)} l`);
  const rest = w.preisFehlt ? "Preis fehlt" : w.offen && lesbarAn() ? teilweiseText(Math.max(0, (w.fahrten || 0) - w.offen), w.fahrten, ["Fahrt", "Fahrten"]) || `${w.offen} ohne Betrag` : w.offen ? `${w.offen} ohne Betrag` : w.geschaetzt ? `${w.geschaetzt} geschätzt` : `${w.fahrten} Fahrten`;
  return { wert: eur || teile[0], fuss: `${eur ? teile.join(" · ") : teile.slice(1).join(" · ") || ""}${eur || teile.length > 1 ? " · " : ""}${rest}`, ton: w.offen || w.preisFehlt ? "warn" : "ok" };
}
