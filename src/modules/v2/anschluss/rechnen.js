// ============================================================
//  V2 · ANSCHLUSS · rechnen.js (plan 1217, V2-RACCORD LOT 7) — CONCEPT 16.4 : CALCUL SANS BLOQUER LA NAVIGATION.
//  Le calcul de la semaine réelle par ÉTAPES : (1) lire et vérifier le plan (premier résultat exploitable : la Lage),
//  (2) chaque Doppelbelegung, un cas à la fois, (3) le Vergleich P1, (4) la Krise. Entre deux étapes : la main est rendue
//  (`pause`), la progression est annoncée (`fortschritt`), l'interruption est lue (`abbruch`).
//  · Interruption → réponse PARTIELLE, explicitement qualifiée (« Teilergebnis: … nicht gerechnet »), jamais un 0.
//  · Une demande plus récente remplace l'ancienne (`neueAnfrage`) : le résultat tardif est « veraltet » et ignoré.
//  · Chaque résultat porte son identifiant de calcul (rechnungsId de la base lue) et la durée de chaque étape.
//  · Ce qui est calculé est déposé dans le cache partagé (echt.js) : les écrans le relisent sans recalcul.
//  Pas d'horloge dans le calcul : `uhr` sert seulement à MESURER (performance.now par défaut, injectable).
// ============================================================
import { lauf, echterVergleich, echteKrise, doppeltKonflikte, doppeltFall, abgeleitetSetzen } from "./echt.js";
import { fehlendeQuellen } from "./datenFehlen.js";
import { v2Lage } from "./lage.js";
import { laufWorkerAn, laufImHintergrund, vergleichImHintergrund } from "./laufHintergrund.js";   // PERF-LAUF (clé perf:lauf_worker_1218, AUS)

const naechsterTakt = () => new Promise((ok) => setTimeout(ok, 0));
let pauseStandard = naechsterTakt;
/** Pour les bancs seulement (geste « Abbrechen » sans course) : la pause entre deux étapes ; null = un tour de boucle. */
export function _rechnenPauseSetzen(fn) { pauseStandard = typeof fn === "function" ? fn : naechsterTakt; }
const jetztMs = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now());

let generation = 0;
/** Une nouvelle demande : toutes les précédentes deviennent « veraltet ». → { nr, aktuell() } */
export function neueAnfrage() {
  const nr = ++generation;
  return Object.freeze({ nr, aktuell: () => nr === generation });
}

/** Le texte de progression (allemand, sans « h »). */
export const fortschrittText = (p) => `${p.schritt} von ${p.von} · ${p.titel}`;

/**
 * @param stand l'état déposé (appStand) ou de même forme
 * @param o { heute, abbruch: () => boolean, anfrage (neueAnfrage()), fortschritt: (p) => void, pause, uhr }
 * → Promise<{ status: "fertig"|"abgebrochen"|"veraltet", teilweise, fehlt[], hinweis, rechnungsId, lage, doppelt, vergleich, krise, dauer }>
 */
export async function rechnenSchrittweise(stand, { heute = "", abbruch = () => false, anfrage = null, fortschritt = () => {}, pause = null, uhr = jetztMs } = {}) {
  if (typeof pause !== "function") pause = pauseStandard;
  const dauer = {};
  const mess = (k, fn) => { const t0 = uhr(); const x = fn(); dauer[k] = Math.max(0, uhr() - t0); return x; };
  const stopp = () => (anfrage && !anfrage.aktuell() ? "veraltet" : abbruch() ? "abgebrochen" : null);
  const ergebnis = { lage: null, doppelt: null, vergleich: null, krise: null };
  const fehlt = [];
  const ende = (status) => {
    if (!ergebnis.lage) fehlt.push("Plan");
    if (!ergebnis.doppelt || ergebnis.doppelt.teilweise) fehlt.push("Doppelbelegungen");
    if (!ergebnis.vergleich) fehlt.push("Vergleich P1");
    if (!ergebnis.krise) fehlt.push("Krise");
    const teilweise = fehlt.length > 0;
    return {
      status, teilweise, fehlt: [...new Set(fehlt)],
      hinweis: status === "veraltet" ? "Veraltet: eine neuere Anfrage gilt, dieses Ergebnis wird nicht gezeigt."
        : teilweise ? `Teilergebnis: ${[...new Set(fehlt)].join(", ")} nicht gerechnet.` : null,
      rechnungsId: ergebnis.lage ? ergebnis.lage.kopf.rechnungsId : null,
      ...ergebnis, dauer,
    };
  };
  // (1) premier résultat exploitable
  let l;
  if (laufWorkerAn()) {   // PERF-LAUF : le gros du pas 1 hors de l'écran ; la durée mesurée est celle de l'attente
    const t0 = uhr(); l = await laufImHintergrund(stand, { heute }); dauer.lage = Math.max(0, uhr() - t0);
    const s = stopp(); if (s) return ende(s);
  } else l = mess("lage", () => lauf(stand, { heute }));
  ergebnis.lage = v2Lage(stand, { heute });
  const faelle = doppeltKonflikte(l);
  const von = 3 + faelle.length;
  let schritt = 1;
  const melden = (titel) => fortschritt(Object.freeze({ schritt, von, titel, anteil: schritt / von, rechnungsId: ergebnis.lage.kopf.rechnungsId }));
  melden("Plan gelesen und geprüft");
  // (2) les Doppelbelegungen, un cas à la fois
  const gerechnet = [];
  for (const k of faelle) {
    await pause();
    const s = stopp(); if (s) { ergebnis.doppelt = { faelle: gerechnet, geprueft: gerechnet.length, gesamt: faelle.length, teilweise: true }; return ende(s); }
    gerechnet.push(mess(`doppelt:${gerechnet.length}`, () => doppeltFall(l, k)));
    schritt += 1; melden(`Doppelbelegung ${gerechnet.length} von ${faelle.length}`);
  }
  ergebnis.doppelt = { faelle: gerechnet, geprueft: gerechnet.length, gesamt: faelle.length, teilweise: false };
  abgeleitetSetzen(l, "doppelt", { faelle: gerechnet, quellen: { ...l.a.quellen }, fehlend: fehlendeQuellen(l.a, ["personal"]) });
  // (3) le Vergleich P1
  await pause();
  { const s = stopp(); if (s) return ende(s); }
  if (laufWorkerAn()) { const t0 = uhr(); ergebnis.vergleich = await vergleichImHintergrund(stand, { heute }); dauer.vergleich = Math.max(0, uhr() - t0); const s = stopp(); if (s) return ende(s); }
  else ergebnis.vergleich = mess("vergleich", () => echterVergleich(stand, { heute }));
  schritt += 1; melden("Vergleich P0 / P1 gerechnet");
  // (4) la Krise (relit ce qui précède)
  await pause();
  { const s = stopp(); if (s) return ende(s); }
  ergebnis.krise = mess("krise", () => echteKrise(stand, { heute }));
  schritt += 1; melden("Krise zusammengefasst");
  return ende(anfrage && !anfrage.aktuell() ? "veraltet" : "fertig");
}

