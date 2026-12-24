// ============================================================
//  t7 · Q5 (13.12.2026) — LES QUATRE VITESSES ET LA BOUCLE LENTE (concept ch. 12 ; tableau final, lignes 332, 336, 337).
//  Clé zwilling:q5_t7_1213 (AUS par défaut ; fiche docs/schalter/zwilling-q5-t7-1213.md). Ce fichier est PUR : il ne lit
//  que ce que le Leitstand a déjà mesuré (zwilling_kette_woche, la chaîne de la semaine, les Schichten) ; rien n'est saisi.
//
//   · 332 — LA VITESSE ENTREPRISE (mois) : par mois, la part des heures beauftragées qui arrivent au dernier maillon
//     MESURÉ. Le maillon 7 « Bilanz » n'est pas mesuré dans l'app : la vitesse le DIT (« gemessen bis … »), elle ne
//     l'invente pas. Une semaine appartient au mois de son jeudi (règle ISO).
//   · 336 — LE SOLL DESCEND : la propriétaire règle le Soll général (part) ; il devient le Soll du mois (heures), de la
//     semaine par projet (heures), du jour par maillon et profil (heures), et de l'heure : combien de Schichten du jour
//     doivent être confirmées. Chaque niveau dit de quoi il descend.
//   · 337 — LA CINQUIÈME BOUCLE (lente, mensuelle) : pour chaque mois clos, la prévision faite AVANT le mois (l'atteignable
//     des 12 semaines précédentes) contre ce qui s'est passé ; le seuil corrigé (l'atteignable d'aujourd'hui) ; et une
//     proposition de nouveau Soll général, avec sa raison : resserrer un Soll tenu, ou ramener à l'atteignable un Soll
//     jamais tenu en nommant le maillon qui perd le plus. Rien n'est appliqué seul : la propriétaire décide (niveau 2).
// ============================================================
import { schichtBestaetigt } from "../../../lib/abwesendGedeckt1224.js"; import { GLIEDER, historienSoll, historienWochen } from "../stundenKette.js";

export const Q5_T7_SCHALTER = "zwilling:q5_t7_1213";

const num = (x) => (x == null || x === "" ? null : Number.isFinite(Number(x)) ? Number(x) : null);
const R1 = (x) => Math.round(x * 10) / 10;
const R4 = (x) => Math.round(x * 10000) / 10000;
const isoOk = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** Le mois (AAAA-MM) d'une semaine : celui de son jeudi. */
export const monatDerWoche = (montag) => (isoOk(montag) ? plusTage(montag, 3).slice(0, 7) : null);
const monatsEnde = (monat) => { const [y, m] = monat.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const monatName = (monat) => { const [y, m] = String(monat || "").split("-").map(Number); return m >= 1 && m <= 12 ? `${MONATE[m - 1]} ${y}` : "—"; };
const gliedLabel = (nr) => (GLIEDER.find((g) => g.nr === nr) || {}).label || `Glied ${nr}`;

/** Les semaines closes de zwilling_kette_woche : [{ montag, glieder: { [nr]: h|null } }], anciennes d'abord. */
export function wochenAusZeilen(zeilen = []) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !isoOk(z.montag)) continue;
    const nr = Number(z.glied);
    if (!(nr >= 1 && nr <= 7)) continue;
    const w = m.get(z.montag) || { montag: z.montag, glieder: {} };
    w.glieder[nr] = num(z.stunden);
    m.set(z.montag, w);
  }
  return [...m.values()].sort((a, b) => (a.montag < b.montag ? -1 : 1));
}

/** Le dernier maillon (2..7) mesuré dans TOUTES les semaines données (null : aucun). */
function bisGlied(wochen) {
  let bis = null;
  for (let nr = 2; nr <= 7; nr += 1) if (wochen.length && wochen.every((w) => w.glieder[nr] != null)) bis = nr;
  return bis;
}

/** La part d'une semaine (maillon « bis » / maillon 1), bornée à 1 ; null sans maillon 1. */
const wochenAnteil = (w, bis) => { const b = num(w.glieder[1]); const v = num(w.glieder[bis]); return b > 0 && v != null ? Math.min(1, v / b) : null; };

// ------------------------------------------------------------
//  332 — la vitesse Entreprise (mois)
// ------------------------------------------------------------
/**
 * @param zeilen  zwilling_kette_woche_lesen().zeilen
 * @param heute   AAAA-MM-JJ (Berlin)
 * @returns [{ monat, name, wochen, beauftragt_h, bis, bisLabel, erreicht_h, anteil, bilanzGemessen, abgeschlossen }]
 */
export function monatsTempo(zeilen = [], { heute = "" } = {}) {
  const jeMonat = new Map();
  for (const w of wochenAusZeilen(zeilen)) {
    if (!(num(w.glieder[1]) > 0)) continue;   // une semaine sans heures beauftragées ne dit rien du mois
    const k = monatDerWoche(w.montag);
    (jeMonat.get(k) || jeMonat.set(k, []).get(k)).push(w);
  }
  return [...jeMonat.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([monat, wochen]) => {
    const bis = bisGlied(wochen);
    const beauftragt = wochen.reduce((s, w) => s + num(w.glieder[1]), 0);
    const erreicht = bis == null ? null : wochen.reduce((s, w) => s + Math.min(num(w.glieder[1]), num(w.glieder[bis])), 0);
    return {
      monat, name: monatName(monat), wochen: wochen.length, beauftragt_h: R1(beauftragt),
      bis, bisLabel: bis == null ? null : gliedLabel(bis), erreicht_h: erreicht == null ? null : R1(erreicht),
      anteil: erreicht == null || !(beauftragt > 0) ? null : R4(erreicht / beauftragt),
      bilanzGemessen: wochen.every((w) => w.glieder[7] != null),
      abgeschlossen: isoOk(heute) ? monatsEnde(monat) < heute : false,
    };
  });
}

// ------------------------------------------------------------
//  336 — le Soll descend d'une vitesse à la suivante
// ------------------------------------------------------------
/**
 * @param gesamt   le Soll général { wert (part 0..1), quelle } ou null (alors : le Soll du dernier maillon mesuré, déduit)
 * @param monat    l'entrée de monatsTempo pour le mois en cours (ou null)
 * @param soll     sollJeGliederVoll(...) : { [nr]: { wert, quelle } }
 * @param einsaetze les Schichten mesurées de la semaine (ketteVoll(...).einsaetze : { iso, stunden, baustelle, geplant, e })
 * @param heute    AAAA-MM-JJ
 */
export function sollKaskade({ gesamt = null, monat = null, soll = {}, einsaetze = [], tagGanz = null, heute = "" } = {}) {
  const sollGlied = (nr) => (soll && soll[nr] && num(soll[nr].wert) != null ? num(soll[nr].wert) : null);
  const bis = monat && monat.bis != null ? monat.bis : [7, 6, 5, 4, 3, 2].find((nr) => sollGlied(nr) != null) || null;
  const g = gesamt && num(gesamt.wert) != null ? { wert: num(gesamt.wert), quelle: gesamt.quelle || "leitung" }
    : bis != null && sollGlied(bis) != null ? { wert: sollGlied(bis), quelle: (soll[bis] && soll[bis].quelle) || "start" } : null;
  if (!g) return null;
  const liste = (Array.isArray(einsaetze) ? einsaetze : []).filter((x) => x && num(x.stunden) > 0);

  // Entreprise (mois) : la part, en heures du mois
  const unternehmen = { anteil: g.wert, quelle: g.quelle, monat: monat ? monat.monat : null, monatName: monat ? monat.name : null,
    beauftragt_h: monat ? monat.beauftragt_h : null, soll_h: monat ? R1(monat.beauftragt_h * g.wert) : null,
    ist_h: monat ? monat.erreicht_h : null, bis, bisLabel: bis == null ? null : gliedLabel(bis) };

  // `tagGanz` : la semaine ENTIÈRE (24.12., point 10 : ici « 160 Std. », Schichten finies, à côté des heures de toute la semaine).
  // Projet (semaine) : chaque projet doit amener la même part de SES heures beauftragées
  const jeProjekt = new Map();
  for (const x of Array.isArray(tagGanz) ? tagGanz.filter((y) => y && num(y.stunden) > 0) : liste) { const k = x.baustelle || "—"; jeProjekt.set(k, (jeProjekt.get(k) || 0) + num(x.stunden)); }
  const projekte = [...jeProjekt.entries()].map(([baustelle, h]) => ({ baustelle, beauftragt_h: R1(h), soll_h: R1(h * g.wert) }))
    .sort((a, b) => b.beauftragt_h - a.beauftragt_h || (a.baustelle < b.baustelle ? -1 : 1));

  // Profil (jour) : les heures d'aujourd'hui, maillon par maillon, au Soll de chaque maillon (le dernier = le Soll général)
  const heuteListe = (Array.isArray(tagGanz) ? tagGanz.filter((x) => x && num(x.stunden) > 0) : liste).filter((x) => x.iso === heute);
  const basisTag = heuteListe.reduce((s, x) => s + num(x.stunden), 0);
  const profile = [];
  for (const gl of GLIEDER) {
    if (gl.nr === 1 || (bis != null && gl.nr > bis)) continue;
    const anteil = gl.nr === bis ? g.wert : sollGlied(gl.nr);
    if (anteil == null) continue;
    profile.push({ nr: gl.nr, label: gl.label, profil: gl.profil, anteil, soll_h: R1(basisTag * anteil) });
  }

  // Schicht (heure) : combien de Schichten d'aujourd'hui doivent être confirmées pour tenir le maillon 3 du jour
  const geplant = heuteListe.filter((x) => x.geplant);
  const anteil3 = bis != null && bis <= 3 ? g.wert : sollGlied(3);
  const bestaetigt = geplant.filter((x) => schichtBestaetigt(x.e || {}, true)).length;
  const muss = anteil3 == null ? null : Math.max(0, Math.ceil(geplant.length * anteil3 - 1e-9));   // jamais « -0 »
  const schicht = { schichten: geplant.length, anteil: anteil3, mussBestaetigt: muss, bestaetigt, fehlen: muss == null ? null : Math.max(0, muss - bestaetigt) };

  return { gesamt: g, unternehmen, projekte, tag: { iso: heute, basis_h: R1(basisTag), profile }, schicht };
}

// ------------------------------------------------------------
//  337 — la cinquième boucle : chaque mois, prévision contre réalité, seuil corrigé, Soll proposé
// ------------------------------------------------------------
/** Les pertes d'un mois, maillon par maillon (bornées, sans double compte) ; le goulot = la plus grande. */
function monatsVerluste(wochen, bis) {
  const v = {};
  for (const w of wochen) {
    let vorher = num(w.glieder[1]);
    for (let nr = 2; nr <= bis; nr += 1) {
      const h = num(w.glieder[nr]);
      if (h == null || vorher == null) break;
      const wirksam = Math.min(vorher, h);
      v[nr] = (v[nr] || 0) + (vorher - wirksam);
      vorher = wirksam;
    }
  }
  return v;
}

/**
 * @param zeilen  zwilling_kette_woche_lesen().zeilen
 * @param gesamt  le Soll général en vigueur { wert, quelle } ou null
 * @returns { monate: [{ monat, name, prognose, ist, abweichung_pkt, getroffen }], schwelle, vorschlag, engpass } — ou null
 */
export function monatsLernen(zeilen = [], { gesamt = null, heute = "" } = {}) {
  const wochen = wochenAusZeilen(zeilen).filter((w) => num(w.glieder[1]) > 0);
  const tempo = monatsTempo(zeilen, { heute }).filter((m) => m.abgeschlossen && m.anteil != null);
  if (!tempo.length) return null;
  const bis = bisGlied(wochen);
  if (bis == null) return null;
  const monate = tempo.map((m) => {
    const vorher = wochen.filter((w) => monatDerWoche(w.montag) < m.monat).map((w) => wochenAnteil(w, bis)).filter((x) => x != null);
    const prognose = historienSoll(vorher);   // ce que la boucle pouvait annoncer au début du mois (null : moins de 2 semaines)
    const ist = m.anteil;
    return { monat: m.monat, name: m.name, prognose, ist, abweichung_pkt: prognose == null ? null : R1(R1(ist * 100) - R1(prognose * 100)),   // l'écart des deux chiffres AFFICHÉS
      getroffen: prognose == null ? null : Math.abs(ist - prognose) <= 0.02 };
  });
  const anteileBis = wochen.map((w) => wochenAnteil(w, bis)).filter((x) => x != null), schwelle = historienSoll(anteileBis);   // le seuil corrigé (atteignable)
  const letzter = tempo[tempo.length - 1];
  const verl = monatsVerluste(wochen.filter((w) => monatDerWoche(w.montag) === letzter.monat), bis);
  const engNr = Object.keys(verl).map(Number).sort((a, b) => verl[b] - verl[a] || a - b).find((nr) => verl[nr] > 0) || null;
  const engpass = engNr == null ? null : { nr: engNr, label: gliedLabel(engNr), verlust_h: R1(verl[engNr]), profil: (GLIEDER.find((x) => x.nr === engNr) || {}).profil };
  const s = gesamt && num(gesamt.wert) != null ? num(gesamt.wert) : null;
  const zuletzt = tempo.slice(-2).map((m) => m.anteil);
  let vorschlag = null;
  if (schwelle != null) {
    if (s == null) vorschlag = { wert: schwelle, art: "erstes", grund: `Noch kein Gesamt-Soll: das Erreichbare der letzten Wochen (bis ${gliedLabel(bis)}).` };
    else if (letzter.anteil >= s && schwelle > s) vorschlag = { wert: R4(Math.min(1, schwelle, s + 0.02)), art: "anziehen", grund: `${letzter.name} gehalten: das Erreichbare liegt höher.` };
    else if (zuletzt.length >= 2 && zuletzt.every((a) => a < s) && schwelle < s) vorschlag = { wert: schwelle, art: "zuruecknehmen",
      grund: `Zwei Monate nicht erreicht${engpass ? ` — am meisten verliert „${engpass.label}“ (${String(engpass.verlust_h).replace(".", ",")} Std.)` : ""}: auf das Erreichbare zurücknehmen oder die Ursache beheben.` };
  }
  return { bis, bisLabel: gliedLabel(bis), monate, schwelle, schwelleAus: historienWochen(anteileBis), vorschlag, engpass, soll: s };
}
