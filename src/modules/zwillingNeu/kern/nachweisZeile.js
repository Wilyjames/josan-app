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
/** La ligne ne nomme aucune pièce (« Nachweis fehlt ») : le nom est caché à ce profil, ou inconnu. Deux telles lignes pour la même personne sont mot pour mot les mêmes. */
export const ohneNamen = (kurz) => [...Object.values(LAUFEND), ...Object.values(PFLICHT)].some((l) => l[1] === kurz);
/** La phrase entière d'un Pflicht-Nachweis qui ne « manque » pas : il est là, mais ne vaut pas. */
const PFLICHT_SATZ = Object.freeze({ ab: "Ein Pflicht-Nachweis ist vor dem Einsatz abgelaufen", bald: "Ein Pflicht-Nachweis läuft vor dem Einsatz ab", pruefung: "Ein Pflicht-Nachweis ist vor dem Einsatz nicht geprüft", abgelehnt: "Ein Pflicht-Nachweis ist abgelehnt", teilweise: "Ein Pflicht-Nachweis reicht für den Einsatz nicht", konflikt: "Ein Pflicht-Nachweis ist widersprüchlich" });
/** L'état d'un Nachweis, un seul mot : fehlt, unbekannt, ab, bald, pruefung, abgelehnt, teilweise, konflikt. */
export function nachweisZustand(regel, stand, frist, heute) {
  if (regel === "nachweis_laeuft_ab") return LAUFEND[stand] ? stand : frist && frist < heute ? "ab" : "bald";
  return stand === "abgelaufen" ? (nochGueltig(frist, heute) ? "bald" : "ab") : PFLICHT[stand] ? stand : "fehlt";
}

/** @returns { objekte, was, folge, mehr } — `objekte` : ce que ce profil peut lire ; `was` null : le mot de la règle ; `mehr` : pour un seul fait { kurz, wer, dokument } (`wer` : la personne, à côté du jour) */
export function nachweisZeile(f, regel, profil, { heute, frist, n }) {
  const roh = s((Array.isArray(f.objekte) ? f.objekte : [])[0]), person = s(f.person), dok = roh && roh !== person ? nameVon(roh, profil) : "", stand = s(f.stand), laufend = regel === "nachweis_laeuft_ab";
  const z = nachweisZustand(regel, stand, frist, heute), l = laufend || z === "ab" || z === "bald" ? LAUFEND[z] : PFLICHT[z], eins = n < 2 && !!(dok || person);
  return { objekte: [dok].filter(Boolean), was: n < 2 ? (laufend ? l[2] : PFLICHT_SATZ[z] || null) : null, folge: laufend && stand === "fehlt" ? "Die Person hat ihn am Schichttag nicht. Gesperrt ist sie nur, wenn die Sperre dafür eingeschaltet ist." : null,
    mehr: !eins ? {} : { kurz: dok && dok !== EIN ? `${l[0]}: ${dok}` : l[1], ...(person ? { wer: person } : {}), ...(laufend || !dok ? {} : { dokument: dok }) } };
}
/** A6, 25.12.2026 : à une personne il manque souvent plusieurs papiers. Le cas « Abgelaufen: Erste Hilfe » prenait le premier fait de cette personne (son Aufenthaltstitel), et « Neues Datum eintragen »
 *  écrivait alors un autre papier. Le fait du même document d'abord ; un fait dont le nom est connu et autre n'est jamais celui du cas. Nom caché ou inconnu d'un côté : comme avant. */
const papierName = (x) => { const m = /^(?:Abgelaufen|Ungültig): (.+)$/.exec(s(x.titel)) || /: (.+?) (?:fehlt|ist abgelaufen)$/.exec(s(x.titel)); return m && m[1] !== EIN && m[1] !== "Medizinischer Nachweis" ? m[1].toLowerCase() : ""; };
export function papierVorn(l, x) {
  const dok = /^dokument:(.+)$/.exec(s(x.objekt)), nr = dok ? `|madokument|${dok[1].toLowerCase()}` : null, eigen = nr ? l.filter((e) => e.ids.some((i) => s(i).toLowerCase().endsWith(nr))) : [], name = papierName(x);
  return eigen.length ? eigen : l.filter((e) => { const p = s(e.papier).toLowerCase(); return !name || !p || p === EIN.toLowerCase() || p === "medizinischer nachweis" || p === name; });
}
/** Un cas berechnet (« Abgelaufen: X », « Ort: X fehlt ») dit la pièce, pas la personne : la même ligne. Le nom est déjà gardé (rechner.js). */
export function nachweisFall(x, regel) {
  // « und 2 mehr » : seulement qui a le même Nachweis sur la même Baustelle ; les autres ont leur propre ligne, et le bouton ne vaut pas pour elles (A6, 25.12.)
  const person = s(x.person), l = Array.isArray(x.personen) ? x.personen.filter(Boolean) : [], ich = l.find((p) => s(p.name) === person), mehr = ich ? l.filter((p) => s(p.nachweis) === s(ich.nachweis) && s(p.baustelle) === s(ich.baustelle)).length - 1 : 0; if (!istNachweis(regel) || !person) return {};
  const t = s(x.titel), a = /^(?:Abgelaufen|Ungültig): .+$/.exec(t), b = /: (.+?) (fehlt|ist abgelaufen)$/.exec(t);
  return { wer: `${person}${mehr > 0 ? ` und ${mehr} mehr` : ""}`, ...(!a && b ? { kurz: `${b[2] === "fehlt" ? "Fehlt" : "Abgelaufen"}: ${b[1]}` } : {}) };
}
