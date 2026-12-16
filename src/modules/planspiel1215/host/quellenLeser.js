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
import { ketteVoll, sollJeGliederVoll, anteileAusHistorie } from "../../zwillingRegler/leitstand/kette.js";
import { q1SollOptionen } from "../../zwillingRegler/q1Konzept/rechnen.js";
import { fensterFrei } from "../../zwillingRegler/q6/zeitraum.js";
import { BEDINGUNGEN } from "../../zwillingRegler/stundenKette.js";
import { SELBST_BEREICHE, vorschauSatz } from "../../zwillingRegler/selbst/selbst.js";
import { fristenKatalog, fristGefunden } from "../../zwillingRegler/leitstand/fristenWirken.js";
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
import V2_1216 from "../lesen/ablaeufeV2_1216.gen.json";   // ABL-AUDIT 16.12 : le catalogue retravaillé, seulement sous concept:ablaeufe_v2_1216
import { dayDate, isoDay } from "../../../lib/dates.js";
import { katalogLesen } from "../../zwillingRegler/laden.js";
import { profilVerteilungRepository } from "../../tagesbericht/profilVerteilung.js";
import { GLIEDER } from "../../zwillingRegler/stundenKette.js";
import { SELBST_STUFEN } from "../../zwillingRegler/selbst/selbst.js";
import { autopilotAn, autopilotStufe, AUTOPILOT_REGEL } from "../../../lib/autopilot/autopilot.js";
import { ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";
import { ablaufModelle } from "../lesen/ablaeufe.js";
import { verantwortungLesen } from "../lesen/verantwortung.js";
import { traegerLesen, nurHauptprofilAn } from "../../zwillingRegler/traeger.js";
import { PLANSPIEL_PROFILE, PLANSPIEL_LEITUNG, ablaeufeV2An } from "./schalter.js";
// O7, O8, O9 (15.12.) : les constantes du code de la prod qu'ils lisent (aucune lecture serveur de plus)
import { PROFIL_REGELKREISE, GLIEDER as RK_GLIEDER, BEDINGUNGEN as RK_BEDINGUNGEN, regelkreisAn } from "../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL, zieleDefinition } from "../../zwillingRegler/leitstand/ziele.js";
import { leitstandAn } from "../../zwillingRegler/leitstand/schalter.js";
import { raccord7An } from "../../zwillingRegler/raccord7/schalter.js";
import { cockpitAlleHier } from "../../tagesbericht/cockpitAlle.js";
import { DROLE_START } from "../../../lib/roles.js";
import { KOMPASS_SCHWERPUNKT } from "../../../lib/kompass.js";
import { WO_PROFIL } from "../../tagesbericht/ablaufSicht.js";
import { VERTRETUNG_VORSCHLAG } from "../../zwillingRegler/vertretungVorschlag.js";
import { KATALOG_KETTEN } from "../../../lib/zwilling/katalog.js";
import { SCHRITT_WORT } from "../../ketten/wortlaut.js";
import { AUFGABEN_KETTE_TEXT } from "../../ketten/aufgabenKetteText.js";
import { drahtQuelleText } from "../../tagesbericht/netzVorschlaege.js";

/** Les lectures (asynchrones) que les lecteurs O2–O4 ajoutent à celles de quellen.js. */
export const LESER_PLUS = Object.freeze({
  leitstand: ({ profil, heute }) => leitstandLesen(heute, { profil }),
  eskalation: () => ketteRepository.lesen(),
  draehte: () => verbindungenRepository.lesen(),
  netzVerlauf: () => steuerungRepository.verlauf(28),
  verteilung: () => verteilungLesen().then(() => verteilungStand()),
  ereignisStarts: ({ profil }) => ereignisStartsLesen({ drole: profil || "" }),
  katalog: () => katalogLesen(),                                   // O7, O8 : RPC zwilling_katalog_lesen
  verteilungLesung: () => profilVerteilungRepository.lesen(),      // O1 : netz_profil_verteilung_lesen (v3 éventuelle)
  // ABL 16.12 : les Träger de chaque profil (zwilling_traeger_lesen, la lecture de l'écran Verteilung) — SEULEMENT clé
  // concept:ablaeufe_v2_1216 « an » (et fix:nur_hauptprofil_1213, la garde du serveur) ; sinon aucune requête.
  traeger: () => (ablaeufeV2An(readFromKarte()) && nurHauptprofilAn() ? traegerLesen().then(traegerOhneNamen) : null),
});

/** Les Träger SANS noms : { profile: [{ profil, konten: [ids] }] } — aucun nom ne sort de l'hôte. */
export function traegerOhneNamen(t) {
  if (!t || t.fehler || !Array.isArray(t.profile)) return null;
  return { profile: t.profile.map((x) => ({ profil: x && x.profil, konten: Array.isArray(x && x.konten) ? x.konten.map((k) => (k && typeof k === "object" ? k.id : k)).filter(Boolean) : [] })) };
}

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
const REGEL_LISTE = () => [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...C2_REGELN, ...N3_REGELN, ...Q2_REGELN];
/** Les écrans de chaque profil : ansichtenVon (armé par setRollenSchalter(readFromKarte) au démarrage), jamais DISPO_ALLOW brut. */
const ansichtenAlle = () => { const o = {}; for (const p of PLANSPIEL_PROFILE) { try { const l = ansichtenVon(p); o[p] = Array.isArray(l) ? l : l ? [...l] : []; } catch { o[p] = []; } } return o; };

/** Les modèles des Abläufe pour les fiches : la v2 telle qu'appliquée (O1), seulement si les deux clés de la répartition sont « an ». */
function modelleFuerFiche(q, katalog = V2) {
  const s = q.schalter || {};
  if (s["netz:profil_verteilung_1207"] !== true || s["netz:profil_empfang_1206"] !== true) return null;
  try { return { ablaeufe: ablaufModelle(katalog, { teileAn: s["netz:profil_teile_1206"] === true, modelle: Array.isArray(q.modelle) ? q.modelle : null }) }; } catch { return null; }
}

const kAn = (karte, k) => !!(karte && (karte[k] === "an" || karte[k] === "ein"));
const sicherAn = (f) => { try { return f() === true; } catch { return null; } };
// la Vertretung RÉGLÉE (zwilling_regler_lesen → matrix) ; non lue → absente (« nicht gelesen »)
const vertretungAus = (regler) => (regler && Array.isArray(regler.matrix) ? Object.fromEntries(regler.matrix.filter((m) => m && m.profil).map((m) => [m.profil, m.vertretung || null])) : null);

export function quellenFuer(q = {}, { heute = "", karte = null, versuche = [], profil = null } = {}) {
  const d = q.leitstand || null;
  const v = ketteAus(d, heute);
  let sollOptionen = {};
  try { sollOptionen = d ? q1SollOptionen(d, heute) || {} : {}; } catch { sollOptionen = {}; }
  const eskal = q.eskalation && !q.eskalation.fehler ? q.eskalation : null;
  const draehte = arr(q.draehte) || (q.draehte && arr(q.draehte.zeilen)) || null;
  // concept:ablaeufe_v2_1216 « an » : le catalogue v2-1216 à la place de la v2, pour tous les lecteurs ; AUS : la v2, à l'octet
  const v2An = ablaeufeV2An(karte);
  const KAT = v2An ? V2_1216 : V2;
  return {
    ablaeufe: { verteilung: KAT, schalter: q.schalter || null, dossiers: q.dossiers, modelle: q.modelle, profilNamen: DROLE_LABEL,
      meinZwilling: q.meinZwilling ? { profil, antwort: q.meinZwilling } : null, verteilungLesung: q.verteilungLesung || null,
      ...(v2An ? { verantwortung: verantwortungLesen(V2_1216, { traeger: traegerOhneNamen(q.traeger), regler: q.regler || null }) } : {}) },
    signale: { schalter: karte, verteilungStand: q.verteilung || null, katalogZeile, regelVon, zielFuer, ansichtenVon, rechtOderStandard, profilLabel: DROLE_LABEL, profilVerteilung: KAT, ereignisStarts: q.ereignisStarts || null,
      ...(v2An ? { signalPlan: V2_1216.signale } : {}) },
    regelkreis: { schalter: karte, soll: q.soll || (d && d.soll) || null, ketteWoche: d && d.historie ? arr(d.historie.zeilen) : null, kette: v ? v.kette : null, bedingungen: BEDINGUNGEN,
      selbst: q.selbst || null, selbstBereiche: SELBST_BEREICHE, fristenKatalog: (() => { try { return fristenKatalog(); } catch { return null; } })(), fristen: d ? arr(d.fristen) : null,
      eskalation: eskal, draehte, regeln: REGELN },
    // REPRISE 15.12 (H4 ④) : le lecteur O4 ne tire plus ces modules (ils tirent supabase) ; l'hôte, qui a le droit de lire, les lui donne
    wasWaere: { code: { sollJeGliederVoll, anteileAusHistorie, GLIEDER, fristGefunden, SELBST_BEREICHE, SELBST_STUFEN, vorschauSatz, HEBEL, zieleDefinition }, leitstand: d, gemessen: v ? [...v.gemessen] : null, sollOptionen, regler: q.regler || null, fristen: d && arr(d.fristen) ? { fristen: d.fristen } : null, selbst: q.selbst || null,
      netzVerlauf: q.netzVerlauf || null, versuche: Array.isArray(versuche) ? versuche : [], messung: d && d.messung ? d.messung : null },
    fiche: { katalog: q.katalog && Array.isArray(q.katalog.zeilen) ? q.katalog.zeilen : null, signalRegeln: REGEL_LISTE(), geschuetzt: ZWILLING_GESCHUETZT, dispoAllow: ansichtenAlle(),
      profilNamen: DROLE_LABEL, ablaufModelle: modelleFuerFiche(q, KAT), soll: q.soll ? { soll: (q.soll.soll || []).filter((z) => z && z.ziel !== "glied:6") } : null, kette: null,
      profilRegelkreise: PROFIL_REGELKREISE, hebel: HEBEL, startAnsicht: DROLE_START, kompassSchwerpunkt: KOMPASS_SCHWERPUNKT, woProfil: WO_PROFIL, vertretungVorschlag: VERTRETUNG_VORSCHLAG,
      vertretungGesetzt: vertretungAus(q.regler),
      // traeger (noms de personnes) : PAS passé — aucun nom dans le Planspiel (« Getragen von » reste dans l'app)
      schalterStand: karte ? Object.fromEntries(["zwilling:profil_regelkreis_1213", "zwilling:mein_zwilling_1205", "netz:cockpit_alle_1204"].map((k) => [k, kAn(karte, k)])) : null },
    // O8 (66ca2101fb) : plus de funktionAbteilung (décision REPRISE 15.12. : les pas hors v2 = « Wer die Funktion heute trägt »)
    laeuft: { autopilotRegel: AUTOPILOT_REGEL, liste: q.dossiers, modelle: Array.isArray(q.modelle) ? q.modelle : null, verteilung: KAT, glieder: GLIEDER, bedingungen: BEDINGUNGEN, stufen: SELBST_STUFEN,
      autopilot: (() => { try { return { an: autopilotAn("netz"), stufe: autopilotStufe("netz") }; } catch { return null; } })(),
      stufe5An: !!(karte && karte["zwilling:stufe5_1213"] === "an"), katalog: q.katalog || null,
      regelkreise: PROFIL_REGELKREISE, regelkreisNamen: { glieder: RK_GLIEDER, bedingungen: RK_BEDINGUNGEN },
      ansichten: { regelkreis: sicherAn(leitstandAn) || sicherAn(regelkreisAn), meinZwilling: sicherAn(raccord7An), cockpit: (() => { try { return !PLANSPIEL_LEITUNG.includes(profil) && cockpitAlleHier(profil); } catch { return null; } })(),
        maZwilling: karte ? kAn(karte, "ma:zwilling_einfach_1213") && kAn(karte, "ma:mein_zwilling_sichtbar_1214") : null, maErweitert: karte ? kAn(karte, "zwilling:ma_erweitert_1208") : null } },
    // O9 Geschichten (Zusehen) : toutes facultatives
    geschichten: { schalter: karte, verteilung: KAT, modelle: Array.isArray(q.modelle) ? q.modelle : null, verteilungStand: q.verteilung || null, regelVon, zielFuer, ansichtenVon, rechtOderStandard,
      drahtQuelleText, draehte, selbst: q.selbst || null, regler: q.regler || null, glieder: GLIEDER, bedingungen: BEDINGUNGEN, ketten: KATALOG_KETTEN, ketteWorte: SCHRITT_WORT, ketteTitel: AUFGABEN_KETTE_TEXT, profilNamen: DROLE_LABEL },
  };
}

export { readFromKarte };
