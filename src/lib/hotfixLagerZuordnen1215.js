// ============================================================
//  REPRISE (15.12.2026) — clé client `hotfix:lager_zuordnen_1215`. Fiche : docs/schalter/hotfix-lager-zuordnen-1215.md.
//  Propriétaire : « on doit pouvoir a chaque fois qu il ya un probleme d orthographe dans le plan on doit pouvoir dire a
//  quel nom l orthographe correspont dans le laga ».
//  Un nom du plan qu'aucun article ne porte (« GSM-R » écrit autrement que l'article), ou que plusieurs portent (« FA »),
//  reste dans « Nicht im Lagerbestand » et le Lagerbestand ne le compte pas. Sous la clé, la Leitung dit À QUEL ARTICLE
//  ce nom correspond (« Zuordnen ») ; le nom est gardé SUR L'ARTICLE, dans le champ `zugeordneteNamen` (une liste de
//  noms du plan), comme `verbrauchsart` : même magasin (state:material), même droit (darfSchreiben « material »), même
//  trace (audit du module + Verlauf). « Zuordnung lösen » le retire.
//  Le rattachement (`materialName.js#artikelZuName`) lit ce champ SEULEMENT clé AN : l'identifiant posé d'abord, le nom
//  exact d'UN article ensuite, puis la Zuordnung (le nom tel quel, sinon sa clé de comparaison), puis les règles
//  d'avant. Un nom que DEUX articles portent en Zuordnung ne rattache rien (la porte l'empêche : un nom, un article).
//  AUS (absente, « aus », autre valeur, carte illisible) : le champ n'est pas lu, aucun bouton — l'app d'aujourd'hui, à
//  l'octet. Pur : aucun React, aucun DOM, aucun magasin ; ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_LAGER_ZUORDNEN_SCHALTER = "hotfix:lager_zuordnen_1215";
/** Le champ de l'article qui porte les noms du plan rattachés à la main. */
export const ZUORDNUNG_FELD = "zugeordneteNamen";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function lagerZuordnenAn() {
  try { return schalterAn(HF_LAGER_ZUORDNEN_SCHALTER) === true; } catch { return false; }
}

const text = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const plie = (s) => text(s).toLowerCase();

/** Les noms du plan rattachés à un article (liste propre, sans doublon plié). */
export function zugeordneteNamen(artikel) {
  try {
    const roh = artikel && Array.isArray(artikel[ZUORDNUNG_FELD]) ? artikel[ZUORDNUNG_FELD] : [];
    const gesehen = new Set();
    const aus = [];
    for (const n of roh) {
      const t = text(n);
      if (!t || gesehen.has(plie(t))) continue;
      gesehen.add(plie(t));
      aus.push(t);
    }
    return aus;
  } catch { return []; }
}

/**
 *  L'article qu'une Zuordnung désigne pour ce nom, ou null. `schluessel(n)` : la clé de comparaison de
 *  materialName.js (passée par l'appelant : ce module ne tire rien). D'abord le nom tel quel (plié), ensuite la clé ;
 *  à chaque étape UN SEUL article, sinon rien.
 */
export function zuordnungFinden(name, liste, schluessel = null) {
  try {
    const roh = plie(name);
    if (!roh || !Array.isArray(liste)) return null;
    const mit = liste.filter((a) => a && a.id && zugeordneteNamen(a).length);
    if (!mit.length) return null;
    const genau = mit.filter((a) => zugeordneteNamen(a).some((n) => plie(n) === roh));
    if (genau.length === 1) return genau[0];
    if (genau.length > 1 || typeof schluessel !== "function") return null;
    const k = schluessel(name);
    if (!k) return null;
    const nachK = mit.filter((a) => zugeordneteNamen(a).some((n) => schluessel(n) === k));
    return nachK.length === 1 ? nachK[0] : null;
  } catch { return null; }
}

/** Toutes les Zuordnungen du Lager : [{ planName, artikelId, artikel }] triées par article puis par nom. */
export function zuordnungenListe(inventar) {
  try {
    const aus = [];
    for (const a of Array.isArray(inventar) ? inventar : []) {
      if (!a || !a.id) continue;
      for (const n of zugeordneteNamen(a)) aus.push({ planName: n, artikelId: a.id, artikel: text(a.name) });
    }
    return aus.sort((x, y) => x.artikel.localeCompare(y.artikel) || x.planName.localeCompare(y.planName));
  } catch { return []; }
}

/**
 *  Le nouvel inventaire après « Zuordnen » : `namen` rattachés à `artikelId`, et retirés de tout autre article (un nom,
 *  un article). → { inventar, vorher: [{ planName, artikelId }] (ce qui était rattaché ailleurs), geaendert: [ids] }.
 *  Rien n'est écrit ici. Un article introuvable ou aucun nom : null.
 */
export function zuordnungSetzen(inventar, artikelId, namen) {
  try {
    const liste = Array.isArray(inventar) ? inventar : [];
    const ziel = liste.find((a) => a && a.id === artikelId);
    const neu = [...new Set((Array.isArray(namen) ? namen : [namen]).map(text).filter(Boolean))];
    if (!ziel || !neu.length) return null;
    const gepliet = new Set(neu.map(plie));
    const vorher = [];
    const geaendert = [];
    const aus = liste.map((a) => {
      if (!a || !a.id) return a;
      const alt = zugeordneteNamen(a);
      if (a.id === artikelId) {
        const zusammen = [...alt, ...neu.filter((n) => !alt.some((x) => plie(x) === plie(n)))];
        if (zusammen.length === alt.length) return a;
        geaendert.push(a.id);
        return { ...a, [ZUORDNUNG_FELD]: zusammen };
      }
      const bleibt = alt.filter((n) => !gepliet.has(plie(n)));
      if (bleibt.length === alt.length) return a;
      for (const n of alt) if (gepliet.has(plie(n))) vorher.push({ planName: n, artikelId: a.id });
      geaendert.push(a.id);
      const kopie = { ...a };
      if (bleibt.length) kopie[ZUORDNUNG_FELD] = bleibt; else delete kopie[ZUORDNUNG_FELD];
      return kopie;
    });
    return { inventar: aus, vorher, geaendert };
  } catch { return null; }
}

/** Le nouvel inventaire après « Zuordnung lösen » : `planName` retiré de `artikelId`. Rien à retirer : null. */
export function zuordnungLoesen(inventar, artikelId, planName) {
  try {
    const liste = Array.isArray(inventar) ? inventar : [];
    const ziel = liste.find((a) => a && a.id === artikelId);
    if (!ziel) return null;
    const alt = zugeordneteNamen(ziel);
    const bleibt = alt.filter((n) => plie(n) !== plie(planName));
    if (bleibt.length === alt.length) return null;
    const kopie = { ...ziel };
    if (bleibt.length) kopie[ZUORDNUNG_FELD] = bleibt; else delete kopie[ZUORDNUNG_FELD];
    return { inventar: liste.map((a) => (a && a.id === artikelId ? kopie : a)), artikel: kopie };
  } catch { return null; }
}
