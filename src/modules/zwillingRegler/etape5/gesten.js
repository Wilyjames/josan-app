// ============================================================
//  Z1 · ÉTAPE 5 (13.12.2026) — LES GESTES DE LA BANDE ZWILLING, en fonctions pures (clé zwilling:modul_band_1213).
//
//  Tout part de la file de décisions qui existe déjà (entscheidungenFuer : mêmes faits, mêmes droits, même catalogue que
//  le Kompass et la Lage). Rien n'est mesuré ici, rien n'est inventé :
//   · bandStand   — l'état de CET écran pour CE profil : les faits dont l'écran est celui-ci, triés par effet ;
//   · nachEffekt  — le tri par effet : d'abord les heures en jeu QUAND le fait les porte (`stunden`), puis le rang de la
//                   file (départ proche, impact, retard, sévérité) ; jamais une heure estimée à partir de rien ;
//   · warumKette  — « Warum? » : la chaîne des causes que la file connaît déjà (constat, cause, source, déclencheur du
//                   catalogue, premier événement) ; un maillon inconnu n'est pas écrit ;
//   · fadenObjekt — le fil de l'objet (« Verbunden ») : Schicht ou Baustelle seulement — jamais une personne ici, pour que
//                   la bande n'ouvre aucune donnée de paie ni de santé ;
//   · simulatorFuer — « Was wäre wenn? » : le simulateur existant de ce module, si le profil l'atteint.
//  Écran de paie (`schutz: "lohn"`) : seuls le nombre et le libellé des blocages ; aucune personne, aucun objet.
// ============================================================
import { zeitPunkt } from "../../../lib/zeitPunkt1225.js"; import { entscheidungenFuer, entscheidungRang, schirmLaedt, schirmUnterwegs } from "../../../lib/entscheidungen.js";
import { modulFuer } from "./modulKarte.js"; import { gemeinsamerSimulator } from "../q6/simAbsicht.js";   // Z1 · Q6 l.87 (13.12)
import { REGEL_AUSLOESER } from "./regelAusloeser.js"; import { vorbeiZuletzt } from "../../../lib/ausfallVorbei1224.js";   // A1 24.12 : la Schicht d'hier sans Besetzung n'est plus « Zuerst »
import { satzStand } from "../verhalten/register.js";   // fix 5 : « geplant » tant que le comportement n'est pas codé

const SCHWERE_RANG = Object.freeze({ rot: 3, orange: 2, gelb: 1, info: 0 });
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/** Les heures en jeu d'un fait, SEULEMENT s'il les porte (null : inconnu, jamais zéro). */
export function stundenImSpiel(e) {
  const s = zahl(e && e.stunden);
  return s != null && s >= 0 ? s : null;
}

/** Le tri par effet : heures connues d'abord (décroissant), puis le rang de la file, puis l'id (stable). */
export function nachEffekt(liste, jetzt) {
  return (Array.isArray(liste) ? liste : []).map((e) => ({ e, h: stundenImSpiel(e), r: entscheidungRang(e, jetzt) }))
    .sort((a, b) => ((b.h ?? -1) - (a.h ?? -1)) || (b.r - a.r) || String(a.e.id).localeCompare(String(b.e.id)))
    .map((x) => x.e);
}

const technisch = (s) => /\.js\b|\b[a-z]+_[a-z_]+\b|\b[a-z]+[A-Z][A-Za-z0-9]+\b|^Quelle\b|^Regel\b/.test(String(s || ""));
/** Le libellé du catalogue sans le code technique entre parenthèses (« (einweisung_fehlt) ») — la ligne reste intacte. */
export const ohneCode = (s) => String(s || "").replace(/\s*\([^()]*\b[a-z]+_[a-z_<>]+[^()]*\)/g, "").trim();

/** « Warum? » : les maillons connus, du constat au premier événement. */
export function warumKette(e, { schutz = null } = {}) {
  if (!e) return [];
  const k = [];
  k.push({ art: "fakt", text: e.text });
  if (e.ursache && !e.nichtGemessen) k.push({ art: "ursache", text: e.ursache });
  if (e.nichtGemessen) k.push({ art: "ungemessen", text: "Die Quelle hat in diesem Durchlauf nicht geantwortet — nichts wird angenommen." });
  const a = REGEL_AUSLOESER[e.regel];
  if (a && a.ausloeser && !technisch(a.ausloeser)) k.push({ art: "ausloeser", text: a.ausloeser });
  if (a && ohneCode(a.eintrag) && !technisch(ohneCode(a.eintrag))) k.push({ art: "katalog", text: ohneCode(a.eintrag), eig: a.eig });
  if (schutz !== "lohn") {
    const b = e.beleg || {};
    if (b.autor || b.zeit) k.push({ art: "erstes", text: [b.autor, zeitPunkt(b.zeit)].filter(Boolean).join(" · ") });
  }
  return k;
}
const gleich = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Ce que « Warum? » ajoute à la ligne qu'il déplie : le constat y est déjà écrit en titre, et une phrase ne se dit qu'une fois. Rien d'autre à dire : le constat reste. */
export function warumZeilen(k, titel = "") {
  const da = new Set([gleich(titel)].filter(Boolean)), l = (Array.isArray(k) ? k : []).filter((x) => { const t = gleich(x.text); if (x.art === "fakt" && !da.size) da.add(t); if (!t || (da.has(t) && (x.art === "fakt" || !x.zeit))) return false; da.add(t); return true; });
  return l.length ? l : (k || []).slice(0, 1);
}

/** L'objet dont on montre le fil : Schicht (sid) ou Baustelle, selon ce que l'écran permet. Jamais une personne. */
export function fadenObjekt(e, erlaubt = ["schicht", "baustelle"]) {
  if (!e) return null;
  if (erlaubt.includes("schicht") && e.sid) return { art: "schicht", sid: e.sid, name: e.baustelle || "" };
  if (erlaubt.includes("baustelle") && e.baustelle) return { art: "baustelle", name: e.baustelle };
  return null;
}

/** Le simulateur existant de ce module, si le profil l'atteint (sinon null : pas de bouton). */
export function simulatorFuer(view, ansichten) {
  const m = modulFuer(view);
  const s = m && m.simulator;
  return (s && Array.isArray(ansichten) && ansichten.includes(s.view) && s.view !== view ? s : null) || gemeinsamerSimulator(m, view, ansichten);   // Q6 l.87 : sinon le simulateur commun (AUS : null, comme hier)
}

/**
 * L'état de la bande pour (profil, écran). null : pas de bande (écran inconnu ou déjà une vue du Zwilling).
 * → { modul, satz, schutz, faelle (triés par effet), anzahl, ungemessen, stunden (somme des heures CONNUES ou null),
 *     schwere (la pire), beste (le premier), simulator, geplant (la phrase n'est pas encore un comportement codé) }
 * `verhaltenAn` : bancs et scènes (sinon la clé zwilling:modul_verhalten_1213).
 */
export function bandStand({ profil, view, welt, ansichten = [], jetzt = undefined, faelle = undefined, verhaltenAn = undefined, lohn = null } = {}) {
  const m = modulFuer(view);
  if (!m || m.ohneBand) return null;
  let alle;
  try { alle = Array.isArray(faelle) ? faelle : entscheidungenFuer(profil, welt || {}); } catch { alle = []; }
  const hier = vorbeiZuletzt(nachEffekt([...(lohn ? [lohn] : []), ...alle.filter((e) => e && e.ziel === view && !(lohn && !lohn.nichtGemessen && e.regel === lohn.regel))], jetzt), jetzt);   // `lohn` : lohnStand1223.js#lohnFall (clé éteinte : null)
  const gemessen = hier.filter((e) => !e.nichtGemessen);
  const bekannt = gemessen.map(stundenImSpiel).filter((h) => h != null);
  const schwere = gemessen.reduce((w, e) => ((SCHWERE_RANG[e.schwere] ?? 0) > (SCHWERE_RANG[w] ?? -1) ? e.schwere : w), null);
  return {
    modul: m.modul, bereich: m.bereich, satz: m.satz, schutz: m.schutz || null, faden: m.faden,
    faelle: hier, anzahl: gemessen.length, ungemessen: hier.length - gemessen.length,
    ...ladeStand(profil, view, welt, faelle),   // P1 23.12
    stunden: bekannt.length ? bekannt.reduce((a, b) => a + b, 0) : null,
    schwere, beste: gemessen[0] || (lohn && lohn.erst ? lohn : null), simulator: simulatorFuer(view, ansichten),
    geplant: satzStand(view, typeof verhaltenAn === "boolean" ? { an: verhaltenAn } : {}) !== "fait",
  };
}

/** P1 (23.12.2026) : ce que cet écran attend encore — ses sources, ou ses propres points partis vers le serveur et pas revenus. */
function ladeStand(profil, view, welt, faelle) {
  if (Array.isArray(faelle)) return {};
  let u;
  try { u = schirmLaedt(view, welt) ? "unterwegs" : schirmUnterwegs(profil, view, welt || {}); } catch { u = false; }
  return u ? { laedt: true, ...(u === "fehler" ? { ladeFehler: true } : {}) } : {};
}
