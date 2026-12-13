// ============================================================
//  Z1 · CORRECTIF 13.12.2026 — UNE SCHICHT DÉCOUVERTE, SANS MOTIF (clé zwilling:ein_zustand_1213 ; migration
//  20261213110000 ; concept ch. 12 « canal d'alarme », ch. 13, ch. 16).
//
//  Quand une absence accordée tombe sur une Schicht confirmée, la réconciliation d'hier (rueckRepository
//  .abwesenheitAbgleichen, lancée à l'ouverture du Wochenplan) la repasse en « noch unsicher » et prévient
//  l'Einsatzleitung. Ce pont publie EN PLUS, dans la file commune, un fait « Ausfall » : la Schicht (référence HACHÉE),
//  la date et le profil qui doit agir. La Geschäftsführung et l'Einsatzleitung (Disposition) sont alertées.
//  Ce qui ne part JAMAIS : le motif, le diagnostic, le type d'absence (Urlaub, Krank, Arbeitsunfall, nicht verfügbar
//  donnent le même fait), le nom de la personne, un texte libre. Le serveur bâtit le titre.
//  AUS : le pont n'est pas posé (useZwillingZustand ne tourne pas), la réconciliation d'hier est intacte, à l'octet.
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { zustandAn } from "./zustand.js";
import { kurzHash } from "./assistenten.js";
import { ausfallMelden } from "./laden.js";

/** Les Ausfälle d'une réconciliation : [{ schichtRef, tag, handelt }] — jamais un nom, un motif ou un type. */
export function ausfaelleAusAbgleich(week, faelle) {
  if (!week || !Array.isArray(faelle)) return [];
  const gesehen = new Set();
  const out = [];
  for (const f of faelle) {
    if (!f || f.schichtKey == null || f.day == null) continue;
    const tag = isoDay(dayDate(week.monday, f.day));
    if (!tag) continue;
    const schichtRef = kurzHash((objektSchluesselAn() && schichtKetteAusAbgleich(week.tag, f.schichtKey, f.day)) || `${week.tag}|${f.day}|${f.schichtKey}`);   // Z1 N3 339 (2) : AN → clé t7
    if (gesehen.has(schichtRef)) continue;   // deux absences sur la même Schicht : UN fait
    gesehen.add(schichtRef);
    out.push({ schichtRef, tag, handelt: "einsatzleiter" });
  }
  return out;
}

const gemeldet = new Set();
export function _ausfallZuruecksetzen() { gemeldet.clear(); }
/** Un Ausfall ne part qu'une fois par poste et par Schicht et date (le serveur ne rouvre que si la date change). */
export async function ausfallEinmal(a, opt = {}) {
  const an = opt.an || zustandAn;
  if (!an() || !a) return null;
  const k = `${a.schichtRef}|${a.tag}`;
  if (gemeldet.has(k)) return null;
  gemeldet.add(k);
  const r = await ausfallMelden(a, opt);
  if (!r || r.fehler) gemeldet.delete(k);
  return r;
}

const GEBRUECKT = new WeakSet();
/** Pose le pont sur un dépôt qui porte `abwesenheitAbgleichen` (une fois). Le résultat d'hier est rendu tel quel. */
export function ausfallBrueckeSetzen(repo, opt = {}) {
  if (!repo || typeof repo.abwesenheitAbgleichen !== "function" || GEBRUECKT.has(repo)) return false;
  GEBRUECKT.add(repo);
  const innen = repo.abwesenheitAbgleichen;
  repo.abwesenheitAbgleichen = async (...args) => {
    const r = await innen(...args);
    try {
      const an = opt.an || zustandAn;
      if (an() && r && Array.isArray(r.faelle) && r.faelle.length) {
        for (const a of ausfaelleAusAbgleich(args[0] && args[0].week, r.faelle)) ausfallEinmal(a, opt);
      }
    } catch { /* le pont ne casse jamais la réconciliation */ }
    return r;
  };
  return true;
}

/** rouge-t3 (13.12) : plus d'import dynamique ici. Le dépôt de la réconciliation S'ANNONCE (bestaetigung/repository.js,
 *  à son chargement) ; le pont n'est posé que si useZwillingZustand l'a demandé sous clé AN — dans les deux ordres.
 *  Avant : `import("../bestaetigung/repository.js")` créait un morceau à part dans tout graphe qui passe par
 *  tagesbericht/schalter.js (jusqu'à la boîte de confirmation) : bundles IIFE impossibles (parcours 053/093) et un
 *  asset de plus que MAX_ASSETS. Même effet : AUS, rien n'est posé. */
let REPO = null;
let GEWOLLT = false;
export function ausfallRepoAnmelden(repo) {
  REPO = repo || null;
  return GEWOLLT && REPO ? ausfallBrueckeSetzen(REPO) : false;
}
/** Demandé par useZwillingZustand (clé AN) : pose le pont dès que le dépôt est là. */
export async function ausfallBrueckeLaden() {
  GEWOLLT = true;
  return REPO ? ausfallBrueckeSetzen(REPO) : false;
}
import { objektSchluesselAn, schichtKetteAusAbgleich } from "./objektSchluessel1213.js";   // Z1 N3 (13.12) ligne 339 (2) — AUS : la clé d'hier
