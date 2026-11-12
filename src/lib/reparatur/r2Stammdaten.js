// ============================================================
//  R2 (lot « réparation des données », 06.11.2026) — app:stammdaten FACE À
//  LA TABLE mitarbeiter.
//
//  Constat : des fiches divergent entre le blob (que l'écran lit) et la
//  ligne (read_from verwaltung = tables) : actives d'un côté, inactives de
//  l'autre ; funktionen absentes au blob ; nom vide au blob.
//  CE QUI FAIT FOI (décision du coordinateur) : la fiche la plus récente
//  d'après le journal (event_log, domaene stammdaten). Le journal de l'écran
//  (`mitarbeiter_geaendert`, App.jsx) nomme le CHAMP (`details.feld`) et sa
//  valeur d'après (`nachher`, en texte : « — » pour vide, une liste jointe
//  par des virgules) ; la suppression et la restauration du bureau
//  (`buero_fiche_geloescht` / `_wiederhergestellt`) disent l'état actif.
//
//  LA RÈGLE, champ par champ, puis fiche par fiche :
//   · pour chaque champ qui diffère, la DERNIÈRE ligne du journal qui le
//     nomme ; le côté (blob ou ligne) dont la valeur est son `nachher` fait
//     foi ; les deux, aucun, ou pas de ligne : INDÉCIDABLE ;
//   · tous les champs du même côté : l'autre côté reçoit la fiche entière de
//     ce côté-là ; un champ indécidable, ou des champs de côtés différents :
//     la fiche est MISE DE CÔTÉ pour le propriétaire ;
//   · une ligne ne porte pas un nom vide (la porte le refuse) : un blob sans
//     nom qui ferait foi met la fiche de côté ;
//   · les fiches sans nom ne sont PAS sautées (fichenAbgleichen les saute,
//     lib/lohnsaetze.js:386) : elles sont comparées et listées comme les autres.
//  Les valeurs ne s'impriment pas (données personnelles) : ids et champs.
//  Fonctions PURES : le banc les joue sans base.
// ============================================================
import { ficheAusZeile } from "../../data/repositories/stammdatenTabellen.js";

/** La valeur telle que le journal de l'écran l'écrit (App.jsx, `mitarbeiter_geaendert`). */
export const alsJournalText = (v) => (v == null || v === "" ? "—" : Array.isArray(v) ? (v.length ? String(v) : "—") : String(v));

const AKTIV_AKTIONEN = { buero_fiche_geloescht: "false", buero_fiche_wiederhergestellt: "true" };

//  06.11.2026 (coordinateur) — LA DÉCISION SUR EMPREINTES. Le fichier de
//  l'essai à blanc ne rapatrie plus les valeurs (pin, naissance, téléphone
//  d'urgence…) : --abfragen rend, par champ, deux EMPREINTES calculées par
//  la base (`h` = md5 de la valeur jsonb, `jt` = md5 du texte que le journal
//  écrirait) et, pour le journal, l'empreinte de `nachher`. La décision
//  (`r2Entscheiden`) ne compare QUE des jetons : les mêmes règles tournent
//  sur les empreintes (essai, plan) ou sur les valeurs (au moment d'écrire,
//  relues par la même porte), et l'écriture exige que les deux décisions
//  soient égales.

const tri = (v) => (Array.isArray(v) ? v.map(tri)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, tri(v[k])])) : v);
/** Le jeton d'une VALEUR (même rôle que les empreintes de la base). */
export const wertToken = (v) => ({ h: JSON.stringify(tri(v === undefined ? null : v)), jt: alsJournalText(v) });
export const WERT_LEER = wertToken(null);
const felderToken = (fiche) => Object.fromEntries(Object.entries(fiche || {}).filter(([k]) => k !== "id").map(([k, v]) => [k, wertToken(v)]));
/** Les lignes du journal en jetons : `nachherT` est le texte que l'écran
 *  écrit ; la suppression/restauration du bureau dit « false »/« true ». */
export function journalAusWerten(rows) {
  return (rows || []).map((e) => {
    const d = (e && e.payload && typeof e.payload === "object" ? (e.payload.details || e.payload) : null) || {};
    return { id: e.id, am: e.am, aktion: e.aktion, ref_text: e.ref_text, feld: d.feld ?? null,
      nachherT: AKTIV_AKTIONEN[e.aktion] || (e.nachher == null ? "—" : String(e.nachher)) };
  });
}

/** Les champs de premier niveau où deux jeux de jetons diffèrent (absent = null). */
export function felderDiff(a, b, leer = WERT_LEER) {
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  keys.delete("id");
  return [...keys].filter((k) => ((a || {})[k] || leer).h !== ((b || {})[k] || leer).h).sort();
}
/** Pour --pruefen et les bancs : deux FICHES (valeurs) diffèrent-elles, et où. */
export const fichenDiff = (a, b) => felderDiff(felderToken(a), felderToken(b));

/** La dernière ligne du journal (en jetons) qui dit la valeur d'un champ. */
export function letzteAussage(journal, id, feld) {
  let best = null;
  for (const e of journal || []) {
    if (!e || String(e.ref_text) !== String(id)) continue;
    if (!((e.aktion === "mitarbeiter_geaendert" && e.feld === feld) || (feld === "aktiv" && AKTIV_AKTIONEN[e.aktion]))) continue;
    const t = Date.parse(e.am instanceof Date ? e.am.toISOString() : e.am);
    if (!best || t > best.t || (t === best.t && String(e.id) > String(best.id))) best = { t, id: e.id, aktion: e.aktion, nachher: e.nachherT };
  }
  return best;
}

/**
 * LE CŒUR, sur jetons.
 * @param {Array} p.blob    [{ id, ohneName, felder: { champ: { h, jt } } }]
 * @param {Array} p.zeilen  [{ id, version, felder }]
 * @param {Array} p.journal [{ id, am, aktion, ref_text, feld, nachherT }]
 * @param {{h, jt}} p.leer  le jeton d'un champ absent (= null)
 */
export function r2Entscheiden({ blob, zeilen, journal, leer = WERT_LEER }) {
  const B = new Map((blob || []).map((b) => [String(b.id), b]));
  const Z = new Map((zeilen || []).map((z) => [String(z.id), z]));
  const faelle = [];
  for (const [id, b] of B) {
    const z = Z.get(id);
    if (!z) { faelle.push({ id, art: "beiseite", grund: "aucune ligne en table pour cette fiche (hors du cas R2)", felder: [] }); continue; }
    const felder = felderDiff(b.felder, z.felder, leer);
    if (!felder.length) continue;
    const ohneName = !!b.ohneName;
    const urteile = felder.map((f) => {
      const a = letzteAussage(journal, id, f);
      if (!a) return { feld: f, seite: null, grund: "aucune ligne du journal ne nomme ce champ" };
      const blobGleich = ((b.felder || {})[f] || leer).jt === a.nachher, zeileGleich = ((z.felder || {})[f] || leer).jt === a.nachher;
      if (blobGleich === zeileGleich) return { feld: f, seite: null, am: a.t, grund: blobGleich ? "les deux côtés disent la valeur du journal" : "aucun côté ne dit la valeur du journal" };
      return { feld: f, seite: blobGleich ? "blob" : "zeile", am: a.t, ereignis: a.id };
    });
    const seiten = [...new Set(urteile.map((u) => u.seite))];
    const basis = { id, felder, urteile, ohneName, zeileVersion: z.version };
    if (seiten.includes(null)) { faelle.push({ ...basis, art: "beiseite", grund: `indécidable : ${urteile.filter((u) => !u.seite).map((u) => `${u.feld} (${u.grund})`).join(" ; ")}` }); continue; }
    if (seiten.length > 1) { faelle.push({ ...basis, art: "beiseite", grund: `les champs ne font pas foi du même côté (${urteile.map((u) => `${u.feld}→${u.seite}`).join(", ")})` }); continue; }
    if (seiten[0] === "blob") {
      if (ohneName) { faelle.push({ ...basis, art: "beiseite", grund: "le blob fait foi mais n'a pas de nom : une ligne ne porte pas un nom vide" }); continue; }
      faelle.push({ ...basis, art: "zeile_schreiben", grund: "le blob fait foi : la ligne reçoit la fiche du blob" });
    } else {
      faelle.push({ ...basis, art: "blob_schreiben", grund: "la ligne fait foi : le blob reçoit la fiche de la ligne" });
    }
  }
  for (const [id] of Z) if (!B.has(id)) faelle.push({ id, art: "beiseite", grund: "ligne sans fiche au blob (hors du cas R2)", felder: [] });
  return faelle;
}

/**
 * La même décision sur les VALEURS (au moment d'écrire) ; chaque cas porte
 * alors ses fiches (blobFiche, zeileFiche) pour l'écriture.
 * @param {Array} p.blob    sd.mitarbeiter
 * @param {Array} p.zeilen  les lignes (forme de stammdaten_fichen_lesen)
 * @param {Array} p.journal event_log { id, am, aktion, ref_text, nachher, payload }
 */
export function r2Plan({ blob, zeilen, journal }) {
  const BF = new Map((Array.isArray(blob) ? blob : []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const ZF = new Map((Array.isArray(zeilen) ? zeilen : []).filter((r) => r && r.source_key).map((r) => [String(r.source_key), { fiche: ficheAusZeile(r), version: Number(r.fiche_version || 0) }]));
  const faelle = r2Entscheiden({
    blob: [...BF].map(([id, m]) => ({ id, ohneName: !(typeof m.name === "string" && m.name.trim()), felder: felderToken(m) })),
    zeilen: [...ZF].map(([id, z]) => ({ id, version: z.version, felder: felderToken(z.fiche) })),
    journal: journalAusWerten(journal) });
  return faelle.map((f) => (BF.has(f.id) && ZF.has(f.id) ? { ...f, blobFiche: BF.get(f.id), zeileFiche: ZF.get(f.id).fiche } : f));
}

/** Deux décisions disent-elles la même chose (cas, côté, champs) ? */
export const entscheidungKern = (faelle) => (faelle || []).map((f) => ({ id: f.id, art: f.art, felder: f.felder, grund: f.grund }))
  .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** Le blob avec les fiches remplacées par celles des lignes (ordre gardé). */
export function blobMitZeilen(sd, ersatz) {
  const E = new Map(ersatz.map((f) => [String(f.id), f]));
  return { ...sd, mitarbeiter: (sd.mitarbeiter || []).map((m) => (m && E.has(String(m.id)) ? E.get(String(m.id)) : m)) };
}

// ============================================================
//  06.11.2026 (coordinateur) — DÉCISION R2 : LES FICHES SANS NOM AU BLOB.
//  « On restaure depuis la ligne de table vers le blob, rien d'autre. »
//  Une fiche du blob SANS NOM dont la ligne porte un nom : chaque champ de la
//  liste permise (par défaut name, email) VIDE au blob (absent, null, "" ou
//  liste vide : le texte du journal « — ») et REMPLI à la ligne est repris de
//  la ligne. Aucun autre champ, aucune autre fiche ; la ligne n'est pas
//  écrite. Les « lignes sans fiche au blob » sont COMPTÉES, jamais touchées.
//  Sur jetons (empreintes ou valeurs), comme r2Entscheiden.
// ============================================================
export const NAME_FELDER = ["name", "email"];
export function nameAusZeileEntscheiden({ blob, zeilen, leer = WERT_LEER, erlaubt = NAME_FELDER }) {
  const B = new Map((blob || []).map((b) => [String(b.id), b]));
  const Z = new Map((zeilen || []).map((z) => [String(z.id), z]));
  const istLeer = (t) => !t || t.jt === leer.jt;
  const faelle = [];
  for (const [id, b] of B) {
    if (!b.ohneName) continue;
    const z = Z.get(id);
    if (!z) { faelle.push({ id, art: "beiseite", felder: [], grund: "sans nom au blob, aucune ligne en table" }); continue; }
    if (istLeer((z.felder || {}).name)) { faelle.push({ id, art: "beiseite", felder: [], grund: "sans nom au blob, et la ligne n'a pas de nom non plus" }); continue; }
    //  Le nom : vide au sens de `ohneName` (absent, non-texte, ou blancs seuls).
    const blobLeer = (k) => (k === "name" ? true : istLeer((b.felder || {})[k]));
    const kandidat = Object.keys(z.felder || {}).filter((k) => k !== "id" && !istLeer(z.felder[k]) && blobLeer(k)).sort();
    const felder = kandidat.filter((k) => erlaubt.includes(k));
    const nicht = kandidat.filter((k) => !erlaubt.includes(k));
    //  Un champ permis qui diffère mais que le BLOB porte (rempli) : la ligne
    //  ne l'écrase pas — ce serait effacer une valeur (prod, 06.11 : l'email
    //  rempli au blob, vide à la ligne). Dit, jamais touché.
    const blobVoll = erlaubt.filter((k) => k !== "name" && !istLeer((b.felder || {})[k]) && ((b.felder || {})[k] || leer).h !== ((z.felder || {})[k] || leer).h).sort();
    const rest = `${nicht.length ? ` ; vides au blob mais hors de la liste, NON touchés : ${nicht.join(", ")}` : ""}${blobVoll.length ? ` ; différents mais REMPLIS au blob (la ligne ne les écrase pas), NON touchés : ${blobVoll.join(", ")}` : ""}`;
    if (!felder.length) { faelle.push({ id, art: "beiseite", felder: [], nichtGenommen: nicht, blobVoll, grund: `sans nom au blob, aucun champ permis à reprendre de la ligne${rest}` }); continue; }
    faelle.push({ id, art: "blob_aus_zeile", felder, nichtGenommen: nicht, blobVoll,
      grund: `nom vide au blob : ${felder.join(", ")} repris de la ligne${rest}` });
  }
  const ohneFiche = [...Z.keys()].filter((id) => !B.has(id)).sort();
  return { faelle, ohneFiche };
}
/** La même décision sur VALEURS ; chaque cas porte la fiche du blob avant et après. */
export function nameAusZeilePlan({ blob, zeilen, erlaubt = NAME_FELDER }) {
  const BF = new Map((Array.isArray(blob) ? blob : []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const ZF = new Map((Array.isArray(zeilen) ? zeilen : []).filter((r) => r && r.source_key).map((r) => [String(r.source_key), ficheAusZeile(r)]));
  const e = nameAusZeileEntscheiden({ erlaubt,
    blob: [...BF].map(([id, m]) => ({ id, ohneName: !(typeof m.name === "string" && m.name.trim()), felder: felderToken(m) })),
    zeilen: [...ZF].map(([id, f]) => ({ id, felder: felderToken(f) })) });
  return { ...e, faelle: e.faelle.map((f) => {
    if (f.art !== "blob_aus_zeile") return f;
    const vorher = BF.get(f.id), z = ZF.get(f.id);
    const nachher = { ...vorher };
    for (const k of f.felder) nachher[k] = z[k];
    return { ...f, vorher, nachher };
  }) };
}
export const nameKern = (e) => ({ faelle: (e.faelle || []).map((f) => ({ id: f.id, art: f.art, felder: f.felder, nichtGenommen: f.nichtGenommen || [], blobVoll: f.blobVoll || [] })).sort((a, b) => (a.id < b.id ? -1 : 1)), ohneFiche: e.ohneFiche });
