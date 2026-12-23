// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — ce que chaque lecteur pur (O1–O4) reçoit, construit depuis les lectures EXISTANTES.
//  Les lecteurs n'appellent rien : l'hôte lit (une fois par ouverture de l'onglet), puis donne à chacun la forme que son
//  en-tête documente. Deux lecteurs peuvent nommer pareil des formes différentes (schalter, fristen) : d'où une table par
//  lecteur ci-dessous. Rien n'est écrit, aucune fonction serveur neuve, aucune clé interdite.
//   · leitstand   : leitstandLesen(heute, { profil })  (zwillingRegler/leitstand/laden.js — la lecture du Leitstand)
//   · kette       : leitstandRechnen(daten, [], heute, "woche").kette (leitstandPremium/modell.js — LE modèle du Leitstand :
//                   KORREKTUR 16.12, audit 1 B2 : même Ist prouvé, même offen, même goulot Soll, même « geschätzt », même KW)
//   · sollOptionen: q1SollOptionen(daten, heute)       (q1Konzept/rechnen.js)
//   · eskalation  : ketteRepository.lesen()            (tagesbericht/zwillingEskalation.js · netz_eskalation_lesen)
//   · draehte     : verbindungenRepository.lesen()     (tagesbericht/netzVorschlaege.js · tagesbericht_draehte_lesen)
//   · netzVerlauf : steuerungRepository.verlauf(28)    (tagesbericht/netzVorschlaege.js)
//   · verteilung  : verteilungLesen() puis verteilungStand() (zwillingRegler/laden.js, stand.js · zwilling_katalog_stand)
//   · ereignisStarts : ereignisStartsLesen({ drole })  (zwillingRegler/q2rest/ereignisStart.js ; null hors GF/Admin/Einsatzleitung)
//   · karte       : readFromKarte()                    (lib/schalterKarte.js)
// ============================================================
import { leitstandLesen } from "../../zwillingRegler/leitstand/laden.js";
import { sollJeGliederVoll, anteileAusHistorie } from "../../zwillingRegler/leitstand/kette.js";
import { leitstandRechnen } from "../../zwillingRegler/leitstandPremium/modell.js";
import { kwText } from "../../../lib/hotfixLesbar1215.js";
import { zeitraumHotfix } from "../../../lib/hotfixAnzeige1214.js";
import { chiffresReglerAn, vorschauOhneDoppel } from "../../../lib/hotfixChiffresRegler1215.js";
import { q1SollOptionen } from "../../zwillingRegler/q1Konzept/rechnen.js";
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
import { readFromKarte } from "../../../lib/schalterKarte.js"; import { teilen, werLiest, leitstandVorziehen, moduleVorwaermen } from "./schnell1222.js"; moduleVorwaermen();   /* perf:planspiel_schnell_1222 ; AUS : rien */
import V2 from "../../tagesbericht/profilVerteilungV2.json";
import V2_1216 from "../lesen/ablaeufeV2_1216.gen.json";   // ABL-AUDIT 16.12 : le catalogue retravaillé, seulement sous concept:ablaeufe_v2_1216
import { katalogLesen } from "../../zwillingRegler/laden.js";
import { profilVerteilungRepository } from "../../tagesbericht/profilVerteilung.js";
import { GLIEDER } from "../../zwillingRegler/stundenKette.js";
import { SELBST_STUFEN } from "../../zwillingRegler/selbst/selbst.js";
import { autopilotAn, autopilotStufe, AUTOPILOT_REGEL } from "../../../lib/autopilot/autopilot.js";
import { ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";
import { ablaufModelle } from "../lesen/ablaeufe.js";
import { rechteInKarte } from "../../../lib/planspielRechtRein1223.js"; import { PLANSPIEL_PROFILE, PLANSPIEL_LEITUNG, ablaeufeV2An, katalog1217An } from "./schalter.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : PLANSPIEL_LEITUNG.includes) */
import { verteilungFuer } from "../lesen/katalog1217.js";   // D1 1218 : le catalogue 1217 pour la ville (clé planspiel:katalog_1217_1218)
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
import { eineQuelleAn, wocheQuelle } from "../../zwillingRegler/quelle/zahlenQuelle1216.js";   // FIX-CHIFFRES 16.12 : la source unique, sous hotfix:eine_quelle_1216
import { signalPlanFuer } from "../../../lib/zwilling/katalogTor.js";   // SIGNALE 16.12 : la source unique des signaux, seulement sous concept:signale_v2_1216

/** Les lectures (asynchrones) que les lecteurs O2–O4 ajoutent à celles de quellen.js. */
export const LESER_PLUS = Object.freeze({
  leitstand: ({ profil, heute }) => leitstandLesen(heute, { profil, vorziehen: leitstandVorziehen }),
  eskalation: () => ketteRepository.lesen(),
  draehte: () => verbindungenRepository.lesen(),
  netzVerlauf: () => teilen("netzVerlauf28", werLiest(), () => steuerungRepository.verlauf(28)),
  verteilung: () => verteilungLesen().then(() => verteilungStand()),
  ereignisStarts: ({ profil }) => ereignisStartsLesen({ drole: profil || "" }),
  katalog: () => katalogLesen(),                                   // O7, O8 : RPC zwilling_katalog_lesen
  verteilungLesung: () => profilVerteilungRepository.lesen(),      // O1 : netz_profil_verteilung_lesen (v3 éventuelle)
});

/**
 * La chaîne de la semaine en cours, PAR LE MODÈLE DU LEITSTAND (KORREKTUR 16.12, audit 1 B2) : leitstandRechnen, la fonction
 * que l'écran du Leitstand appelle (Leitstand.jsx → LeitstandPremiumAnsicht), sur la même lecture (leitstandLesen) et la même
 * fenêtre de départ (zeitraumHotfix : « woche », le lundi « vorwoche » sous hotfix:anzeige_1214). Aucune copie du calcul : l'Ist prouvé (g.ist si des heures sont offen), l'offen, « geschätzt » et le
 * goulot choisi par le Soll (ketteMitSollEngpass, clé Q1) sont ceux du Leitstand. Les Fälle de la Lage ne servent qu'aux
 * Ausnahmen (q1Rechnen, ausnahmen) : la chaîne et le Soll n'en dépendent pas. Null si les semaines ne sont pas lues.
 */
const KETTE_CACHE = new WeakMap(); const KETTE_ZEIT = new WeakMap();   // une seule fois par lecture et par jour (ketteAus sert le Regelkreis, la fiche et les chantiers)
export function ketteAus(daten, heute, zeitraum) {
  if (!daten || typeof daten !== "object") return null;
  // ZEIT 1218 (planspiel:zeit_1218) : `zeitraum` = la position du Zeitregler (« w:N », q6/zeitraum.js) ; absent = la fenêtre de
  // départ du Leitstand, comme avant (AUS : jamais passé)
  if (zeitraum) { let m = KETTE_ZEIT.get(daten); if (!m || m.heute !== heute) { m = { heute, je: new Map() }; KETTE_ZEIT.set(daten, m); } if (!m.je.has(zeitraum)) m.je.set(zeitraum, ketteRechnenEinmal(daten, heute, zeitraum)); return m.je.get(zeitraum); }
  const c = KETTE_CACHE.get(daten); if (c && c.heute === heute) return c.v;
  const v = ketteRechnenEinmal(daten, heute); KETTE_CACHE.set(daten, { heute, v }); return v;
}
/**
 * HOTFIX 16.12 (Chefin : « Baustelle A / B / C » fictives) — les VRAIS projets de la semaine du Leitstand : la chaîne de ketteAus
 * (kette.projekte = ketteSumme(jeProjekt), le nom tel que le Leitstand l'écrit, LeitstandPremium.jsx « Verlust je Projekt »).
 * Au plus 3, les plus chargés (heures Beauftragt). null = pas lu (« nicht gemessen ») ; [] = aucun projet cette semaine.
 */
export function projekteDerWoche(daten, heute, zeitraum) {
  const v = ketteAus(daten, heute, zeitraum);   // ZEIT 1218 : la semaine du Zeitregler (AUS : jamais passé)
  if (!v || !v.kette || !Array.isArray(v.kette.projekte)) return null;
  const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  return v.kette.projekte.filter((p) => p && p.projekt && Array.isArray(p.glieder))
    .map((p) => ({ name: String(p.projekt), beauftragt: p.glieder[0] && p.glieder[0].gemessen ? zahl(p.glieder[0].stunden) : null,
      glieder: p.glieder.map((g) => (g.nr === 6 ? { nr: 6, gemessen: false, wirksam: null, verlust: null, lohn: true } : { nr: g.nr, gemessen: !!g.gemessen, wirksam: g.gemessen ? zahl(g.wirksam) : null, verlust: g.gemessen ? zahl(g.verlust) : null })) }))   // Lohn (6) : jamais un chiffre
    .sort((a, b) => (b.beauftragt || 0) - (a.beauftragt || 0)).slice(0, 3);   // garde:null-ok tri seulement (le plus chargé d'abord), jamais affiché
}
function ketteRechnenEinmal(daten, heute, zeitraum) {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  try {
    // la période de DÉPART du Leitstand (LeitstandPremium.jsx : zeitraumHotfix("woche", heute)) : le lundi, sous hotfix:anzeige_1214,
    // la dernière semaine close — sinon « woche ». ZEIT 1218 : la position du Zeitregler, telle que le Leitstand la passe.
    const zr = zeitraum || zeitraumHotfix("woche", heute);
    // hotfix:eine_quelle_1216 AN : LA source des chiffres (zahlenQuelle1216.wocheQuelle) — Ist prouvé (gliedZahl) et goulot
    // (engpassEinheitlich, règle nommée) ; rien n'est recalculé ici. AUS : leitstandRechnen comme le Leitstand, à l'octet d'hier.
    if (eineQuelleAn()) {
      const w = wocheQuelle(daten, [], heute, zr);
      if (!w || !w.modell) return null;
      const r = w.modell, e = w.engpass;
      const glieder = r.kette.glieder.map((g, i) => ({ ...g, istQuelle: w.glieder[i] ? w.glieder[i].ist : null }));
      return { ...r, kette: { ...r.kette, glieder, engpass: e ? e.nr : null, engpassRegel: e ? e.regel : null }, kw: kwText(r.fenster ? r.fenster.montag : null) || null };
    }
    const r = leitstandRechnen(daten, [], heute, zr);
    return r ? { ...r, kw: kwText(r.fenster ? r.fenster.montag : null) || null } : null;
  } catch { return null; }
}
/** L'aperçu de la Selbstständigkeit comme l'écran Regler le compte (hotfix:chiffres_regler_1215 : sans double compte ; AUS : tel quel). */
const selbstJetzt = (v) => { try { return chiffresReglerAn() ? vorschauOhneDoppel(v) : v; } catch { return v; } };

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

export function quellenFuer(q = {}, { heute = "", karte = null, versuche = [], profil = null, zeitraum } = {}) {
  const d = q.leitstand || null;
  const v = ketteAus(d, heute, zeitraum);   // ZEIT 1218 : la semaine du Zeitregler (AUS : undefined, la semaine de départ)
  let sollOptionen = {};
  try { sollOptionen = d ? q1SollOptionen(d, heute) || {} : {}; } catch { sollOptionen = {}; }
  const eskal = q.eskalation && !q.eskalation.fehler ? q.eskalation : null;
  const draehte = arr(q.draehte) || (q.draehte && arr(q.draehte.zeilen)) || null;
  // concept:ablaeufe_v2_1216 « an » : le catalogue v2-1216 à la place de la v2, pour tous les lecteurs ; AUS : la v2, à l'octet
  const v2An = ablaeufeV2An(karte);
  const KAT = verteilungFuer(katalog1217An(), v2An ? V2_1216 : V2);   // D1 1218 (planspiel:katalog_1217_1218) : le 1217 (700) ; AUS : la même référence qu'hier
  return {
    ablaeufe: { verteilung: KAT, schalter: q.schalter || null, dossiers: q.dossiers, modelle: q.modelle, profilNamen: DROLE_LABEL,
      meinZwilling: q.meinZwilling ? { profil, antwort: q.meinZwilling } : null, verteilungLesung: q.verteilungLesung || null },
    signale: { schalter: karte, verteilungStand: q.verteilung || null, katalogZeile, regelVon, zielFuer, ansichtenVon, rechtOderStandard, profilLabel: DROLE_LABEL, profilVerteilung: KAT, ereignisStarts: q.ereignisStarts || null,
      ...signalPlanFuer(karte) },   // la porte du jumeau (katalogTor) : SIGNALE sous concept:signale_v2_1216, sinon le plan d'hier — jamais undefined
    regelkreis: { schalter: karte, soll: q.soll || (d && d.soll) || null, ketteWoche: d && d.historie ? arr(d.historie.zeilen) : null, kette: v ? v.kette : null, ketteKw: v ? v.kw : null, bedingungen: BEDINGUNGEN, selbstJetzt, selbstSatz: vorschauSatz,
      selbst: q.selbst || null, selbstBereiche: SELBST_BEREICHE, fristenKatalog: (() => { try { return fristenKatalog(); } catch { return null; } })(), fristen: d ? arr(d.fristen) : null,
      eskalation: eskal, draehte, regeln: REGELN },
    // REPRISE 15.12 (H4 ④) : le lecteur O4 ne tire plus ces modules (ils tirent supabase) ; l'hôte, qui a le droit de lire, les lui donne
    wasWaere: { schalter: karte, code: { sollJeGliederVoll, anteileAusHistorie, GLIEDER, fristGefunden, SELBST_BEREICHE, SELBST_STUFEN, vorschauSatz, HEBEL, zieleDefinition }, leitstand: d, gemessen: v ? [...v.gemessen] : null, sollOptionen, regler: q.regler || null, fristen: d && arr(d.fristen) ? { fristen: d.fristen } : null, selbst: q.selbst || null,
      netzVerlauf: q.netzVerlauf || null, versuche: Array.isArray(versuche) ? versuche : [], messung: d && d.messung ? d.messung : null },
    fiche: { rechte1223: rechteInKarte(karte), katalog: q.katalog && Array.isArray(q.katalog.zeilen) ? q.katalog.zeilen : null, signalRegeln: REGEL_LISTE(), geschuetzt: ZWILLING_GESCHUETZT, dispoAllow: ansichtenAlle(),
      profilNamen: DROLE_LABEL, ablaufModelle: modelleFuerFiche(q, KAT), soll: q.soll ? { soll: (q.soll.soll || []).filter((z) => z && z.ziel !== "glied:6") } : null,
      // KORREKTUR 16.12 (INHALT) : la chaîne du Leitstand (ketteAus, même semaine et même source que le Regelkreis) — plus de kette:null
      kette: v && v.kette && Array.isArray(v.kette.glieder) ? v.kette : null,
      profilRegelkreise: PROFIL_REGELKREISE, hebel: HEBEL, startAnsicht: DROLE_START, kompassSchwerpunkt: KOMPASS_SCHWERPUNKT, woProfil: WO_PROFIL, vertretungVorschlag: VERTRETUNG_VORSCHLAG,
      vertretungGesetzt: vertretungAus(q.regler),
      // traeger (noms de personnes) : PAS passé — aucun nom dans le Planspiel (« Getragen von » reste dans l'app)
      schalterStand: karte ? Object.fromEntries(["zwilling:profil_regelkreis_1213", "zwilling:mein_zwilling_1205", "netz:cockpit_alle_1204"].map((k) => [k, kAn(karte, k)])) : null },
    // O8 (66ca2101fb) : plus de funktionAbteilung (décision REPRISE 15.12. : les pas hors v2 = « Wer die Funktion heute trägt »)
    laeuft: { autopilotRegel: AUTOPILOT_REGEL, liste: q.dossiers, modelle: Array.isArray(q.modelle) ? q.modelle : null, verteilung: KAT, glieder: GLIEDER, bedingungen: BEDINGUNGEN, stufen: SELBST_STUFEN,
      autopilot: (() => { try { return { an: autopilotAn("netz"), stufe: autopilotStufe("netz") }; } catch { return null; } })(),
      stufe5An: !!(karte && karte["zwilling:stufe5_1213"] === "an"), katalog: q.katalog || null,
      regelkreise: PROFIL_REGELKREISE, regelkreisNamen: { glieder: RK_GLIEDER, bedingungen: RK_BEDINGUNGEN },
      ansichten: { regelkreis: sicherAn(leitstandAn) || sicherAn(regelkreisAn), meinZwilling: sicherAn(raccord7An), cockpit: (() => { try { return !rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) && cockpitAlleHier(profil); } catch { return null; } })(),
        maZwilling: karte ? kAn(karte, "ma:zwilling_einfach_1213") && kAn(karte, "ma:mein_zwilling_sichtbar_1214") : null, maErweitert: karte ? kAn(karte, "zwilling:ma_erweitert_1208") : null } },
    // O9 Geschichten (Zusehen) : toutes facultatives
    geschichten: { schalter: karte, verteilung: KAT, modelle: Array.isArray(q.modelle) ? q.modelle : null, verteilungStand: q.verteilung || null, regelVon, zielFuer, ansichtenVon, rechtOderStandard,
      drahtQuelleText, draehte, selbst: q.selbst || null, regler: q.regler || null, glieder: GLIEDER, bedingungen: BEDINGUNGEN, ketten: KATALOG_KETTEN, ketteWorte: SCHRITT_WORT, ketteTitel: AUFGABEN_KETTE_TEXT, profilNamen: DROLE_LABEL },
  };
}

export { readFromKarte };
