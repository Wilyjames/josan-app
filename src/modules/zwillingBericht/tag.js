// JUMEAU-2 · 24.12.2026 (COORD, 22:06) — « Was hat der Zwilling heute allein gemacht? », « Was macht er heute Nacht allein? » : die Aufträge des Tages und der Nacht, nach Sorte.
// PUR. Dieselben Zeilen wie die Zwilling-Steuerung (« Heute passiert ») : ausgeführt heute, Tag von Berlin, ohne den Lohn. Also dieselbe Zahl.
import { istLohnAuftrag } from "../planspiel1215/host/plan1222/motor/lauf.js";
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x == null ? "" : x).trim();
export const NACHT_ENDE = "08:00";
/** « 2026-12-24T23:05 », in Berlin ; so vergleicht man zwei Zeiten als Text. */
export function berlinUhr(x) {
  const d = new Date(x); if (x == null || Number.isNaN(d.getTime())) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((y) => [y.type, y.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
const folgetag = (tag) => new Date(Date.parse(`${tag}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
/** Bis wann die Nacht dauert : 08:00 Uhr, morgen ; nach Mitternacht heute. */
export const nachtBis = (jetzt) => { const j = berlinUhr(jetzt), tag = j.slice(0, 10); return `${j.slice(11) < NACHT_ENDE ? tag : folgetag(tag)}T${NACHT_ENDE}`; };
/** Die Person, an die ein Auftrag geht ; steht keine darin : "". */
export const personVon = (a) => { const e = (a && a.entwurf) || {}; return txt(e.ma) || txt(e.maId) || txt(e.empfaengerId); };
const personenIn = (l) => new Set(l.map(personVon).filter(Boolean)).size;
function sorten(l, gesteVon) {
  const m = new Map(); for (const a of l) { const g = gesteVon(a.geste), thema = txt(g && g.text) || "Schritt ohne Beschreibung", k = `${a.geste}`; if (!m.has(k)) m.set(k, { geste: a.geste, thema, l: [] }); m.get(k).l.push(a); }
  return [...m.values()].map((g) => ({ geste: g.geste, thema: g.thema, anzahl: g.l.length, personen: personenIn(g.l), l: g.l })).sort((a, b) => b.anzahl - a.anzahl || a.thema.localeCompare(b.thema, "de"));
}
/** Heute ausgeführt oder zurückgenommen : wie `ausListe` und der Server der Steuerung. */
export const heuteVon = (alle, jetzt) => { const tag = berlinUhr(jetzt).slice(0, 10); return L(alle).filter((a) => a && !istLohnAuftrag(a) && [a.ausgefuehrt_am, a.rueckgaengig_am].some((t) => berlinUhr(t).slice(0, 10) === tag)); };
/** Je Schritt eine kurze Zeile, für « gestern », « am Montag », « diese Woche » : getan (allein oder nach einem Ja), zurückgenommen, nicht geklappt, vorgeschlagen (wartete auf ein Ja). Ohne Namen, ohne Lohn. */
export const RUECKBLICK = 62;
export function rueckblick(l, { jetzt, gesteVon = () => null } = {}) {
  const ab = new Date(new Date(jetzt).getTime() - RUECKBLICK * 864e5).toISOString().slice(0, 10), aus = [];
  for (const a of L(l)) { if (!a || istLohnAuftrag(a)) continue; const g = gesteVon(a.geste), thema = txt(g && g.text) || "Schritt ohne Beschreibung", person = personVon(a), dazu = (zeit, art) => { const tag = berlinUhr(zeit).slice(0, 10); if (tag >= ab) aus.push({ tag, art, thema, person }); };
    if (a.stufe === 2 || a.stufe === 3) dazu(a.erstellt_am, "vorschlag"); if (a.status === "ausgefuehrt") dazu(a.ausgefuehrt_am, a.stufe === 3 ? "nachJa" : "allein"); else if (a.status === "rueckgaengig") dazu(a.rueckgaengig_am, "zurueck"); else if (a.status === "fehler") dazu(a.ausgefuehrt_am, "fehler"); }
  return aus;
}
/** @param mein (a) → ist das für diese Person ? (die Leitung : alles). → null : nicht gelesen */
export function tagUndNacht(alle, { jetzt, gesteVon = () => null, mein = () => true, gestoppt = null, domaeneVon = () => null } = {}) {
  if (!Array.isArray(alle)) return null;
  const l = heuteVon(alle, jetzt).filter(mein), getan = l.filter((a) => a.status === "ausgefuehrt"), j = berlinUhr(jetzt), bis = nachtBis(jetzt);
  const steht = (a) => { const d = domaeneVon(a.ablauf); return !!(gestoppt && d && gestoppt.has(d)); };
  const nacht = alle.filter((a) => a && !istLohnAuftrag(a) && mein(a) && ((a.status === "einspruch_frist" && berlinUhr(a.einspruch_bis) && berlinUhr(a.einspruch_bis) <= bis) || a.status === "faellig")), laeuft = nacht.filter((a) => !steht(a));
  return {
    heute: { zahl: getan.length, allein: getan.filter((a) => a.stufe !== 3).length, nachJa: getan.filter((a) => a.stufe === 3).length, zurueck: l.filter((a) => a.status === "rueckgaengig").length, fehler: l.filter((a) => a.status === "fehler").length,
      sorten: sorten(getan, gesteVon).map(({ l: z, ...g }) => ({ ...g, allein: z.filter((a) => a.stufe !== 3).length })) },
    zeilen: rueckblick(alle.filter((a) => a && mein(a)), { jetzt, gesteVon }),
    nacht: { zahl: laeuft.length, personen: personenIn(laeuft), angehalten: gestoppt ? nacht.length - laeuft.length : null, bis: bis.slice(11),
      sorten: sorten(laeuft, gesteVon).map(({ l: z, ...g }) => { const u = z.map((a) => berlinUhr(a.einspruch_bis)).filter((t) => t > j).sort(); return { ...g, ab: u.length === z.length ? u[0] : "", ids: z.filter((a) => a.darf_entscheiden !== false).map((a) => a.id) }; }) },
  };
}
