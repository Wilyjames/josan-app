// ============================================================
//  PLANSPIEL 1222 · MOTOR — ce qui se tient VRAIMENT dans les pièces du Zwilling et de sa Werkstatt (contrat des intérieurs
//  dessinés, lesen/innen/modell1222/_vertrag.js ; les pièces sont dessinées par C2-PS-INTERIEURS-3). PUR : motorModell() → objets.
//  Rend { objekte, gelesen, leer } : `gelesen[pièce]` = true si la source de la pièce a été lue ; `leer[pièce]` = ce que dit une pièce
//  sans objet (vide et lue), ou POURQUOI elle n'est pas lue. Aucun nom, aucun montant, aucune paie.
// ============================================================
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";
import { txt, mehrzahl } from "./_form.js";

export const ZIMMER = Object.freeze(["stoerungen", "regler", "vorschlaege", "probe", "stimme", "zeit", "katalog", "kanal", "fenster", "umsetzung"]);
/** Le moteur (Durchgang, ce qui l'a freiné) : c'est l'Administrator qui le règle (décision du Chef, 23.12.2026 : « Soll, Abläufe, moteurs : Administrator seul »). */
const MOTOR_WER = "Administrator";
const NUR_LEITUNG = "nur für Geschäftsführung und Administrator lesbar";
const VERB = Object.freeze({ verbunden: "ok", teilweise: "offen", allein: "offen", ausserhalb: "ok" });

/** `m` = motorModell(…) avec les écrans lus ; `leitung` = le compte peut lire le moteur. */
export function zwillingZimmer(m, { leitung = true } = {}) {
  const objekte = [], gelesen = {}, leer = {};
  if (!m) { for (const z of ZIMMER) { gelesen[z] = false; leer[z] = "nicht gelesen"; } return { objekte, gelesen, leer }; }
  const s = m.stoerungen, l = m.lauf, a = m.autopilot;
  const o = (stufe, id, x) => objekte.push({ id: `${stufe}:${id}`, stufe, art: "signal", zustand: "offen", grund: null, kurz: null, verantwortlich: null, frist: null, stunden: null, links: [], bedingungen: [], gesten: [], ...x });
  const raum = (z, da, wort, warum = "nicht gelesen") => { gelesen[z] = !!da; leer[z] = da ? wort : leitung ? warum : NUR_LEITUNG; };
  const oeffnen = (x) => (x.schirm ? [{ id: `oeffnen:${x.schirm.pfad}`, name: `${x.schirm.name} öffnen`, ziel: linkAdresse(x.schirm.pfad) }] : []);
  const stoerung = (stufe, x) => o(stufe, x.id, { name: x.titel, zustand: stufe === "stoerungen" && x.schwere === "rot" ? "blockiert" : "offen", grund: x.ursache || x.schritt || x.wann || x.seitText, kurz: x.wann || x.seitText,
    verantwortlich: x.verantwortlich.join(", ") || null, frist: x.fristText, stunden: x.stunden, gesten: oeffnen(x) });

  // le parcours du Zwilling
  const luecke = s.gelesen && (s.laedt || (s.unvollstaendig || []).length);
  raum("stoerungen", s.gelesen, luecke ? "keine gemeldet, aber nicht alles gelesen" : "keine Störung", "nicht gelesen"); if (!s.gelesen) leer.stoerungen = "nicht gelesen";
  for (const x of s.da || []) stoerung("stoerungen", x);
  raum("regler", l.letzter || l.nie, "noch kein Durchgang aufgezeichnet");
  if (l.letzter) o("regler", "durchgang", { art: "ablauf", name: "Durchgang des Motors", zustand: l.letzter.ueberfaellig ? "blockiert" : "ok", grund: l.satz, kurz: `vor ${l.letzter.vor}`, verantwortlich: l.letzter.ueberfaellig ? MOTOR_WER : null });
  for (const x of l.gebremst || []) o("regler", x.id, { art: "ablauf", name: x.titel, zustand: x.art === "fehler" ? "blockiert" : "offen", grund: x.warum, kurz: x.wort, verantwortlich: MOTOR_WER });
  raum("vorschlaege", l.schlaegtVor, "kein Vorschlag offen");
  for (const x of l.schlaegtVor || []) o("vorschlaege", x.id, { art: "ablauf", name: x.titel, grund: `Braucht ${x.braucht}, seit ${x.zeitText}.`, kurz: `braucht ${x.braucht}`, gesten: [{ id: "mein_zwilling", name: "In „Mein Überblick“ entscheiden", ziel: linkAdresse("/mein_zwilling") }] });
  raum("probe", a.proben, "keine Probe in 28 Tagen");
  for (const x of a.proben || []) o("probe", x.id, { art: "ablauf", name: x.titel, zustand: "ok", grund: `${mehrzahl(x.n, "Mal", "Mal")} nur durchgerechnet, zuletzt ${x.zeitText}. Nichts wurde ausgeführt.`, kurz: `${x.n} Mal geprobt` });
  raum("stimme", a.gesendet, "in 28 Tagen nichts verschickt");
  for (const x of a.gesendet || []) o("stimme", x.id, { art: "nachricht", name: x.titel, zustand: "ok", grund: `${mehrzahl(x.n, "Mal", "Mal")} verschickt, zuletzt ${x.zeitText}.`, kurz: `${x.n} Mal verschickt` });

  // sa Werkstatt
  raum("zeit", s.gelesen, "nichts in Sicht"); if (!s.gelesen) leer.zeit = "nicht gelesen";
  for (const x of s.voraus || []) stoerung("zeit", x);
  raum("katalog", m.autonomie.gelesen, "keine Aktion im Katalog");
  for (const x of m.autonomie.jeStufe || []) if (x.anzahl) o("katalog", `stufe${x.n}`, { art: "ablauf", name: x.name, zustand: "ok", grund: `${mehrzahl(x.anzahl, "Aktion", "Aktionen")}. ${x.rolle}`, kurz: mehrzahl(x.anzahl, "Aktion", "Aktionen") });
  raum("kanal", a.nichtAngekommen, "alles angekommen");
  if (a.nichtAngekommen) for (const x of a.nichtAngekommen) o("kanal", x.id, { art: "nachricht", name: x.titel, grund: `${x.warum} ${mehrzahl(x.n, "Mal", "Mal")}, zuletzt ${x.zeitText}.`, kurz: "nicht angekommen" });
  const bausteine = m.organe.gelesen ? m.organe.organe.flatMap((x) => x.bausteine || []) : null, je = new Map();
  for (const b of bausteine || []) { const f = txt(b.fenster); if (!f) continue; if (!je.has(f)) je.set(f, []); je.get(f).push(b); }
  raum("fenster", bausteine, "keine Fenster"); if (!bausteine) leer.fenster = "nicht gelesen";
  for (const [f, B] of je) { const n = B.filter((b) => VERB[b.verbindung] === "ok").length, aus = B.filter((b) => b.an === false).length; o("fenster", f, { art: "pruefung", name: f, zustand: n === B.length ? "ok" : "offen", kurz: `${n} von ${B.length} verbunden`, grund: `${n} von ${B.length} Bausteinen verbunden${aus ? `, ${aus} ausgeschaltet` : ""}.` }); }
  const A = m.anschluesse.zeilen.some((z) => z.urteil != null) ? m.anschluesse.zeilen : null;
  raum("umsetzung", A, "kein Anschluss"); if (!A) leer.umsetzung = "nicht gelesen";
  for (const z of A || []) o("umsetzung", String(z.nr), { art: "pruefung", name: z.name, zustand: z.urteil == null ? "ohne" : z.urteil === "verbunden" ? "ok" : "offen", grund: z.satz, kurz: z.wort });
  return { objekte, gelesen, leer };
}
