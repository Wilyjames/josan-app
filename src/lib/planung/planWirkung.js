// ============================================================
//  Z1 · ligne 202 ⑤ (13.12.2026) — « WIRKUNG DIESER ÄNDERUNG » DANS LE WOCHENPLAN (clé zwilling:plan_wirkung_1213).
//
//  Le chemin d'écriture NE CHANGE PAS : la cellule s'écrit toujours 400 ms après le geste (updateWeek → wocheAendern →
//  saveWeekDebounced). updateWeek, APRÈS avoir confié la semaine à saveWeekDebounced, annonce ici l'ancienne et la
//  nouvelle semaine (couche Z1WIRKUNG, App.jsx l.2410). Ce module :
//   · retient ce que le geste a changé (les chemins dont la valeur diffère — `wocheAendern` ne copie que le chemin
//     touché, la comparaison par référence suffit), en fusionnant la frappe d'un nom lettre après lettre ;
//   · monte, au premier geste, un bandeau à racine propre (un <div> sous <body>, comme gespraechTerminFrage.js) qui
//     montre l'effet calculé avec les calculs de l'écran (heures, ArbZG, Sollbesetzung, LV) ;
//   · « Rückgängig » rejoue l'ancienne valeur PAR LE MÊME CHEMIN : updateWeek(i, m => …anciennes valeurs…), donc la
//     même porte (Kontingent), la même file, les mêmes 400 ms. Rien d'autre n'écrit.
//  AUS (clé absente, ≠ « an », carte illisible) : `planWirkungMerken` rend tout de suite — rien retenu, rien monté,
//  rien lu. Aucun calcul de paie : on lit les heures planifiées, jamais un montant.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const PLAN_WIRKUNG_SCHALTER = "zwilling:plan_wirkung_1213";
export function planWirkungAn() {
  try { return schalterAn(PLAN_WIRKUNG_SCHALTER) === true; } catch { return false; }
}

const istObjekt = (v) => v !== null && typeof v === "object";
const FEHLT = undefined;

/** Les chemins où `neu` diffère de `alt` : [{ pfad: [..clés], alt, neu }]. Partage structurel : un sous-arbre
 *  identique (même référence) n'est pas parcouru. Profondeur bornée (une semaine n'a pas plus de 6 niveaux utiles). */
export function aenderungen(alt, neu, pfad = [], out = [], tiefe = 0) {
  if (alt === neu) return out;
  if (istObjekt(alt) && istObjekt(neu) && Array.isArray(alt) === Array.isArray(neu) && tiefe < 8) {
    const schluessel = new Set([...Object.keys(alt), ...Object.keys(neu)]);
    for (const k of schluessel) aenderungen(alt[k], neu[k], [...pfad, k], out, tiefe + 1);
    return out;
  }
  out.push({ pfad, alt, neu });
  return out;
}

export const lesePfad = (o, pfad) => { let x = o; for (const k of pfad) { if (!istObjekt(x)) return FEHLT; x = x[k]; } return x; };
function setzePfad(o, pfad, v, entfernen) {
  let x = o;
  for (let i = 0; i < pfad.length - 1; i++) {
    if (!istObjekt(x[pfad[i]])) x[pfad[i]] = /^\d+$/.test(String(pfad[i + 1])) ? [] : {};
    x = x[pfad[i]];
  }
  const k = pfad[pfad.length - 1];
  if (v !== FEHLT) { x[k] = v; return; }
  // Une ligne AJOUTÉE par le geste (« + Mitarbeiter ») se retire du tableau : elle ne reste pas en trou.
  if (Array.isArray(x)) entfernen.push({ liste: x, index: Number(k) }); else delete x[k];
}
const pfadKey = (p) => p.join("\u0001");
/** Même valeur ? Comparée par son CONTENU : dans le brouillon de wocheAendern un objet se lit par un proxy, et la semaine
 *  relue du magasin après l'écriture omet les champs vides (`maId: ""`). Vide = "", null ou absent. */
const leer = (v) => v === "" || v == null;
// 25.12 (ZWILLING-SMART-4) : la porte pose sur chaque jour touché « qui, quand » (`stand`). Ce cachet n'est pas une saisie : compté comme une différence,
// « ↶ Rückgängig » d'une Baustelle qu'on vient de créer ne retirait rien, sans le dire. Toute autre différence garde la ligne, comme avant.
const cachet = (v) => leer(v) || (istObjekt(v) && typeof v.am === "string" && Object.keys(v).every((k) => k === "am" || k === "von"));
function gleich(a, b, tiefe = 0) {
  if (a === b || (leer(a) && leer(b))) return true;
  if (!istObjekt(a) || !istObjekt(b) || tiefe > 8) return false;
  const k = new Set([...Object.keys(a), ...Object.keys(b)]);
  k.delete("length");
  for (const x of k) if (!(x === "stand" && cachet(a[x]) && cachet(b[x])) && !gleich(a[x], b[x], tiefe + 1)) return false;
  return true;
}

/** L'écart entre deux semaines n'est-il fait QUE de lignes de matériel posées par l'app (`auto`) — et de la date du dernier
 *  changement qu'elles laissent sur le jour ? Une ligne tapée à la main, ou n'importe quel autre champ : non. */
export function nurAppMaterial(alt, neu) {
  const A = (alt && alt.blocks) || [], N = (neu && neu.blocks) || [];
  if (A.length !== N.length) return false;
  let mat = 0;
  for (let i = 0; i < N.length; i += 1) {
    if (A[i] === N[i]) continue;
    for (const { pfad } of aenderungen(A[i], N[i])) if (!(pfad[0] === "mat" || (pfad[0] === "days" && pfad[2] === "stand"))) return false;
    const ohne = (b) => JSON.stringify(((b && b.mat) || []).filter((m) => !(m && typeof m.auto === "string" && m.auto)));
    if (ohne(A[i]) !== ohne(N[i])) return false;
    if (((A[i] && A[i].mat) || []).length !== ((N[i] && N[i].mat) || []).length) mat += 1;
  }
  return mat > 0;
}

/** Le Wochenplan (ou son Kasten) est-il à l'écran ? Le bandeau ne parle que là. */
function planSichtbar() {
  if (typeof document === "undefined") return false;
  try { return !!document.querySelector('[data-anker="wochenplan.tage"],[data-anker="wochenplan.zeile"],#k2-detail'); } catch { return false; }
}

let stand = null;   // { id, i, tag, monday, altWoche, neuWoche, aenderungen, zurueck, rueckgaengig, zeit }
let zaehler = 0;
// Le réducteur de setData s'exécute APRÈS l'appel (rendu suivant) : le geste inverse se reconnaît à sa semaine.
let rueckErwartet = null;   // { tag }
const hoerer = new Set();
let meldenGeplant = false;
function melden() {
  // Annoncé depuis le réducteur de setData (rendu d'App) : les lecteurs sont prévenus APRÈS, jamais pendant.
  if (meldenGeplant) return; meldenGeplant = true;
  const los = () => { meldenGeplant = false; for (const f of [...hoerer]) { try { f(); } catch { /* un lecteur ne casse pas les autres */ } } };
  if (typeof queueMicrotask === "function") queueMicrotask(los); else Promise.resolve().then(los);
}
export const planWirkungJetzt = () => stand;
let zurueckUm = 0; /** Wann zuletzt « ↶ Rückgängig » gedrückt wurde (ms, 0 : noch nie) : wer danach « Erledigt » sagen will, sieht nach. */ export const planZurueckUm = () => zurueckUm;
export function planWirkungAbonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
export function planWirkungSchliessen() { if (stand) { stand = null; melden(); } }
/** L'écran d'une adresse : « /plan/kw52-2026 » → « plan ». */
export const schirmVon = (pfad) => String(pfad || "").split("/")[1] || "";
/** P1 24.12 : le bandeau restait ouvert sur Projekte et sur les Leistungsnachweise, par-dessus leurs boutons, quand on quittait le Wochenplan
 *  sans le fermer. Il part avec l'écran où le geste a été fait. */
export function planWirkungSchirmPruefen(pfad) { if (stand && stand.schirm !== undefined && stand.schirm !== schirmVon(pfad)) planWirkungSchliessen(); }

/**
 * Appelé par updateWeek après saveWeekDebounced(w). `zurueck` = updateWeek (le même chemin).
 * AUS : rien. Rend le stand retenu (ou null) — pour les bancs.
 */
export function planWirkungMerken({ i, alt, neu, zurueck } = {}) {
  if (!planWirkungAn()) return null;
  if (!istObjekt(alt) || !istObjekt(neu) || alt === neu || typeof zurueck !== "function") return stand;
  const tag = neu.tag != null ? neu.tag : i;
  // Le MÊME réducteur rejoué (StrictMode, rendu repris) arrive avec la même `alt` : on repart de l'état d'avant cet
  // appel, et le second passage rend exactement le premier.
  if (stand && stand.tag === tag && stand.letzteAlt === alt && stand.vorher) {
    ({ stand, zaehler, rueckErwartet } = stand.vorher);
  }
  const vorher = { stand: stand ? { ...stand, vorher: null } : null, zaehler, rueckErwartet };   // un seul niveau : aucune chaîne de semaines retenue
  const istRueck = !!(rueckErwartet && rueckErwartet.tag === tag);
  // A1 23.12 : la ligne GSM-R que l'app ajoute ou retire JUSTE APRÈS le geste en fait partie. Prise pour un geste à elle seule,
  // elle remplaçait le vrai : « ↶ Rückgängig » ne défaisait que le GSM-R, et la copie du jour restait.
  if (!istRueck && stand && stand.tag === tag && stand.neuWoche === alt && nurAppMaterial(alt, neu)) {
    stand = { ...stand, neuWoche: neu, aenderungen: aenderungen(stand.altWoche, neu), letzteAlt: alt, vorher }; melden(); return stand;
  }
  if (!istRueck && !planSichtbar()) return stand;
  const diff = aenderungen(alt, neu);
  if (!diff.length) return stand;
  if (!istRueck && stand && !stand.rueckgaengig && stand.tag === tag && stand.neuWoche === alt
    && diff.every((d) => stand.aenderungen.some((a) => pfadKey(a.pfad) === pfadKey(d.pfad)))) {
    // LA FRAPPE D'UN NOM, lettre après lettre : les chemins touchés sont ceux du geste en cours → on garde la valeur
    // d'AVANT le premier caractère (c'est elle que « Rückgängig » remet).
    const erst = new Map(stand.aenderungen.map((a) => [pfadKey(a.pfad), a.alt]));
    const alle = aenderungen(stand.altWoche, neu).filter((d) => erst.has(pfadKey(d.pfad)));
    stand = { ...stand, neuWoche: neu, aenderungen: alle.map((d) => ({ ...d, alt: erst.get(pfadKey(d.pfad)) })), zeit: Date.now() };
  } else {
    if (istRueck) rueckErwartet = null;
    stand = { id: ++zaehler, i, tag, monday: neu.monday || alt.monday || null, altWoche: alt, neuWoche: neu,
      aenderungen: diff, zurueck, rueckgaengig: istRueck, zeit: Date.now(), schirm: typeof location === "undefined" ? undefined : schirmVon(location.pathname) };
  }
  stand = stand.aenderungen.length ? { ...stand, letzteAlt: alt, vorher } : null;
  bandMontieren();
  melden();
  return stand;
}

/** Le geste est-il encore celui que la semaine porte ? (quelqu'un ou un autre geste a pu réécrire la cellule) */
export function nochAktuell(s, wocheJetzt) {
  if (!s) return false;
  const w = wocheJetzt || s.neuWoche;
  return s.aenderungen.every((a) => gleich(lesePfad(w, a.pfad), a.neu));
}

/**
 * « Rückgängig » : rejoue les anciennes valeurs PAR LE MÊME CHEMIN (updateWeek). Rend false si rien n'est rejoué.
 * Le geste inverse est lui-même annoncé (bandeau « Rückgängig gemacht », sans second Rückgängig).
 */
export function planWirkungRueckgaengig(s = stand) {
  if (!s || s.rueckgaengig || typeof s.zurueck !== "function") return false;
  const werte = s.aenderungen.map((a) => ({ pfad: a.pfad, alt: a.alt, neu: a.neu }));
  rueckErwartet = { tag: s.tag }; zurueckUm = Date.now();
  s.zurueck(s.tag, (m) => {
    const entfernen = [];
    for (const a of werte) {
      // Une cellule réécrite entre-temps n'est pas écrasée : seule la valeur du geste revient en arrière.
      if (!gleich(lesePfad(m, a.pfad), a.neu)) continue;
      setzePfad(m, a.pfad, a.alt, entfernen);
    }
    for (const e of entfernen.sort((x, y) => y.index - x.index)) e.liste.splice(e.index, 1);
  });
  return true;
}

// ------------------------------------------------------------
//  LE BANDEAU : une racine à lui, montée au premier geste sous la clé, jamais avant.
// ------------------------------------------------------------
let montiert = null;
function bandMontieren() {
  if (montiert || typeof document === "undefined" || !document.body) return;
  montiert = Promise.all([import("react"), import("react-dom/client"), import("../../modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx")])
    .then(([react, client, band]) => {
      const el = document.createElement("div");
      el.setAttribute("data-anker", "plan-wirkung-wurzel");
      document.body.appendChild(el);
      client.createRoot(el).render(react.createElement(band.default));
      // On quitte le Wochenplan par un clic ou par « zurück » ; l'adresse suit juste après (planWirkungSchirmPruefen).
      let uhr = 0; const pruefen = () => { if (!stand) return; clearTimeout(uhr); uhr = setTimeout(() => planWirkungSchirmPruefen(window.location.pathname), 300); };
      document.addEventListener("click", pruefen, true); window.addEventListener("popstate", pruefen);
    })
    .catch((e) => { montiert = null; console.warn("[plan-wirkung] Anzeige nicht geladen", e); });
}

/** Pour les bancs : remet le module à zéro. */
export function _planWirkungZuruecksetzen() { stand = null; zurueckUm = 0; zaehler = 0; rueckErwartet = null; hoerer.clear(); montiert = null; }
export const _planWirkungMontiert = () => montiert;
