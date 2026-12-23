// ZWILLING NEU — un Nachweis qui manque ou s'arrête, en une ligne : la personne, le document, ce qu'il a (MA-RECETTE, 23.12. : quatre lignes identiques, sans personne ni
// document, « läuft ab » sur la ligne et « liegt nicht vor » dans « Warum »). L'état vient du fait (`stand`), jamais deviné. PUR.
// Le nom d'une pièce médicale : seulement avec le droit de l'app (./nachweisName.js) ; les autres pièces restent nommées.
import { darfMedizin, geheim, MARKE, NACHWEIS_REGELN } from "./nachweisName.js";
import { nochGueltig } from "./nachweisWort.js";

const s = (x) => String(x ?? "").trim();
export const istNachweis = (regel) => NACHWEIS_REGELN.includes(regel);
/** Avec le droit, le nom ; la marque du fait partagé dit seulement que la pièce est médicale. Sans le droit, un nom médical ou inconnu devient « Ein Nachweis ». */
const nameVon = (name, profil) => (geheim(name) && !darfMedizin(profil) ? "Ein Nachweis" : name === MARKE ? "Medizinischer Nachweis" : name);
/** Ce qu'a le Nachweis → [devant son nom, la ligne sans nom, la phrase de la feuille]. L'état d'abord : au téléphone la fin d'un long nom est coupée, « fehlt » ne doit pas l'être. */
const LAUFEND = Object.freeze({ fehlt: ["Fehlt", "Nachweis fehlt", "Ein Nachweis fehlt vor einer geplanten Schicht"], unbekannt: ["Gültigkeit unbekannt", "Nachweis: Gültigkeit unbekannt", "Ob ein Nachweis die geplanten Schichten deckt, ist nicht bekannt"], ab: ["Abgelaufen", "Nachweis abgelaufen", "Ein Nachweis ist abgelaufen, eine Schicht ist geplant"], bald: ["Läuft ab", "Nachweis läuft ab", null] });
const PFLICHT = Object.freeze({ fehlt: ["Fehlt", "Nachweis fehlt"], abgelaufen: ["Abgelaufen", "Nachweis abgelaufen"], pruefung: ["Nicht geprüft", "Nachweis nicht geprüft"], abgelehnt: ["Abgelehnt", "Nachweis abgelehnt"], teilweise: ["Reicht nicht", "Nachweis reicht nicht"], konflikt: ["Widerspruch", "Nachweis widersprüchlich"] });
const EIN = "Ein Nachweis";
/** Toutes ces lignes disent qu'une pièce manque : le mot de la ligne réunie. */
export const allesFehlt = (teile) => teile.every((t) => /^(?:Fehlt: |Nachweis fehlt$)/.test(s(t.kurz)));

/** @returns { objekte, was, folge, mehr } — `objekte` : ce que ce profil peut lire ; `was` null : le mot de la règle ; `mehr` : pour un seul fait { kurz, wer, dokument } (`wer` : la personne, à côté du jour) */
export function nachweisZeile(f, regel, profil, { heute, frist, n }) {
  const roh = s((Array.isArray(f.objekte) ? f.objekte : [])[0]), person = s(f.person), dok = roh && roh !== person ? nameVon(roh, profil) : "", stand = s(f.stand), laufend = regel === "nachweis_laeuft_ab";
  const l = laufend ? LAUFEND[stand] || (frist && frist < heute ? LAUFEND.ab : LAUFEND.bald) : stand === "abgelaufen" && nochGueltig(frist, heute) ? LAUFEND.bald : PFLICHT[stand] || PFLICHT.fehlt, eins = n < 2 && !!(dok || person);
  return { objekte: [dok].filter(Boolean), was: laufend && n < 2 ? l[2] : null, folge: laufend && stand === "fehlt" ? "Die Person hat ihn am Schichttag nicht. Gesperrt ist sie nur, wenn die Sperre dafür eingeschaltet ist." : null,
    mehr: !eins ? {} : { kurz: dok && dok !== EIN ? `${l[0]}: ${dok}` : l[1], ...(person ? { wer: person } : {}), ...(laufend || !dok ? {} : { dokument: dok }) } };
}
/** Un cas berechnet (« Abgelaufen: X », « Ort: X fehlt ») dit la pièce, pas la personne : la même ligne. Le nom est déjà gardé (rechner.js). */
export function nachweisFall(x, regel) {
  const person = s(x.person), mehr = (Array.isArray(x.personen) ? x.personen.length : 0) - 1; if (!istNachweis(regel) || !person) return {};
  const t = s(x.titel), a = /^(?:Abgelaufen|Ungültig): .+$/.exec(t), b = /: (.+?) (fehlt|ist abgelaufen)$/.exec(t);
  return { wer: `${person}${mehr > 0 ? ` und ${mehr} mehr` : ""}`, ...(!a && b ? { kurz: `${b[2] === "fehlt" ? "Fehlt" : "Abgelaufen"}: ${b[1]}` } : {}) };
}
