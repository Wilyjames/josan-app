// ============================================================
//  Z1 · ÉTAPE 2b (13.12.2026) — LE PONT DES ASSISTANTS ET DES ÉVÉNEMENTS (clé zwilling:ein_zustand_1213).
//  Un assistant publie ce qu'il calcule DÉJÀ (rien n'est recalculé ici) ; un événement du ch. 13 part une fois.
//  AUS : le constructeur des constats ne tourne même pas, aucun appel ne part (à l'octet).
//  AN : un passage identique au précédent ne repart pas (empreinte par assistant) ; un refus se retente au passage suivant.
//  Les identifiants partent HACHÉS : un nom, une clé de chantier ou un identifiant de document ne quittent pas le poste.
//  Le Lohn-Prüfassistent : `lohnPruefKonstate` (fix 4, plus bas) met en forme { code, rôle } seulement ; branché par lohnPruefung.js (clé zwilling:lohn_pruefung_1213).
// ============================================================
import { useEffect } from "react";
import { zustandAn } from "./zustand.js"; import { nichtAllesGeladen } from "../../lib/planUngelesen.js"; import { useAllesGelesen } from "../../lib/quellenGelesen1223.js";
import { assistentMelden, ereignisMelden } from "./laden.js";
import { schalterAn } from "../../data/backendFlag.js";
import { messungAn } from "../zwillingRegler/messung/schalter.js";   // MESURE · ligne 145 : l'unité propre des constats (clé zwilling:messung_alles_1213)
import { materialObjektAn } from "./materialObjekt.js";   // N4 ligne 189

import { kurzHash } from "./kurzHash.js";   // Z1-HF4 (13.12) : sortie à l'identique (conceptReste/objekte.js la lit sans tirer ce module : plus de cycle zwillingRegler ↔ zwillingZustand)
export { kurzHash }; import { radarTitel } from "./radarEinmal.js";

const letzte = new Map();
const gemeldet = new Set();
export function _bruckeZuruecksetzen() { letzte.clear(); gemeldet.clear(); }

/** Publie les constats d'un assistant, sauf si ce passage est identique au précédent. */
export async function assistentAbgleichen(name, konstate, opt = {}) {
  const an = opt.an || zustandAn;
  if (!an() || nichtAllesGeladen()) return null;   // A4 24.12 : ce qui n'est plus redit se ferme au serveur ; une lecture tombée n'est pas « réglé »
  const sig = JSON.stringify(Array.isArray(konstate) ? konstate : []);
  if (letzte.get(name) === sig) return null;
  letzte.set(name, sig);
  const r = await assistentMelden(name, konstate, opt);
  if (!r || r.fehler) letzte.delete(name);
  return r;
}

/** Un événement ne part qu'une fois par poste et par objet (le serveur, lui, est idempotent). */
export async function ereignisEinmal(e, opt = {}) {
  const an = opt.an || zustandAn;
  if (!an() || !e || !e.art || !e.objektRef) return null;
  const k = `${e.art}|${e.objektArt}|${e.objektRef}`;
  if (gemeldet.has(k)) return null;
  gemeldet.add(k);
  const r = await ereignisMelden(e, opt);
  if (!r || r.fehler) gemeldet.delete(k);
  return r;
}

/** Crochet : `bauen(quelle)` rend les constats, ou `null` quand rien n'a été mesuré (rien ne part alors).
 *  AUS : `bauen` n'est pas appelé. */
export function useAssistentMelden(name, bauen, quelle) {
  const an = zustandAn();
  const konstate = an ? bauen(quelle) : null;
  const sig = Array.isArray(konstate) ? JSON.stringify(konstate) : "", gelesen = useAllesGelesen();   // revenu : le passage part à ce moment-là
  useEffect(() => {
    if (sig && gelesen) assistentAbgleichen(name, JSON.parse(sig));
  }, [name, sig, gelesen]);
}

/** Crochet : `bauen(quelle)` rend des événements [{ art, objektArt, objektRef, titel, frist? }]. AUS : rien n'est bâti. */
export function useEreignisseMelden(bauen, quelle) {
  const an = zustandAn();
  const liste = an ? bauen(quelle) : null;
  const sig = Array.isArray(liste) && liste.length ? JSON.stringify(liste) : "";
  useEffect(() => {
    if (sig) for (const e of JSON.parse(sig)) ereignisEinmal(e);
  }, [sig]);
}

// ---- les constats des assistants LN (calculés par eux, mis en forme ici) ----------------------------------------

/** LN-Prüfscore : chaque LN reçu dont la relecture montre des différences. `scores` = [{ e, s }] du panneau. */
export function lnPruefscoreKonstate(scores) {
  if (!Array.isArray(scores)) return null;
  return scores.filter((x) => x && x.e && x.s && Array.isArray(x.s.unterschiede) && x.s.unterschiede.length).map(({ e, s }) => {
    const ref = kurzHash(e.key);
    const n = s.unterschiede.length;
    return {
      id: `ln:${ref}`, regel: "ln_pruefscore", objekt_art: "ln", objekt_ref: ref,
      titel: `LN prüfen · ${String(e.title || "Baustelle").slice(0, 120)} · ${n} ${n === 1 ? "Abweichung" : "Abweichungen"}`,
      schwere: s.stufe === "kritisch" ? "orange" : "info", inhaber: ["lnb", "qm"],
      daten: { text: "Abweichungen zum Plan", anzahl: n, stand: String(s.stufe || "") },
    };
  });
}

/** LN abgelehnt (ch. 13) : chaque LN de la liste au statut « abgelehnt ». */
export function lnAbgelehntEreignisse(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((e) => e && e.key && e.lnStatus === "abgelehnt").map((e) => ({
    art: "ln_abgelehnt", objektArt: "ln", objektRef: kurzHash(e.key),
    titel: `LN abgelehnt · ${String(e.title || "Baustelle").slice(0, 120)}`,
  }));
}

/** Postfach-Radar : les prestations confirmées que rien ne couvre, une ligne par chantier. `deck` = deckung(). */
export function postfachRadarKonstate(deck) {
  if (!deck || deck.gemessen !== true || !Array.isArray(deck.erwartungen)) return null;
  const jeBaustelle = new Map();
  for (const e of deck.erwartungen) {
    if (!e || !e.bestaetigt || e.stand !== "ln_fehlt") continue;   // ERWARTUNG_STAND.LN_FEHLT (postfach.js) : un LN en préparation, attendu ou reçu à contrôler ne « manque » pas
    const k = String(e.baustelleKey || e.baustelle || "ohne");
    const g = jeBaustelle.get(k) || { titel: e.baustelle || "Baustelle", n: 0, frist: null, sids: [] };
    g.n += 1; if (e.sid) g.sids.push(kurzHash(e.sid));   // hachées : la file reconnaît la même Schicht dite par le Kompass (radarEinmal.js)
    const d = /^\d{4}-\d{2}-\d{2}/.test(String(e.datum || "")) ? String(e.datum).slice(0, 10) : null;
    if (d && (!g.frist || d < g.frist)) g.frist = d;
    jeBaustelle.set(k, g);
  }
  return [...jeBaustelle.entries()].map(([k, g]) => {
    const ref = kurzHash(k);
    return {
      id: `baustelle:${ref}`, regel: "ln_fehlt", objekt_art: "baustelle", objekt_ref: ref,
      titel: radarTitel(g.titel, g.n),
      frist: g.frist, schwere: g.n >= 5 ? "orange" : "info", inhaber: ["lnb"],
      daten: { text: "Bestätigte Schichten ohne LN", anzahl: g.n, nr: g.sids },
    };
  });
}

// =====================================================================================================================
//  Z1 · FIX 4 (13.12.2026) — TOUS LES SENS ÉCRIVENT DANS LA FILE (raccordement 2), clé NEUVE zwilling:alle_sinne_1213.
//  Fiche : docs/schalter/zwilling-alle-sinne-1213.md. Les deux clés doivent être « an » (ein_zustand porte la file) :
//  AUS, aucun constructeur ci-dessous ne tourne et aucun appel ne part (à l'octet, l'app d'hier).
//  Chaque constat porte son titulaire (PROFIL de l'app), sa Frist (jour ISO, ou null quand l'assistant n'en connaît pas)
//  et les heures en jeu (`daten.stunden`, avec `daten.geschaetzt` quand elles sont estimées sur le Richtwert d'une Schicht ;
//  absentes quand l'assistant ne sait pas les compter — jamais inventées). Aucun montant, aucun nom de personne :
//  les identifiants partent hachés, les textes sont ceux des assistants eux-mêmes, sans phrase libre saisie par un humain.
// =====================================================================================================================
export const SINNE_SCHALTER = "zwilling:alle_sinne_1213";
export function sinneAn() {
  try { return schalterAn(SINNE_SCHALTER) === true && zustandAn(); } catch { return false; }
}
/** Le Richtwert d'une Schicht quand sa durée n'est pas lue (marqué « geschätzt »). */
export const SCHICHT_RICHTWERT_H = 8;
/** Frist de départ d'un constat sans échéance propre (jours après le constat) — Startwert, réglable plus tard (ch. 4). */
export const SINN_FRIST_TAGE = 7;

const tagIso = (v) => (/^\d{4}-\d{2}-\d{2}/.test(String(v || "")) ? String(v).slice(0, 10) : null);
const kurz = (v, n = 120) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
const plusTage = (iso, n) => {
  const d = tagIso(iso);
  if (!d) return null;
  const t = new Date(`${d}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};
const fruehester = (liste) => liste.filter(Boolean).sort()[0] || null;
const rund1 = (x) => Math.round((Number(x) || 0) * 10) / 10;
/** Heures d'une Schicht « 06:00–14:30 » (passage de minuit compris) ; null si illisible. */
export function schichtStunden(uhrzeit) {
  const m = String(uhrzeit || "").match(/(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const a = (+m[1]) * 60 + (+m[2]);
  let b = (+m[3]) * 60 + (+m[4]);
  if (b <= a) b += 24 * 60;
  const h = (b - a) / 60;
  return h > 0 && h <= 24 ? rund1(h) : null;
}
/** `daten.stunden` : mesurées si la durée est lue, sinon `personen × Richtwert` marquées geschätzt. */
function stundenDaten(personen, dauer) {
  const n = Math.max(0, Number(personen) || 0);
  if (!n) return {};
  return dauer != null ? { stunden: rund1(n * dauer) } : { stunden: rund1(n * SCHICHT_RICHTWERT_H), geschaetzt: true };
}

// ---- Plausibilität Kraftstoff ---------------------------------------------------------------------------------------
/** `quelle` = { anfragen, bewerte(a) → { stufe } } : le score du module (plausibilitaet.js), relu tel quel.
 *  Un constat par demande OUVERTE jugée « ungewoehnlich » ou « kritisch ». Ni montant, ni motif (il en contient). */
export function plausibilitaetKonstate(quelle) {
  if (!quelle || !Array.isArray(quelle.anfragen) || typeof quelle.bewerte !== "function") return null;
  const out = [];
  for (const a of quelle.anfragen) {
    if (!a || !a.id || (a.status && a.status !== "offen")) continue;
    let p = null;
    try { p = quelle.bewerte(a); } catch { p = null; }
    if (!p || (p.stufe !== "ungewoehnlich" && p.stufe !== "kritisch")) continue;
    const ref = kurzHash(a.id);
    const tag = tagIso(a.schichtInfo && a.schichtInfo.datum);
    out.push({
      id: `anfrage:${ref}`, regel: "kraftstoff_plausibilitaet", objekt_art: "schicht", objekt_ref: ref, katalog_id: "6c57baae85",
      titel: `Tankgeld prüfen · ${p.stufe === "kritisch" ? "Kritisch" : "Ungewöhnlich"}${a.schichtInfo && a.schichtInfo.baustelle ? " · " + kurz(a.schichtInfo.baustelle) : ""}`,
      frist: tag || plusTage(a.createdAt, 2), schwere: p.stufe === "kritisch" ? "orange" : "info", inhaber: ["kraftstoff"],
      daten: { text: "Plausibilität auffällig", stand: p.stufe, ...stundenDaten(1, schichtStunden(a.schichtInfo && a.schichtInfo.uhrzeit)) },
    });
  }
  return out;
}

// ---- Fahrgemeinschaft ----------------------------------------------------------------------------------------------
/** `quelle` = { probleme, fahrgemeinschaften } (FahrgemeinschaftBereich) : un constat par cas OUVERT. Le texte libre
 *  du cas ne part pas (il peut nommer quelqu'un) ; seul son type, le chantier et le jour de la Fahrt. */
const FG_TYP = { fahrer_ausgefallen: "Fahrer ausgefallen", fahrzeug_problem: "Fahrzeug-Problem", passagier_offen: "Passagier ohne Lösung", adresse_pruefen: "Adresse prüfen", sonstiges: "Sonstiges" };
export function fahrgemeinschaftKonstate(quelle) {
  if (!quelle || !Array.isArray(quelle.probleme)) return null;
  const fgs = Array.isArray(quelle.fahrgemeinschaften) ? quelle.fahrgemeinschaften : [];
  return quelle.probleme.filter((p) => p && p.id && p.status === "offen").map((p) => {
    const fg = fgs.find((f) => f && f.id === p.fgId) || null;
    const ref = kurzHash(p.id);
    const personen = fg ? 1 + (Array.isArray(fg.mitfahrer) ? fg.mitfahrer.length : 0) : 0;
    return {
      id: `fg:${ref}`, regel: "fahrgemeinschaft_problem", objekt_art: "schicht", objekt_ref: ref, katalog_id: "c0380c7668",
      titel: `Fahrgemeinschaft · ${FG_TYP[p.typ] || "Problem"}${fg && fg.baustelle ? " · " + kurz(fg.baustelle) : ""}`,
      frist: tagIso(fg && fg.datum) || plusTage(p.createdAt, 1), schwere: p.typ === "fahrer_ausgefallen" ? "orange" : "info",
      inhaber: ["fahrgemeinschaft"], daten: { text: "Fall offen bis zur Entscheidung", stand: String(p.typ || ""), ...stundenDaten(personen, null) },
    };
  });
}

// ---- Unterkunft ----------------------------------------------------------------------------------------------------
/** `befunde` = bedarfGlocken(...).befunde (UnterkunftWaechter) : un constat par chantier où des personnes planifiées
 *  n'ont pas de logement. Frist : le premier jour planifié sans logement. Heures : une Schicht par personne (geschätzt). */
export function unterkunftKonstate(befunde) {
  if (!Array.isArray(befunde)) return null;
  return befunde.filter((b) => b && b.baustelle && Number(b.fehlt) > 0).map((b) => {
    const ref = kurzHash(b.baustelle);
    const n = Number(b.fehlt) || 0;
    return {
      id: `baustelle:${ref}`, regel: "unterkunft_fehlt", objekt_art: "baustelle", objekt_ref: ref, katalog_id: "51455adebb",
      titel: `Unterkunft fehlt · ${kurz(b.baustelle)} · ${n} ${n === 1 ? "Person" : "Personen"}`,
      frist: fruehester((Array.isArray(b.mitBedarf) ? b.mitBedarf : []).map((x) => tagIso(x && x.start))),
      schwere: n >= 3 ? "orange" : "info", inhaber: ["unterkunft"],
      daten: { text: "Geplante Personen ohne Unterkunft", anzahl: n, baustelle: kurz(b.baustelle), ...stundenDaten(n, null) },
    };
  });
}

// ---- Unterkunft · Leerstand (Z1-HF4 13.12, audit A l. 189, clé zwilling:objekt_unterkunft_1213) ------------------
/** `funde` = leerstandGlocken(...).funde (UnterkunftWaechter) : un constat par maison louée vide ou sous-occupée, relié à
 *  l'OBJET logement (objekt_art « unterkunft », référence hachée de l'id de la maison — jamais un nom de personne).
 *  Aucun montant ne part (le coût reste dans le module) ; pas d'heures (une maison vide ne porte aucune Schicht).
 *  Clé AUS : null — rien ne part, l'assistant reste celui d'hier. */
export const OBJEKT_UNTERKUNFT_SCHALTER = "zwilling:objekt_unterkunft_1213";
export function objektUnterkunftAn() {
  try { return schalterAn(OBJEKT_UNTERKUNFT_SCHALTER) === true; } catch { return false; }
}
export function leerstandKonstate(funde, heute = null) {
  if (!objektUnterkunftAn() || !Array.isArray(funde)) return null;
  return funde.filter((f) => f && f.unterkunftId && (f.typ === "leer" || f.typ === "unterbelegt")).map((f) => {
    const ref = kurzHash(`unterkunft:${f.unterkunftId}`);
    const leer = f.typ === "leer";
    return {
      id: `unterkunft:${ref}`, regel: "unterkunft_leerstand", objekt_art: "unterkunft", objekt_ref: ref, katalog_id: "1e559adf53",
      titel: `Leerstand · ${kurz(f.name || "Haus")} · ${leer ? "ohne Belegung" : "kaum belegt"}`,
      frist: heute ? plusTage(heute, SINN_FRIST_TAGE) : null, schwere: leer ? "orange" : "info", inhaber: ["verwaltung", "unterkunft"],
      daten: { text: "Haus gemietet, Belegung leer oder gering", stand: leer ? "leer" : "unterbelegt",
        ...(leer ? {} : { anzahl: Number(f.leerePlaetze) || 0 }), stunden: 0 },
    };
  });
}
// MESURE · ligne 145 (13.12, clé zwilling:messung_alles_1213) : ce qui ne se traduit pas en heures garde SON unité
// (concept ch. 3, ligne 50) — Material : pièces sous le Mindestbestand ; Statistik : jours de retard (ou jusqu'à la Frist) ;
// Notation : cas. AN : `daten.einheit` + `daten.menge`, et plus de « stunden: 0 » (un zéro inventé). AUS : à l'octet.
const MESS_EINHEIT = () => { try { return messungAn(); } catch { return false; } };
const tageZwischen = (a, b) => { const x = tagIso(a), y = tagIso(b); return x && y ? Math.round((Date.parse(`${y}T12:00:00Z`) - Date.parse(`${x}T12:00:00Z`)) / 86400000) : null; };

// ---- Material (Nachbestell-Radar) -----------------------------------------------------------------------------------
/** `liste` = [{ id, name, mindest, verfuegbar }] : les articles que le radar voit sous le Mindestbestand.
 *  Les heures ne sont pas comptées (le radar ne relie pas un article aux Schichten) : absentes, jamais inventées. */
export function materialKonstate(liste, heute = null) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((a) => a && a.id && a.mindest != null && a.verfuegbar != null && Number(a.verfuegbar) < Number(a.mindest)).map((a) => {
    const ref = kurzHash(a.id);
    return {
      id: `artikel:${ref}`, regel: "bestand_niedrig", objekt_art: materialObjektAn() ? "material" : null, objekt_ref: ref, katalog_id: "5bef0563d6",   // N4 ligne 189 (AUS : null, comme hier)
      titel: `Nachbestellen · ${kurz(a.name || "Artikel")}`, frist: heute ? plusTage(heute, SINN_FRIST_TAGE) : null,
      schwere: Number(a.verfuegbar) <= 0 ? "orange" : "info", inhaber: ["material"],
      daten: { text: "Unter dem Mindestbestand", stand: Number(a.verfuegbar) <= 0 ? "leer" : "niedrig",
        ...(MESS_EINHEIT() ? { einheit: "Stück unter Mindestbestand", menge: rund1(Number(a.mindest) - Number(a.verfuegbar)) } : {}) },
    };
  });
}

// ---- Statistik (Entscheidungscenter) --------------------------------------------------------------------------------
/** `entscheidungen` = state:statistik_entscheidungen : chaque décision NON close dont la Frist est passée ou tombe dans
 *  les 7 jours. Titulaire : le profil du domaine (comme la cloche du module), sinon le Statistiker. Aucun potentiel. */
const STAT_DROLE = { kraftstoff: "kraftstoff", fuhrpark: "fuhrpark", unterkunft: "verwaltung", lohn: "chefin" };
const STAT_ZU = ["Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"];
export function statistikKonstate(entscheidungen, heute) {
  if (!Array.isArray(entscheidungen) || !tagIso(heute)) return null;
  const grenze = plusTage(heute, SINN_FRIST_TAGE);
  return entscheidungen.filter((e) => e && e.id && !STAT_ZU.includes(e.status) && tagIso(e.frist) && tagIso(e.frist) <= grenze).map((e) => {
    const ref = kurzHash(e.id);
    const ueber = tagIso(e.frist) < tagIso(heute);
    return {
      id: `entscheidung:${ref}`, regel: "statistik_massnahme", objekt_art: "baustelle", objekt_ref: kurzHash(e.baustelle || e.id), katalog_id: "954c411b44",
      titel: `Maßnahme ${ueber ? "überfällig" : "fällig"} · ${kurz(e.baustelle || "Baustelle")} · ${kurz(e.status, 40)}`,
      frist: tagIso(e.frist), schwere: ueber ? "orange" : "info", inhaber: [...new Set([STAT_DROLE[e.bereich] || "statistiker", "statistiker"])],
      daten: MESS_EINHEIT()
        ? { text: "Entscheidungscenter", stand: kurz(e.status, 40), einheit: ueber ? "Tage überfällig" : "Tage bis zur Frist",
          menge: Math.abs(tageZwischen(heute, e.frist) || 0) }
        : { text: "Entscheidungscenter", stand: kurz(e.status, 40), stunden: 0 },
    };
  });
}

// ---- Notation -----------------------------------------------------------------------------------------------------
/** `quelle` = { vorschlaege, stellungnahmen } déjà filtrés « ouverts » par le module : DEUX constats agrégés, sans
 *  personne (une note est une donnée individuelle : seul le nombre part). Frist : le plus ancien + 7 jours. */
export function notationKonstate(quelle) {
  if (!quelle || (!Array.isArray(quelle.vorschlaege) && !Array.isArray(quelle.stellungnahmen))) return null;
  const out = [];
  const add = (liste, id, regel, kat, titel, inhaber) => {
    const l = Array.isArray(liste) ? liste.filter(Boolean) : [];
    if (!l.length) return;
    out.push({ id, regel, katalog_id: kat, titel: `${titel} · ${l.length}`, frist: plusTage(fruehester(l.map((x) => tagIso(x.createdAt))), SINN_FRIST_TAGE),
      schwere: "info", inhaber, daten: MESS_EINHEIT() ? { text: titel, anzahl: l.length, einheit: "Fälle", menge: l.length } : { text: titel, anzahl: l.length, stunden: 0 } });
  };
  add(quelle.vorschlaege, "notenvorschlaege", "notenvorschlag_offen", "4ce18e1d5b", "Notenvorschläge offen", ["einsatzleiter"]);
  add(quelle.stellungnahmen, "stellungnahmen", "stellungnahme_offen", "a4591e374e", "Stellungnahmen offen", ["einsatzleiter"]);
  return out;
}

// ---- Projektierung (Besetzungsabgleich) -----------------------------------------------------------------------------
/** `gesamt` = abgleichGesamt(...) : chaque Schicht des prochains jours dont la Besetzung s'écarte du Sicherungsplan
 *  ou n'est pas posée. Heures : les rôles manquants × la durée de la Schicht (geschätzt si l'heure n'est pas lue). */
export function projektierungKonstate(gesamt) {
  if (!gesamt || !Array.isArray(gesamt.schichten)) return null;
  return gesamt.schichten.filter((s) => s && s.schluessel && (s.stand === "abweichung" || s.stand === "nicht_besetzt")).map((s) => {
    const ref = kurzHash((objektSchluesselAn() && schichtKetteAusSchluessel(s.schluessel)) || s.schluessel);   // Z1 N3 339 (2) : AN → « schicht:semaine|bloc|jour » (t7)
    const fehlt = (Array.isArray(s.rollen) ? s.rollen : []).reduce((n, r) => n + (Number(r && r.fehlt) || 0), 0);
    return {
      id: `schicht:${ref}`, regel: "besetzung_abweichung", objekt_art: "schicht", objekt_ref: ref, katalog_id: "c9b1068d9e",
      titel: `Besetzung ${s.stand === "abweichung" ? "weicht vom Sicherungsplan ab" : "noch nicht gesetzt"}${s.baustelle ? " · " + kurz(s.baustelle) : ""}`,
      frist: tagIso(s.datum), schwere: s.stand === "abweichung" && Number(s.tageBis) <= 1 ? "rot" : "orange", inhaber: ["einsatzleiter", "projektmanager"],
      daten: { text: "Abgleich mit dem Sicherungsplan", stand: String(s.stand), anzahl: fehlt, ...stundenDaten(fehlt, schichtStunden(s.uhrzeit)) },
    };
  });
}

// ---- Planungsassistent (q1-kapitel-1 > #8, 13.12) ------------------------------------------------------------------
/** `quelle` = { vorschlaege, datum, baustelle, kunde, nurLesen } : les propositions que le panneau reçoit DÉJÀ
 *  (planungsVorschlaege.js, calculées par App.jsx pour UN jour et UN Kasten). Seuls les MANQUES partent : une fonction
 *  ouverte (avec ou sans personne habituelle) et le Sakra absent. Les propositions de confort (Stammteam, personne
 *  habituelle) et « Kein Stil erkennbar » ne sont pas des constats. Aucun nom ne part (ni la personne proposée, ni
 *  `daten.namen`) ; heures : aucune (le panneau ne lit pas l'heure de la Schicht — rien n'est inventé).
 *  Un lecteur seul (`nurLesen`) ne publie rien : le constat est celui de qui planifie. */
const PLANUNG_FUNKTION = { luecke_funktion: true };
export function planungIso(datum) {
  if (datum instanceof Date && !Number.isNaN(datum.getTime())) {
    const z = (n) => String(n).padStart(2, "0");
    return `${datum.getFullYear()}-${z(datum.getMonth() + 1)}-${z(datum.getDate())}`;
  }
  return tagIso(datum);
}
/** Le groupe publié : UN jour × UN Kasten (le serveur ferme les faits du groupe absents du passage, jamais ceux
 *  d'un autre jour). L'identité est hachée : ni chantier, ni client ne partent dans le nom. */
export function planungHerkunft(quelle) {
  const iso = quelle && planungIso(quelle.datum);
  if (!iso) return null;
  return `planung_${kurzHash(`${iso}|${kurz(quelle.baustelle, 200)}|${kurz(quelle.kunde, 200)}`)}`;
}
export function planungKonstate(quelle) {
  if (!quelle || quelle.nurLesen === true || !Array.isArray(quelle.vorschlaege)) return null;
  const iso = planungIso(quelle.datum);
  if (!iso) return null;
  if (quelle.vorschlaege.some((v) => v && v.art === "warnung" && v.titelSchluessel === "Kein Stil erkennbar")) return null;   // rien mesuré : rien ne part, rien ne se ferme
  const ort = `${iso}|${kurz(quelle.baustelle, 200)}|${kurz(quelle.kunde, 200)}`;
  const zaehler = new Map();
  const out = [];
  for (const v of quelle.vorschlaege) {
    if (!v || !v.art) continue;
    const t = v.titelSchluessel;
    const d = v.daten || {};
    const sakra = v.art === "sakra_wie_sonst" || (v.art === "warnung" && t === "Kein Sakra im Team");
    const funktion = PLANUNG_FUNKTION[v.art] || (v.art === "warnung" && t === "Funktion ohne Namen");
    if (!sakra && !funktion) continue;
    const art = sakra ? "sakra" : `fn_${String(d.funktionKurz || d.funktion || "").toLowerCase()}`;
    const n = (zaehler.get(art) || 0) + 1;
    zaehler.set(art, n);
    if (sakra && n > 1) continue;
    const ref = kurzHash(`${ort}|${art}|${n}`);
    const ohneName = !sakra && v.art === "warnung";
    out.push({
      id: `${sakra ? "sakra" : "funktion"}:${ref}`, regel: sakra ? "planung_sakra_fehlt" : "planung_funktion_offen",
      objekt_art: "schicht", objekt_ref: ref, katalog_id: "b26e24a5c3",
      titel: sakra ? `Kein Sakra im Team${d.baustelle || quelle.baustelle ? " · " + kurz(d.baustelle || quelle.baustelle) : ""}`
        : `Offene Funktion${d.funktionKurz ? " " + kurz(d.funktionKurz, 20) : ""}${d.baustelle || quelle.baustelle ? " · " + kurz(d.baustelle || quelle.baustelle) : ""}`,
      frist: iso, schwere: sakra ? "rot" : "orange", inhaber: ["einsatzleiter"],
      daten: { text: sakra ? "Planungsassistent: dem Team fehlt ein Sakra" : ohneName
        ? "Planungsassistent: keine übliche Besetzung bekannt" : "Planungsassistent: offene Funktion, übliche Besetzung bekannt", anzahl: 1 },
    });
  }
  return out;
}

// ---- Lohn-Prüfassistent ---------------------------------------------------------------------------------------------
/** `punkte` = pruefPunkte(...) du module de paie, `ursachen` = PRUEF_URSACHE (lu, jamais modifié). Ne part QUE
 *  { code du type d'anomalie, rôle verantwortlich } : aucun montant, aucun nom, aucun compte, aucune Frist, aucune
 *  heure. Règle protégée « lohn_pruefung » : le serveur ne sert le fait qu'aux titulaires que le témoin porte lui-même.
 *  Branché par lohnPruefung.js, sous la clé zwilling:lohn_pruefung_1213 ; le Planspiel n'en lit rien (planspiel_kom_lesen écarte la paie). */
export function lohnPruefKonstate(punkte, ursachen) {
  if (!Array.isArray(punkte) || !ursachen || typeof ursachen !== "object") return null;
  const codes = [...new Set(punkte.map((p) => p && p.typ).filter((t) => typeof t === "string" && Object.prototype.hasOwnProperty.call(ursachen, t)))].sort();
  return codes.map((code) => {
    const rollen = [...new Set((ursachen[code].verantwortlich || []).map(String))];
    return { id: `ursache:${code}`, regel: "lohn_pruefung", titel: `Lohn-Prüfung · ${kurz(ursachen[code].satz || code)}`,
      schwere: "info", inhaber: rollen, daten: { ursache: code, rolle: rollen } };
  });
}

/** Un sens est un observateur : il ne casse JAMAIS l'écran qui l'héberge. Source pas encore chargée (null/undefined)
 *  → `bauen` n'est pas appelé ; une exception de `bauen` → aucun constat, avertissement en console seulement.
 *  Z1 13.12 : en prod, MaterialWaechter passait null au premier rendu et `m.inventar` levait une TypeError
 *  (zwilling:alle_sinne_1213 + zwilling:ein_zustand_1213), d'où l'écran « Dieser Bereich konnte nicht geladen werden ». */
export function sinnBauen(name, bauen, quelle) {
  if (quelle == null || typeof bauen !== "function") return null;
  try { return bauen(quelle); } catch (e) { try { console.warn("[Sinn] " + name + " : constat non bâti", e); } catch { /* sans console */ } return null; }
}

/** Crochet des sens de fix 4 : AUS (l'une des deux clés), `bauen` n'est pas appelé et rien ne part. */
export function useSinnMelden(name, bauen, quelle) {
  const an = sinneAn();
  const konstate = an ? sinnBauen(name, bauen, quelle) : null;   // Z1 13.12 (incident prod 16:58) : source absente ou bâtisseur fautif = aucun constat, jamais l'écran en erreur
  const sig = Array.isArray(konstate) ? JSON.stringify(konstate) : "", gelesen = useAllesGelesen();
  useEffect(() => {
    if (sig && gelesen) assistentAbgleichen(name, JSON.parse(sig), { an: sinneAn });
  }, [name, sig, gelesen]);
}
/** Hors React (veilleurs) : `bauen(quelle)` n'est appelé que si les deux clés sont « an ». */
export function sinnAbgleichen(name, bauen, quelle) {
  if (!sinneAn() || typeof bauen !== "function") return null;
  const konstate = sinnBauen(name, bauen, quelle);
  if (!Array.isArray(konstate)) return null;
  return assistentAbgleichen(name, konstate, { an: sinneAn });
}
import { objektSchluesselAn, schichtKetteAusSchluessel } from "./objektSchluessel1213.js";   // Z1 N3 (13.12) ligne 339 (2) — AUS : la clé d'hier
