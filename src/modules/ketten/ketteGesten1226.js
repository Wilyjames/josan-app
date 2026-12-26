// SMART · KETTE (JUMEAU-2, 26.12.2026, clé smart:kette_klar_1226) — les gestes d'une ligne de la carte « Ketten », par les portes qui existent :
//  « Erledigt » (ma tâche, avec retour), « Aufgabe neu geben » (elle a été effacée ou stornée : la chaîne attendrait pour toujours), « Erinnern » (une cloche chez qui bloque).
//  Le oui d'une étape passe par la main de l'app (KetteJa). Rien n'est jugé ici : chaque porte relit le droit et l'état.
import { aufgabenKette, definitionVon, kettenRepository } from "../../lib/ketten/repository.js";
import { schrittVon } from "../../lib/ketten/kette.js";
import { ketteAufgabeMelden, ketteErinnern } from "../../lib/ketten/ketteGlocken1226.js";
import { koordinationRepository } from "../koordination/repository.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const KUNDE = "kundeninformation", GRUND = "Rückgängig in der Lage";
const nein = (e) => ({ ok: false, text: fehlerKlartext(e) || String((e && e.message) || "Das hat nicht geklappt.") });

/** Ma tâche est faite : la porte des tâches, avec le bild d'avant pour le retour. */
export async function aufgabeErledigt({ id, wer, rolle }) {
  try {
    const { bild } = await koordinationRepository.mitRueckweg({ liste: "todos", id, tuer: "todoStatus", args: [{ id, status: "erledigt", wer, rolle }] });
    return { ok: true, text: "Erledigt. Die Kette geht weiter.", zurueck: bild ? () => koordinationRepository.zurueckstellen({ liste: "todos", id, bild, wer, grund: GRUND }) : null };
  } catch (e) { return nein(e); }
}

const FAHRT = "fahrgemeinschaft";
const TITEL = Object.freeze({ unterkunft_fahrt: "Unterkunft für den Ersatz prüfen", [FAHRT]: "Fahrgemeinschaft für den Ersatz prüfen", kundeninformation: "Kunden über den Personalwechsel informieren" });

/** La tâche d'une étape faite a disparu : la même, sous le même numéro, chez le même service. Les autres tâches de l'étape ne sont pas touchées. */
export async function aufgabeNeuGeben({ ketteId, schritt, aufgabe, wer }) {
  try {
    const k = await kettenRepository.holen(ketteId); if (!k || k.abgebrochen) return { ok: false, text: "Diese Kette läuft nicht mehr." };
    const d = schrittVon(definitionVon(k.kette, k.kontext), schritt), ak = aufgabenKette(k.kette), fahrt = String(aufgabe).endsWith(`:${FAHRT}`); if (!d) return { ok: false, text: "Diesen Schritt gibt es nicht mehr." };
    const { todos, leseFehler } = await koordinationRepository.uebersicht(); if (leseFehler) return { ok: false, text: "Die Aufgaben sind gerade nicht lesbar. Es wird nichts geändert." };
    const alt = todos.find((t) => t && t.id === aufgabe) || null, x = k.kontext || {};
    const t = await koordinationRepository.todoSpeichern({ ...(alt || {}), id: aufgabe, titel: (alt && alt.titel) || (fahrt ? TITEL[FAHRT] : (ak && ak.titel[schritt]) || TITEL[schritt]), besitzerRolle: (alt && alt.besitzerRolle) || (fahrt ? FAHRT : d.traeger), prioritaet: (alt && alt.prioritaet) || "wichtig",
      status: "offen", quelle: "auto_vorschlag", gesetztVon: wer || null, baustelle: String(x.baustelle || "").trim() || null, sid: String(x.sid || "").trim() || null, refTabelle: "ketten", refId: k.id });
    if (!t || !t.id) return { ok: false, text: "Die Aufgabe wurde nicht gespeichert." };
    await ketteAufgabeMelden(k, t);
    return { ok: true, text: "Die Aufgabe ist wieder da.", zurueck: alt ? () => koordinationRepository.todoSpeichern({ ...alt }) : () => koordinationRepository.todoLoeschen(t.id, GRUND, { eigene: true }) };
  } catch (e) { return nein(e); }
}

/** « Muss der Kunde informiert werden? » — Nein : la question est tranchée, aucune tâche. (Ja : la main de l'app, KetteJa.) */
export async function kundeNein({ ketteId, wer, rolle }) {
  try {
    const wo = { ketteId, von: wer, drole: rolle }, f = await kettenRepository.freigeben({ ...wo, schritte: [KUNDE] });
    if (f.refus || !((f.gegeben || []).length || (f.schon || []).length)) return { ok: false, text: (f.refus && f.refus.text) || "Dein Profil darf diesen Schritt nicht freigeben." };
    const r = await kettenRepository.schrittAusfuehren({ ...wo, schritt: KUNDE, kundenregelGeprueft: true, kundeNein: true, ...(await wocheDer(ketteId)) });
    if (r.refus || r.art !== "erledigt") return { ok: false, text: (r.refus && r.refus.text) || (r.fehler && r.fehler.text) || "Der Schritt ging nicht." };
    return { ok: true, text: "Der Kunde wird nicht informiert.", zurueck: async () => { const z = await kettenRepository.schrittZurueckziehen({ ...wo, schritt: KUNDE, grund: GRUND }); if (z.refus || z.art !== "zurueckgezogen") throw new Error((z.refus && z.refus.text) || "Der Schritt ging nicht zurück."); } };
  } catch (e) { return nein(e); }
}
/** La semaine de l'Ersatz, relue : l'étape vérifie que le plan n'a pas changé depuis le oui. */
async function wocheDer(ketteId) {
  const k = await kettenRepository.holen(ketteId), tag = k && k.kontext && k.kontext.weekTag; if (!tag) return {};
  const woche = await (await import("../../data/repositories/planung.js")).planungRepository.readWeek(tag, { basis: false }); return woche ? { woche } : {};
}

/** La Schicht est passée : la chaîne se ferme, son motif est inscrit. Ce qui est fait reste fait ; pas de retour (la ligne le dit avant le oui). */
export async function schliessen({ ketteId, wer, rolle }) {
  try { const r = await kettenRepository.abbrechen({ ketteId, grund: "Die Schicht ist vorbei", von: wer, drole: rolle }); return r.refus ? { ok: false, text: r.refus.text || "Dein Profil darf diese Kette nicht schließen." } : { ok: true, text: "Die Kette ist geschlossen." }; } catch (e) { return nein(e); }
}

/** « Erinnern » : la cloche de la chose elle-même revient en haut chez qui bloque ; elle s'éteint avec la chose. */
export async function erinnern(zeile) {
  const n = await ketteErinnern(zeile).catch((e) => { console.warn("[kette] Erinnerung", e); return 0; });
  return n ? { ok: true, text: "Erinnerung gesendet." } : { ok: false, text: "Die Erinnerung ging nicht raus." };
}
