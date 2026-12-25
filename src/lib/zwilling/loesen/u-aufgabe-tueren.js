// DER ZWILLING LÖST · AUFGABE, DIE TÜREN (JUMEAU-1, 24.12.2026) — die Koordination, wie im Schirm Aufgaben ; für das Qualitätsmanagement ein Hinweis in der Glocke des Dienstes.
import { relaisFeld } from "./relais.js";
import { berlinTag, berlinTagPlus } from "../../dates.js";
import { wortFuer } from "./u-aufgabe.js";
import { DIENST, nichts, uhr } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l : []), koordination = async () => (await import("../../../modules/koordination/repository.js")).koordinationRepository;
const glocke = async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository, RUECK = "Im Zwilling zurückgenommen";
/** « Leistungsnachweis anfordern: Hanau, Fulda und 3 weitere » */
export function titelVon(ursache, namen, n) { const l = [...new Set(L(namen))], k = l.slice(0, 3).join(", "); return `${wortFuer(ursache)}${k ? `: ${k}${l.length > 3 ? ` und ${l.length - 3} weitere` : ""}` : n > 1 ? ` (${n})` : ""}`; }

export const TUEREN = {
  async aufgabeGeben({ dinge, an, ursache, namen, notiz = "", heute = !!notiz }, wer) {
    if (!DIENST[an]) return nichts(dinge, "Dafür gibt es keinen Dienst."); const selbst = an === wer.drole, l = [...new Set(L(namen))];
    const t = await (await koordination()).todoSpeichern({ titel: titelVon(ursache, namen, dinge.length), beschreibung: [notiz, l.length > 3 ? l.slice(0, 60).join("\n") : ""].filter(Boolean).join("\n"), besitzerRolle: an, deadline: berlinTagPlus(berlinTag(wer.jetzt), heute ? 0 : 1), prioritaet: "wichtig", quelle: selbst ? "selbst" : "zugewiesen", ...(selbst ? {} : { zugewiesenVon: wer.drole }), gesetztVon: wer.drole, ...relaisFeld(wer) });
    return { getan: dinge, nicht: [], text: selbst ? `In deinen Aufgaben, ${uhr(wer.jetzt)}` : `Aufgabe an ${DIENST[an]}, ${uhr(wer.jetzt)}${t && t.glockeFehler ? ". Der Dienst ist noch nicht benachrichtigt." : ""}`, zurueck: t && t.id ? { porte: "aufgabeZurueck", args: { id: t.id, dinge } } : null };
  },
  async aufgabeZurueck({ id, dinge }, wer) {
    const repo = await koordination(), s = await repo.uebersicht({ drole: wer.drole }); if (!s || s.leseFehler) return nichts(dinge, "Gerade nicht gelesen. Es wurde nichts geändert.");
    const t = L(s.todos).find((x) => x.id === id); if (!t) return nichts(dinge, "Diese Aufgabe gibt es nicht mehr."); if (!["offen", "zugewiesen"].includes(t.status)) return nichts(dinge, "Diese Aufgabe wird schon bearbeitet.");
    await repo.todoLoeschen(id, RUECK, { rolle: wer.drole, eigene: true }); const { aufgabeZugewiesenId } = await import("../../../modules/notifications/aufgabeZugewiesenId.js"); try { await (await glocke()).zurueckziehen(aufgabeZugewiesenId(id, t.besitzerRolle)); } catch { /* die Aufgabe ist weg ; ihre Meldung führt dann ins Leere, mehr nicht */ } return { getan: dinge, nicht: [], text: `Aufgabe zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null };
  },
  async hinweisGeben({ dinge, an, ursache, namen }, wer) {
    if (!DIENST[an]) return nichts(dinge, "Dafür gibt es keinen Dienst."); const id = `zwilling-hinweis:${ursache}:${wer.jetzt.getTime().toString(36)}`;
    await (await glocke()).sende({ an: `dispo:${an}`, id, typ: "info", prioritaet: "wichtig", titel: titelVon(ursache, namen, dinge.length), text: `Hinweis vom Qualitätsmanagement: ${titelVon(ursache, namen, dinge.length)}.`, ziel: { view: "mein_zwilling" } });
    return { getan: dinge, nicht: [], text: `Hinweis an ${DIENST[an]}, ${uhr(wer.jetzt)}`, zurueck: { porte: "hinweisZurueck", args: { id, dinge } } };
  },
  async hinweisZurueck({ id, dinge }, wer) { await (await glocke()).zurueckziehen(id); return { getan: dinge, nicht: [], text: `Hinweis zurückgenommen, ${uhr(wer.jetzt)}`, zurueck: null }; },
};
