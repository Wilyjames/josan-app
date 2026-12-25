// ============================================================
//  PLAN 1222 · REGLER — les LECTURES du catalogue : celles que le Planspiel fait déjà (host/quellen.js), plus quatre portes de
//  lecture existantes que lui seul n'ouvrait pas (Träger, objectifs de profil, bornes du niveau 5, niveaux des Abläufe).
//  Chaque lecture peut tomber seule : null (« nicht gelesen »), jamais une valeur inventée. Rien n'est écrit ici.
// ============================================================
import { LESER, rechteAus } from "../../quellen.js";
import { traegerLesen, nurHauptprofilAn } from "../../../../zwillingRegler/traeger.js";
import { sollZielePorten } from "../../../../zwillingRegler/eineSeite/sollZiele.js";
import { stufe5Porten, stufe5An } from "../../../../zwillingRegler/stufe5/stand.js";
import { zahlenPorten, schwellenAdminAn } from "../../../../zwillingRegler/selbst/schwellenZahlen.js";   // « Ab wie vielen Fällen? » (zwilling:schwellen_admin_1224)
import { FRIST_PORTEN } from "../../../../zwillingRegler/einstellungen1225/fristen1225.js";
import { fristenKatalog, BEDINGUNG_FRISTEN } from "../../../../zwillingRegler/leitstand/fristenWirken.js";
import { bedingungSollAn } from "../../../gesten/soll.js";
import { dossierLesen } from "../../../../zwillingRegler/conceptReste/reglerReste.js";
import { lesenDarf } from "../../../../../lib/planspielRechtPult1223.js";
import { pultLesen } from "../../pupitre/pupitreDaten.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { hatRecht } from "../../../../../lib/rechte.js";
import { RECHTE_1223 } from "../../../../planspielFassung/regeln/tiefe.js";

const LEITUNG = ["chefin", "master"];
const nurLeitung = (f) => (o) => (lesenDarf(LEITUNG.includes(o.profil)) ? f(o) : null);
/** S2-HANDELN (23.12.2026) — Zuständigkeit und Verteilung stellt jeder ein, der das Recht planspiel.einstellen hat (ordre du Chef, 14:53 : aussi die Einsatzleitung).
 *  Le serveur les rend à tout le bureau et dit lui-même `darf_regeln` ; sans la clé planspiel:rechte_1223 : la direction seule, comme hier. */
const EINSTELLER = ["master", "chefin", "einsatzleiter"];
const werEinstellt = (f) => (o) => (LEITUNG.includes(o.profil) || (schalterAn(RECHTE_1223) === true && !!o.profil && hatRecht("planspiel.einstellen", o.profil, EINSTELLER) === true) ? f(o) : null);

/** Ce que le catalogue lit. Les six premières : les mêmes fonctions que la ville. */
export const REGLER_LESER = Object.freeze({
  betriebswerte: () => FRIST_PORTEN.lesen(),   // die Fristen des Betriebs : nur wer sie verlangt (`betriebswerte: true`), « Einstellungen » der App hat ihre eigenen Zeilen dafür
  soll: LESER.soll,
  regler: LESER.regler,
  selbst: LESER.selbst,
  autonomie: LESER.autonomie,
  katalog: werEinstellt(() => LESER.katalog()),
  modelle: LESER.modelle,
  leitstand: LESER.leitstand,
  netzVerlauf: nurLeitung(() => LESER.netzVerlauf()),
  traeger: werEinstellt(() => (nurHauptprofilAn() ? traegerLesen() : null)),
  profilziel: () => sollZielePorten().profilLesen(),
  stufe5: nurLeitung(() => (stufe5An() ? stufe5Porten().lesen() : null)),
  schwellen: nurLeitung(() => (schwellenAdminAn() ? zahlenPorten().lesen() : null)),
  pult: nurLeitung(({ profil }) => pultLesen({ profil })),
  dossier: nurLeitung(() => dossierLesen()),   // les 120 dernières décisions (Ziele, Fristen, Selbstständigkeit)
});
const NAMEN = Object.keys(REGLER_LESER).filter((n) => n !== "betriebswerte");

/** Les Fristen que l'app connaît (valeur de départ, unité), sous ses propres clés. */
export const bekannteFristen = () => [...fristenKatalog(), ...BEDINGUNG_FRISTEN].filter((f) => !f.element.includes("<"));

/**
 * → { soll, regler, …, bekannt } ; chaque lecture tombée = null. `quellen` : ce que l'hôte a déjà lu (app._q) n'est pas relu ;
 * `nur` : relire seulement ces noms (après un geste).
 */
export async function reglerLesen({ profil = null, heute = "", quellen = {}, leser = REGLER_LESER, nur = null, betriebswerte = false } = {}) {
  const aus = { ...(quellen || {}) };
  if (betriebswerte) aus.betriebswerteAn = true;
  const zuLesen = nur || [...NAMEN, ...(aus.betriebswerteAn ? ["betriebswerte"] : [])].filter((n) => aus[n] == null);
  const werte = await Promise.all(zuLesen.map((n) => Promise.resolve().then(() => (leser[n] ? leser[n]({ profil, heute }) : null)).then((r) => (r == null || r.fehler ? null : r), () => null)));
  zuLesen.forEach((n, i) => { aus[n] = werte[i]; });
  aus.bekannt = bekannteFristen();
  aus.stufe5An = stufe5An();
  aus.schwellenAn = schwellenAdminAn();
  aus.bedingungSollAn = bedingungSollAn(); aus.lohnWirktAn = schalterAn("vernetzung:wirkung_lohn_1217") === true;   // sans elle, le serveur refuse le niveau d'un Ablauf de la paie (0A000)
  return aus;
}

/** Les droits lus chez le serveur : ceux de la ville, plus ceux des portes ajoutées (chacune dit elle-même si ce compte règle). */
export function reglerRechte(q = {}, profil = null) {
  const wahr = (x, k) => !!(x && x[k] === true);
  return { ...rechteAus(q, profil), profilzielRegeln: wahr(q.profilziel, "darf_regeln"), traegerRegeln: wahr(q.traeger, "darf_regeln"),
    verteilungRegeln: wahr(q.katalog, "darf_regeln"), stufe5Darf: wahr(q.stufe5, "darf_setzen"), schwellenDarf: wahr(q.schwellen, "darf"), betriebswertRegeln: wahr(q.betriebswerte, "darf_regeln"), ablaufDarf: wahr(q.pult, "darf") };
}
