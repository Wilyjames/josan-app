// JOSAN HANDELN 12 (24.12.2026) — LES OUTILS COMMUNS DU GROUPE « projekt » : lire un magasin sans confondre « tombé » et « rien », trouver un projet, un Kunde, une semaine.
import { txt, klein, stand, kwIm } from "../handelnBueroHilfe.js";
import { berlinTag, berlinTagPlus, isoWeek } from "../../../lib/dates.js";

export const kurz = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));
/** « Kopf: Text » ; sans deux-points, tout est la tête. */
export const teilen = (satz) => { const i = satz.search(/:\s/u); return i > 0 ? { kopf: satz.slice(0, i), text: txt(satz.slice(i + 1)) } : { kopf: satz, text: "" }; };
export const ohneEnde = (s) => txt(s).replace(/^["„“»«,;\s]+|["“”»«.!,;\s]+$/gu, "");
const flach = (s) => ` ${klein(s).replace(/[^\p{L}\d]+/gu, " ").trim()} `;
/** Le mot entier, jamais un morceau : « A-1 » n'est pas dans « A-10 ». */
export const enthaelt = (satz, wort) => { const w = flach(wort); return w.trim().length > 0 && flach(satz).includes(w); };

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
/** Le projet dit : un numéro d'abord, puis le titre ou la Baustelle, le plus long gagne. `genannt` : ce que la phrase disait. */
export function projektFinden(satz, projekte) {
  const treffer = [];
  for (const p of projekte) { if (!p || p.geloescht) continue;
    const nr = [p.pnr, ...(p.anrs || [])].map(txt).find((x) => x && enthaelt(satz, x)); if (nr) { treffer.push({ p, w: nr, rang: 1000 }); continue; }
    const name = [p.titel, ...(p.baustellen || [])].map(txt).filter((x) => x && enthaelt(satz, x)).sort((a, b) => b.length - a.length)[0]; if (name) treffer.push({ p, w: name, rang: name.length }); }
  const best = Math.max(0, ...treffer.map((t) => t.rang)); const l = treffer.filter((t) => t.rang === best);
  return l.length === 1 ? { projekt: l[0].p, genannt: l[0].w } : { mehrere: l.map((t) => t.p) };
}
export const projektZeile = (p) => [projektName(p), nummern(p), txt(p.kunde)].filter(Boolean).join(", ");
/** `{ projekt }`, ou `{ halt, zeilen }` avec ce qui existe et une phrase complète. */
export function einProjekt(satz, projekte, bsp) {
  const r = projektFinden(satz, projekte); if (r.projekt) return r;
  if (r.mehrere.length) return { halt: `Mehrere Projekte passen. Nenn bitte die Nummer. ${bsp}`, zeilen: [["Passt", kurz(r.mehrere.map(projektZeile))]] };
  return { halt: `Josan braucht das Projekt, so geschrieben wie in der App. ${bsp}`, zeilen: projekte.length ? [["Projekte", kurz(projekte.map(projektName))]] : [["Projekte", "noch keins in der App"]] };
}

export const montag = (iso) => { let mo = iso; while (new Date(`${mo}T12:00:00Z`).getUTCDay() !== 1) mo = berlinTagPlus(mo, -1); return mo; };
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
