// DER ZWILLING LÖST · AUFGABE, DIE TÜREN (JUMEAU-1, 24.12.2026) — die Koordination, wie im Schirm Aufgaben ; für das Qualitätsmanagement ein Hinweis in der Glocke des Dienstes.
import { relaisFeld } from "./relais.js";
import { berlinTag, berlinTagPlus } from "../../dates.js";
import { wortFuer } from "./u-aufgabe.js";
import { DIENST, nichts, uhr } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l : []), koordination = async () => (await import("../../../modules/koordination/repository.js")).koordinationRepository;
const glocke = async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository, RUECK = "Im Zwilling zurückgenommen";
/** « Leistungsnachweis anfordern: Hanau, Fulda und 3 weitere » */
export function titelVon(ursache, namen, n) { const l = [...new Set(L(namen))], k = l.slice(0, 3).join(", "); return `${wortFuer(ursache)}${k ? `: ${k}${l.length > 3 ? ` und ${l.length - 3} weitere` : ""}` : n > 1 ? ` (${n})` : ""}`; }

/** Eine Aufgabe über eine Zuteilung nennt, was frei ist : die erste Wahl der Tür, die auch der Knopf der Einsatzleitung fragt. Nur gelesen ; nichts frei oder ungelesen : ohne Vorschlag. */
async function vorschlaege(wahl, namen, wer) {
  const l = L(wahl).slice(0, 12); if (!l.length) return ""; const T = (await import("./tueren.js")).ALLE_TUEREN, zeilen = [], satz = `${l[0][1]}Saetze`;
  if (T[satz] && l.every(([, q]) => q === l[0][1])) { try { return L(await T[satz]({ dinge: l.map(([id]) => id) }, wer)).join("\n"); } catch (e) { console.warn("[zwilling-loesen]", satz, e && e.message); } }
  for (const [id, q] of l) { try { const r = await T[q]({ dinge: [id], namen: namen[id] ? { [id]: namen[id] } : {} }, wer), w = L(Array.isArray(r) ? r : r && r.wahl)[0]; if (w && w[1]) zeilen.push(`Vorschlag${l.length > 1 && namen[id] ? ` für ${namen[id]}` : ""}: ${w[1]}.`); } catch (e) { console.warn("[zwilling-loesen]", q, e && e.message); } }
  return zeilen.join("\n");
}

export const TUEREN = {
  async aufgabeGeben({ dinge, an, ursache, namen, notiz: satz = "", heute = !!satz, wahl = null, je = {} }, wer) {
    if (!DIENST[an]) return nichts(dinge, "Dafür gibt es keinen Dienst."); const notiz = [wahl ? await vorschlaege(wahl, je, wer) : "", satz].filter(Boolean).join("\n"), selbst = an === wer.drole, l = [...new Set(L(namen))];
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
