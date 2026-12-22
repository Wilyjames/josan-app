// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P11 (22.12.2026) — « WAS IST SCHON BEKANNT, WAS FEHLT? » dans Kraftstoff et Finanzen (concept V2, R54 ;
//  6.5). Clé planspiel:summen_1222 (AUS : aucun pied, rien n'est chargé). La somme est celle de la V2 (l0/messung.js `summe`) :
//  un montant absent est compté à part, un vrai 0 € aussi ; tant qu'un montant manque, le total reste ouvert.
//  PUR : aucune lecture, aucune horloge, aucune écriture. Non lu → null, jamais 0.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { messwert, summe } from "../../v2/l0/messung.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { GELD_PROFILE } from "../../v2/propagation/sichtbarkeit.js";

export const SUMMEN_SCHALTER = "planspiel:summen_1222";
export function summenAn(an = schalterAn) { try { return an(SUMMEN_SCHALTER) === true; } catch { return false; } }

/** Les lieux de la ville → la section : seulement les lieux d'un domaine. */
export const SUMMEN_ORTE = Object.freeze({
  "prof.kraftstoff": "kraftstoff", "bed.kraftstoff": "kraftstoff", "mod.fuel": "kraftstoff",
  g6: "finanzen", g7: "finanzen", "mod.finanzen": "finanzen", "fn.rechnungswesen": "finanzen", "fn.buchhaltung": "finanzen",
});
export const summenTeil = (id) => { const k = String(id == null ? "" : id).trim(); return Object.prototype.hasOwnProperty.call(SUMMEN_ORTE, k) ? SUMMEN_ORTE[k] : null; };
/** Le droit : un écran que le profil ouvre déjà et qui montre ces montants. */
export const SUMMEN_RECHT = Object.freeze({ kraftstoff: Object.freeze(["fuel"]), finanzen: Object.freeze(["finanzen", "rentab", "bilanz", "monat", "quartal"]) });
/** Les totaux de factures demandent en plus le droit « Beträge sehen » (la règle des profils Geld de la V2) : un écran de statistique ne suffit pas. */
const geld = (profil) => { try { return rechtOderListe1219("sonder.v2_betraege_sehen", txt(profil), GELD_PROFILE) === true; } catch { return false; } };
export const summenErlaubt = (teil, rechte, profil) => Array.isArray(rechte) && (SUMMEN_RECHT[teil] || []).some((x) => rechte.includes(x)) && (teil !== "finanzen" || geld(profil));

const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v)).trim();
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
/** Un montant lu, ou null ; "" et une valeur illisible ne sont jamais 0. */
export const betragVon = (v) => (v == null || txt(v) === "" || typeof v === "boolean" || !Number.isFinite(Number(v)) ? null : Math.round(Number(v) * 100) / 100);

/** Les tickets reçus (la même liste que l'écran Kraftstoff) + les trajets payés dont le ticket manque. null : pas lu. `fehltBeleg` : la règle du module. */
export function kraftstoffPosten(leitstand, { fehltBeleg = () => false } = {}) {
  if (!istObj(leitstand) || !Array.isArray(leitstand.anfragen)) return null;
  const out = [];
  for (const a of leitstand.anfragen) {
    if (!istObj(a) || a.geloescht) continue;
    const da = istObj(a.beleg) && txt(a.beleg.status) && a.beleg.status !== "fehlt", offen = !da && fehltBeleg(a) === true;
    if (!da && !offen) continue;
    const ort = txt(a.schichtInfo && a.schichtInfo.baustelle);
    out.push({ id: txt(a.id), tag: tag(a.schichtInfo && a.schichtInfo.datum) || tag(da ? a.beleg.createdAt : null) || tag(a.createdAt), name: ort || "Fahrt ohne Baustelle", werte: { summe: da ? betragVon(a.beleg.belegBetrag) : null }, warum: da ? "Beleg ohne Betrag" : "Beleg fehlt" });
  }
  return out;
}

const STORNO = /^storn/i;
/** Les factures du Rechnungsausgang, chacune une fois ; une facture annulée ne compte pas. null : pas lu. */
export function rechnungsPosten(register) {
  if (!istObj(register) || !Array.isArray(register.rows)) return null;
  const gesehen = new Set(), out = [];
  for (const r of register.rows) {
    const nr = istObj(r) ? txt(r.nr) : "";
    if (!nr || gesehen.has(nr.toUpperCase())) continue;
    gesehen.add(nr.toUpperCase());
    if (STORNO.test(txt(r.status))) continue;
    out.push({ id: nr, tag: tag(r.datum), name: `Rechnung ${nr}`, werte: { summe: betragVon(r.brutto), eingang: betragVon(r.eingB), offen: betragVon(r.offen) }, warum: "Betrag fehlt" });
  }
  return out;
}

export const ZEITRAEUME = Object.freeze([Object.freeze({ id: "monat", titel: "Dieser Monat" }), Object.freeze({ id: "jahr", titel: "Dieses Jahr" }), Object.freeze({ id: "alle", titel: "Alles" })]);
/** Ce qui tombe dans la période ; une pièce sans date n'entre que dans « Alles » et se compte dans `ohneTag`. */
export function imZeitraum(posten, zeitraum, heute) {
  const vor = zeitraum === "monat" ? String(heute).slice(0, 7) : zeitraum === "jahr" ? String(heute).slice(0, 4) : "";
  return { posten: liste(posten).filter((p) => !vor || (p.tag && p.tag.startsWith(vor))), ohneTag: vor ? liste(posten).filter((p) => !p.tag).length : 0 };
}

/**
 * → { zustand: "leer"|"unbekannt"|"teilweise"|"vollstaendig", anzahl, summe (null si aucun montant connu), mitBetrag, nullen, fehlen, fehlende: [posten] }
 * mitBetrag + nullen + fehlen === anzahl, toujours.
 */
export function teilsumme(posten, feld = "summe") {
  const l = liste(posten), r = summe(l.map((p) => messwert({ wert: p.werte[feld], einheit: "€" })));
  const zustand = !l.length ? "leer" : r.zustand === "nicht_gemessen" ? "unbekannt" : r.zustand;
  return { zustand, anzahl: l.length, summe: r.summe, mitBetrag: r.bekannt - r.nullen, nullen: r.nullen, fehlen: r.fehlen, fehlende: l.filter((p) => p.werte[feld] == null).sort((a, b) => (String(b.tag || "") < String(a.tag || "") ? -1 : 1)) };
}
