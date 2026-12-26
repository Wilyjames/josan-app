// JOSAN HANDELN 12 (24.12.2026) — LES OUTILS COMMUNS DU GROUPE « projekt » : lire un magasin sans confondre « tombé » et « rien », trouver un projet, un Kunde, une semaine.
import { txt, klein, orteImSatz, stand, kwIm, nein, RUECKNAHME } from "../handelnBueroHilfe.js";
import { berlinTag, berlinTagPlus, isoWeek, isoDay, anzeigeTag } from "../../../lib/dates.js";

export const kurz = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));
/** « Kopf: Text » ; sans deux-points, tout est la tête. */
export const teilen = (satz) => { const i = satz.search(/:\s/u); return i > 0 ? { kopf: satz.slice(0, i), text: txt(satz.slice(i + 1)) } : { kopf: satz, text: "" }; };
export const ohneEnde = (s) => txt(s).replace(/^["„“»«,;\s]+|["“”»«.!,;\s]+$/gu, "");
const ZAHL = { eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10 };   // A4 25.12 : « Übung Eins » und « Übung 1 » sind dasselbe Projekt
const flach = (s) => ` ${klein(s).replace(/[^\p{L}\d]+/gu, " ").trim().split(" ").map((w) => ZAHL[w] || w).join(" ")} `;
/** Le mot entier, jamais un morceau : « A-1 » n'est pas dans « A-10 ». */
export const enthaelt = (satz, wort) => { const w = flach(wort); return w.trim().length > 0 && flach(satz).includes(w); };
const ALLGEMEIN = /^(?:projekt|baustelle|auftrag|bahnhof|strecke|gleis|kunde|haus|pension|hotel)$/iu;
/** Le nom entier d'une Baustelle, ou son premier mot dès quatre lettres (« Musterstadt » pour « Musterstadt Gbf ») : personne ne dit « Gbf ». Deux Baustellen du même mot restent deux, celui qui lit demande. */
export const nennt = (satz, name) => enthaelt(satz, name) || (() => { const w = txt(name).split(/\s+/u)[0]; return w.length >= 4 && !ALLGEMEIN.test(w) && enthaelt(satz, w); })();

/** Un magasin de la maison. `null` : pas lu (panne, ou ce profil ne le lit pas). Un vide n'est « rien » que si le serveur le confirme. */
export async function lies(key, leer) {
  const [{ leseFehlerFuer }, { serverLeer }] = await Promise.all([import("../../../lib/leseFehler.js"), import("../../../lib/leereAntwort.js")]);
  const w = await stand(key, leer); if (!w || leseFehlerFuer([key])) return null;
  const nichts = Array.isArray(w) ? !w.length : !Object.keys(w).length;
  if (nichts && serverLeer(key)) { const { darfLesen } = await import("../../../lib/leseAbgelehnt.js"); if ((await darfLesen(key)) !== true) return null; }
  return w;
}
export const PLAN_FEHLT = "Der Wochenplan ist nicht vollständig gelesen. Es wird nichts geändert.";
/** Les semaines chargées, ou `null` si l'une d'elles manque. */
export async function planWochen(o) {
  const w = o.welt && o.welt.data ? o.welt.data.weeks : null; if (!Array.isArray(w) || !w.length) return null;
  const { planWochenFehlen } = await import("../../../lib/planUngelesen.js"); return planWochenFehlen(w) ? null : w;
}

export const projektName = (p) => txt(p.titel) || txt(p.pnr) || (p.anrs || []).map(txt).filter(Boolean)[0] || "ohne Titel";
export const nummern = (p) => [...new Set([txt(p.pnr), ...(p.anrs || []).map(txt)].filter(Boolean))].join(", ");
const zahlen = (s) => txt(s).replace(/(^|[^\p{L}])(oans|oins|oane?|eens|eis|1)(?![\p{L}\d.])/giu, "$1eins").replace(/(^|[^\p{L}])(zwo|zwoa|zwoi|zwee|zwei|tw(?:ee|o)|2)(?![\p{L}\d.])/giu, "$1zwei").replace(/(^|[^\p{L}])(dr(?:ei|oa|i|ee|ui)|dree|3)(?![\p{L}\d.])/giu, "$1drei");
/** Le projet dit : un numéro d'abord, puis le titre ou la Baustelle, le plus long gagne. `genannt` : ce que la phrase disait. */
export function projektFinden(satz, projekte) {
  const treffer = [];
  for (const p of projekte) { if (!p || p.geloescht) continue;
    const nr = [p.pnr, ...(p.anrs || [])].map(txt).find((x) => x && enthaelt(satz, x)); if (nr) { treffer.push({ p, w: nr, rang: 1000 }); continue; }
    const name = [p.titel, txt(p.titel).replace(/^projekt\s+(?=\p{L}+\s+\S)/iu, ""), ...(p.baustellen || [])].map(txt).filter((x) => x && enthaelt(satz, x)).sort((a, b) => b.length - a.length)[0]; if (name) { treffer.push({ p, w: name, rang: name.length }); continue; }
    const kurzName = [p.titel, ...(p.baustellen || [])].map(txt).filter(Boolean).find((x) => { const erst = x.split(/\s+/u)[0]; return erst.length >= 4 && erst !== x && !/^(?:projekt|baustelle|auftrag|bahnhof)$/iu.test(erst) && enthaelt(satz, erst); }); if (kurzName) treffer.push({ p, w: kurzName, rang: 1 }); else if (txt(p.kunde).length >= 4 && enthaelt(satz, p.kunde)) treffer.push({ p, w: txt(p.kunde), rang: 0.5 }); }   // Z0 24.12 : « Schließ Musterstadt ab » dit le nom court
  if (!treffer.some((t) => t.rang >= 1)) { const wort = zahlen(satz); for (const p of projekte) { if (!p || p.geloescht || !txt(p.titel)) continue; const w = txt(p.titel).split(/\s+/u).filter((x) => !ALLGEMEIN.test(x)), ende = w.at(-1); if (w.length > 1 && enthaelt(wort, w.join(" "))) treffer.push({ p, w: w.join(" "), rang: 3 }); else if (ende && ende.length >= 3 && new RegExp(`(?:^|[^\\p{L}])(?:projekt|proj|bv)\\p{L}*\\s+(?:nr\\.?\\s*|nummer\\s+)?${ende.replace(/[^\p{L}\d]/gu, "")}(?![\\p{L}\\d])`, "iu").test(wort)) treffer.push({ p, w: ende, rang: 2 }); } }   // S5 25.12 : « Projekt Eins », « Übung Zwoa »
  const best = Math.max(0, ...treffer.map((t) => t.rang)); const l = treffer.filter((t) => t.rang === best);
  return l.length === 1 ? { projekt: l[0].p, genannt: l[0].w } : { mehrere: l.map((t) => t.p) };
}
export const projektZeile = (p) => [projektName(p), nummern(p), txt(p.kunde)].filter(Boolean).join(", ");
/** `{ projekt }`, ou `{ halt, zeilen }` avec ce qui existe et une phrase complète. */
/** Wer die Baustelle nennt statt des Projekts, findet sie auf der Karte wieder (sonst hält die Wache die Karte auf, S5 25.12). */
export const mitOrt = (z, o) => { const gesagt = orteImSatz(o.satz, o.welt)[0]; return gesagt && !z.some(([, w]) => txt(w).includes(gesagt)) ? [...z, ["Baustelle", gesagt]] : z; };
export function einProjekt(satz, projekte, bsp) {
  const r = projektFinden(satz, projekte); if (r.projekt) return r;
  if (r.mehrere.length) return { halt: `Mehrere Projekte passen. Nenn bitte die Nummer. ${bsp}`, zeilen: [["Passt", kurz(r.mehrere.map(projektZeile))]] };
  const nr = /(?:^|[^\p{L}\d])(A-\d{3,6})(?!\d)/iu.exec(txt(satz)); if (nr && projekte.length) return { halt: `Den Auftrag ${nr[1].toUpperCase()} finde ich in keinem Projekt. ${bsp}`, zeilen: [["Projekte", kurz(projekte.map(projektZeile))]] };   // A5 25.12 : die Nummer war gesagt, es gibt sie nur nicht
  const fremd = /\b[Pp]rojekt\s+(?!Nummer\b)(\p{Lu}[\p{L}-]{2,})/u.exec(txt(satz)); if (fremd && projekte.length) return { halt: `Das Projekt „${fremd[1]}“ finde ich nicht. ${bsp}`, zeilen: [["Projekte", kurz(projekte.map(projektName))]] };   // A4 26.12 : der Name war gesagt, es gibt ihn nur nicht
  return { halt: `Wily braucht das Projekt, so geschrieben wie in der App. ${bsp}`, zeilen: projekte.length ? [["Projekte", kurz(projekte.map(projektName))]] : [["Projekte", "noch keins in der App"]] };
}

/** Gerechnet, nicht gesucht : ein Tag, der keiner ist, ließ die Schleife nie enden (S1 25.12). */
export const montag = (iso) => { const t = new Date(`${iso}T12:00:00Z`).getUTCDay(); return Number.isFinite(t) ? berlinTagPlus(iso, -((t + 6) % 7)) : iso; };
export const kwVonTag = (iso) => isoWeek(new Date(`${iso}T12:00:00Z`));
/** Le lundi de la semaine dite (KW, letzte, diese, nächste) ; la KW la plus proche d'aujourd'hui ; `null` : aucune semaine dite. */
export function wocheDit(satz, jetzt) {
  const mo = montag(berlinTag(jetzt)); if (/\bletzte[rn]?\s+woche\b/iu.test(satz)) return berlinTagPlus(mo, -7); if (/\bdiese[rn]?\s+woche\b/iu.test(satz)) return mo; if (/\bnächste[rn]?\s+woche\b/iu.test(satz)) return berlinTagPlus(mo, 7);
  const kw = kwIm(satz); if (kw == null) return null; for (let n = 0; n <= 26; n += 1) for (const t of [berlinTagPlus(mo, -7 * n), berlinTagPlus(mo, 7 * n)]) if (kwVonTag(t) === kw) return t; return null;
}
const MONATE = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
/** « November », « November 2026 », « 11/2026 », « letzten Monat », « diesen Monat » → « 2026-11 ». Sans année : le dernier de ce nom. */
export function monatDit(satz, jetzt) {
  const heute = berlinTag(jetzt); const j = Number(heute.slice(0, 4)), m = Number(heute.slice(5, 7)); const f = (a, b) => `${a}-${String(b).padStart(2, "0")}`; const s = klein(satz);
  if (/\bletzte[rnms]?\s+monat|\bvormonat/iu.test(s)) return m === 1 ? f(j - 1, 12) : f(j, m - 1); if (/\bdiese[rnms]?\s+monat/iu.test(s)) return f(j, m);
  const z = /\b(\d{1,2})[/.](\d{4})\b/u.exec(s.replace(/\d{1,2}\.\d{1,2}\.\d{4}/gu, " ")); if (z && Number(z[1]) >= 1 && Number(z[1]) <= 12) return f(Number(z[2]), Number(z[1]));
  const i = MONATE.findIndex((x) => enthaelt(s, x)); if (i < 0) return null; const jahr = /\b(20\d{2})\b/u.exec(s); return f(jahr ? Number(jahr[1]) : i + 1 <= m ? j : j - 1, i + 1);
}
export const monatWort = (monat) => { const w = MONATE[Number(monat.slice(5, 7)) - 1]; return `${w[0].toUpperCase()}${w.slice(1)} ${monat.slice(0, 4)}`; };
export const monatEnde = (monat) => { const d = new Date(Date.UTC(Number(monat.slice(0, 4)), Number(monat.slice(5, 7)), 0)); return d.toISOString().slice(0, 10); };

/** Un refus dit par nous, dans la file d'une porte : rien n'est écrit, et le livre des ordres lit un « nein », pas une panne. */
export class Halt extends Error { constructor(code, text) { super(text); this.haltCode = code; } }
export const mitHalt = async (f) => { try { return await f(); } catch (e) { if (e instanceof Halt) return { ok: false, refus: { code: e.haltCode, text: e.message } }; throw e; } };

// ---- la Baustelle du plan et la période d'une phrase -----------------------------------------------------------
/** « 12.01. », « 12.01.2026 » : le jour, passé ou à venir ; sans année, le plus proche d'aujourd'hui. */
function datumAus(t, heute) {
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?$/u.exec(t); if (!m) return null; const f = (j) => { const d = new Date(Date.UTC(j, Number(m[2]) - 1, Number(m[1]))); return d.getUTCMonth() === Number(m[2]) - 1 ? d.toISOString().slice(0, 10) : null; };
  if (m[3]) return f(m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])); const j = Number(heute.slice(0, 4)); const weit = (iso) => Math.abs(Date.parse(iso) - Date.parse(heute)); return [j - 1, j, j + 1].map(f).filter(Boolean).sort((a, b) => weit(a) - weit(b))[0] || null;
}
/** « vom … bis … », une semaine, un mois, un jour → `{ ab, bis }` ; `null` : aucune période dite ; `{ falsch: true }` : illisible. */
export function zeitDit(satz, jetzt) {
  const heute = berlinTag(jetzt); const D = "(\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2})?)"; const p = new RegExp(`\\bvo[nm]\\s+${D}\\s+bis\\s+(?:zum\\s+)?${D}`, "iu").exec(satz);
  if (p) { const ab = datumAus(p[1], heute), bis = datumAus(p[2], heute); return ab && bis && ab <= bis ? { ab, bis } : { falsch: true }; }
  const mo = wocheDit(satz, jetzt); if (mo) return { ab: mo, bis: berlinTagPlus(mo, 6) }; if (kwIm(satz) != null) return { falsch: true };
  const e = new RegExp(`(?:^|\\s)${D}(?=[\\s,;]|$)`, "u").exec(satz); if (e) { const t = datumAus(e[1], heute); return t ? { ab: t, bis: t } : { falsch: true }; }
  const m = monatDit(satz, jetzt); return m ? { ab: `${m}-01`, bis: monatEnde(m) } : null;
}
/** La Baustelle du plan chargé que la phrase nomme (nom ou A-Nummer) : `{ gruppe, name }`, ou `{ halt, zeilen }`. */
export async function eineBaustelle(satz, weeks, bsp) {
  const { checklisteGrappen } = await import("../../../lib/checkliste.js"); const { OHNE_KUNDE } = await import("../../../lib/lnwPlanEingaben.js"); const alle = checklisteGrappen({ weeks }).map((g) => ({ g, name: txt(g.baustelle) || (g.namen || []).map(txt).filter(Boolean)[0] || "", kunde: txt(g.kunde) === OHNE_KUNDE ? "" : txt(g.kunde) }));
  const treffer = alle.map((x) => { const nr = (x.g.anrs || []).map(txt).some((n) => n && enthaelt(satz, n)); const w = [x.name, ...(x.g.namen || [])].map(txt).filter((n) => n && enthaelt(satz, n)).sort((a, b) => b.length - a.length)[0]; const gesagt = w || (x.g.namen || []).map(txt).find((n) => n && nennt(satz, n)) || ""; return { ...x, gesagt, rang: nr ? 1000 : w ? w.length + 1 : [x.name, ...(x.g.namen || [])].some((n) => nennt(satz, n)) ? 1 : 0 }; }).filter((x) => x.rang);
  const best = Math.max(0, ...treffer.map((x) => x.rang)); let l = treffer.filter((x) => x.rang === best); if (l.length > 1) { const k = l.filter((x) => x.kunde && enthaelt(satz, x.kunde)); if (k.length === 1) l = k; }
  const gesagt = (x) => { const n = [x.name, ...(x.g.namen || [])].map(txt).filter(Boolean); return n.filter((y) => enthaelt(satz, y)).sort((p, q) => q.length - p.length)[0] || n.find((y) => nennt(satz, y)) || x.name; };   // Z2 25.12 : heißt die Baustelle im Plan zweimal, steht auf der Karte der Name, den man gesagt hat
  if (l.length === 1) return { gruppe: l[0].g, name: l[0].gesagt || gesagt(l[0]), kunde: l[0].kunde }; const zeig = (x) => [x.name, (x.g.anrs || []).map(txt).filter(Boolean).join(", "), x.kunde].filter(Boolean).join(", ");
  return l.length ? { halt: `Mehrere Baustellen passen. Nenn bitte die A-Nummer. ${bsp}`, zeilen: [["Passt", kurz(l.map(zeig))]] } : { halt: `Wily braucht die Baustelle, so geschrieben wie im Plan. ${bsp}`, zeilen: [["Baustellen im Plan", kurz([...new Set(alle.map((x) => x.name).filter(Boolean))]) || "keine"]] };
}
const isoVon = (v) => (v instanceof Date ? isoDay(v) : txt(v).slice(0, 10)) || null;
/** Tout ce que l'Akte lit d'une Baustelle, borné à la période dite (`postfachDerGruppe`, la fonction de l'écran). `zeit` : les jours réellement couverts. */
export async function bundVon(weeks, gruppe, zeit) {
  const [{ postfachDerGruppe }, { ZEITRAUM_GEWAEHLT }] = await Promise.all([import("../../../lib/checkliste.js"), import("../../../lib/dokument/zeitraumKette.js")]);
  const bund = postfachDerGruppe(weeks, zeit ? { ...gruppe, zeitraum: { von: zeit.ab, bis: zeit.bis, art: ZEITRAUM_GEWAEHLT } } : gruppe); const z = bund && bund.zeitraum; const ab = zeit ? zeit.ab : z ? isoVon(z.von) : null, bis = zeit ? zeit.bis : z ? isoVon(z.bis) : null;
  return { bund, ab, bis, kaesten: ((bund && bund.kaesten) || []).filter((k) => k && k.key) };
}
export const zeitZeile = (ab, bis) => ["Zeitraum", ab && bis ? (ab === bis ? anzeigeTag(ab) : `${anzeigeTag(ab)} bis ${anzeigeTag(bis)}`) : "fehlt"];

// ---- une tâche pour soi, avec son texte : elle se reprend tant que personne n'y a touché ---------------------------
const koordRepo = async () => (await import("../../koordination/repository.js")).koordinationRepository;
export const vermerkAnlegen = async ({ titel, beschreibung, bis, baustelle, profil, ruf }) => { const t = await (await koordRepo()).todoSpeichern({ titel, beschreibung, baustelle, besitzerRolle: profil, ...(bis ? { deadline: bis } : {}), prioritaet: "wichtig", quelle: "selbst", clientRequestId: ruf }); return { ok: true, id: t.id }; };
export async function vermerkWeg({ titel, beschreibung, bis, profil, ergebnis } = {}) {
  const r = await koordRepo(); const s = await r.uebersicht({ drole: profil }); if (s.leseFehler) return nein("nicht_gelesen", "Die Aufgaben sind nicht gelesen. Es wird nichts geändert."); const t = (s.todos || []).find((x) => x && x.id === (ergebnis || {}).id); if (!t) return nein("weg", "Diese Aufgabe gibt es nicht mehr.");
  if (t.status !== "offen" || t.titel !== titel || txt(t.beschreibung) !== txt(beschreibung) || (t.deadline || null) !== (bis || null)) return nein("geaendert", "Diese Aufgabe wurde inzwischen geändert. Es wird nichts gelöscht."); await r.todoLoeschen(t.id, RUECKNAHME, t.quelle === "selbst" && t.besitzerRolle === profil ? {} : { rolle: profil }); return { ok: true };   // Z3 25.12 : die eigene Notiz nimmt jeder zurück, wie mit dem Papierkorb der Aufgaben
}
