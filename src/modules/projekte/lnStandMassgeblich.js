// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (11.12.2026) — ordre de la propriétaire pour les projets « Infrago Büro »
//  (ln_modus infrago_buero ; les 4 projets d'Offenbach, nachtragModell=true, lettres F/K/L/M) :
//  « le Nachtrag doit se faire tout seul, d'après le LN corrigé et ENVOYÉ. L'état du LN fait foi et l'emporte sur ce
//  que dit l'Einsatztabelle (Wochenplan). »
//
//  Clé CLIENT `projekte:ln_stand_massgeblich_1211` (read_from) — AUS (absente, autre valeur, carte illisible) : rien
//  n'appelle ce module, chaque écran est celui d'hier à l'octet. Fiche : docs/schalter/projekte-ln-stand-massgeblich-1211.md.
//
//  CE FICHIER EST PUR : ni React, ni stockage, ni horloge (`heute` est un paramètre), aucune écriture. Il LIT :
//    · les documents LN (state:dokumente) rattachés au projet (`lnProjekt`), version par version (objekt.js) ;
//    · le journal d'envoi ln-mail (ln_mail_versand / ln_mail_versand_ln : dok_id + version, statut « gesendet »), passé par
//      l'appelant quand il a pu le lire.
//  PAIE : rien ici ne lit un taux de paie, la Zeiterfassung ni lohn.js. Les heures sont celles que le LN porte (SVS),
//  les prix ceux du projet (Funktion) et du LV (positions).
//
//  ① QUAND UN LN FAIT FOI — « envoyé » : la version a quitté la maison, par l'un de ces trois faits, dans cet ordre :
//      a) le journal ln-mail contient (dok_id, version) dans un envoi « gesendet » ;
//      b) le Verlauf de la version porte le pas `ln_mail_versendet` (écrit par le serveur, clé ln:mail_verlauf_1204) ;
//      c) le zustand de la version est « gesendet », « zurück erhalten » ou « unterschrieben » (geste manuel
//         « Dokument versenden » quand l'e-mail n'est pas utilisé, ou retour signé).
//     Un simple téléchargement / tirage (`ausgabe`) ne prouve pas l'envoi et ne compte PAS.
//     Par chaîne (wurzel) : la DERNIÈRE version envoyée, sauf « abgelehnt » (le client l'a refusée). Une chaîne dont toutes
//     les versions sont archivées est retirée. Une correction (version neuve) ne fait foi qu'une fois RE-envoyée ; jusque-là
//     la version envoyée précédente reste la référence. Identité d'un relevé : LN-Nr. + version (`schluessel`).
//  ② L'IST DU PROJET : une Schicht du plan couverte par un LN qui fait foi (sid du LN, ou Kasten `<wtag>|<bi>` + jour dans
//     le Zeitraum du LN) sort du calcul du plan ; les lignes du LN entrent à sa place (heures SVS × prix de la Funktion,
//     la Funktion retrouvée par personne et jour dans la Schicht couverte). Ni double compte, ni trou. Les Schichten non
//     couvertes gardent l'Ist du plan. Matériel et Ausfälle : ceux du plan (le LN InfraGO ne les porte pas en lignes).
//  ③ LA CONSOMMATION DU LV : chaque LN qui fait foi → ses quantités par position (lnAbrufTabelle.abrufVorschlag, la même
//     table 102 que la proposition d'Abruf). Pour une LN-Nr., c'est le LN qui compte ; un Abruf saisi / facturé de la même
//     LN-Nr. ne compte pas une seconde fois — il RAPPROCHE (écart de quantités signalé). Un Abruf d'une LN-Nr. qui n'a
//     pas de LN envoyé garde la règle d'hier (compté quand sa facture est écrite + validée, resp. « Bezahlt » au modèle).
//  ④ LE NACHTRAG AUTOMATIQUE : position dont la consommation dépasse le Soll (LV + NT genehmigt) moins les NT déjà au
//     registre (Entwurf/Beantragt) → un « Entwurf » automatique au registre du modèle (quantité × prix du LV) ; ligne
//     sans position (Mehrleistung : lettre sans position, position absente du LV, lettre K à clarifier) → un Entwurf
//     « ohne Position », signalé, sans prix. Ces Entwürfe sont CALCULÉS (jamais écrits) : ils se recalculent à chaque
//     LN re-envoyé (remplacer, jamais ajouter) et disparaissent dès qu'un NT réel au registre couvre la quantité.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { projektIst, preisVon, gehoertZuProjekt, fnCode } from "./logic.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { versionsOrdnung } from "../../lib/dokument/objekt.js";
import { zahlVon } from "../../lib/lnwMaterial.js";
import { lnZeilenAusDokument, abrufVorschlag, personSchluessel, GRUND_TEXT, QUELLE_TEXT as ABRUF_QUELLE } from "../../lib/lv/lnAbrufTabelle.js";
import { modellStand } from "./nachtragModell.js";

export const LN_STAND_MASSGEBLICH_SCHALTER = "projekte:ln_stand_massgeblich_1211";
/** Seul « an » allume ; toute erreur = AUS. */
export const lnStandMassgeblichAn = () => { try { return schalterAn(LN_STAND_MASSGEBLICH_SCHALTER) === true; } catch { return false; } };
/** La valeur de `projekte.ln_modus` visée (même mot que ln/projektBuero.js#LN_MODUS_INFRAGO_BUERO, non importé : cycle). */
export const LN_MODUS_BUERO = "infrago_buero";
/** La marque des Entwürfe calculés (registre du modèle). */
export const AUTO_MARKE = "ln_stand_1211";

const txt = (v) => (v == null ? "" : String(v).trim());
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const R3 = (x) => Math.round((+x || 0) * 1000) / 1000;
const nrKey = (x) => txt(x).replace(/\.+$/, "");
const lnKey = (x) => txt(x).replace(/\s+/g, " ").toLowerCase();

/** Le projet est-il visé ? (Büro, non archivé). Ne lit pas l'interrupteur. */
export function lnStandProjekt(projekt) {
  return !!projekt && typeof projekt === "object" && !projekt.archiviert && !projekt.geloescht && txt(projekt.ln_modus) === LN_MODUS_BUERO;
}
/** Interrupteur ET projet visé. */
export const lnStandAktiv = (projekt, an = lnStandMassgeblichAn()) => !!an && lnStandProjekt(projekt);

// ---------- ① l'envoi ----------
const GESENDET_ZUSTAENDE = Object.freeze(["gesendet", "zurück erhalten", "unterschrieben"]);
export const QUELLE_TEXT = Object.freeze({ mail: "per E-Mail versendet", verlauf: "per E-Mail versendet (Verlauf)", versendet: "als versendet markiert" });

/** Le journal ln-mail → Map("dok_id:version" → date du dernier envoi « gesendet »). */
export function versandIndex({ versand = [], versandLn = [] } = {}) {
  const ok = new Map();
  for (const v of Array.isArray(versand) ? versand : []) if (v && v.status === "gesendet") ok.set(String(v.id), txt(v.gesendet_am || v.angelegt_am));
  const aus = new Map();
  for (const l of Array.isArray(versandLn) ? versandLn : []) {
    if (!l || !ok.has(String(l.versand_id))) continue;
    const k = `${txt(l.dok_id)}:${Number(l.version) || 1}`, am = ok.get(String(l.versand_id));
    if (!aus.has(k) || am > aus.get(k)) aus.set(k, am);
  }
  return aus;
}

/** La version a-t-elle quitté la maison ? → { quelle, am } ou null. */
export function lnGesendet(dok, index = null) {
  if (!dok || typeof dok !== "object") return null;
  const v = Number(dok.version) || 1;
  const k = `${txt(dok.id)}:${v}`;
  if (index && index.has(k)) return { quelle: "mail", am: index.get(k) || null };
  const verlauf = Array.isArray(dok.verlauf) ? dok.verlauf.filter((s) => s && typeof s === "object") : [];
  const spur = verlauf.filter((s) => s.art === "ln_mail_versendet").pop();
  if (spur) return { quelle: "verlauf", am: txt(spur.am) || null };
  if (GESENDET_ZUSTAENDE.includes(txt(dok.zustand))) {
    const s = verlauf.filter((x) => x.nach === "gesendet").pop();
    return { quelle: "versendet", am: txt(s && s.am) || txt(dok.geaendertAm) || null };
  }
  return null;
}

const istLn = (d) => { const v = txt(d && d.vorlage); return v.startsWith("LNW-") && v !== "LNW-PAPIER"; };

/**
 *  LES LN QUI FONT FOI pour un projet. `daten` = { dokumente, versand, versandLn }.
 *  → [{ ln, schluessel, wurzel, dokId, version, quelle, am, zeitraum, sids, baustelle, zeilen }] triés par LN-Nr.
 */
export function massgeblicheLn(projekt, daten = {}) {
  const p = projekt && typeof projekt === "object" ? projekt : null;
  if (!p || !txt(p.id)) return [];
  const index = versandIndex(daten || {});
  const liste = (Array.isArray(daten && daten.dokumente) ? daten.dokumente : [])
    .filter((d) => d && typeof d === "object" && !d.deletedAt && istLn(d) && txt(d.lnProjekt) === txt(p.id));
  const ketten = new Map();
  for (const d of liste) { const w = txt(d.wurzel) || txt(d.id); if (!ketten.has(w)) ketten.set(w, []); ketten.get(w).push(d); }
  const aus = new Map();
  for (const [wurzel, kette] of ketten) {
    kette.sort(versionsOrdnung);
    if (kette.every((d) => txt(d.zustand) === "archiviert")) continue;   // le LN entier retiré
    let wahl = null, g = null;
    for (const d of kette) { if (txt(d.zustand) === "abgelehnt") continue; const s = lnGesendet(d, index); if (s) { wahl = d; g = s; } }
    if (!wahl) continue;
    const ln = txt(wahl.lnNummer);
    const version = Number(wahl.version) || 1;
    const r = { ln, schluessel: `${ln || wurzel}@v${version}`, wurzel, dokId: txt(wahl.id), version, quelle: g.quelle, am: g.am,
      zeitraum: wahl.zeitraum && typeof wahl.zeitraum === "object" ? { von: txt(wahl.zeitraum.von).slice(0, 10), bis: txt(wahl.zeitraum.bis).slice(0, 10) } : null,
      sids: Array.isArray(wahl.sids) ? wahl.sids.map(txt).filter(Boolean) : [], baustelle: txt(wahl.baustelle) || null,
      zeilen: lnZeilenAusDokument(wahl, { material: true }) };
    const k = ln ? `ln:${lnKey(ln)}` : `w:${wurzel}`;
    const da = aus.get(k);
    if (!da || version > da.version || (version === da.version && txt(r.am) > txt(da.am))) aus.set(k, r);   // deux chaînes, même LN-Nr. : la plus récente
  }
  return [...aus.values()].sort((a, b) => (a.ln < b.ln ? -1 : a.ln > b.ln ? 1 : a.wurzel < b.wurzel ? -1 : 1));
}

// ---------- ② l'Ist ----------
const ISO = /^(\d{4})-(\d{2})-(\d{2})/;
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** Le jour ISO d'une ligne de LN : ISO, « TT.MM.JJJJ », ou le seul quantième InfraGO (« 5. ») lu dans le Zeitraum du LN. */
export function zeilenTag(datum, zeitraum = null) {
  const t = txt(datum);
  if (ISO.test(t)) return t.slice(0, 10);
  let m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  m = /^(\d{1,2})\.?$/.exec(t);
  const von = zeitraum && ISO.test(txt(zeitraum.von)) ? txt(zeitraum.von).slice(0, 10) : null;
  if (!m || !von) return null;
  const bis = zeitraum && ISO.test(txt(zeitraum.bis)) ? txt(zeitraum.bis).slice(0, 10) : von;
  for (let d = von, i = 0; d <= bis && i < 62; d = plusTag(d, 1), i++) if (Number(d.slice(8, 10)) === Number(m[1])) return d;
  return null;
}
const imZeitraum = (iso, z) => {
  if (!z || (!z.von && !z.bis)) return true;
  if (z.von && iso < String(z.von).slice(0, 10)) return false;
  if (z.bis && iso > String(z.bis).slice(0, 10)) return false;
  return true;
};

/** La Schicht (w, bi, d) est-elle couverte par un LN qui fait foi ? → le relevé, ou null. */
function deckung(records) {
  const perSid = new Map(), perKasten = new Map();
  for (const r of records) {
    for (const s of r.sids) if (!perSid.has(s)) perSid.set(s, r);
    if (r.baustelle && r.zeitraum && r.zeitraum.von) { if (!perKasten.has(r.baustelle)) perKasten.set(r.baustelle, []); perKasten.get(r.baustelle).push(r); }
  }
  return (w, bi, d, iso) => {
    const D = w && w.blocks && w.blocks[bi] && w.blocks[bi].days ? w.blocks[bi].days[d] : null;
    const sid = txt(D && D.sid);
    if (sid && perSid.has(sid)) return perSid.get(sid);
    const k = perKasten.get(`${txt(w && w.tag)}|${bi}`);
    if (k && iso) return k.find((r) => imZeitraum(iso, r.zeitraum)) || null;
    return null;
  };
}

/** Les semaines SANS les Schichten couvertes (perDay vidé, copies : le plan n'est jamais modifié). */
function ohneGedeckt(weeks, gedeckt) {
  return (weeks || []).map((w, wi) => {
    const tage = gedeckt.get(wi);
    if (!tage || !w || !Array.isArray(w.blocks)) return w;
    return { ...w, blocks: w.blocks.map((b, bi) => {
      const ds = tage.get(bi);
      if (!ds || !b) return b;
      return { ...b, pers: (b.pers || []).map((p) => {
        if (!p || !p.perDay) return p;
        const pd = Array.isArray(p.perDay) ? p.perDay.slice() : { ...p.perDay };
        for (const d of ds) pd[d] = {};
        return { ...p, perDay: pd };
      }) };
    }) };
  });
}

const montagIso = (w) => { const d = dayDate(w && w.monday, 0); return d ? isoDay(d) : null; };

/**
 *  L'IST quand les LN font foi. `planIst` = projektIst(...) du plan entier (il reste la source du matériel et des Ausfälle).
 *  Sans relevé : `planIst` tel quel (même objet). → l'Ist de projektIst, plus `lnStand` (trace).
 */
export function projektIstLnStand({ weeks = [], projekt, katalogKunde = {}, heute = null, records = [], planIst = null } = {}) {
  const voll = planIst || projektIst({ weeks, projekt, katalogKunde, heute });
  const recs = (Array.isArray(records) ? records : []).filter((r) => r && Array.isArray(r.zeilen));
  if (!recs.length || !projekt) return voll;
  const gedeckt = deckung(recs);
  const lage = new Map();             // wi → Map(bi → Set(d))
  const funktion = new Map();         // personne|jour → { code, wi, bi, e }
  let ersetzt = 0, ersetztStunden = 0;
  (weeks || []).forEach((w, wi) => {
    if (!w || !w.blocks) return;
    for (const e of weekEinsaetze(w)) {
      if (!gehoertZuProjekt(projekt, e)) continue;
      const dd = dayDate(w.monday, e.tag); const iso = dd ? isoDay(dd) : null;
      const r = gedeckt(w, e.block, e.tag, iso);
      if (!r) continue;
      if (!lage.has(wi)) lage.set(wi, new Map());
      const m = lage.get(wi); if (!m.has(e.block)) m.set(e.block, new Set()); m.get(e.block).add(e.tag);
      const k = `${personSchluessel(e.name)}|${iso}`;
      if (!funktion.has(k)) funktion.set(k, { code: fnCode(e.funktion), wi, bi: e.block, e });
      if (e.wirk && (e.wirk.zaehlt || e.unbestaetigt) && !/Ausfall/.test((e.wirk.label) || "")) { ersetzt++; ersetztStunden = R2(ersetztStunden + R2((e.net || 0) / 60)); }
    }
  });
  const rest = lage.size ? projektIst({ weeks: ohneGedeckt(weeks, lage), projekt, katalogKunde, heute }) : voll;
  // la lettre du LN → la Funktion la plus fréquente parmi les lignes retrouvées (repli des lignes ajoutées à la main)
  const lettreZaehler = new Map();
  for (const r of recs) for (const z of r.zeilen) {
    const f = funktion.get(`${personSchluessel(z.name)}|${zeilenTag(z.datum, r.zeitraum)}`);
    const b = txt(z.taetigkeit).toUpperCase();
    if (f && f.code && b) { const m = lettreZaehler.get(b) || new Map(); m.set(f.code, (m.get(f.code) || 0) + 1); lettreZaehler.set(b, m); }
  }
  const lettreCode = (b) => { const m = lettreZaehler.get(b); if (!m) return ""; return [...m.entries()].sort((a, c) => c[1] - a[1] || (a[0] < c[0] ? -1 : 1))[0][0]; };

  const stunden = { ...rest.stunden };
  let { schichten, gesamtStunden, verbraucht, ohnePreisStunden } = rest;
  const ausserhalb = [...(rest.ausserhalb || [])];
  const vorschau = { ...(rest.vorschau || { schichten: 0, stunden: 0, betrag: 0 }) };
  const bis = heute ? String(heute).slice(0, 10) : null;
  const perioden = {};
  for (const art of ["kw", "monat", "jahr"]) {
    const map = new Map();
    for (const p of (rest.perioden && rest.perioden[art]) || []) map.set(p.key, { ...p, baustellen: new Map((p.baustellen || []).map((b) => [b.key, b])), jeCode: new Map(Object.entries(p.jeCode || {})) });
    perioden[art] = map;
  }
  const periode = (map, key, label, ordnung = null) => {
    if (!map.has(key)) map.set(key, { key, label, ordnung: ordnung || String(key), schichten: 0, stunden: 0, verbraucht: 0, baustellen: new Map(), jeCode: new Map() });
    const p = map.get(key); if (ordnung && ordnung < p.ordnung) p.ordnung = ordnung; return p;
  };
  const wocheVon = (iso) => (weeks || []).find((w) => { const m = montagIso(w); return m && iso >= m && iso <= plusTag(m, 6); }) || null;
  const lns = [];
  let lnStunden = 0;
  for (const r of recs) {
    let rh = 0, rz = 0;
    r.zeilen.forEach((z, i) => {
      const h = zahlVon(z.svs);
      if (h == null || !(h > 0)) return;   // Ausfall / ligne sans heures : pas d'Ist (comme le plan)
      const hh = R2(h);
      const iso = zeilenTag(z.datum, r.zeitraum);
      const f = funktion.get(`${personSchluessel(z.name)}|${iso}`);
      const code = (f && f.code) || lettreCode(txt(z.taetigkeit).toUpperCase());
      const preis = preisVon(projekt, katalogKunde, code);
      if (bis && iso && iso > bis) { vorschau.schichten++; vorschau.stunden = R2(vorschau.stunden + hh); vorschau.betrag = R2(vorschau.betrag + hh * preis); return; }
      rh = R2(rh + hh); rz++;
      schichten++;
      gesamtStunden = R2(gesamtStunden + hh);
      if (code) stunden[code] = R2((stunden[code] || 0) + hh);
      const eur = R2(hh * preis);
      verbraucht = R2(verbraucht + eur);
      if (!(preis > 0)) ohnePreisStunden = R2(ohnePreisStunden + hh);
      const w = f ? weeks[f.wi] : (iso ? wocheVon(iso) : null);
      const titel = f ? f.e.baustelle : "—";
      if (iso && !imZeitraum(iso, projekt.zeitraum)) ausserhalb.push({ id: `ln:${r.schluessel}:${i}`, datum: iso, baustelle: titel, name: z.name, stunden: hh, betrag: eur });
      const bi = f ? f.bi : (r.baustelle && w && r.baustelle.startsWith(`${txt(w.tag)}|`) ? Number(r.baustelle.split("|").pop()) : null);
      for (const [map, key, label, ordnung] of [
        [perioden.kw, w ? w.tag : "?", w ? "KW " + w.tag : "KW ?", iso],
        [perioden.monat, iso ? iso.slice(0, 7) : "?", iso ? iso.slice(0, 7) : "?"],
        [perioden.jahr, iso ? iso.slice(0, 4) : "?", iso ? iso.slice(0, 4) : "?"],
      ]) {
        const p = periode(map, key, label, ordnung);
        p.schichten++; p.stunden = R2(p.stunden + hh); p.verbraucht = R2(p.verbraucht + eur);
        if (code) p.jeCode.set(code, R2((p.jeCode.get(code) || 0) + hh));
        if (w && bi != null && Number.isFinite(bi)) {
          const bKey = `${w.tag}|${bi}`;
          if (!p.baustellen.has(bKey)) p.baustellen.set(bKey, { key: bKey, weekTag: w.tag, bi, titel: f ? f.e.baustelle : ((w.blocks && w.blocks[bi] && w.blocks[bi].titles && w.blocks[bi].titles.find(Boolean)) || "—"), anr: f ? f.e.anr || "" : "", pnr: f ? f.e.pnr || "" : "" });
        }
      }
    });
    lnStunden = R2(lnStunden + rh);
    lns.push({ ln: r.ln, schluessel: r.schluessel, dokId: r.dokId, version: r.version, quelle: r.quelle, am: r.am, zeilen: rz, stunden: rh });
  }
  const fertig = (map) => [...map.values()]
    .map((p) => ({ ...p, baustellen: [...p.baustellen.values()], jeCode: Object.fromEntries(p.jeCode) }))
    .sort((a, b) => String(a.ordnung || a.key).localeCompare(String(b.ordnung || b.key)));
  return { ...rest, material: voll.material, ausfaelle: voll.ausfaelle, stunden, schichten, gesamtStunden, verbraucht, ohnePreisStunden, vorschau, ausserhalb,
    perioden: { kw: fertig(perioden.kw), monat: fertig(perioden.monat), jahr: fertig(perioden.jahr) },
    lnStand: { lns, ersetzteSchichten: ersetzt, planStundenErsetzt: ersetztStunden, lnStunden } };
}

// ---------- ③ la consommation du LV ----------
/** Les motifs « zuzuordnen » qui sont une MEHRLEISTUNG (Nachtrag sans position) ; les autres restent « ungeklärt ». */
export const MEHRLEISTUNG_GRUENDE = Object.freeze(["nicht_im_lv", "ohne_position", "buchstabe_k"]);

/** Le Los d'un LN : le seul Los du projet ; sinon le seul dont le Zeitraum contient le début du LN ; sinon null. */
export function losFuerLn(projekt, record) {
  const lose = ((projekt && projekt.lose) || []).filter(Boolean);
  if (lose.length === 1) return lose[0];
  const tag = record && record.zeitraum && record.zeitraum.von;
  if (!tag) return null;
  const passend = lose.filter((l) => l.zeitraum && (l.zeitraum.von || l.zeitraum.bis) && imZeitraum(tag, l.zeitraum));
  return passend.length === 1 ? passend[0] : null;
}

/**
 *  La consommation par Los. → { [losId]: { mengen: {nr: q}, lnNummern: [..], letzterTag, lns: [{ ln, schluessel, version, am,
 *  quelle, mengen, mehrleistung: [...], ungeklaert: [...] }] }, ohneLos: [relevés] }.
 */
export function lnVerbrauch(projekt, records = []) {
  const aus = {}; const ohneLos = [];
  for (const r of Array.isArray(records) ? records : []) {
    const los = losFuerLn(projekt, r);
    if (!los) { ohneLos.push({ ln: r.ln, schluessel: r.schluessel }); continue; }
    // la MÊME table 102 que la proposition D1 (sous la clé : K = BüP → 01.02, NZ → 0030, FZ → 0050) + le matériel que le LN porte.
    // ZSS : 1 par personne et par jour d'Einsatz, quelle que soit la durée (décision 113 ; propriétaire 12.12 : > 10 h = toujours 1).
    const z = abrufVorschlag(r.zeilen, los.positionen || [], { material: true });
    const mengen = {}, mehrleistung = [], ungeklaert = [];
    for (const x of z) {
      if (x.position) { const k = nrKey(x.position); mengen[k] = R3((mengen[k] || 0) + (+x.menge || 0)); continue; }
      if (!(x.menge > 0)) continue;
      (MEHRLEISTUNG_GRUENDE.includes(x.grund) ? mehrleistung : ungeklaert).push({ grund: x.grund, text: GRUND_TEXT[x.grund] || x.grund, quelle: x.quelle, kandidat: x.kandidat || null, buchstaben: x.buchstaben || [], menge: x.menge });
    }
    const L = aus[los.id] || (aus[los.id] = { mengen: {}, lnNummern: [], letzterTag: null, lns: [] });
    for (const [k, m] of Object.entries(mengen)) L.mengen[k] = R3((L.mengen[k] || 0) + m);
    if (r.ln) L.lnNummern.push(r.ln);
    const tag = (r.zeitraum && (r.zeitraum.bis || r.zeitraum.von)) || null;
    if (tag && (!L.letzterTag || tag > L.letzterTag)) L.letzterTag = tag;
    L.lns.push({ ln: r.ln, schluessel: r.schluessel, dokId: r.dokId, version: r.version, am: r.am, quelle: r.quelle, mengen, mehrleistung, ungeklaert });
  }
  return { jeLos: aus, ohneLos };
}

/** Le rapprochement : un Abruf (saisi / facturé) de la même LN-Nr. qu'un LN qui fait foi, dont les quantités diffèrent. */
export function lnAbgleich(los, verbrauchLos) {
  if (!los || !verbrauchLos) return [];
  const aus = [];
  for (const l of verbrauchLos.lns) {
    if (!l.ln) continue;
    const a = (los.abrufe || []).find((x) => x && lnKey(x.ln) === lnKey(l.ln));
    if (!a) continue;
    const am = {}; for (const [k, v] of Object.entries(a.mengen || {})) { const nk = nrKey(k); am[nk] = R3((am[nk] || 0) + (+v || 0)); }
    const diff = [...new Set([...Object.keys(am), ...Object.keys(l.mengen)])].sort()
      .filter((k) => Math.abs((am[k] || 0) - (l.mengen[k] || 0)) > 1e-9).map((k) => ({ nr: k, abruf: am[k] || 0, ln: l.mengen[k] || 0 }));
    aus.push({ ln: l.ln, version: l.version, rechnungNr: txt(a.rechnungNr), abweichung: diff });
  }
  return aus;
}

// ---------- ④ le Nachtrag automatique ----------
const OFFEN_STATUS = ["erfasst", "pruefung", "eingereicht"];
/**
 *  Les Entwürfe CALCULÉS d'un projet, sous la forme des Nachträge de l'app (ref `lv:<losId>`, statut « erfasst » = Entwurf
 *  du modèle) et marqués `auto`. `soll` : { [losId]: { [nr]: LV + NT genehmigt } } (du modèle) ; `nachtraege` : le registre.
 */
export function autoNachtraege(projekt, verbrauch, { soll = {}, verbraucht = {}, nachtraege = [] } = {}) {
  const aus = [];
  const lose = ((projekt && projekt.lose) || []).filter(Boolean);
  for (const los of lose) {
    const v = verbrauch && verbrauch.jeLos && verbrauch.jeLos[los.id];
    if (!v) continue;
    const offen = {};
    for (const n of Array.isArray(nachtraege) ? nachtraege : []) {
      if (!n || n.auto || txt(n.ref) !== `lv:${los.id}` || !OFFEN_STATUS.includes(n.status)) continue;
      for (const p of Array.isArray(n.positionen) ? n.positionen : []) { const k = nrKey(p && p.nr); if (k) offen[k] = R3((offen[k] || 0) + (+(p && p.menge) || 0)); }
    }
    const lv = new Map((los.positionen || []).filter(Boolean).map((p) => [nrKey(p.nr), p]));
    const belege = v.lns.map((l) => l.schluessel);
    const pos = [];
    const sl = soll[los.id] || {}, vl = verbraucht[los.id] || {};
    for (const [nr, p] of lv) {
      const ueber = R3((vl[nr] || 0) - (sl[nr] || 0) - (offen[nr] || 0));
      if (ueber > 1e-9) pos.push({ nr, kurztext: txt(p.kurztext), einheit: txt(p.einheit), preis: +p.preis || 0, menge: ueber });
    }
    if (pos.length) aus.push({ id: `${AUTO_MARKE}:${los.id}:mehrmenge`, projektId: projekt.id, ref: `lv:${los.id}`, typ: "budget", status: "erfasst", auto: AUTO_MARKE,
      betreff: "Mehrmengen laut gesendeten LN", begruendung: `Automatisch aus ${belege.join(", ")}`,
      positionen: pos, betrag: R2(pos.reduce((s, p) => s + p.menge * p.preis, 0)), menge: 0, einheit: "", lnBelege: belege });
    // Mehrleistung : regroupée par motif + lettre (+ position candidate absente du LV), quantités sommées sur les LN
    const gruppen = new Map();
    for (const l of v.lns) for (const m of l.mehrleistung) {
      const k = [m.grund, m.buchstaben.join("/"), m.kandidat || "", m.quelle].join("|");
      const g = gruppen.get(k) || { ...m, menge: 0, belege: [] };
      g.menge = R2(g.menge + m.menge); if (!g.belege.includes(l.schluessel)) g.belege.push(l.schluessel);
      gruppen.set(k, g);
    }
    for (const [k, g] of [...gruppen.entries()].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const offenK = g.kandidat ? offen[nrKey(g.kandidat)] || 0 : 0;
      const menge = R2(g.menge - offenK);
      if (!(menge > 0)) continue;
      const wer = g.buchstaben.length ? `Buchstabe ${g.buchstaben.join("/")}` : "ohne Buchstabe";
      aus.push({ id: `${AUTO_MARKE}:${los.id}:ml:${k}`, projektId: projekt.id, ref: `lv:${los.id}`, typ: "budget", status: "erfasst", auto: AUTO_MARKE,
        betreff: `Mehrleistung laut LN · ${wer} · ${String(menge).replace(".", ",")} ${g.quelle === "zss" ? "Tg." : "h"}`,
        begruendung: `${g.text} — automatisch aus ${g.belege.join(", ")}`,
        positionen: g.kandidat ? [{ nr: nrKey(g.kandidat), kurztext: `${ABRUF_QUELLE[g.quelle] || g.quelle} · ${g.text}`, einheit: g.quelle === "zss" ? "Tg." : "h", preis: 0, menge }] : [],
        betrag: 0, menge, einheit: g.quelle === "zss" ? "Tg." : "h", lnBelege: g.belege, ohnePreis: true });
    }
  }
  return aus;
}

/** La forme courte que lisent nachtragModell.modellLos et lvLose.losStand : { [losId]: { mengen, lnNummern, letzterTag } }. */
export function verbrauchKurz(verbrauch) {
  const aus = {};
  for (const [id, v] of Object.entries((verbrauch && verbrauch.jeLos) || {})) aus[id] = { mengen: v.mengen, lnNummern: v.lnNummern, letzterTag: v.letzterTag };
  return aus;
}

/**
 *  LE MODÈLE quand les LN font foi : modellStand avec la consommation des LN envoyés, puis les Entwürfe calculés versés au
 *  registre (deuxième passe, mêmes règles). Sans relevés (`records` null) : modellStand d'hier, à l'identique.
 *  → le stand du modèle + `lnStand` : { lns, ohneLos, jeLos: { [losId]: { lns, abgleich } }, auto }.
 */
export function modellStandLn(projekt, daten = {}, { heute = "", records = null } = {}) {
  if (!Array.isArray(records)) return modellStand(projekt, daten, { heute });
  const verbrauch = lnVerbrauch(projekt, records);
  const lnV = verbrauchKurz(verbrauch);
  const erst = modellStand(projekt, daten, { heute, lnVerbrauch: lnV });
  const soll = {}, verbraucht = {};
  for (const t of erst.lose || []) {
    soll[t.losId] = {}; verbraucht[t.losId] = {};
    for (const p of t.positionen || []) { soll[t.losId][p.nr] = p.gesamt; verbraucht[t.losId][p.nr] = p.mengeVerbraucht; }
  }
  const auto = autoNachtraege(projekt, verbrauch, { soll, verbraucht, nachtraege: (daten && daten.nachtraege) || [] });
  const stand = auto.length ? modellStand(projekt, { ...daten, nachtraege: [...((daten && daten.nachtraege) || []), ...auto] }, { heute, lnVerbrauch: lnV }) : erst;
  return { ...stand, lnStand: { ...lnStandUebersicht(projekt, records, verbrauch), auto: auto.map((n) => n.id) } };
}

/** La trace affichée : les LN qui font foi, ceux sans Los, et par Los la consommation et le rapprochement. */
export function lnStandUebersicht(projekt, records = [], verbrauch = lnVerbrauch(projekt, records)) {
  const jeLos = {};
  for (const los of ((projekt && projekt.lose) || []).filter(Boolean)) {
    const v = verbrauch.jeLos[los.id];
    if (v) jeLos[los.id] = { lns: v.lns, mengen: v.mengen, abgleich: lnAbgleich(los, v) };
  }
  return { lns: (records || []).map((r) => ({ ln: r.ln, schluessel: r.schluessel, dokId: r.dokId, version: r.version, quelle: r.quelle, am: r.am })),
    ohneLos: verbrauch.ohneLos, jeLos };
}
