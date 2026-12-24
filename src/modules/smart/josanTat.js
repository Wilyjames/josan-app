// S5, 24.12.2026 — was Josan zu einer Sache tun kann, und die Nummern der Personen dafür (components/JosanTat.jsx zeigt es). Nichts wird hier gesendet.
import { istProfil } from "../../lib/roles.js";
import { frageVon } from "../zwillingNeu/kern/fragen1224.js";

const s = (x) => String(x ?? "").trim();
const klein = (x) => s(x).replace(/\s+/g, " ").toLowerCase();
export const leuteLesen = async () => (await (await import("../planspiel1215/host/innen.js")).innenStammdatenLesen()).mitarbeiter;

/** Die Nummer jeder Person, wie sie in den Stammdaten steht : nach der Nummer, sonst nach dem ganzen Namen, wenn er nur einmal vorkommt. Nicht gefunden : maId leer, die Karte nennt sie. Nicht gelesen : Fehler, nichts geht hinaus. */
export async function mitNummer(personen, lesen = leuteLesen) {
  const leute = await lesen(); if (!Array.isArray(leute)) throw new Error("Stammdaten nicht gelesen");
  return personen.map((p) => { const nach = p.id ? leute.filter((l) => klein(l.id) === klein(p.id)) : [], da = nach.length ? nach : leute.filter((l) => klein(l.name) === klein(p.name)); return { ...p, maId: da.length === 1 ? s(da[0].id) : "" }; });
}

/** Wer für DIESE Schicht schon gefragt wurde und was er gesagt hat : [{ name, maId, ja: true | false | null }], die letzte Antwort zählt. Nicht gelesen : Fehler, sonst fragte Josan zweimal. */
export function antwortenZu(lesung, key) {
  if (!lesung || !Array.isArray(lesung.anforderungen)) throw new Error("Anfragen nicht gelesen");
  const je = new Map();
  for (const a of [...lesung.anforderungen].sort((x, y) => s(x.erstellt_am).localeCompare(s(y.erstellt_am)))) {
    if (a.typ !== "verfuegbarkeit_abfragen" || a.zurueckgezogen_am || s(a.details && a.details.bezug && a.details.bezug.schicht) !== key) continue;
    for (const e of Array.isArray(a.empfaenger) ? a.empfaenger : []) je.set(klein(e.mitarbeiter_id || e.name), { name: s(e.name), maId: s(e.mitarbeiter_id), ja: e.antwort && typeof e.antwort.ja === "boolean" ? e.antwort.ja : null });
  }
  return [...je.values()];
}
const ZUGLEICH = 3, ohneZugang = new Set();
/** Wer keinen Zugang zur App hat, kann nicht antworten : er macht in dieser Sitzung den Nächsten Platz und bleibt genannt. */
export const ohneZugangMerken = (namen) => { for (const n of Array.isArray(namen) ? namen : []) ohneZugang.add(klein(n)); };
/** Die nächsten drei, die für diese Schicht noch niemand gefragt hat, dazu die Antworten von vorher. */
export async function einspringen(personen, lesen = leuteLesen, anfragen = anfragenLesen) {
  const [mit, lesung] = await Promise.all([mitNummer(personen, lesen), anfragen()]), da = antwortenZu(lesung, s(personen[0] && personen[0].schicht && personen[0].schicht.key));
  const name = new Map(mit.filter((p) => p.maId).map((p) => [klein(p.maId), p.name])), zu = mit.filter((p) => ohneZugang.has(klein(p.name)));   // der Name aus dem Fall, nicht der des Kontos
  const schon = new Set(da.map((x) => klein(x.maId)).filter(Boolean)), nenne = (l) => l.map((x) => name.get(klein(x.maId)) || x.name).join(", "), ja = da.filter((x) => x.ja === true), nein = da.filter((x) => x.ja === false), offen = da.filter((x) => x.ja === null);
  return { personen: mit.filter((p) => p.maId && !schon.has(klein(p.maId)) && !zu.includes(p)).slice(0, ZUGLEICH), antworten: [["Kann einspringen", ja], ["Kann nicht", nein], ["Noch keine Antwort", offen], ["Kein Zugang zur App, bitte anrufen", zu]].filter(([, l]) => l.length).map(([wort, l]) => ({ wort, namen: nenne(l) })) };
}
export const anfragenLesen = async () => (await import("../anforderungen/anforderungen.js")).anforderungenRepository.lesen();

/** Was Josan hier tun kann : { art: "bitte", frage } | { art: "relais", an, frage, fakten } | null. PUR. */
export function tatVon(e, profil) {
  if (!e || !istProfil(profil) || profil === "mitarbeiter") return null;
  const dran = s(e.bei) || s(e.dran), fremd = e.meins === false || !!e.entscheidet || (!!dran && dran !== profil);
  if (!fremd) { const frage = frageVon(e); return frage ? { art: "bitte", frage } : null; }
  if (!dran || dran === profil || dran === "mitarbeiter" || !istProfil(dran)) return null;
  return { art: "relais", an: dran, frage: [`${s(e.was)}.`, "Kannst du das bitte erledigen?"].join(" "), fakten: [s(e.wo), s(e.wann), e.bis ? `Bis: ${s(e.bis)}` : "", s(e.folge)].filter(Boolean) };
}

