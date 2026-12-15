// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — ce que chaque lecteur pur (O1–O4) reçoit, construit depuis les lectures EXISTANTES.
//  Les lecteurs n'appellent rien : l'hôte lit (une fois par ouverture de l'onglet), puis donne à chacun la forme que son
//  en-tête documente. Deux lecteurs peuvent nommer pareil des formes différentes (schalter, fristen) : d'où une table par
//  lecteur ci-dessous. Rien n'est écrit, aucune fonction serveur neuve, aucune clé interdite.
//   · leitstand   : leitstandLesen(heute, { profil })  (zwillingRegler/leitstand/laden.js — la lecture du Leitstand)
//   · kette       : ketteVoll(semaine en cours, …)     (leitstand/kette.js — le même chemin que leitstandPremium/modell.js)
//   · sollOptionen: q1SollOptionen(daten, heute)       (q1Konzept/rechnen.js)
//   · eskalation  : ketteRepository.lesen()            (tagesbericht/zwillingEskalation.js · netz_eskalation_lesen)
//   · draehte     : verbindungenRepository.lesen()     (tagesbericht/netzVorschlaege.js · tagesbericht_draehte_lesen)
//   · netzVerlauf : steuerungRepository.verlauf(28)    (tagesbericht/netzVorschlaege.js)
//   · verteilung  : verteilungLesen() puis verteilungStand() (zwillingRegler/laden.js, stand.js · zwilling_katalog_stand)
//   · ereignisStarts : ereignisStartsLesen({ drole })  (zwillingRegler/q2rest/ereignisStart.js ; null hors GF/Admin/Einsatzleitung)
//   · karte       : readFromKarte()                    (lib/schalterKarte.js)
// ============================================================
import { leitstandLesen } from "../../zwillingRegler/leitstand/laden.js";
import { ketteVoll } from "../../zwillingRegler/leitstand/kette.js";
import { q1SollOptionen } from "../../zwillingRegler/q1Konzept/rechnen.js";
import { fensterFrei } from "../../zwillingRegler/q6/zeitraum.js";
import { BEDINGUNGEN } from "../../zwillingRegler/stundenKette.js";
import { SELBST_BEREICHE } from "../../zwillingRegler/selbst/selbst.js";
import { fristenKatalog } from "../../zwillingRegler/leitstand/fristenWirken.js";
import { verteilungLesen } from "../../zwillingRegler/laden.js";
import { verteilungStand } from "../../zwillingRegler/stand.js";
import { katalogZeile } from "../../zwillingRegler/q1Konzept/katalogAuszug.js";
import { ereignisStartsLesen } from "../../zwillingRegler/q2rest/ereignisStart.js";
import { ketteRepository } from "../../tagesbericht/zwillingEskalation.js";
import { verbindungenRepository, steuerungRepository } from "../../tagesbericht/netzVorschlaege.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN, regelVon, zielFuer } from "../../../lib/entscheidungen.js";
import { ZB_LN_REGELN } from "../../ln/zeitbefundLnRegel1214.js";
import { ansichtenVon, DROLE_LABEL } from "../../../lib/roles.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { readFromKarte } from "../../../lib/schalterKarte.js";
import V2 from "../../tagesbericht/profilVerteilungV2.json";
import { dayDate, isoDay } from "../../../lib/dates.js";

/** Les lectures (asynchrones) que les lecteurs O2–O4 ajoutent à celles de quellen.js. */
export const LESER_PLUS = Object.freeze({
  leitstand: ({ profil, heute }) => leitstandLesen(heute, { profil }),
  eskalation: () => ketteRepository.lesen(),
  draehte: () => verbindungenRepository.lesen(),
  netzVerlauf: () => steuerungRepository.verlauf(28),
  verteilung: () => verteilungLesen().then(() => verteilungStand()),
  ereignisStarts: ({ profil }) => ereignisStartsLesen({ drole: profil || "" }),
});

const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };

/** La chaîne de la semaine en cours, comme le Leitstand (null si les semaines ne sont pas lues). */
export function ketteAus(daten, heute) {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  try {
    const f = fensterFrei("woche", heute);
    const w = daten.weeks.filter((x) => isoVonWoche(x) === f.montag);
    return ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: f.bis, stand: daten.stand, vorschau: f.vorschau, wahr: daten.wahr || null, historie: daten.historie });
  } catch { return null; }
}

const REGELN = Object.freeze({ ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN, ZB_LN_REGELN });
const arr = (x) => (Array.isArray(x) ? x : null);

/** Pour chaque lecteur, ses quellen (forme de son en-tête). `q` = toutes les lectures faites ; `karte` = readFromKarte(). */
export function quellenFuer(q = {}, { heute = "", karte = null, versuche = [] } = {}) {
  const d = q.leitstand || null;
  const v = ketteAus(d, heute);
  let sollOptionen = {};
  try { sollOptionen = d ? q1SollOptionen(d, heute) || {} : {}; } catch { sollOptionen = {}; }
  const eskal = q.eskalation && !q.eskalation.fehler ? q.eskalation : null;
  const draehte = arr(q.draehte) || (q.draehte && arr(q.draehte.zeilen)) || null;
  return {
    ablaeufe: { verteilung: V2, schalter: q.schalter || null, dossiers: q.dossiers, modelle: q.modelle, profilNamen: DROLE_LABEL, meinZwilling: q.meinZwilling },
    signale: { schalter: karte, verteilungStand: q.verteilung || null, katalogZeile, regelVon, zielFuer, ansichtenVon, rechtOderStandard, profilLabel: DROLE_LABEL, profilVerteilung: V2, ereignisStarts: q.ereignisStarts || null },
    regelkreis: { schalter: karte, soll: q.soll || (d && d.soll) || null, ketteWoche: d && d.historie ? arr(d.historie.zeilen) : null, kette: v ? v.kette : null, bedingungen: BEDINGUNGEN,
      selbst: q.selbst || null, selbstBereiche: SELBST_BEREICHE, fristenKatalog: (() => { try { return fristenKatalog(); } catch { return null; } })(), fristen: d ? arr(d.fristen) : null,
      eskalation: eskal, draehte, regeln: REGELN },
    wasWaere: { leitstand: d, gemessen: v ? [...v.gemessen] : null, sollOptionen, regler: q.regler || null, fristen: d && arr(d.fristen) ? { fristen: d.fristen } : null, selbst: q.selbst || null,
      netzVerlauf: q.netzVerlauf || null, versuche: Array.isArray(versuche) ? versuche : [], messung: d && d.messung ? d.messung : null },
  };
}

export { readFromKarte };
