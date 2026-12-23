// ZWILLING NEU — un eintrag de la liste (./liste.js) → les sept réponses d'INFO-STANDARD, pour la ligne commune (modules/gemeinsam/info). PUR.
// Rien n'est deviné : ce que la liste ne porte pas reste vide, et la ligne écrit « Grund nicht eingetragen ». Un sujet protégé (absence, paie) ne donne ni nom ni raison : la liste les a déjà ôtés.
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinJetzt, deTag, tagePlus } from "./zeit.js";

const s = (x) => String(x ?? "").trim(), QUELLE = Object.freeze({ Lage: "aus der gemeinsamen Lage", Planspiel: "vom Planspiel aus dem Wochenplan berechnet", Aufgaben: "aus den Aufgaben", Abläufe: "aus den laufenden Abläufen" });
const uhr = (iso) => { const ms = Date.parse(iso); if (!Number.isFinite(ms)) return ""; const j = berlinJetzt(ms); return `${deTag(j.tag)}, ${j.uhr} Uhr`; };
/** Le groupe d'INFO-STANDARD. Une chose grave de lundi prochain n'est pas « heute noch zu retten » : la date décide, la gravité seulement quand il n'y a pas de date. */
export const gruppeVon = (e, heute) => (e.dringend && e.tag && e.tag < heute ? "jetzt" : e.dringend && (!e.tag || e.tag <= tagePlus(heute, 1)) ? "heute" : e.tag && e.tag > tagePlus(heute, 7) ? "spaeter" : "woche");

export function punktVon(e, jetzt = Date.now()) {
  const heute = berlinJetzt(jetzt).tag, f = e.fall || {}, leute = f.leute > 1 ? `${f.leute} Personen` : "", wer = s(e.dran), quelle = QUELLE[e.quelle] || s(e.quelle), seitUm = uhr(e.seitUm);
  const wen = [e.anzahl > 1 ? `${e.anzahl} Fälle` : "", s(e.person) || leute, s(e.wo) === s(e.person) ? "" : s(e.wo)].filter(Boolean).join(" · ");
  return { id: e.id, gruppe: gruppeVon(e, heute), was: e.was, wen, seit: e.seit ? deTag(e.seit) : "", ueberfaellig: !!e.seit && e.seit === e.tag, bis: s(e.bis), warum: s(e.warum), folge: [s(e.folge).replace(/\.$/, ""), s(f.stundenText)].filter(Boolean).join(" · "),
    tun: { text: e.geste, dran: wer ? DROLE_LABEL[wer] || wer : "", ziel: e.ziel }, woher: quelle ? `${quelle}${seitUm ? `, zuerst gemeldet am ${seitUm}` : ""}` : "", anzahl: e.anzahl, stunden: Number.isFinite(f.stunden) ? f.stunden : undefined };
}
