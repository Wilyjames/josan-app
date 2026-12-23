// ============================================================
//  T51 · W3 — LE REGISTRE « NACHTRÄGE » DU TRACKER (docs/NACHTRAG-TRACKER-SPEC.md §2.5, §4.3, §9.6)
//  et la CORRESPONDANCE DÉCLARÉE des statuts (docs/T51-TABLEUR-VERS-APP.md §A.1, docs/T51-W3-PLAN.md §1).
//
//  Rien n'est écrasé : le circuit reste `NACHTRAG_UEBERGANG` (nachtrag.js), seule table de transitions ;
//  ce fichier n'en déclare aucune. Le statut STOCKÉ reste celui de l'app ; le Tracker l'AFFICHE sous le mot
//  du tableur. `nachtragUebersicht` (compteurs par projet) ne bouge pas : `uebersichtJeLos` vit à côté.
//
//  E4 — Menge genehmigt : `positionen[].mengeGenehmigt`. Clé ABSENTE (tout Nachtrag d'aujourd'hui, et tant
//  que la commande de src/lib ne transmet pas l'accord) = la Menge demandée. Clé présente mais vide (null) =
//  la cellule vide du tableur : 0, et la ligne se signale (B-REG-E2). Même règle que lvLose.js
//  (nachtragMengenDesLos) : `mengeGenehmigtVon`.
//  E16 — un Nachtrag sans Los (ref autre que `lv:<losId>` d'un Los du projet) : groupe « ohne Los », visible,
//  hors des totaux des Lose.
//  Interrupteur : read_from["projekte:nachtrag_tracker"] (celui de W1) ; AUS = l'écran d'aujourd'hui.
// ============================================================
import { zahlAusDe } from "../../lib/format.js"; import { NACHTRAG_STATUS_WORT } from "./nachtrag.js";

export const NACHTRAG_TRACKER_SCHALTER = "projekte:nachtrag_tracker";
// La lecture (`schalterAn`) vit au montage, dans components/ProjekteBereich.jsx : ce fichier reste pur (lvLose.js l'importe).

/** app → mot du tableur. `unter` = sous-mot ; `zeigen: false` = hors registre par défaut. */
export const TRACKER_STATUS_AUS_APP = Object.freeze({
  erfasst: Object.freeze({ wort: "Entwurf", unter: "", wirkung: "keine" }),
  pruefung: Object.freeze({ wort: "Entwurf", unter: "in Prüfung", wirkung: "keine" }),
  eingereicht: Object.freeze({ wort: "Beantragt", unter: "", wirkung: "beantragt" }),
  genehmigt: Object.freeze({ wort: "Genehmigt", unter: "", wirkung: "genehmigt" }),
  abgerechnet: Object.freeze({ wort: "Genehmigt", unter: "abgerechnet", wirkung: "genehmigt" }),
  abgelehnt: Object.freeze({ wort: "Abgelehnt", unter: "", wirkung: "abgelehnt" }),
  storniert: Object.freeze({ wort: "", unter: "storniert", wirkung: "keine", zeigen: false }),
});
/** Le filtre « Status » : la liste littérale du tableur (§9.6 J14). */
export const TRACKER_WOERTER = Object.freeze(["Entwurf", "Beantragt", "Genehmigt", "Abgelehnt"]);
/** Statut inconnu → null : la ligne est ignorée (§4.3 « (vide) »). */
export const trackerStatus = (appStatus) => TRACKER_STATUS_AUS_APP[appStatus] || null;
/** Le mot de l'app, pour l'infobulle : la table de nachtrag.js, jamais une copie. */
export const appStatusWort = (appStatus) => NACHTRAG_STATUS_WORT[appStatus] || appStatus || "";

export const TRACKER_HILFE = "Status „Genehmigt“ + Menge genehmigt → Menge der Position UND Budget des Loses steigen automatisch. "
  + "Status „Beantragt“ (beim Kunden eingereicht) → erscheint in der Alarm-Zentrale als „NT läuft“. "
  + "„Entwurf“ = erfasst oder in Prüfung: noch ohne Wirkung.";

const num = (x) => (x === null || x === undefined || x === "" ? 0 : (Number.isFinite(+x) ? +x : 0));
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const R3 = (x) => Math.round((+x || 0) * 1000) / 1000;
const clean = (s) => String(s == null ? "" : s).trim();

/** E4 : la Menge accordée d'une position. Clé absente → demandée ; null/"" → vide (null). */
export function mengeGenehmigtVon(p) {
  if (!p || !Object.prototype.hasOwnProperty.call(p, "mengeGenehmigt") || p.mengeGenehmigt === undefined) return num(p && p.menge);
  return p.mengeGenehmigt === null || p.mengeGenehmigt === "" ? null : num(p.mengeGenehmigt);
}

/** Le Los d'un Nachtrag (ref `lv:<losId>`) parmi les Lose du projet, sinon null (E16). */
export function losVon(n, lose = []) {
  const ref = clean(n && n.ref);
  if (!ref.startsWith("lv:")) return null;
  const id = ref.slice(3);
  return (lose || []).find((l) => l && l.id === id) || null;
}
export const losName = (l) => (l ? clean(l.titel) || clean(l.projektNr) || clean(l.id) : "ohne Los");
const FARBEN = ["blau", "gruen", "amber", "orange"];
/** La pastille du Los (§7.2 B14:B213) : une couleur par rang du Los dans le projet. */
export const losFarbe = (losId, lose = []) => {
  const i = (lose || []).findIndex((l) => l && l.id === losId);
  return i < 0 ? "grau" : FARBEN[i % FARBEN.length];
};

/** Le registre : une ligne = un Nachtrag × une position (§2.5). `mwstSatz` (W6) : sans taux, pas de brutto. */
/** E11 (décision du propriétaire, définitive) : la date de la demande est FIGÉE à la génération du PDF du Antrag.
 *  Ordre de lecture :
 *  1. `antragDatum`, que W5 (ntAntrag.js) fige dès eingereicht ;
 *  2. sinon, l'heure du PREMIER passage à « eingereicht » dans le verlauf (Nachträge d'avant W5) ;
 *  3. sinon rien. Jamais « aujourd'hui ».
 *  « genehmigt am » : le PREMIER passage à « genehmigt » dans le verlauf. */
export function verlaufTs(n, nach) {
  const e = (Array.isArray(n && n.verlauf) ? n.verlauf : []).find((v) => v && v.nach === nach && v.von !== nach);
  return e && e.ts ? String(e.ts) : null;
}
export function beantragtAmVon(n) {
  const fest = clean(n && n.antragDatum);
  return fest ? fest.slice(0, 10) : verlaufTs(n, "eingereicht");
}

export function registerZeilen(nachtraege = [], lose = [], { mwstSatz = null } = {}) {
  const satz = mwstSatz == null || mwstSatz === "" ? null : +mwstSatz;
  const out = [];
  for (const n of Array.isArray(nachtraege) ? nachtraege : []) {
    const st = n && trackerStatus(n.status);
    if (!st) continue;
    const los = losVon(n, lose);
    const pos = Array.isArray(n.positionen) && n.positionen.length ? n.positionen : [null];
    pos.forEach((p, i) => {
      const preis = p ? num(p.preis) : null;
      const beantragt = p ? num(p.menge) : num(n.menge);
      const genehmigt = st.wirkung === "genehmigt";
      const mg = genehmigt ? (p ? mengeGenehmigtVon(p) : beantragt) : null;
      const betragGenehmigt = genehmigt ? (p ? R2(preis * (mg || 0)) : R2(n.betrag)) : 0;
      out.push({
        schluessel: `${n.id}:${i}`, nachtragId: n.id, nr: clean(n.nr), nrKunde: clean(n.nrKunde),
        losId: los ? los.id : null, los: losName(los), farbe: los ? losFarbe(los.id, lose) : "grau",
        position: p ? clean(p.nr) || "?" : "—", kurztext: p ? clean(p.kurztext) || "?" : clean(n.betreff) || "?",
        preis, mengeBeantragt: beantragt, betragBeantragt: p ? R2(preis * beantragt) : R2(n.betrag),
        beantragtAm: st.wort === "Entwurf" ? null : beantragtAmVon(n), status: n.status, wort: st.wort, unter: st.unter, wirkung: st.wirkung,
        mengeGenehmigt: mg, mengeFehlt: genehmigt && mg == null, genehmigtAm: genehmigt ? verlaufTs(n, "genehmigt") : null,
        betragGenehmigt, brutto: satz == null ? null : R2(betragGenehmigt * (1 + satz)),
        bemerkung: clean(n.begruendung), storniert: n.status === "storniert",
      });
    });
  }
  return out;
}

/** « Übersicht je Los » (§2.5, §9.6 C6:N6) : des LIGNES, jamais un compteur « Entwurf » ; les Lose dans
 *  l'ordre du projet, puis « ohne Los » s'il y en a. `nachtraege` = Nachträge distincts du groupe. */
export function uebersichtJeLos(zeilen = [], lose = [], { mwstSatz = null } = {}) {
  const satz = mwstSatz == null || mwstSatz === "" ? null : +mwstSatz;
  const leer = (losId, name) => ({ losId, los: name, beantragtOffen: 0, genehmigt: 0, abgelehnt: 0,
    beantragtOffenNetto: 0, genehmigtNetto: 0, genehmigtBrutto: null, nachtraege: 0, positionen: 0, _n: new Set() });
  const gruppen = new Map((lose || []).filter(Boolean).map((l) => [l.id, leer(l.id, losName(l))]));
  for (const z of zeilen || []) {
    if (z.storniert) continue;
    const k = z.losId && gruppen.has(z.losId) ? z.losId : "__ohne";
    if (!gruppen.has(k)) gruppen.set(k, leer(null, "ohne Los"));
    const g = gruppen.get(k);
    g.positionen += 1; g._n.add(z.nachtragId);
    if (z.wirkung === "beantragt") { g.beantragtOffen += 1; g.beantragtOffenNetto = R2(g.beantragtOffenNetto + z.betragBeantragt); }
    if (z.wirkung === "genehmigt") { g.genehmigt += 1; g.genehmigtNetto = R2(g.genehmigtNetto + z.betragGenehmigt); }
    if (z.wirkung === "abgelehnt") g.abgelehnt += 1;
  }
  return [...gruppen.values()].map(({ _n, ...g }) => ({ ...g, nachtraege: _n.size,
    genehmigtBrutto: satz == null ? null : R2(g.genehmigtNetto * (1 + satz)) }));
}

/** Les filtres du registre (§1.4 « filtre automatique ») : Los, mot, position ; storniert masqué par défaut. */
export function registerFiltern(zeilen = [], { losId = "", wort = "", position = "", stornierteZeigen = false } = {}) {
  return (zeilen || []).filter((z) => (stornierteZeigen || !z.storniert)
    && (!losId || (losId === "__ohne" ? !z.losId : z.losId === losId))
    && (!wort || z.wort === wort)
    && (!position || z.position === position));
}

/** Les Mengen genehmigt d'un pas « genehmigt » (repository.js#nachtragStatus) : `mengen` = { [nr]: menge }.
 *  null → rien à poser (aujourd'hui : la commande ne les transmet pas ; E4 = demandée). Sinon chaque position
 *  du Nachtrag doit recevoir un nombre ≥ 0 (§2.5 K « obligatoire si Genehmigt »). Rend les positions neuves. */
export function mengenGenehmigtAnwenden(nachtrag, mengen) {
  if (mengen == null) return null;
  if (typeof mengen !== "object") throw new Error("Menge genehmigt: eine Zahl ≥ 0");
  const pos = Array.isArray(nachtrag && nachtrag.positionen) ? nachtrag.positionen : [];
  if (!pos.length) return null;
  return pos.map((p) => {
    const nr = clean(p && p.nr);
    const v = Object.prototype.hasOwnProperty.call(mengen, nr) ? mengen[nr] : undefined;
    if (v === undefined || v === null || v === "") throw new Error(`Menge genehmigt fehlt für Position ${nr}`);
    const m = zahlAusDe(v) ?? NaN;   // P1 23.12 : « 1.000 » accordait 1
    if (!Number.isFinite(m) || m < 0) throw new Error("Menge genehmigt: eine Zahl ≥ 0");
    return { ...p, mengeGenehmigt: R3(m) };
  });
}

/** La saisie au pas « genehmigt » (écran du Tracker, sous AN) : une Menge par position, préremplie avec la Menge
 *  DEMANDÉE ; ce que l'utilisateur a tapé (`entwurf`, { [nr]: texte }) l'emporte. Renvoie { [nr]: valeur } pour la
 *  commande (`mengenGenehmigt`), ou null pour un Nachtrag sans positions (le pas d'aujourd'hui, sans Mengen). */
export function mengenFuerEntscheid(nachtrag, entwurf = {}) {
  const pos = Array.isArray(nachtrag && nachtrag.positionen) ? nachtrag.positionen : [];
  if (!pos.length) return null;
  const e = entwurf && typeof entwurf === "object" ? entwurf : {};
  return Object.fromEntries(pos.map((p) => { const nr = clean(p && p.nr);
    return [nr, Object.prototype.hasOwnProperty.call(e, nr) ? e[nr] : (p && p.menge != null ? String(p.menge).replace(".", ",") : "")]; }));
}
/** Le montant accordé, Σ preis × Menge genehmigt, pour l'aperçu. null si une Menge est invalide. */
export function betragGenehmigtVorschau(nachtrag, mengen) {
  try { const pos = mengenGenehmigtAnwenden(nachtrag, mengen); return pos ? R2(pos.reduce((s, p) => s + num(p.preis) * p.mengeGenehmigt, 0)) : null; }
  catch { return null; }
}

/** E16 (décision du propriétaire, définitive) : sous AN, le Los est OBLIGATOIRE à la création, dans le formulaire
 *  du Tracker seulement. Le dépôt (`nachtragErfassen`) reste permissif : l'écran AUS crée sans Los, comme avant.
 *  Le groupe « ohne Los » reste visible (Nachträge anciens, Nachträge détectés).
 *  Renvoie le message qui grise le bouton, ou null si la création est permise. */
export const LOS_PFLICHT_TEXT = "Los wählen — im Tracker gehört jeder Nachtrag zu einem Los.";
export const LOS_PFLICHT_OHNE_LOSE = "Dieses Projekt hat noch kein Los — erst das LV importieren.";
export function losPflicht(entwurf, lose = []) {
  const l = Array.isArray(lose) ? lose : [];
  if (!l.length) return LOS_PFLICHT_OHNE_LOSE;
  const id = clean(entwurf && entwurf.losId);
  return id && l.some((x) => x && x.id === id) ? null : LOS_PFLICHT_TEXT;
}
