// ============================================================
//  REPRISE · CHIFFRES LAGE 1215 (15.12.2026) — clé client `hotfix:chiffres_lage_1215`. Fiche : docs/schalter/hotfix-chiffres-lage-1215.md.
//  Audit des chiffres de la Lage (Leitstand) sur les VRAIES données (lecture seule de la prod, rapport
//  /home/user/audit-chiffres/lage.md). Chaque correction ne change qu'une valeur ou un mot, jamais la mise en page :
//   L1  la perte entre deux maillons se calcule sur les valeurs AFFICHÉES (404 → 343,3 = − 60,7, pas « 60,8 » à côté
//       de « 60,7 Std. unter dem Soll ») ;
//   L2  l'unité « Std. » avec son point dans « x von y Std. » (basisText) ;
//   L3  une Schicht planifiée dont l'Uhrzeit ne se lit pas (« 00: 00 - 08:00 », « Ab 10h00 ») compte 0 Std. : elle est
//       nommée (« 3 Schichten ohne lesbare Uhrzeit sind nicht mitgezählt ») au lieu de disparaître ;
//   L4  la tuile « Was die Arbeit blockiert » dit sa fenêtre (ab heute, 28 Tage), « Sonderfälle » sa semaine ;
//   L5  « Gewicht der Profile » : la base dit de quoi elle est faite (weniger dans la semaine + blockiert ab heute) ;
//   L6  « Aus den Fakten » : « n weitere Regeln mit Fällen » compte TOUTES les règles avec des cas (pas seulement celles
//       qui ont un nom), sans les règles protégées de la paie ;
//   L7  le Beobachter : la Wartezeit « (bis 245,6 Stunden) » s'écrit en jours comme la ligne d'attente (« bis 10 Tage ») ;
//   L8  la chaîne sans aucun maillon mesuré ne dit plus « Kein Glied liegt unter seinem Soll. » (faux « tout va bien »).
//  AUS (absente, « aus », autre valeur, carte illisible) : l'écran d'aujourd'hui, à l'octet — banc
//  src/__tests__/chiffres-lage-1215/hotfix-chiffres-lage-1215.test.jsx. Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { einFensterAn, BIS_JETZT } from "./einFenster1222.js";   // PLAN 1222 (AUS : « bis gestern »)
import { schalterAn } from "./schalterKarte.js";

export const HF_CHIFFRES_LAGE_SCHALTER = "hotfix:chiffres_lage_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function chiffresLageAn() {
  try { return schalterAn(HF_CHIFFRES_LAGE_SCHALTER) === true; } catch { return false; }
}

const R1 = (x) => Math.round(x * 10) / 10;
const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const zahl = (x) => NF1.format(R1(Number(x) || 0));
const fin = (x) => typeof x === "number" && Number.isFinite(x);

/** L2 — l'unité de « x von y Std » : « Std. » sous la clé, « Std » sinon. */
export const stdWort = () => (chiffresLageAn() ? "Std." : "Std");

/** L1 — la chaîne dont chaque perte = l'écart des valeurs affichées (wirksam, déjà à une décimale). La somme des pertes
 *  reste la Lücke (elle se télescope : première valeur − dernière). Copie ; la chaîne reçue n'est jamais modifiée. */
export function verlustAngleichen(kette) {
  try {
    if (!kette || !Array.isArray(kette.glieder)) return kette;
    let vorher = null; let summe = 0;
    const glieder = kette.glieder.map((g) => {
      if (!g || !g.gemessen || !fin(g.wirksam)) return g;
      const verlust = vorher === null ? 0 : Math.max(0, R1(vorher - g.wirksam));
      vorher = g.wirksam; summe += verlust;
      return verlust === g.verlust ? g : { ...g, verlust };
    });
    return { ...kette, glieder, ...(fin(kette.luecke) ? { luecke: R1(summe) } : {}) };
  } catch { return kette; }
}

/** L3 — les Schichten planifiées d'une période dont l'heure ne se lit pas (0 Std.) : leur nombre.
 *  `einsaetze` : weekEinsaetze des semaines ; `isoVon(e)` : le jour ISO ; `zaehlt(e)` : la Schicht compte-t-elle (nom réel). */
export function ohneUhrzeitZaehlen(einsaetze, { von = "", bis = "", isoVon, zaehlt = () => true } = {}) {
  try {
    let n = 0;
    for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
      if (!e || (Number(e.net) || 0) > 0) continue;
      const iso = isoVon(e);
      if (!iso || (von && iso < von) || (bis && iso > bis)) continue;
      if (zaehlt(e)) n += 1;
    }
    return n;
  } catch { return 0; }
}
/** L3 — la phrase : rien sans cas. */
export function ohneUhrzeitSatz(n) {
  return n > 0 ? ` ${n} ${n === 1 ? "Schicht ohne lesbare Uhrzeit ist" : "Schichten ohne lesbare Uhrzeit sind"} nicht mitgezählt.` : "";
}

const tagMonat = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** L4 — la fenêtre de la tuile « Bedingungen » : « ab heute (15.12.) bis 12.01. » ; Vorwoche rejouée : la semaine (« KW 50 »). */
export function bedingungenFenster({ heute = "", vorlauf = 28, vorwoche = false, kw = "" } = {}) {
  try {
    if (vorwoche) return kw || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(heute))) return "";
    return `ab heute (${tagMonat(heute)}) bis ${tagMonat(plusTage(heute, Number(vorlauf) || 28))}`;
  } catch { return ""; }
}
/** L4 — la fenêtre de la tuile « Sonderfälle » : « KW 51, bis gestern » quand la semaine n'est pas close. */
export function ausnahmenFenster({ fenster = null, kw = "" } = {}) {
  try {
    if (!kw) return "";
    if (fenster && fenster.montag && fenster.bis && fenster.bis < plusTage(fenster.montag, 6) && !fenster.vorschau) return `${kw}, ${einFensterAn() ? BIS_JETZT : "bis gestern"}`;
    return kw;
  } catch { return ""; }
}
/** L4 — la tuile avec sa fenêtre au pied (mot d'hier gardé devant). */
export const mitFenster = (fuss, fenster) => (fenster ? `${fuss} · ${fenster}` : fuss);

/** L5 — « 107,5 von 227 Std. Lücke (69 Std. weniger · KW 51, bis gestern + 158 Std. blockiert ab heute) ». */
export function gewichtBasisZusatz({ verlust = 0, blockiert = 0, kw = "", ab = "" } = {}) {
  try {
    const teile = [];
    if (verlust > 0) teile.push(`${zahl(verlust)} Std. weniger${kw ? ` · ${kw}` : ""}`);
    if (blockiert > 0) teile.push(`${zahl(blockiert)} Std. blockiert${ab ? ` ${ab}` : ""}`);
    return teile.length ? ` (${teile.join(" + ")})` : "";
  } catch { return ""; }
}

/** L6 — les règles protégées (paie, santé) ne sont jamais comptées ici (même liste que zwillingZustand). */
export const GESCHUETZTE_REGELN = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "lohn_pruefung", "krankmeldung"]);
/** L6 — « n weitere Regeln mit Fällen » : toutes les règles avec un cas, moins celles montrées, moins les protégées. */
export function weitereRegeln(vb, gezeigt = []) {
  try {
    if (!vb || !Array.isArray(vb.regeln)) return 0;
    const schon = new Set((Array.isArray(gezeigt) ? gezeigt : []).map((r) => r && r.regel));
    const mit = vb.regeln.filter((r) => r && r.regel && !schon.has(r.regel) && !GESCHUETZTE_REGELN.includes(r.regel) && (r.diese_woche || r.offen || r.prognose_naechste || r.droht));
    return mit.length;
  } catch { return 0; }
}

/** L7 — une durée d'attente (heures) dans l'unité de la ligne d'attente : jours dès 48 h. `alt` : le format d'hier. */
export function wartezeitDauer(h, alt) {
  if (!fin(h)) return alt(h);
  if (h >= 48) { const t = Math.abs(h / 24) >= 10 ? String(Math.round(h / 24)) : NF1.format(R1(h / 24)); return `${t} ${t === "1" ? "Tag" : "Tage"}`; }
  return alt(h);
}

/** L8 — la chaîne a-t-elle au moins un maillon mesuré ? */
export const ketteGemessen = (kette) => !!(kette && Array.isArray(kette.glieder) && kette.glieder.some((g) => g && g.gemessen));

/** L9 — la période du Beobachter : « · fällige Schichten seit KW 39 » (le plus ancien jour, Berlin, d'une Schicht échue). */
export function beobachterSeit(schichten, jetzt) {
  try {
    const j = jetzt instanceof Date ? jetzt.getTime() : typeof jetzt === "number" ? jetzt : Date.parse(jetzt);
    let min = "";
    for (const s of Array.isArray(schichten) ? schichten : []) {
      const e = s && (s.ende instanceof Date ? s.ende.getTime() : typeof s.ende === "number" ? s.ende : Date.parse(s.ende));
      const iso = s && /^\d{4}-\d{2}-\d{2}$/.test(String(s.iso || "")) ? s.iso : "";
      if (!iso || !Number.isFinite(e) || !Number.isFinite(j) || e > j) continue;
      if (!min || iso < min) min = iso;
    }
    const kw = isoKwVon(min);
    return kw ? ` · fällige Schichten seit KW ${kw}` : "";
  } catch { return ""; }
}
function isoKwVon(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  const t = new Date(d); t.setUTCDate(t.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
}

/** L10 — les heures « frei » des Ziele comptent tous les cas ouverts, passés compris (≠ « blockiert ab heute » des Bedingungen). */
export const ZIEL_FENSTER = " · auch vergangene Schichten";
