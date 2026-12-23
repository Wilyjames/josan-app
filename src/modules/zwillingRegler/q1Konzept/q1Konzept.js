// ============================================================
//  Z1 · CONTRE-AUDIT Q1 (13.12.2026, HF2) — LES QUATRE MANQUES DES CHAPITRES 1 À 4 DU CONCEPT
//  (clé zwilling:q1_konzept_1213, AUS par défaut ; seule « an » allume ; carte illisible = AUS).
//  Fiche : docs/schalter/zwilling-q1-konzept-1213.md · rapport : docs/z1-rapports/q1-contre-audit-1213.md.
//  PUR : ni React, ni réseau, ni horloge implicite (« heute » est toujours passé).
//
//   #33 · LE BILAN REFERME LA BOUCLE (ch. 3) — bilanzSchluss : pour chaque projet qui a une enveloppe (Soll du maillon 1)
//         et un Zeitraum, les heures du LV déjà appelées (maillon 7, cumul depuis le début) projetées sur la part du Zeitraum
//         écoulée → « hält » ou « Nachtrag nötig », et la correction du plan des semaines suivantes (plafond d'heures par
//         semaine jusqu'à la fin). Quantités seules, jamais un prix.
//   #42 · LA CONDITION « SYSTÈME » (ch. 3) — systemFaelle : une Schicht planifiée d'une personne SANS compte actif dans
//         l'app (elle ne peut ni confirmer ni signer) = un fait « konto_fehlt » sur cette Schicht (sid seul, aucun nom) ;
//         SYSTEM_REGELN : la règle que bedingungenMessen donne à la condition System sous la clé (en heures bloquées).
//   #47 · LE GOULOT COMMANDE (ch. 3) — REGEL_GLIED / nachEngpass : chaque règle de la file porte le maillon qu'elle
//         débloque ; les exceptions du Leitstand et les actions de chaque profil qui débloquent le maillon goulot de la
//         semaine passent devant, chez tous les profils (l'ordre d'hier ensuite, inchangé).
//   #57 · RANG 3 DU SOLL : LES ÉCHÉANCES (ch. 4) — fristenSoll : la part des heures planifiées dont l'échéance de l'étape
//         est passée (Bestätigung : X jours avant la Schicht, Frist « plan_bestaetigt » ; Durchführung : le jour même ;
//         LN : X jours ouvrés après la semaine, Frist « ln_3t ») — c'est ce que le maillon doit avoir atteint aujourd'hui.
//         Le maillon 6 (Freigabe, date du Monatsabschluss) n'a pas d'échéance lisible hors de la paie : il n'en reçoit pas.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js"; import { einFensterAn } from "../../../lib/einFenster1222.js";

export const Q1_SCHALTER = "zwilling:q1_konzept_1213";
export const q1KonzeptAn = () => { try { return schalterAn(Q1_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const num = (v) => { const n = typeof v === "number" ? v : Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const R1 = (x) => Math.round(x * 10) / 10;
const R4 = (x) => Math.round(x * 10000) / 10000;
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || "").slice(0, 10));
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const werktag = (iso) => { const w = new Date(`${iso}T12:00:00Z`).getUTCDay(); return w >= 1 && w <= 5; };
const plusWerktage = (iso, n) => { let d = iso, k = 0; for (let i = 0; i < 60 && k < n; i += 1) { d = plusTage(d, 1); if (werktag(d)) k += 1; } return d; };
const montagVon = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const werktageZwischen = (von, bis) => { let n = 0; for (let d = von, i = 0; d <= bis && i < 3700; d = plusTage(d, 1), i += 1) if (werktag(d)) n += 1; return n; };

// ------------------------------------------------------------
//  #47 · LE GOULOT COMMANDE
// ------------------------------------------------------------
/** Le maillon de la chaîne de l'heure que chaque règle de la file débloque (2 Geplant … 7 Bilanz). Une règle absente : aucun. */
export const REGEL_GLIED = Object.freeze({
  schicht_problem: 2, ma_nicht_planbar: 2, abwesenheit_offen: 2, pflicht_vor_einsatz: 2, nachweis_laeuft_ab: 2,
  unterkunft_fehlt: 2, fahrt_nach_planaenderung: 2, material_nicht_bereit: 2, fahrzeug_tuev_laeuft_ab: 2, fuehrerschein_laeuft_ab: 2,
  schicht_unbestaetigt: 3, konto_fehlt: 3,
  einweisung_fehlt: 4,
  ln_fehlt: 5, ln_abgelehnt: 5,
  lv_alarm: 7,
});
export const gliedDerRegel = (regel) => REGEL_GLIED[txt(regel)] || null;

/** PLAN 1222 (fix:ein_fenster_1222) : l'écart = le Soll affiché (au dixième) moins l'Ist affiché, le même sur tous les écrans (5,9, pas 5,8 ici et 5,9 là) ; AUS : arrondi à la fin. */
const unterSoll = (basis, s, wirksam) => R1((einFensterAn() ? R1(basis * s) : basis * s) - (num(wirksam) || 0));

/**
 * #47 (décision Z1, 13.12) · LE GOULOT = LE PLUS GRAND ÉCART AU SOLL : parmi les maillons mesurés dont le Soll est > 0, celui
 * dont l'Ist MESURÉ (jamais estimé) reste le plus loin sous « Soll × maillon 1 » (en heures). Un maillon à Soll 0 % n'est jamais le goulot ; aucun
 * maillon sous son Soll : pas de goulot.
 * @returns { engpass: nr | null, luecke_h: heures sous le Soll | null }
 */
export function engpassNachSoll(kette, soll = {}) {
  const leer = { engpass: null, luecke_h: null };
  if (!kette || !Array.isArray(kette.glieder)) return leer;
  const g1 = kette.glieder[0];
  const basis = g1 && g1.gemessen ? num(g1.wirksam) : null;
  if (basis == null || !(basis > 0)) return leer;
  let best = null;
  for (const g of kette.glieder) {
    if (!g || g.nr === 1 || !g.gemessen || g.geschaetzt) continue;   // mesuré seulement, jamais une estimation (décision Z1)
    const s = soll && soll[g.nr] ? num(soll[g.nr].wert) : null;
    if (s == null || !(s > 0)) continue;
    const luecke = unterSoll(basis, s, g.wirksam);
    if (luecke > 0 && (!best || luecke > best.luecke)) best = { nr: g.nr, luecke };
  }
  return best ? { engpass: best.nr, luecke_h: best.luecke } : leer;
}

/** La chaîne avec le goulot du Soll (clé AN) : engpass remplacé, engpassLuecke posé. */
export const ketteMitSollEngpass = (kette, soll) => {
  const e = engpassNachSoll(kette, soll);
  return { ...kette, engpass: e.engpass, engpassLuecke: e.luecke_h, sollLuecke: sollLuecken(kette, soll) };
};

/** Q1 #48 : l'écart au Soll (h) de CHAQUE maillon mesuré (jamais estimé), comme le goulot ; {} sans base mesurée. */
export function sollLuecken(kette, soll = {}) {
  const out = {};
  if (!kette || !Array.isArray(kette.glieder)) return out;
  const g1 = kette.glieder[0];
  const basis = g1 && g1.gemessen ? num(g1.wirksam) : null;
  if (basis == null || !(basis > 0)) return out;
  for (const g of kette.glieder) {
    if (!g || g.nr === 1 || !g.gemessen || g.geschaetzt) continue;
    const s = soll && soll[g.nr] ? num(soll[g.nr].wert) : null;
    if (s == null || !(s > 0)) continue;
    const l = unterSoll(basis, s, g.wirksam);
    if (l > 0) out[g.nr] = l;
  }
  return out;
}

/** Tri stable : ce qui débloque le maillon goulot d'abord, puis l'ordre reçu (celui d'hier). `regelVon(x)` lit la règle. */
export function nachEngpass(liste, engpass, regelVon = (x) => x && x.regel) {
  const e = Number(engpass);
  if (!Array.isArray(liste) || !Number.isInteger(e) || e < 2) return Array.isArray(liste) ? liste : [];
  return liste.map((x, i) => ({ x, i, vorne: gliedDerRegel(regelVon(x)) === e ? 0 : 1 }))
    .sort((a, b) => (a.vorne - b.vorne) || (a.i - b.i)).map((y) => y.x);
}

// ------------------------------------------------------------
//  #42 · LA CONDITION « SYSTÈME »
// ------------------------------------------------------------
export const SYSTEM_REGELN = Object.freeze(["konto_fehlt"]);

/**
 * @param kontoFehltMa  les clés (source_key) des personnes actives sans compte dans l'app (push_erreichbarkeit().ohne_konto)
 * @param einsaetze     les Schichten mesurées ({ e: { maId }, sid, geplant })
 * @returns les faits « konto_fehlt », un par Schicht planifiée touchée : { regel, sid, verantwortlich: "master", text } — aucun nom
 */
export function systemFaelle(kontoFehltMa = [], einsaetze = []) {
  const ohne = new Set((Array.isArray(kontoFehltMa) ? kontoFehltMa : []).map(txt).filter(Boolean));
  if (!ohne.size) return [];
  const out = [];
  const gesehen = new Set();
  for (const x of Array.isArray(einsaetze) ? einsaetze : []) {
    if (!x || !x.geplant || !x.sid || !x.e || !ohne.has(txt(x.e.maId))) continue;
    if (gesehen.has(x.sid)) continue;
    gesehen.add(x.sid);
    out.push({ id: `konto_fehlt:${x.sid}`, regel: "konto_fehlt", sid: String(x.sid), verantwortlich: "master",
      text: "Eingeplant ohne Konto in der App — kann weder bestätigen noch unterschreiben",
      aktion: { view: "konto", anker: null } });
  }
  return out;
}

// ------------------------------------------------------------
//  #57 · RANG 3 DU SOLL : LES ÉCHÉANCES
// ------------------------------------------------------------
/** Les jours par défaut, si aucune Frist n'est réglée (les valeurs d'hier du FRISTEN_KATALOG). */
export const FRIST_HIER = Object.freeze({ plan_bestaetigt: 2, ln_3t: 3 });

/** L'échéance d'une Schicht pour un maillon : 3 = X jours avant, 4 = le jour même, 5 = X jours ouvrés après le vendredi. */
export function faelligAm(nr, iso, fristTage = FRIST_HIER) {
  if (!isoOk(iso)) return null;
  const t = { ...FRIST_HIER, ...(fristTage || {}) };
  if (nr === 3) return plusTage(iso, -Math.max(0, num(t.plan_bestaetigt) || 0));
  if (nr === 4) return iso;
  if (nr === 5) return plusWerktage(plusTage(montagVon(iso), 4), Math.max(0, num(t.ln_3t) || 0));
  return null;
}

/**
 * @param einsaetze  les Schichten mesurées de la fenêtre ({ iso, stunden, geplant })
 * @param heute      ISO
 * @param fristTage  { plan_bestaetigt, ln_3t } (les Fristen réglées, sinon celles d'hier)
 * @returns { [nr]: { wert (part 0..1), stand: heute, faellig_h, geplant_h } } pour les maillons 3, 4, 5 (rien sans heure planifiée)
 */
export function fristenSoll(einsaetze = [], heute = "", fristTage = FRIST_HIER) {
  if (!isoOk(heute)) return {};
  const geplant = (Array.isArray(einsaetze) ? einsaetze : []).filter((x) => x && x.geplant && isoOk(x.iso) && num(x.stunden) > 0);
  const total = geplant.reduce((s, x) => s + num(x.stunden), 0);
  if (!(total > 0)) return {};
  const out = {};
  for (const nr of [3, 4, 5]) {
    const faellig = geplant.filter((x) => { const f = faelligAm(nr, x.iso, fristTage); return f && f <= heute; }).reduce((s, x) => s + num(x.stunden), 0);
    out[nr] = { wert: R4(faellig / total), stand: heute, faellig_h: R1(faellig), geplant_h: R1(total) };
  }
  return out;
}

// ------------------------------------------------------------
//  BATCH ① « SOLL DESCENDU » (PARTIEL #5, #25, #55, #56, #58, Mission 195)
// ------------------------------------------------------------
/**
 * #25 / #58 · Rang 4 : le Soll général DESCENDU à chaque maillon (et non plus copié sur les maillons ≥ 5).
 * Le Soll général G est la part des heures commandées qui doit arriver au bout. La perte permise (1 − G) se répartit
 * entre les maillons comme la perte des valeurs de départ (ch. 11) : le maillon nr garde 1 − (1 − G) × perte_départ(nr) / perte_départ(7),
 * jamais moins que G. Avec G = 95 % : 100 % planifiées, 97 % confirmées, 97 % effectuées, 95 % prouvées — l'exemple du concept.
 * @param g      le Soll général (part 0..1)
 * @param start  les valeurs de départ { [nr]: part } (STARTWERTE de stundenKette.js)
 * @returns { [nr 2..7]: part } | null (G illisible)
 */
export function gesamtAbgeleitet(g, start = {}) {
  const G = num(g);
  if (G == null || !(G > 0) || G > 1) return null;
  const ende = num(start[7]);
  const total = ende != null ? 1 - ende : 0;
  const out = {};
  for (const nr of [2, 3, 4, 5, 6, 7]) {
    const sv = num(start[nr]);
    const teil = total > 0 && sv != null ? Math.min(1, Math.max(0, (1 - sv) / total)) : 1;
    out[nr] = R4(Math.max(G, 1 - (1 - G) * teil));
  }
  return out;
}

/**
 * #5 · « Les objectifs des profils ne sont plus indépendants : ce sont les parts de chaque profil dans l'objectif général. »
 * La perte que chaque maillon a le droit de faire, en heures, descendue du Soll de la chaîne : Soll(nr − 1) − Soll(nr), × maillon 1.
 * @param soll   sollJeGliederVoll() → { [nr]: { wert } }
 * @param basis  les heures du maillon 1 (commandées) de la fenêtre
 * @returns { [nr 2..7]: heures permises } | {} (sans base)
 */
export function verlustBudget(soll = {}, basis = null) {
  const b = num(basis);
  if (b == null || !(b > 0)) return {};
  const out = {};
  let vorher = 1;
  for (const nr of [2, 3, 4, 5, 6, 7]) {
    const w = soll[nr] && num(soll[nr].wert) != null ? num(soll[nr].wert) : vorher;
    out[nr] = R1(Math.max(0, vorher - w) * b);
    vorher = Math.min(vorher, w);
  }
  return out;
}

/** #5 · Les règles du Teamleiter (ch. 11 : Abläufe, tâches) : il ne tient ni maillon ni condition (tableaux du ch. 3), ses
 *  écarts remontent en heures bloquées quand le fait porte une Schicht. */
export const TEAMLEITER_REGELN = Object.freeze(["kette_schritt_wartet", "aufgabe_blockiert", "aufgabe_ueberfaellig"]);

const wochentagIso = (iso) => { const w = new Date(`${iso}T12:00:00Z`).getUTCDay(); return w === 0 ? 7 : w; };

/** Le Zeitplan du versand (même normalisation que le serveur ln-mail : lnMailRegeln.planNormal), réduit à ce qui fixe la date. */
export function versandPlan(roh) {
  const o = roh && typeof roh === "object" ? roh : {};
  const wt = Number(o.wochentag);
  return {
    rhythmus: ["woechentlich", "taeglich", "manuell"].includes(o.rhythmus) ? o.rhythmus : "woechentlich",
    wochentag: Number.isInteger(wt) && wt >= 1 && wt <= 7 ? wt : 1,
    periode: o.periode === "vortag" ? "vortag" : "vorwoche",
    pausiert: o.pausiert === true,
  };
}

/** Le jour du Versandtermin qui emporte le LN d'une Schicht (null : manuel ou en pause — aucun Termin dans le contrat). */
export function versandTermin(iso, roh) {
  if (!isoOk(iso)) return null;
  const p = versandPlan(roh);
  if (p.pausiert || p.rhythmus === "manuell") return null;
  if (p.rhythmus === "taeglich") {
    // période « vortag » : le Termin du lendemain ; période « vorwoche » : le premier Termin après le dimanche de la semaine
    return p.periode === "vortag" ? plusTage(iso, 1) : plusTage(montagVon(iso), 7);
  }
  if (p.periode === "vortag") { let d = plusTage(iso, 1); for (let i = 0; i < 7 && wochentagIso(d) !== p.wochentag; i += 1) d = plusTage(d, 1); return d; }
  return plusTage(plusTage(montagVon(iso), 7), p.wochentag - 1);
}

/**
 * #56 · Rang 2 : le contrat. Le Versandtermin du LN de chaque projet (ln_mail_einstellungen : actif, Zeitplan du projet sur
 * celui de « * », comme le serveur) fixe l'échéance du maillon 5 de ses heures ; les heures d'un projet sans Termin gardent
 * l'échéance de la Frist (faelligAm 5). Rien n'est rendu si aucune heure planifiée n'a de Termin.
 * @param einsaetze   Schichten mesurées ({ iso, stunden, geplant, projekt })
 * @param heute       ISO
 * @param planVon     (einsatz) → Zeitplan brut du projet | null (pas de versand actif)
 * @param fristTage   { ln_3t } (pour les heures sans Termin)
 * @returns { 5: { wert, stand, faellig_h, geplant_h, vertrag_h } } | {}
 */
export function vertragSoll(einsaetze = [], heute = "", planVon = () => null, fristTage = FRIST_HIER) {
  if (!isoOk(heute) || typeof planVon !== "function") return {};
  const geplant = (Array.isArray(einsaetze) ? einsaetze : []).filter((x) => x && x.geplant && isoOk(x.iso) && num(x.stunden) > 0);
  let total = 0, faellig = 0, vertrag = 0;
  for (const x of geplant) {
    const h = num(x.stunden);
    let plan = null;
    try { plan = planVon(x); } catch { plan = null; }
    const termin = plan ? versandTermin(x.iso, plan) : null;
    const f = termin || faelligAm(5, x.iso, fristTage);
    total += h;
    if (termin) vertrag += h;
    if (f && f <= heute) faellig += h;
  }
  if (!(total > 0) || !(vertrag > 0)) return {};
  return { 5: { wert: R4(faellig / total), stand: heute, faellig_h: R1(faellig), geplant_h: R1(total), vertrag_h: R1(vertrag) } };
}

/** Le lecteur des Zeitpläne pour vertragSoll : lignes ln_mail_einstellungen + projets du Leitstand (clé de projet = titre ou id). */
export function planLeser(zeilen, projekte = []) {
  if (!Array.isArray(zeilen) || !zeilen.length) return null;
  const m = new Map(zeilen.filter((z) => z && z.projekt_key != null).map((z) => [String(z.projekt_key), z]));
  const global = m.get("*");
  const jeSchluessel = new Map();
  for (const p of Array.isArray(projekte) ? projekte : []) {
    if (!p) continue;
    const zeile = m.get(String(p.id));
    if (!zeile || zeile.aktiv !== true) continue;   // comme le serveur : seul un projet actif part au Termin
    jeSchluessel.set(txt(p.titel) || txt(p.id), { ...((global && global.plan) || {}), ...(zeile.plan || {}) });
  }
  return jeSchluessel.size ? (x) => jeSchluessel.get(txt(x && x.projekt)) || null : null;
}

// ------------------------------------------------------------
//  #33 · LE BILAN REFERME LA BOUCLE
// ------------------------------------------------------------
export const BILANZ_TOLERANZ = 0.05;   // 5 % au-dessus de l'enveloppe : « Nachtrag nötig »

/**
 * @param projekte   les projets actifs
 * @param heute      ISO
 * @param fn         { projektSoll, bilanzStunden, zeitraum } — les lectures du Leitstand (leitstand/kette.js, trackerParameter)
 * @returns [{ projekt, name, soll_h, verbraucht_h, zeitAnteil, prognose_h, urteil: "haelt"|"nachtrag"|"nicht_gemessen",
 *            rest_h, restWochen, plafond_h_je_woche, text }]  (Nachtrag nötig d'abord)
 */
export function bilanzSchluss(projekte = [], heute = "", fn = {}) {
  if (!isoOk(heute) || typeof fn.projektSoll !== "function" || typeof fn.bilanzStunden !== "function" || typeof fn.zeitraum !== "function") return [];
  const out = [];
  for (const p of Array.isArray(projekte) ? projekte : []) {
    if (!p) continue;
    const soll = fn.projektSoll(p);
    const z = fn.zeitraum(p) || {};
    const von = txt(z.beginn).slice(0, 10), bis = txt(z.ende).slice(0, 10);
    if (!soll || !(soll.stunden > 0) || !isoOk(von) || !isoOk(bis) || bis < von) continue;
    const name = txt(p.name || p.titel || p.pnr || p.id) || "Projekt";
    const alle = werktageZwischen(von, bis);
    const vorbei = heute < von ? 0 : werktageZwischen(von, heute < bis ? heute : bis);
    const zeitAnteil = alle > 0 ? Math.min(1, vorbei / alle) : 0;
    const verbraucht = fn.bilanzStunden(p, von, heute < bis ? heute : bis);
    const restTage = heute < bis ? werktageZwischen(plusTage(heute, 1), bis) : 0;
    const restWochen = Math.round((restTage / 5) * 10) / 10;
    if (verbraucht == null || !(zeitAnteil > 0) || (chiffres1216An() && bilanzWartet({ verbraucht, zeitAnteil }))) {   /* FIX-CHIFFRES 16.12 G12 (hotfix:chiffres_1216) : 0 Std. abgerufen en plein chantier = « wartet auf den ersten LN », jamais « Hält » en vert ; AUS : comme hier */
      out.push({ projekt: p.id || name, name, soll_h: soll.stunden, verbraucht_h: verbraucht, zeitAnteil: R4(zeitAnteil), prognose_h: null,
        urteil: "nicht_gemessen", grund: verbraucht == null ? "lv_ohne_stunden" : zeitAnteil > 0 ? "erster_ln" : "beginnt", beginn: von, ...(typeof fn.stand === "function" ? { stand: fn.stand(p) } : {}), rest_h: null, restWochen, plafond_h_je_woche: null, text: "Noch keine abgerufenen Stunden — die Bilanz wartet auf den ersten LN." });
      continue;
    }
    const prognose = R1(verbraucht / zeitAnteil);
    const rest = R1(soll.stunden - verbraucht);
    const nachtrag = prognose > soll.stunden * (1 + BILANZ_TOLERANZ) || rest < 0;
    const plafond = restWochen > 0 ? R1(Math.max(0, rest) / restWochen) : null;
    out.push({ projekt: p.id || name, name, soll_h: soll.stunden, verbraucht_h: verbraucht, zeitAnteil: R4(zeitAnteil), prognose_h: prognose,
      urteil: nachtrag ? "nachtrag" : "haelt", rest_h: rest, restWochen, plafond_h_je_woche: plafond,
      text: nachtrag
        ? `Nachtrag nötig: im bisherigen Tempo ${prognose.toLocaleString("de-DE")} Std. statt ${soll.stunden.toLocaleString("de-DE")}${chiffresLageAn() ? " Std." : " h."}`
          + (plafond != null ? ` Ohne Nachtrag höchstens ${plafond.toLocaleString("de-DE")} Std. je Woche einplanen.` : "")
        : `Hält: ${verbraucht.toLocaleString("de-DE")} Std. von ${soll.stunden.toLocaleString("de-DE")} Std. abgerufen.`
          + (plafond != null ? ` Bis zum Ende ${plafond.toLocaleString("de-DE")} Std. je Woche einplanbar.` : "") });
  }
  return out.sort((a, b) => (a.urteil === "nachtrag" ? 0 : 1) - (b.urteil === "nachtrag" ? 0 : 1));
}
import { chiffresLageAn } from "../../../lib/hotfixChiffresLage1215.js"; import { chiffres1216An, bilanzWartet } from "../../../lib/hotfixChiffres1216.js";   // REPRISE 15.12 hotfix:chiffres_lage_1215 (L11) — « Std. », jamais « h » (AUS : le texte d'hier)
