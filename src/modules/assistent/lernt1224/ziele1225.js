// WILY TRAINIEREN · WAS EIN SATZ HEISSEN KANN (ZWILLING-SMART-4, 25.12.2026 ; clé josan:wily_trainieren_1225). Nichts von Hand : die Fragen aus dem Katalog (« plan-f1 »), die Aufträge aus der Tafel
//  des trainierten Lesers (MA-1, « g:fahrzeug »). Die Nummern sind seine Klassen : was hier gelernt wird, ist für ihn ein fertiges Beispiel. Erst nach einem Druck geladen. PUR bis auf `naechste` (Gewichte) und `probe` (liest wie Wily, schreibt nichts).
import KATALOG from "../../../lib/assistent/wissen/fragen/katalog-wily-1224.json";
import { SATZBUCH } from "../../../lib/assistent/satzbuch1225.js";
import { aehnlich } from "../../../lib/assistent/aehnlich1225.js";
import { darfFrage } from "../../../lib/assistent/wissen/fragen/index.js";
import { tafel, marken, auftragSatz } from "../../../lib/assistent/trainiert/marken1225.js";
import { platt } from "../../../lib/assistent/trainiert/merkmale1225.js";
import { musterVon, zielPasst, beispielSatz, lernKern } from "../../../lib/assistent/wilyLernt1224.js";
import { jetonsVon } from "../../../lib/ki/pseudonym.js";
import { schriftdeutsch } from "../voll1224/klartextWorte.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), FRAGE_ID = /^[a-z]+-f\d+$/u, NR = /^[a-zA-Z0-9_:-]{1,60}$/u, istMa = (id) => /^ma[-_]/u.test(id);
/** Beispielnamen in einer Katalogfrage : hier steht, worum es geht, nicht um wen. */
const NAMEN = [["(?:Max Muster|Cleo Musterfeld|Sverre)", "eine Person", "einer Person"], ["(?:Bahnhof Muster|Musterstadt(?: Gbf)?|Beispielhausen Bf|Testdorf BÜ)", "eine Baustelle", "einer Baustelle"], ["Kunden? (?:Muster|Eins|Zwei|Drei)", "ein Kunde", "einem Kunden"], ["(?:Haus|Wohnung|Pension) Muster", "ein Haus", "einem Haus"], ["Projekt (?:Muster|Übung Eins)", "ein Projekt", "einem Projekt"], ["Bus 5", "ein Fahrzeug", "einem Fahrzeug"]];
const ohneBeispiel = (t) => { const s = NAMEN.reduce((x, [re, wer, wem]) => x.replace(new RegExp(`(^|[\\s„])((?:von|vom|bei|mit|zu|nach|in|auf|an|für|aus)\\s+(?:dem\\s+|der\\s+)?)?${re}(?![\\p{L}\\d])`, "giu"), (_, a, p) => `${a}${p ? `${p.replace(/\s+(?:dem|der)\s+$/iu, " ")}${/^für/iu.test(p) ? wer.replace("ein Kunde", "einen Kunden") : wem}` : wer}`), t); return s[0].toUpperCase() + s.slice(1); };
let ALLE = null;
/** Jede Sache, die Wily kann : { id, art, titel, sagt, nr }. `titel` : was der Mensch liest ; `sagt` : wie man sie sagt, zum Suchen ; `nr` : die Nummer der Frage, « ⇢nr ». */
export function alleZiele() {
  if (ALLE) return ALLE; const l = new Map(), buch = new Map(SATZBUCH.trim().split("\n").map((z) => { const i = z.indexOf(": "); return [z.slice(0, i), z.slice(i + 2)]; }));
  for (const t of KATALOG.themen) if (FRAGE_ID.test(t.id) && !/^koo-f7$|^ma-f90$/u.test(t.id) && !l.has(t.id)) l.set(t.id, { id: t.id, art: "frage", titel: ohneBeispiel(txt(t.saetze[0] || t.titel)), sagt: `${t.titel} ${t.saetze.join(" ")} ${buch.get(t.id) || ""}`, nr: t.id });
  for (const w of KATALOG.nichtInDerApp) if (/^[a-z]{1,40}$/u.test(w.schluessel)) l.set(`w:${w.schluessel}`, { id: `w:${w.schluessel}`, art: "frage", titel: ohneBeispiel(txt(w.satz || w.kopf)), sagt: `${w.kopf} ${w.statt || ""}`, nr: `koo-f7 ${w.schluessel}` });   // was die App nicht führt : Wily sagt es ehrlich
  for (const [id, x] of tafel()) if (NR.test(id)) l.set(id, { id, art: "auftrag", titel: x.titel, sagt: x.saetze.join(" ").replace(/\{\w\}|[[\]]/gu, " ") });
  return (ALLE = [...l.values()]);
}
/** Was dieses Profil fragen darf ; ein Auftrag wird erst beim Probieren geprüft (die Karte kennt ihr Recht). */
export const zieleFuer = (drole, person = "") => alleZiele().filter((z) => (drole ? !istMa(z.id) : istMa(z.id)) && (z.art !== "frage" || darfFrage(z.nr.split(" ")[0], { drole, person: { name: person || "Max Muster" } })));
export const zielVon = (id) => alleZiele().find((z) => z.id === id) || null;

const FUELL = new Set("der die das den dem des ein eine einen einem einer ist sind hat ich du mir mich uns wir und oder in im an am auf zu zum zur von vom mit fur bei als auch noch mal bitte so".split(" "));
const worte = (s) => new Set((platt(s).match(/[a-z]{3,}/gu) || []).filter((w) => !FUELL.has(w)).map((w) => w.slice(0, 6)));
/** Suche : jedes gesuchte Wort zählt, im Titel doppelt ; ein angefangenes Wort genügt. */
export function suchen(q, ziele, max = 8) {
  const w = (platt(q).match(/[a-z0-9]{2,}/gu) || []).map((x) => x.slice(0, 6)); if (!w.length) return [];
  return ziele.map((z) => { const t = platt(z.titel), s = platt(z.sagt); return { z, n: w.reduce((a, x) => a + (t.includes(x) ? 2 : s.includes(x) ? 1 : 0), 0) }; }).filter((x) => x.n >= Math.max(1, w.length)).sort((a, b) => b.n - a.n || a.z.titel.length - b.z.titel.length).slice(0, max).map((x) => x.z);
}
/** Die nächsten zuerst : der trainierte Leser (hier ordnet er nur die Liste, er antwortet nicht), dann das Satzbuch, dann gemeinsame Worte mit einem Auftrag. Was Wily falsch gelesen hat, steht nicht dabei. */
export async function naechste(satz, { drole = null, woerter = null, als = null, leser = null } = {}) {
  const ziele = zieleFuer(drole), je = new Map(ziele.map((z) => [z.id, z])), aus = [], dazu = (id) => { if (id !== als && je.has(id) && !aus.includes(id)) aus.push(id); };
  if (leser) { try { await leser.laden(); for (const x of leser.klassen(satz, { drole, woerter })) if (x.sicher > 0.02) dazu(x.id); } catch { /* ohne ihn geht es auch */ } }
  const w = worte(musterVon(satz, woerter).muster.replace(/⟦[^⟧]*⟧/gu, " ")), nah = ziele.filter((z) => z.art === "auftrag" || !drole).map((z) => { const s = worte(`${z.titel} ${z.sagt}`); let n = 0; for (const x of w) if (s.has(x)) n += 1; return { id: z.id, n: n / Math.sqrt(s.size || 1), da: n }; }).filter((x) => x.da).sort((a, b) => b.n - a.n).map((x) => x.id);
  const frage = drole ? aehnlich(satz, woerter, drole, (id) => je.has(id)).filter((x) => x.punkte >= 0.3).map((x) => x.id) : []; for (let i = 0; i < 6; i += 1) { if (frage[i]) dazu(frage[i]); if (nah[i]) dazu(nah[i]); }
  return aus.map((id) => je.get(id));
}

const wort = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
/**
 * Dieses Ziel für diesen Satz : { satz, heisst } — `satz` stellt Wily jetzt, `heisst` merkt er sich (ohne Namen). `heisst` null : nur für dieses Mal.
 * null : dem Satz fehlt, was der Auftrag braucht (zum Beispiel die Person).
 */
export function bauen(ziel, satz, { drole = null, woerter = null, jetzt = new Date() } = {}) {
  const s = txt(satz), W = woerter || {}; if (ziel.art === "frage" && drole) return { satz: `⇢${ziel.nr} ${s}`, heisst: `⇢${ziel.nr}` };
  const ganz = ziel.art === "frage" ? ziel.titel : auftragSatz(ziel.id, marken(s, woerter || {}, schriftdeutsch(s, jetzt))); if (!ganz) return null;
  const { muster, karte } = musterVon(s, woerter); const voll = [...(W.personen || []), ...(W.baustellen || []), ...(W.kunden || [])], wege = Object.entries(karte).flatMap(([j, w]) => [[j, w], ...(/^⟦[PBK]/u.test(j) ? voll.filter((n) => new RegExp(`(^|[^\\p{L}])${wort(w)}(?=$|[^\\p{L}])`, "iu").test(n)).map((n) => [j, n]) : [])]);   // gesagt « Dario », im Auftrag « Dario Beispiel »
  let h = ganz; for (const [j, w] of wege.sort((a, b) => b[1].length - a[1].length)) h = h.replace(new RegExp(`(^|[^\\p{L}\\d⟦])${wort(w)}(?=$|[^\\p{L}\\d⟧])`, "giu"), (_, v) => v + j);
  const rest = jetonsVon(musterVon(h.replace(/⟦[A-Z]\d+⟧/gu, " "), woerter).muster); return { satz: ganz, heisst: !rest.length && zielPasst(muster, h) && lernKern(h) !== lernKern(muster) ? h : null };
}
/** Dasselbe für die Liste, wo nur das Muster steht : « wat is mit ⟦P1⟧ » mit erfundenen Namen. */
export const BEISPIEL = Object.freeze({ personen: ["Max Muster"], baustellen: ["Musterstadt Gbf"], kunden: ["Musterkunde"] });
export const bauenAusMuster = (ziel, muster, o = {}) => { const b = bauen(ziel, beispielSatz(muster), { ...o, woerter: BEISPIEL }); if (!b || !b.heisst || b.heisst.startsWith("⇢")) return b; return zielPasst(muster, b.heisst) ? b : { ...b, heisst: null }; };

/** Ausprobieren : was Wily mit diesem Satz tut, ohne es zu tun. `kontext` : das Konto selbst, mit seiner Akte (am Telefon liest jede Frage nur die eigene). { stand: "antwort" | "karte" | "recht" | "nein", titel, text } */
export async function probe(satz, { drole = null, person = "", welt = null, jetzt = new Date(), vorrat = null, kontext: ganz = null } = {}) {
  const [{ frageStellen }, { formulieren }, { bueroBefehl }, { katalogOrdre }] = await Promise.all([import("../../../lib/assistent/faktenraum.js"), import("../../../lib/assistent/formulierung.js"), import("../handelnBuero.js"), import("../../../lib/assistent/katalogOrdre1224.js"), import("../../../lib/assistent/wissen/fragen/tuer.js").then((m) => m.fragenTuerLaden())]);
  const kontext = ganz || { drole, person: { name: person } }, W = welt || {}, b = satz.startsWith("⇢") ? null : bueroBefehl(satz, { welt: W, kontext, jetzt });
  if (b) return b.buero && b.buero.fremd ? { stand: "recht" } : { stand: "karte", titel: txt(b.titel) };
  const k = satz.startsWith("⇢") || !drole ? null : katalogOrdre(satz); if (k) return { stand: "karte", titel: txt(k.satz) };
  let e = frageStellen(satz, kontext, W);
  if (e && e.laedt && e.laedt.length) { try { const V = vorrat || (await import("../wissen/fragenLaden.js")).fragenVorrat(); for (let i = 0; i < 3 && e.laedt && e.laedt.length; i += 1) { await V.holen(e.laedt, { drole, kontoId: kontext.kontoId || null, person: kontext.person, kontext, weeks: (W.data && W.data.weeks) || W.maWochen || null }, e.frageGelesen); e = frageStellen(satz, kontext, { ...W, fragen: V.welt, nachgelesen: V.nachgelesen }); } } catch { /* nicht gelesen : dann nennt die Tafel nur die Frage */ } }   // ausprobieren heißt : die Antwort von heute sehen
  if (e && e.refus && /recht/u.test(String(e.refus.code))) return { stand: "recht" }; if (!e || !e.erkannt || (e.refus && e.refus.code !== "nicht_gelesen")) return { stand: "nein" };
  const f = formulieren(e, "de"), kopf = ((f && f.saetze) || []).find((x) => x.kopf) || ((f && f.saetze) || [])[0]; const t = txt(kopf && kopf.text); return { stand: "antwort", text: /wird gelesen …$/u.test(t) ? "" : t };
}
