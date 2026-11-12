// ============================================================
//  SMART · CH1 (PLAN-SMART-1112, fenêtre M2-F1) — LA BANDE PARLE LES SEPT
//  DIMENSIONS. (Wortlaut 268, 290 : jumeau, horizons, assistant, mémoire
//  d'expérience, compas, autopilote, bouclier ; concept V5 §2.2.)
//
//  AVANT : la bande « Josan denkt mit » (`beifahrerFuer`, lib/smart/beifahrer.js)
//  parlait surtout Kompass : les autres dimensions n'y entraient que si elles
//  étaient déjà une règle de la file. Zwilling et Assistent ne parlaient jamais.
//
//  APRÈS (interrupteur `smart.band_sieben` sur « ein ») : à la bande de la
//  maison s'ajoutent les phrases des sources que la coque TIENT DÉJÀ, chacune
//  marquée de sa dimension (JosanBand écrit son nom), avec Warum (`ursache`),
//  Erledigen (`aktion.view`) et Später :
//   · Kette     — une chaîne ouverte (`lageQuellenAus(...).ketten`) ;
//   · Zwilling  — une variante enregistrée et pas tranchée (`.varianten`) ;
//   · Assistent — un ordre à Josan qui attend son oui (livre des ordres) ;
//   · Vorschau  — une pièce de la Vorschau dans l'horizon, HORS règle (quand la
//                 coque passe `ablaufVorschau`) ;
//   · Radar     — le score de la dernière Audit-Probe s'il a des trous (CH6) ;
//  Kompass et Erfahrung restent ceux de `beifahrerFuer` (règles, leçons).
//
//  LA RÈGLE DE LA BANDE NE CHANGE PAS : une phrase atterrit sur l'écran où
//  l'on agit (les vues de `DIMENSION_ZIELE`, si le profil les a) ; la bande
//  se tait sur la Lage et la file unique ; trois phrases au plus, le reste
//  dans « weitere ». Aucun nombre dans un texte ; les noms voyagent à côté.
//  Une source absente (`undefined`) ou muette (`null`) ne fait AUCUNE phrase.
//
//  AUS (par défaut) : `bandSieben` rend EXACTEMENT `beifahrerFuer`, et
//  `bandSiebenZahl` EXACTEMENT `josanZahlHier` (bancs : égalité profonde sur
//  les quinze profils et toutes leurs vues).
// ============================================================
import { beifahrerFuer, fremderSatz, BEIFAHRER_GRUND, BEIFAHRER_MAX } from "../../lib/smart/beifahrer.js";
import { josanZahlHier } from "../../lib/smart/tiroir.js";
import { DIMENSION, DIMENSION_ZIELE } from "../../lib/smart/dimensionen.js";
import { ABLAUF_STAND } from "../../lib/vorschauAblauf.js";
import { smartSchalterAn, SMART_SCHALTER } from "./schalter.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les phrases neuves (clés de traduction, sans nombre ni nom). */
export const BAND_SIEBEN_TEXT = Object.freeze({
  KETTE: "Eine Kette läuft und wartet auf ihren nächsten Schritt.",
  KETTE_WARUM: "Die Kette ist weder erledigt noch abgebrochen. Ihr nächster Schritt braucht ein Ja oder eine Handlung.",
  ZWILLING: "Eine Variante ist offen und wartet auf eine Entscheidung.",
  ZWILLING_WARUM: "Die Variante ist im Zwilling erfasst, aber noch nicht entschieden.",
  ASSISTENT: "Ein Auftrag an Josan wartet auf dein Ja.",
  ASSISTENT_WARUM: "Josan hat den Auftrag vorbereitet. Ohne dein Ja passiert nichts.",
  VORSCHAU: "Eine Unterlage läuft im Horizont der Vorschau ab.",
  VORSCHAU_WARUM: "Die Vorschau sieht das Ablaufdatum innerhalb ihres Horizonts, bevor eine Regel der Warteschlange es meldet.",
  RADAR: "Die letzte Audit-Probe hat Lücken.",
  RADAR_WARUM: "Die Audit-Probe hat Punkte gefunden, die nicht belegt sind.",
});

const KETTE_ZU = new Set(["erledigt", "abgebrochen"]);

/** Les vues où une dimension peut parler pour ce profil : ses vues cibles
 *  que le profil a dans son menu. */
function zielAnsichten(dim, erlaubt) {
  const ok = new Set(Array.isArray(erlaubt) ? erlaubt : []);
  return (DIMENSION_ZIELE[dim] || []).filter((v) => ok.has(v));
}

function neuerSatz(dim, schluessel, id, namen, view) {
  return fremderSatz({
    id: `band7|${dim}|${txt(id)}`, regel: "", dimension: dim, schwere: "info",
    text: BAND_SIEBEN_TEXT[schluessel], ursache: BAND_SIEBEN_TEXT[`${schluessel}_WARUM`],
    namen: (Array.isArray(namen) ? namen : []).map(txt).filter(Boolean),
    aktion: { view, anker: null },
  });
}

/**
 *  LES PHRASES DES AUTRES DIMENSIONS pour CET écran.
 *  @param view     la vue affichée
 *  @param quellen  { ketten, varianten, auftraege, vorschau, radar } — chacune
 *                  `undefined` (non demandée), `null` (muette) ou lue.
 *  @param erlaubt  les vues du profil
 */
export function siebenSaetze(view, quellen, erlaubt) {
  const v = txt(view);
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const aus = [];
  const hier = (dim) => zielAnsichten(dim, erlaubt).includes(v);

  if (hier(DIMENSION.KETTE) && Array.isArray(q.ketten)) {
    for (const k of q.ketten) {
      if (!k || KETTE_ZU.has(txt(k.stand))) continue;
      aus.push(neuerSatz(DIMENSION.KETTE, "KETTE", k.id, [k.titel || k.name || k.art || k.typ], v));
    }
  }
  if (hier(DIMENSION.ZWILLING) && Array.isArray(q.varianten)) {
    for (const x of q.varianten) {
      if (!x || txt(x.status) !== "erfasst") continue;
      aus.push(neuerSatz(DIMENSION.ZWILLING, "ZWILLING", `${txt(x.projektId)}|${txt(x.id)}`, [x.name || x.titel], v));
    }
  }
  if (hier(DIMENSION.ASSISTENT) && Array.isArray(q.auftraege)) {
    for (const a of q.auftraege) {
      if (!a || txt(a.stand) !== "offen") continue;
      aus.push(neuerSatz(DIMENSION.ASSISTENT, "ASSISTENT", a.id, [a.titel || a.satz], v));
    }
  }
  if (hier(DIMENSION.VORSCHAU) && q.vorschau && Array.isArray(q.vorschau.dossiers)) {
    for (const d of q.vorschau.dossiers) {
      const st = d && d.stueck;
      if (!st || txt(st.stand) !== ABLAUF_STAND.GUELTIG || !st.befristet) continue;
      aus.push(neuerSatz(DIMENSION.VORSCHAU, "VORSCHAU", `${txt(d.person && (d.person.maId || d.person.name))}|${txt(st.name)}`,
        [d.person && d.person.name, st.name], v));
    }
  }
  if (hier(DIMENSION.RADAR) && q.radar && typeof q.radar === "object" && Number(q.radar.luecken) > 0) {
    aus.push(neuerSatz(DIMENSION.RADAR, "RADAR", q.radar.id || "probe", [q.radar.baustelle], v));
  }
  return aus;
}

/**
 *  LA BANDE À SEPT VOIX. Même signature que `beifahrerFuer`, plus
 *  `opt.quellen` (voir `siebenSaetze`).
 */
export function bandSieben(profil, view, welt, opt = {}) {
  const basis = beifahrerFuer(profil, view, welt, opt);
  if (!smartSchalterAn(SMART_SCHALTER.BAND_SIEBEN)) return basis;
  if (!basis.gelesen || basis.grund === BEIFAHRER_GRUND.KOMPASS_HIER) return basis;
  const o = opt && typeof opt === "object" ? opt : {};
  const gesehen = new Set(basis.saetze.map((s) => s.id));
  const neu = siebenSaetze(view, o.quellen, o.erlaubt).filter((s) => !gesehen.has(s.id));
  if (!neu.length) return basis;
  const alle = [...basis.saetze, ...neu];
  const saetze = alle.slice(0, BEIFAHRER_MAX);
  return {
    ...basis,
    grund: null,
    saetze,
    weitere: (basis.weitere || 0) + (alle.length - saetze.length),
  };
}

/** La pastille du tiroir sur la bande à sept voix (`josanZahlHier` sous AUS). */
export function bandSiebenZahl(profil, view, welt, opt = {}) {
  const alt = josanZahlHier(profil, view, welt, opt);
  if (!smartSchalterAn(SMART_SCHALTER.BAND_SIEBEN)) return alt;
  const b = bandSieben(profil, view, welt, opt);
  if (!b.gelesen || b.grund === BEIFAHRER_GRUND.KOMPASS_HIER) return alt;
  const dringend = b.saetze.filter((s) => s && s.schwere === "rot").length;
  return { gelesen: true, zahl: b.saetze.length + (b.weitere || 0), dringend, anderswo: b.anderswo || 0, beifahrer: b };
}

/** Les sept marques, pour les bancs et la mesure (CH14). */
export const SIEBEN = Object.freeze(Object.values(DIMENSION));
