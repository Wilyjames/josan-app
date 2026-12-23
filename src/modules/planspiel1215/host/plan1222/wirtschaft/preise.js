// ============================================================
//  PLANSPIEL · WIRTSCHAFT P1 (compte 4, 22.12.2026) — LES PRIX QUE L'APP CONNAÎT DÉJÀ, lus une fois pour « Wenn? ». LECTURE SEULE.
//  Chargé par import() : clé planspiel:wirtschaft_1222 AN et droit aux montants (wirtschaftGeld1222.js) seulement.
//  Sources : réglages Unterkunft (Fahrtregel, seuil), décisions Unterkunft (prix payé par nuit), Kraftstoffanfragen (distance déjà
//  mesurée), matrice de distances du Wochenplan (relevée, jamais devinée), Stammdaten (prix du litre, adresses), Projekte et LV.
//  Aucune requête de distance neuve, aucune adresse rendue. Une lecture tombée → source nommée dans `fehlt`, son prix reste inconnu.
//  PAIE : aucune clé de paie n'est demandée ; des Stammdaten ne sortent que prix, Verbrauch et, pour mesurer, les adresses.
// ============================================================
import { fahrtMitStandard } from "../../../../standardwerte/katalog.js"; import { standardLaden } from "../../../../standardwerte/repository.js";   // C2-EINSTELLEN W8 (clé éteinte : null, hier)
import { schluesselLesen, oder } from "../../../../statistik/baustellenKosten1222.js";
import { regelMitKraftstoff } from "../../../../unterkunft/entscheidung.js";
import { UNTERKUNFT_ENTSCHEIDUNG_KEY, unterkunftEntscheidungRegelnRepository } from "../../../../unterkunft/repository.js";
import { bekannteUnterkuenfte, NAEHE_TEXT } from "../../../../unterkunft/erfahrung.js";
import { kmEinfachAusAnfragen } from "../../../../unterkunft/tankgeld.js";
import { planungsDistanz, MATRIX_ART } from "../../../../einsatzsteuerung/logic.js";
import { DISTANZ_KEY } from "../../../../einsatzsteuerung/repository.js";
import { baustellenAdresse } from "../../../../../lib/baustellen-adresse.js";
import { PROJEKTE_KEY, NACHTRAG_KEY, KATALOG_KEY } from "../../../../projekte/logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../../../ln/rechnungRepository.js";

export const TUEREN = Object.freeze({ kv: schluesselLesen, regeln: () => unterkunftEntscheidungRegelnRepository.lesen(), standard: () => standardLaden() });
const plus = (v) => (Number(v) > 0 ? Number(v) : null);
const liste = (x) => (Array.isArray(x) ? x : []);

export async function preiseLesen({ tueren = TUEREN } = {}) {
  const T = tueren, kv = (k, leer) => oder(() => T.kv(k, leer));
  const [regeln, sd, fp, tank, uk, matrix, projekte, kataloge, nachtraege, rechnreg, zuordnung] = await Promise.all([oder(T.regeln), kv("app:stammdaten", null), kv("state:fuhrpark", {}), kv("state:fuelreq", {}), kv(UNTERKUNFT_ENTSCHEIDUNG_KEY, {}), kv(DISTANZ_KEY, {}),
    kv(PROJEKTE_KEY, []), kv(KATALOG_KEY, {}), kv(NACHTRAG_KEY, []), kv("state:rechnreg", { rows: [] }), kv(RECHNUNG_ZUORDNUNG_KEY, {})]);
  const einst = (fp && fp.einstellungen) || {}, S = sd || {}, adressen = S.baustellenAdr || {};
  const R = regeln ? regelMitKraftstoff(regeln, { verbrauchL100: plus(einst.verbrauchAuto) ?? plus(S.verbrauch), preisEurL: plus(S.preis) }) : null;
  const standard = T.standard ? await oder(() => T.standard()) : null;
  const person = new Map(liste(S.mitarbeiter).map((m) => [String(m.id), { name: m.name, start: m.start }]));
  const anfragen = tank ? liste(tank.anfragen) : null, entscheidungen = uk ? liste(uk.entscheidungen) : null, eintraege = (matrix && matrix.eintraege) || null;
  return {
    regeln: fahrtMitStandard(R, standard), standard, projekte: Array.isArray(projekte) ? projekte : null, kataloge, lvDaten: rechnreg && Array.isArray(rechnreg.rows) && zuordnung ? { reg: rechnreg.rows, zuordnung, nachtraege: liste(nachtraege) } : null,
    /** La distance simple déjà connue de l'app : la matrice relevée, sinon la dernière Kraftstoffanfrage. */
    km(rid, ort) {
      const p = person.get(String(rid)); if (!p) return null;
      for (const nach of [baustellenAdresse(adressen, ort), ort]) { const d = eintraege && p.start && nach ? planungsDistanz(eintraege, { art: MATRIX_ART.MA_BAU, von: p.start, nach }) : null; if (d && d.rankfaehig && d.km > 0) return { km: d.km, quelle: "gemessene Strecke" }; }
      const km = anfragen ? kmEinfachAusAnfragen({ anfragen, maId: String(rid), maName: p.name, baustelle: ort }) : null;
      return km ? { km, quelle: "letzte Kraftstoffanfrage" } : null;
    },
    /** Le dernier prix payé par nuit, d'abord sur ce chantier, puis au même endroit, puis dans la région. */
    nacht(ort) {
      const u = entscheidungen ? bekannteUnterkuenfte({ entscheidungen, baustelle: ort, baustellenAdr: adressen }).find((x) => x.preisProNacht != null) : null;
      return u ? { betrag: u.preisProNacht, quelle: `zuletzt bezahlt, ${NAEHE_TEXT[u.naehe] || "in der Nähe"}` } : null;
    },
    fehlt: [[regeln, "Regeln der Unterkunft"], [sd, "Stammdaten"], [tank, "Kraftstoffanfragen"], [uk, "Entscheidungen zur Unterkunft"], [projekte, "Projekte"], [rechnreg, "Rechnungsausgang"]].filter(([x]) => x == null).map(([, w]) => w),
  };
}
let MERK = null;
/** Une lecture par ouverture de « Wenn? » (5 minutes au plus) ; un échec ne se garde pas. */
export function preiseGemerkt({ lesen = preiseLesen, jetzt = Date.now(), neu = false } = {}) {
  if (!neu && MERK && jetzt - MERK.am < 300000) return MERK.p;
  const p = lesen(); MERK = { am: jetzt, p }; p.catch(() => { if (MERK && MERK.p === p) MERK = null; }); return p;
}
export const _preiseVergessen = () => { MERK = null; };
