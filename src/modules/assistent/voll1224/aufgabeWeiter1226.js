// WILY · EINE AUFGABE WEITERGEBEN (A1, 26.12.2026) — « Häng die Aufgabe „Vertrag prüfen“ um auf Eva ». Bisher : « kann ich nicht in einem Schritt ». Die Tür der Koordination kann es (todoSpeichern) und meldet es der neuen Abteilung.
// Titel, Frist, Verlauf und Dateien bleiben ; nur wer sie macht, ändert sich. Gleiches Recht wie beim Zuweisen (darfAufgabeZuweisen).
import { txt, klein, nein, abteilungIm } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { dieSache } from "./koord.js"; import { aufgabeAnPerson } from "./aufgabePerson.js"; import { schreiben } from "./rsLesen.js";

const repo = async () => (await import("../../koordination/repository.js")).koordinationRepository, L = () => import("../../koordination/logic.js"), NICHT = "Die Aufgaben sind nicht gelesen. Es wird nichts geändert.";
/** Erledigt und noch nicht geprüft ist kein Endzustand, aber niemand muss sie noch machen. */
const fertig = (t, ende) => ende(t) || ["erledigt", "geprueft"].includes(t.status);
export const WEITER_FORM = /^(?:⇢g:aufgabe_weiter )?Übertrag die Aufgabe (.+) an (.+?)[.!]*$/u;
/** Der freie Satz → die Form der Karte, sonst null. Ein Doppelpunkt ist eine neue Aufgabe. */
export function weiterSatz(s) {
  if (/:\s|\?\s*$/u.test(s)) return null; const V = "(?:häng|heng|übertrag|leit|reich|schieb|gib|geb|überlass|übergib)\\p{L}*", F = "(?:(?:mal|ma|bitte|mir)\\s+)*", N = "(?:die|den|de|meine|unsere)\\s+aufgabe\\s+(?:(?:mit|wegen)\\s+(?:de[mnr]\\s+)?|mitm\\s+|namens\\s+)?";
  const m = new RegExp(`^(?:bitte\\s+)?${V}\\s+${F}${N}(.{2,120}?)\\s+(?:um\\s+|weiter\\s+|rüber\\s+|ab\\s+)?(?:an|auf|zu)\\s+(?:(?:die|den|das|de|der|dem)\\s+)?([\\p{L}-]+(?:\\s+[\\p{L}-]+){0,2}?)(?:\\s+(?:um|weiter|rüber|ab|umhängen|übertragen))?[\\s.!]*$`, "iu").exec(txt(s));
  if (!m || /^(?:morgen|heute|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|nächste\p{L}*|kommende\p{L}*|später|erledigt|fertig|mich|papier\p{L}*)(?!\p{L})/iu.test(m[2])) return null; return `Übertrag die Aufgabe ${txt(m[1])} an ${txt(m[2])}`;
}
const bei = (t) => [txt(t.besitzerName), DROLE_LABEL[t.besitzerRolle] || ""].filter(Boolean).join(", ") || "niemand", traeger = (t) => [t.besitzerRolle, t.besitzerId, t.besitzerName].map((x) => txt(x)).join("|");
async function lesen(o) {
  const m = WEITER_FORM.exec(txt(o.satz)); if (!m) return { halt: "Zum Beispiel: Übertrag die Aufgabe „Vertrag prüfen“ an die Verwaltung" }; const { darfAufgabeZuweisen, istEndzustand, fristPflichtFuerAuftrag } = await L(); if (!darfAufgabeZuweisen(o.kontext.drole)) return { halt: "Dein Profil schlägt Aufgaben vor, es gibt keine weiter." };
  const todos = await o.lesen.todos(o.kontext.drole); if (!todos) return { halt: NICHT }; const offen = todos.filter((t) => t && !fertig(t, istEndzustand)), w = dieSache(m[1], offen, (t) => t.titel, { was: "Aufgabe", welche: "Welche Aufgabe", bsp: `Übertrag die Aufgabe „Vertrag prüfen“ an ${m[2]}` }); if (!w.eins) return w; const t = w.eins, zeilen = [["Aufgabe", txt(t.titel)], ["Bisher bei", bei(t)]];
  const kopf = `Weise ${m[2]} eine Aufgabe zu`; let an = abteilungIm(`Weise der ${m[2]} eine Aufgabe zu`) || abteilungIm(kopf); const p = an ? null : await aufgabeAnPerson(kopf, txt(t.titel), o); if (p && p.halt) return { ...p, zeilen }; if (p) an = p.rolle; if (!an) return { halt: `Wen meinst du mit „${m[2]}“? Nenn bitte eine Abteilung oder eine Person aus dem Büro.`, zeilen };
  const neu = { besitzerRolle: an, besitzerId: (p && p.person.kontoId) || null, besitzerName: (p && p.person.name) || "" }; if (t.besitzerRolle === an && (p ? klein(t.besitzerName) === klein(p.person.name) : !txt(t.besitzerName))) return { halt: "Die Aufgabe ist schon dort.", zeilen };
  const geber = t.zugewiesenVon || o.kontext.drole; if (!t.deadline && fristPflichtFuerAuftrag({ quelle: "zugewiesen", zugewiesenVon: geber, besitzerRolle: an })) return { halt: `Eine zugewiesene Aufgabe braucht einen Termin. Sag zuerst zum Beispiel: Verschieb die Aufgabe „${txt(t.titel)}“ auf Freitag`, zeilen };
  return { zeilen: [...zeilen, ["Neu bei", bei(neu)], ["Bis", t.deadline ? anzeigeTag(berlinTag(new Date(t.deadline))) : "ohne Frist"]], offen: t.besitzerRolle !== an ? [`${DROLE_LABEL[an]} bekommt eine Meldung.`] : [], schritt: { porte: "aufgabeWeiter1226", args: { id: t.id, neu, geber, war: { traeger: traeger(t), besitzerRolle: t.besitzerRolle || null, besitzerId: t.besitzerId || null, besitzerName: t.besitzerName || "", quelle: t.quelle || "selbst", zugewiesenVon: t.zugewiesenVon || null, status: t.status || "offen" }, profil: o.kontext.drole }, text: `Die Aufgabe an ${(p && p.person.name) || DROLE_LABEL[an]} geben` } };
}
export const AUFGABEWEITER_GESTEN = Object.freeze([{ id: "aufgabe_weiter", titel: "Aufgabe weitergeben", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: WEITER_FORM, passt: (s) => txt(s).length < 300, lesen }]);

const holen = async (id, profil) => { const R = await repo(), s = await R.uebersicht({ drole: profil }); if (!s || s.leseFehler) return { zu: nein("nicht_gelesen", NICHT) }; const t = (s.todos || []).find((x) => x && x.id === id); return t ? { R, t } : { zu: nein("weg", "Diese Aufgabe gibt es nicht mehr.") }; }, WARTET = ["offen", "zugewiesen", "in_arbeit"];
const ANDERS = "Die Aufgabe wurde inzwischen geändert. Es wird nichts überschrieben.";
export const aufgabeWeiterTueren = () => ({
  aufgabeWeiter1226: async ({ id, neu, geber, war, profil } = {}) => {
    const { darfAufgabeZuweisen, istEndzustand } = await L(); if (!darfAufgabeZuweisen(profil)) return nein("kein_recht", "Dein Profil darf das nicht ändern."); const { R, t, zu } = await holen(id, profil); if (zu) return zu; if (fertig(t, istEndzustand) || traeger(t) !== war.traeger) return nein("geaendert", ANDERS);
    return schreiben(async () => { const r = await R.todoSpeichern({ id, ...neu, quelle: "zugewiesen", zugewiesenVon: geber, ...(WARTET.includes(t.status) ? { status: neu.besitzerName ? "zugewiesen" : "offen" } : {}) }); return { ok: true, id, hinweis: r && r.glockeFehler ? "Die Aufgabe ist weitergegeben, aber die Abteilung ist noch nicht benachrichtigt." : null }; });
  },
  aufgabeWeiter1226Zurueck: async ({ id, neu, war, profil } = {}) => {
    const { R, t, zu } = await holen(id, profil); if (zu) return zu; if (traeger(t) !== traeger(neu) || !["offen", "zugewiesen", war.status].includes(t.status)) return nein("geaendert", ANDERS); const { besitzerRolle, besitzerId, besitzerName, quelle, zugewiesenVon, status } = war;
    return schreiben(async () => { await R.todoSpeichern({ id, besitzerRolle, besitzerId, besitzerName, quelle, zugewiesenVon, status }); return { ok: true }; });
  },
});
