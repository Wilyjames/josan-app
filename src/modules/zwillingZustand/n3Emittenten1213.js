// ============================================================
//  Z1 · N3 « reste Q2 », A5 suite (13.12.2026) — LES ÉCRANS QUI EXISTENT ÉMETTENT LEURS ÉVÉNEMENTS (clé n3:q2_reste_1213).
//  La porte zwilling_ereignis_melden acceptait neuer_auftrag, baustellenende, aufnahme et nachweis_ablauf, mais aucun écran
//  ne les émettait : leur Ablauf (migration 20261213661000) ne pouvait donc pas partir. Ici, quatre émetteurs :
//    · neuer_auftrag   — un projet créé (projekte/repository.js, `anlegen`, après l'écriture) ;
//    · baustellenende  — une Baustelle archivée, le geste de clôture de l'app (BaustellenAdressenPanel, « Archivieren ») ;
//    · aufnahme        — une fiche MA créée (verwaltung/mitarbeiterAnlegen.js, `neuerMitarbeiterMitSpur`) ;
//    · nachweis_ablauf — chaque pièce que la Vorschau des Nachweise montre (VerwaltungBereich, la même lecture).
//  RÈGLES : un appel au RPC existant (ereignisEinmal → zwilling_ereignis_melden), référence HACHÉE (kurzHash : aucun nom,
//  aucune clé de chantier, aucun identifiant de document ne quitte le poste), aucun motif, aucun type de pièce ; une seule
//  émission par objet (le poste ne réémet pas, le serveur est idempotent sur l'id du fait, et le démarrage est tracé une
//  fois). Planänderung reste nommée et n'a pas d'Ablauf. AUS (cette clé, ou zwilling:ein_zustand_1213) : rien n'est bâti,
//  aucun appel. Un émetteur ne fait jamais échouer le geste qui l'appelle : il ne lève pas, il n'est pas attendu.
// ============================================================
import { useEffect } from "react";
import { readFromKarte } from "../../lib/schalterKarte.js";
import { nichtAllesGeladen, planUngelesenAbonnieren } from "../../lib/planUngelesen.js"; import { kurzHash, ereignisEinmal } from "./assistenten.js";   import { projektKette } from "./objektSchluessel1213.js";   // Z1 N3 339 (2) : « projekt:<id> », la clé t7

export const EMIT_SCHALTER = "n3:q2_reste_1213";
export const n3EmitAn = () => { try { return readFromKarte()[EMIT_SCHALTER] === "an"; } catch { return false; } };

/** Les titres fixes (le serveur bâtit les siens : celui-ci n'est qu'une étiquette du poste, jamais un nom). */
export const EMIT_TITEL = Object.freeze({
  neuer_auftrag: "Neuer Auftrag",
  baustellenende: "Baustellenende",
  aufnahme: "Aufnahme",
  nachweis_ablauf: "Nachweis läuft ab",
});

const txt = (v) => String(v == null ? "" : v).trim();
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);

/** Un projet créé → neuer_auftrag (la référence : le hachage de son id). null : rien à émettre. */
export function projektEreignis(p) {
  if (!p || p.schonVorhanden || !txt(p.id)) return null;
  return { art: "neuer_auftrag", objektArt: "projekt", objektRef: kurzHash(projektKette(txt(p.id)) || `projekt|${txt(p.id)}`), titel: EMIT_TITEL.neuer_auftrag };
}

/** Une Baustelle archivée → baustellenende (le hachage de son nom normalisé : le nom ne part pas). */
export function baustelleEreignis(name) {
  const n = txt(name).replace(/\s+/g, " ").toLowerCase();
  if (!n) return null;
  return { art: "baustellenende", objektArt: "baustelle", objektRef: kurzHash(`baustelle|${n}`), titel: EMIT_TITEL.baustellenende };
}

/** Une fiche MA créée → aufnahme (le hachage de son id ; le nom provisoire ne part pas). */
export function ficheEreignis(m) {
  if (!m || !txt(m.id)) return null;
  return { art: "aufnahme", objektArt: "person", objektRef: kurzHash(`person|${txt(m.id)}`), titel: EMIT_TITEL.aufnahme };
}

/** La Vorschau des Nachweise → un nachweis_ablauf par pièce d'une personne connue, avec son échéance (frist = gültig bis).
 *  La référence : le hachage de l'id déterministe du dossier (personne | pièce). Ni nom, ni type de pièce, ni motif. */
export function nachweisEreignisse(vorschau) {
  const liste = vorschau && Array.isArray(vorschau.dossiers) ? vorschau.dossiers : null;
  if (!liste) return null;
  const gesehen = new Set();
  const out = [];
  for (const d of liste) {
    if (!d || !txt(d.id) || !d.person || !txt(d.person.maId) || !d.stueck) continue;
    const ref = kurzHash(`nachweis|${txt(d.id)}`);
    if (gesehen.has(ref)) continue;
    gesehen.add(ref);
    out.push({ art: "nachweis_ablauf", objektArt: "dokument", objektRef: ref, titel: EMIT_TITEL.nachweis_ablauf, frist: tag(d.stueck.gueltigBis) });
  }
  return out;
}

let BANK_RPC = null;
/** Bancs seulement : la porte RPC du poste remplacée par un témoin (null : la vraie). */
export function _n3EmitRpcFuerBank(fn) { BANK_RPC = typeof fn === "function" ? fn : null; }

/** Émet un événement (clé AN). Ne lève jamais ; rend la promesse de ereignisEinmal, ou null. */
export function n3Emittieren(e, opt = {}) {
  const an = opt.n3An || n3EmitAn;
  try {
    if (!e || !an()) return null;
    const { n3An, ...rest } = opt;   // eslint-disable-line no-unused-vars
    return Promise.resolve(ereignisEinmal(e, { ...(BANK_RPC ? { rpc: BANK_RPC } : null), ...rest })).catch(() => null);
  } catch { return null; }
}

/** Crochet de la Vorschau : émet chaque pièce une fois (AUS : rien n'est bâti). */
export function useNachweisEreignisse(vorschau) {
  const an = n3EmitAn();
  const liste = an ? nachweisEreignisse(vorschau) : null;
  const sig = Array.isArray(liste) && liste.length ? JSON.stringify(liste) : "";
  useEffect(() => {
    if (!sig) return undefined;
    const los = () => { for (const e of JSON.parse(sig)) n3Emittieren(e); };
    if (!nichtAllesGeladen()) { los(); return undefined; }
    // A4 24.12 : une lecture tombée, rien ne part ; tout relu depuis 5 s (l'écran a eu le temps de recalculer), la pièce part.
    let uhr = null; const pruefen = () => { clearTimeout(uhr); if (!nichtAllesGeladen()) uhr = setTimeout(los, 5000); }; const ab = planUngelesenAbonnieren(pruefen);
    return () => { clearTimeout(uhr); ab(); };
  }, [sig]);
}
