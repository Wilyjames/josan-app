// WILY · AUS EINEM NEBENSATZ WIRD EIN SATZ (aus unterwegs.js, unverändert, A5, 25.12.2026). Eine eigene Datei, damit die Karten der Mitarbeiter nicht im Kreis geladen werden. PUR.
import { txt, klein } from "./handelnBueroHilfe.js";

const DU_FORM = { ist: "bist", wird: "wirst", muss: "musst", kann: "kannst", soll: "sollst", darf: "darfst", "möchte": "möchtest", will: "willst", mag: "magst", "weiß": "weißt", hat: "hast" };
export const TRENNBAR = /^(an|ab|auf|aus|los|ein|mit|zurück|weg|weiter|vorbei)(fährt|fahren|fällt|fallen|fängt|fangen|kommt|kommen|geht|gehen|hört|hören|bringt|bringen|holt|holen|findet|läuft|laufen|bleibt|bleiben)$/u;
/** Das Verb der dritten Person in der zweiten ; `""` : kein Verb der Einzahl (dann bleibt der Satz). */
export const duForm = (v) => { const k = klein(v); return DU_FORM[k] || (/(?:[sßzx]t)$/u.test(k) ? k : /\p{L}{2}t$/u.test(k) ? `${k.slice(0, -1)}st` : ""); };
/** Klein getippt : « dass der lohn morgen kommt ». Nur Wörter, die sicher ein Hauptwort sind. */
const KLEIN_HAUPT = /^(dass\s+\p{L}+\s+)(lohn|plan|bus|strom|wasser|chef|chefin|kunde|zug|treffpunkt|urlaub|vertrag|material|geld|heizung|baustelle|schicht|abfahrt|fahrt|büro|lager|auto|schlüssel|abrechnung|ausweis|beleg|vermieter|termin|besprechung|unterkunft|(?:arbeits)?bescheinigung|krankmeldung|zeugnis|schulung|antrag|vorschuss|nachweis|papiere|unterlagen|dokumente|kleidung|karte|tankkarte|parkplatz|zufahrt|tor|zaun|halle|inventur|unterweisung|rechnung|lieferung|bagger|stapler|anhänger|kombi|fahrer|zimmer|wohnung)(?=\s)/u;
/** « dass wir eine Stunde später kommen » → « Wir kommen eine Stunde später ». Seulement derrière un pronom ; sinon la phrase reste. */
export function ausNebensatz(s, { anPerson = false } = {}) {
  const nach = /^(dass\s+[^,]+),\s+((?:weil|denn|wenn|damit|sonst|sobald|bevor|falls|obwohl)\s+.+)$/iu.exec(txt(s)); if (nach) return `${ausNebensatz(nach[1], { anPerson })}, ${nach[2]}`;   // le verbe de la première phrase, jamais celui de la raison qui suit
  const direkt = anPerson && /^(?:dass\s+)?(er|sie)\s+(soll|sollte|muss|kann|darf)\s+(.+)$/iu.exec(txt(s));   // Z0, Prüfung 24.12. : « schreib dem Dario, er soll den Krankenschein schicken » → « Du sollst den Krankenschein schicken » : man schreibt Dario selbst
  if (direkt) { const k = klein(direkt[2]), rest = direkt[3].replace(/^er$/iu.test(direkt[1]) ? /\bsein(e[nmrs]?)?\b(?=\s+\S)(?!\s*[,.]|$)/giu : /\bihr(e[nmrs]?)\b/giu, (_, e) => `dein${e || ""}`).replace(/\b(?:er|sie)\s+(soll|muss|kann|darf)\b/giu, (_, v) => `du ${duForm(v)}`); return `du ${duForm(k)} ${rest}`; }
  const b = /^dass\s+(sein|seine|ihr|ihre|der|die|das|dein|deine|unser|unsere)\s+(\p{Lu}\S*)(?:\s+(.+?))?\s+(\p{Ll}+)$/u.exec(txt(s).replace(/[.!]+$/u, "").replace(KLEIN_HAUPT, (g, v, w) => `${v}${w[0].toUpperCase()}${w.slice(1)}`));   // « dass sein Lohn freigegeben ist » → « Dein Lohn ist freigegeben » : on écrit à cette personne
  if (b) { const g = TRENNBAR.exec(b[4]); if (g) return `${{ sein: "dein", seine: "deine", ihr: "dein", ihre: "deine" }[b[1]] || b[1]} ${b[2]} ${g[2]}${b[3] ? ` ${b[3]}` : ""} ${g[1]}`; }   // MA-3 25.12 : « dass der Bus um 5 abfährt » wurde « der Bus abfährt um 5 »
  if (b) return `${{ sein: "dein", seine: "deine", ihr: "dein", ihre: "deine" }[b[1]] || b[1]} ${b[2]} ${b[4]}${b[3] ? ` ${b[3]}` : ""}`;   // « dass ihre Stunden fehlen » → « deine Stunden fehlen »
  const soll = anPerson ? /^(?:er|sie)\s+(soll|muss|kann|darf|möchte|braucht)\s+(.+)$/iu.exec(txt(s)) : null; if (soll) return `du ${duForm(soll[1])} ${soll[2]}`;   // « sag dem Linus er soll mich anrufen » → « Du sollst mich anrufen »
  const m = /^dass\s+(ich|wir|er|sie|es|du|ihr)\s+(.+?)\s+(\p{Ll}+)$/iu.exec(txt(s).replace(/[.!]+$/u, "")); if (!m) return txt(s).replace(/^dass\s+/iu, "");
  const du = anPerson && /^(?:er|sie)$/iu.test(m[1]) ? duForm(m[3]) : "";   // « dass er am Freitag ausziehen muss » → « Du musst am Freitag ausziehen » : man schreibt dieser Person
  const tr = du && /^(mit|ab|an|auf|aus|ein|vor|zurück|los|weg|nach|teil|vorbei|hin|her)(\p{Ll}{4,})$/u.exec(du);   // « dass sie ihre Schuhe mitbringt » → « du bringst deine Schuhe mit » ; « … da sein soll » : ce « sein » est le verbe, il reste
  const dein = (t) => t.replace(/^er$/iu.test(m[1]) ? /\bsein(e[nmrs]?|(?=\s+\S))\b/giu : /\bihr(e[nmrs]?)?\b/giu, (x, e, i, g) => (!e && /^sein$/iu.test(x) && i + x.length === g.length ? x : `dein${e || ""}`)); if (tr) return `du ${tr[2]} ${dein(m[2])} ${tr[1]}`;
  if (du) return `du ${du} ${dein(m[2])}`;
  const v = /^(an|ab|auf|aus|los|ein|mit|zurück)((?:fang|fahr|komm|hol|geh|hör|leg|bring|bau|räum)\p{Ll}+)$/u.exec(m[3]); return v ? `${m[1]} ${v[2]} ${m[2]} ${v[1]}` : `${m[1]} ${m[3]} ${m[2]}`;
}
