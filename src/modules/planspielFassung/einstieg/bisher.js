// ============================================================
//  LA VILLE D'AVANT, DEPUIS LA NOUVELLE (24.12.2026, ordre du Chef : « toutes les fonctions des versions 1 et 2 doivent être là ») — clé
//  planspiel:bisher_orte_1224. Une partie des versions 1 et 2 ne vit que dans l'ancienne ville (Steuerpult, Rundgang der Prüfungen, Pilot, Verdikte,
//  Quartiere, Liste, Kennzahlen mit Nenner …) ; sa seule porte était un bouton au bas de « Mein Überblick ». La nouvelle ville montre ces endroits sous
//  « Betrieb » (seite/bisherige.js) et demande ici d'en ouvrir un : { art: 'geste-oeffnen', bisher: 'pruefungen' }.
//  Le chemin est celui de la personne, sans rien toucher d'autre : fermer la nouvelle ville, presser « Bisherige Ansicht » (Direkt.jsx), attendre que
//  l'endroit existe, y aller. Rien n'est lu ni écrit ici. AUS ou carte illisible : aucune marque, la page ne montre pas la liste.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { UEBERBLICK, teilSetzen, zwillingModulAn } from "../../../lib/zwillingModul1224.js";

export const BISHER_SCHALTER = "planspiel:bisher_orte_1224", BISHER_MARKE = "josan-planspiel-bisher-an";
export function bisherAn() { try { return schalterAn(BISHER_SCHALTER) === true && zwillingModulAn(); } catch { return false; } }

/** L'endroit : un titre de l'ancienne page, un de ses boutons, ou un lieu de la carte (data-o). `dann` : le bouton du lieu qui ouvre l'outil lui-même (innenAnsichten.js#WERKZEUG). */
export const ORTE = Object.freeze({
  stadt: {}, steuerpult: { titel: "Steuerpult des Zwillings" }, motor: { titel: "Motor einstellen" }, verdikte: { titel: "Verdikte dieser Woche" },
  pruefungen: { titel: "Rundgang der Prüfungen" }, pilot: { titel: "Pilot der V2" }, quartiere: { knopf: "Quartiere" }, liste: { geste: "planspiel-liste-liste" },
  kennzahlen: { ort: "g7" }, abwaegen: { ort: "zw.tuerme" }, ergebnis: { ort: "org.gedaechtnis", dann: "Ergebnis und Nutzen ansehen" }, tausch: { ort: "ort.kanal" }, josan: { ort: "org.stimme", dann: "Josan-Assistent fragen" }, vergleich: { ort: "org.sim", dann: "Und wenn? ausprobieren" },
});
const KNOPF = '[data-geste="planspiel-fassung-bisher"]', TOR = ".ps1215-tor";
const kurz = (e) => (e.textContent || "").replace(/\s+/g, " ").trim(), sichtbar = (e) => e.getClientRects().length > 0;

/** L'élément de l'endroit dans l'ancienne ville, ou null tant qu'il n'est pas là. */
export function stelleVon(ziel, tor) {
  if (!tor) return null;
  if (ziel.titel) return [...tor.querySelectorAll("h1,h2,h3,h4,h5,summary,b,strong,p,span,div")].find((e) => !e.firstElementChild && kurz(e) === ziel.titel && sichtbar(e)) || null;
  if (ziel.knopf) return [...tor.querySelectorAll("button")].find((e) => kurz(e) === ziel.knopf && sichtbar(e)) || null;
  if (ziel.geste) return [...tor.querySelectorAll(`[data-geste="${ziel.geste}"]`)].find(sichtbar) || null;
  if (ziel.ort) return [...tor.querySelectorAll(`[data-o="${ziel.ort}"]`)].find(sichtbar) || null;
  return null;
}
/** L'ancienne ville garde la pièce où l'on était (« Quartiere ») et la vue « Liste » : revenir d'abord à la carte, par ses propres boutons. */
async function zurKarte(tor, warten) {
  for (let i = 0; i < 5; i += 1) {
    const l = tor() ? [...tor().querySelectorAll("button")].filter(sichtbar) : [], z = l.find((e) => /^←?\s*Zurück$/.test(kurz(e))) || l.find((e) => e.getAttribute("data-geste") === "planspiel-liste-karte" && e.getAttribute("aria-pressed") !== "true" && !/\b(on|an)\b/.test(e.className));
    if (!z) return; z.click(); await warten(300);
  }
}
async function bis(f, frist, warten) { const ende = Date.now() + frist; for (;;) { const x = f(); if (x || Date.now() > ende) return x || null; await warten(120); } }

/** Ouvre l'ancienne ville à cet endroit. '' : c'est parti ; sinon la raison, et la nouvelle ville reste ouverte. */
export function bisherOeffnen(ort, fenster = window, { an = bisherAn, warten = (ms) => new Promise((r) => { setTimeout(r, ms); }) } = {}) {
  const ziel = Object.hasOwn(ORTE, ort) ? ORTE[ort] : null, d = fenster.document, knopf = d.querySelector(KNOPF);
  if (!ziel || !an() || !knopf) return "ziel_ungueltig";
  bisherOeffnen.lauf = (async () => {
    await warten(60);   // la réponse à la page part d'abord
    teilSetzen(UEBERBLICK); if (!(await bis(() => !d.querySelector(".pfh"), 4000, warten))) return "zu";
    const k = d.querySelector(KNOPF); if (!k) return "knopf"; k.click();
    const tor = () => d.querySelector(TOR); await bis(() => fenster.PL_BEREIT === true && tor() && tor().querySelector(".ps1215"), 60000, warten);
    await zurKarte(tor, warten);
    if (!ziel.titel && !ziel.knopf && !ziel.geste && !ziel.ort) return "";
    const e = await bis(() => stelleVon(ziel, tor()), 45000, warten); if (!e) return "stelle";
    // l'ancienne ville se redessine encore quand ses données arrivent : elle pousse l'endroit plus bas, ferme le bâtiment ou oublie le bouton pressé. L'endroit tient
    // jusqu'à 6 s de calme (30 s au plus) ; dès que la personne touche l'écran, plus rien ne bouge sans elle
    let hand = false; const merk = () => { hand = true; }, GESTEN = ["pointerdown", "wheel", "touchstart", "keydown"]; GESTEN.forEach((g) => d.addEventListener?.(g, merk, true));
    const halten = async (schritt) => { for (let ruhe = 0, i = 0; ruhe < 20 && i < 100 && !hand; i += 1) { ruhe = schritt() ? 0 : ruhe + 1; await warten(300); } };
    try {
      if (ziel.titel) { let oben = null; const hoehe = (x) => Math.round(x.getBoundingClientRect?.().top ?? 0); await halten(() => { const x = stelleVon(ziel, tor()); if (!x) return true; if (oben !== null && Math.abs(hoehe(x) - oben) < 5) return false; x.scrollIntoView({ block: "start" }); oben = hoehe(x); return true; }); return ""; }
      e.scrollIntoView({ block: "center" }); if (!ziel.ort) { e.click(); return ""; }
      // la porte de la ville elle-même : entrer dans le bâtiment. Tant que ses pièces ne sont pas chargées, elle dit non : redemander ; un lieu sans pièce montre sa fiche
      const hinein = () => { const S = fenster.PL_SEITE; return !!S && typeof S.innen === "function" && S.innen(ziel.ort) !== false; }, drinnen = () => !!tor()?.querySelector("[data-innen]");
      if (!(await bis(hinein, 45000, warten))) { e.dispatchEvent(new fenster.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return ""; }
      // sans le bouton de l'outil (droit, clé), le lieu lui-même reste ouvert
      const w = () => (ziel.dann ? stelleVon({ knopf: ziel.dann }, tor()) : null); let war = drinnen(), schon = !ziel.dann; const ende = Date.now() + 30000;
      while (!schon && !hand && Date.now() < ende) { if (w()) schon = true; else { if (war && !drinnen()) hinein(); war = war || drinnen(); await warten(300); } }
      await halten(() => { if (war && !drinnen()) { hinein(); return true; } war = war || drinnen(); const x = w(); if (x) x.click(); return !!x; });
    } finally { GESTEN.forEach((g) => d.removeEventListener?.(g, merk, true)); }
    return "";
  })();
  return "";
}
