// ============================================================
//  TAGESBERICHT · F1 « Saisie éclair » — LA LOGIQUE PURE (fiche TB.2 FICHE 3, clé `tagesbericht:schnell`).
//
//  Aucune dépendance à React, au réseau, au stockage ni à l'horloge : « heute » est TOUJOURS passé par l'appelant.
//  La règle de la fiche : PROPOSER ≠ ÉCRIRE. Rien ici n'écrit : ces fonctions disent ce qu'on peut PROPOSER (le
//  Geplant du dernier rapport, le statut « wie zuletzt », le prochain jour ouvert) et COMMENT ajouter un Punkt à un
//  champ sans jamais l'écraser. C'est l'écran qui écrit, et seulement sur un tap.
//
//  EXPORTS
//  · letzterGeplantTag(bericht, datum, themaIds, { tage = 14 }) → { datum, geplant:{[thema_id]: text} } | null
//      le DERNIER jour d < datum (au plus `tage` jours avant) où une tâche d'AUJOURD'HUI (themaIds) a un Geplant
//      non vide. Jamais l'Erledigt, le Zielbezug, le statut ni l'heure de ce jour ; une tâche absente aujourd'hui :
//      rien. Kompakt : un jour dont le Geplant DU JOUR (`t.geplant`, tagesbericht_tage.geplant) est non vide compte aussi,
//      et le rend dans `tag` : { datum, geplant, tag } (sans Geplant du jour — clé AUS — : la forme d'hier).
//  · punkteAus(text) → [{ text, zeile, liste }] : un Punkt = un élément de liste (`- `, `1. `, `[ ] `) ou, sans liste,
//      le texte entier ; `[x] ` (déjà coché) ignoré. Avec une liste, un paragraphe hors liste est un Punkt à lui seul.
//      `zeile` = ce qui s'ajoute au champ (« - » + texte pour un élément de liste, le texte sinon).
//  · anhaengen(alt, neu) → le texte si le champ est vide, sinon `alt + "\n" + neu` : JAMAIS d'écrasement.
//  · schonDrin(feld, punkt) → bool : le texte du Punkt (reinText, normalisé) est déjà dans le champ.
//  · zuletztStatus(bericht, datum, { tage = 14 }) → la clé de statut du dernier jour d < datum qui en a un, ou "".
//  · themenStand(entwurf, themaIds) → { x, n } : n tâches du jour, x celles qui ont un texte.
//  · naechsterOffen(bericht, datum, heute, { von, bis, tage = 14 }) → "YYYY-MM-DD" | null : le plus ancien jour du
//      Soll des `tage` derniers jours (≤ heute), autre que `datum`, encore offen — dans la période lue [von, bis].
//  · kurzDatum(iso) → "Fr 20.11." · STATUS_PUECKE · STATUS_OHNE_ZEIT
//  Paie : aucun lien (ni lohn/, ni abwesenheit/, ni zeitbefund/).
// ============================================================
import { STATUS_OHNE_BERICHT } from "./konstanten.js";
import { reinText, istLeer } from "./textFormat.js";
import { sollTage, tagErfasst } from "./logic.js";
import { berlinTagPlus, DAYS_S } from "../../lib/dates.js";

/** Les puces fixes, dans l'ordre de l'annexe v7 (positions stables) ; le reste passe par « Mehr … ». */
export const STATUS_PUECKE = Object.freeze(["buero", "homeoffice", "aussendienst", "urlaub"]);
/** Les statuts sans heure de travail (= logic.js) : jamais de « Wie immer ». */
export const STATUS_OHNE_ZEIT = Object.freeze([...STATUS_OHNE_BERICHT, "feiertag"]);

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const istTag = (x) => ISO.test(String(x || ""));
const s = (t) => (t == null ? "" : String(t));
const tageVon = (bericht) => (bericht && Array.isArray(bericht.tage) ? bericht.tage : []).filter((t) => t && istTag(t.datum));
const LISTE = /^([ \t]{0,3})(?:(-)|(\d{1,4})\.|\[( |x|X)\])[ \t]+/;

export function letzterGeplantTag(bericht, datum, themaIds, { tage = 14 } = {}) {
  if (!istTag(datum)) return null;
  const ab = berlinTagPlus(datum, -Math.max(1, Number(tage) || 14));
  const ids = new Set(Array.isArray(themaIds) ? themaIds : []);
  if (!ids.size) return null;
  const kandidaten = tageVon(bericht).filter((t) => t.datum < datum && t.datum >= ab).sort((a, b) => (a.datum < b.datum ? 1 : -1));
  for (const t of kandidaten) {
    const geplant = {};
    for (const e of Array.isArray(t.eintraege) ? t.eintraege : []) {
      if (!e || !ids.has(e.thema_id) || istLeer(s(e.geplant))) continue;
      geplant[e.thema_id] = s(e.geplant);
    }
    const tag = istLeer(s(t.geplant)) ? "" : s(t.geplant);   // Kompakt : le Geplant du jour
    if (tag) return { datum: t.datum, geplant, tag };
    if (Object.keys(geplant).length) return { datum: t.datum, geplant };
  }
  return null;
}

export function punkteAus(text) {
  const t = s(text).replace(/\r\n?/g, "\n");
  if (istLeer(t)) return [];
  const zeilen = t.split("\n");
  if (!zeilen.some((z) => LISTE.test(z))) return [{ text: t.trim(), zeile: t.trim(), liste: false }];
  const raus = [];
  let absatz = [];
  const absatzEnde = () => {
    const a = absatz.join("\n").trim();
    if (a && !istLeer(a)) raus.push({ text: a, zeile: a, liste: false });
    absatz = [];
  };
  for (const z of zeilen) {
    const m = LISTE.exec(z);
    if (!m) { if (z.trim() === "") absatzEnde(); else absatz.push(z); continue; }
    absatzEnde();
    if (m[4] && m[4] !== " ") continue;                         // [x] : déjà fait, jamais proposé
    let inhalt = z.slice(m[0].length).trim();
    const kasten = /^\[( |x|X)\][ \t]+/.exec(inhalt);           // « - [x] … » / « - [ ] … » : la case dans la puce
    if (kasten) { if (kasten[1] !== " ") continue; inhalt = inhalt.slice(kasten[0].length).trim(); }
    if (inhalt && !istLeer(inhalt)) raus.push({ text: inhalt, zeile: "- " + inhalt, liste: true });
  }
  absatzEnde();
  return raus;
}

export function anhaengen(alt, neu) {
  const a = s(alt), n = s(neu);
  if (!n) return a;
  if (a.trim() === "") return n;
  return a.endsWith("\n") ? a + n : a + "\n" + n;
}

/** Le texte nu, sans préfixe de liste, blancs réduits, en minuscules — une ligne par ligne du texte. */
const normZeilen = (t) => reinText(s(t)).split("\n")
  .map((z) => z.replace(LISTE, "").replace(/\s+/g, " ").trim().toLowerCase()).filter(Boolean);

export function schonDrin(feld, punkt) {
  const pz = normZeilen(punkt && typeof punkt === "object" ? punkt.text : punkt);
  if (!pz.length) return false;
  const zeilen = normZeilen(feld);
  // une ligne : la même ligne dans le champ ; un Punkt de plusieurs lignes : ses lignes, à la suite, dans le champ
  return pz.length === 1 ? zeilen.includes(pz[0]) : (" " + zeilen.join(" ") + " ").includes(" " + pz.join(" ") + " ");
}

export function zuletztStatus(bericht, datum, { tage = 14 } = {}) {
  if (!istTag(datum)) return "";
  const ab = berlinTagPlus(datum, -Math.max(1, Number(tage) || 14));
  const t = tageVon(bericht).filter((x) => x.datum < datum && x.datum >= ab && x.status).sort((a, b) => (a.datum < b.datum ? 1 : -1))[0];
  return t ? String(t.status) : "";
}

export function themenStand(entwurf, themaIds) {
  const ids = Array.isArray(themaIds) ? themaIds : [];
  const e = (entwurf && entwurf.eintraege) || {};
  const x = ids.filter((id) => { const z = e[id]; return !!z && ["erledigt", "geplant", "zielbezug"].some((k) => !istLeer(s(z[k]))); }).length;
  return { x, n: ids.length };
}

export function naechsterOffen(bericht, datum, heute, { von = null, bis = null, tage = 14 } = {}) {
  if (!istTag(heute)) return null;
  let a = berlinTagPlus(heute, -(Math.max(1, Number(tage) || 14) - 1));
  let b = heute;
  if (istTag(von) && von > a) a = von;
  if (istTag(bis) && bis < b) b = bis;
  if (a > b) return null;
  const alle = tageVon(bericht);
  const soll = sollTage(a, b, { heute, zuordnungen: bericht && Array.isArray(bericht.zuordnungen) ? bericht.zuordnungen : null, tage: alle });
  for (const d of soll) {
    if (d === datum) continue;
    if (!tagErfasst(alle.find((t) => t.datum === d) || null)) return d;
  }
  return null;
}

/** "2026-11-20" → "Fr 20.11." (le jour de la semaine abrégé de la maison, lib/dates DAYS_S). */
export function kurzDatum(iso) {
  const m = ISO.exec(String(iso || ""));
  if (!m) return String(iso || "");
  const wt = (new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7;
  return DAYS_S[wt] + " " + m[3] + "." + m[2] + ".";
}

/** "2026-11-20" → "20.11." */
export const tagMonat = (iso) => { const m = ISO.exec(String(iso || "")); return m ? m[3] + "." + m[2] + "." : String(iso || ""); };
