// ============================================================
//  PLANSPIEL-2 · AUDIT 18.12.2026 · C1 — LECTEUR PUR « fil » : « Seit deinem letzten Blick » (étude V2·3 §E3, CV:779, CV:941).
//  Clé planspiel:audit_1218 (AUS) : aucun fichier de l'app ne l'appelle tant que l'hôte (PLANSPIEL, host/puls.js) ne lit pas
//  le Verlauf par la porte de l'app (src/lib/verlaufTabelle.js#tabelleLesen({ von, max: 200 })) et ne lui passe pas les entrées.
//  Entrée : quellen = {
//    verlauf : [entrée du Verlauf, forme eintragAusZeile : { id, ts, domaene, aktion, akteur, rolle, ref, details, … }] | null
//              (null = Verlauf pas lu → « nicht gelesen », jamais « rien ne s'est passé ») ;
//    letzterBlick : ISO — l'heure de la dernière lecture vue par cette personne (null = première fois) }.
//  Sortie : { stand, seit, eintraege: [{ id, domaene, bereich, aktion, tag, uhrzeit, rolle, wer, nachgereicht }], anzahl,
//            lohnAusgeblendet, text, nichtGelesen }.
//  Règles : dédoublonné par id ; trié du plus récent au plus ancien ; jour et heure de BERLIN ; une entrée dont l'heure d'origine
//  précède le dernier regard (rattrapée hors ligne) est « nachgereicht » ; paie (domaine lohn*) retirée et seulement comptée ;
//  le nom de l'auteur seulement pour la Leitung, sinon son rôle ; JAMAIS vorher, nachher, details, grund, dateien ni ref.
//  Pur : ni React, ni réseau, ni horloge (l'heure arrive en entrée).
// ============================================================
import { NICHT_GELESEN, LEITUNG, txt, liste, istObj } from "./innen/_innen.js";

export const AUDIT_PLANSPIEL_SCHALTER = "planspiel:audit_1218";
export const MARGE_MINUTEN = 2;
export const MAX_EINTRAEGE = 200;

/** Les domaines du Verlauf → nom allemand du quartier de la ville ; inconnu → « Sonstiges » (rien n'est deviné). */
export const BEREICH = Object.freeze({
  planung: "Planung", plan: "Planung", ln: "Leistungsnachweise", antraege: "Anträge", ketten: "Abläufe", koordination: "Koordination",
  leitstand: "Leitstand", fuhrpark: "Fuhrpark", fahrzeuge: "Fuhrpark", kraftstoff: "Kraftstoff", material: "Material", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", verwaltung: "Verwaltung", dokumente: "Verwaltung", qm: "QM", projekte: "Projekte", finanzen: "Finanzen",
  kommunikation: "Kommunikation", chat: "Kommunikation", zwilling: "Zwilling", netz: "Netz", abwesenheit: "Abwesenheit", stammdaten: "Stammdaten",
});
const LOHN = /^lohn/i;

const FMT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** ISO → { tag: "2026-12-18", uhrzeit: "07:15" } à Berlin ; illisible → null. */
export function berlinZeit(iso) {
  const d = typeof iso === "string" && iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  const t = Object.fromEntries(FMT.formatToParts(d).map((p) => [p.type, p.value]));
  return { tag: `${t.year}-${t.month}-${t.day}`, uhrzeit: `${t.hour}:${t.minute}` };
}
const ms = (iso) => { const d = typeof iso === "string" && iso ? Date.parse(iso) : NaN; return Number.isFinite(d) ? d : null; };

/** L'heure « von » à demander au Verlauf : dernier regard moins la marge (ISO), ou null (première fois : l'hôte lit le jour). */
export function vonFuer(letzterBlick) {
  const t = ms(letzterBlick);
  return t == null ? null : new Date(t - MARGE_MINUTEN * 60000).toISOString();
}

export function lesenFil(quellen = {}, { profil = null, heute = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const leitung = LEITUNG.includes(txt(profil));
  const seit = ms(q.letzterBlick) == null ? null : new Date(ms(q.letzterBlick)).toISOString();
  const stand = { heute: txt(heute) || NICHT_GELESEN, seit: seit || NICHT_GELESEN, quelle: "Verlauf (verlauf_seite)" };
  if (!Array.isArray(q.verlauf)) {
    return { stand, seit, eintraege: [], anzahl: null, lohnAusgeblendet: null, text: "Verlauf nicht gelesen",
      nichtGelesen: [{ id: "verlauf", text: "Der Verlauf wurde nicht gelesen: es ist unbekannt, was seitdem geschehen ist." }] };
  }
  const gesehen = new Set();
  let lohn = 0;
  const eintraege = [];
  for (const e of liste(q.verlauf)) {
    if (!istObj(e) || !txt(e.id) || gesehen.has(txt(e.id))) continue;
    gesehen.add(txt(e.id));
    const dom = txt(e.domaene).toLowerCase();
    if (LOHN.test(dom)) { lohn += 1; continue; }
    const z = berlinZeit(e.ts);
    eintraege.push({
      id: txt(e.id), domaene: dom || "sonstiges", bereich: BEREICH[dom] || "Sonstiges", aktion: txt(e.aktion) || NICHT_GELESEN,
      tag: z ? z.tag : NICHT_GELESEN, uhrzeit: z ? z.uhrzeit : NICHT_GELESEN, ts: ms(e.ts),
      rolle: txt(e.rolle) || NICHT_GELESEN, wer: leitung ? txt(e.akteur) || NICHT_GELESEN : null,
      nachgereicht: seit != null && ms(e.ts) != null && ms(e.ts) < ms(seit),
    });
  }
  eintraege.sort((a, b) => (b.ts ?? -Infinity) - (a.ts ?? -Infinity) || a.id.localeCompare(b.id));
  const out = eintraege.slice(0, MAX_EINTRAEGE).map(({ ts, ...r }) => r);
  const n = out.length;
  return {
    stand, seit, eintraege: out, anzahl: n, lohnAusgeblendet: lohn,
    text: seit ? `Seit deinem letzten Blick: ${n} ${n === 1 ? "Ereignis" : "Ereignisse"}` : `Heute: ${n} ${n === 1 ? "Ereignis" : "Ereignisse"}`,
    nichtGelesen: eintraege.length > MAX_EINTRAEGE ? [{ id: "mehr", text: `Mehr als ${MAX_EINTRAEGE} Ereignisse: die ältesten sind nicht gezeigt.` }] : [],
  };
}
