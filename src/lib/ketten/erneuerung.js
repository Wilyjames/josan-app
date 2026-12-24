// ============================================================
//  SMART CH8 · 12.11.2026 — UNE ÉCHÉANCE PROPOSE SA CHAÎNE.
//  (docs/PLAN-SMART-1112.md, CH8 ; concept V5 §3 ligne 2 : « une échéance
//  ouvre une Kette — renouvellement ou remplacement ».)
//
//  CE FICHIER EST PUR. Il déclare cinq chaînes à tâches et calcule, pour
//  chaque échéance que la Vorschau connaît déjà (pièce du personnel, TÜV,
//  permis, matériel en retard), la PROPOSITION d'une chaîne. Une proposition
//  n'ouvre rien : elle nomme la chaîne, son contexte, son responsable et ses
//  étapes (la prévisualisation du §10). L'ouverture passe par la porte
//  existante (`kettenRepository.vorbereiten`, un geste), puis chaque étape
//  attend son oui (`freigeben`). Rien ne démarre sans oui.
//
//  LES RESPONSABLES SONT CEUX DES RÈGLES DE LA FILE : Verwaltung pour les
//  pièces (`nachweis_laeuft_ab`), Fuhrpark pour le TÜV et le permis, Material
//  pour le matériel ; l'Einsatzleitung pour les Schichten touchées.
// ============================================================
import { ketteDefinition, kettenVorschau } from "./kette.js";
import { DOKUMENT, geheim, typMarke } from "../../modules/zwillingNeu/kern/nachweisName.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";

/** L'interrupteur : read_from["smart.vorschau_kette"] = "an" (docs/schalter/smart-vorschau-kette.md). */
export const VORSCHAU_KETTE_SCHALTER = "smart.vorschau_kette";

export const KETTE_ERNEUERUNG_NACHWEIS = "erneuerung_nachweis";
export const KETTE_ERNEUERUNG_TUEV = "erneuerung_tuev";
export const KETTE_ERNEUERUNG_FUEHRERSCHEIN = "erneuerung_fuehrerschein";
export const KETTE_ERNEUERUNG_MATERIAL = "erneuerung_material";
export const KETTE_ERSATZ_SCHICHTEN = "ersatz_schichten";

/** La condition annoncée de chaque étape : la réponse de son responsable à SA tâche. */
export const BEDINGUNG_ERNEUERUNG = Object.freeze({
  erneuert: "erneuert",
  einsaetze_gesichert: "einsaetze_gesichert",
  ersatz_gefunden: "ersatz_gefunden",
  nachweis_geprueft: "nachweis_geprueft",
});

const aufgabe = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
  nr, code,
  label: "kette.schritt." + code,
  wirkung: "kette.wirkung." + code,
  tor: "todoRepository.todoSpeichern",
  zielTor,
  bereich: "koordination",
  // Une tâche posée se retire (`todoLoeschen` avec son motif).
  umkehrbar: true,
  zugewiesen: true,
  traeger,
  vorbedingungen: [],
  bedingungCode: bedingung,
  ...extra,
});

const zweiSchritte = (code, label, erst, traeger, zielTor) => ketteDefinition({
  code, label,
  schritte: [
    aufgabe(1, erst, traeger, zielTor, BEDINGUNG_ERNEUERUNG.erneuert, { kern: true }),
    aufgabe(2, erst.replace(/_[a-z]+$/, "") + "_einsaetze_sichern", "einsatzleiter", "Wochenplan · Schicht",
      BEDINGUNG_ERNEUERUNG.einsaetze_gesichert),
  ],
});

export const ERNEUERUNG_NACHWEIS_KETTE = zweiSchritte(KETTE_ERNEUERUNG_NACHWEIS, "kette.erneuerung_nachweis.titel",
  "nachweis_erneuern", "verwaltung", "verwaltungRepository · Dokumente & Scheine");
export const ERNEUERUNG_TUEV_KETTE = zweiSchritte(KETTE_ERNEUERUNG_TUEV, "kette.erneuerung_tuev.titel",
  "tuev_erneuern", "fuhrpark", "Fuhrpark · TÜV & Wartung");
export const ERNEUERUNG_FUEHRERSCHEIN_KETTE = zweiSchritte(KETTE_ERNEUERUNG_FUEHRERSCHEIN, "kette.erneuerung_fuehrerschein.titel",
  "fuehrerschein_erneuern", "fuhrpark", "Fuhrpark · Führerscheine");
export const ERNEUERUNG_MATERIAL_KETTE = zweiSchritte(KETTE_ERNEUERUNG_MATERIAL, "kette.erneuerung_material.titel",
  "materialrueckgabe_erneuern", "material", "materialRepository.rueckgabe");
export const ERSATZ_SCHICHTEN_KETTE = ketteDefinition({
  code: KETTE_ERSATZ_SCHICHTEN, label: "kette.ersatz_schichten.titel",
  schritte: [
    aufgabe(1, "ersatz_schichten_suchen", "einsatzleiter", "Wochenplan · Planungsassistent",
      BEDINGUNG_ERNEUERUNG.ersatz_gefunden, { kern: true }),
    aufgabe(2, "ersatz_nachweis_pruefen", "verwaltung", "verwaltungRepository · Dokumente & Scheine",
      BEDINGUNG_ERNEUERUNG.nachweis_geprueft),
  ],
});

export const ERNEUERUNG_KETTEN = Object.freeze({
  [KETTE_ERNEUERUNG_NACHWEIS]: ERNEUERUNG_NACHWEIS_KETTE,
  [KETTE_ERNEUERUNG_TUEV]: ERNEUERUNG_TUEV_KETTE,
  [KETTE_ERNEUERUNG_FUEHRERSCHEIN]: ERNEUERUNG_FUEHRERSCHEIN_KETTE,
  [KETTE_ERNEUERUNG_MATERIAL]: ERNEUERUNG_MATERIAL_KETTE,
  [KETTE_ERSATZ_SCHICHTEN]: ERSATZ_SCHICHTEN_KETTE,
});

/** Le titre de chaque tâche, tel que son responsable le lira. */
export const ERNEUERUNG_AUFGABE = Object.freeze({
  nachweis_erneuern: "Erneuerung des Nachweises anstoßen",
  nachweis_einsaetze_sichern: "Betroffene Schichten bis zur Erneuerung absichern",
  tuev_erneuern: "TÜV-Termin für das Fahrzeug vereinbaren",
  tuev_einsaetze_sichern: "Fahrten des Fahrzeugs bis zum TÜV absichern",
  fuehrerschein_erneuern: "Erneuerung des Führerscheins anstoßen",
  fuehrerschein_einsaetze_sichern: "Fahrer für die betroffenen Schichten absichern",
  materialrueckgabe_erneuern: "Rückgabe des Materials anfordern oder Ersatz beschaffen",
  materialrueckgabe_einsaetze_sichern: "Material für die betroffenen Schichten absichern",
  ersatz_schichten_suchen: "Ersatz für die betroffenen Schichten suchen",
  ersatz_nachweis_pruefen: "Nachweise des Ersatzes prüfen",
});

// ------------------------------------------------------------
//  24.12.2026 (ABNAHME-3) — LE DOSSIER D'UNE PIÈCE MÉDICALE NE DIT PAS LAQUELLE. state:ketten est lu en entier par tous les profils
//  de la Dispo ; le contexte portait « Bahnarzt-Untersuchung » + la personne, l'objektId finissait sur le type (« …:dt-g25 »).
//  Ici : « Pflichtnachweis », sans échéance, et une empreinte de l'ancien identifiant. Qui a le droit garde le vrai nom dans la
//  proposition (lue du dossier du personnel) : la même empreinte y ramène. Le serveur fait pareil (20261224000400).
//  L'EMPREINTE N'EST PAS UN SECRET : qui connaît déjà la personne et tous les types peut l'essayer. Elle cesse de le DIRE.
// ------------------------------------------------------------
export const PFLICHTNACHWEIS = "Pflichtnachweis";
const NACHWEIS_QUELLE = "nachweisLaeuftAb", OPAK = "pflicht-";
const opak = (rest) => OPAK + kurzHash(String(rest).trim().toLowerCase());
/** Le contexte tel qu'il peut être écrit et montré ; tout autre contexte revient tel quel (même objet). La catégorie du type décide (`medizinisch`, `typFrei`) ;
 *  type inconnu (`typUnbekannt`, ou un nom qu'on ne reconnaît pas) : « Dokument » et sa date ; un mot médical y reste « Pflichtnachweis ». */
export function kontextOhneMedizin(k, medizinisch = false) {
  if (!k || typeof k !== "object" || k.quelle !== NACHWEIS_QUELLE || k.name === PFLICHTNACHWEIS || k.typFrei === true) return k;
  const n = String(k.name || ""), med = medizinisch || geheim(n, false); if (!med && !k.typUnbekannt && !geheim(n)) return k;
  const id = String(k.objektId || ""), rest = id.slice(NACHWEIS_QUELLE.length + 1);
  const { typUnbekannt: _weg, ...rein } = k;
  return { ...rein, ...(med ? { name: PFLICHTNACHWEIS, frist: null } : { name: DOKUMENT }), objektId: !id.startsWith(NACHWEIS_QUELLE + ":") || rest.startsWith(OPAK) ? id : `${NACHWEIS_QUELLE}:${opak(rest)}` };
}
/** `alt` (l'id d'un dossier ouvert avant) et `neu` nomment-ils le même dossier ? L'ancien se retrouve, il ne s'en ouvre pas un second. */
export function gleichesDossier(alt, neu) {
  if (alt === neu) return true;
  const m = /^([a-z_]+:nachweislaeuftab:)(.+)$/.exec(String(alt || ""));
  return !!m && !m[2].startsWith(OPAK) && String(neu || "") === m[1] + opak(m[2]);
}

/** L'identifiant du dossier : la chaîne et l'objet de l'échéance (idempotent). */
export const erneuerungKetteId = (k) => String((k && k.objektId) || "").trim().toLowerCase();
export const erneuerungPflicht = (k) => (erneuerungKetteId(k) ? null : "ohne_objekt");

/** Les lignes de `AUFGABEN_KETTEN` (repository.js) pour ces cinq chaînes. */
export const ERNEUERUNG_AUFGABEN_KETTEN = Object.freeze(Object.fromEntries(Object.keys(ERNEUERUNG_KETTEN)
  .map((code) => [code, Object.freeze({ id: erneuerungKetteId, pflicht: erneuerungPflicht, titel: ERNEUERUNG_AUFGABE })])));

// ------------------------------------------------------------
//  LES PROPOSITIONS.
// ------------------------------------------------------------
/** Les sources de la file que la proposition lit, et la chaîne de chacune. */
export const ERNEUERUNG_QUELLEN = Object.freeze([
  { quelle: "nachweisLaeuftAb", kette: KETTE_ERNEUERUNG_NACHWEIS, verantwortlich: "verwaltung" },
  { quelle: "fahrzeugTuevLaeuftAb", kette: KETTE_ERNEUERUNG_TUEV, verantwortlich: "fuhrpark" },
  { quelle: "fuehrerscheinLaeuftAb", kette: KETTE_ERNEUERUNG_FUEHRERSCHEIN, verantwortlich: "fuhrpark" },
  { quelle: "materialRueckgabeUeberfaellig", kette: KETTE_ERNEUERUNG_MATERIAL, verantwortlich: "material" },
]);

export const ERNEUERUNG_HORIZONT_TAGE = 30;

const txt = (v) => String(v == null ? "" : v).trim();
const tagIso = (v) => { const s = txt(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : ""; };
function plusTage(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (isNaN(d)) return "";
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 *  @param welt  le monde de la file (les quatre sources ci-dessus)
 *  @param opt   { jetzt, horizontTage }
 *  @returns `null` quand AUCUNE des quatre sources n'a été lue (on ne sait
 *           rien) ; sinon la liste des propositions, chacune
 *           `{ id, quelle, name, frist, betroffen, vorschlaege:[{kette, kontext,
 *              verantwortlich, vorschau}], gestartet:false }`.
 *  Une échéance est retenue quand sa date tombe dans l'horizon (dépassée
 *  comprise), ou quand elle n'a pas de date lisible mais touche une Schicht
 *  (on ne sait pas si la pièce tient : on propose, l'humain décide).
 */
export function erneuerungVorschlaege(welt, opt = {}) {
  const w = welt && typeof welt === "object" ? welt : {};
  const o = opt && typeof opt === "object" ? opt : {};
  const heute = tagIso(o.jetzt) || tagIso(w.jetzt);
  const tage = Number.isFinite(Number(o.horizontTage)) ? Math.trunc(Number(o.horizontTage)) : ERNEUERUNG_HORIZONT_TAGE;
  const bis = heute ? plusTage(heute, tage) : "";
  const gelesen = ERNEUERUNG_QUELLEN.filter((q) => Array.isArray(w[q.quelle]));
  if (!gelesen.length) return null;
  const out = [];
  for (const q of gelesen) {
    for (const x of w[q.quelle]) {
      if (!x || typeof x !== "object") continue;
      const objektId = txt(x.id) || txt(x.sid);
      if (!objektId) continue;
      const frist = tagIso(x.frist);
      const betroffen = Array.isArray(x.betroffen) ? x.betroffen.filter(Boolean) : [];
      const imHorizont = frist ? (!bis || frist <= bis) : betroffen.length > 0;
      if (!imHorizont) continue;
      const name = txt(x.title) || txt(x.name) || txt(x.titel) || objektId;
      const kontextBasis = kontextOhneMedizin({ objektId: `${q.quelle}:${objektId}`, quelle: q.quelle, name,
        person: txt(x.person), baustelle: txt(x.baustelle), frist: frist || null, ...(x.medizinisch ? null : typMarke(x)) }, x.medizinisch === true);
      const vorschlaege = [{ kette: q.kette, verantwortlich: q.verantwortlich,
        kontext: kontextBasis, vorschau: kettenVorschau(ERNEUERUNG_KETTEN[q.kette]) }];
      // Le remplacement n'a de sens que si des Schichten sont touchées.
      if (betroffen.length) {
        vorschlaege.push({ kette: KETTE_ERSATZ_SCHICHTEN, verantwortlich: "einsatzleiter",
          kontext: { ...kontextBasis, schichten: betroffen.length },
          vorschau: kettenVorschau(ERSATZ_SCHICHTEN_KETTE) });
      }
      out.push({ id: `${q.quelle}:${objektId}`, quelle: q.quelle, name, frist: frist || null,
        betroffen, vorschlaege, gestartet: false, person: txt(x.person), ...typMarke(x) });
    }
  }
  out.sort((a, b) => (a.frist || "9999") < (b.frist || "9999") ? -1 : (a.frist || "9999") > (b.frist || "9999") ? 1 : a.id.localeCompare(b.id));
  return out;
}

/**
 *  24.12.2026 (COORD4 : 59 Fristen, 19 180 px au téléphone, la même pièce écrite dix fois SANS dire à qui) — UNE LIGNE PAR OBJET : la personne
 *  pour ses pièces et son permis, le véhicule, le matériel. Chaque Frist reste là, avec ses propres chaînes ; rien n'est réuni ni perdu.
 *  @returns `[{ id, name, frist, schichten, fristen:[proposition] }]`, l'échéance la plus proche d'abord, sans date à la fin.
 */
export function fristGruppen(vorschlaege) {
  const g = new Map(), nah = (a, b) => (a.frist || "9999").localeCompare(b.frist || "9999");
  for (const v of Array.isArray(vorschlaege) ? vorschlaege : []) {
    const mensch = v.quelle === "nachweisLaeuftAb" || v.quelle === "fuehrerscheinLaeuftAb" ? txt(v.person) : "";
    const k = mensch ? `person:${mensch.toLowerCase()}` : v.id;
    if (!g.has(k)) g.set(k, { id: k, name: mensch || v.name, person: !!mensch, fristen: [] });
    g.get(k).fristen.push(v);
  }
  return [...g.values()].map((x) => {
    const fristen = [...x.fristen].sort(nah), schichten = new Set(fristen.flatMap((v) => v.betroffen.map((s, i) => (txt(s.tag) && `${tagIso(s.tag)}|${txt(s.sid) || txt(s.baustelle)}`) || txt(s.sid) || txt(s.id) || `${v.id}|${i}`)));
    return { ...x, fristen, frist: fristen[0].frist, schichten: schichten.size };
  }).sort((a, b) => nah(a, b) || b.schichten - a.schichten || a.name.localeCompare(b.name, "de"));
}

/** Les propositions qu'UN profil lit.
 *  · un profil qui a le droit d'écrire les Handlungsketten (`darfOeffnen`,
 *    la matrice `kette` de roles.js — LUE, jamais réécrite ici) voit toutes
 *    les propositions, et peut les ouvrir (`oeffnen: true`) ;
 *  · un responsable sans ce droit (Verwaltung, Fuhrpark, Material) voit les
 *    siennes en lecture (`oeffnen: false`) : il sait qu'une chaîne est
 *    proposée, et qui peut l'ouvrir. Aucun droit n'est ajouté par ce chantier.
 *  @param opt { darfOeffnen: boolean } */
export function erneuerungVorschlaegeFuer(profil, vorschlaege, opt = {}) {
  if (!Array.isArray(vorschlaege)) return vorschlaege;
  const p = txt(profil);
  const darf = !!(opt && opt.darfOeffnen);
  return vorschlaege
    .map((v) => ({ ...v, vorschlaege: v.vorschlaege
      .filter((k) => darf || k.verantwortlich === p)
      .map((k) => ({ ...k, oeffnen: darf })) }))
    .filter((v) => v.vorschlaege.length);
}

/** JUMEAU-2 (24.12.2026) — un profil qui ne porte aucune de ces Fristen et ne peut pas ouvrir une Kette ne lira jamais ces sources : la carte disait
 *  « nicht gemessen » pour toujours (Lohn, QM, Statistik, Kraftstoff). Elle dit chez qui ces Fristen sont. → les profils responsables, ou null si le profil
 *  en porte une ou peut ouvrir (alors « nicht gemessen » reste vrai quand rien n'est lu). PUR. */
export function fristenBeiAnderen(profil, darfOeffnen = false) {
  const p = txt(profil), wer = [...new Set(ERNEUERUNG_QUELLEN.map((q) => q.verantwortlich))];
  return !p || darfOeffnen || wer.includes(p) ? null : wer;
}
