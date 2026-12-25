// ============================================================
//  DER ZWILLING LÖST · UNTERKUNFT, FAHRT, ADRESSE (JUMEAU-2, 25.12.2026 ; Chef 23:08) — `bett`, `aufenthalt`, `fahrt` (die Adresse : u-stamm.js). PUR ; die Türen stehen in u-wohnen-fahrt-tueren.js und rufen die Türen, die Wily und der Schirm schon haben.
//  Dinge : bedarf:<Person>:<Baustelle> · ohnebett:<Person> · ohnehaus:<…> und zeile:<Baustelle>: N Personen ohne Unterkunft · bett:<Haus>:<Bett> · ohnefahrt:<Tag>:<Baustelle>
//  Wer ein Bett braucht, rechnet die App wie im Bildschirm « Unterkunft › Bedarf » (ukBedarf.js) ; nichts wird hier neu geregelt.
// ============================================================
import { darfBaustellenAdresseBearbeiten } from "../../../modules/stammdaten/baustellenAdressen.js";

const txt = (v) => String(v == null ? "" : v).trim(), OHNE = /^(.+?):\s*\d+\s+Person(?:en)?\s+ohne\b/u;
export const WF_TUER = Object.freeze({ BETT: "wfBettBuchen", HAEUSER: "wfHaeuser", KEIN_BETT: "wfKeinBett", BETT_KANN: "wfBettKann", DA: "wfWohntNoch", AUSZUG: "wfAuszug", DA_KANN: "wfAufenthaltKann", FAHRT: "wfFahrten", FAHRT_KANN: "wfFahrtenKann", FAHRER: "wfFahrer", FAHRER_WAHL: "wfFahrerWahl", ZURUECK: "wfZurueck" });
/** Ein Ding der Stadt → { ma?, ort?, name?, haus?, bett?, tag? } ; null : nichts von hier. */
export function wohnDing(d) {
  const id = txt(d && typeof d === "object" ? d.id : d), name = txt(d && d.name); let m;
  if ((m = /^bedarf:([^:|]+):(.+)$/u.exec(id))) return { art: "bedarf", ma: m[1], ort: m[2] };
  if ((m = /^ohnebett:(.+)$/u.exec(id))) return { art: "bedarf", ma: m[1] };
  if ((m = /^bedarf-ort:(.+)$/u.exec(id))) return { art: "bedarf", ort: txt(m[1]) };   // die ganze Baustelle (Fall « kein Haus gebucht »)
  if (/^ohnehaus:/u.test(id)) { m = OHNE.exec(name); return m ? { art: "bedarf", ort: txt(m[1]) } : null; }
  if ((m = /^ohnefahrt:(\d{4}-\d\d-\d\d):(.+)$/u.exec(id))) return { art: "fahrt", tag: m[1], ort: m[2], name: txt((OHNE.exec(name) || [])[1]) || name };
  if (/^unterkunft:./u.test(id) && name && /kein Bett|Bett ist noch nicht eingetragen|Unterkunft ist noch nicht gefunden/u.test(txt(d.grund) || "kein Bett")) return { art: "bedarf", name };   // « In der App ist kein Bett dafür eingetragen » : die Zeile heißt wie die Person
  if ((m = /^bett:([^:]+):(.+)$/u.exec(id))) return { art: "bett", haus: m[1], bett: m[2] };
  if ((m = /^zeile:(.+)$/u.exec(id))) { const o = OHNE.exec(m[1]); return o ? { art: "bedarf", ort: txt(o[1]) } : { art: "zeile", name: txt(m[1]) }; }
  return null;
}
const ist = (...a) => (d) => { const x = wohnDing(d); return !!x && a.includes(x.art); };
/** « bedarf:<Person>:<Baustelle> » gehört u-stamm.js (JUMEAU-3) ; hier nur die Zeilen, die Person oder Baustelle nicht mit Nummer nennen (JUMEAU-1). */
const fehlt = (re) => (d) => ist("bedarf", "zeile")(d) && !/^bedarf:/u.test(txt(d.id)) && (!txt(d.grund) || !/Es fehlt/u.test(d.grund) || re.test(d.grund));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), namen: Object.fromEntries(dinge.filter((d) => txt(d.name)).map((d) => [d.id, txt(d.name)])), eingabe });
const satz = (s) => () => s, UK = { recht: ["unterkunft"], args, einzeln: true };

const ADR = { ursache: "adresse", haupt: true, einzeln: true, nurEinzeln: true, danach: "Adresse eingetragen", eingabe: [["strasse", "Straße und Nummer"], ["plz", "Postleitzahl"], ["ort", "Ort"]].map(([id, wort]) => ({ id, art: "text", wort })), args: (dinge, { eingabe } = {}) => ({ ...args(dinge), eingabe: undefined, ...(eingabe || {}) }) };

export const LOESUNGEN = Object.freeze([
  { ...UK, id: "bett-buchen", ursache: "bett", passt: ist("bedarf"), kann: WF_TUER.BETT_KANN, haupt: true, porte: WF_TUER.BETT, eingabe: { art: "wahl", wort: "Unterkunft", quelle: WF_TUER.HAEUSER }, knopf: (n) => (n === 1 ? "Unterkunft buchen" : "Für alle eine Unterkunft buchen"), kurz: "Unterkunft buchen",
    wirkung: satz("Wer dort arbeitet und kein Bett hat, wohnt an seinen Schichttagen in diesem Haus und bekommt eine Nachricht mit der Adresse.") },
  { ...UK, id: "bett-nicht-noetig", ursache: "bett", passt: (d) => ist("bedarf")(d) && !/^bedarf-ort:/u.test(txt(d.id)), kann: WF_TUER.BETT_KANN, haupt: false, porte: WF_TUER.KEIN_BETT, knopf: (n) => (n === 1 ? "Fährt täglich, kein Bett nötig" : "Alle fahren täglich, kein Bett nötig"), kurz: "Fährt täglich", wirkung: satz("Hält fest, dass für diese Schichten täglich gefahren wird. Die Frage nach dem Bett ist damit beantwortet.") },

  { ...UK, id: "aufenthalt-ja", ursache: "aufenthalt", passt: ist("bett"), kann: WF_TUER.DA_KANN, haupt: true, porte: WF_TUER.DA, knopf: (n) => (n === 1 ? "Wohnt noch dort" : `Alle ${n} wohnen noch dort`), kurz: "Wohnt noch dort", wirkung: satz("Der Aufenthalt läuft weiter wie eingetragen. Später fragt die App noch einmal, bis dahin bleibt die Antwort stehen.") },
  { ...UK, id: "aufenthalt-auszug", ursache: "aufenthalt", passt: ist("bett"), kann: WF_TUER.DA_KANN, haupt: false, nurEinzeln: true, porte: WF_TUER.AUSZUG, eingabe: { art: "tag", wort: "Letzter Tag", vor: "heute" }, knopf: satz("Ist ausgezogen"), wirkung: satz("Beendet den Aufenthalt an diesem Tag. Das Bett ist danach frei.") },

  { ursache: "fahrt", recht: ["fahrgemeinschaft"], args, einzeln: true, id: "fahrt-planen", passt: ist("fahrt"), kann: WF_TUER.FAHRT_KANN, haupt: true, porte: WF_TUER.FAHRT, knopf: (n) => (n === 1 ? "Fahrt eintragen" : `${n} Fahrten eintragen`), kurz: "Fahrt eintragen", wirkung: satz("Setzt alle in die Autos, die an diesem Tag zur selben Baustelle fahren. Fahrer und Mitfahrer bekommen Bescheid.") },
  { ursache: "fahrt", recht: ["fahrgemeinschaft"], args, einzeln: true, nurEinzeln: true, id: "fahrt-fahrer", passt: ist("fahrt"), haupt: false, porte: WF_TUER.FAHRER, eingabe: { art: "wahl", wort: "Wer fährt?", quelle: WF_TUER.FAHRER_WAHL }, knopf: satz("Fahrer wählen"), wirkung: satz("Trägt die Fahrt ein. Wer an diesem Tag dort arbeitet und noch keine Fahrt hat, fährt mit, bis das Auto voll ist.") },
  { ...ADR, id: "adresse-zeile", passt: fehlt(/Baustelle/u), kann: "wfAdresseBaustelleKann", recht: null, darf: (wer) => darfBaustellenAdresseBearbeiten(wer && wer.drole), porte: "wfZeileAdresse", kurz: "Eintragen", knopf: satz("Adresse der Baustelle eintragen"), wirkung: satz("Gilt für alle, die dort eingeplant sind. Danach rechnet die App, wer ein Bett braucht.") },
  { ...ADR, id: "adresse-zeile-start", passt: fehlt(/Startadresse/u), kann: "wfAdressePersonKann", recht: ["verwaltung"], porte: "wfZeileStart", kurz: "Eintragen", knopf: satz("Startadresse eintragen"), wirkung: satz("Von hier fährt die Person los. Danach rechnet die App, ob sie ein Bett braucht.") },
]);
