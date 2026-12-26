// ============================================================
//  V2 · ANSCHLUSS · juges/dokumente.js (plan 1217, V2-RACCORD LOT 4c) — LE DOSSIER PERSONNEL SANS PAIE.
//  `maPlanbar` de la maison (verwaltung/logic.js) tire la paie par son module (lohn.js, woche.js…) : la V2 ne l'importe pas.
//  Ici, la RÈGLE LOCALE de `maPlanbarRoh` réécrite à partir des données de state:verwaltung (dokumentTypen, maDokumente),
//  avec les seules briques PURES de la maison, importées telles quelles :
//   · verwaltung/pflichtAusnahme.js `pflichtRestFunktionen` (Pflicht Bahnarzt / Psycho : Helfer, BAE, SAS exemptés) ;
//   · verwaltung/bestandsschutzErneuerung.js `bestandsschutzBleibt`, verwaltung/pruefungNachAenderung.js (clés de la maison) ;
//   · verwaltung/sipo425.js `sipoPlanbarBauen` (Sipo couvert ⇒ 425 couvert, clé funktion.sipo_425) — l'enveloppe EXACTE ;
//   · lib/funktionen.js, lib/format.js, lib/schalterKarte.js.
//  Recopié (banc d'empreinte contre la source : une modification de la source fait rougir) : PRUEF_STICHTAG, PRUEF_STATUS,
//  la clef de fonction, istVoraussetzung, betroffeneFunktionen, tageBis, dokumentPruefung, dokumentRegel, strengFuer.
//  Hors de la règle locale, et donc NON jugé ici (la source reste « nicht gelesen », jamais « planbar ») :
//   · pièces médicales masquées : l'hôte ne passe PAS le dossier, sauf s'il a déjà le oui / non du serveur (23.12.2026) :
//     alors l'hôte dépose aussi ce juge-là (medizinRichterSetzen, par lib/v2Zufuhr.js), et ces types se jugent par lui, comme dans la maison ;
//   · lecture de state:verwaltung tombée (leseFehlerUrteil) : pas de dossier → « nicht gelesen ».
//  Rendu : { planbar, gruende[{ typId, typName, funktionen, fehlt?, ablaufAm?, pruef? }] } (forme de la maison, sans `hinweise`).
// ============================================================
import { funktionsCode, funktionsLabel, mitStandardFunktion } from "../../../../lib/funktionen.js";
import { clean } from "../../../../lib/format.js";
import { readFromKarte } from "../../../../lib/schalterKarte.js";
import { pflichtRestFunktionen } from "../../../verwaltung/pflichtAusnahme.js";
import { bestandsschutzBleibt } from "../../../verwaltung/bestandsschutzErneuerung.js";
import { pruefungNachAenderungAn } from "../../../verwaltung/pruefungNachAenderung.js";
import { sipoPlanbarBauen } from "../../../verwaltung/sipo425.js";

export const PRUEF_STICHTAG = "2026-08-04";
export const PRUEF_STATUS = Object.freeze(["geprueft", "unklar", "ungueltig"]);
const DOKUMENT_REGELN = ["nur_abgelaufen", "auch_fehlend"];

const fnSchluessel = (x) => funktionsCode(x) || clean(x).toUpperCase().replace(/\s+/g, " ");
export function funktionsSchluessel(funktionen) {
  const liste = Array.isArray(funktionen) ? funktionen : (funktionen == null ? [] : [funktionen]);
  return [...new Set(liste.map(fnSchluessel).filter(Boolean))];
}
const ausnahmeSchluessel = (funktionen) => { const k = funktionsSchluessel(funktionen); return k.length ? k : funktionsSchluessel(mitStandardFunktion([])); };
const pflichtRest = (typ, funktionen) => pflichtRestFunktionen(typ, funktionen == null ? null : ausnahmeSchluessel(funktionen));
export const voraussetzungsFunktionen = (typ) => funktionsSchluessel((typ && typ.voraussetzungFuerFunktionen) || []);

export function istVoraussetzung(typ, funktionen) {
  if (!typ) return false;
  if (typ.pflicht) { const rest = pflichtRest(typ, funktionen); return rest === null || rest.length > 0; }
  const fuer = voraussetzungsFunktionen(typ);
  if (!fuer.length) return false;
  if (funktionen === undefined || funktionen === null) return true;
  const hat = new Set(funktionsSchluessel(funktionen));
  return fuer.some((c) => hat.has(c));
}
export function betroffeneFunktionen(typ, funktionen) {
  if (typ && typ.pflicht) return pflichtRest(typ, funktionen) || [];
  if (!typ) return [];
  const fuer = voraussetzungsFunktionen(typ);
  if (!fuer.length) return [];
  const hat = funktionsSchluessel(funktionen);
  if (!hat.length) return fuer;
  return fuer.filter((c) => hat.includes(c));
}
/** Jours (minuit local) jusqu'à l'échéance ; null si illisible. */
export function tageBis(iso, now = new Date()) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d)) return null;
  d.setHours(0, 0, 0, 0);
  const n0 = new Date(now); n0.setHours(0, 0, 0, 0);
  return Math.round((d - n0) / 86400000);
}
export function dokumentPruefung(d) {
  if (d && d.pruefung && PRUEF_STATUS.includes(d.pruefung.status)) return d.pruefung.status;
  if (d && d.pruefungOffenSeit && pruefungNachAenderungAn()) return "ungeprueft";
  if (d && String(d.createdAt || "").slice(0, 10) < PRUEF_STICHTAG && bestandsschutzBleibt(d)) return "geprueft";
  return "ungeprueft";
}
export const dokumentRegel = (e) => (e && DOKUMENT_REGELN.includes(e.dokumentRegel) ? e.dokumentRegel : "nur_abgelaufen");

// la case « streng » par fonction (plansperre.je_funktion = "ein") — types serveur (médical / sans catégorie) exclus
const plansperreJeFunktionAn = () => { try { return readFromKarte()["plansperre.je_funktion"] === "ein"; } catch { return false; } };
const serverTyp = (t) => !!t && (!String(t.kategorie == null ? "" : t.kategorie).trim() || t.kategorie === "medizinisch");
const code = (x) => funktionsCode(x) || String(x == null ? "" : x).trim().toUpperCase().replace(/\s+/g, " ");
const hatFeld = (typ, feld, c) => (typ && Array.isArray(typ[feld]) ? typ[feld] : []).some((x) => code(x) === c);
export function strengFuer(typ, schluessel) {
  if (!plansperreJeFunktionAn() || !typ || typ.pflicht || serverTyp(typ) || !Array.isArray(schluessel)) return [];
  return schluessel.filter((k) => hatFeld(typ, "fehltSperrtFuerFunktionen", k) && hatFeld(typ, "voraussetzungFuerFunktionen", k));
}

/** La règle locale de la maison (maPlanbarRoh), sans les branches serveur. */
export function maPlanbarLokal(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null) {
  const typById = new Map((dokumentTypen || []).map((t) => [t.id, t]));
  const jeTyp = new Map();
  for (const d of maDokumente || []) {
    if (!d || d.deletedAt) continue;
    const t = typById.get(d.typId);
    if (!t || !istVoraussetzung(t, funktionen)) continue;
    const gueltig = !d.ablaufAm || tageBis(d.ablaufAm, now) >= 0;
    const pruef = dokumentPruefung(d);
    const zaehlt = gueltig && pruef === "geprueft";
    const bisher = jeTyp.get(d.typId);
    if (!bisher || (zaehlt && !bisher.zaehlt) || (zaehlt === bisher.zaehlt && String(d.ablaufAm || "") > String(bisher.dok.ablaufAm || "")))
      jeTyp.set(d.typId, { dok: d, gueltig, pruef, zaehlt, typName: t.name, funktionen: betroffeneFunktionen(t, funktionen) });
  }
  const gruende = [...jeTyp.values()].filter((x) => !x.zaehlt).map((x) => ({ dokumentId: x.dok.id, typId: x.dok.typId, typName: x.typName, funktionen: x.funktionen,
    ...(x.gueltig ? { pruef: x.pruef } : {}), ...(!x.gueltig && x.dok.ablaufAm ? { ablaufAm: x.dok.ablaufAm } : {}) }));
  if (dokumentRegel(einstellungen) === "auch_fehlend") {
    for (const t of dokumentTypen || []) {
      if (!istVoraussetzung(t, funktionen) || jeTyp.has(t.id)) continue;
      gruende.push({ dokumentId: null, typId: t.id, typName: t.name, fehlt: true, funktionen: betroffeneFunktionen(t, funktionen) });
    }
  } else if (funktionen != null) {
    const ks = funktionsSchluessel(funktionen);
    for (const t of dokumentTypen || []) { const fs = strengFuer(t, ks); if (fs.length && !jeTyp.has(t.id)) gruende.push({ dokumentId: null, typId: t.id, typName: t.name, fehlt: true, funktionen: fs }); }
  }
  const alleFunktionen = gruende.some((g) => !(g.funktionen || []).length);
  return { planbar: gruende.length === 0, gruende, gesperrteFunktionen: alleFunktionen ? [] : [...new Set(gruende.flatMap((g) => g.funktionen || []))], alleFunktionen };
}

let MEDIZIN = null;   // (docs, typen, funktionen, now, einstellungen, opt, h) → urteil, ou null : rien n'est masqué, ou pas de réponse du serveur
export function medizinRichterSetzen(f) { MEDIZIN = typeof f === "function" ? f : null; }
export const maPlanbarHilfen = { maPlanbar: (a, b, c, d, e) => maPlanbarLokal(a, b, c, d, e), istVoraussetzung, betroffeneFunktionen, funktionsSchluessel, ausnahmeSchluessel };

const SIPO = sipoPlanbarBauen({
  maPlanbarRoh: (docs, typen, fn, now, e, opt) => (MEDIZIN && MEDIZIN(docs, typen, fn, now, e, opt, maPlanbarHilfen)) || maPlanbarLokal(docs, typen, fn, now, e),
  maPlanbarFuerEinsaetzeRoh: () => null, voraussetzungsFunktionen, tageBis, dokumentPruefung, funktionsLabel, funktionenVon: () => [],
});
/** `maPlanbar` sans paie : la règle locale + l'enveloppe Sipo⇒425 de la maison. Même signature que la maison. */
export function maPlanbarOhneLohn(maDokumente, dokumentTypen, funktionen, now = new Date(), einstellungen = null, opt = null) {
  return SIPO.maPlanbar(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt && opt.lohn ? { ...opt, lohn: false } : opt);
}
