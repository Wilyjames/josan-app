// ============================================================
//  ZWILLING · « ENTLASTUNG EINSATZLEITUNG » (M10, 03.12, lot QV-2 ; clé client zwilling:qv2_entlastung_1203).
//  Décision du 30.11 (premier usage du jumeau) : quelles étapes de l'Einsatzleitung pourraient passer à la Sicherung ou au
//  Fuhrpark ? Ce fichier SIMULE seulement (Was wäre) : il ne propose RIEN au serveur et n'écrit rien. Chaque décision par
//  étape devient un BROUILLON (zwillingEntwurf.js, art « traeger », quelle « entlastung ») tendu au lot R, qui le rejoue sur
//  les 4 dernières semaines réelles ; seule la Leitung l'übernimmt (versionné, annulable, jugé au serveur).
//
//  CRITÈRES (déterministes, testés) — une étape de l'Einsatzleitung est CANDIDATE si :
//   ① elle est classée dans le catalogue du jumeau (src/lib/zwilling/katalog.js, instantané de la prod du 28.11) ET sa
//     fonction y est la même (sinon : « nicht eingestuft », jamais proposée) ;
//   ② elle ne touche AUCUN garde-fou §7 (paie, geld, person, signatur, kunde, unumkehrbar) : jamais proposée sinon
//     (la paie et l'argent restent à un humain, niveau ≤ 1) ; LARGE, aligné sur le lot L (schrittSchutz) : un titre d'étape ou
//     un nom d'Ablauf qui dit Lohn, Geld, Wochenplan ou Plansperre est aussi protégé ;
//   ③ une fonction cible (Sicherung, Fuhrpark) a déjà une étape DANS LE MÊME Ablauf (preuve de métier) ; voisine directe
//     (nr ± 1) d'abord : une Weitergabe de moins. Sans cible dans l'Ablauf : « ohne passende Stelle ».
//  EFFET SIMULÉ : la charge (étapes ouvertes aujourd'hui, offeneJeFunktion de wasWaere.js) avant / après ; le volume et le
//  délai MESURÉS (netz_messung : n cas et médiane en jours ouvrés de l'étape, médiane de la fonction cible). Une mesure
//  illisible = « nicht gelesen » ; une étape sans cas mesuré = « nicht gemessen » ; jamais un faux « en ordre ».
//  PUR : ni React, ni I/O, ni horloge. Ids et nombres ; aucun nom de personne, aucune donnée de paie lue.
//  PLAFONDS : 200 Abläufe, 8 étapes chacun (le modèle en a 1 à 8) : calcul en O(étapes), au clic seulement.
// ============================================================
import { katalogSchritte } from "../../lib/zwilling/katalog.js";
import { schutzAusKlasse } from "../../lib/zwilling/paieSchritt.js";   // M10 (04.12) lot T14 (hier : —)
import { offeneJeFunktion } from "./wasWaere.js";
import { entwurfNeu } from "./zwillingEntwurf.js";
import { lesbarerName } from "./netzCockpit.js";

/** La fonction de l'Einsatzleitung (catalogue : ROLLE_FUNKTION.einsatzleiter) et les cibles (instantané du 28.11 :
 *  « sicherung » — Abteilung Einsatzleitung ; « fuhrpark_uebergabe » — Abteilung Fuhrpark). */
export const ENTLASTUNG_QUELLE = "einsatzleitung";
export const ENTLASTUNG_ZIELE = Object.freeze(["sicherung", "fuhrpark_uebergabe"]);
export const ENTLASTUNG_MAX_ABLAEUFE = 200;
export const ENTLASTUNG_LISTE = 40;

export const ENTLASTUNG_TEXT = Object.freeze({
  titel: "Entlastung Einsatzleitung",
  was: "Welche Schritte der Einsatzleitung könnten Sicherung oder Fuhrpark übernehmen? Nur durchgespielt — nichts wird geändert.",
  rechnen: "Durchspielen",
  zu: "Schließen",
  nicht_gelesen: "nicht gelesen",
  nicht_gemessen: "nicht gemessen",
  entscheiden: "Simulieren und entscheiden",
  nicht_verfuegbar: "Simulieren ist nicht verfügbar.",
  geoeffnet: "Als Entwurf geöffnet — bitte simulieren, dann übernehmen oder verwerfen.",
  annahme: "Vorschlag des Zwillings. Erst „Simulieren“ spielt die letzten 4 Wochen durch; übernehmen kann nur die Leitung.",
  schutz: "Lohn, Geld, Personen, Kunde, Unterschrift und Unumkehrbares bleiben, wo sie sind.",
  keine: "Keine Schritte der Einsatzleitung gefunden.",
});

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []);
const ganz = (v) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
/** Les mots qui protègent en plus du catalogue (titre d'étape, nom d'Ablauf), comme le lot L. */
export const SCHUTZ_WOERTER = /lohn|geld|wochenplan|plansperre/i;
const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const wt = (n) => (n === 1 ? "1 Werktag" : `${n} Werktage`);

/** La mesure lue (netz_messung) → { schritt(ablauf, nr), funktion(id) } ; null si illisible (erreur, forme inconnue). */
export function messungIndex(m) {
  if (!m || typeof m !== "object" || Array.isArray(m) || typeof m.fehler === "string" || !Array.isArray(m.schritte) || !Array.isArray(m.funktionen)) return null;
  const s = new Map(liste(m.schritte).map((x) => [`${txt(x.ablauf_id)}#${Number(x.nr)}`, x]));
  const f = new Map(liste(m.funktionen).map((x) => [txt(x.funktion_id), x]));
  return { tage: ganz(m.tage), schritt: (a, nr) => s.get(`${a}#${nr}`) || null, funktion: (id) => f.get(id) || null };
}

/** Les étapes encore à faire aujourd'hui à (ablauf, nr), dans les dossiers en cours (même compte que offeneJeFunktion). */
function offenAnSchritt(laufend) {
  const z = new Map(); let gezaehlt = 0;
  for (const d of liste(laufend)) {
    if (!d.kette || d.kette.abgebrochen) continue;
    const ablauf = txt(d.kette.id).split(":")[1] || "";
    if (!ablauf) continue;
    for (const s of liste(d.lage)) {
      if (gezaehlt >= 500) return z;   // le plafond de offeneJeFunktion (WAS_WAERE_MAX_SCHRITTE)
      gezaehlt += 1;
      if (s.stand === "erledigt" || s.stand === "storniert") continue;
      const k = `${ablauf}#${Number(s.nr)}`;
      z.set(k, (z.get(k) || 0) + 1);
    }
  }
  return z;
}

/**
 * → { schritte, kandidaten: [...], geschuetzt, uneingestuft, ohneZiel, lastGelesen, messungGelesen, satz }
 *  kandidat : { key, ablaufId, ablaufName, nr, titel, von, nach, nachName, nachbar, schutzFrei, last: { quelle: [vorher, nachher],
 *               ziel: [vorher, nachher], hier }, beleg: { n, median_wt, ziel_median_wt, tage } | null, belegText, wirkungText, entwurf }
 */
export function entlastungSzenario({ modelle = null, funktionen = [], laufend = null, messung, quelle = ENTLASTUNG_QUELLE, ziele = ENTLASTUNG_ZIELE, klassen = null } = {}) {   // M10 (04.12) lot T14 : + klassen (Map de paieSchritt.schrittKlassenVon ; absent : hier)
  const ms = liste(modelle).filter((m) => m.id && !m.archiviert && !m.archiviert_am).slice(0, ENTLASTUNG_MAX_ABLAEUFE);
  const fname = (id) => txt((liste(funktionen).find((f) => f.id === id) || {}).name) || lesbarerName(id);
  const mi = messung === undefined ? undefined : messungIndex(messung);
  const lastGelesen = Array.isArray(laufend);
  const offen = lastGelesen ? offeneJeFunktion(laufend) : null;
  const hier = lastGelesen ? offenAnSchritt(laufend) : null;
  const kandidaten = []; let schritte = 0; let geschuetzt = 0; let uneingestuft = 0; let ohneZiel = 0;
  for (const m of ms) {
    const st = liste(m.schritte).filter((s) => Number.isInteger(s.nr)).slice(0, 8);
    const kat = new Map(katalogSchritte(m.id).filter((k) => k.seite === "modell").map((k) => [k.nr, k]));
    for (const s of st) {
      if (s.funktion_id !== quelle) continue;
      schritte += 1;
      const k = kat.get(s.nr);
      if (!k || k.funktion !== s.funktion_id) { uneingestuft += 1; continue; }                     // ①
      const vomServer = schutzAusKlasse(klassen, m.id, s.nr);   // M10 (04.12) lot T14 : sous la clé serveur AN, la classe du juge du serveur décide ② (hier : —)
      if (vomServer ? vomServer.length > 0 : (!Array.isArray(k.schutz) || k.schutz.length || SCHUTZ_WOERTER.test(`${txt(s.titel)} ${txt(m.name)}`))) { geschuetzt += 1; continue; }   // ②
      const nachbarn = st.filter((x) => Math.abs(x.nr - s.nr) === 1 && ziele.includes(x.funktion_id));
      const imAblauf = st.filter((x) => x.nr !== s.nr && ziele.includes(x.funktion_id));
      const wahl = (nachbarn.length ? nachbarn : imAblauf).map((x) => x.funktion_id)
        .sort((a, b) => ziele.indexOf(a) - ziele.indexOf(b))[0];                                     // ③
      if (!wahl) { ohneZiel += 1; continue; }
      const nachbar = nachbarn.some((x) => x.funktion_id === wahl);
      const jetztHier = hier ? hier.get(`${m.id}#${s.nr}`) || 0 : null;
      const q0 = offen ? offen[quelle] || 0 : null; const z0 = offen ? offen[wahl] || 0 : null;
      const last = offen ? { quelle: [q0, Math.max(0, q0 - jetztHier)], ziel: [z0, z0 + jetztHier], hier: jetztHier } : null;
      let beleg = null; let belegText;
      if (mi === undefined || mi === null) belegText = ENTLASTUNG_TEXT.nicht_gelesen;
      else {
        const x = mi.schritt(m.id, s.nr); const fz = mi.funktion(wahl);
        const n = x ? ganz(x.n) : null;
        if (!n) belegText = ENTLASTUNG_TEXT.nicht_gemessen;
        else {
          beleg = { n, median_wt: ganz(x.median_wt), ziel_median_wt: fz ? ganz(fz.median_wt) : null, tage: mi.tage };
          belegText = `${mz(n, "Mal", "Mal")} in ${mi.tage || 30} Tagen` + (beleg.median_wt !== null ? `, meist ${wt(beleg.median_wt)}` : "")
            + (beleg.ziel_median_wt !== null ? ` (${fname(wahl)}: meist ${wt(beleg.ziel_median_wt)})` : "");
        }
      }
      const wirkungText = (last ? `${fname(quelle)}: ${last.quelle[0]} → ${last.quelle[1]} offen · ${fname(wahl)}: ${last.ziel[0]} → ${last.ziel[1]} offen`
        : `${ENTLASTUNG_TEXT.nicht_gelesen}`) + (nachbar ? " · eine Weitergabe weniger" : "");
      const entwurf = entwurfNeu({ art: "traeger", quelle: "entlastung", ablaufId: m.id, nr: s.nr, wert: wahl, alt: quelle,
        beleg: beleg ? { n: beleg.n, median_wt: beleg.median_wt, ziel_median_wt: beleg.ziel_median_wt, tage: beleg.tage, nachbar } : { nachbar } });
      kandidaten.push({ key: `${m.id}#${s.nr}`, ablaufId: m.id, ablaufName: txt(m.name) || lesbarerName(m.id), nr: s.nr, titel: txt(s.titel),
        von: quelle, nach: wahl, nachName: fname(wahl), nachbar, grund: nachbar ? "nachbar" : "ablauf",   // forme alignée sur le lot L (verschiebbareSchritte)
        last, beleg, belegText, wirkungText, entwurf });
    }
  }
  kandidaten.sort((a, b) => (b.beleg ? b.beleg.n : -1) - (a.beleg ? a.beleg.n : -1) || Number(b.nachbar) - Number(a.nachbar)
    || a.ablaufName.localeCompare(b.ablaufName) || a.nr - b.nr);
  const n = kandidaten.length;
  const satz = !schritte ? ENTLASTUNG_TEXT.keine
    : `Von ${mz(schritte, "Schritt", "Schritten")} der ${fname(quelle)} ${n === 1 ? "könnte 1" : `könnten ${n}`} an ${ziele.map(fname).join(" oder ")} gehen.`
      + (geschuetzt ? ` ${geschuetzt} ${geschuetzt === 1 ? "ist" : "sind"} geschützt und ${geschuetzt === 1 ? "bleibt" : "bleiben"}.` : "")
      + (ohneZiel ? ` ${ohneZiel} ohne passende Stelle im Ablauf.` : "")
      + (uneingestuft ? ` ${uneingestuft} noch nicht eingestuft.` : "");
  return { schritte, kandidaten, geschuetzt, uneingestuft, ohneZiel, lastGelesen, messungGelesen: !!mi, satz };
}
