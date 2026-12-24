// ============================================================
//  PLANSPIEL 1222 · C2-PLAN-PROFILE (AU-4.2c) — « BEI DIR » : UN SEUL calcul pour l'app du Mitarbeiter.
//  Défaut vu par ABNAHME : « Heute » disait « 3 offen », « Mein digitaler Zwilling » disait « 0 bei dir » et « Nichts zu tun ».
//  Trois sources, une liste : les tâches de Heute (useHeuteAufgaben), ce que SA chaîne attend de lui (zwillingMa/kette.js, am « ma »),
//  les maillons de sa Schicht qui demandent un geste (maHeute/maKette.js). Un même sujet ne compte qu'une fois ; la tâche de Heute
//  gagne (elle porte sa Frist et sa porte). La PREMIÈRE ligne est LA prochaine action, partout la même.
//  Rien n'est lu ici, rien n'est écrit. Les cloches non lues ne sont pas une tâche : leur nombre est déjà sur la cloche.
//  Clé commune planspiel:plan_konzept_1222 ; AUS : aucun magasin rempli, l'app d'hier.
// ============================================================
import { useSyncExternalStore } from "react";
import { schalterAn } from "../../lib/schalterKarte.js"; import { ZWILLING_NEU_SCHALTER } from "../zwillingNeu/kern/schalter.js";

export const EIN_STAND_SCHALTER = "planspiel:plan_konzept_1222";
/** Avec la carte « Mein digitaler Zwilling » de Heute (ma:zwilling_einfach_1213) : c'est elle qui monte le lecteur de sa chaîne.
 *  Z1 (23.12) : zwilling:nach_planspiel_1223 l'allume aussi, sinon Heute et la page du Mitarbeiter diraient deux nombres. */
export function einStandAn(an = schalterAn) { try { return (an(EIN_STAND_SCHALTER) === true || an(ZWILLING_NEU_SCHALTER) === true) && an("ma:zwilling_einfach_1213") === true; } catch { return false; } }

/** Le sujet d'une tâche de Heute (son id). */
export function themaAufgabe(id) {
  const m = /^(psa|praesenz|einweisung)-/.exec(String(id || ""));
  return m ? m[1] : String(id || "").replace(/-ein$/, "");
}
/** Le sujet d'un fil de sa chaîne ; null = pas une tâche. */
export function themaFaden(f) {
  const id = String((f && f.id) || "");
  if (/^schicht(-neu)?:/.test(id)) return "bestaetigen";
  if (/^ln(-anfrage)?:/.test(id)) return "ln";
  if (/^dok:/.test(id)) return "unterschreiben";
  if (id === "psa") return "psa";
  if (/^kf:/.test(id)) return f.titel === "Rückzahlung" ? "rueckzahlung" : "tankbeleg";
  if (/^tausch:/.test(id)) return "ersatz";
  if (/^ist:/.test(id)) return "ist";
  if (/^(zeit|antrag|vorschuss):/.test(id)) return /fehlt/.test(f.zustand || "") ? "bescheinigung" : "rueckfrage";
  if (id === "mat-uebergabe") return "uebergabe";
  if (/^netz:/.test(id)) return "ablauf";
  return id === "glocken" ? null : id || null;
}
const WORT = {
  bestaetigen: ["Schicht bestätigen", "Schichten bestätigen", 1], ln: ["Leistungsnachweis offen", "Leistungsnachweise offen", 0],
  unterschreiben: ["Dokument zur Unterschrift", "Dokumente zur Unterschrift", 0], psa: ["PSA & Kleidung bestätigen", "PSA & Kleidung bestätigen", 1],
  tankbeleg: ["Tankbeleg fehlt", "Tankbelege fehlen", 1], rueckzahlung: ["Rückzahlung offen", "Rückzahlungen offen", 1],
  ersatz: ["Antwort für einen Kollegen geben", "Antworten für Kollegen geben", 1], ist: ["Ist-Zeit eintragen", "Ist-Zeiten eintragen", 1],
  bescheinigung: ["Bescheinigung nachreichen", "Bescheinigungen nachreichen", 1], rueckfrage: ["Rückfrage beantworten", "Rückfragen beantworten", 1],
  uebergabe: ["Material-Übergabe annehmen", "Material-Übergabe annehmen", 1], ablauf: ["Ablauf-Schritt erledigen", "Ablauf-Schritte erledigen", 1],
};
const GLIED_THEMA = { dokumente: "nachweise", schicht: "bestaetigen" };
/** Le sujet de l'action que le chemin dans la ville propose (Sakra compris). */
export const themaWeg = (n) => (/Leistungsnachweis/.test(n.verb) ? "ln" : /Teams? melden/.test(n.verb) ? "praesenz" : n.halt === "schicht" ? "bestaetigen" : n.halt === "dokumente" ? "nachweise" : n.halt || "weg");
const haltVon = { bestaetigen: "schicht", unterschreiben: "dokumente", nachweise: "dokumente", unterweisung: "dokumente", fg: "fahrt", tankbeleg: "fahrt", uebergabe: "material" };

/**
 * @param aufgaben  la liste de Heute [{ id, g, verb, zahl, sub, due, tuer }] ; null = pas lue
 * @param faeden    les fils ouverts qui l'attendent, lui ; `oeffnen(ziel)` ouvre l'écran d'un fil
 * @param glieder   les maillons de maKette ; `tueren` { chat, profil, schicht }
 * @param weg       { verb, sub, halt, tuer } : l'action du chemin, seulement si personne d'autre ne porte son sujet
 * @param offen     les sources pas encore lues, en mots ; `laedt` : une lecture court encore
 * @returns { zeilen, anzahl, naechste, bereit, nichtGelesen } — zeilen dans l'ordre où l'on agit
 */
export function beiDirRechnen({ aufgaben = null, gelesen = true, faeden = [], glieder = [], weg = null, tueren = {}, oeffnen = null, laedt = false, nichtGelesen = [] } = {}) {
  const da = new Set(), vorn = [], ohne = [], hinten = [], mitte = (aufgaben || []).filter(Boolean);
  mitte.forEach((z) => da.add(themaAufgabe(z.id)));
  for (const g of glieder || []) {
    const a = g && g.aktion, thema = g && (GLIED_THEMA[g.id] || g.id);
    if (!a || (g.stand !== "gefahr" && g.stand !== "warn")) continue;
    const tuer = a.ziel === "chat" ? tueren.chat || null : tueren.profil ? () => tueren.profil(a.ziel) : null;
    const eilt = g.stand === "gefahr" || !!g.ohneFahrt;   // ohneFahrt (maKette) : aujourd'hui, sans voiture
    const z = { id: `glied-${g.id}`, g: eilt ? 0 : 1, verb: a.verb, sub: a.sub || "", due: g.stand === "gefahr" ? "dringend" : eilt ? "vor der Schicht" : "bitte prüfen", tuer, knopf: a.knopf, halt: g.id };
    const i = mitte.findIndex((x) => themaAufgabe(x.id) === thema);
    if (i >= 0) { if (!eilt) continue; mitte.splice(i, 1); }   // même sujet : le danger remplace la ligne tiède, jamais les deux
    da.add(thema); (g.stand === "gefahr" ? vorn : eilt ? ohne : hinten).push(z);
  }
  vorn.push(...ohne);   // le danger d'abord, puis la voiture qui manque
  const gruppen = new Map();
  for (const f of faeden || []) { if (!f || f.erledigt || f.am !== "ma") continue; const t = themaFaden(f); if (!t || da.has(t)) continue; if (!gruppen.has(t)) gruppen.set(t, []); gruppen.get(t).push(f); }
  for (const [t, l] of gruppen) {
    const w = WORT[t] || [l[0].titel, l[0].titel, 1], f0 = l[0], ziel = f0.geste && f0.geste.ziel;
    da.add(t);
    hinten.push({ id: `faden-${t}`, g: w[2], verb: l.length > 1 ? w[1] : w[0], zahl: l.length > 1 ? l.length : null, sub: f0.detail || "", due: "offen", tuer: ziel && ziel.schicht && tueren.schicht ? () => tueren.schicht(ziel.schicht) : ziel && oeffnen ? () => oeffnen(ziel) : null });
  }
  if (weg && weg.verb && !da.has(themaWeg(weg))) hinten.push({ id: `weg-${themaWeg(weg)}`, g: 1, verb: weg.verb, sub: weg.sub || "", due: "offen", tuer: weg.tuer || null, halt: weg.halt });
  const alle = [...vorn, ...mitte, ...hinten], zeilen = [0, 1, 2].flatMap((g) => alle.filter((z) => (z.g ?? 1) === g));
  const erst = zeilen[0] || null, bereit = Array.isArray(aufgaben) && !!gelesen && !laedt;
  return { zeilen, anzahl: zeilen.length, bereit, nichtGelesen, ...(tueren.schicht ? { schicht: tueren.schicht } : {}), ...(tueren.profil ? { profil: tueren.profil } : {}),   // la porte d'UNE Schicht, pour les autres vues de la feuille
    naechste: bereit && erst ? { ...erst, halt: erst.halt || haltVon[themaAufgabe(erst.id).replace(/^(faden|weg)-/, "")] || null } : null };
}

// ---------------------------------------------------------------- le magasin : Heute le remplit, les deux écrans le lisent
const LEER = Object.freeze({ teile: Object.freeze({}), stand: null, aktiv: false, zeit: null });
let stand = LEER; const horcher = new Set();
const abo = (f) => { horcher.add(f); return () => horcher.delete(f); };
const ohneTuer = (k, v) => (typeof v === "function" ? undefined : v);
const gleich = (a, b) => JSON.stringify(a, ohneTuer) === JSON.stringify(b, ohneTuer);
const setzen = (neu) => { stand = neu; horcher.forEach((f) => f()); };
/** Une source se dépose (« zwilling », « glieder », « weg »). Rien n'est annoncé si rien n'a changé. */
export function teilSetzen(name, wert) { if (!gleich(stand.teile[name], wert)) setzen({ ...stand, teile: { ...stand.teile, [name]: wert } }); }
/** Le résultat de Heute, pour la feuille « Mein digitaler Zwilling ». `person` : jamais la liste d'un autre compte. */
export function standSetzen(person, ergebnis, zeit = new Date()) {
  if (stand.aktiv && stand.person === person && gleich(stand.stand, ergebnis)) { stand.stand = ergebnis; return; }   // mêmes mots : seules les portes se renouvellent
  setzen({ ...stand, person, stand: ergebnis, aktiv: true, zeit });
}
export const standRuht = () => { if (stand.aktiv) setzen({ ...stand, aktiv: false, teile: {} }); };
export const standLeeren = () => setzen(LEER);
export const beiDirStand = () => stand;
export const useBeiDirStand = () => useSyncExternalStore(abo, beiDirStand, beiDirStand);
