// ============================================================
//  PROJEKTIERUNG · « MATERIAL BEREITSTELLEN » (A4, 25.12.2026 ; Schalter zwilling:loest_alles_1224, AUS : keine Aufgabe). Material liest die Liste der Sicherungspläne nicht (schreiben.plan) :
//  Beim Speichern eines Plans steht der Bedarf deshalb als Aufgabe bei der Materialwirtschaft : was, wie viel, welcher Tag, welcher Ort. Kein Recht ändert sich.
//  Je Nummer eines Sicherungsplans EINE offene Aufgabe : Ändert sich der Bedarf, ändert sie sich mit ; ist sie erledigt und nichts ist neu, kommt keine zweite. Eine Aufgabe, die nicht gelingt, hält das Speichern nie auf.
// ============================================================
import { berlinTag, berlinTagPlus, anzeigeTag, dayDate, isoDay } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { planBedarfAn } from "./planBedarf1225.js";
import { nummerKanon } from "./siplaNummer.js";
import { schichtenZumPlan } from "./wochenplan.js";

export const MATERIAL_REF = "sicherungsplan_material";
const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), zahl = (n) => String(n).replace(".", ","), ZU = ["erledigt", "geprueft", "storniert", "verworfen"], GEPRUEFT = ["geprueft", "exportiert"];

/** Die Aufgabe eines Plans, aus seiner Zeile im Index. → { titel, beschreibung, deadline } ; null : nichts bereitzustellen (kein Bedarf, oder der Plan gilt nicht mehr). `weeks` null : der Wochenplan ist nicht geladen. */
export function materialAufgabe({ eintrag, weeks = null, heute }) {
  const e = eintrag || {}, k = e.bedarf, g = e.geltung || null; if (!txt(e.nummer) || !k || !L(k.p).length || (g && g.bis && g.bis < heute)) return null;
  const orte = new Map(); if (weeks) for (const s of schichtenZumPlan(L(weeks), { nummer: e.nummer }).schichten) {
    const w = weeks[s.wi], b = w && L(w.blocks)[s.bi], tag = b && isoDay(dayDate(w.monday, s.tag)); if (!tag || tag < heute || niemandVorOrt(((b.days || [])[s.tag] || {}).status)) continue;
    const ort = txt((b.titles || [])[s.tag]) || txt(s.baustelle) || "Baustelle ohne Namen"; orte.set(ort, new Set([...(orte.get(ort) || []), tag])); }
  const tage = [...new Set([...orte.values()].flatMap((x) => [...x]))].sort(), ort = [...orte.keys()].join(", ") || txt(e.betriebsstelle) || txt(e.strecke), erster = tage[0] || (g && g.von >= heute ? g.von : null), vor = erster ? berlinTagPlus(erster, -1) : null;
  const wann = tage.length ? [...orte].map(([o, t]) => `Wo und wann: ${o}, ${[...t].sort().map(anzeigeTag).join(", ")}.`) : [...(ort ? [`Wo: ${ort}.`] : []), !weeks ? "Wann: Den Tag zeigt der Wochenplan." : g && g.von ? `Wann: Im Wochenplan steht noch kein Tag. Der Plan gilt vom ${anzeigeTag(g.von)} bis ${anzeigeTag(g.bis)}.` : "Wann: Im Wochenplan steht noch kein Tag."];
  return { titel: `Material bereitstellen: ${[ort, tage[0] && anzeigeTag(tage[0]), `Sicherungsplan ${txt(e.nummer)}`].filter(Boolean).join(", ")}`,
    beschreibung: [...wann, `Stand des Plans: ${GEPRUEFT.includes(e.zustand) ? "geprüft" : "noch nicht geprüft, die Mengen können sich ändern"}.`, "", `Material: ${L(k.p).map(([, , name, , einheit, menge]) => `${zahl(menge)} ${txt(einheit)} ${txt(name)}`.replace(/ {2,}/gu, " ")).join(",\n")}.`].join("\n"),   // mit Satzzeichen : manche Schirme zeigen die Zeilen hintereinander
    deadline: vor && vor >= heute ? vor : erster ? heute : berlinTagPlus(heute, 7) };   // eine zugewiesene Aufgabe braucht eine Frist ; steht noch kein Tag fest, drängt nichts : eine Woche
}
const koordination = async () => (await import("../koordination/repository.js")).koordinationRepository;
const HAUS = { koordination, async wochen() { const s = (await import("../v2/anschluss/appStand.js")).appStand(); return s && Array.isArray(s.weeks) && s.weeks.length ? s.weeks : null; } };
/** Bringt die Aufgabe auf den Stand des Plans. → { id, neu? } ; { unveraendert } ; { fehler } (nie ein Wurf). `weg` : der Plan ist gelöscht. */
export async function materialAufgabeAbgleichen({ eintrag, weeks = null, rolle = null, weg = false, heute = berlinTag(new Date()) }, H = HAUS) {
  if (!planBedarfAn() || !eintrag || eintrag.beispiel || !txt(eintrag.nummer)) return { unveraendert: true };
  try {
    const plan = weeks || (await H.wochen()), K = await H.koordination(), u = await K.uebersicht(); if (!u || u.leseFehler) throw new Error("Aufgaben nicht gelesen");
    const ref = nummerKanon(eintrag.nummer), meine = L(u.todos).filter((t) => t.refTabelle === MATERIAL_REF && t.refId === ref), offen = meine.find((t) => !ZU.includes(t.status)), soll = weg ? null : materialAufgabe({ eintrag, weeks: plan, heute });
    if (!soll) { if (!offen) return { unveraendert: true }; const abgelaufen = !weg && eintrag.geltung && eintrag.geltung.bis < heute; if (abgelaufen) return { unveraendert: true }; await K.todoSpeichern({ id: offen.id, status: "storniert" }); return { id: offen.id, storniert: true }; }
    const letzte = offen || meine.sort((a, b) => txt(b.createdAt).localeCompare(txt(a.createdAt)))[0], kern = (t) => txt(t).split("\n\n").at(-1);
    if (offen ? (!plan && kern(offen.beschreibung) === kern(soll.beschreibung)) || offen.titel === soll.titel && txt(offen.beschreibung) === txt(soll.beschreibung) : letzte && letzte.status !== "storniert" && kern(letzte.beschreibung) === kern(soll.beschreibung)) return { unveraendert: true };   // erledigt : nur neue Mengen rufen noch einmal
    if (offen) { await K.todoSpeichern({ id: offen.id, ...soll }); return { id: offen.id }; }
    const t = await K.todoSpeichern({ ...soll, besitzerRolle: "material", prioritaet: "wichtig", quelle: rolle === "material" ? "selbst" : "zugewiesen", ...(rolle && rolle !== "material" ? { zugewiesenVon: rolle } : {}), gesetztVon: rolle, refTabelle: MATERIAL_REF, refId: ref }); return { id: t.id, neu: true };
  } catch (e) { console.warn("[projektierung] Aufgabe für das Material", e && e.message); return { fehler: true }; }
}
