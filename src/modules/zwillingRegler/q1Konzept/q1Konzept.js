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
import { schalterAn } from "../../../data/backendFlag.js";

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
    if (verbraucht == null || !(zeitAnteil > 0)) {
      out.push({ projekt: p.id || name, name, soll_h: soll.stunden, verbraucht_h: verbraucht, zeitAnteil: R4(zeitAnteil), prognose_h: null,
        urteil: "nicht_gemessen", rest_h: null, restWochen, plafond_h_je_woche: null, text: "Noch keine abgerufenen Stunden — die Bilanz wartet auf den ersten LN." });
      continue;
    }
    const prognose = R1(verbraucht / zeitAnteil);
    const rest = R1(soll.stunden - verbraucht);
    const nachtrag = prognose > soll.stunden * (1 + BILANZ_TOLERANZ) || rest < 0;
    const plafond = restWochen > 0 ? R1(Math.max(0, rest) / restWochen) : null;
    out.push({ projekt: p.id || name, name, soll_h: soll.stunden, verbraucht_h: verbraucht, zeitAnteil: R4(zeitAnteil), prognose_h: prognose,
      urteil: nachtrag ? "nachtrag" : "haelt", rest_h: rest, restWochen, plafond_h_je_woche: plafond,
      text: nachtrag
        ? `Nachtrag nötig: im bisherigen Tempo ${prognose.toLocaleString("de-DE")} h statt ${soll.stunden.toLocaleString("de-DE")} h.`
          + (plafond != null ? ` Ohne Nachtrag höchstens ${plafond.toLocaleString("de-DE")} h je Woche einplanen.` : "")
        : `Hält: ${verbraucht.toLocaleString("de-DE")} h von ${soll.stunden.toLocaleString("de-DE")} h abgerufen.`
          + (plafond != null ? ` Bis zum Ende ${plafond.toLocaleString("de-DE")} h je Woche einplanbar.` : "") });
  }
  return out.sort((a, b) => (a.urteil === "nachtrag" ? 0 : 1) - (b.urteil === "nachtrag" ? 0 : 1));
}
