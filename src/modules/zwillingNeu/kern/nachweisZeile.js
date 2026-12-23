// ZWILLING NEU — un Nachweis qui manque ou s'arrête, en une ligne : la personne, le document, ce qu'il a (MA-RECETTE, 23.12. : quatre lignes identiques, sans personne ni
// document, « läuft ab » sur la ligne et « liegt nicht vor » dans « Warum »). L'état vient du fait (`stand`), jamais deviné. PUR.
// Le nom d'une pièce médicale : seulement avec le droit de l'app (entscheidung/privat.js) ; les autres pièces restent nommées.
import { nachweisName } from "../entscheidung/privat.js";

const s = (x) => String(x ?? "").trim(), NACHWEIS = Object.freeze(["nachweis_laeuft_ab", "pflicht_vor_einsatz"]);
export const istNachweis = (regel) => NACHWEIS.includes(regel);
/** Ce qu'a le Nachweis → [sur la ligne, dans la phrase]. */
const LAUFEND = Object.freeze({ fehlt: ["fehlt", "Ein Nachweis fehlt vor einer geplanten Schicht"], unbekannt: ["Gültigkeit unbekannt", "Ob ein Nachweis die geplanten Schichten deckt, ist nicht bekannt"], ab: ["abgelaufen", "Ein Nachweis ist abgelaufen, eine Schicht ist geplant"], bald: ["läuft ab", null] });
const PFLICHT = Object.freeze({ abgelaufen: "abgelaufen", pruefung: "noch nicht geprüft", abgelehnt: "abgelehnt", teilweise: "deckt nicht alles", konflikt: "widersprüchlich" });

/** @returns { objekte, was, folge, mehr } — `objekte` : ce que ce profil peut lire ; `was` null : le mot de la règle ; `mehr` : { kurz, dokument } pour un seul fait */
export function nachweisZeile(f, regel, profil, { heute, frist, n }) {
  const roh = s((Array.isArray(f.objekte) ? f.objekte : [])[0]), person = s(f.person), dok = roh && roh !== person ? nachweisName(roh, profil) : "", stand = s(f.stand), laufend = regel === "nachweis_laeuft_ab";
  const l = !laufend ? null : LAUFEND[stand] || (frist && frist < heute ? LAUFEND.ab : LAUFEND.bald), hat = l ? l[0] : PFLICHT[stand] || "fehlt";
  const kurz = n > 1 || !(dok || (laufend && person)) ? null : person ? `${person}: ${dok || "Nachweis"}${hat === "Gültigkeit unbekannt" ? "," : ""} ${hat}` : `Nachweis ${hat}: ${dok}`;
  return { objekte: [dok || roh].filter(Boolean), was: l && n < 2 ? l[1] : null, folge: laufend && stand === "fehlt" ? "Die Person hat ihn am Schichttag nicht. Gesperrt ist sie nur, wenn die Sperre dafür eingeschaltet ist." : null, mehr: kurz ? { kurz, ...(laufend || !dok ? {} : { dokument: dok }) } : {} };
}
/** Un cas berechnet (« Abgelaufen: X », « Ort: X fehlt ») dit la pièce, pas la personne : la ligne dit les deux. Le nom est déjà gardé (rechner.js). */
export function nachweisFall(x, regel) {
  const person = s(x.person), leute = Array.isArray(x.personen) ? x.personen.length : 0; if (!istNachweis(regel) || !person || leute > 1) return {};
  const t = s(x.titel), a = /^(Abgelaufen|Ungültig): (.+)$/.exec(t), b = /: (.+?) (fehlt|ist abgelaufen)$/.exec(t);
  return a ? { kurz: `${person}: ${a[2]} ${a[1].toLowerCase()}` } : b ? { kurz: `${person}: ${b[1]} ${b[2].replace("ist ", "")}` } : {};
}
