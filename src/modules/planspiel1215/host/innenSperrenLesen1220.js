// ============================================================
//  P-INNEN-WOCHE-BAU L4 · 20.12.2026 — LES SPERREN DE L'INTÉRIEUR « WOCHENPLAN » (clé fix:planspiel_innen_sperren_1220, AUS).
//  Ordre n°102 (COORD2) : relevé INNEN-BRANCHEMENT-1220 — `innen.js#innenQuellen` passait `sperren: null`, l'intérieur
//  Wochenplan disait « Sperren: nicht gelesen ».
//  Ici : UNE lecture de la clé state:antraege par sGetStand (la lecture que la porte du planning fait déjà :
//  einsatzsteuerung/planSenden.js#abwesenheitsLeser), rien d'autre. La règle est celle de la porte
//  (einsatzsteuerung/logic.js#planungsKontext) : typ urlaub | krank | abwesend ET abwesenheitInKraft (genehmigt, pas archivé) ;
//  l'identifiant d'abord (mitarbeiterId | maId), le nom seulement s'il est porté par UN SEUL Mitarbeiter (idVonNameEindeutig).
//  · SORTIE : [{ maId, datum }] — RIEN d'autre. Jamais le typ (Urlaub / Krank = un motif), jamais grund, art, fileId, notiz,
//    ni le nom. L'écran ne dit que « Abwesend ».
//  · Les jours sont bornés aux semaines du Wochenplan reçues (aucune expansion hors plan).
//  · Lecture qui échoue, valeur absente ou illisible → null → « Sperren: nicht gelesen » (jamais 0). Une liste vide LUE = 0 réel.
//  · Aucune écriture, aucune paie (aucun module lohn importé), aucun dépôt importé.
//  AUS : rien n'est lu, le modèle et la vue sont ceux d'hier, à l'octet.
// ============================================================
import { abwesenheitInKraft } from "../../abwesenheit/regeln.js";
import { idVonNameEindeutig } from "../lesen/innen/_schichten.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { darfInnen, isoTag } from "../lesen/innen/_innen.js";

export const SPERREN_LESEN_SCHALTER = "fix:planspiel_innen_sperren_1220";
export const SPERREN_KEY = "state:antraege";   // la clé lue par abwesenheitsLeser, littérale : ce module n'importe pas planSenden.js
export const SPERREN_WORT = "Abwesend";
const TYPEN = new Set(["urlaub", "krank", "abwesend"]);
const WOCHENPLAN_ANSICHTEN = ["plan"];   // lesen/innen/wochenplan.js#ANSICHTEN

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => String(v == null ? "" : v).trim();
const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");

/** La clé, lue comme toutes les autres (read_from) : seul « an » allume ; illisible = AUS. */
export function sperrenLesenAn(an) {
  try { return typeof an === "function" && an(SPERREN_LESEN_SCHALTER) === true; } catch { return false; }
}

/** Les jours (ISO) des semaines du Wochenplan reçues. */
function planTage(weeks) {
  const s = new Set();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    const g = istObj(w) ? kwGrenzen(isoTag(w.monday)) : null;
    if (g) for (const t of g.tage) s.add(t);
  }
  return s;
}

/** PUR : la valeur brute de state:antraege → [{ maId, datum }] (jours des semaines du plan), ou null (« nicht gelesen »). */
export function sperrenAufbereiten(roh, { weeks = null, mitarbeiter = null } = {}) {
  if (!Array.isArray(roh)) return null;
  const tage = [...planTage(weeks)].sort();
  const idVonName = idVonNameEindeutig(mitarbeiter);
  const aus = [], schon = new Set();
  for (const a of roh) {
    if (!istObj(a) || !TYPEN.has(a.typ) || !abwesenheitInKraft(a)) continue;
    const maId = txt(a.mitarbeiterId || a.maId) || idVonName.get(norm(a.name)) || null;
    const von = isoTag(a.von); const bis = isoTag(a.bis) || von;
    if (!maId || !von || !bis) continue;
    for (const t of tage) {
      if (t < von || t > bis) continue;
      const k = `${maId}|${t}`;
      if (schon.has(k)) continue;
      schon.add(k);
      aus.push({ maId, datum: t });
    }
  }
  return aus;
}

/** La lecture : `lesen()` rend { wert, gefallen } (sGetStand) ; échec → null. Rien n'est écrit. */
export async function sperrenNurLesen(lesen, kontext = {}) {
  try {
    const r = await lesen();
    if (!istObj(r) || r.gefallen) return null;
    return sperrenAufbereiten(r.wert, kontext);
  } catch { return null; }
}

const standardLesen = () => import("../../../lib/storage.js").then((m) => m.sGetStand(SPERREN_KEY, null));

/** Ces deux domaines lisent `schichten[].abwesend` (fahrgemeinschaft.js, unterkunft.js) : sans la lecture, un absent y restait « Fahrer ». */
const SCHICHT_DOMAENEN = new Set(["fahrgemeinschaft", "unterkunft"]);
const schichtenMitAbwesend = (schichten, sperren) => {
  const weg = new Set(sperren.map((s) => `${s.maId}|${s.datum}`));
  return schichten.map((s) => (istObj(s) && txt(s.ma) ? { ...s, abwesend: weg.has(`${txt(s.ma)}|${isoTag(s.datum)}`) } : s));
};

/** L'hôte : pour le domaine « wochenplan », clé AN et vue « plan » permise → quellen.sperren lue. Sinon l'objet reçu tel quel. */
export async function innenSperren1220(domaene, quellen, { an, rechte = null, lesen = standardLesen } = {}) {
  const nurSchichten = SCHICHT_DOMAENEN.has(domaene);
  if ((domaene !== "wochenplan" && !nurSchichten) || !sperrenLesenAn(an) || !istObj(quellen) || Array.isArray(quellen.sperren)) return quellen;
  if (!darfInnen(rechte, WOCHENPLAN_ANSICHTEN) || (nurSchichten && !Array.isArray(quellen.schichten))) return quellen;
  const sperren = await sperrenNurLesen(lesen, { weeks: quellen.weeks, mitarbeiter: quellen.mitarbeiter });
  if (!sperren) return quellen;
  return nurSchichten ? { ...quellen, schichten: schichtenMitAbwesend(quellen.schichten, sperren) } : { ...quellen, sperren };
}

const datumLang = (iso) => { const s = isoTag(iso); return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "—"; };

/** Le modèle, clé AN : chaque Sperre ne dit que « Abwesend » (date TT.MM.JJJJ) ; le compte d'une Schicht s'appelle « abwesend », les liens « abwesend » / « eingeteilt_abwesend ».
 *  Le drapeau `sperrenWort` dit à la vue d'écrire « Abwesend ». AUS (ou un autre domaine) : le modèle tel quel. */
export function sperrenModell1220(domaene, modell, { an } = {}) {
  if (domaene !== "wochenplan" || !sperrenLesenAn(an) || !istObj(modell) || !Array.isArray(modell.objekte)) return modell;
  const objekte = modell.objekte.map((o) => {
    if (!istObj(o)) return o;
    if (o.art === "sperre") {
      const tag = istObj(o.werte) ? o.werte.tag : null;
      return { ...o, titel: `${SPERREN_WORT} am ${datumLang(tag)}`, zustand: "abwesend", zustandText: SPERREN_WORT };
    }
    if (o.art === "schicht" && istObj(o.werte) && "gesperrt" in o.werte) {
      const { gesperrt, ...rest } = o.werte;
      return { ...o, werte: { ...rest, abwesend: gesperrt } };
    }
    return o;
  });
  const LINK = { gesperrt: "abwesend", eingeteilt_gesperrt: "eingeteilt_abwesend" };
  const links = Array.isArray(modell.links) ? modell.links.map((l) => (istObj(l) && LINK[l.art] ? { ...l, art: LINK[l.art] } : l)) : modell.links;
  const nichtGelesen = Array.isArray(modell.nichtGelesen) ? modell.nichtGelesen.map((n) => (istObj(n) && n.id === "sperren" ? { ...n, text: `${SPERREN_WORT}: nicht gelesen.` } : n)) : modell.nichtGelesen;
  return { ...modell, objekte, links, nichtGelesen, sperrenWort: SPERREN_WORT };
}
