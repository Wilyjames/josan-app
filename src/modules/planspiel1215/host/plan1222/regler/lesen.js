// ============================================================
//  PLAN 1222 · REGLER — les LECTURES du catalogue : celles que le Planspiel fait déjà (host/quellen.js), plus quatre portes de
//  lecture existantes que lui seul n'ouvrait pas (Träger, objectifs de profil, bornes du niveau 5, niveaux des Abläufe).
//  Chaque lecture peut tomber seule : null (« nicht gelesen »), jamais une valeur inventée. Rien n'est écrit ici.
// ============================================================
import { LESER, rechteAus } from "../../quellen.js";
import { traegerLesen, nurHauptprofilAn } from "../../../../zwillingRegler/traeger.js";
import { sollZielePorten } from "../../../../zwillingRegler/eineSeite/sollZiele.js";
import { stufe5Porten, stufe5An } from "../../../../zwillingRegler/stufe5/stand.js";
import { fristenKatalog, BEDINGUNG_FRISTEN } from "../../../../zwillingRegler/leitstand/fristenWirken.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { dossierLesen } from "../../../../zwillingRegler/conceptReste/reglerReste.js";
import { pultLesen } from "../../pupitre/pupitreDaten.js";

const LEITUNG = ["chefin", "master"];
const nurLeitung = (f) => (o) => (LEITUNG.includes(o.profil) ? f(o) : null);

/** Ce que le catalogue lit. Les six premières : les mêmes fonctions que la ville. */
export const REGLER_LESER = Object.freeze({
  soll: LESER.soll,
  regler: LESER.regler,
  selbst: LESER.selbst,
  autonomie: LESER.autonomie,
  katalog: nurLeitung(() => LESER.katalog()),
  modelle: LESER.modelle,
  leitstand: LESER.leitstand,
  netzVerlauf: nurLeitung(() => LESER.netzVerlauf()),
  traeger: nurLeitung(() => (nurHauptprofilAn() ? traegerLesen() : null)),
  profilziel: () => sollZielePorten().profilLesen(),
  stufe5: nurLeitung(() => (stufe5An() ? stufe5Porten().lesen() : null)),
  pult: nurLeitung(({ profil }) => pultLesen({ profil })),
  dossier: nurLeitung(() => dossierLesen()),   // les 120 dernières décisions (Ziele, Fristen, Selbstständigkeit)
});
const NAMEN = Object.keys(REGLER_LESER);
/** La clé du Soll d'une Bedingung (migration 20261222171000) ; AUS : le serveur refuse, l'écran le dit d'avance. */
export const BEDINGUNG_SOLL_SCHALTER = "fix:soll_bedingung_1222";
export const bedingungSollAn = () => { try { return schalterAn(BEDINGUNG_SOLL_SCHALTER) === true; } catch { return false; } };

/** Les Fristen que l'app connaît (valeur de départ, unité), sous ses propres clés. */
export const bekannteFristen = () => [...fristenKatalog(), ...BEDINGUNG_FRISTEN].filter((f) => !f.element.includes("<"));

/**
 * → { soll, regler, …, bekannt } ; chaque lecture tombée = null. `quellen` : ce que l'hôte a déjà lu (app._q) n'est pas relu ;
 * `nur` : relire seulement ces noms (après un geste).
 */
export async function reglerLesen({ profil = null, heute = "", quellen = {}, leser = REGLER_LESER, nur = null } = {}) {
  const aus = { ...(quellen || {}) };
  const zuLesen = nur || NAMEN.filter((n) => aus[n] == null);
  const werte = await Promise.all(zuLesen.map((n) => Promise.resolve().then(() => (leser[n] ? leser[n]({ profil, heute }) : null)).then((r) => (r == null || r.fehler ? null : r), () => null)));
  zuLesen.forEach((n, i) => { aus[n] = werte[i]; });
  aus.bekannt = bekannteFristen();
  aus.stufe5An = stufe5An();
  aus.bedingungSollAn = bedingungSollAn();
  return aus;
}

/** Les droits lus chez le serveur : ceux de la ville, plus ceux des portes ajoutées (chacune dit elle-même si ce compte règle). */
export function reglerRechte(q = {}, profil = null) {
  const wahr = (x, k) => !!(x && x[k] === true);
  return { ...rechteAus(q, profil), profilzielRegeln: wahr(q.profilziel, "darf_regeln"), traegerRegeln: wahr(q.traeger, "darf_regeln"),
    verteilungRegeln: wahr(q.katalog, "darf_regeln"), stufe5Darf: wahr(q.stufe5, "darf_setzen"), ablaufDarf: wahr(q.pult, "darf") };
}
