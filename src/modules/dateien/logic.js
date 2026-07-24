// ============================================================
//  Module dateien — logique PURE (P6, Wortlaut §25 + PLAN-V2 §2.9/§4.3).
//
//  Deux surfaces s'appuient sur ces fonctions :
//   1. EINGANG (réception des fichiers classés) — « tout les profils
//      disposition recoivent tout mais classés » : chaque profil Dispo voit
//      les fichiers de SON domaine (klassifikation), avec un statut de suivi
//      neu → in_bearbeitung → bearbeitet → archiviert/geloescht.
//   2. BAUSTELLEN-POSTFACH (dossier complet du chantier) — regroupe AU MÊME
//      ENDROIT tout ce qui concerne UNE Baustelle : LN, Rechnung, Tankbelege
//      + consommation carburant, matériel, photos, Ereignisse, communication.
//
//  RÉTROCOMPATIBILITÉ : ce module ne fait que LIRE les sources existantes
//  (state:ln, state:fuelreq, state:antraege, state:qualis, state:lohn,
//  state:tankbelegzuordnung) — il n'en renomme ni n'en réécrit aucun champ.
//  Le suivi de statut vit dans un sidecar NEUF (state:dateien_status) et les
//  photos de chantier dans un sidecar NEUF (state:baustellenfotos).
//
//  Fonctions pures et testables sans React.
// ============================================================
import { clean } from "../../lib/format.js";
import { herkunftText } from "../../lib/herkunft.js";
import { dayDate } from "../../lib/dates.js";
import { kraftstoffProBaustelle } from "../kraftstoff/logic.js";

const normTitle = (s) => clean(s).toLowerCase().replace(/\s+/g, " ");

// Toutes les Baustellen ciblées pour la Zuordnung LN/RE/Tankbeleg (Wortlaut
// 19.07 : « avant de zuordnen on choisit le Leistungszeitraum, le nom du
// chantier ET l'A-Nummer »). Filtre par nom ET par A-Nummer (chacun OPTIONNEL :
// vide = pas de filtre sur ce critère) parmi TOUTES les semaines, en ne gardant
// que les jours actifs qui tombent dans [vonISO, bisISO]. Renvoie, par cible,
// les jours couverts. Renvoie [] si aucun critère n'est fourni (garde-fou).
export function zielBaustellen(weeks, { name, anr, vonISO, bisISO }) {
  const von = vonISO ? new Date(vonISO + "T00:00:00") : null;
  const bis = bisISO ? new Date(bisISO + "T23:59:59") : null;
  const nName = name ? normTitle(name) : "";
  const nAnr = anr ? clean(anr) : "";
  if (!nName && !nAnr) return [];
  const out = [];
  (weeks || []).forEach((w, wi) => {
    const monday = w && w.monday ? new Date(w.monday) : null;
    (w.blocks || []).forEach((b, bi) => {
      const bTitle = (b.titles || []).find(Boolean) || "";
      const bAnrs = new Set((b.days || []).map((D) => clean(D && D.anr)).filter(Boolean));
      if (nName && normTitle(bTitle) !== nName) return;
      if (nAnr && !bAnrs.has(nAnr)) return;
      const tage = [];
      for (let d = 0; d < 7; d++) {
        const D = b.days && b.days[d];
        if (!D || !(clean(D.uhrzeit) || clean(D.kunde) || clean(D.anr))) continue;
        if (von && bis && monday) { const dd = dayDate(monday, d); if (!dd || dd < von || dd > bis) continue; }
        tage.push(d);
      }
      if (!tage.length) return;
      out.push({ key: `${w.tag}|${bi}`, weekTag: w.tag, wi, bi, title: bTitle || name, tage });
    });
  });
  return out;
}

// ------------------------------------------------------------
//  Klassifikation (domaine) → profils qui la reçoivent dans leur Eingang.
//  Routage strict par profil (Wortlaut 17.07 : Tank/LN/Lohn ne vont qu'au
//  profil concerné). master/chefin/teamleiter voient TOUT (droit de regard
//  global, §3.3) — ils reçoivent toutes les klassifikations regroupées.
// ------------------------------------------------------------
export const KLASSIFIKATION = {
  ln:            { label: "Leistungsnachweise",             ic: "✅", rollen: ["lnb"] },
  tankbeleg:     { label: "Tankbelege",                     ic: "⛽", rollen: ["kraftstoff", "lnb"] },
  anfrage:       { label: "Kraftstoff-Anfragen (Anhänge)",  ic: "📎", rollen: ["kraftstoff"] },
  au:            { label: "Krank- & Urlaubsnachweise",      ic: "🩺", rollen: ["verwaltung"] },
  dokument:      { label: "Dokumente & Scheine",            ic: "📄", rollen: ["verwaltung"] },
  lohn:          { label: "Lohnabrechnungen",               ic: "💶", rollen: ["lohn"] },
  foto:          { label: "Baustellen-Fotos",               ic: "📷", rollen: ["einsatzleiter"] },
};

// Profils au droit de regard global (reçoivent toutes les klassifikations).
export const ALLES_ROLLEN = ["master", "chefin", "teamleiter"];

export const klassMeta = (k) =>
  KLASSIFIKATION[k] || { label: k || "Sonstiges", ic: "📁", rollen: [] };

/** Les klassifikations qu'un profil reçoit dans son Eingang. */
export function klassifikationenFuer(drole) {
  if (ALLES_ROLLEN.includes(drole)) return Object.keys(KLASSIFIKATION);
  return Object.keys(KLASSIFIKATION).filter((k) => KLASSIFIKATION[k].rollen.includes(drole));
}

// ------------------------------------------------------------
//  Cycle de vie d'un fichier reçu (PLAN-V2 §2.9). L'archivage ne déplace
//  jamais le binaire (le path est immuable) ; le statut vit dans le sidecar.
//  « löschen » = soft-delete réversible (le binaire n'est pas purgé ici ;
//  la purge dure reste au Speicher étendu du LN-Management / cron P8).
// ------------------------------------------------------------
export const DATEI_STATUS = ["neu", "in_bearbeitung", "bearbeitet", "archiviert", "geloescht"];
export const DATEI_STATUS_META = {
  neu:            { label: "Neu",            ic: "●", chip: "blue" },
  in_bearbeitung: { label: "In Bearbeitung", ic: "◐", chip: "amber" },
  bearbeitet:     { label: "Bearbeitet",     ic: "✓", chip: "green" },
  archiviert:     { label: "Archiviert",     ic: "📦", chip: "slate" },
  geloescht:      { label: "Gelöscht",       ic: "🗑", chip: "red" },
};
export const statusMeta = (s) => DATEI_STATUS_META[s] || DATEI_STATUS_META.neu;

/** Statut de suivi effectif d'une entrée = overlay s'il existe, sinon le
 *  statut de départ dérivé de la source (un LN akzeptiert arrive « bearbeitet »). */
export function statusVon(eintrag, overlay = {}) {
  const o = overlay && overlay[eintrag.id];
  return (o && o.status) || eintrag.startStatus || "neu";
}

// ------------------------------------------------------------
//  Agrégation de TOUS les fichiers reçus, à partir des sources existantes.
//  Chaque entrée : { id, klassifikation, fileId, name, titel, sub, maName,
//  baustelleKey, createdAt, startStatus, quelleStatus, ref }.
// ------------------------------------------------------------
function weekByTag(weeks) {
  const m = new Map();
  for (const w of weeks || []) if (w && w.tag) m.set(w.tag, w);
  return m;
}
const maName = (sd, id, fallback) => {
  if (!id) return fallback || "";
  const m = ((sd && sd.mitarbeiter) || []).find((x) => x && x.id === id);
  return (m && m.name) || fallback || id;
};
// bi/d extraits d'une clé LN `${tag}|${bi}|${d}` (tag ne contient jamais « | »).
function parseLnKey(key) {
  const parts = String(key || "").split("|");
  if (parts.length < 3) return null;
  const tag = parts[0], bi = +parts[1], last = parts[2];
  return { tag, bi, box: last === "box", d: last === "box" ? null : +last, baustelleKey: `${tag}|${bi}` };
}
const blockTitel = (week, bi) => {
  const b = week && week.blocks && week.blocks[bi];
  return (b && b.titles && b.titles.find(Boolean)) || ("Baustelle " + ((bi | 0) + 1));
};

export function alleDateien(quellen = {}) {
  const {
    lnState = {}, fuelreq = null, tbZuordnung = {},
    antraege = [], qualis = [], lohn = [], fotos = {},
    weeks = [], sd = null,
  } = quellen;
  const wmap = weekByTag(weeks);
  const out = [];

  // 1) Leistungsnachweise (state:ln) — recs porteurs d'un fichier.
  for (const [key, rec] of Object.entries(lnState || {})) {
    if (!rec || !rec.fileId) continue;
    const p = parseLnKey(key);
    if (!p) continue;
    const week = wmap.get(p.tag) || null;
    const st = rec.st;
    const startStatus = (st === "geprueft" || st === "akzeptiert") ? "bearbeitet"
      : st === "abgelehnt" ? "in_bearbeitung" : "neu";
    out.push({
      id: "ln:" + key, klassifikation: "ln", fileId: rec.fileId,
      name: rec.fname || "Leistungsnachweis", titel: week ? blockTitel(week, p.bi) : "Leistungsnachweis",
      sub: rec.wer || "", maName: rec.wer || "", baustelleKey: p.baustelleKey,
      createdAt: rec.ts || "", startStatus, quelleStatus: st || "", ref: { typ: "ln", key },
    });
  }

  // 2) Tankbelege (state:fuelreq.belege) — reçus par Kraftstoff ET LN-Management.
  const S = fuelreq || {};
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  const anfById = new Map((S.anfragen || []).map((a) => [a.id, a]));
  for (const b of S.belege || []) {
    if (!b || !b.dateiId) continue;
    const tx = txById.get(b.transaktionId) || null;
    const anf = tx ? anfById.get(tx.anfrageId) || null : null;
    const z = (tbZuordnung || {})[b.id] || null;
    const ziel = z ? (z.baustelleKey || (Array.isArray(z.ziele) && z.ziele[0] && z.ziele[0].baustelleKey)) : null;
    const st = b.status;
    const startStatus = (st === "geprueft" || st === "abgeschlossen") ? "bearbeitet" : "neu";
    out.push({
      id: "tankbeleg:" + b.id, klassifikation: "tankbeleg", fileId: b.dateiId,
      name: "Tankbeleg" + (b.belegBetrag != null ? ` ${b.belegBetrag} €` : ""),
      titel: (anf && (anf.zielAdresse || anf.besonderheitGrund)) || "Tankbeleg",
      sub: (anf && (anf.name || maName(sd, anf.maId, ""))) || "",
      maName: (anf && (anf.name || maName(sd, anf.maId, ""))) || "",
      baustelleKey: ziel || null, createdAt: b.createdAt || "",
      startStatus, quelleStatus: st || "", ref: { typ: "tankbeleg", belegId: b.id },
    });
  }

  // 3) Anhänge der Kraftstoff-Anfragen (upload optionnel côté MA).
  for (const a of S.anfragen || []) {
    const fid = a && (a.dateiId || a.datei);
    if (!fid) continue;
    out.push({
      id: "anfrage:" + a.id, klassifikation: "anfrage", fileId: fid,
      name: "Anhang Anfrage", titel: a.zielAdresse || a.besonderheitGrund || "Kraftstoff-Anfrage",
      sub: a.name || maName(sd, a.maId, ""), maName: a.name || maName(sd, a.maId, ""),
      baustelleKey: null, createdAt: a.createdAt || "",
      startStatus: "neu", quelleStatus: a.status || "", ref: { typ: "anfrage", anfrageId: a.id },
    });
  }

  // 4) Krank-/Urlaubsnachweise (state:antraege) → Verwaltung.
  for (const a of antraege || []) {
    if (!a || !a.fileId) continue;
    const st = a.status;
    const startStatus = st === "genehmigt" ? "bearbeitet" : st === "abgelehnt" ? "archiviert" : "neu";
    out.push({
      id: "au:" + a.id, klassifikation: "au", fileId: a.fileId,
      name: a.fname || (a.typ === "krank" ? "Krankmeldung / AU" : "Nachweis"),
      titel: a.art || a.typ || "Antrag", sub: a.name || "", maName: a.name || "",
      baustelleKey: null, createdAt: a.erstellt || "",
      startStatus, quelleStatus: st || "", ref: { typ: "antrag", antragId: a.id },
    });
  }

  // 5) Dokumente & Scheine (state:qualis) → Verwaltung.
  for (const q of qualis || []) {
    if (!q || !q.fileId) continue;
    out.push({
      id: "dokument:" + q.id, klassifikation: "dokument", fileId: q.fileId,
      name: q.fname || q.name || "Dokument", titel: q.name || "Dokument",
      sub: maName(sd, q.maId, q.name || ""), maName: maName(sd, q.maId, ""),
      baustelleKey: null, createdAt: q.erstellt || "",
      startStatus: "neu", quelleStatus: "", ref: { typ: "qualifikation", qualiId: q.id },
    });
  }

  // 6) Lohnabrechnungen (state:lohn) → Lohn.
  for (const l of lohn || []) {
    if (!l || !l.fileId) continue;
    out.push({
      id: "lohn:" + l.id, klassifikation: "lohn", fileId: l.fileId,
      name: l.fname || ("Lohnabrechnung" + (l.monat ? " " + l.monat : "")),
      titel: "Lohnabrechnung" + (l.monat ? " " + l.monat : ""),
      sub: l.name || maName(sd, l.maId, ""), maName: l.name || maName(sd, l.maId, ""),
      baustelleKey: null, createdAt: l.ts || l.erstellt || "",
      startStatus: "neu", quelleStatus: "", ref: { typ: "lohn", lohnId: l.id },
    });
  }

  // 7) Baustellen-Fotos (sidecar state:baustellenfotos, clé = baustelleKey).
  for (const [baustelleKey, liste] of Object.entries(fotos || {})) {
    const [tag, biStr] = String(baustelleKey).split("|");
    const week = wmap.get(tag) || null;
    const titel = week ? blockTitel(week, +biStr) : baustelleKey;
    for (const f of liste || []) {
      if (!f || !f.fileId) continue;
      out.push({
        id: "foto:" + f.id, klassifikation: "foto", fileId: f.fileId,
        name: f.name || "Foto", titel, sub: f.note || "", maName: f.von || "",
        baustelleKey, createdAt: f.ts || "",
        startStatus: "neu", quelleStatus: "", ref: { typ: "foto", baustelleKey, fotoId: f.id },
      });
    }
  }

  return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

// ------------------------------------------------------------
//  Eingang : filtre par domaine du profil + statuts + regroupement.
// ------------------------------------------------------------
/** Fichiers du domaine du profil (hors gelöscht sauf demande explicite). */
export function eingangDateien(dateien, drole, overlay = {}, { mitGeloescht = false } = {}) {
  const ks = new Set(klassifikationenFuer(drole));
  return (dateien || [])
    .filter((d) => ks.has(d.klassifikation))
    .map((d) => ({ ...d, status: statusVon(d, overlay) }))
    .filter((d) => mitGeloescht || d.status !== "geloescht");
}

/** Regroupe une liste par klassifikation, dans l'ordre de KLASSIFIKATION. */
export function nachKlassifikation(dateien) {
  const map = new Map();
  for (const d of dateien || []) {
    if (!map.has(d.klassifikation)) map.set(d.klassifikation, []);
    map.get(d.klassifikation).push(d);
  }
  return Object.keys(KLASSIFIKATION)
    .filter((k) => map.has(k))
    .map((k) => ({ klassifikation: k, meta: klassMeta(k), dateien: map.get(k) }));
}

/** Compteurs de l'Eingang (par statut) — pour le KPI-Bandeau et le badge. */
export function eingangBilanz(dateien) {
  const z = { gesamt: 0, neu: 0, in_bearbeitung: 0, bearbeitet: 0, archiviert: 0 };
  for (const d of dateien || []) {
    const s = d.status || "neu";
    if (s === "geloescht") continue;
    z.gesamt++;
    if (z[s] != null) z[s]++;
  }
  z.offen = z.neu + z.in_bearbeitung; // « à traiter »
  return z;
}

/** Badge Eingang d'un profil = nombre de fichiers encore à traiter. */
export function eingangBadge(dateien, drole, overlay = {}) {
  return eingangBilanz(eingangDateien(dateien, drole, overlay)).offen;
}

// ------------------------------------------------------------
//  Baustellen-Postfach — assemblage du dossier d'UNE Baustelle (un bloc de
//  Kasten). Réutilise les données déjà en place (ln, kraftstoff, material).
// ------------------------------------------------------------
/** Toutes les Baustellen (Kästen) sélectionnables dans le Postfach.
 *  clé `${week.tag}|${bi}` — la MÊME que LN-Management & Kraftstoff. */
export function postfachBaustellen(weeks) {
  const out = [];
  for (const week of weeks || []) {
    if (!week || !week.blocks) continue;
    week.blocks.forEach((b, bi) => {
      const tage = [];
      const anrs = new Set();
      let kunde = "";
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (D.uhrzeit || D.kunde || D.anr) tage.push(d);
        if (D.anr) anrs.add(clean(D.anr));
        if (!kunde && D.kunde) kunde = D.kunde;
      }
      if (!tage.length) return;
      out.push({
        key: `${week.tag}|${bi}`, weekTag: week.tag, wi: weeks.indexOf(week), bi,
        title: blockTitel(week, bi), addr: b.addr || "", kunde, rechnr: b.rechnr || "",
        anrs: [...anrs], tage,
        von: dayDate(week.monday, tage[0]), bis: dayDate(week.monday, tage[tage.length - 1]),
      });
    });
  }
  return out.sort((a, b) => ((a.von && a.von.getTime()) || 0) - ((b.von && b.von.getTime()) || 0)
    || a.title.localeCompare(b.title));
}

/** Retrouve une Baustelle par sa clé `${tag}|${bi}`. */
export function baustelleAusKey(weeks, key) {
  return postfachBaustellen(weeks).find((b) => b.key === key) || null;
}

/** Volet LN/RE du dossier : par jour actif { d, dd, ln, re, status } + totaux. */
export function postfachLn(week, bi, lnState = {}) {
  const b = week && week.blocks && week.blocks[bi];
  if (!b) return { tage: [], ohneLn: 0, ohneRe: 0, komplett: false };
  const isX = (v) => clean(v).toUpperCase() === "X";
  const tage = [];
  for (let d = 0; d < 7; d++) {
    const D = (b.days && b.days[d]) || {};
    if (!(D.uhrzeit || D.kunde || D.anr)) continue;
    const rec = lnState[`${week.tag}|${bi}|${d}`] || null;
    const lnVor = isX(D.ln) || (rec && (rec.st === "geprueft" || rec.st === "akzeptiert"));
    tage.push({
      d, dd: dayDate(week.monday, d), uhrzeit: D.uhrzeit || "", anr: D.anr || "",
      status: D.status || "", ln: !!lnVor, re: isX(D.re),
      lnStatus: rec ? rec.st : "", lnDatei: rec ? rec.fileId || null : null, lnName: rec ? rec.fname || "" : "",
      // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
      lnHerkunft: rec ? herkunftText(rec) : "",
    });
  }
  const ohneLn = tage.filter((t) => !t.ln).length;
  const ohneRe = tage.filter((t) => !t.re).length;
  return { tage, ohneLn, ohneRe, komplett: tage.length > 0 && ohneLn === 0 && ohneRe === 0 };
}

/** Volet Kraftstoff du dossier : conso agrégée + Tankbelege attribués au Kasten. */
export function postfachKraftstoff(fuelreq, kasten, tbZuordnung = {}, verbrauch = null) {
  if (!kasten) return { km: 0, liter: 0, betrag: 0, hatLiter: false, anfragenAnzahl: 0, belege: [] };
  const konso = kraftstoffProBaustelle(fuelreq, {
    namen: [kasten.title, kasten.addr], anrs: kasten.anrs || [],
    weekTag: kasten.weekTag, bi: kasten.bi, tankbelegZuordnung: tbZuordnung, verbrauch,
  });
  // Tankbelege dont la Zuordnung pointe sur CE Kasten (manuell ou multi-cibles).
  const S = fuelreq || {};
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  const anfById = new Map((S.anfragen || []).map((a) => [a.id, a]));
  const belege = [];
  for (const b of S.belege || []) {
    const z = (tbZuordnung || {})[b.id];
    if (!z) continue;
    const ziele = Array.isArray(z.ziele) ? z.ziele.map((x) => x.baustelleKey)
      : z.baustelleKey ? [z.baustelleKey] : [];
    if (!ziele.includes(kasten.key)) continue;
    const tx = txById.get(b.transaktionId) || null;
    const anf = tx ? anfById.get(tx.anfrageId) || null : null;
    belege.push({
      belegId: b.id, dateiId: b.dateiId || null,
      belegBetrag: b.belegBetrag != null ? b.belegBetrag : null,
      maName: (anf && anf.name) || "", note: z.note || "",
      fahrt: (anf && (anf.zielAdresse || anf.besonderheitGrund)) || "",
      herkunft: herkunftText(z), // qui a rattaché ce Beleg au chantier, et quand
    });
  }
  return {
    km: konso.km, liter: konso.liter, betrag: konso.betrag, hatLiter: konso.hatLiter,
    anfragenAnzahl: (konso.anfragen || []).length, belege,
  };
}

/** Volet Material du dossier : lignes b.mat groupées par jour actif. */
export function postfachMaterial(week, bi) {
  const b = week && week.blocks && week.blocks[bi];
  const mat = (b && b.mat) || [];
  return mat
    .filter((m) => m && (clean(m.name) || clean(m.menge) || clean(m.status)))
    .map((m) => ({
      d: +m.tag || 0, dd: dayDate(week.monday, +m.tag || 0),
      name: m.name || "", menge: m.menge || "", status: m.status || "", standort: m.standort || "",
    }))
    .sort((a, b2) => (a.d - b2.d) || String(a.name).localeCompare(String(b2.name)));
}

/** Volet Ereignisse : timeline dérivée des statuts de Schicht + Stellungnahmen.
 *  `stellungnahmen` = liste déjà filtrée pour cette Baustelle (passée par l'UI). */
export function postfachEreignisse(week, bi, stellungnahmen = []) {
  const b = week && week.blocks && week.blocks[bi];
  const out = [];
  if (b) {
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(D.uhrzeit || D.kunde || D.anr)) continue;
      const st = clean(D.status);
      const kr = clean(D.kritisch).toUpperCase() === "JA";
      if (!st && !kr) continue;
      let art = "info";
      if (kr || /storniert|ausfall|problem/i.test(st)) art = "warn";
      if (/erfolg/i.test(st)) art = "ok";
      out.push({
        dd: dayDate(week.monday, d), art,
        text: [kr ? "Kritisch" : "", st].filter(Boolean).join(" · ") || "Ereignis",
      });
    }
  }
  for (const s of stellungnahmen || []) {
    out.push({ dd: s.erstellt ? new Date(s.erstellt) : null, art: "warn",
      text: "Stellungnahme: " + (s.text || s.beschreibung || "").slice(0, 120) });
  }
  return out.sort((a, b2) => ((b2.dd && b2.dd.getTime()) || 0) - ((a.dd && a.dd.getTime()) || 0));
}

/** Équipe (dédupliquée) de la Baustelle sur toute la semaine — pour la
 *  communication (contacts) et l'en-tête du dossier. */
export function postfachTeam(week, bi, einsaetze) {
  const seen = new Map();
  for (const e of einsaetze || []) {
    if (e.block !== bi || !e.name) continue;
    if (!seen.has(e.name)) seen.set(e.name, { name: e.name, funktion: e.funktion || "" });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}
