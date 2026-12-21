// ============================================================
//  V2 · AUDITRESTE · reste.js (compte 2, fenêtre C2-AUDIT-RESTE, lot interne I8, 19.12.2026) — LES ÉCARTS DES AUDITS
//  DU COMPTE 2 QUI RESTAIENT OUVERTS ET SE CORRIGENT SANS TOUCHER UN MOTEUR ACTIVÉ NI UNE ZONE DU COMPTE 1.
//  Rapport : docs/plan-1217/audit/AUDIT-RESTE-C2.md. AJOUT SEULEMENT : zeit/zahlen.js, zeit/lage.js, zeit/vertraege.js,
//  dossier/beziehung.js et kern/vertrag.js (aktiviert ou contrat R-A) sont lus, jamais modifiés ; leur sortie ne change pas.
//   · R-1  (AUDIT-06 A06-5, concept 6.5) fristStandDatiert : le rouge porte « une date ET un responsable » → la date
//          d'échéance (Europe/Berlin) est écrite dans le texte ; sans responsable, jamais rouge (comme fristStand).
//   · R-2  (AUDIT-06 A06-6, concept 6.6) umfangAbgleich : « même périmètre » recoupe aussi sites, états d'annulation,
//          version du plan et dernier maillon mesurable commun ; une source absente est dite « nicht gelesen ».
//   · R-3  (AUDIT-02-03 2.3b, concept 2.3) machbarkeitMitPaar : « gemeinsame Besetzung noch offen » n'est dit que si le
//          contrôle commun n'a PAS tourné ; s'il a tourné sans résultat lu → « Ergebnis … nicht gelesen ».
//   · R-4  (AUDIT-07 7.6 n° 2) nachPrioritaet : priorité contractuelle par poste/engagement (champ `prioritaet` lu s'il
//          existe) ; absente → ordre d'entrée gardé et « Priorität nicht gelesen ». kern/vertrag.js inchangé.
//   · R-5  (AUDIT-07 7.3 n° 9) praeferenzenStand : les préférences véhicule, matériel, projet, bureau ; aucune n'est lue
//          dans l'app aujourd'hui → chacune « nicht gelesen », rangée en dernier, jamais inventée.
//   · R-6  (AUDIT-04-05 5.3) bindungEinheitlich : un seul vocabulaire de la relation (pflicht · alternativ · fakultativ ·
//          provisorisch) pour dossier/beziehung.js BINDUNGEN et zeit/vertraege.js RELATION_ARTEN.
//   · R-7  (AUDIT-02-03 2.4c, concept 2.4) variantenBericht : chaque résultat du Vergleich dit les objets recalculés, les
//          objets inchangés et les sources non lues (via zeit/lage.js vergleichBericht, aktiviert, inchangé).
//  Clé : concept:v2_audit_reste_1219 (./schalter.js), livrée AUS ; ce module est PUR et ne la lit pas.
//  Textes allemands, « Std. », « nicht gelesen ». Aucun nom réel, aucun motif d'absence, aucune paie, aucun projet automatisé.
// ============================================================
import { fristStand, angleichen } from "../zeit/zahlen.js";
import { deckungUndMachbarkeit, vergleichBericht } from "../zeit/lage.js";
import { BINDUNGEN } from "../dossier/beziehung.js";
import { RELATION_ARTEN } from "../zeit/vertraege.js";
import { berlinTeile } from "../kern/index.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (l) => (Array.isArray(l) ? l : []);
const NG = "nicht gelesen";
export const datumText = (m, datumFmt = null) => { const t = berlinTeile(m); return typeof datumFmt === "function" ? `${datumFmt(t.tag)} ${t.uhr}` : `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}. ${t.uhr}`; };   // I163e : `datumFmt` = anzeigeDatum sous fix:datum_anzeige_1219, passé par l'appelant (reste.js garde ses seuls imports zeit/dossier/kern) ; AN → « 18.12.2026 21:05 »

// ------------------------------------------------------------
//  R-1 · 6.5 : rouge seulement avec une date ET un responsable — la date est écrite
// ------------------------------------------------------------
/** Même entrée que zeit/zahlen.js fristStand ; seul le texte de « überfällig » gagne la date (Europe/Berlin). */
export function fristStandDatiert(o = {}, jetzt, datumFmt = null) {   // I163e : aucun écran ne l'appelle aujourd'hui ; l'appelant passe `datumAnzeigeAn() === true ? anzeigeDatum : null`
  const r = fristStand(o, jetzt);
  if (r.stand !== "ueberfaellig") return r;
  const seit = `seit ${datumText(o.faelligAm, datumFmt)}`;
  return r.ton === "gefahr"
    ? { ...r, faellig: datumText(o.faelligAm, datumFmt), text: `überfällig ${seit} · zuständig: ${txt(o.verantwortlich)}` }
    : { ...r, faellig: datumText(o.faelligAm, datumFmt), text: `überfällig ${seit} · zuständig unbekannt` };
}

// ------------------------------------------------------------
//  R-2 · 6.6 geste 2 : même périmètre complet
// ------------------------------------------------------------
export const UMFANG_FELDER = Object.freeze([
  { key: "orte", wort: "Baustellen" },
  { key: "storno", wort: "Stornostände" },
  { key: "planVersion", wort: "Planversion" },
  { key: "letztesGlied", wort: "letztes messbares Glied" },
]);
const stornoVon = (x) => (x.schichten || []).filter((s) => txt(s.id) && typeof s.storniert === "boolean")
  .map((s) => `${s.id}:${s.storniert ? "storniert" : "aktiv"}`).sort();
const feldWert = (x, key) => {
  if (key === "orte") return Array.isArray(x.orte) ? [...x.orte].map(txt).filter(Boolean).sort().join(",") : null;
  if (key === "storno") { const l = stornoVon(x); return l.length ? l.join(",") : null; }
  const v = txt(x[key]);
  return v || null;
};
/**
 * a, b : comme angleichen, plus optionnels { orte: [...], planVersion, letztesGlied, schichten[].storniert }.
 * @returns angleichen(a, b) + { umfang: { gleich, unterschiede[], nichtGelesen[], text } }
 */
export function umfangAbgleich(a, b) {
  const basis = angleichen(a, b);
  const unterschiede = [], nichtGelesen = [];
  for (const f of UMFANG_FELDER) {
    const va = feldWert(a, f.key), vb = feldWert(b, f.key);
    if (va == null || vb == null) nichtGelesen.push(f.wort);
    else if (va !== vb) unterschiede.push(f.wort);
  }
  const gleich = basis.gleicheBasis && unterschiede.length === 0 && nichtGelesen.length === 0;
  const text = gleich ? "Gleicher Umfang: Zeitraum, Baustellen, Stornostände, Planversion und letztes Glied stimmen überein"
    : [!basis.gleicheBasis ? "Zeiträume verschieden" : "", unterschiede.length ? `verschieden: ${unterschiede.join(", ")}` : "",
      nichtGelesen.length ? `${NG}: ${nichtGelesen.join(", ")}` : ""].filter(Boolean).join(" · ");
  return { ...basis, umfang: Object.freeze({ gleich, unterschiede, nichtGelesen, text }) };
}

// ------------------------------------------------------------
//  R-3 · 2.3 : la phrase « gemeinsame Besetzung noch offen » suit le contrôle commun réel
// ------------------------------------------------------------
/** @param paar le contrôle commun a-t-il tourné (hotfix:machbarkeit_paar_1215) ? false → la phrase du concept reste. */
export function machbarkeitMitPaar({ deckung, machbarkeit, gemeinsam = null, paar = false }) {
  const r = deckungUndMachbarkeit({ deckung, machbarkeit, gemeinsam });
  if (gemeinsam || !paar) return r;
  return { ...r, zeilen: r.zeilen.map((z) => (z.key === "machbarkeit"
    ? { ...z, satz: `${machbarkeit.offen} offene Stellen einzeln und gemeinsam geprüft · Ergebnis der gemeinsamen Prüfung ${NG}` } : z)) };
}

// ------------------------------------------------------------
//  R-4 · 7.6 : priorité contractuelle
// ------------------------------------------------------------
/**
 * @param bedarfe [{ engagementId, prioritaet? (entier ≥ 1, 1 = la plus haute, lu du contrat), geschuetzt? }]
 * @returns { reihenfolge: [ids], quelle: "Vertrag"|"Eingabereihenfolge"|"gemischt", nichtGelesen: [ids], text }
 *   Ordre : priorité lue (croissante) d'abord, puis engagements protégés, puis l'ordre d'entrée ; jamais de priorité inventée.
 */
export function nachPrioritaet(bedarfe = []) {
  const l = liste(bedarfe).map((b, i) => ({ id: txt(b.engagementId), i, p: Number.isInteger(b.prioritaet) && b.prioritaet >= 1 ? b.prioritaet : null, g: b.geschuetzt === true }))
    .filter((x) => x.id);
  const sortiert = [...l].sort((a, b) => (a.p == null) - (b.p == null) || (a.p ?? 0) - (b.p ?? 0) || (b.g - a.g) || a.i - b.i);
  const nichtGelesen = l.filter((x) => x.p == null).map((x) => x.id);
  const quelle = !l.length ? "Eingabereihenfolge" : nichtGelesen.length === 0 ? "Vertrag" : nichtGelesen.length === l.length ? "Eingabereihenfolge" : "gemischt";
  return Object.freeze({ reihenfolge: sortiert.map((x) => x.id), quelle, nichtGelesen,
    text: nichtGelesen.length ? `Vertragliche Priorität ${NG} für: ${nichtGelesen.join(", ")} · Reihenfolge der Eingabe, geschützte Zusagen zuerst` : "Reihenfolge nach vertraglicher Priorität" });
}

// ------------------------------------------------------------
//  R-5 · 7.3 : préférences — rien de lu, rien d'inventé
// ------------------------------------------------------------
export const PRAEFERENZEN = Object.freeze([
  { key: "fahrzeug_rueckweg", bereich: "Fahrzeug", text: "praktischer Rückweg" },
  { key: "fahrzeug_standzeit", bereich: "Fahrzeug", text: "kurze Standzeit" },
  { key: "fahrzeug_ersatz", bereich: "Fahrzeug", text: "Ersatzfahrzeug frei" },
  { key: "material_transfers", bereich: "Material", text: "weniger Transfers" },
  { key: "material_reserve", bereich: "Material", text: "Reserve halten" },
  { key: "projekt_regelmaessig", bereich: "Projekt", text: "regelmäßige Nutzung" },
  { key: "buero_verteilen", bereich: "Büro", text: "Warteschlange verteilen" },
]);
/**
 * @param gelesen { [key]: { wert, quelle } } — seulement ce qu'une source a vraiment lu (aujourd'hui : rien).
 * @returns [{ key, bereich, text, stand: "gelesen"|"nicht gelesen", wert, quelle, rang }] — les non lues en dernier.
 */
export function praeferenzenStand(gelesen = {}) {
  const g = gelesen && typeof gelesen === "object" ? gelesen : {};
  const l = PRAEFERENZEN.map((p, i) => {
    const x = g[p.key];
    const ok = x && typeof x === "object" && x.wert != null && txt(x.quelle);
    return { ...p, i, stand: ok ? "gelesen" : NG, wert: ok ? x.wert : null, quelle: ok ? txt(x.quelle) : null };
  });
  return l.sort((a, b) => (a.stand === NG) - (b.stand === NG) || a.i - b.i)
    .map(({ i, ...p }, rang) => Object.freeze({ ...p, rang: rang + 1, satz: `${p.bereich}: ${p.text} · ${p.stand === NG ? `${NG}, zählt zuletzt` : p.quelle}` }));
}

// ------------------------------------------------------------
//  R-6 · 5.3 : un seul vocabulaire de la relation
// ------------------------------------------------------------
export const BINDUNG_EINHEITLICH = Object.freeze(["pflicht", "alternativ", "fakultativ", "provisorisch"]);
const UEBERSETZUNG = Object.freeze({
  pflicht: "pflicht", alternativ: "alternativ", alternative: "alternativ",
  fakultativ: "fakultativ", optional: "fakultativ", provisorisch: "provisorisch", vorlaeufig: "provisorisch",
});
/** Un mot de BINDUNGEN (dossier) ou de RELATION_ARTEN (zeit) → le mot unique ; inconnu → null (jamais deviné). */
export function bindungEinheitlich(art) {
  const a = txt(art);
  if (!BINDUNGEN.includes(a) && !RELATION_ARTEN.includes(a)) return null;
  return UEBERSETZUNG[a] || null;
}

// ------------------------------------------------------------
//  R-7 · 2.4 : chaque résultat du Vergleich dit ce qu'il a recalculé
// ------------------------------------------------------------
/**
 * @param variante { engagementIds: [ids] }      engagements recalculés par la variante
 * @param welt     { engagements[], personal?.quellen, fahrzeug?.quellen, betten?, material? } (état de référence, copie)
 */
export function variantenBericht(variante = {}, welt = {}) {
  const neu = liste(variante.engagementIds).map(txt).filter(Boolean);
  const alle = liste(welt.engagements).map((e) => txt(e.engagementId)).filter(Boolean);
  const quellen = { ...((welt.personal && welt.personal.quellen) || {}), ...((welt.fahrzeug && welt.fahrzeug.quellen) || {}) };
  if (welt.betten == null) quellen.Unterkünfte = NG;
  if (welt.material == null) quellen.Material = NG;
  return vergleichBericht({ neuBerechnet: neu, unveraendert: alle.filter((id) => !neu.includes(id)), quellen });
}
