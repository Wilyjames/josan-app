// ============================================================
//  Z1 · N3 « reste Q2 », point 4 (13.12.2026) — PROGNOSE GEGEN IST (concept 5.4 et 6.K5, Diagnose). Clé n3:q2_reste_1213.
//  PUR (aucun réseau, aucune horloge implicite). Deux moitiés :
//   · schnappschuss(...)     : ce que le Vorausblick prévoit pour les semaines À VENIR, mis en lignes pour la porte
//                              n3_prognose_ist_merken (une ligne par KW et par genre) ;
//   · prognoseGegenIst(...)  : pour les semaines PASSÉES, la prévision gardée (prise 1 à 4 semaines avant le lundi) contre
//                              l'Ist calculé du plan DE LA MÊME FAÇON (bedarfsprognose → abdeckung4Wochen ; abwesenheitPrognose)
//                              → prognose, ist, abweichung, Treffer-Quote, une phrase allemande.
//  Règle : une semaine sans photographie dit « keine Prognose gespeichert » — jamais une prévision inventée ; un Ist non
//  lisible (plan non chargé) dit « Ist nicht gemessen » — jamais 0.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { abdeckung4Wochen, NICHT_GEMESSEN, kwVon } from "../etape6/vorausblick.js";
import { abwesenheitPrognose } from "../q2/abwesenheitPrognose.js";

export const PI_SCHALTER = "n3:q2_reste_1213";
export const prognoseIstAn = () => { try { return readFromKarte()[PI_SCHALTER] === "an"; } catch { return false; } };

export const PI_ARTEN = Object.freeze(["abdeckung", "abwesenheit"]);
export const KEINE_PROGNOSE = "keine_prognose";
export const IST_UNGEMESSEN = "ist_nicht_gemessen";
export const VERGLICHEN = "verglichen";
export const VORLAUF_MIN = 7;    // une prévision se prend au moins une semaine avant le lundi…
export const VORLAUF_MAX = 28;   // … et au plus quatre.

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return plusTage(iso, -((d.getUTCDay() + 6) % 7)); };
const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
/** L'année ISO d'un jour (celle de son jeudi). */
export const isoJahrVon = (iso) => Number(plusTage(montagVon(iso), 3).slice(0, 4));
/** Le lundi d'une (année ISO, KW). */
export function montagAusKw(isoJahr, kw) {
  const j = Number(isoJahr), k = Number(kw);
  if (!Number.isInteger(j) || !Number.isInteger(k) || k < 1 || k > 53) return null;
  const m = montagVon(`${j}-01-04`);
  const r = plusTage(m, 7 * (k - 1));
  return isoJahrVon(r) === j && kwVon(r) === k ? r : null;
}
const zahl = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);

// ---- ① la photographie -------------------------------------------------------------------------------------------------
/**
 * @param d       le résultat de vorausblickRechnen (d.abdeckung) — d.abwesenheit si déjà calculée
 * @param abw     la prévision d'absences (abwesenheitPrognose), si d.abwesenheit manque
 * @param heute   jour ISO de Berlin
 * @returns {{ abdeckung: Array<{iso_jahr,kw,werte}>, abwesenheit: Array<{iso_jahr,kw,werte}> }} — seulement des semaines
 *          dont le lundi est APRÈS aujourd'hui (la semaine en cours, partielle, n'est pas une prévision).
 */
export function schnappschuss({ abdeckung = null, abwesenheit = null, heute = "" } = {}) {
  const raus = { abdeckung: [], abwesenheit: [] };
  if (!ISO.test(String(heute || ""))) return raus;
  if (abdeckung && abdeckung.stand !== NICHT_GEMESSEN && Array.isArray(abdeckung.wochen)) {
    const fehlend = Array.isArray(abdeckung.fehlend) ? abdeckung.fehlend.slice(0, 8).map(String) : [];
    for (const w of abdeckung.wochen) {
      const mo = montagAusKw(w.isoJahr, w.kw);
      if (!mo || mo <= heute) continue;
      raus.abdeckung.push({ iso_jahr: Number(w.isoJahr), kw: Number(w.kw), werte: {
        bedarf: zahl(w.bedarf), kapazitaet: zahl(w.kapazitaet), defizit: zahl(w.defizit), unsicher: zahl(w.unsicher),
        funktionen: (Array.isArray(w.funktionen) ? w.funktionen : []).slice(0, 3).map((f) => ({ funktion: String(f.funktion || "").slice(0, 40), defizit: zahl(f.defizit) })),
        fehlend } });
    }
  }
  if (abwesenheit && abwesenheit.stand === "gemessen" && Array.isArray(abwesenheit.wochen)) {
    for (const w of abwesenheit.wochen) {
      if (!ISO.test(String(w.montag || "")) || w.montag <= heute) continue;
      raus.abwesenheit.push({ iso_jahr: isoJahrVon(w.montag), kw: Number(w.kw), werte: {
        sicher: { personen: zahl(w.sicher && w.sicher.personen), tage: zahl(w.sicher && w.sicher.tage) },
        moeglich: { personen: zahl(w.moeglich && w.moeglich.personen), tage: zahl(w.moeglich && w.moeglich.tage) },
        schichten: w.schichten == null ? null : zahl(w.schichten) } });
    }
  }
  return raus;
}

// ---- ② l'Ist d'une semaine passée, calculé comme la prévision ------------------------------------------------------------
const mittag = (iso) => { const m = ISO.exec(iso); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };

/** Les mêmes arguments que vorausblickRechnen donne à la Bedarfsprognose, mais la fenêtre = la semaine passée seule. */
export function istAbdeckung(q, prognose, montag) {
  if (typeof prognose !== "function" || !q || !Array.isArray(q.weeks)) return null;
  const vw = q.vw || {};
  let b;
  try {
    b = prognose({ weeks: q.weeks, sd: q.sd || null, verf: q.verf || null, antraege: Array.isArray(q.antraege) ? q.antraege : null,
      schulungen: Array.isArray(vw.schulungen) ? vw.schulungen : null, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen || null,
      qualis: Array.isArray(q.qualis) ? q.qualis : null, projekte: null, horizontKW: 1, jetzt: mittag(montag) });
  } catch { b = null; }
  const ab = abdeckung4Wochen(b, 1);
  if (ab.stand === NICHT_GEMESSEN) return null;
  const kw = kwVon(montag);
  const w = ab.wochen.find((x) => Number(x.kw) === kw);
  return w ? { bedarf: zahl(w.bedarf), kapazitaet: zahl(w.kapazitaet), defizit: zahl(w.defizit) }
    : { bedarf: 0, kapazitaet: 0, defizit: 0 };   // plan lu, rien de planifié cette semaine : un vrai zéro (mesuré)
}

/** Les absences réellement accordées de la semaine passée (lundi → vendredi), comptées par abwesenheitPrognose. */
export function istAbwesenheit(q, montag) {
  if (!q || !Array.isArray(q.antraege)) return null;
  const p = abwesenheitPrognose({ antraege: q.antraege, weeks: Array.isArray(q.weeks) ? q.weeks : null, heute: plusTage(montag, -7), wochen: 1 });
  const w = p.stand === "gemessen" ? p.wochen.find((x) => x.montag === montag) : null;
  return w ? { sicher: { ...w.sicher }, moeglich: { ...w.moeglich }, schichten: w.schichten } : null;
}

// ---- ③ choisir la photographie -------------------------------------------------------------------------------------------
/** La plus récente prise entre 4 semaines et 1 semaine avant le lundi ; aucune → null (jamais inventée). */
export function prognoseWaehlen(zeilen, art, montag) {
  if (!Array.isArray(zeilen)) return null;
  const j = isoJahrVon(montag), kw = kwVon(montag);
  const passend = zeilen.filter((z) => z && z.art === art && Number(z.iso_jahr) === j && Number(z.kw) === kw && ISO.test(String(z.genommen_am || ""))
    && z.werte && typeof z.werte === "object")
    .map((z) => ({ ...z, vorlauf: tageZwischen(z.genommen_am, montag) }))
    .filter((z) => z.vorlauf >= VORLAUF_MIN && z.vorlauf <= VORLAUF_MAX)
    .sort((a, b) => a.vorlauf - b.vorlauf);
  return passend[0] || null;
}

// ---- ④ les phrases --------------------------------------------------------------------------------------------------------
const schichtenWort = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;
const personenWort = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;
const luecke = (w) => (w.defizit > 0 ? `${schichtenWort(w.defizit)} Lücke` : "gedeckt");
const quoteVon = (diff, basis) => Math.round(100 * (1 - Math.min(1, Math.abs(diff) / Math.max(basis, 1))));

function vergleichAbdeckung(p, i) {
  const abweichung = { bedarf: i.bedarf - p.bedarf, kapazitaet: i.kapazitaet - p.kapazitaet, defizit: i.defizit - p.defizit };
  const treffer = (p.defizit > 0) === (i.defizit > 0);
  const quote = quoteVon(abweichung.defizit, Math.max(i.bedarf, p.bedarf));
  const urteil = treffer ? (i.defizit > 0 ? "Lücke richtig erkannt" : "Deckung richtig vorhergesagt")
    : p.defizit > 0 ? "vorhergesagte Lücke trat nicht ein" : "Lücke nicht vorhergesagt";
  const mehr = treffer && i.defizit > 0 && abweichung.defizit !== 0
    ? `, ${schichtenWort(Math.abs(abweichung.defizit))} ${abweichung.defizit > 0 ? "mehr" : "weniger"} als vorhergesagt` : "";
  return { abweichung, treffer, quote, satzKern: `vorhergesagt ${luecke(p)}, tatsächlich ${luecke(i)} — ${urteil}${mehr}.` };
}

function vergleichAbwesenheit(p, i) {
  const ps = p.sicher || { personen: 0, tage: 0 }, is = i.sicher || { personen: 0, tage: 0 };
  const abweichung = { personen: is.personen - ps.personen, tage: is.tage - ps.tage };
  const treffer = abweichung.personen === 0;
  const quote = quoteVon(abweichung.tage, Math.max(is.tage, ps.tage));
  const offen = p.moeglich && p.moeglich.personen ? ` (+${p.moeglich.personen} beantragt)` : "";
  const urteil = treffer ? "Treffer" : abweichung.personen > 0 ? `${personenWort(abweichung.personen)} mehr als vorhergesagt` : `${personenWort(-abweichung.personen)} weniger als vorhergesagt`;
  return { abweichung, treffer, quote, satzKern: `vorhergesagt ${personenWort(ps.personen)} sicher abwesend${offen}, tatsächlich ${personenWort(is.personen)} — ${urteil}.` };
}

// ---- ⑤ le tableau ----------------------------------------------------------------------------------------------------------
/** Les lundis des `n` dernières semaines CLOSES (la semaine en cours n'est pas encore un Ist), la plus récente d'abord. */
export function vergangeneMontage(heute, n = 6) {
  if (!ISO.test(String(heute || ""))) return [];
  const m = montagVon(heute);
  return Array.from({ length: Math.max(0, Math.min(12, n)) }, (_, k) => plusTage(m, -7 * (k + 1)));
}

/**
 * @param zeilen   les photographies lues (n3_prognose_ist_lesen().zeilen) ; null = non lues
 * @param ist      (art, montag) → l'Ist de la semaine, ou null (non mesurable)
 * @param heute    jour ISO de Berlin
 * @returns { stand, wochen:[{ montag, kw, isoJahr, arten:{ abdeckung:{…}, abwesenheit:{…} } }], summe:{ abdeckung, abwesenheit } }
 */
export function prognoseGegenIst({ zeilen = null, ist = null, heute = "", wochen = 6 } = {}) {
  if (!Array.isArray(zeilen) || typeof ist !== "function" || !ISO.test(String(heute || ""))) return { stand: NICHT_GEMESSEN, wochen: [], summe: null };
  const summe = Object.fromEntries(PI_ARTEN.map((a) => [a, { verglichen: 0, treffer: 0, quote: null, genauigkeit: null }]));
  const aus = vergangeneMontage(heute, wochen).map((montag) => {
    const kw = kwVon(montag);
    const arten = {};
    for (const art of PI_ARTEN) {
      const p = prognoseWaehlen(zeilen, art, montag);
      if (!p) { arten[art] = { stand: KEINE_PROGNOSE, satz: `KW ${kw}: keine Prognose gespeichert.` }; continue; }
      let i;
      try { i = ist(art, montag); } catch { i = null; }
      const basis = { prognose: p.werte, genommenAm: p.genommen_am, vorlaufTage: p.vorlauf };
      if (!i) { arten[art] = { ...basis, stand: IST_UNGEMESSEN, satz: `KW ${kw}: Ist nicht gemessen — ${art === "abdeckung" ? "der Wochenplan" : "die Anträge"} dieser Woche nicht geladen.` }; continue; }
      const v = art === "abdeckung" ? vergleichAbdeckung(p.werte, i) : vergleichAbwesenheit(p.werte, i);
      summe[art].verglichen += 1; if (v.treffer) summe[art].treffer += 1;
      summe[art].genauigkeit = (summe[art].genauigkeit || 0) + v.quote;
      arten[art] = { ...basis, stand: VERGLICHEN, ist: i, abweichung: v.abweichung, treffer: v.treffer, quote: v.quote, satz: `KW ${kw}: ${v.satzKern}` };
    }
    return { montag, kw, isoJahr: isoJahrVon(montag), arten };
  });
  for (const art of PI_ARTEN) {
    const s = summe[art];
    s.quote = s.verglichen ? Math.round((100 * s.treffer) / s.verglichen) : null;
    s.genauigkeit = s.verglichen ? Math.round(s.genauigkeit / s.verglichen) : null;
  }
  return { stand: "gemessen", wochen: aus, summe };
}

/** Le résumé allemand d'un genre (tête de la carte). */
export function summeSatz(s, art) {
  if (!s || !s.verglichen) return "Noch keine Woche mit gespeicherter Prognose abgeschlossen.";
  const was = art === "abdeckung" ? "Lücke oder Deckung" : "die Zahl der Abwesenden";
  return `In ${s.treffer} von ${s.verglichen} ${s.verglichen === 1 ? "Woche" : "Wochen"} lag die Prognose für ${was} richtig.`;
}
