// ============================================================
//  TAGESBERICHT · NETZ — « VERBINDUNGEN (STUFE) » : la vue PURE des décisions de la GF sur les liens proposés
//  (M9, 30.11 ; serveur 20261128900200_netz_draht_entscheidungen.sql ; écran : components/NetzVerbindungen.jsx,
//  monté DANS « Vorschläge des Netzes », Leitung seule).
//
//  UNE SEULE SOURCE : les liens vivent dans le code (src/lib/zwilling/drahtVorschlaege.js) ; le serveur ne garde que la
//  décision (ja / nein / offen) et le niveau (0 Aus, 1 Vorschlagen). Cette vue FUSIONNE les deux, dans l'ordre du catalogue.
//
//  LE PLAFOND d'un lien (la règle du catalogue, celle de verdrahtungKern.stufeVon) : le plus bas des garde-fous SCHUTZ de
//  ses marques (paie → 0, geld / kunde / unumkehrbar → 1, person → 2), une règle de paie (istLohnRegel) comptant pour
//  « paie », puis STUFE_FREIGEGEBEN (1). Une source que la propriétaire a mise HORS DE L'APP (FEHLENDE_SIGNALE
//  `ausserhalb`) ne sonne jamais : plafond 0. Plafond 0 → AUCUN bouton « Ja », seulement la raison (« Lohn: bleibt aus »).
//  Les gestes (M3, 30.11) : « Ja » (ja, 1) si le plafond le permet ; « Nein » (nein, 0) ; « Zurücknehmen » (offen, 0)
//  quand une décision existe — l'inverse est toujours là. Version : null sans ligne, sinon celle lue.
//  Aucun geste ne dépasse le plafond ni 1 : verbindungArgs rend null, le dépôt refuse, la RPC refuse (22023).
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Aucun nom de personne.
// ============================================================
import { NACH_D1, FEHLENDE_SIGNALE, DRAHT_QE_1202, DRAHT_T45_1204, drahtKatalog } from "../../lib/zwilling/drahtVorschlaege.js";
import { DRAHT_T15_1204, drahtKatalogT15 } from "../../lib/zwilling/drahtT15.js";   // M10-A16b (04.12) intégration 6, lot T15 : le lien S103 sous sa clé (hier : —)   // M9 (02.12) : drahtKatalog selon netz:draht_qe_1202 (hier : DRAHT_VORSCHLAEGE)
import { DRAHT_T15BIS_1204, drahtKatalogT15bis } from "../../lib/zwilling/drahtT15bis.js";
import { drahtKatalogLnOffenbach } from "../../lib/zwilling/drahtLnOffenbach1208.js"; import { drahtKatalogResPsa } from "../../lib/zwilling/drahtResPsa1214.js"; /* AUTO-RES (14.12) : S110 sous zwilling:autopilot_1214 + autopilot:res_1214 (hier : —) */ import { drahtKatalogNkVerw, nkVerwSchalter } from "../../lib/zwilling/drahtNkVerw1214.js"; import { schalterAn as nkKarteAn } from "../../lib/schalterKarte.js";   // M3-LN (08.12) : R39 + S109 sous ln:offenbach_signal_1208 (hier : —)   // M40-P8 (06.12) lot T15-bis : les liens S104–S108 sous netz:signale_server_plan_1204 (hier : —)
import { SCHUTZ, STUFE, STUFE_FREIGEGEBEN } from "../../lib/zwilling/verdrahtungKern.js";
import { istLohnRegel } from "./vorrat.js";
import { KONFLIKT_CODE, OHNE_NETZ_TEXT } from "./repository.js";
import { drahtQuelleText, wennText, netzDrahtQeAn, netzT45Schalter, netzT15Schalter, netzT15bisSchalter, netzLnOffenbachSchalter, netzResPsaSchalter } from "./netzVorschlaege.js";   // M10 (04.12) : + les clés des liens S100–S102   // M40-P8 (06.12) : + la clé de S104–S108

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les groupes du catalogue (ses sections A à E), par la lettre de l'id. */
export const VERBINDUNG_GRUPPEN = Object.freeze([
  Object.freeze({ key: "S", titel: "Ein Fakt startet einen Ablauf" }),
  Object.freeze({ key: "U", titel: "Ein Schritt öffnet einen Unter-Ablauf" }),
  Object.freeze({ key: "F", titel: "Das Ende eines Ablaufs startet den nächsten" }),
  Object.freeze({ key: "R", titel: "Ein Fakt meldet einen Schritt" }),
  Object.freeze({ key: "B", titel: "Ein Fakt beendet einen Ablauf" }),
]);
/** Les garde-fous en mots (le texte de la raison). */
export const SCHUTZ_TEXT = Object.freeze({ paie: "Lohn", person: "Person", geld: "Geld", kunde: "Kunde", unumkehrbar: "nicht umkehrbar" });
/** Le plus haut niveau qu'un geste de cet écran peut écrire (la CHECK de la table : 0–1). */
export const VERBINDUNG_STUFE_MAX = Math.min(STUFE_FREIGEGEBEN, STUFE.VORSCHLAGEN);

export const VERBINDUNG_TEXT = Object.freeze({
  kein_recht: "Nur die Geschäftsführung entscheidet über Verbindungen.",
  konflikt: "Ein anderes Gerät war schneller — die Verbindungen wurden neu geladen.",
  ungueltig: "Angabe ungültig — bitte neu laden.",
  unbekannt: "Diese Entscheidung gibt es so nicht mehr — die Verbindungen wurden neu geladen.",   // G2 (vague 4) : 22023 « Verbindung unbekannt » (une version sans ligne)
  nicht_gespeichert: "Entscheidung nicht gespeichert — bitte erneut versuchen.",
  ja: "Vorschlagen erlaubt.",
  nein: "ausgeschaltet.",
  zuruecknehmen: "Entscheidung zurückgenommen — wieder offen.",
});

const AUSSERHALB = new Map(FEHLENDE_SIGNALE.filter((f) => f && txt(f.ausserhalb)).map((f) => [f.von, txt(f.ausserhalb)]));

/** Le plafond d'UN lien du catalogue. → { max: 0 | 1, grenzeText, gruende: string[] } */
export function verbindungObergrenze(draht) {
  const d = draht || {};
  const von = txt(d.von);
  const schutz = new Set((Array.isArray(d.schutz) ? d.schutz : []).map(txt));
  if (von.startsWith("regel:") && istLohnRegel(von.slice(6))) schutz.add("paie");   // comme verdrahtungKern (regelPaie)
  let max = VERBINDUNG_STUFE_MAX; const gruende = []; let grenzeText = "";
  for (const s of schutz) {
    if (!(s in SCHUTZ)) continue;
    if (SCHUTZ[s] < max) { max = SCHUTZ[s]; gruende.push(`schutz:${s}`); }
  }
  const aussen = AUSSERHALB.get(von);
  if (aussen) { max = STUFE.AUS; gruende.push("ausserhalb"); }
  max = Math.max(STUFE.AUS, Math.min(max, VERBINDUNG_STUFE_MAX));
  const nullGrund = [...schutz].find((s) => s in SCHUTZ && SCHUTZ[s] === STUFE.AUS);
  if (max === STUFE.AUS) {
    grenzeText = nullGrund ? `${SCHUTZ_TEXT[nullGrund] || nullGrund}: bleibt aus`
      : `Außerhalb der App: bleibt aus${aussen ? ` (${aussen.replace(/\s*\([^)]*\)\s*$/, "")})` : ""}`;
  } else {
    const eng = [...schutz].filter((s) => s in SCHUTZ && SCHUTZ[s] <= VERBINDUNG_STUFE_MAX).map((s) => SCHUTZ_TEXT[s] || s);
    if (eng.length) grenzeText = `${eng.join(", ")}: höchstens Vorschlagen`;
  }
  return Object.freeze({ max, grenzeText, gruende: Object.freeze(gruende) });
}

/** Le nom d'un Ablauf : celui du modèle s'il est là, sinon l'id lisible. */
function ablaufName(id, modelle) {
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === id);
  return (m && txt(m.name)) || txt(id).replace(/_/g, " ");
}
/** Le titre lisible d'un lien : « Quelle → Wirkung Ziel ». Des textes, jamais un lien. */
export function verbindungTitel(draht, { modelle = [] } = {}) {
  const d = draht || {};
  const von = txt(d.von); const i = von.indexOf(":");
  const sorte = i < 0 ? von : von.slice(0, i); const typ = i < 0 ? "" : von.slice(i + 1);
  let quelle;
  if (sorte === "ende") quelle = `Ende von ${ablaufName(typ, modelle)}`;
  else if (sorte === "schritt") { const [a, nr] = typ.split("#"); quelle = `Schritt ${nr || "?"} von ${ablaufName(a, modelle)}`; }
  else quelle = drahtQuelleText(von);
  const [ziel, nr] = txt(d.nach).split("#");
  const wirkung = d.wirkung === "meldet" ? `meldet Schritt ${nr || "?"} von ${ablaufName(ziel, modelle)}`
    : d.wirkung === "beendet" ? `beendet ${ablaufName(ziel, modelle)}` : `startet ${ablaufName(ziel, modelle)}`;
  return `${quelle} → ${wirkung}`;
}

const zeileGueltig = (z) => z && typeof z === "object" && /^[A-Z][0-9]{2,3}$/.test(txt(z.draht_id));
const version = (v) => (Number.isInteger(Number(v)) && Number(v) >= 1 && v !== null && v !== "" ? Number(v) : null);

/** UN lien fusionné avec sa ligne serveur (ou sans ligne : « offen »). */
export function verbindungEintrag(draht, zeile = null, { modelle = [] } = {}) {
  const d = draht || {};
  const z = zeileGueltig(zeile) && txt(zeile.draht_id) === txt(d.id) ? zeile : null;
  const grenze = verbindungObergrenze(d);
  const entscheidung = z && ["ja", "nein", "offen"].includes(txt(z.entscheidung)) ? txt(z.entscheidung) : "offen";
  const stufeRoh = z && Number.isInteger(Number(z.stufe)) ? Number(z.stufe) : null;
  const stufe = entscheidung === "ja" ? Math.max(STUFE.AUS, Math.min(stufeRoh ?? STUFE.AUS, grenze.max)) : STUFE.AUS;   // le niveau EFFECTIF
  const stand = entscheidung === "offen" ? "offen" : stufe >= STUFE.VORSCHLAGEN ? "an" : "aus";
  const standText = stand === "offen" ? "Offen — noch nicht entschieden"
    : stand === "an" ? "Vorschlagen erlaubt"
      : entscheidung === "nein" ? "Ausgeschaltet" : "Aus";
  const istErlaubt = entscheidung === "ja" && stufeRoh === STUFE.VORSCHLAGEN;
  const istAus = entscheidung === "nein" && stufeRoh === STUFE.AUS;
  const entschieden = !!z && entscheidung !== "offen";
  return Object.freeze({
    id: txt(d.id), gruppe: txt(d.id).charAt(0), von: txt(d.von), nach: txt(d.nach), wirkung: txt(d.wirkung) || "startet",
    titel: verbindungTitel(d, { modelle }), wenn: wennText(d.wenn), neu: NACH_D1.includes(txt(d.id)) || QE_IDS.has(txt(d.id)) || T45_IDS.has(txt(d.id)) || T15_IDS.has(txt(d.id)) || T15BIS_IDS.has(txt(d.id)),
    entscheidung, stufe, stand, standText, version: z ? version(z.version) : null, geaendertAm: z ? txt(z.geaendert_am) || null : null,
    maxStufe: grenze.max, grenzeText: grenze.grenzeText, gruende: grenze.gruende,
    kannJa: grenze.max >= STUFE.VORSCHLAGEN && !istErlaubt,
    kannNein: !istAus,
    kannZuruecknehmen: entschieden,
  });
}

/**
 * Le catalogue fusionné avec les lignes du serveur. `zeilen` : le rendu de tagesbericht_draehte_lesen (un tableau).
 * → { gruppen: [{ key, titel, eintraege, zahlen: { alle, an, offen, aus } }], eintraege, verwaist: string[] }
 */
export function verbindungenSicht(zeilen, { modelle = [], katalog = drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(drahtKatalogT15bis(drahtKatalogT15(drahtKatalog(netzDrahtQeAn(), netzT45Schalter()), netzT15Schalter()), netzT15bisSchalter()), netzLnOffenbachSchalter()), nkVerwSchalter((k) => nkKarteAn(k) === true)), netzResPsaSchalter()) } = {}) {   // M3-LN (08.12) : + R39, S109 à la fin, clé ln:offenbach_signal_1208 AN seulement ; AUS : le même objet   // M40-P8 (06.12) lot T15-bis : + S104–S108 à la fin, clé AN seulement ; AUS : le même objet
    // M10-A16b lot T15 : + S103 à la fin, clé AN seulement ; AUS : le même objet (hier : drahtKatalog(…) seul)   // M9 (02.12) : + liens QE clé AN (hier : katalog = DRAHT_VORSCHLAEGE) ; M10 (04.12) : + S100–S102, chacun sous sa clé
  const nachId = new Map((Array.isArray(zeilen) ? zeilen : []).filter(zeileGueltig).map((z) => [txt(z.draht_id), z]));
  const eintraege = (Array.isArray(katalog) ? katalog : []).filter((d) => d && txt(d.id))
    .map((d) => verbindungEintrag(d, nachId.get(txt(d.id)) || null, { modelle }));
  const ids = new Set(eintraege.map((e) => e.id));
  const gruppen = VERBINDUNG_GRUPPEN.map((g) => {
    const liste = eintraege.filter((e) => e.gruppe === g.key);
    const zahl = (s) => liste.filter((e) => e.stand === s).length;
    return Object.freeze({ key: g.key, titel: g.titel, eintraege: Object.freeze(liste),
      zahlen: Object.freeze({ alle: liste.length, an: zahl("an"), offen: zahl("offen"), aus: zahl("aus") }) });
  }).filter((g) => g.eintraege.length);
  return Object.freeze({ gruppen: Object.freeze(gruppen), eintraege: Object.freeze(eintraege),
    verwaist: Object.freeze([...nachId.keys()].filter((id) => !ids.has(id)).sort()) });
}

/**
 * Les arguments de tagesbericht_draht_entscheiden pour un geste de l'écran : « ja » (ja, 1), « nein » (nein, 0) ou
 * « zuruecknehmen » (offen, 0). `p_version` : null pour une première décision (aucune ligne), sinon la version lue.
 * Jamais au-dessus du plafond ni de 1 : un geste non permis rend null (aucun appel).
 */
export function verbindungArgs(eintrag, aktion) {
  const e = eintrag || {};
  if (!/^[A-Z][0-9]{2,3}$/.test(txt(e.id))) return null;
  const ziel = aktion === "ja" ? { p_entscheidung: "ja", p_stufe: STUFE.VORSCHLAGEN, darf: e.kannJa }
    : aktion === "nein" ? { p_entscheidung: "nein", p_stufe: STUFE.AUS, darf: e.kannNein }
      : aktion === "zuruecknehmen" ? { p_entscheidung: "offen", p_stufe: STUFE.AUS, darf: e.kannZuruecknehmen } : null;
  if (!ziel || ziel.darf !== true) return null;
  const max = Number.isInteger(e.maxStufe) ? e.maxStufe : STUFE.AUS;
  if (ziel.p_stufe > max || ziel.p_stufe > VERBINDUNG_STUFE_MAX || ziel.p_stufe > 1) return null;
  const v = e.version;
  const p_version = Number.isInteger(v) && v >= 1 ? v : null;
  if (aktion === "zuruecknehmen" && p_version === null) return null;   // rien à reprendre sans ligne
  return Object.freeze({ p_draht_id: txt(e.id), p_entscheidung: ziel.p_entscheidung, p_stufe: ziel.p_stufe, p_version });
}

/**
 * Un refus du serveur en allemand, et quoi faire. PT409 (le client de la maison le rend en KONFLIKT_CODE) : relire ;
 * 22023 « Verbindung unbekannt » (G2) : relire aussi ; 42501 : la page se ferme aux gestes. → { text, neuLaden, gesperrt }
 */
export function verbindungFehler(r) {
  const code = r && r.code != null ? String(r.code) : null;
  if (code === "PT409" || code === KONFLIKT_CODE) return Object.freeze({ text: VERBINDUNG_TEXT.konflikt, neuLaden: true, gesperrt: false });
  if (code === "42501") return Object.freeze({ text: VERBINDUNG_TEXT.kein_recht, neuLaden: false, gesperrt: true });
  // G2 (vague 4) : 22023 « Verbindung unbekannt — bitte neu laden » = la version lue n'a plus de ligne au serveur
  // (20261128900200 : p_version donnée, aucune ligne) → relire, comme pour PT409 ; les autres 22023 (argument hors forme) : inchangés
  if (code === "22023" && /Verbindung unbekannt/i.test(String(r && r.fehler || ""))) return Object.freeze({ text: VERBINDUNG_TEXT.unbekannt, neuLaden: true, gesperrt: false });
  if (code === "22023") return Object.freeze({ text: VERBINDUNG_TEXT.ungueltig, neuLaden: false, gesperrt: false });
  if (r && r.ohneNetz) return Object.freeze({ text: OHNE_NETZ_TEXT, neuLaden: false, gesperrt: false });
  return Object.freeze({ text: VERBINDUNG_TEXT.nicht_gespeichert, neuLaden: false, gesperrt: false });
}

/** Le message de succès d'un geste. */
export function verbindungErfolg(id, aktion) {
  return `${txt(id)}: ${VERBINDUNG_TEXT[aktion] || VERBINDUNG_TEXT.nein}`;
}

// M9 (02.12) : les ids des liens QE (netz:draht_qe_1202), « neu » comme NACH_D1 — posés après D1, aucune décision d'avance (hier : aucun).
const QE_IDS = new Set(DRAHT_QE_1202.map((d) => d.id));
// M10 (04.12) : les ids des liens S100–S102 (chacun sous sa clé serveur), « neu » de même (hier : aucun).
const T45_IDS = new Set(DRAHT_T45_1204.map((d) => d.id));
// M10-A16b (04.12) intégration 6, lot T15 : l'id du lien S103 (sous sa clé serveur), « neu » de même (hier : aucun).
const T15_IDS = new Set(DRAHT_T15_1204.map((d) => d.id));
// M40-P8 (06.12) lot T15-bis : les ids des liens S104–S108 (sous leur clé serveur), « neu » de même (hier : aucun).
const T15BIS_IDS = new Set(DRAHT_T15BIS_1204.map((d) => d.id));
