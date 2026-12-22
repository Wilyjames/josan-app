// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION, lot 2 — LES CHAÎNES DE L'APP DANS LA VILLE (tableau de recette, ligne 5.6). PUR.
//  Les chaînes, leurs étapes et leurs porteurs viennent de src/lib/ketten : KETTE_KOMPASS_DEFINITIONEN (les mêmes objets que
//  KETTEN_DEFINITIONEN) ; les mots des étapes de src/modules/ketten/wortlaut.js ; « qui la chaîne attend maintenant » de
//  ketteWartetAuf (ketteKompass.js). Ici s'ajoutent seulement la place dans la ville et le nom court de chaque chaîne.
//  Les suites à fonctions (`funktion_folge`) ne sont pas de ces chaînes : elles ont leur propre place dans « Was läuft? ».
//  Jamais un nom de personne : d'un dossier, seule la Baustelle se lit.
// ============================================================
import { KETTE_KOMPASS_DEFINITIONEN, ketteWartetAuf } from "../../../../../lib/ketten/ketteKompass.js";
import { schrittStand } from "../../../../../lib/ketten/kette.js";
import { SCHRITT_WORT } from "../../../../ketten/wortlaut.js";
import { PROFIL_NAME } from "./orte.js";

/** Le lieu où la chaîne commence, et son nom. */
export const KETTE_ORT = Object.freeze({
  abwesenheit: ["g2", "Ersatz für eine Schicht"], ersatz_schichten: ["g2", "Ersatz für mehrere Schichten"], neuer_auftrag: ["g1", "Neuer Auftrag"], baustellenende: ["g4", "Baustelle endet"],
  aufnahme: ["bed.person_regel", "Neue Person kommt"], erneuerung_nachweis: ["bed.person_regel", "Nachweis läuft ab"], erneuerung_tuev: ["bed.fahrzeug", "TÜV läuft ab"],
  erneuerung_fuehrerschein: ["bed.fahrt", "Führerschein läuft ab"], erneuerung_material: ["bed.material", "Material muss zurück"], audit_probe: ["prof.qm", "Audit-Probe"],
});
const txt = (x) => String(x == null ? "" : x).trim();
/** Les profils qui portent une étape ; [] = celui qui a ouvert la chaîne. */
const traegerVon = (s) => [...new Set([s.traeger, ...(s.mitTraeger || [])].map(txt).filter(Boolean))];
const schritteVon = (def) => [...def.schritte].sort((a, b) => a.nr - b.nr).map((s) => ({ code: s.code, nr: s.nr, text: SCHRITT_WORT[s.label] || s.code, wer: traegerVon(s) }));

export const KETTEN = Object.freeze(Object.values(KETTE_KOMPASS_DEFINITIONEN).map((def) => { const [ort, titel] = KETTE_ORT[def.code] || ["zw.tuerme", def.code]; return Object.freeze({ code: def.code, titel, ort, schritte: schritteVon(def) }); }));

const werText = (wer) => (wer.length ? wer.map((p) => PROFIL_NAME[p] || p).join(", ") : null);

/** Les arrêts de la chaîne sur la carte, dans l'ordre ; les étapes qui se suivent au même endroit n'en font qu'un. */
export function halte(k, hatOrt = () => true) {
  const H = [{ orte: [k.ort], nr: [] }];
  for (const s of k.schritte) {
    const w = s.wer.map((p) => `prof.${p}`).filter(hatOrt), orte = w.length ? w : [k.eroeffner && hatOrt(`prof.${k.eroeffner}`) ? `prof.${k.eroeffner}` : k.ort], z = H[H.length - 1];
    if (z.orte.join() === orte.join()) z.nr.push(s.nr); else H.push({ orte, nr: [s.nr] });
  }
  return H;
}
const nrText = (l) => (l.length > 1 ? `${l[0]}–${l[l.length - 1]}` : String(l[0]));
/** Les traits : d'arrêt en arrêt, numérotés. `jetzt` (n° de l'étape qui attend) : elle est en or, le reste en retrait. */
export function kettenLinien(k, hatOrt = () => true) {
  const H = halte(k, hatOrt), L = [];
  for (let i = 1; i < H.length; i += 1) {
    const dran = k.jetzt == null || H[i].nr.includes(k.jetzt);
    H[i].orte.forEach((nach, j) => { if (H[i - 1].orte[0] !== nach) L.push({ von: H[i - 1].orte[0], nach, art: dran ? "handelt" : "stoerung", text: j ? "" : nrText(H[i].nr), leise: !dran }); });
  }
  return L;
}

/** L'identifiant de l'app porte parfois le nom de la personne (repository.js, ketteId) : dans la page, seulement une empreinte. */
export const kurzId = (id) => { let h = 5381, g = 52711; for (const c of txt(id)) { const n = c.codePointAt(0); h = (h * 33 + n) >>> 0; g = (g * 31 + n) >>> 0; } return `${h.toString(36)}${g.toString(36)}`; };
/** Un dossier attend-il encore quelqu'un, et qui ? → null (fini, interrompu, pas une de ces chaînes) | la ligne à montrer. */
export function laufend(k, { def = KETTE_KOMPASS_DEFINITIONEN[txt(k && k.kette)], todos = null, beobachtet = null } = {}) {
  if (!k || !txt(k.id) || !def || k.abgebrochen || !KETTE_ORT[txt(k.kette)]) return null;
  const w = ketteWartetAuf(def, k, { todos, beobachtet }); if (!w) return null;
  const [ort, titel] = KETTE_ORT[def.code], schritte = schritteVon(def).map((s) => ({ ...s, stand: s.nr < w.nr ? "fertig" : s.nr === w.nr ? "jetzt" : "danach" }));
  const s = schritte.find((x) => x.nr === w.nr), eroeffner = txt(k.eroeffnetRolle) || null;
  const wer = w.art === "freigabe" ? (eroeffner ? [eroeffner] : []) : s.wer.length ? s.wer : w.wer ? [w.wer] : [];
  const st = schrittStand(k, w.schritt);
  return { id: kurzId(k.id), code: def.code, titel, ort, wo: txt(k.kontext && k.kontext.baustelle), eroeffner, schritte, jetzt: w.nr, von: schritte.length, text: s.text, wer, werText: s.code === "bestaetigung_anfordern" && w.art === "antwort" ? "den Ersatz" : werText(wer),
    art: w.art, ungelesen: w.ungelesen === true, hakt: !!st && (st.stand === "blockiert" || st.stand === "fehlgeschlagen"), seit: w.seit || null };
}

const ALLE = new Set(["chefin", "master", "teamleiter", "einsatzleiter"]);   // ceux que la matrice laisse conduire une chaîne (roles.js, « kette »)
/** @param roh { ketten: [...], todos, beobachtet: {id: {...}}, defs: {id: def} } | null (pas lu)
 *  → null (nicht gelesen) | [laufend] ; un autre profil ne voit que les chaînes dont une étape est à lui. */
export function kettenBilden(roh, { profil = null, L = null } = {}) {
  if (!roh || !Array.isArray(roh.ketten) || !L || !L.gelesen || !L.darf || L.darf.plan !== true) return null;
  return roh.ketten.map((k) => laufend(k, { todos: roh.todos, beobachtet: (roh.beobachtet || {})[k && k.id] || null, ...((roh.defs || {})[k && k.id] ? { def: roh.defs[k.id] } : {}) })).filter(Boolean)
    .filter((k) => ALLE.has(profil) || k.wer.includes(profil) || k.schritte.some((s) => s.wer.includes(profil)))
    .sort((a, b) => b.hakt - a.hakt || String(a.seit || "").localeCompare(String(b.seit || "")) || a.id.localeCompare(b.id));
}

/** Entre deux lectures : une chaîne qui s'ouvre, une étape qui passe au suivant, une chaîne finie ou interrompue. `ende` (lesen.js) dit lequel des deux ;
 *  un dossier qui a disparu n'est ni l'un ni l'autre : rien n'est annoncé. */
export function kettenPassiert(alt, neu, ende = {}) {
  if (!alt || !neu) return [];
  const A = new Map(alt.map((k) => [k.id, k])), N = new Set(neu.map((k) => k.id));
  return [...neu.filter((k) => !A.has(k.id)).map((k) => ({ art: "neu", k })), ...neu.filter((k) => A.has(k.id) && A.get(k.id).jetzt < k.jetzt).map((k) => ({ art: "weiter", k })),
    ...alt.filter((k) => !N.has(k.id) && ende[k.id]).map((k) => ({ art: ende[k.id], k }))];
}
