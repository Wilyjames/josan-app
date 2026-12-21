// ============================================================
//  PROJEKTIERUNG · LA FEUILLE AU REGISTRE DES DOCUMENTS DE LA MAISON
//
//  Ordre du propriétaire, 16.11.2026 : « le raccord avec le reste de l'app
//  doit être optimisé ». La feuille PDF d'une Projektierung ne restait que
//  dans le téléchargement de celui qui l'avait sortie. Elle se dépose ici au
//  registre de la maison, et s'y retrouve par le numéro du Sicherungsplan.
//
//  OÙ ELLE VA — rien n'est inventé, tout existe déjà :
//    · les octets : `saveFile` (lib/files.js) → `file:<id>`, avec son
//      empreinte SHA-256 et sa ligne dans l'index des fichiers ;
//    · l'identité : une fiche du registre (`registerRepository.ablegen`,
//      datencenter/registerRepository.js ; modèle lib/dokument/register.js),
//      catégorie « ausgangsdokument » (ce qui sort de la maison), née au
//      registre (`herkunft.modul: "projektierung"`) ;
//    · le rattachement : un Zeiger par Kasten du Wochenplan qui cite le plan
//      (`ziel: { art: "kasten", id: "<weekTag>|<bi>" }`, la clé que la
//      Baustelle porte partout), avec les Schichten (`sids`) et leur période.
//  Aucune clé de stockage neuve, aucune migration.
//
//  UN DOCUMENT PAR PLAN ET PAR SORTE DE FEUILLE, DES VERSIONS DESSOUS.
//  La racine se calcule du numéro (`ablageWurzel`) : le même plan rend
//  toujours la même fiche. Une version du registre correspond à UN état
//  contrôlé du dossier — (dossier, version du dossier) — parce que « ce qui a
//  été contrôlé est ce qui sort » (dossier.js) et que toute correction passe
//  à la version suivante. Sortir deux fois la même feuille ne fait donc pas
//  deux versions.
//
//  POURQUOI L'EMPREINTE SEULE NE SUFFIT PAS. pdf-lib écrit l'heure de
//  fabrication dans le fichier : deux sorties du même dossier contrôlé n'ont
//  pas les mêmes octets. Et le registre ne remplace jamais une empreinte
//  posée (`ficheVereinen`). Pour un état déjà déposé, la feuille déposée
//  reste donc celle du premier dépôt ; une sortie aux octets différents
//  n'est PAS rangée, et l'appelant l'apprend (`aktion: "abweichend"`,
//  alerte `ablage_inhalt_abweichend`). `neuAusgeben: true` range une
//  nouvelle sortie du même état, en version suivante — un geste voulu.
//
//  SEULE UNE FEUILLE CONTRÔLÉE ENTRE (`geprueft`, `exportiert`) : la feuille
//  d'un Entwurf n'est pas un document de la maison.
//
//  LES REFUS SONT DES VALEURS (`{ fehler: "ablage_…" }`), comme dans
//  repository.js ; leurs phrases sont dans hinweisTextVerbindung.js.
//
//  LE DROIT est celui du registre : domaine « dateien » (torWache). Les
//  profils qui écrivent le Wochenplan l'ont par défaut (lib/roles.js).
//
//  Les portes de la maison sont reçues en paramètre (`tueren`) ; sans elles,
//  ce fichier va les chercher à la demande (`hausTueren`), pour que le
//  module ne charge le registre que le jour où une feuille se dépose.
//
//  Banc : src/modules/projektierung/__tests__/ablage.test.js
// ============================================================
import { sha256Hex } from "../../lib/dokument/empreinte.js";
import { DATEI_DATA_URL_MAX } from "../../lib/dateiGrenze.js";
import { geltung, schichtenZumPlan, siplaNummern } from "./wochenplan.js";

export const ABLAGE_MODUL = "projektierung";
/** Catégorie du Datencenter (datencenter/logic.js, KATEGORIEN) : ce qui sort de la maison. */
export const ABLAGE_KATEGORIE = "ausgangsdokument";
export const ABLAGE_TYP = "projektierung_blatt";
export const ABLAGE_FORMAT = "application/pdf";
/** Les sortes de feuille connues, et leur mot. Une autre sorte est admise si
 *  son nom a la forme d'un identifiant ; elle s'affiche alors par ce nom. */
export const ABLAGE_ART_WORT = Object.freeze({ blatt: "", weitere: "Weitere Projektierungen", lf: "Lf-Signalisierung", einweisung: "Einweisung" });
const ART_FORM = /^[a-z][a-z0-9_]{0,23}$/;
const GEPRUEFT = new Set(["geprueft", "exportiert"]);
const PDF_KOPF = [0x25, 0x50, 0x44, 0x46, 0x2d];   // « %PDF- »

const text = (v) => (typeof v === "string" ? v.trim() : "");
const refus = (code, extra) => ({ fehler: code, ...(extra || {}) });

/** Le numéro du plan, dans sa forme (un seul numéro, en majuscules), ou `null`. */
export function ablageNummer(nummer) {
  const roh = text(nummer);
  const gefunden = siplaNummern(roh);
  return gefunden.length === 1 && gefunden[0] === roh.toUpperCase() ? gefunden[0] : null;
}

/** La racine de la fiche : calculée, jamais tirée au sort (register.js, « l'identité se calcule »). */
export function ablageWurzel(nummer, art = "blatt") {
  const n = ablageNummer(nummer);
  return n && ART_FORM.test(art) ? `dr:q:${ABLAGE_MODUL}:${n}:${art}` : null;
}

/** Les identifiants historiques de la fiche : par numéro et par dossier
 *  (`registerRepository.fuerWurzel` résout l'un comme l'autre). */
export const ablageQuelleIds = (nummer, art, dossierId) => [
  `${ABLAGE_MODUL}:sipla:${nummer}:${art}`, ...(dossierId ? [`${ABLAGE_MODUL}:dossier:${dossierId}:${art}`] : []),
];

/** Le début de l'identifiant des versions d'UN état contrôlé du dossier. */
export const ablageStandId = (wurzel, dossierId, dossierVersion) => `${wurzel}#${dossierId}.v${dossierVersion}`;

/** Les octets en data URL (la forme que `saveFile` range). */
export function pdfDatenUrl(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return `data:${ABLAGE_FORMAT};base64,${globalThis.btoa(bin)}`;
}

const istPdf = (bytes) => bytes.length > PDF_KOPF.length && PDF_KOPF.every((b, i) => bytes[i] === b);
const wer = (akteur) => (typeof akteur === "string" ? text(akteur) : akteur && (text(akteur.name) || text(akteur.id))) || "";
const versionenDesStands = (fiche, standId) => ((fiche && fiche.versionen) || [])
  .filter((v) => v.versionId === standId || v.versionId.startsWith(`${standId}.`))
  .sort((a, b) => a.version - b.version);
const dateiMitSha = (fiche, sha256) => ((fiche && fiche.versionen) || [])
  .flatMap((v) => v.dateien || []).find((d) => d.sha256 && d.sha256 === sha256) || null;

/**
 * Ce que le dépôt doit faire, décidé sans rien écrire.
 * @param {object} p
 * @param {object|null} p.fiche  la fiche déjà au registre pour cette racine, ou `null`
 * @param {string} p.nummer      numéro du Sicherungsplan
 * @param {string} [p.art]       sorte de feuille (« blatt » par défaut)
 * @param {object} p.dossier     le dossier : `id`, `version`, `zustand`, et pour la validité `modell.kopf`
 * @param {string} p.sha256      empreinte des octets
 * @param {number} p.groesse     taille en octets
 * @param {string} p.zeit        horodatage ISO du geste
 * @param {object|string} p.akteur
 * @param {boolean} [p.neuAusgeben]  ranger une nouvelle sortie du même état contrôlé
 * @returns {{aktion: "neu"|"version"|"unveraendert"|"abweichend", wurzel, versionId, version, dateiId, dateiNeu, dateiName, fiche, hinweise}|{fehler: string}}
 */
export function ablagePlan({ fiche = null, nummer, art = "blatt", dossier, sha256, groesse = null, zeit = null, akteur = null, neuAusgeben = false } = {}) {
  const n = ablageNummer(nummer);
  if (!n) return refus("ablage_nummer_ungueltig");
  if (!ART_FORM.test(art)) return refus("ablage_art_ungueltig");
  if (!dossier || !text(dossier.id) || !Number.isInteger(dossier.version) || dossier.version < 1) return refus("ablage_dossier_fehlt");
  if (!GEPRUEFT.has(dossier.zustand)) return refus("ablage_nicht_geprueft");
  if (!text(sha256)) return refus("ablage_ohne_pruefsumme");
  const von = wer(akteur);
  if (!von) return refus("ablage_akteur_fehlt");

  const wurzel = ablageWurzel(n, art);
  const standId = ablageStandId(wurzel, dossier.id, dossier.version);
  const schon = versionenDesStands(fiche, standId);
  const gleich = schon.find((v) => (v.dateien || []).some((d) => d.sha256 === sha256)) || null;
  const zurueck = (aktion, v, hinweise) => ({
    aktion, wurzel, versionId: v.versionId, version: v.version,
    dateiId: (v.dateien && v.dateien[0] && v.dateien[0].dateiId) || null, dateiNeu: false, dateiName: null, fiche: null, hinweise,
  });
  if (gleich) return zurueck("unveraendert", gleich, []);
  if (schon.length && !neuAusgeben) return zurueck("abweichend", schon[schon.length - 1], [{ code: "ablage_inhalt_abweichend" }]);

  const ausgabe = schon.length + 1;
  const versionId = ausgabe === 1 ? standId : `${standId}.${ausgabe}`;
  const alle = (fiche && fiche.versionen) || [];
  const version = alle.reduce((m, v) => Math.max(m, v.version), 0) + 1;
  // Les mêmes octets déjà déposés sous cette racine (une feuille identique
  // d'un autre état) : la version neuve désigne ce fichier, sans le recopier.
  const vorhanden = dateiMitSha(fiche, sha256);
  const dateiId = vorhanden ? vorhanden.dateiId : `${ABLAGE_MODUL}-${n}-${art}-${dossier.id}-v${dossier.version}${ausgabe === 1 ? "" : `-${ausgabe}`}`;
  const wort = ABLAGE_ART_WORT[art] ?? art;
  const g = geltung(dossier.modell && dossier.modell.kopf);
  const pruefZeit = dossier.pruefer && text(dossier.pruefer.zeit) ? dossier.pruefer.zeit : null;
  return {
    aktion: fiche ? "version" : "neu", wurzel, versionId, version, dateiId, dateiNeu: !vorhanden,
    dateiName: `Projektierung_${n}${art === "blatt" ? "" : `_${art}`}_v${version}.pdf`,
    hinweise: [],
    fiche: {
      wurzel, kategorie: ABLAGE_KATEGORIE, typ: ABLAGE_TYP, richtung: "ausgang",
      name: `Projektierung ${n}${wort ? ` · ${wort}` : ""}`,
      versionen: [{
        versionId, version, vorgaenger: (fiche && fiche.aktuelleVersionId) || null,
        dateien: [{ dateiId, rolle: "ausgabe", format: ABLAGE_FORMAT, groesse, sha256 }],
        // « Émis » = contrôlé : la feuille vaut par le contrôle de la deuxième personne.
        ausgestellt: { am: pruefZeit, quelleFeld: "dossier.pruefer.zeit" },
        // La validité est celle du Sicherungsplan lu, jamais déduite du jour de dépôt.
        gueltig: g ? { von: g.von, bis: g.bis, quelleFeld: "sicherungsplan.inKraft/ausserKraft" } : null,
        erstelltAm: zeit, erstelltVon: von,
      }],
      herkunft: { modul: ABLAGE_MODUL, quelleIds: ablageQuelleIds(n, art, dossier.id), view: ABLAGE_MODUL },
    },
  };
}

/**
 * Les rattachements de la feuille : un par Kasten du Wochenplan qui cite le
 * plan, avec ses Schichten. La Baustelle se désigne par la clé que la maison
 * emploie partout (`<weekTag>|<bi>`) ; le sens est « betrifft » (la feuille
 * concerne la Baustelle — pas « decktSchichten », qui est la preuve d'un LN).
 * Ce sont des faits lus dans le plan, pas des propositions : confirmés.
 * @param {{wurzel: string, weeks: Array, kopf: object}} p  `kopf` : celui du plan lu (`dossier.modell.kopf`)
 */
export function ablageZeiger({ wurzel, weeks, kopf } = {}) {
  if (!wurzel || !kopf || !kopf.nummer) return [];
  const wochen = Array.isArray(weeks) ? weeks : [];
  const jeKasten = new Map();
  for (const s of schichtenZumPlan(wochen, kopf).schichten) {
    const woche = wochen[s.wi];
    if (!woche || !text(woche.tag)) continue;
    const id = `${woche.tag}|${s.bi}`;
    if (!jeKasten.has(id)) jeKasten.set(id, { sids: [], tage: [] });
    const k = jeKasten.get(id);
    const zelle = (((woche.blocks || [])[s.bi] || {}).days || [])[s.tag];
    if (zelle && text(zelle.sid) && !k.sids.includes(zelle.sid)) k.sids.push(zelle.sid);
    if (s.datum) k.tage.push(s.datum);
  }
  return [...jeKasten.entries()].map(([id, k]) => {
    const tage = [...k.tage].sort();
    return {
      wurzel, ziel: { art: "kasten", id }, rolle: "betrifft", herkunft: "quelle", bestaetigt: true,
      sids: k.sids.length ? k.sids : null,
      zeitraum: tage.length ? { von: tage[0], bis: tage[tage.length - 1] } : null,
    };
  });
}

/** Les portes de la maison, chargées à la demande. */
export async function hausTueren() {
  const [{ registerRepository }, dateien] = await Promise.all([
    import("../datencenter/registerRepository.js"), import("../../lib/files.js"),
  ]);
  return { register: registerRepository, saveFile: dateien.saveFile, getFileStand: dateien.getFileStand };
}

const VERWEIGERT = /Keine Berechtigung|42501|permission denied/i;
const panne = (e) => refus(VERWEIGERT.test(String((e && e.message) || e || "")) ? "ablage_keine_berechtigung" : "ablage_speicher_fehler",
  { grund: String((e && e.message) || e || "") });

/**
 * Dépose la feuille PDF d'une Projektierung au registre de la maison.
 * @param {object} p
 * @param {Uint8Array} p.bytes     les octets du PDF (fabriqué ailleurs)
 * @param {object} p.dossier       le dossier contrôlé (numéro, id, version, état, plan lu)
 * @param {string} [p.art]         sorte de feuille (« blatt » par défaut)
 * @param {Array} [p.weeks]        le Wochenplan, pour rattacher Baustellen et Schichten
 * @param {object|string} p.akteur qui dépose
 * @param {string} [p.zeit]        horodatage ISO du geste
 * @param {boolean} [p.neuAusgeben]
 * @param {object} [tueren]        `{ register, saveFile }` ; par défaut les portes de la maison
 * @returns {Promise<{aktion, wurzel, versionId, version, dateiId, zeiger: {gesetzt: number, abgelehnt: number}, hinweise}|{fehler: string}>}
 */
export async function blattAblegen({ bytes, dossier, art = "blatt", weeks = [], akteur, zeit = new Date().toISOString(), neuAusgeben = false } = {}, tueren = null) {
  if (!(bytes instanceof Uint8Array) || !bytes.length) return refus("ablage_pdf_leer");
  if (!istPdf(bytes)) return refus("ablage_kein_pdf");
  if (!dossier) return refus("ablage_dossier_fehlt");
  const nummer = ablageNummer(dossier.nummer);
  const wurzel = ablageWurzel(nummer, art);
  if (!nummer) return refus("ablage_nummer_ungueltig");
  if (!wurzel) return refus("ablage_art_ungueltig");
  const sha256 = await sha256Hex(bytes);

  let t;
  let fiche;
  try {
    t = tueren || await hausTueren();
    const da = await t.register.fuerWurzel(wurzel);
    fiche = da && da.wurzel === wurzel ? da : null;
  } catch (e) { return panne(e); }

  const plan = ablagePlan({ fiche, nummer, art, dossier, sha256, groesse: bytes.length, zeit, akteur, neuAusgeben });
  if (plan.fehler) return plan;
  const von = wer(akteur);
  const hinweise = [...plan.hinweise];

  if (plan.fiche) {
    // Les octets d'abord, la fiche ensuite : une fiche ne désigne jamais un
    // fichier qui n'est pas au magasin. Rejoué après une panne entre les
    // deux, le dépôt réécrit le même identifiant de fichier, puis la fiche.
    const datenUrl = plan.dateiNeu ? pdfDatenUrl(bytes) : null;
    if (datenUrl && datenUrl.length > DATEI_DATA_URL_MAX) return refus("ablage_zu_gross", { zeichen: datenUrl.length, grenze: DATEI_DATA_URL_MAX });
    try {
      if (datenUrl) await t.saveFile(plan.dateiId, { name: plan.dateiName, type: ABLAGE_FORMAT, data: datenUrl });
      const r = await t.register.ablegen(plan.fiche, { von, jetzt: zeit });
      if (!r || r.refus) return refus("ablage_register_refus", { refus: (r && r.refus) || null });
    } catch (e) { return panne(e); }
  }

  // Les rattachements se refont à chaque dépôt, même inchangé : des Schichten
  // ont pu citer le plan depuis. Un rattachement déjà posé n'est pas réécrit.
  const zeiger = { gesetzt: 0, abgelehnt: 0 };
  const liste = ablageZeiger({ wurzel, weeks, kopf: dossier.modell && dossier.modell.kopf });
  if (!liste.length) hinweise.push({ code: "ablage_ohne_schicht" });
  else {
    try {
      const b = await t.register.zeigerSetzenViele(liste, { von, jetzt: zeit });
      zeiger.gesetzt = (b.neu || 0) + (b.ergaenzt || 0) + (b.unveraendert || 0);
      zeiger.abgelehnt = (b.abgelehnt || []).length;
    } catch { zeiger.abgelehnt = liste.length; }
    if (zeiger.abgelehnt) hinweise.push({ code: "ablage_zeiger_unvollstaendig", anzahl: zeiger.abgelehnt });
  }
  return { aktion: plan.aktion, wurzel, versionId: plan.versionId, version: plan.version, dateiId: plan.dateiId, zeiger, hinweise };
}

/**
 * Retrouve la feuille déposée d'un plan : la fiche, sa version courante, ses
 * versions et ses rattachements ouverts. Rien n'est écrit.
 * @param {{nummer: string, art?: string}} p
 * @returns {Promise<{wurzel, name, version, versionId, dateiId, sha256, versionen, zeiger}|{fehler: string}>}
 */
export async function blattFinden({ nummer, art = "blatt" } = {}, tueren = null) {
  const wurzel = ablageWurzel(nummer, art);
  if (!ablageNummer(nummer)) return refus("ablage_nummer_ungueltig");
  if (!wurzel) return refus("ablage_art_ungueltig");
  try {
    const t = tueren || await hausTueren();
    const fiche = await t.register.fuerWurzel(wurzel);
    if (!fiche || fiche.wurzel !== wurzel || fiche.geloescht || !fiche.versionen.length) return refus("ablage_nicht_gefunden");
    const aktuell = fiche.versionen.find((v) => v.versionId === fiche.aktuelleVersionId) || fiche.versionen[fiche.versionen.length - 1];
    const datei = (aktuell.dateien || [])[0] || null;
    const zeiger = (await t.register.zeiger(wurzel)).filter((z) => !z.geschlossenAm);
    return {
      wurzel, name: fiche.name, version: aktuell.version, versionId: aktuell.versionId,
      dateiId: datei ? datei.dateiId : null, sha256: datei ? datei.sha256 : null,
      versionen: [...fiche.versionen].sort((a, b) => a.version - b.version)
        .map((v) => ({ versionId: v.versionId, version: v.version, dateiId: ((v.dateien || [])[0] || {}).dateiId || null, erstelltAm: v.erstelltAm, erstelltVon: v.erstelltVon, gueltig: v.gueltig })),
      zeiger,
    };
  } catch (e) { return panne(e); }
}

/**
 * Le fichier de la feuille déposée (`{ name, type, data }`, data URL), dans
 * sa version courante ou dans la version nommée.
 * @param {{nummer: string, art?: string, versionId?: string|null}} p
 */
export async function blattLesen({ nummer, art = "blatt", versionId = null } = {}, tueren = null) {
  try {
    const t = tueren || await hausTueren();
    const fund = await blattFinden({ nummer, art }, t);
    if (fund.fehler) return fund;
    const v = versionId ? fund.versionen.find((x) => x.versionId === versionId) : fund;
    if (!v || !v.dateiId) return refus("ablage_nicht_gefunden");
    const { datei, stand } = await t.getFileStand(v.dateiId);
    if (stand !== "da" || !datei || !datei.data) return refus(stand === "nicht_lesbar" ? "ablage_speicher_fehler" : "ablage_datei_fehlt", { dateiId: v.dateiId });
    return { wurzel: fund.wurzel, versionId: v.versionId, version: v.version, dateiId: v.dateiId, datei };
  } catch (e) { return panne(e); }
}
