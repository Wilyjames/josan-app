// ============================================================
//  V2 · L7 AUTONOMIE · zulaessigkeit.js (T-D, 16.12.2026) — CONTRÔLE D'ADMISSIBILITÉ D'UN GESTE, EN LECTURE SEULE.
//  Concept §14.5–14.6 (ordre de vérification 1–6), recettes R59, R56, R33.
//  Ce module NE FAIT RIEN : aucune exécution, aucun appel de geste, aucune écriture, aucune lecture réseau. Il reçoit ce
//  que les lecteurs ont déjà lu (la carte des clés, les réglages Selbstständigkeit, le droit, l'opposition…) et dit si le
//  geste POURRAIT partir, et pourquoi pas (liste ORDONNÉE des blocages, points 1 à 6 du §14.6).
//  Sources reproduites (sans les importer : elles tirent la carte / supabase) — un banc vérifie l'égalité :
//   · src/lib/autopilot/autopilot.js:11-13 (clé maîtresse, huit domaines, autopilot:<code>_1214), :27 (netz = maîtresse
//     seule), :37 AUTOPILOT_REGEL (≤ 2 propose · 3 après un Ja · ≥ 4 seul) ;
//   · lib/vernetzung/lauf.js wirkungAn (LOT 3 : ln par la vernetzung, clés concept:vernetzung_1217 + ausfuehrer + wirkung_ln) ;
//   · migration 20261214120200:175-186 (autopilot_bereich, autopilot_stufe : bereich, sinon global, sinon 2) — LUE, intouchée ;
//   · migration 20261214120400:17-23 (autopilot_darf : maîtresse ET domaine « an » ET niveau ≥ nötig) — LUE, intouchée ;
//   · zwillingRegler/selbst/selbst.js:20-25 (bereiche, « Lohn: immer Stufe 1 »), stufe5/stand.js:9 (zwilling:stufe5_1213) ;
//   · migration 20261214160200:1-11 (Lexoffice JAMAIS automatique, à tout niveau, annonce/72 h/réactivation sans valeur) ;
//   · autopilotPlanung/tauschAuto.js:21 TAUSCH_AUTO_FREIGEGEBEN = false (échange : accepté ≠ inscrit) ;
//   · docs/autopilot/INTERFACE-1214.md:94-99 (client / irréversible : annonce + 24 Std. d'opposition sans « Nein ») ;
//   · migration 20261201001000:31-41 (échelle interne du Netz 0–3, garde-fous ramenés à 1).
//  PAIE : jamais lue. Un geste de paie rend « Lohn: immer Stufe 1, menschlich » sans rien lire d'autre.
//  PUR.
// ============================================================

import { EMPFAENGER_SCHLUESSEL, empfaengerNoetig, empfaengerPruefen } from "./empfaenger1220.js";   // concept:v2_empfaenger_pruefung_1220 (AUS : rien)

export const MEISTER = "zwilling:autopilot_1214";
export const DOMAENEN = Object.freeze(["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]);
export const EIGENE_BEREICHE = Object.freeze(["zentral", "projekte"]);   // pas de clé de domaine : leur propre réglage
export const domaeneSchluessel = (d) => `autopilot:${d}_1214`;
// LOT 3 V2-SELBST (18.12) : les pas LN partent par la VERNETZUNG (B55), pas par autopilot:ln_1214 (aucun exécuteur ne la lit,
// la prod ne l'a pas). Pour ces domaines, ③ lit les clés de la vernetzung, recopiées de src/lib/vernetzung/lauf.js `wirkungAn`
// (maîtresse concept:vernetzung_1217 + exécuteurs vernetzung:ausfuehrer_1217 + vernetzung:wirkung_<d>_1217) — banc de concordance.
export const VERNETZUNG_DOMAENEN = Object.freeze(["ln"]);
export const VERNETZUNG_MEISTER = "concept:vernetzung_1217";
export const VERNETZUNG_AUSFUEHRER = "vernetzung:ausfuehrer_1217";
export const vernetzungSchluessel = (d) => `vernetzung:wirkung_${d}_1217`;
export const REGEL = Object.freeze({ VORSCHLAG: 2, NACH_JA: 3, ALLEIN: 4 });
export const STUFE5_SCHLUESSEL = "zwilling:stufe5_1213";
/** autopilot_bereich (migration 20261214120200:175) : domaine → bereich de la page Selbstständigkeit. */
export const BEREICH = Object.freeze({ netz: "ablaeufe", plan: "planung", terrain: "terrain", ln: "leistung", geld: "geld", res: "ressourcen", verw: "konformitaet", komm: "kommunikation", zentral: "zentral", projekte: "projekte" });
// 120200 : coalesce(…, 2). AUTO-MAX (20261217202100, décision de la Chefin du 17.12 « tout au maximum sauf la paie ») :
// Projekte n'a plus de départ fixe à 2 — comme le serveur (zwilling_selbst_stufe_mit : ligne, sinon Bereich, sinon global,
// sinon 2 ; plafond par ligne), Projekte suit son Bereich puis le réglage « für alle Bereiche ».
// A14 (audit DOSSIER 14-40/14-50, 19.12) : clé concept:v2_projekte_deckel_1219 AN → Projekte plafonné à 2, quel que soit le
// réglage (Bereich ou « für alle Bereiche ») — comme le client (lib/vernetzung/wirkung/projekte.js PROJEKTE_DECKEL), niveau4.js
// (Projekte « bei dir ») et la migration 20261218600000_projekte_deckel. Les projets ne deviennent JAMAIS automatiques. AUS : inchangé.
export const STANDARD_STUFE = Object.freeze({ _sonst: 2 });
// C2-PS-EING paquet 2 (21.12, « automatique jusqu'au niveau 4 ») : clé AN → le niveau d'un Bereich jamais réglé est 4 (serveur :
//  besoin SQL compte2/besoins/ps-eingestellt-p2, coalesce(…, 4)). AUS : STANDARD_STUFE à l'octet.
export const REAL_STANDARD_SCHLUESSEL = "planspiel:eingestellt_real_1221";
export const STANDARD_STUFE_REAL = Object.freeze({ _sonst: 4 });
export const PROJEKTE_DECKEL_SCHLUESSEL = "concept:v2_projekte_deckel_1219";
export const PROJEKTE_HOECHST = 2;   // recopié de lib/vernetzung/wirkung/projekte.js PROJEKTE_DECKEL (banc de concordance)
export const PROJEKTE_DECKEL_TEXT = "Projekte: höchstens Stufe 2 auf Wunsch des Chefs, der Zwilling legt nur einen Entwurf vor";
export const EINSPRUCH_STUNDEN = 24;
export const LOHN_SATZ = "Lohn: immer Stufe 1, menschlich";
// fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-2, ordre du Chef 21.12) : AN → plus aucun plafond par geste (Lohn, Lexoffice,
// Tausch eintragen, Projekte, geste nouveau) : chaque geste suit son Bereich, sinon « für alle Bereiche ». AUS : inchangé à l'octet.
const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";

const LOHN = /(^|[:_\s-])(lohn|paie|gehalt|lohnsatz|lohnsaetze|abrechnung_lohn)([:_\s-]|$)|^lohn/i;
const LEXOFFICE = /lexoffice/i;
const TAUSCH_EINTRAGEN = /^plan:tausch_(eintragen|anwenden|umsetzen)$/;

const PUNKT_TEXT = Object.freeze({
  1: "Geste und eigene Schutzregel", 2: "Recht und Umfang", 3: "Schalter", 4: "Stufe und Quellen", 5: "Zustimmung und Widerspruch", 6: "Antwort des Moduls",
});

const b = (punkt, code, text, quelle) => ({ punkt, code, text, quelle });
const istIso = (v) => typeof v === "string" && Number.isFinite(Date.parse(v));

/** Le contrat commun des domaines (concept §14.6) : 1–2 Vorschlag, 3 nach Ja, 4–5 allein. */
export function vertragsModus(stufe) {
  if (!Number.isInteger(stufe)) return null;
  return stufe <= REGEL.VORSCHLAG ? "vorschlag" : stufe === REGEL.NACH_JA ? "nach_ja" : "allein";
}

/**
 * Le niveau EFFECTIF d'un domaine et son ORIGINE.
 * seite : réglages de la page Selbstständigkeit { [bereich|global]: 1..5 } (zwilling_selbststaendigkeit_lesen) ou null (nicht gelesen).
 * stufe5Verfuegbar : true seulement si zwilling:stufe5_1213 est « an » ET la ligne a un seuil réglable (120200 ③).
 * → { wert|null, herkunft, skala, modus, gedeckelt?, text }
 */
export function effektiveStufe(domaene, seite, { stufe5Verfuegbar = false, projekteDeckel = false, realStandard = false, ohneDeckel = false } = {}) {
  const bereich = BEREICH[domaene] || (ohneDeckel === true && domaene ? String(domaene) : undefined);
  if (!bereich) return { wert: null, herkunft: "unbekannt", skala: null, modus: null, text: "Bereich unbekannt" };
  if (!seite || typeof seite !== "object") return { wert: null, herkunft: "nicht gelesen", skala: "Selbstständigkeit 1–5", modus: null, text: "Stufe nicht gelesen" };
  const ok = (n) => Number.isInteger(n) && n >= 1 && n <= 5;
  let wert, herkunft;
  if (ok(seite[bereich])) { wert = seite[bereich]; herkunft = `Selbstständigkeit · Bereich ${bereich}`; }
  else if (ok(seite.global)) { wert = seite.global; herkunft = "Selbstständigkeit · für alle Bereiche"; }
  else if (realStandard === true) { wert = STANDARD_STUFE_REAL[bereich] || STANDARD_STUFE_REAL._sonst; herkunft = "Standard"; }   // paquet 2 (clé AN)
  else { wert = STANDARD_STUFE[bereich] || STANDARD_STUFE._sonst; herkunft = "Grundeinstellung (nicht eingestellt)"; }
  let gedeckelt = false;
  if (wert === 5 && stufe5Verfuegbar !== true) { wert = 4; gedeckelt = true; }   // le niveau 5 indisponible ne se force pas
  const projekteGedeckelt = projekteDeckel === true && domaene === "projekte" && wert > PROJEKTE_HOECHST;   // A14 (clé AN seulement)
  if (projekteGedeckelt) wert = PROJEKTE_HOECHST;
  const skala = domaene === "netz" ? "Selbstständigkeit 1–5 · der Netz-Motor hat zusätzlich eine eigene Skala 0–3 je Schritt" : "Selbstständigkeit 1–5";
  const modus = vertragsModus(wert);
  const modusText = { vorschlag: "schlägt vor", nach_ja: "nach deinem Ja", allein: "allein, du kannst widersprechen" }[modus];
  const r = { wert, herkunft, skala, modus, gedeckelt, text: `Stufe ${wert} (${modusText}) · ${herkunft}${gedeckelt ? " · Stufe 5 nicht verfügbar, auf 4 begrenzt" : ""}` };
  return projekteGedeckelt ? { ...r, projekteGedeckelt: true, text: `${r.text} · ${PROJEKTE_DECKEL_TEXT}` } : r;
}

/**
 * LE CONTRÔLE. geste : { id, domaene, noetig (3|4|5, défaut 4), kunde?, unumkehrbar?, version? }
 * lage : {
 *   karte: { [schluessel]: "an"|… } | null,                 // null = carte non lue
 *   seite: { [bereich|global]: 1..5 } | null,               // réglages Selbstständigkeit
 *   stufe5Verfuegbar: boolean,
 *   recht: { verantwortlich: bool|null, ausfuehrend: bool|null, delegationBis?: ISO, versionAktuell?: string },
 *   zustimmung: { ja: bool, version?: string } | null,      // le « Ja » valable pour CETTE version (niveau 3)
 *   widerspruch: { angekuendigtAm?: ISO, fristStunden?: n, eingegangen?: bool } | null,
 *   quellen: { [name]: "gelesen"|"nicht gelesen" },
 *   jetzt: ISO,
 *   alteAnkuendigung?: { am: ISO }, schluesselReaktiviert?: bool   // traces d'hier : n'ont AUCUNE valeur d'accord
 * }
 * → { geste, koennte: boolean, ausgefuehrt: false, stufe, blockaden: [{ punkt, code, text, quelle }], hinweise, text }
 */
export function gesteZulaessig(geste = {}, lage = {}) {
  const g = geste && typeof geste === "object" ? geste : {};
  const id = String(g.id || "").trim();
  const domaene = String(g.domaene || "").trim();
  const ohneDeckel = !!(lage && lage.karte && typeof lage.karte === "object" && lage.karte[OHNE_DECKEL_SCHLUESSEL] === "an");
  // PAIE — avant toute lecture : rien d'autre n'est regardé (sauf clé fix:autonomie_ohne_deckel_1221 AN)
  if (!ohneDeckel && (domaene === "lohn" || LOHN.test(id))) {
    return { geste: id || "lohn", koennte: false, ausgefuehrt: false, lohn: true, stufe: { wert: 1, herkunft: "fest", skala: null, modus: "vorschlag", text: LOHN_SATZ },
      blockaden: [b(1, "lohn_menschlich", LOHN_SATZ, "selbst/selbst.js:20 · autopilot.js:7")], hinweise: [], text: LOHN_SATZ };
  }
  const L = lage && typeof lage === "object" ? lage : {};
  const noetig = [3, 4, 5].includes(g.noetig) ? g.noetig : REGEL.ALLEIN;
  const blockaden = [], hinweise = [];

  // ① le geste exact et ses protections propres (elles priment sur la catégorie)
  const bekannt = DOMAENEN.includes(domaene) || EIGENE_BEREICHE.includes(domaene) || (ohneDeckel && !!domaene);
  if (!id || !bekannt) blockaden.push(b(1, "geste_unbekannt", "Diese Aktion ist keinem Bereich zugeordnet — sie läuft nicht von allein", "autopilot.js:24"));
  if (!ohneDeckel && LEXOFFICE.test(id)) {
    blockaden.push(b(1, "lexoffice_nie_automatisch", "Lexoffice: immer erst prüfen und von Hand senden — auf jeder Stufe", "Migration 20261214160200"));
    if (L.alteAnkuendigung) hinweise.push("Eine alte Ankündigung (auch älter als 72 Std.) gilt nicht als Zustimmung");
    if (L.schluesselReaktiviert) hinweise.push("Ein wieder eingeschalteter Schalter gilt nicht als Zustimmung");
  }
  if (!ohneDeckel && TAUSCH_EINTRAGEN.test(id)) blockaden.push(b(1, "tausch_nicht_automatisch", "Tausch: angenommen · noch einzutragen — das Eintragen bleibt bei der Einsatzleitung", "autopilotPlanung/tauschAuto.js:21"));

  // ② droit du responsable et de l'exécutant, délégation, version
  const r = L.recht || null;
  if (!r) blockaden.push(b(2, "recht_nicht_gelesen", "Recht nicht gelesen", "recht"));
  else {
    if (r.verantwortlich !== true) blockaden.push(b(2, r.verantwortlich === false ? "recht_fehlt_verantwortlich" : "recht_nicht_gelesen", r.verantwortlich === false ? "Der Verantwortliche hat dafür kein Recht" : "Recht des Verantwortlichen nicht gelesen", "recht"));
    if (r.ausfuehrend !== true) blockaden.push(b(2, r.ausfuehrend === false ? "recht_fehlt_ausfuehrend" : "recht_nicht_gelesen", r.ausfuehrend === false ? "Wer ausführt, hat dafür kein Recht" : "Recht der Ausführung nicht gelesen", "recht"));
    if (r.delegationBis && istIso(L.jetzt) && Date.parse(r.delegationBis) <= Date.parse(L.jetzt)) blockaden.push(b(2, "vertretung_abgelaufen", "Die Vertretung ist abgelaufen", "recht.delegationBis"));
    if (g.version && r.versionAktuell && String(g.version) !== String(r.versionAktuell)) blockaden.push(b(2, "version_veraltet", "Die Anfrage gilt für eine ältere Fassung", "recht.versionAktuell"));
  }

  // ③ les clés : maîtresse, puis domaine (netz : maîtresse seule ; zentral / projekte : leur propre réglage)
  const k = L.karte && typeof L.karte === "object" ? L.karte : null;
  if (!k) blockaden.push(b(3, "karte_nicht_gelesen", "Schalter nicht gelesen", "app_config read_from"));
  else {
    if (VERNETZUNG_DOMAENEN.includes(domaene)) {   // LOT 3 : la vernetzung, seule voie de ces pas (B55)
      for (const [sk, code, was] of [[VERNETZUNG_MEISTER, "vernetzung_meister_aus", "Hauptschalter der Vernetzung"], [VERNETZUNG_AUSFUEHRER, "vernetzung_ausfuehrer_aus", "Ausführer der Vernetzung"], [vernetzungSchluessel(domaene), "vernetzung_aus", "Vernetzung des Bereichs"]])
        if (k[sk] !== "an") blockaden.push(b(3, code, `${was} ${sk} ist aus`, "lib/vernetzung/lauf.js wirkungAn"));
    } else {
      if (k[MEISTER] !== "an") blockaden.push(b(3, "meister_aus", `Hauptschalter ${MEISTER} ist aus`, "autopilot.js:11"));
      if (DOMAENEN.includes(domaene) && domaene !== "netz" && k[domaeneSchluessel(domaene)] !== "an") blockaden.push(b(3, "domaene_aus", `Bereichsschalter ${domaeneSchluessel(domaene)} ist aus`, "autopilot.js:13"));
    }
  }

  // ②bis (concept:v2_empfaenger_pruefung_1220, C3 20.12, concept 14.5 Terrain) : le destinataire réel et son remplaçant, AVANT
  // l'exécution. Clé AUS : rien. Il n'ajoute qu'un blocage (point 2) ou un hinweis, jamais il n'en retire.
  if (k && k[EMPFAENGER_SCHLUESSEL] === "an" && empfaengerNoetig({ domaene, op: g })) {
    const e = empfaengerPruefen(g.empfaenger);
    if (!e.ok) blockaden.push(b(2, e.code, e.text, "empfaenger"));
    else if (e.an === "vertretung") hinweise.push(e.text);
  }

  // ④ niveau effectif + origine, niveau 5, sources
  const stufe = bekannt ? effektiveStufe(domaene, L.seite, { stufe5Verfuegbar: L.stufe5Verfuegbar === true, projekteDeckel: !ohneDeckel && !!k && k[PROJEKTE_DECKEL_SCHLUESSEL] === "an", realStandard: !!k && k[REAL_STANDARD_SCHLUESSEL] === "an", ohneDeckel }) : { wert: null, herkunft: "unbekannt", modus: null, text: "Stufe unbekannt" };
  if (bekannt) {
    if (stufe.wert == null) blockaden.push(b(4, "stufe_nicht_gelesen", "Stufe nicht gelesen", "zwilling_selbststaendigkeit_lesen"));
    else {
      if (noetig === 5 && L.stufe5Verfuegbar !== true) blockaden.push(b(4, "stufe5_nicht_verfuegbar", "Stufe 5 ist nicht verfügbar und lässt sich nicht erzwingen", `${STUFE5_SCHLUESSEL} · stufe5/stand.js:9`));
      if (stufe.wert <= REGEL.VORSCHLAG) blockaden.push(b(4, "stufe_zu_niedrig", `Stufe ${stufe.wert}: der Zwilling schlägt nur vor`, stufe.herkunft));
      else if (noetig === 5 && L.stufe5Verfuegbar === true && stufe.wert < 5) blockaden.push(b(4, "stufe_zu_niedrig", `Stufe ${stufe.wert} reicht nicht (nötig: 5)`, stufe.herkunft));
    }
  }
  const quellen = L.quellen && typeof L.quellen === "object" ? L.quellen : {};
  for (const [name, z] of Object.entries(quellen)) if (z !== "gelesen") blockaden.push(b(4, "quelle_nicht_gelesen", `Quelle nicht gelesen: ${name}`, name));

  // ⑤ accord, délai d'opposition, opposition reçue
  const w = L.widerspruch || null;
  if (w && w.eingegangen === true) blockaden.push(b(5, "widerspruch_eingegangen", "Es liegt ein Widerspruch vor", "widerspruch"));
  const braucheJa = bekannt && stufe.wert != null && stufe.wert > REGEL.VORSCHLAG && (noetig === REGEL.NACH_JA || stufe.wert === REGEL.NACH_JA);   // niveau 3 : préparer, attendre un Ja
  if (braucheJa) {
    const z = L.zustimmung || null;
    if (!z || z.ja !== true) blockaden.push(b(5, "ja_fehlt", "Es fehlt dein Ja für diese Fassung", "zustimmung"));
    else if (g.version && z.version && String(z.version) !== String(g.version)) blockaden.push(b(5, "ja_alte_fassung", "Dein Ja gilt für eine ältere Fassung", "zustimmung.version"));
  }
  if (g.kunde === true || g.unumkehrbar === true) {
    const std = Number.isFinite(w && w.fristStunden) ? w.fristStunden : EINSPRUCH_STUNDEN;
    if (!w || !istIso(w.angekuendigtAm)) blockaden.push(b(5, "ankuendigung_fehlt", `Kunde oder nicht umkehrbar: erst ankündigen, dann ${std} Std. Widerspruchsfrist`, "INTERFACE-1214.md:96"));
    else if (!istIso(L.jetzt) || Date.parse(L.jetzt) < Date.parse(w.angekuendigtAm) + std * 3600000) blockaden.push(b(5, "frist_laeuft", `Widerspruchsfrist von ${std} Std. läuft noch`, "INTERFACE-1214.md:99"));
  }

  // ⑥ après un départ : relire la réponse du module (information, jamais un départ ici)
  hinweise.push("Lesemodus: es wird nichts gestartet. Nach einem Start würde die Antwort des Moduls neu gelesen.");

  blockaden.sort((x, y) => x.punkt - y.punkt);
  const koennte = blockaden.length === 0;
  const text = koennte ? `Könnte von allein laufen · ${stufe.text}` : `Läuft nicht von allein · ${blockaden[0].text}${blockaden.length > 1 ? ` · ${blockaden.length - 1} weitere ${blockaden.length === 2 ? "Grund" : "Gründe"}` : ""}`;
  return { geste: id, domaene, noetig, koennte, ausgefuehrt: false, stufe, blockaden, punkte: k && k["fix:v2_sprache_1219"] === "an" ? Object.freeze({ ...PUNKT_TEXT, 1: "Schritt und eigene Schutzregel" }) : PUNKT_TEXT, hinweise, text };   // fix:v2_sprache_1219 (E-L4 ; AUS : à l'octet)
}
