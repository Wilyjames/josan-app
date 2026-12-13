// ============================================================
//  t7 · Q5 (13.12.2026) — ligne 339 : « chaque geste dans l'app devient un événement relié aux objets » (concept 13.0).
//  Clé zwilling:q5_t7_1213. PUR, EN LECTURE : aucune écriture neuve.
//
//  Le journal unique des gestes existe déjà : le Verlauf de l'app (lib/verlauf.js, logEreignis — ~1 100 appels dans
//  146 fichiers). Ce qui manquait : relier une entrée au MÊME objet que les faits du Zwilling (zwilling_fakten :
//  objekt_art + objekt_ref, une référence hachée par kurzHash, jamais un nom). Ce module fait ce lien, domaine par
//  domaine, d'après la forme RÉELLE des `ref` (relevé du 13.12 sur les appels de production) :
//    · ln             ref « KW|bloc|jour » (lnKey)                 → ln        kurzHash(clé)  — la référence des faits LN
//    · planung        ref { weekTag|tag, bi|block, d|tag }        → schicht   kurzHash("schicht:" + semaine|bloc|jour)
//    · durchfuehrung  ref { tag (semaine), bi, d }                 → schicht   idem (le nom du ref n'est JAMAIS repris)
//    · projekte       ref { projektId }                            → projekt   kurzHash("projekt:" + id)
//    · dateien        ref { typ: "dokument", id }                  → dokument  kurzHash("dokument:" + id)
//    · fuhrpark       ref = id du véhicule (chaîne)                → fahrzeug  kurzHash("fahrzeug-id:" + id)
//    · unterkunft     ref = id (chaîne)                            → unterkunft kurzHash("unterkunft:" + id)
//  JAMAIS relié (santé, paie, personne — art. 9 DSGVO, « aucune donnée de santé dans la propagation ») : lohn*,
//  personalakte, zeitbefund, antraege, arbeitsunfall, chat, et tout geste dont l'action parle de maladie ou d'accident.
//  Une personne n'est jamais un objet déduit du Verlauf. Ce qui sort : { objekt_art, objekt_ref, domaene, aktion, ts }
//  — ni akteur, ni details, ni grund, ni vorher/nachher.
// ============================================================
import { kurzHash } from "../../zwillingZustand/assistenten.js";

export const NIE_VERKNUEPFT = Object.freeze(["lohn", "lohnklaerung", "lohnexport", "personalakte", "zeitbefund", "antraege", "abwesenheit",
  "arbeitsunfall", "gesundheit", "chat"]);
const HEIKEL = /krank|\bau\b|arbeitsunfall|unfall|diagnos|gesundheit|lohn|gehalt|personalakte/i;
const str = (x) => (typeof x === "string" || typeof x === "number" ? String(x).trim() : "");
const ok = (s) => s !== "" && s.length <= 200;

function schichtSchluessel(ref) {
  if (!ref || typeof ref !== "object") return "";
  const woche = str(ref.weekTag) || str(ref.woche) || (typeof ref.tag === "string" && /\D/.test(ref.tag) ? str(ref.tag) : "");
  const bi = str(ref.bi !== undefined ? ref.bi : ref.block);
  const d = str(ref.d !== undefined ? ref.d : typeof ref.tag === "number" ? ref.tag : "");
  return woche && /^\d+$/.test(bi) && /^\d+$/.test(d) ? `${woche}|${bi}|${d}` : "";
}

/** L'objet du Zwilling que touche une entrée du Verlauf : { objekt_art, objekt_ref } ou null (pas relié). */
export function gesteZuObjekt(e) {
  if (!e || typeof e !== "object") return null;
  const dom = str(e.domaene).toLowerCase();
  if (!dom || NIE_VERKNUEPFT.includes(dom) || dom.startsWith("lohn")) return null;
  if (HEIKEL.test(str(e.aktion))) return null;
  const ref = e.ref;
  const s = str(ref);
  switch (dom) {
    case "ln": return /^[^|]{1,80}\|\d+\|\d+$/.test(s) ? { objekt_art: "ln", objekt_ref: kurzHash(s) } : null;
    case "planung": case "durchfuehrung": { const k = schichtSchluessel(ref); return k ? { objekt_art: "schicht", objekt_ref: kurzHash(`schicht:${k}`) } : null; }
    case "projekte": { const id = ref && typeof ref === "object" ? str(ref.projektId) : ""; return ok(id) ? { objekt_art: "projekt", objekt_ref: kurzHash(`projekt:${id}`) } : null; }
    case "dateien": { const id = ref && typeof ref === "object" && ref.typ === "dokument" ? str(ref.id) : ""; return ok(id) ? { objekt_art: "dokument", objekt_ref: kurzHash(`dokument:${id}`) } : null; }
    case "fuhrpark": return ok(s) && !s.includes(":") && !/mitarbeiter|abzug|fahrer/i.test(str(e.aktion)) ? { objekt_art: "fahrzeug", objekt_ref: kurzHash(`fahrzeug-id:${s}`) } : null;
    case "unterkunft": return ok(s) && !s.includes(",") ? { objekt_art: "unterkunft", objekt_ref: kurzHash(`unterkunft:${s}`) } : null;
    default: return null;
  }
}

/** L'événement relié, réduit à ce qui peut circuler : ni personne, ni détail, ni motif. */
export function gesteEreignis(e) {
  const o = gesteZuObjekt(e);
  return o ? { ...o, domaene: str(e.domaene).toLowerCase(), aktion: str(e.aktion).slice(0, 80), ts: str(e.ts) || null } : null;
}

/** La trace d'un objet (celui d'un fait du Zwilling) : ses gestes, les plus récents d'abord. */
export function spurFuerObjekt(eintraege, objekt) {
  if (!objekt || !objekt.objekt_art || !objekt.objekt_ref) return [];
  return (Array.isArray(eintraege) ? eintraege : []).map(gesteEreignis)
    .filter((x) => x && x.objekt_art === objekt.objekt_art && x.objekt_ref === objekt.objekt_ref)
    .sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0));
}

/** Combien des gestes lus sont reliés à un objet (mesure honnête de la couverture). */
export function abdeckung(eintraege) {
  const l = Array.isArray(eintraege) ? eintraege : [];
  const n = l.filter((e) => gesteZuObjekt(e)).length;
  return { gesamt: l.length, verknuepft: n, anteil: l.length ? Math.round((n / l.length) * 1000) / 1000 : null };
}
