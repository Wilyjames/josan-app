// ============================================================
//  Z1 · C-reste (13.12.2026) — CE QUE LE RESTE DU CONCEPT AJOUTE À LA « KETTE DER STUNDE » PREMIUM
//  (clé zwilling:concept_reste_1213 ; la vue premium est sous zwilling:kette_premium_1213).
//
//  La vue premium a déjà : les chiffres clés (beauftragt, angekommen, Lücke, Engpass), le Soll contre l'Ist de chaque maillon,
//  l'état « veraltet », les conditions (bloquées d'abord, « in Ordnung » repliées). Ce fichier n'en refait AUCUN.
//  Il ajoute, sur LES MÊMES règles que la vue (fix:stundenkette_wahrheit_1213 allumée : une Schicht sans constat est
//  « noch nicht erfasst », jamais une perte ; éteinte : la mesure d'hier) :
//   · le drill-down d'un maillon jusqu'au profil et à l'action (concept ch. 3 et 15), toutes Baustellen ou une seule ;
//   · les Schichten perdues à ce maillon (pour ouvrir leur fil) ;
//   · la tendance de la Lücke semaine contre semaine, avec une prognose dite « geschätzt » (ch. 15) ;
//  Le temps mort (ch. 9) est mesuré par totzeit.js. Pur : ni React, ni réseau, rien de la paie.
// ============================================================
import { sakraOf } from "../../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import { GLIEDER, BEDINGUNGEN } from "../stundenKette.js";
import { schichtWeg, ketteWahrMessen, ketteWahrRechnen, montagIso, wahrheitAn } from "../kettePremium/wahrheit.js";
import { planSchichten } from "./plan.js";
import { verlorenAm, GLIED_VIEW, GLIED_AKTION } from "./drill.js";
import { stundenFuerFakt } from "./effekt.js";
import { lueckenTrend } from "./ampel.js"; import { lesbarAn } from "../../../lib/hotfixLesbar1215.js";

const R1 = (x) => Math.round(x * 10) / 10;
const istObjekt = (x) => !!x && typeof x === "object";
const REGEL_PROFIL = Object.freeze(Object.fromEntries(BEDINGUNGEN.flatMap((b) => b.regeln.map((r) => [r, b.profil]))));

/** Les magasins que la vue « vraie » a lus (null = pas lu). */
export function wahrQuellen(daten) {
  const d = daten || {};
  return { durch: istObjekt(d.durch) ? d.durch : null, ist: istObjekt(d.ist) ? d.ist : null,
    anwesen: istObjekt(d.anwesen) ? d.anwesen : null, ln: istObjekt(d.lnState) ? d.lnState : null, krank: istObjekt(d.krank) ? d.krank : null };
}

/**
 * Les Schichten du plan (planSchichten), chacune avec son chemin `weg` à travers les maillons 1..5 :
 *   wahr = true  → schichtWeg de la vue premium ("ja" | "offen" | "nein" | null) ;
 *   wahr = false → la mesure d'hier (verlorenAm) : "nein" si perdue à ce maillon, sinon "ja".
 */
export function premiumSchichten(daten, { wahr = false, durchState = null } = {}) {
  if (!daten || !Array.isArray(daten.weeks)) return [];
  const q = wahrQuellen(daten);
  const durch = durchState || q.durch;
  const liste = planSchichten(daten.weeks, { lnState: daten.lnState || null, durchState: durch });
  const wege = new Map();
  const sakras = new Map();   // ligne 29 (HF1, fix:stundenkette_wahrheit_1213) : le Sakra du chantier ce jour-là
  const mitSakra = wahr && wahrheitAn();
  if (wahr) {
    for (const week of daten.weeks) {
      if (!week || !Array.isArray(week.blocks)) continue;
      const eins = weekEinsaetze(week);
      for (const e of eins) {
        wege.set(`${e.weekTag}|${e.block}|${e.tag}|${e.pi}`, schichtWeg(e, week.tag, q));
        const k = `${e.weekTag}|${e.block}|${e.tag}`;
        if (mitSakra && !sakras.has(k)) { let sk; try { sk = sakraOf(week, e.block, e.tag, null, eins); } catch { sk = null; } sakras.set(k, sk && sk.name ? String(sk.name) : null); }
      }
    }
  }
  const lnGelesen = !!q.ln;
  return liste.map((s) => {
    let weg = wahr ? wege.get(`${s.weekTag}|${s.block}|${s.tag}|${s.pi}`) || null : null;
    if (!weg) {
      weg = { 1: "ja" };
      let weiter = true;
      for (const nr of [2, 3, 4, 5]) {
        if (!weiter) { weg[nr] = null; continue; }
        if (nr === 5 && !lnGelesen) { weg[nr] = null; continue; }
        const v = verlorenAm(nr, s, { lnGelesen });
        weg[nr] = v ? "nein" : "ja";
        if (v) weiter = false;
      }
    }
    return mitSakra ? { ...s, weg, sakra: sakras.get(`${s.weekTag}|${s.block}|${s.tag}`) || null } : { ...s, weg };
  });
}

/**
 * Le drill-down d'un maillon : écart → maillon → (Baustelle) → profil → action.
 * @param nr        le maillon (2..5 : ceux qu'un écran peut rendre)
 * @param ctx       { schichten (premiumSchichten), faelle, heute, von (début de la période mesurée), projekt (null = toutes) }
 * @returns { glied, verlustPlan, verloren: [Schicht], baustellen: [{ projekt, stunden, schichten }], profile: [{ profil, stunden,
 *            aktionen: [{ art, text, view, anker, stunden, projekt, fakt }] }] } | null
 */
export function premiumDrill(nr, { schichten = [], faelle = [], heute = "", von = "", projekt = null } = {}) {
  const g = GLIEDER.find((x) => x.nr === Number(nr));
  if (!g || !GLIED_VIEW[g.nr] || g.nr < 2) return null;
  const imZeitraum = (Array.isArray(schichten) ? schichten : []).filter((s) => (!heute || s.iso <= heute) && (!von || s.iso >= von));
  const alle = imZeitraum.filter((s) => s.weg && s.weg[g.nr] === "nein");
  const bst = new Map();
  for (const s of alle) {
    const b = bst.get(s.baustelle) || { projekt: s.baustelle, stunden: 0, schichten: 0 };
    b.stunden = R1(b.stunden + (s.stunden || 0)); b.schichten += 1;
    bst.set(s.baustelle, b);
  }
  const baustellen = [...bst.values()].sort((a, b) => b.stunden - a.stunden || a.projekt.localeCompare(b.projekt));
  const verloren = alle.filter((s) => !projekt || s.baustelle === projekt).sort((a, b) => String(b.iso).localeCompare(String(a.iso)) || (b.stunden || 0) - (a.stunden || 0));
  const verlustPlan = R1(verloren.reduce((a, s) => a + (s.stunden || 0), 0));
  const profile = new Map();
  const add = (profil, aktion) => {
    const p = profile.get(profil) || { profil, stunden: null, aktionen: [] };
    if (aktion.stunden != null) p.stunden = R1((p.stunden || 0) + aktion.stunden);
    p.aktionen.push(aktion);
    profile.set(profil, p);
  };
  if (verloren.length) add(g.profil, { art: "glied", text: GLIED_AKTION[g.nr], view: GLIED_VIEW[g.nr], anker: null, stunden: verlustPlan, projekt });
  // Ligne 29 (HF1, fix:stundenkette_wahrheit_1213) : le maillon 4 a deux titulaires — l'Einsatzleitung ET le Sakra sur place.
  //   Chaque Sakra nommé par le plan reçoit les heures de SES Schichten perdues ou encore « noch nicht erfasst » au maillon 4.
  let offen = [], offenPlan = 0;
  if (g.nr === 4 && wahrheitAn()) {
    offen = imZeitraum.filter((s) => s.weg && s.weg[4] === "offen" && (!projekt || s.baustelle === projekt));
    offenPlan = R1(offen.reduce((a, s) => a + (s.stunden || 0), 0));
    const jeSakra = new Map();
    for (const s of [...verloren, ...offen]) {
      if (!s.sakra) continue;
      const x = jeSakra.get(s.sakra) || { verloren: 0, offen: 0, baustellen: new Set() };
      if (s.weg[4] === "nein") x.verloren += s.stunden || 0; else x.offen += s.stunden || 0;
      x.baustellen.add(s.baustelle);
      jeSakra.set(s.sakra, x);
    }
    for (const [name, x] of jeSakra) {
      add("Sakra", { art: "sakra", text: `Durchführung vor Ort bestätigen · ${name}`, view: GLIED_VIEW[4], anker: null, stunden: R1(x.verloren),
        offen: R1(x.offen), sakra: name, projekt: x.baustellen.size === 1 ? [...x.baustellen][0] : projekt });
    }
    const ohneSakra = R1(offen.filter((s) => !s.sakra).reduce((a, s) => a + (s.stunden || 0), 0));
    if (ohneSakra > 0) add(g.profil, { art: "offen", text: "Durchführung feststellen (kein Sakra im Plan)", view: GLIED_VIEW[4], anker: null, stunden: 0, offen: ohneSakra, projekt });
  }
  const baustellenSet = new Set(baustellen.map((b) => b.projekt));
  for (const f of Array.isArray(faelle) ? faelle : []) {
    if (!f || f.nichtGemessen || !f.baustelle) continue;
    if (projekt ? f.baustelle !== projekt : !baustellenSet.has(f.baustelle)) continue;
    const profil = f.verantwortlich || f.besitzer || REGEL_PROFIL[f.regel] || null;
    if (!profil) continue;
    const im = stundenFuerFakt(f, schichten, { heute });
    add(profil, { art: "fakt", text: f.text, view: (f.aktion && f.aktion.view) || f.ziel || null, anker: (f.aktion && f.aktion.anker) || f.anker || null,
      stunden: im ? im.h : null, projekt: f.baustelle, fakt: f });
  }
  const liste = [...profile.values()].map((p) => ({ ...p, aktionen: p.aktionen.sort((a, b) => ((b.stunden ?? -1) - (a.stunden ?? -1))) }))
    .sort((a, b) => ((b.stunden ?? -1) - (a.stunden ?? -1)) || String(a.profil).localeCompare(String(b.profil)));
  return { glied: g, projekt, verlustPlan, verloren, baustellen, profile: liste, ...(g.nr === 4 && wahrheitAn() ? { offen, offenPlan } : {}) };
}

/**
 * La tendance de la Lücke, semaine contre semaine, sur LA mesure de la vue.
 *   wahr = true : chaque semaine mesurée comme la vue (Lücke festgestellt ; « noch nicht erfasst » n'est pas une perte) ;
 *   wahr = false : lueckenTrend (la mesure d'hier).
 * @returns { werte: [{ montag, anteil }], tendenz, prognose, geschaetzt: true }
 */
export function premiumTrend(daten, { wahr = false, heute = "", von = "" } = {}) {
  if (!daten || !Array.isArray(daten.weeks)) return { werte: [], tendenz: null, prognose: null, geschaetzt: true };
  if (!wahr) {
    const t = lueckenTrend(daten.weeks, { lnState: daten.lnState, bis: heute });
    return { ...t, werte: t.werte.map((anteil) => ({ montag: null, anteil })) };
  }
  const q = wahrQuellen(daten);
  const montage = [];
  for (let m = montagIso(von || heute); m && m <= heute; m = berlinTagPlus(m, 7)) montage.push(m);
  const werte = [];
  for (const m of montage) {
    const bis = berlinTagPlus(m, 6) < heute ? berlinTagPlus(m, 6) : heute;
    const k = ketteWahrRechnen(ketteWahrMessen(daten.weeks, { von: m, bis, ...q }));
    if (k.basis && k.luecke != null) werte.push({ montag: m, anteil: Math.round((k.luecke / k.basis) * 10000) / 10000, ...(lesbarAn() ? { luecke: k.luecke, basis: k.basis } : {}) });
  }
  if (werte.length < 2) return { werte, tendenz: null, prognose: null, geschaetzt: true };
  const a = werte[werte.length - 2].anteil, b = werte[werte.length - 1].anteil;
  const d = b - a;
  return { werte, tendenz: Math.abs(d) < 0.005 ? "gleich" : d > 0 ? "steigt" : "faellt",
    prognose: Math.min(1, Math.max(0, Math.round((b + d) * 10000) / 10000)), geschaetzt: true };
}

/** Le jour ISO d'une Schicht en « Mo 07.12. ». */
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export function schichtTag(iso) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? new Date(`${iso}T12:00:00Z`) : null;
  return d ? `${WT[d.getUTCDay()]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "—";
}
