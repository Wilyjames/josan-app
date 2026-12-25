// ============================================================
//  UN DOSSIER POUR CHAQUE PROBLÈME (JUMEAU-2, 25.12.2026 ; ordre du Chef de 01:48 et 01:56) — Tankbeleg, Leistungsnachweis, Unterkunft, Fahrzeug, Lohn, QM, et toute autre cause de loesen/vertrag.js#URSACHEN.
//  Il arrive déjà résolu (V1) : ses boutons viennent du registre commun, relus par machbarLesen ; celui qui ne peut que dire non n'y est pas. La meilleure solution d'abord, deux autres ensuite.
//  Tous ceux de la même cause ensemble (V3) : gleicheZusammen ; après l'appui, bilanz dit combien c'est fait, combien reste, et pourquoi.
//  Il LIT seulement. L'appui passe par loesen/ausfuehren.js. Contrat du dossier : dossier1225.js ; clé : zwilling:dossier_1225 (celui qui le montre la lit).
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus } from "../dates.js";
import { dossierBeweis, dossierGewaehlt, dossierOeffnen } from "./dossier1225.js";
import { machbarLesen, werJetzt, wissenLesen } from "./loesen/ausfuehren.js";
import { knoepfeFuer } from "./loesen/register.js";
import { dingeRein } from "./loesen/vertrag.js";

export { bilanz } from "./bilanz1225.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), tagVon = (v) => (/^\d{4}-\d\d-\d\d/u.exec(txt(v)) || [""])[0];
/** Autant de chemins dans un dossier : la meilleure et deux autres (V1). */
export const WEGE = 3;
/** Le mot d'une cause quand il y a plusieurs choses et pas de titre reçu. */
const VIELE = Object.freeze({ beleg: "Tankbelege", ln: "Leistungsnachweise", pruefen: "Prüfungen", bett: "offene Betten", aufenthalt: "Aufenthalte", fahrt: "Fahrten", fahrzeug: "Fahrzeuge", lohn: "Lohnfragen", stunden: "fehlende Stunden", abweichung: "Abweichungen", nachweis: "Nachweise", zusage: "Zusagen", uhrzeit: "fehlende Uhrzeiten", rechnung: "Rechnungen", bestand: "Artikel", todo: "Aufgaben" });

/** Ce que la frist lit (bancs : le leur). Chaque lecture rend une Map id → { am, warum }, ou lève : alors le dossier n'a pas de Frist. */
export const FRIST_HAUS = {
  async fahrzeuge() { const l = L((await (await import("../../modules/fuhrpark/repository.js")).fuhrparkRepository.uebersicht()).fahrzeuge); return new Map(l.map((f) => [`fahrzeug:${f.id}`, { am: tagVon(f.tuevBis), warum: "Bis dahin gilt der TÜV" }])); },
  async abweichungen() { const l = L(await (await import("../audit/nichtkonformitaeten.js")).nichtkonformitaetenRepository.liste()); return new Map(l.map((n) => [`abweichung:${n.id}`, { am: L(n.massnahmen).filter((m) => !m.zurueckgezogenAm && !m.gemeldetAm).map((m) => tagVon(m.frist)).filter(Boolean).sort()[0] || "", warum: "Bis dahin muss die Maßnahme fertig sein" }])); },
};
const FRIST = [[/^fahrzeug:/u, "fahrzeuge"], [/^abweichung:/u, "abweichungen"]], SCHICHT = /^(?:schicht|ohnefahrt):/u;   // nur bei einer Schicht ist `tag` sicher der Arbeitstag ; bei einem Schein oder Nachweis kann er sein Ende sein
/** Hier ist die Arbeit schon getan : der Tag ist keine Frist. */
const NACHHER = new Set(["ln", "pruefen", "durch", "stunden", "bericht", "lohn"]);
/** Jusqu'à quand : la première date réelle devant nous. Rien de lu, rien de connu, ou déjà passé : null, et l'écran se tait. */
export async function fristVon(art, dinge, heute, haus = FRIST_HAUS) {
  const l = []; for (const [re, was] of FRIST) { const d = dinge.filter((x) => re.test(x.id)); if (!d.length) continue; try { const m = await haus[was](); for (const x of d) { const f = m.get(x.id); if (f && f.am) l.push(f); } } catch (e) { console.warn("[dossier] Frist", e && e.message); } }
  for (const x of dinge) if (SCHICHT.test(x.id) && tagAus(x) && !NACHHER.has(art)) l.push({ am: tagAus(x), warum: "An dem Tag beginnt die Arbeit" });
  for (const x of dinge) if (x.frist && tagVon(x.frist.am)) l.push(x.frist);   // die Stelle kennt sie selbst : der Gehaltstag beim Lohn-Monat
  return l.filter((f) => f.am >= heute).sort((a, b) => a.am.localeCompare(b.am))[0] || null;
}
/** « Nur bis 27.12.: … » : ce que l'écran écrit d'une frist. */
export const fristSatz = (f) => (f && tagVon(f.am) ? `Zeit bis ${anzeigeTag(tagVon(f.am))}. ${txt(f.warum)}.` : "");

/**
 * { ursache, dinge, titel?, ort?, zurueck?, modus?, vorher? } → DOSSIER (dossier1225.js), ou null : cause inconnue, aucune chose, ou aucun bouton pour ce profil.
 * Rien n'est inventé : une lecture qui tombe laisse les boutons (ils disent leur raison à l'appui) et tait la Frist.
 */
export async function problemDossier({ ursache, dinge: roh, titel = "", ort = "", zurueck = null, modus = "jetzt", vorher = null }, { wer = werJetzt(), haus = FRIST_HAUS } = {}) {
  const dinge = dingeRein(roh); if (!dinge.length || !wer.drole) return null; const jetzt = wer.jetzt || new Date(), still = (p, sonst) => p.catch((e) => { console.warn("[dossier]", e && e.message); return sonst; });
  await still(wissenLesen({ ursache, dinge, wer }), false); const [geht, frist] = await Promise.all([still(machbarLesen({ ursache, dinge, wer }), null), fristVon(ursache, dinge.map((d) => ({ ...d, frist: ((roh || []).find((x) => x && x.id === d.id) || {}).frist })), berlinTag(jetzt), haus)]);
  const k = knoepfeFuer(ursache, dinge, wer, { zeilen: false, geht }).knoepfe; if (!k.length) return null;
  return dossierOeffnen({ art: ursache, titel: txt(titel) || (dinge.length === 1 ? txt(dinge[0].name) : `${dinge.length} ${VIELE[ursache] || "Sachen"}`), ort: txt(ort), dinge: mitTagImNamen(mitTagen(roh, dinge)), modus, zurueck, frist, gelesenAm: jetzt.toISOString(), loesungen: k.slice(0, WEGE).map((x, i) => ({ id: x.id, knopf: x.knopf, wirkung: x.wirkung, beste: i === 0 })) }, vorher);
}
const TAG_ID = /^(?:ln|schicht|durch|ohnefahrt|sakra|ohne-sakra):(\d{4}-\d\d-\d\d):\d+-([0-6])(?:-\d+)?$/u, WOTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagAus = (d) => { if (tagVon(d.tag)) return tagVon(d.tag); const m = TAG_ID.exec(d.id); return m ? berlinTagPlus(m[1], Number(m[2])) : ""; };
/** Dreimal « Testdorf BÜ » untereinander : welcher Tag ? Mehrere Sachen mit demselben Namen nennen ihn ; der Tag steht in ihrer Nummer. */
export function mitTagImNamen(dinge) {
  const n = new Map(); for (const d of dinge) n.set(txt(d.name), (n.get(txt(d.name)) || 0) + 1);
  return dinge.map((d) => { const t = tagAus(d), k = t ? `${t.slice(8)}.${t.slice(5, 7)}.` : ""; return { ...d, ...(t && !d.tag ? { tag: t } : {}), ...(t && txt(d.name) && n.get(txt(d.name)) > 1 && !txt(d.name).includes(k) ? { name: `${txt(d.name)}, ${WOTAG[new Date(`${t}T12:00:00Z`).getUTCDay()]} ${k}` } : {}) }; });
}
/** dingRein jette les heures et la fonction ; le dossier les garde. */
const mitTagen = (roh, dinge) => { const m = new Map(L(roh).filter((d) => typeof d === "object").map((d) => [txt(d.id), d])); return dinge.map((d) => ({ ...(m.get(d.id) || {}), ...d })); };

/** V3 : les dossiers (ou lignes { ursache|art, dinge }) de même cause deviennent un seul paquet, chaque chose une fois. → { ursache, dinge, aus } | null (un seul : rien à réunir) */
export function gleicheZusammen(liste, ursache) {
  const l = L(liste).filter((x) => (x.ursache || x.art) === ursache), m = new Map(); for (const x of l) for (const d of x.dinge ? L(x.dinge) : []) if (d.gewaehlt !== false && !m.has(d.id)) m.set(d.id, d);
  return l.length > 1 && m.size > 1 ? { ursache, dinge: [...m.values()], aus: l.length } : null;
}
/** Le résultat d'un appui entre dans le dossier : « eingetragen », jamais « geprüft ». La relecture (V10) ajoute la suite. */
export function dossierNachDruck(dossier, stand, am = new Date()) { const da = new Set(dossierGewaehlt(dossier).map((d) => d.id)); return dossierBeweis(dossier, L(stand && stand.getan).filter((id) => da.has(id)).map((ding) => ({ ding, stand: "eingetragen", am: am.toISOString(), quelle: "Zwilling" }))); }
