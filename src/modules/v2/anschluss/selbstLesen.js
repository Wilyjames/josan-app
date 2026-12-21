// ============================================================
//  V2 · ANSCHLUSS · selbstLesen.js — clé fix:v2_selbst_lesen_1219 (livrée AUS). Fiche : docs/schalter/fix-v2-selbst-lesen-1219.md.
//  Constat (prod a40fa78ada, Administrateur, mobile) : sans Wochenplan ouvert, « Mein digitaler Zwilling » et la Lage
//  disaient toutes les sources « nicht gelesen · Stand nicht gemessen » — la V2 ne lisait QUE ce que le relais du plan
//  avait déposé (appStand.js). AN : la V2 lit ELLE-MÊME, en LECTURE SEULE, par la porte storage EXISTANTE injectée
//  (`lesen(clé, défaut)` = lib/storage.js `sGet`, passée par zusatz.js `v2ZusatzMelden` — la porte que l'app remplit déjà), les sources que l'app range en app_state sans passer par la paie :
//    Stammdaten (app:stammdaten), Verfügbarkeit (state:verf), Abwesenheiten (state:antraege), Qualifikationen (state:qualis) ;
//  et déclenche la lecture des parts déjà connues (zusatz.js : Fuhrpark, Material, Unterkünfte, Verwaltung → MA-Dokumente,
//  Schulungen ; Katalog). Dépôt : appStand.js `appStandSelbstMelden` — JAMAIS dans le plan (`appStand()` reste null).
//  Restent « nicht gelesen », avec leur raison (NICHT_SELBST) : le Wochenplan (lu seulement par la planification de l'app,
//  qui passe par lib/woche.js) et le Vertretungsplan (tagesbericht → woche.js / vertretungQuelle.js).
//  Paie : aucune clé de paie n'est demandée (liste fermée de clés + refus par le nom, `paieSchluessel`) ; des Stammdaten, seuls
//  `mitarbeiter[].{id, name, kuerzel, gesperrteFunktionen}` sont gardés (liste fermée, rien d'imbriqué) ; des Anträge, seules les
//  absences { maId, von, bis, status } (ni art ni grund) — K-REVUE-2 R1/R2.
//  Aucune écriture, aucune notification. Clé AUS (ou concept:v2_echte_daten_1217 AUS) : rien n'est lu, rien n'est déposé.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { appStand, appStandSelbstMelden } from "./appStand.js";
import { v2EchteDatenAn } from "./schalter.js";
import { funktionsCode } from "../../../lib/funktionen.js";   // K-REVUE-2 (a) : le CODE d'une fonction connue (déjà lu par juges/index.js)

export const V2_SELBST_LESEN = "fix:v2_selbst_lesen_1219";
export const v2SelbstLesenAn = () => { try { return schalterAn(V2_SELBST_LESEN) === true; } catch { return false; } };
/** Les deux clés : la lecture autonome n'a de sens que sur les données réelles. */
export const selbstAn = () => v2EchteDatenAn() && v2SelbstLesenAn();

export const SELBST_SCHLUESSEL = Object.freeze({ sd: "app:stammdaten", verf: "state:verf", antraege: "state:antraege", qualis: "state:qualis" });
export const NICHT_SELBST = Object.freeze([
  Object.freeze({ quelle: "Wochenplan", grund: "Nur über die Wochenplanung der App lesbar: bitte die Woche öffnen." }),
  Object.freeze({ quelle: "Vertretungsplan", grund: "Nur über den Tagesbericht der App lesbar." }),
]);
export const NEU_LESEN_MS = 5 * 60 * 1000;

const PAIE = /lohn|gehalt|stundensatz|verg(ue|ü)tung|zuschl(a|ae|ä)g|entgelt|tarif|abrechnung|iban|bank|konto|pf(ae|ä)ndung|steuer|sozialvers/i;
/** Une clé de stockage au nom de paie : jamais demandée (garde de plus ; les clés lues sont une liste fermée). */
export const paieSchluessel = (k) => PAIE.test(String(k == null ? "" : k));
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const text = (v) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

// K-REVUE-2 (R1, R2) : des LISTES FERMÉES de champs AUTORISÉS, l'objet reconstruit champ par champ, RIEN d'imbriqué recopié.
/** Mitarbeiter : ce que lisent anschlussLesen / personenLesen / juges / namenSicht — id, name, kuerzel, gesperrteFunktionen (codes connus). */
export const MA_FELDER = Object.freeze(["id", "name", "kuerzel", "gesperrteFunktionen"]);
/** Antrag : la personne, la période, le statut. Ni art, ni grund, ni typ, ni notiz : `typ` devient la constante neutre « abwesend »
 *  (le juge abwesendAm ne lit que « absent ou non »). Les Anträge qui ne sont pas des absences, ou effacés, ne sont pas gardés. */
export const ANTRAG_FELDER = Object.freeze(["maId", "von", "bis", "status"]);
const ABWESEND_TYPEN = new Set(["urlaub", "krank", "abwesend"]);
/** K-REVUE-2 (b) : les statuts réels d'un Antrag dans l'app (modules/abwesenheit : offen, eingereicht, rueckfrage, genehmigt,
 *  abgelehnt, storniert). Toute autre valeur → "". */
export const ANTRAG_STATUS = Object.freeze(["offen", "eingereicht", "rueckfrage", "genehmigt", "abgelehnt", "storniert"]);
const ISO_TAG = /^\d{4}-\d{2}-\d{2}/;
/** K-REVUE-2 (a) : gesperrteFunktionen (texte libre côté serveur) → les CODES connus seulement (funktionsCode), jamais le texte. */
const codes = (l) => [...new Set(l.map((x) => { try { return typeof x === "string" ? funktionsCode(x) : null; } catch { return null; } }).filter((c) => typeof c === "string" && /^\d{3}$/.test(c)))];

function maOhnePaie(m) {
  if (!objekt(m)) return null;
  const o = {};
  if (text(m.id)) o.id = text(m.id);
  if (text(m.name)) o.name = text(m.name);
  if (text(m.kuerzel)) o.kuerzel = text(m.kuerzel);
  if (Array.isArray(m.gesperrteFunktionen)) o.gesperrteFunktionen = codes(m.gesperrteFunktionen);
  return o.id || o.name ? o : null;
}
/** Les Stammdaten réduites à `mitarbeiter` (liste fermée de champs par personne). Illisibles → null. */
export function sdOhnePaie(sd) {
  if (!objekt(sd) || !Array.isArray(sd.mitarbeiter)) return null;
  return { mitarbeiter: sd.mitarbeiter.map(maOhnePaie).filter(Boolean) };
}
/** Les Anträge réduits aux absences, champs fermés : { maId, von, bis, status, typ: "abwesend" } (+ name SEULEMENT sans id). */
export function antraegeOhneMotiv(l) {
  if (!Array.isArray(l)) return null;
  const aus = [];
  for (const a of l) {
    if (!objekt(a) || a.deletedAt || !ABWESEND_TYPEN.has(a.typ)) continue;
    const von = text(a.von), bis = text(a.bis || a.von);
    if (!ISO_TAG.test(von) || !ISO_TAG.test(bis)) continue;   // K-REVUE-2 (c) : sans date valide, rien
    const o = { maId: text(a.mitarbeiterId || a.maId), von: von.slice(0, 10), bis: bis.slice(0, 10), status: ANTRAG_STATUS.includes(a.status) ? a.status : "", typ: "abwesend" };
    if (!o.maId) { if (!text(a.name)) continue; o.name = text(a.name); }
    aus.push(o);
  }
  return aus;
}

/** Lit par la porte injectée. → { sd, verf, antraege, qualis } (null = non lu). Ne lève jamais, n'écrit rien. */
export async function selbstLesen({ lesen } = {}) {
  const eins = async (k) => {
    if (typeof lesen !== "function" || paieSchluessel(k)) return null;
    try { return await lesen(k, null); } catch { return null; }
  };
  const [sd, verf, antraege, qualis] = await Promise.all([eins(SELBST_SCHLUESSEL.sd), eins(SELBST_SCHLUESSEL.verf), eins(SELBST_SCHLUESSEL.antraege), eins(SELBST_SCHLUESSEL.qualis)]);
  return { sd: sdOhnePaie(sd), verf: objekt(verf) ? verf : null, antraege: antraegeOhneMotiv(antraege), qualis: Array.isArray(qualis) ? qualis : null };
}

let zuletzt = -Infinity;
let laeuft = null;
/** Lit (au plus une fois par NEU_LESEN_MS, sauf `sofort`) et dépose. Clé AUS → false, rien lu. Ne lève jamais. */
export function selbstMelden(lesen, { an = selbstAn, jetzt = () => Date.now(), sofort = false } = {}) {
  try {
    if (!an() || appStand()) return false;   // plan déposé : il fait foi, rien à lire ici
    const t = jetzt();
    if (laeuft || (!sofort && t - zuletzt < NEU_LESEN_MS)) return laeuft || false;
    zuletzt = t;
    laeuft = selbstLesen({ lesen })
      .then((s) => { appStandSelbstMelden(s, { an }); return s; }, () => null)
      .finally(() => { laeuft = null; });
    return laeuft;
  } catch { return false; }
}
/** Bancs seulement. */
export function _selbstLeeren() { zuletzt = -Infinity; laeuft = null; }
