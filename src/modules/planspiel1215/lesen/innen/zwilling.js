// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — INTÉRIEUR « ZWILLING » : la machinerie du jumeau, UN intérieur par famille (quartier)
//  (clé planspiel:innen_zwilling_1218, AUS par défaut). Ordre COORD (19:41) : « regroupe par organe ou par famille :
//  un intérieur par famille, pas 565 lecteurs ».
//  Cliquer un Organe (Sinne, Hände, Stimme, Gedächtnis, Probe, Vorausschau, Vorschläge), le Regler, le Netz, le Katalog,
//  la Zeit, l'Umsetzung, les Störungen ou le Fenster der App ouvre son quartier : chaque maison qui y habite, ce qu'elle
//  fait (la phrase du relevé), si elle tourne dans le code ou reste à programmer, où elle s'ouvre dans l'app, avec quoi
//  elle est liée, et — si la maison appartient à un domaine — l'univers de ce domaine (récursion `innen`).
//  Module PUR (contrat : ./_innen.js). Le relevé (lesen/fiche.gen.json, généré par scripts/planspiel-1215/app-bauen.mjs)
//  est du CODE : il est importé comme le fait lesen/fiche.js. Les textes passent par klar() de lesen/fiche.js.
//
//  QUELLEN : aucune obligatoire (le relevé suffit pour la structure). L'état vivant de chaque maison n'est pas calculé
//  ici : « Live-Zustand: nicht gelesen » (rien n'est inventé).
//  Paie : toute maison de paie (relevé `lohn`, ou id de paie) est retirée, comptée seulement (« geschützt »).
// ============================================================
import FICHE from "../fiche.gen.json";
import { klar } from "../fiche.js";
import { linkAdresse } from "../../../../lib/navigation/adresse.js";
import { NICHT_GELESEN, txt, liste, istObj, darfInnen, verweigert, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, gestenNullAn } from "./_innen.js";
import { mitKw } from "./_kw.js";   // la semaine (option kw, ordre COORD 22:52)

export const DOMAENE = "zwilling";
export const INNEN_ZWILLING_SCHALTER = "planspiel:innen_zwilling_1218";
export const INNEN_SCHLUESSEL = INNEN_ZWILLING_SCHALTER;
export const ANSICHTEN = Object.freeze(["lage", "cockpit", "gfcockpit", "konzept", "datencenter", "diagnose", "mein_zwilling"]);
export const QUELLEN = Object.freeze(["profilNamen"]);

/** Les familles : clé → quartier de la ville (élément typé du relevé). */
export const FAMILIEN = Object.freeze({
  sinne: "org.sinne", haende: "org.haende", stimme: "org.stimme", gedaechtnis: "org.gedaechtnis", probe: "org.sim",
  vorausschau: "org.voraus", vorschlaege: "org.vorschlag", regler: "zw.tuerme", netz: "netz", katalog: "kat",
  zeit: "ort.zeit", umsetzung: "ort.umsetzung", stoerungen: "rk.stoerung", fenster: "ort.fenster", kanal: "ort.kanal",
});
const QUARTIER_ZU_FAMILIE = new Map(Object.entries(FAMILIEN).map(([k, v]) => [v, k]));
const E = (FICHE && FICHE.elemente) || {};

const PAIE = /lohn|loehne|monat_nicht_abschliessbar/;
export const istPaieElement = (id) => PAIE.test(id) || !!(E[id] && E[id].lohn);

/** L'univers d'une maison qui appartient à un domaine (récursion), sinon null. Domaines des intérieurs existants.
 *  L'id d'abord ; pour une maison à id opaque (hand.<empreinte>, as.<n>, ww.<n>…), son nom du relevé. */
export function innenVon(id, name = "") {
  const k = txt(id);
  const direkt = innenAusText(k);
  if (direkt || !/^(hand|as|ww|verh|kachel|uw|dossier|aus|start|ev)\./.test(k)) return direkt;
  return innenAusText(txt(name).toLowerCase().replace(/[äöü]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue" })[c]));
}
function innenAusText(k) {
  if (/^prof\.[a-z]+$/.test(k)) return "profil";
  if (/^bs\./.test(k)) return "baustelle";
  if (/kraftstoff|tank|fuel|beleg/.test(k)) return "kraftstoff";
  if (/fahrzeug|\.fz|fuehrerschein|fuhrpark/.test(k)) return "fuhrpark";
  if (/material|bestand|matverfolgung/.test(k)) return "material";
  if (/unterkunft/.test(k)) return "unterkunft";
  if (/fahrgemeinschaft/.test(k)) return "fahrgemeinschaft";
  if (/antr|urlaub|tausch/.test(k)) return "antraege";
  if (/^sig\./.test(k)) return "signale";
  if (/rechnung|finanz|^mod\.(bilanz|monat|quartal|rentab)$/.test(k)) return "finanzen";
  if (QUARTIER_ZU_FAMILIE.has(k)) return "zwilling";
  return null;
}
const sauber = (t, Q) => (t == null || t === "" ? null : klar(t, Q).trim() || null);
const lampeVon = (el) => { const t = liste(el.technik).find((p) => Array.isArray(p) && p[0] === "Lampe"); return t ? txt(t[1]) : null; };

function lesenInnenZwillingOhneKw(quellen = {}, { profil = null, heute = null, rechte = null, ziel = null } = {}) {
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  void profil;
  const q = istObj(quellen) ? quellen : {};
  const Q = { profilNamen: istObj(q.profilNamen) ? q.profilNamen : null };
  const tag = isoTag(heute) || null;
  const z = txt(ziel);
  const familie = FAMILIEN[z] ? z : QUARTIER_ZU_FAMILIE.get(z) || (E[z] && QUARTIER_ZU_FAMILIE.get(E[z].heim)) || null;
  const quartier = familie ? FAMILIEN[familie] : null;
  const nichtGelesen = [nichtGelesenEintrag("live")];
  if (!Q.profilNamen) nichtGelesen.push(nichtGelesenEintrag("profilNamen"));
  if (!quartier || !E[quartier]) {
    return { domaene: DOMAENE, titel: "Zwilling", ziel: z || NICHT_GELESEN, familie: NICHT_GELESEN,
      stand: { ...standBauen(q, QUELLEN, tag), familien: Object.keys(FAMILIEN) },
      objekte: [], links: [], ablaeufe: [], signale: [], gesten: gestenNullAn(q) ? NICHT_GELESEN : [], nichtGelesen: [nichtGelesenEintrag("familie"), ...nichtGelesen] };
  }

  const ids = [quartier, ...Object.keys(E).filter((k) => k !== quartier && E[k].heim === quartier)];
  const objekte = [], links = [];
  let geschuetzt = 0, programmiert = 0, geplant = 0;
  for (const id of ids) {
    if (istPaieElement(id)) { geschuetzt += 1; continue; }
    const el = E[id];
    const prog = el.programmiert !== false;
    if (id !== quartier) { if (prog) programmiert += 1; else geplant += 1; }
    const route = el.motor && txt(el.motor.route);
    objekte.push({
      id: `element:${id}`, art: id === quartier ? "quartier" : txt(id.split(".")[0]) || "element",
      titel: sauber(el.name, Q) || id, zustand: prog ? "programmiert" : "geplant",
      zustandText: prog ? "läuft im Code" : "noch nicht programmiert",
      stand: NICHT_GELESEN,
      werte: { satz: sauber(el.satz, Q) || NICHT_GELESEN, kurz: sauber(el.kurz, Q) || NICHT_GELESEN,
        oeffnen: sauber(el.oeffnen, Q) || NICHT_GELESEN, link: route && route.startsWith("/") ? linkAdresse(route) : NICHT_GELESEN,
        lampe: sauber(lampeVon(el), Q) || NICHT_GELESEN, liveZustand: NICHT_GELESEN },
      innen: id === quartier ? null : innenVon(id, el.name),
    });
    for (const b of liste(el.bezug)) {
      if (!E[b] || istPaieElement(b) || b === id) continue;
      links.push({ von: `element:${id}`, nach: `element:${b}`, art: E[b].heim === quartier || b === quartier ? "im_quartier" : "bezug" });
    }
  }
  const el = E[quartier];
  return {
    domaene: DOMAENE, titel: sauber(el.name, Q) || "Zwilling", ziel: quartier, familie,
    stand: { ...standBauen(q, QUELLEN, tag), haeuser: objekte.length - 1, programmiert, geplant, geschuetzt },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: [], signale: [], gesten: gestenNullAn(q) ? NICHT_GELESEN : [],   // GESTEN 1219 : aucune geste lue ici → AN « nicht gelesen », AUS [] (hier)
    nichtGelesen,
  };
}

/** La semaine (option `kw`, contrat de ./_kw.js) : le relevé du Zwilling n'est pas daté : il reste le même chaque KW ; « live » reste « nicht gelesen ». */
export const KW_REGEL = Object.freeze({
  datum: () => null,
  zeitlos: { has: () => true },
});
/** L'intérieur ; `kw` absent → la sortie d'aujourd'hui, même référence. */
export function lesenInnenZwilling(quellen = {}, opts = {}) {
  return mitKw(lesenInnenZwillingOhneKw(quellen, opts), opts, KW_REGEL);
}
