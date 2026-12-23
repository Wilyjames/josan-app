// ============================================================
//  WORTLAUT 525 — LE LOHN-POSTFACH. « il doit egalement avoir un lohnpostfach
//  [...] bref chaque profil doit avoir un postfach » (Proprietaire, CEO, 09.10.2026).
//  Concept : docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md §4 (Lohnbuchhaltung :
//  Prüfassistent, Anträge qui touchent la paie, mois à clore, retenues
//  Kraftstoff) ; QCM 8 a) : seules les absences Urlaub et Krank entrent (la paie
//  ne lit qu'elles, n°111) — rien d'autre que personne n'a décidé.
//
//  M2.reste-non-fait, 12.11.2026. PUR : les sources du domaine, mises à la
//  forme de la coque (gemeinsam/postfachLogik.js). Chaque entrée RENVOIE à
//  l'onglet du Lohn qui la traite (`geste.seg`), elle ne copie pas le dossier ;
//  son état est celui de l'objet. Aucune seconde règle : la Klärung ouverte est
//  `offeneFaelle`, le mois clos est `geschlosseneMonate`.
//  Interrupteur AUS : read_from["postfach:lohn"] = "an".
// ============================================================
import { offeneFaelle } from "./klaerung.js";
import { geschlosseneMonate } from "../abschluss/logic.js";
import { abwesenheitInKraft } from "../abwesenheit/regeln.js";
import { euro } from "../../lib/format.js";
import { POSTFACH_STAND, quelleOk, quelleStumm } from "../gemeinsam/postfachLogik.js";

export const LOHN_POSTFACH_SCHALTER = "postfach:lohn";
export const lohnPostfachAn = (karte) => !!karte && typeof karte === "object" && karte[LOHN_POSTFACH_SCHALTER] === "an";

export const LOHN_POSTFACH_QUELLEN = Object.freeze([
  { id: "klaerung", label: "Klärungsfälle", herkunft: "Lohn · Klärung" },
  { id: "abzuege", label: "Kraftstoff-Abzüge zur Bestätigung", herkunft: "Lohn · Abzüge" },
  { id: "monate", label: "Lohnmonate abzuschließen", herkunft: "Lohn · Monatsabschluss" },
  { id: "abwesenheiten", label: "Urlaub und Krank (lohnwirksam)", herkunft: "Anträge · Abwesenheiten" },
]);
const HERKUNFT = Object.fromEntries(LOHN_POSTFACH_QUELLEN.map((q) => [q.id, q.herkunft]));

const tag = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x || "")) ? String(x).slice(0, 10) : null);
const vorMonat = (ym, n) => { const [y, m] = ym.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 - n, 1)); return d.toISOString().slice(0, 7); };

/** Une source qui n'a pas pu lire se dit muette (null = pas encore lue). */
const lesen = (id, daten, fehler, bauen) => {
  if (fehler) return quelleStumm(id, typeof fehler === "string" ? fehler : "nicht lesbar");
  if (daten == null) return quelleStumm(id, "nicht geladen");
  return quelleOk(id, bauen(daten));
};

export function klaerungQuelle(liste, fehler = null) {
  return lesen("klaerung", liste, fehler, (l) => offeneFaelle(l).map((f) => ({
    id: "klaerung:" + (f.id || f.nummer || f.name), domaene: "lohn", art: "klaerung",
    titel: `${f.nummer ? f.nummer + " · " : ""}${f.name || "—"} · ${f.status || "Klärung erforderlich"}`,
    objekt: f.name || null, zeitraum: f.monat || null, frist: tag(f.frist),
    stand: !f.status || f.status === "Klärung erforderlich" ? POSTFACH_STAND.NEU : POSTFACH_STAND.IN_ARBEIT,
    herkunft: HERKUNFT.klaerung, geste: { seg: "klaerung" }, datum: f.createdAt || f.angelegtAm || null,
  })));
}

export function abzugQuelle(lohnabzuege, fehler = null) {
  return lesen("abzuege", lohnabzuege, fehler, (l) => (l || []).filter((a) => a && a.status !== "storniert").map((a) => ({
    id: "abzug:" + a.id, domaene: "lohn", art: "abzug",
    titel: `Kraftstoff-Abzug · ${a.maName || a.maId || "—"} · ${a.betrag != null ? euro(a.betrag) : "—"}`,
    objekt: a.maName || a.maId || null, zeitraum: a.monat || null,
    stand: a.status === "vorgeschlagen" ? POSTFACH_STAND.NEU : POSTFACH_STAND.ERLEDIGT,
    herkunft: HERKUNFT.abzuege, geste: { seg: "abzuege" }, datum: a.createdAt || null,
  })));
}

/** Les trois mois avant celui d'aujourd'hui qui ne sont pas clos. */
export function monateQuelle(abschluss, heuteIso, fehler = null) {
  return lesen("monate", abschluss, fehler, (S) => {
    const h = tag(heuteIso); if (!h) return [];
    const zu = new Set(geschlosseneMonate(S));
    const out = [];
    for (let n = 1; n <= 3; n++) {
      const m = vorMonat(h.slice(0, 7), n);
      if (zu.has(m)) continue;
      out.push({ id: "monat:" + m, domaene: "lohn", art: "monat", titel: `Lohnmonat ${m.slice(5, 7)}.${m.slice(0, 4)} ist noch nicht abgeschlossen`,
        objekt: m, zeitraum: m, stand: POSTFACH_STAND.NEU, herkunft: HERKUNFT.monate, geste: { seg: "monat", monat: m }, datum: m + "-01" });
    }
    return out;
  });
}

/** Urlaub et Krank approuvés (en vigueur) : ils touchent la paie (QCM 8 a) — lus, déjà décidés. */
export function abwesenheitQuelle(antraege, heuteIso, fehler = null) {
  return lesen("abwesenheiten", antraege, fehler, (l) => {
    const h = tag(heuteIso); const ab = h ? vorMonat(h.slice(0, 7), 2) + "-01" : "";
    return (Array.isArray(l) ? l : []).filter((a) => a && (a.typ === "urlaub" || a.typ === "krank") && a.von
      && abwesenheitInKraft(a) && String(a.bis || a.von) >= ab).map((a) => ({
      id: "abw:" + (a.id || `${a.name}|${a.von}`), domaene: "lohn", art: a.typ,
      titel: `${a.typ === "krank" ? "Krank" : "Urlaub"} · ${a.name || "—"} · ${a.von}${a.bis && a.bis !== a.von ? " – " + a.bis : ""}`,
      objekt: a.name || null, zeitraum: String(a.von).slice(0, 7), stand: POSTFACH_STAND.ERLEDIGT,
      herkunft: HERKUNFT.abwesenheiten, geste: { seg: "monat" }, datum: a.von,
    }));
  });
}
