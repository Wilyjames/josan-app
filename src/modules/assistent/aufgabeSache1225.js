// ============================================================
//  WILY GIBT EINE AUFGABE WEITER, UND DIE SACHE GEHT MIT (V7, FONCTIONS-1, 25.12.2026 ; Schlüssel `zwilling:dossier_1225`, AUS : die Aufgabe von gestern).
//  « Aufgabe an den Fuhrpark: TÜV für XX-UE 102 machen » : steht genau diese Sache offen in der Lage, trägt die Aufgabe sie (lib/zwilling/loesen/relais.js). Der Fuhrpark findet dort ihre Knöpfe, und wer sie gegeben hat, liest « Zurück vom Fuhrpark ».
//  Woher : was Wily gerade gezeigt hat (`sacheMerken`), sonst die Lage, die die App schon hält, sonst das Haus dieses Dienstes (diensteSachen1225.js). Passt nichts eindeutig, bleibt es eine Aufgabe ohne Sache : geraten wird nichts.
// ============================================================
import { antwortBauen } from "./voll1224/rechnen.js";
import { dossierAn } from "../../lib/zwilling/loesen/beweis-lauf.js";
import { relaisFeld, relaisVon } from "../../lib/zwilling/loesen/relais.js";
import { dienstVon, dingeRein } from "../../lib/zwilling/loesen/vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), flach = (v) => ` ${txt(v).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
const FRISCH_MS = 15 * 60000, MAX = 200; let GEZEIGT = null;
/** Was Wily gerade zeigt, unter dem Titel, den die Aufgabe bekommt. */
export function sacheMerken(titel, sachen, jetzt = Date.now()) { GEZEIGT = txt(titel) && L(sachen).length ? { titel: txt(titel), sachen: L(sachen).slice(0, MAX), ms: +jetzt } : null; }
/** Wörter, die etwas sagen ; « Aufgabe », « bitte », « machen » sagen nichts. */
const LEER = new Set("aufgabe bitte machen klären prüfen erledigen wegen einen eine einer eines diese dieser dieses noch nicht fehlt fehlen heute morgen woche person personen schicht schichten baustelle offen eins zwei drei vier fünf sechs sieben acht neun zehn".split(" "));
const worte = (v) => new Set(flach(v).split(" ").filter((w) => w.length > 2 && !LEER.has(w)));
/** « stundensatz » und « stundensätze », « leistungsnachweis » und « nachweis » : ein Stamm von fünf Zeichen reicht, kurze Wörter (TÜV) nur ganz. */
const gleich = (a, b) => a === b || (a.length > 4 && b.length > 4 && (a.startsWith(b.slice(0, Math.max(5, b.length - 3))) || b.startsWith(a.slice(0, Math.max(5, a.length - 3)))));
/** 26.12 (SMART-1, im Bau gesehen) : « Probe am Tor drei » ist keine Probezeit. Ein einziges Wort, das nur der Anfang eines längeren ist, sagt nicht, welche Sache gemeint ist ; zwei solche Wörter schon. */
const klar = (a, b, n) => n > 1 || [...a].some((x) => [...b].some((y) => gleich(x, y) && Math.abs(x.length - y.length) <= 3));
const treffer = (a, b) => [...a].filter((x) => [...b].some((y) => gleich(x, y))).length;
/** « XX-UE 102 · Kombi 3 (Übung) » → « XX-UE 102 », « Kombi 3 » : jeder Teil nennt die Sache. */
const namenVon = (d) => [d.name, ...L(d.namen)].flatMap((n) => txt(n).split(/\s·\s|,\s|:\s/u)).map((n) => flach(n.replace(/\([^)]*\)/gu, " "))).filter((n) => n.trim().length > 3 && !LEER.has(n.trim()));

/** PUR. zeilen : [{ ursache, dinge, text }] → [{ u, id, name, grund }] ; leer : nichts passt eindeutig. */
export function sacheAus(titel, an, zeilen) {
  const t = flach(titel), w = worte(titel), je = L(zeilen).map((z) => ({ u: z.ursache, text: worte(z.text), dinge: L(z.dinge).filter((d) => dienstVon(z.ursache, [d]) === an) })).filter((z) => z.dinge.length).map((z) => ({ ...z, genannt: z.dinge.filter((d) => namenVon(d).some((n) => t.includes(n))), n: treffer(w, z.text) }));
  const raus = (z, l) => l.slice(0, MAX).map((d) => ({ u: z.u, id: d.id, name: txt(d.name), grund: txt(d.grund) }));
  const alle = (l, feld) => { const u = l[0].u, da = new Map(l.filter((z) => z.u === u).flatMap((z) => z[feld]).map((d) => [d.id, d])); return raus(l[0], [...da.values()]); };   // vier fehlende Nachweise einer Person sind vier Zeilen und eine Aufgabe
  const genannt = je.filter((z) => z.genannt.length).sort((a, b) => b.n - a.n); if (genannt.length) return alle(genannt, "genannt");   // eine Sache in zwei Zeilen : die Zeile, die mehr vom Satz sagt
  if (/\d{1,2}\.\s?\d{1,2}\./u.test(titel)) return [];   // S2 25.12 : « Mach die Schicht in Musterstadt Gbf am 28.12. später » nennt seine Sache selbst ; ein gemeinsames Wort (« Schicht ») macht daraus keinen anderen Ort
  const thema = je.filter((z) => z.n && klar(w, z.text, z.n)).sort((a, b) => b.n - a.n), beste = thema.filter((z) => z.n === thema[0].n); return beste.length && beste.every((z) => z.u === beste[0].u) ? alle(beste, "dinge") : [];
}

/** Die Zeilen der Lage dieses Profils, so wie Smart sie zeigt. */
export async function lageZeilen(drole, jetzt = new Date()) {
  const [{ lageListe }, { dingVon }, { memJetzt }] = await Promise.all([import("../smart/lageListe.js"), import("../../components/loesen/dingVon.js"), import("../../components/loesen/speicher.js")]), l = lageListe({ drole, jetzt: jetzt.getTime() }), mem = memJetzt(jetzt); if (!l || !l.gelesen) return [];
  return L(l.eintraege).flatMap((e) => { let d = null; try { d = dingVon(e, mem); } catch { /* diese Zeile nennt ihre Sachen nicht */ } const dinge = d ? dingeRein(d.dinge) : []; return dinge.length ? [{ ursache: d.ursache, dinge: dinge.map((x) => ({ ...x, name: x.name || txt(e.wo) || txt(e.was), grund: x.grund || txt(e.was) })), text: [e.was, e.wo, e.warum].map(txt).join(" ") }] : []; });
}
/** Eine Meldung (« Offene Zusagen: 2 », « Eine Abweichung ist noch nicht bewertet ») hat beim Dienst keine Knöpfe, die Sache dahinter schon : beide stehen in der Aufgabe, so wie bei einem Druck in der Stadt oder in Smart (relais.js#relaisVon). */
async function gemeint(l, an, jetzt) {
  const [{ sachen }, { meldungLesen }] = await Promise.all([import("../../lib/zwilling/loesen/register.js"), import("../../lib/zwilling/loesen/meldung.js")]), wer = { drole: an, jetzt }, aus = [];
  for (const u of new Set(l.map((x) => x.u))) { const d = dingeRein(l.filter((x) => x.u === u)); await meldungLesen(u, d, { jetzt, wer }); aus.push(...relaisVon(u, sachen(u, d, wer))); } return aus.length ? aus.slice(0, MAX) : l;
}
/** → [{ u, id, name, grund }] ; Schalter aus, nichts gelesen oder nichts eindeutig : []. */
export async function sacheFinden({ titel, an, drole, jetzt = new Date(), zeilen = lageZeilen, dienst = async (d, j) => (await import("./diensteSachen1225.js")).diensteZeilen(d, j) }) {
  if (!dossierAn() || !txt(titel) || !an) return []; if (GEZEIGT && GEZEIGT.titel === txt(titel) && +jetzt - GEZEIGT.ms < FRISCH_MS) return gemeint(GEZEIGT.sachen, an, jetzt).catch(() => GEZEIGT.sachen);
  for (const lies of [() => zeilen(drole, jetzt), () => dienst(an, jetzt)]) try { const l = sacheAus(titel, an, await lies()); if (l.length) return await gemeint(l, an, jetzt).catch(() => l); } catch (e) { console.warn("[wily] Sache", e && e.message); }   // zuerst die Lage, die schon da ist ; sonst das Haus des Dienstes
  return [];
}
/** Was die Karte zeigt. */
export const sacheWort = (sachen) => { const l = L(sachen).filter((s) => !s.zu || s.zu === s.id), n = [...new Set(l.map((s) => s.name).filter(Boolean))]; if (l.length === 1 && l[0].name && l[0].grund && !l[0].grund.includes(l[0].name) && !l[0].name.includes(l[0].grund)) return `${l[0].name}: ${l[0].grund}`; return n.length > 3 ? `${n.slice(0, 3).join(", ")} und ${n.length - 3} weitere` : n.join(", "); };
/** Was die Tür in die Aufgabe schreibt. */
export const sacheFeld = (sachen) => (L(sachen).length ? relaisFeld({ relais: L(sachen).map((s) => ({ ...s, zu: s.zu || s.id })) }) : {});
/** « Gib das an den Fuhrpark weiter », nachdem Wily eine Sache mit ihren Knöpfen gezeigt hat → der Titel der Aufgabe ; die Sache ist gemerkt. null : es steht keine Sache da. */
export function dasWeiter(f) {
  const l = f && f.loesen, dinge = l ? dingeRein(l.dinge) : []; if (!dossierAn() || !dinge.length) return null;
  const d = dinge[0], titel = txt((f.dossier && f.dossier.titel) || (dinge.length === 1 ? [d.name, d.grund].map(txt).filter(Boolean).join(", ") : ((f.saetze || [])[0] || {}).text)).replace(/[.!?]+$/u, "").slice(0, 140); if (!titel) return null;
  sacheMerken(titel, dinge.map((x) => ({ u: x.u || l.ursache, id: x.id, name: txt(x.name), grund: txt(x.grund) }))); return titel;
}
/** Eine Aufgabe ohne Termin hält nicht an : ein Druck gibt ihn. null : Schalter aus. */
export function terminWahl(satz) {
  if (!dossierAn()) return null; const s = txt(satz).replace(/[.!,;]+$/u, "");
  return antwortBauen("Bis wann?", { mehr: ["Eine zugewiesene Aufgabe braucht einen Termin."], chips: ["morgen", "Freitag", "Montag"].map((t) => ({ text: `Bis ${t}`, frage: `${s}, bis ${t}` })) });
}
