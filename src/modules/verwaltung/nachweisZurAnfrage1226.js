// ============================================================
//  26.12.2026 · ZWILLING-SMART-4 — DER HOCHGELADENE NACHWEIS GEHÖRT ZUR ANFRAGE (Schlüssel ma:nachweis_zur_anfrage_1226, geliefert AUS).
//  Die Verwaltung bittet um « SAKRA-Schein (Übung) », der Mitarbeiter schreibt « Sakra Schein 2027 ». Beim Übernehmen entstand dafür ein neuer Dokumenttyp :
//  die Anfrage blieb offen, die Karte blieb rot, und die Schicht stand weiter ohne gültigen Nachweis da.
//  Jetzt : die Karte hat einen Knopf, der den Namen einsetzt ; und ein Name, der genau EINE offene Anfrage meint, bekommt deren Typ (`typId` am Eintrag).
//  Unklar oder keine Anfrage : wie bisher. Ein medizinischer Typ wird nie genannt und nie erraten. PUR.
//  Fiche : docs/schalter/ma-nachweis-zur-anfrage-1226.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { nachweisSchluessel } from "../../lib/befaehigungen.js";
import { istMedizinisch } from "./logic.js";
import { typenDerAnforderung } from "./anforderungSammeln.js";

export const NACHWEIS_ZUR_ANFRAGE = "ma:nachweis_zur_anfrage_1226";
export const nachweisZurAnfrageAn = () => { try { return schalterAn(NACHWEIS_ZUR_ANFRAGE) === true; } catch { return false; } };
const L = (x) => (Array.isArray(x) ? x : []);
/** Wörter, die jeden Nachweis nennen : sie entscheiden nichts. */
const ALLGEMEIN = new Set(["schein", "nachweis", "neu", "neuer", "neue", "mein", "meine", "der", "die", "das", "von", "bis", "gueltig", "kopie", "foto", "scan", "pdf", "uebung", "ubung", "ausweis", "karte", "dokument"]);
const worte = (name) => nachweisSchluessel(name).split(" ").map((w) => w.replace(/(?:schein|nachweis)$/u, "") || w).filter((w) => w.length > 2 && !/^\d+$/u.test(w) && !ALLGEMEIN.has(w));

/** Die Typen, um die diese Person gerade gebeten ist, mit Namen ; ohne die medizinischen. */
export function angefragteTypen(glocken, maId, typen) {
  const ids = new Set(L(glocken).filter((n) => n && n.typ === "dokument_angefordert" && String(n.id || "").split(":")[1] === String(maId)).flatMap(typenDerAnforderung));
  return L(typen).filter((t) => t && !t.deletedAt && ids.has(t.id) && t.name && !istMedizinisch(t.kategorie) && t.medizinisch !== true);
}
/** Welcher dieser Typen ist gemeint? Derselbe Name, sonst der einzige, der ein Wort mit ihm teilt. Zwei oder keiner : null. */
export function gemeinterTyp(name, typen) {
  const k = nachweisSchluessel(name), gleich = L(typen).find((t) => nachweisSchluessel(t.name) === k); if (gleich) return gleich;
  const w = new Set(worte(name)); if (!w.size) return null;
  const l = L(typen).filter((t) => worte(t.name).some((x) => w.has(x))); return l.length === 1 ? l[0] : null;
}
/** Was am Eintrag steht : { typId } oder nichts. */
export const typAmEintrag = (name, glocken, maId, typen, an = nachweisZurAnfrageAn()) => { if (!an) return {}; const t = gemeinterTyp(name, angefragteTypen(glocken, maId, typen)); return t ? { typId: t.id } : {}; };
/** Beim Übernehmen : der Typ, den der Eintrag nennt ; sonst der einer offenen Anfrage an diese Person. `glocken` : () => die offenen Anfragen. */
export async function typBeimUebernehmen(q, typen, glocken, an = nachweisZurAnfrageAn()) {
  if (!an || !q) return null; const t = q.typId && L(typen).find((x) => x && !x.deletedAt && x.id === q.typId); if (t) return t;
  return gemeinterTyp(q.name, angefragteTypen(await Promise.resolve().then(glocken).catch(() => []), q.maId, typen));
}
/** Was die Karte einer Anfrage noch braucht : { offen: Typen mit Knopf, da: schon hochgeladen, liegt bei der Verwaltung, alles: nichts mehr zu tun }. Eine Anfrage mit einem ungenannten (medizinischen) Stück ist nie « alles ». */
export function kartenStand(n, { maId, typen, qualis, an = nachweisZurAnfrageAn() } = {}) {
  if (!an) return { offen: [], da: [], alles: false };
  const l = angefragteTypen([n], maId, typen), hat = (t) => L(qualis).some((q) => q && q.typId === t.id && !q.ausDokument && !q.deletedAt), da = l.filter(hat);
  return { offen: l.filter((t) => !hat(t)), da, alles: da.length > 0 && da.length === typenDerAnforderung(n).length };
}
/** « SAKRA-Schein — Die Verwaltung erwartet … » : der Name steht einmal da, auch wenn der Text schon mit ihm anfängt. */
export const kartenText = (n) => { const t = String((n && n.text) || ""), name = String((n && n.typName) || ""); return (name && !t.startsWith(name) ? `${name} — ` : "") + t; };
