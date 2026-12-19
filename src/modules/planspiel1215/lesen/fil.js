// ============================================================
//  JUMEAU LIVE 1218 · E3 — LECTEUR PUR « fil » : « Seit deinem letzten Blick ».
//  (étude V2·3 §D.3 [R] « lesen/fil.js (événements → bâtiments) », §D.9 la table domaine → élément de la ville, §E3 ;
//  clé planspiel:seit_blick_1218, AUS par défaut.)
//  Entrée (ce que l'hôte a lu par la porte de l'app tabelleLesen({ von, max: 200 }), src/lib/verlaufTabelle.js) :
//   quellen.verlauf = [{ id, ts, domaene, aktion, akteur, rolle, ref, details, demo }]   (le plus récent d'abord ou non)
//   quellen.seit    = "zuletzt gesehen" (ISO) — l'heure du dernier regard de CE profil sur la ville ;
//   quellen.gesehen = [id…] déjà montrés (reconnexion, relecture avec marge de 2 min : jamais deux fois la même entrée) ;
//   quellen.abgeschnitten = la lecture a atteint `max` (le fil est alors « teilweise »).
//  Sortie : { stand, eintraege, gebaeude: { <bâtiment>: n }, anzahl, ausgeblendet: { paie, technik, glocke }, nichtGemessen }.
//  Une entrée de sortie : { id, ts, datumBerlin, zeitBerlin, gebaeude, gebaeudeName, domaene, aktion, objekt, rolle, akteur,
//   nachgereicht, geschuetzt, anzahl } — `anzahl` > 1 quand plusieurs entrées du même dossier sont regroupées (R22).
//  Ce qui ne sort JAMAIS : la paie (domaines lohn*, zeitbefund, geld, abschluss…, demandes Vorschuss / Reklamation /
//  Nachmeldung) — retirée et seulement comptée ; un motif ou un type d'absence (une absence devient « abwesend ») ; le texte
//  d'un message ; `grund`, `details`, `vorher`, `nachher` ; un montant. Les noms suivent namenRegel (lesen/innen/_innen.js) :
//  profil du bureau → le nom de l'auteur ; Mitarbeiter → « Du » pour ses propres entrées (option `selbst` = le nom d'auteur
//  de son compte dans le Verlauf), rien d'autre ; tout autre profil → aucun nom. Jamais de nom sur une absence.
//  Pur : ni React, ni réseau, ni horloge, ni stockage (l'heure du dernier regard arrive en entrée).
// ============================================================
import { namenRegel } from "./innen/_innen.js";
import { DROLE_LABEL } from "../../../lib/roles.js";            // le libellé d'un rôle, comme l'écran Verlauf de l'app (VerlaufView : DROLE_LABEL[r] || r)
import { AKTION_LABEL, aktionLabel } from "../../verlauf/aktionen.js";   // les mots de l'écran Verlauf de l'app (table balayée du dépôt, sans import)

// FIL 1219 (captures de PLANSPIEL) : le rôle s'affichait en identifiant (« chefin »), l'action telle que stockée, sans umlaut
// (« bestaetigt », « stufe geaendert »). Le rôle → DROLE_LABEL ; l'action → le mot de l'écran Verlauf (AKTION_LABEL) ; deux valeurs
// vues dans le journal et absentes de cette table → leur mot avec umlaut, ici seulement. Une valeur inconnue reste telle quelle.
export const AKTION_ZUSATZ = Object.freeze({ uebergeben: "Übergeben", stufe_geaendert: "Stufe geändert" });
export function rolleText(r) { const k = textOf(r).trim(); return Object.prototype.hasOwnProperty.call(DROLE_LABEL, k) ? DROLE_LABEL[k] : k; }
export function aktionWort(a) {
  const k = textOf(a).trim(), u = k.replace(/ /g, "_");
  if (!k) return "";
  if (Object.prototype.hasOwnProperty.call(AKTION_LABEL, k)) return AKTION_LABEL[k];
  if (Object.prototype.hasOwnProperty.call(AKTION_LABEL, u)) return AKTION_LABEL[u];
  if (Object.prototype.hasOwnProperty.call(AKTION_ZUSATZ, u)) return AKTION_ZUSATZ[u];
  return aktionLabel(k);   // famille à préfixe de l'app ; sinon la valeur, « _ » → espace (comme avant)
}

/** Les bâtiments de la ville (étude §D.9), avec leur nom allemand. */
export const GEBAEUDE = Object.freeze({
  woche: "Woche",
  projekte: "Projekte",
  entscheidungen: "Entscheidungen",
  garage: "Garage",
  strassen: "Fahrgemeinschaften",
  tankstelle: "Tankstelle",
  gaestehaeuser: "Gästehäuser",
  lager: "Lager",
  rathaus: "Rathaus",
  schule: "Schule",
  markt: "Markt",
  zuege: "Abläufe",
  zentrale: "Zentrale",
  kiosk: "Kiosk",
  post: "Post",
  portal: "Portal",
  unfall: "Unfallmeldung",
  hinterhof: "Hinterhof",
});

/** Domaine du Verlauf → bâtiment. Un domaine absent d'ici : « sonstiges » (montré sans bâtiment, jamais deviné). */
export const DOMAENE_GEBAEUDE = Object.freeze({
  plan: "woche", planung: "woche", plan_index: "woche", einsatzsteuerung: "woche", projektierung: "woche",
  bestaetigung: "woche", bestaetigungen: "woche", durchfuehrung: "woche", praesenz: "woche", terrain: "woche",
  tagesbericht: "woche", ln: "woche", baustellenfotos: "woche", foto: "woche",
  projekte: "projekte", projekt: "projekte", nachtraege: "projekte", nachtrag: "projekte", kundenkataloge: "projekte",
  statistik: "entscheidungen", statistik_wirtschaftregeln: "entscheidungen",
  fuhrpark: "garage", fahrzeug: "garage",
  fahrgemeinschaft: "strassen",
  kraftstoff: "tankstelle", tankbelege: "tankstelle", tankbelegzuordnung: "tankstelle", fuelreq: "tankstelle", fuelwk: "tankstelle",
  unterkunft: "gaestehaeuser", bett: "gaestehaeuser",
  material: "lager",
  stammdaten: "rathaus", verwaltung: "rathaus", verw: "rathaus", buero: "rathaus", personal: "rathaus", dispoprofile: "rathaus",
  buerokonfig: "rathaus", personalakte: "rathaus", akten: "rathaus", akte: "rathaus", qm_freigaben: "rathaus",
  notation: "rathaus", erfahrung: "rathaus", lehren: "rathaus",
  dokumente: "schule", dokumentation: "schule", dokumentation_regeln: "schule", qualis: "schule", nachweis: "schule",
  koordination: "markt", aufgabenerinnerung: "markt", aufgabenerinnerung_zurueck: "markt", nachfassen: "markt",
  ketten: "zuege", kette: "zuege", dossiers: "zuege", netz: "zuege",
  zwilling: "zentrale",
  smart: "kiosk", assistent: "kiosk",
  chat: "post", dispomsgs: "post", dispoteam: "post", komm: "post", anschlaege: "post", anschlag_lesungen: "post", brett: "post", brettack: "post",
  zugaenge: "portal", rechte: "portal",
  arbeitsunfall: "unfall",
  audit: "hinterhof", auditmappe: "hinterhof",
});

/** La paie : jamais montrée, seulement comptée. Domaine qui commence par « lohn », ou l'un de ceux-ci. */
const PAIE_DOMAENE = new Set(["zeitbefund", "geld", "steuerfaelle", "abschluss", "monatsabschluss", "bueroabschluss",
  "lohnfreigabe", "erloeszuordnung"]);
/** Les demandes qui touchent la paie (avance, heures réclamées ou déclarées après coup). */
const PAIE_ANTRAG = new Set(["vorschuss", "reklamation", "nachmeldung"]);
/** Les demandes qui sont une absence : montrées « abwesend », sans type ni motif. */
const ABWESEND_ANTRAG = new Set(["urlaub", "krank", "abwesend", "abwesenheit"]);
/** Hors ville : la technique, l'écran, les essais. La Glocke de chacun a sa propre vue (jamais celle d'un autre). */
const TECHNIK = /^(test|demo|x|t|d|l0|system|app|app_ui|showroom|diagnose|eventlog|datencenter|res|u1[a-z0-9]*|n34zeile|unbekannt_dom|material_test|geo|geoadr|route|distanzmatrix|verbindung|file|dateien|dateien_status|dateien_archiv|kaskade_journal|zentral)$/;
const GLOCKE = /^(notifications|notifv2)$/;

/** Les champs de `ref` qui disent un OBJET sans dire une personne (chantier, semaine, projet, véhicule, logement, article). */
const OBJEKT_FELDER = ["baustelle", "weekTag", "woche", "projekt", "kennzeichen", "unterkunft", "artikel"];
/** Les champs de `ref` qui disent le dossier d'un incident (R22 : un incident = une ligne par dossier). */
const DOSSIER_FELDER = ["dossierId", "dossier", "ketteId", "fallId", "schichtKey", "antragId", "faktId"];

const istPaie = (d) => /^lohn/.test(d) || PAIE_DOMAENE.has(d);
const textOf = (v) => (v == null ? "" : String(v));
const refObj = (r) => (r && typeof r === "object" && !Array.isArray(r) ? r : {});

const BERLIN = (() => {
  try {
    return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  } catch { return null; }
})();
/** L'heure de Berlin d'un instant : { datum: "YYYY-MM-DD", zeit: "HH:mm" } (changement d'heure compris). */
export function berlinZeit(ts) {
  const d = new Date(ts);
  if (!BERLIN || Number.isNaN(d.getTime())) return { datum: "", zeit: "" };
  const t = Object.fromEntries(BERLIN.formatToParts(d).map((p) => [p.type, p.value]));
  return { datum: `${t.year}-${t.month}-${t.day}`, zeit: `${t.hour}:${t.minute}` };
}

/** Marge de relecture (C1, audit) : après une reconnexion, l'hôte relit le Verlauf depuis le dernier regard MOINS 2 min ;
 *  les ids déjà montrés (`gesehen`) écartent les doublons. */
export const MARGE_MINUTEN = 2;
/** L'heure « von » à demander au Verlauf : dernier regard moins la marge (ISO), ou null (première fois : l'hôte lit le jour). */
export function vonFuer(letzterBlick) {
  const t = typeof letzterBlick === "string" && letzterBlick ? Date.parse(letzterBlick) : NaN;
  return Number.isFinite(t) ? new Date(t - MARGE_MINUTEN * 60000).toISOString() : null;
}

/** Une entrée du Verlauf → sa ligne de fil, ou { aus: "paie" | "technik" | "glocke" | "demo" }. */
export function filZeile(e, { name = () => "" } = {}) {
  if (!e || typeof e !== "object") return { aus: "technik" };
  if (e.demo) return { aus: "demo" };
  const domaene = textOf(e.domaene).trim().toLowerCase();
  const ref = refObj(e.ref);
  const typ = textOf(ref.typ).toLowerCase();
  if (!domaene || TECHNIK.test(domaene)) return { aus: "technik" };
  if (istPaie(domaene)) return { aus: "paie" };
  if (GLOCKE.test(domaene)) return { aus: "glocke" };
  let aktion = textOf(e.aktion).trim();
  let gebaeude = DOMAENE_GEBAEUDE[domaene] || "sonstiges";
  let geschuetzt = false;
  if (domaene === "antraege" || domaene === "sonstige_antraege" || domaene === "abwesenheit") {
    if (PAIE_ANTRAG.has(typ) || /vorschuss|reklamation|nachmeld/i.test(aktion)) return { aus: "paie" };
    if (domaene === "abwesenheit" || ABWESEND_ANTRAG.has(typ) || /krank|urlaub|abwesen|au_/i.test(aktion)) {
      gebaeude = "woche"; aktion = "abwesend"; geschuetzt = true;   // jamais le type ni le motif (étude §D.9)
    } else {
      gebaeude = "rathaus"; aktion = "Antrag";                       // un Gespräch, un Tausch, un autre Antrag : sans son type
    }
  }
  const objekt = geschuetzt ? "" : OBJEKT_FELDER.map((f) => textOf(ref[f]).trim()).filter(Boolean).join(" · ");
  const dossier = DOSSIER_FELDER.map((f) => textOf(ref[f]).trim()).find(Boolean) || "";
  const { datum, zeit } = berlinZeit(e.ts);
  return {
    id: textOf(e.id) || textOf(e._server && e._server.id), ts: e.ts, datumBerlin: datum, zeitBerlin: zeit,
    gebaeude, gebaeudeName: GEBAEUDE[gebaeude] || "ohne Gebäude", domaene, aktion: aktion.replace(/_/g, " "),
    aktionText: geschuetzt || aktion === "Antrag" ? aktion : aktionWort(aktion),
    objekt, rolle: textOf(e.rolle) || "", rolleText: rolleText(e.rolle), akteur: geschuetzt ? "" : name(textOf(e.akteur).trim()),
    geschuetzt, dossier, anzahl: 1,
  };
}

const zeitWert = (ts) => { const t = new Date(ts).getTime(); return Number.isNaN(t) ? null : t; };

export function lesenFil(quellen = {}, { profil = null, heute = "", selbst = null } = {}) {   // eslint-disable-line no-unused-vars
  const roh = quellen && Array.isArray(quellen.verlauf) ? quellen.verlauf : null;
  if (!roh) return { stand: "nicht gelesen", eintraege: [], gebaeude: {}, anzahl: null, ausgeblendet: null, nichtGemessen: ["verlauf"] };
  // La règle des noms : UNE seule source (namenRegel). Le Verlauf ne porte que le nom d'auteur : il sert d'identifiant.
  const regel = namenRegel(profil, { selbst });
  const name = (a) => { if (!a) return ""; regel.add(a, a); const k = regel.karte(); return (k && k[`mitarbeiter:${a}`]) || ""; };
  const seit = zeitWert(quellen.seit);
  const gesehen = new Set((Array.isArray(quellen.gesehen) ? quellen.gesehen : []).map(String));
  const ausgeblendet = { paie: 0, technik: 0, glocke: 0 };
  const ids = new Set();
  const zeilen = [];
  for (const e of roh) {
    const z = filZeile(e, { name });
    if (z.aus) { if (z.aus === "demo") ausgeblendet.technik += 1; else ausgeblendet[z.aus] += 1; continue; }
    if (!z.id || ids.has(z.id) || gesehen.has(z.id)) continue;   // R35 : relecture avec marge, reconnexion — jamais deux fois
    ids.add(z.id);
    const t = zeitWert(z.ts);
    if (t == null) continue;
    z.nachgereicht = seit != null && t < seit;   // arrivée après le dernier regard, datée d'avant : rattrapée hors ligne
    zeilen.push({ z, t });
  }
  zeilen.sort((a, b) => b.t - a.t || (a.z.id < b.z.id ? -1 : 1));
  // R22 : un incident = une ligne par dossier (même domaine, même action, même dossier) ; la plus récente garde la place.
  const nachDossier = new Map();
  const eintraege = [];
  for (const { z } of zeilen) {
    if (z.dossier) {
      const k = `${z.domaene}|${z.aktion}|${z.dossier}`;
      const erste = nachDossier.get(k);
      if (erste) { erste.anzahl += 1; continue; }
      nachDossier.set(k, z);
    }
    eintraege.push(z);
  }
  const gebaeude = {};
  for (const z of eintraege) gebaeude[z.gebaeude] = (gebaeude[z.gebaeude] || 0) + 1;   // garde:null-ok compteur d'entrées réelles, pas une donnée absente
  return { stand: quellen.abgeschnitten ? "teilweise" : "ok", eintraege, gebaeude, anzahl: eintraege.length, ausgeblendet, nichtGemessen: [] };
}
