// ============================================================
//  V2 · ABLÄUFE JE DOSSIER (compte 3, 20.12.2026, lot concept:v2_ablaeufe_dossier_1220) — concept 2.1, « Entscheidungen & Abläufe » :
//  « Ouvrir les étapes, les regrouper par dossier et compter séparément processus, étapes et décisions. »
//  Le moteur est src/modules/v2/bildschirme/bildschirme.js#ablaeufeNachDossier (pur, déjà en prod, sans appelant jusqu'ici).
//  Ce fichier est PUR (aucun import de clé réseau, aucune horloge) : il transforme la lecture réelle des dossiers en cours
//  (ablaufGesten.liste() → { ketten: [{ kette, lage }] }) en entrées du moteur, puis en lignes d'écran.
//  Clé concept:v2_ablaeufe_dossier_1220, livrée AUS, ET concept:v2_echte_daten_1217 AN : sinon rien ne s'affiche, rien n'est lu.
//  Rien d'inventé : une lecture tombée → « nicht gelesen » ; les décisions du Netz ne viennent pas de cette lecture →
//  « nicht gelesen » tant qu'un hôte ne les fournit pas ; jamais 0 pour une valeur non lue. Aucun identifiant à l'écran.
//  Fiche : docs/schalter/concept-v2-ablaeufe-dossier-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../v2/anschluss/schalter.js";
import { ablaeufeNachDossier, NICHT_GELESEN } from "../../v2/bildschirme/bildschirme.js";

export const ABLAEUFE_DOSSIER_SCHALTER = "concept:v2_ablaeufe_dossier_1220";
/** Seul « an » allume, et seulement avec les données réelles (concept:v2_echte_daten_1217 AN). */
export const ablaeufeDossierAn = () => { try { return schalterAn(ABLAEUFE_DOSSIER_SCHALTER) === true && v2EchteDatenAn() === true; } catch { return false; } };

export const DOSSIER_TEXT = Object.freeze({
  titel: "Abläufe je Dossier",
  nicht_gelesen: "Abläufe nicht gelesen",
  ohne_dossier: "Ohne Dossier",
  entscheidungen_nicht_gelesen: "Entscheidungen: nicht gelesen",
  keine: "Keine offenen Schritte",
  weitere: (n) => `und ${n} weitere Dossiers`,
});
export const DOSSIER_ZEILEN_MAX = 12;

const txt = (v) => (v == null ? "" : String(v)).trim();
const ISO = /^\d{4}-\d{2}-\d{2}/;
const tag = (v) => { const s = txt(v); return ISO.test(s) ? s.slice(0, 10) : null; };

/**
 * La lecture des dossiers en cours → les entrées du moteur. Un dossier = le texte d'« Anlass » du dossier ouvert (ce que lit
 * la Leitung dans « Abläufe ») ; un Ablauf = un dossier ouvert (kette) ; une étape ouverte = « offen » (tâche posée) ou « wartet »
 * (relais attendu). « spaeter » (pas encore atteinte) n'est pas ouverte. Échéance = celle de la tâche, sinon aucune.
 * @returns [entrées] ou null si la lecture n'existe pas (fehler, forme inattendue) → « nicht gelesen ».
 */
export function eintraegeAus(lesung) {
  if (!lesung || typeof lesung !== "object" || lesung.fehler || !Array.isArray(lesung.ketten)) return null;
  const aus = [];
  for (const e of lesung.ketten) {
    const kette = e && e.kette;
    if (!kette || typeof kette !== "object" || kette.abgebrochen || !txt(kette.id)) continue;
    const dossier = txt(kette.kontext && kette.kontext.anlass);
    const offen = (Array.isArray(e.lage) ? e.lage : []).filter((s) => s && (s.stand === "offen" || s.stand === "wartet"));
    if (!offen.length) continue;
    aus.push({ id: txt(kette.id), art: "prozess" });
    for (const s of offen) {
      aus.push({ id: `${txt(kette.id)}#${txt(s.nr)}`, art: "schritt", dossier, ablauf: txt(kette.id), faelligAm: tag(s.aufgabe && s.aufgabe.deadline), erledigt: false });
    }
  }
  return aus;
}

/**
 * La sicht de la carte. `entscheidungen` : liste réelle de l'hôte [{ id, dossier?, faelligAm? }] ou null (non lue → « nicht gelesen »).
 * → { stand: "gelesen"|"nicht gelesen", zaehler: [{ key, label, wert }], zeilen: [{ dossier, text }], weitere, text }
 */
export function dossierSicht(lesung, { heute = null, entscheidungen = null } = {}) {
  const basis = eintraegeAus(lesung);
  if (basis == null) return { stand: NICHT_GELESEN, zaehler: [], zeilen: [], weitere: 0, text: DOSSIER_TEXT.nicht_gelesen };
  const dec = Array.isArray(entscheidungen)
    ? entscheidungen.filter((x) => x && txt(x.id)).map((x) => ({ id: `e:${txt(x.id)}`, art: "entscheidung", dossier: txt(x.dossier), faelligAm: tag(x.faelligAm), erledigt: false })) : [];
  const m = ablaeufeNachDossier([...basis, ...dec], { heute });
  const sp = (z) => (z.verspaetet == null ? "verspätet nicht gemessen" : `${z.verspaetet} verspätet`);
  const zaehler = [
    { key: "prozesse", label: "Abläufe", wert: String(m.prozesse) },
    { key: "schritte", label: "Offene Schritte", wert: `${m.schritte.offen} · ${sp(m.schritte)}` },
    { key: "entscheidungen", label: "Offene Entscheidungen", wert: Array.isArray(entscheidungen) ? `${m.entscheidungen.offen} · ${sp(m.entscheidungen)}` : NICHT_GELESEN },
  ];
  const alle = m.dossiers.map((d) => ({ dossier: d.dossier, text: `${d.schritte} ${d.schritte === 1 ? "Schritt" : "Schritte"} · ${d.verspaetet == null ? "verspätet nicht gemessen" : `${d.verspaetet} verspätet`} · ${d.prozesse} ${d.prozesse === 1 ? "Ablauf" : "Abläufe"}` }));
  const zeilen = alle.slice(0, DOSSIER_ZEILEN_MAX);
  if (m.ohneDossier) zeilen.push({ dossier: DOSSIER_TEXT.ohne_dossier, text: `${m.ohneDossier} ${m.ohneDossier === 1 ? "Schritt" : "Schritte"}` });
  return { stand: "gelesen", zaehler, zeilen, weitere: Math.max(0, alle.length - DOSSIER_ZEILEN_MAX), text: m.schritte.offen ? m.text : DOSSIER_TEXT.keine };
}
