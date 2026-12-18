// ============================================================
//  28.09.2026 · F3 — LE CABLAGE DE `app:stammdaten` ET `state:lohnsaetze`
//  VERS LEURS TABLES, DERRIERE LE DRAPEAU, SANS BASCULER.
//
//  POURQUOI CE FICHIER EXISTE. Le relevé U14 du 28.09
//  (`docs/UPDATES-13/U14-blobs-contre-tables.md`, §3) mesure que les tables
//  de la vague du 12.09 existent, portent leurs politiques, et que
//  l'application ne les lit pas : `backendFuer` n'était appelé que par
//  quatre repositories (chat, kraftstoff, ln, notifications). `app:stammdaten`
//  est la clé n°1 du classement de risque du §5 — deux personnes qui éditent
//  deux salariés DIFFÉRENTS écrivent la même ligne d'`app_state`, et la
//  seconde reçoit « Ein anderes Gerät war schneller ». Ce module est la
//  DEUXIÈME des trois pièces que le §4 du relevé nomme : le câblage. Il ne
//  fait ni le déversement, ni la bascule du drapeau.
//
//  LA LECTURE PAR TABLES EST UNE SURCOUCHE, PAS ENCORE UNE SOURCE UNIQUE,
//  et c'est mesuré, pas supposé. La table `mitarbeiter`
//  (`20260717000002_tables_kern.sql` l.72, plus la seule colonne ajoutée
//  depuis, `gesperrte_funktionen`, `20260911100000`) n'a AUCUNE colonne pour
//  quatre champs que le blob porte et que la paie lit : `personalnr`,
//  `vertrag`, `steuerklasse`, `sprache`. Les fabriquer serait une migration ;
//  les déduire serait les inventer. Ils restent donc dans le blob, et la
//  lecture « tables » superpose les colonnes existantes au reste du blob.
//  C'est dit ici pour que personne ne relise ce fichier en croyant que la
//  table suffit déjà — ce qu'il faut pour basculer est écrit à la fin.
//
//  LA PRESENCE EST UNE DONNEE, PAS UN DEFAUT. Trois colonnes sont `not null`
//  avec un défaut (`funktionen`, `aktiv`, `gesperrte_funktionen`) : relues,
//  elles rendent TOUJOURS une valeur. Un blob où `funktionen` est ABSENT
//  reviendrait donc avec `funktionen: []`, et `normSd` ne rendrait plus
//  l'identique (`normMaFunktionen` ne touche que les tableaux). La liste des
//  champs que le blob portait VRAIMENT voyage donc avec le reste
//  (`rest.tabellenFelder`), et la reconstruction ne prend que ceux-là. C'est
//  la règle de la maison appliquée telle quelle : un champ inconnu reste à
//  renseigner, jamais « 0 » ni « [] » par déduction. Ce n'est pas un détour :
//  tant que ② de la liste finale n'est pas fait, le blob est lu de toute
//  façon, et il est le seul endroit où cette présence puisse se lire.
//
//  MODELE SUIVI, PAS REINVENTE : `chat`, `kraftstoff`, `ln` et
//  `notifications` (leurs `*Backend()` appellent `backendFuer`, leur miroir
//  d'écriture passe par `dualSchreiben`). Les clés `source_key` reprennent
//  MOT POUR MOT celles des fonctions de déversement SQL
//  (`20260912170000_lohn_buero_prozesstabellen.sql` l.1085 et suivantes) :
//  deux conventions pour un même pont finissent par diverger, et le jour du
//  déversement les lignes se doubleraient au lieu de se retrouver.
// ============================================================
import { clean } from "../../lib/format.js";

// Le module client est résolu UNE fois. Ce n'est pas une optimisation de
// confort : ce fichier écrit UNE LIGNE PAR SALARIE, donc soixante-six
// résolutions par enregistrement là où les repositories du modèle en font une
// par geste. Mesuré au banc de collision du 28.09 : deux résolutions lancées
// au même instant se marchaient dessus et l'une des deux repartait avec un
// autre exemplaire du module. On ne demande donc qu'une fois, et on garde la
// PROMESSE du module — pas le client, qui reste lu à chaque appel.
let modulPromise = null;
async function sb() {
  if (!modulPromise) modulPromise = import("../../supabase.js");
  return (await modulPromise).supabase;
}

/** Les six tables de ce câblage, dans l'ordre des dépendances : le parent
 *  d'abord (une ligne de `ma_funktionen` référence `mitarbeiter.id`). */
export const STAMMDATEN_TABELLEN = [
  "mitarbeiter", "ma_funktionen", "fuehrerscheine", "ansprechpartner",
  "lohn_stundensaetze", "lohn_funktionszusaetze",
];

/** Le jour « depuis toujours » du déversement SQL : le KV ne porte aucune
 *  date d'effet, et inventer celle du jour daterait un barème qui n'a jamais
 *  été daté. */
export const SEIT_IMMER = "1970-01-01";

// ---------------------------------------------------------------------------
//  Les clés de pont. Elles sont RECOPIEES des fonctions de déversement.
// ---------------------------------------------------------------------------
// 29.09.2026 : LA CLÉ EST L'ID DU BLOC, NU. C'est la convention que la semence
// du 17.07 a posée (`source_key` = id) et que les ponts SQL de la maison
// attendent (`ma_von_source`, `lohn_ma_uuid` : `source_key = <maId>`). Le
// préfixe « app:stammdaten|mitarbeiter| » du 28.09 ne correspondait à AUCUNE
// ligne — mesuré en production : 53 fiches retrouvées par l'id nu, 0 par le
// préfixe. Le miroir aurait DOUBLÉ chaque salarié au lieu de le retrouver.
// La constante reste exportée, vide, pour qui la lisait.
export const MA_QUELLE_PRAEFIX = "";
export const maQuelle = (id) => String(id);
export const lohnsatzQuelle = (ref, art, funktion) =>
  "state:lohnsaetze|loehne|" + ref + "|" + art + (funktion ? "|" + funktion : "");
export const funktionszusatzQuelle = (funktion) =>
  "state:lohnsaetze|funktionsZusaetze|" + funktion;

/** Les champs du Mitarbeiter que la table porte, et leur colonne. Depuis le
 *  29.09 (`20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql`) la table
 *  a une colonne pour chaque champ que la production porte ; ce qu'une fiche
 *  aurait EN PLUS voyage dans la colonne `weitere` (jsonb), à l'identique. */
export const MA_SPALTEN = {
  name: "name",
  tel: "tel",
  email: "email",
  start: "start_adresse",
  geo: "geo",
  funktionen: "funktionen",
  eintritt: "eintritt",
  austritt: "austritt",
  aktiv: "aktiv",
  gesperrteFunktionen: "gesperrte_funktionen",
  personalnr: "personalnr",
  geburtstag: "geburtstag",
  sprache: "sprache",
  vertrag: "vertrag",
  steuerklasse: "steuerklasse",
  notfallName: "notfall_name",
  notfallTel: "notfall_tel",
  urlaubTage: "urlaub_tage",
  pin: "pin",
  setupOk: "setup_ok",
};
const MA_FELDER = Object.keys(MA_SPALTEN);

/** Le type que chaque colonne exige. Une valeur d'un AUTRE type n'entre pas
 *  dans la ligne : elle reste au blob telle quelle — exactement ce que le
 *  déversement SQL fait (`sd_text` ne rabat pas un nombre en texte, `sd_datum`
 *  refuse un 30 février). Sans cette garde, une `steuerklasse: 3` partirait
 *  en colonne texte et reviendrait « 3 » : l'aller-retour ne rendrait plus
 *  l'identique. */
const MA_TYPEN = {
  name: "text", tel: "text", email: "text", start: "text", geo: "objekt",
  funktionen: "liste", eintritt: "datum", austritt: "datum", aktiv: "bool",
  gesperrteFunktionen: "liste", personalnr: "text", geburtstag: "datum",
  sprache: "text", vertrag: "text", steuerklasse: "text", notfallName: "text",
  notfallTel: "text", urlaubTage: "zahl", pin: "text", setupOk: "bool",
};
/** Un jour nu AAAA-MM-JJ qui existe : le 30 février n'en est pas un. */
export function istNackterTag(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [j, m, t] = v.split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t;
}
export function passtZurSpalte(feld, v) {
  switch (MA_TYPEN[feld]) {
    case "text": return typeof v === "string";
    case "datum": return istNackterTag(v);
    case "bool": return typeof v === "boolean";
    case "zahl": return typeof v === "number" && Number.isFinite(v);
    case "liste": return Array.isArray(v) && v.every((x) => typeof x === "string");
    case "objekt": return !!v && typeof v === "object" && !Array.isArray(v);
    default: return false;
  }
}

/** Les colonnes `not null` qui ont un défaut : on les OMET quand le blob ne
 *  les porte pas. Y envoyer `null` ferait refuser la ligne entière par la
 *  base ; y envoyer le défaut de la maison inventerait une valeur. */
const MA_NICHT_NULL = ["funktionen", "aktiv", "gesperrteFunktionen"];

/** Les trois espèces de taux du KV, telles que l'enum `lohn_satz_art` les
 *  nomme : `loehne[id].std`, `loehne[id][<Funktion>]`, `loehne[id].zusaetze[c]`. */
export const SATZ_ARTEN = ["grundlohn", "funktionssatz", "eigener_zusatz"];

const istZahl = (v) => typeof v === "number" && Number.isFinite(v);
const vorhanden = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);

// ===========================================================================
//  ① LE PARTAGE PUR — aucune requête, aucun client. Testable seul.
// ===========================================================================

/** Coupe `app:stammdaten` en deux : ce que les lignes portent (`satz`) et ce
 *  qui reste au blob (`rest`). `rest.tabellenFelder` dit, par salarié, quels
 *  champs de `MA_SPALTEN` le blob portait VRAIMENT. */
export function stammdatenTeilen(sd) {
  const quelle = sd || {};
  const liste = Array.isArray(quelle.mitarbeiter) ? quelle.mitarbeiter : [];
  const zeilen = [];
  const maFunktionen = {};
  const restListe = [];
  const tabellenFelder = {};
  for (const m of liste) {
    if (!m || typeof m !== "object") { restListe.push(m); continue; }
    const ref = String(m.id == null ? "" : m.id);
    const zeile = { ref };
    const gehalten = [];
    const rest = {};
    for (const [k, v] of Object.entries(m)) {
      if (k === "id") continue;
      // `null` n'est PAS portable : la colonne le rendrait, mais la
      // reconstruction ne saurait pas distinguer « écrit null » de « absent ».
      if (MA_FELDER.includes(k) && passtZurSpalte(k, v)) {
        zeile[k] = v; gehalten.push(k);
      } else { rest[k] = v; }
    }
    // Ce que la fiche a EN PLUS voyage avec la ligne (colonne `weitere`) : la
    // ligne porte ainsi la fiche entière, comme le déversement SQL la pose.
    if (Object.keys(rest).length) zeile.weitere = { ...rest };
    zeilen.push(zeile);
    restListe.push(vorhanden(m, "id") ? { id: m.id, ...rest } : { ...rest });
    if (gehalten.length) tabellenFelder[ref] = gehalten;
    // La Zuordnung de la Verwaltung (`ma_funktionen`) est la MÊME liste que
    // `mitarbeiter.funktionen` tant que l'écran des Stammdaten est le seul à
    // l'écrire. Elle est posée dans les deux, comme la migration le fait.
    if (Array.isArray(m.funktionen)) maFunktionen[ref] = m.funktionen.slice();
  }
  const rest = { ...quelle, tabellenFelder };
  if (vorhanden(quelle, "mitarbeiter") || zeilen.length) rest.mitarbeiter = restListe;
  return { satz: { mitarbeiter: zeilen, maFunktionen }, rest };
}

/** Recolle le blob : le reste d'abord, les champs de colonne par-dessus, et
 *  seulement ceux que `rest.tabellenFelder` déclare. Rend exactement l'objet
 *  que `stammdatenTeilen` a reçu. */
export function stammdatenFuegen(rest, satz) {
  const basis = rest || {};
  const felder = basis.tabellenFelder || {};
  const parZeile = new Map();
  for (const z of (satz && satz.mitarbeiter) || []) parZeile.set(String(z.ref), z);
  const sd = { ...basis };
  delete sd.tabellenFelder;
  if (!vorhanden(basis, "mitarbeiter")) return sd;
  const liste = Array.isArray(basis.mitarbeiter) ? basis.mitarbeiter : [];
  sd.mitarbeiter = liste.map((m) => {
    if (!m || typeof m !== "object") return m;
    const ref = String(m.id == null ? "" : m.id);
    const z = parZeile.get(ref);
    if (!z) return m;
    const out = { ...m };
    for (const k of felder[ref] || []) if (vorhanden(z, k)) out[k] = z[k];
    return out;
  });
  return sd;
}

/** LA SURCOUCHE DE LECTURE : le blob entier comme base, et par-dessus, pour
 *  chaque salarié, les champs que SA LIGNE porte vraiment. C'est ce que
 *  `stammdatenLesen` fait en mode `tables` tant que la ligne n'est pas la
 *  source : une ligne qui n'a pas (encore) un champ ne l'efface pas — la
 *  semence du 17.07 n'a ni `personalnr` ni `sprache`, et passer par
 *  `stammdatenTeilen(sd).rest` aurait perdu ces valeurs, puisque le partage
 *  les retire du reste dès qu'une colonne existe (mesuré au banc f3-hebel,
 *  29.09). Ne modifie jamais ce qu'on lui donne. */
export function stammdatenUeberlagern(sd, satz) {
  if (!sd || !Array.isArray(sd.mitarbeiter)) return sd;
  const parZeile = new Map();
  for (const z of (satz && satz.mitarbeiter) || []) parZeile.set(String(z.ref), z);
  return {
    ...sd,
    mitarbeiter: sd.mitarbeiter.map((m) => {
      if (!m || typeof m !== "object") return m;
      const z = parZeile.get(String(m.id == null ? "" : m.id));
      if (!z) return m;
      const out = { ...m };
      for (const k of MA_FELDER) if (vorhanden(z, k)) out[k] = z[k];
      return out;
    }),
  };
}

/** Coupe `state:lohnsaetze`. `zuschlaege` et `vma` ont leurs PROPRES tables
 *  (`lohn_zuschlagsregeln`, `lohn_feiertage`, `lohn_vma_regeln`) : elles ne
 *  sont pas de ce câblage-ci et restent au blob, dites comme telles. */
export function lohnsaetzeTeilen(ls) {
  const quelle = ls || {};
  const saetze = [];
  const zusaetze = [];
  const restLoehne = {};
  for (const [ref, l] of Object.entries(quelle.loehne || {})) {
    if (!l || typeof l !== "object") { restLoehne[ref] = l; continue; }
    const rest = {};
    const vorher = saetze.length;
    for (const [k, v] of Object.entries(l)) {
      if (k === "std") {
        if (istZahl(v)) saetze.push({ ref, art: "grundlohn", funktion: null, satz: v });
        else rest.std = v;
        continue;
      }
      if (k === "zusaetze") {
        // Une valeur qui n'est pas un objet (null, un nombre, une chaîne) n'est
        // pas un barème individuel : elle reste telle quelle, on ne la traduit
        // pas en `{}` — ce serait effacer ce que le magasin porte vraiment.
        if (!v || typeof v !== "object") { rest.zusaetze = v; continue; }
        const restZ = {};
        let gelegt = 0;
        for (const [code, wert] of Object.entries(v)) {
          if (istZahl(wert)) { saetze.push({ ref, art: "eigener_zusatz", funktion: code, satz: wert }); gelegt += 1; }
          else restZ[code] = wert;
        }
        if (Object.keys(restZ).length || gelegt === 0) rest.zusaetze = restZ;
        continue;
      }
      if (istZahl(v)) saetze.push({ ref, art: "funktionssatz", funktion: k, satz: v });
      else rest[k] = v;
    }
    // Une entrée PRESENTE mais dont aucune ligne n'est née (un `{}`, ou un
    // barème entièrement illisible) doit rester présente : son absence ferait
    // disparaître un salarié de la table des Stundenlöhne.
    if (Object.keys(rest).length || saetze.length === vorher) restLoehne[ref] = rest;
  }
  const restZusaetze = {};
  for (const [funktion, wert] of Object.entries(quelle.funktionsZusaetze || {})) {
    if (istZahl(wert)) zusaetze.push({ funktion, zusatz: wert });
    else restZusaetze[funktion] = wert;
  }
  const rest = { ...quelle };
  if (vorhanden(quelle, "loehne")) rest.loehne = restLoehne;
  if (vorhanden(quelle, "funktionsZusaetze")) rest.funktionsZusaetze = restZusaetze;
  return { satz: { loehne: saetze, funktionsZusaetze: zusaetze }, rest };
}

/** Recolle `state:lohnsaetze` : le reste, puis les lignes.
 *  L'ordre des clés d'un salarié est celui de la reconstruction et non celui
 *  du blob d'origine ; c'est sans effet sur `normSd`, qui reconstruit
 *  `loehne` entrée par entrée (`lib/lohn.js` l.659). */
export function lohnsaetzeFuegen(rest, satz) {
  const basis = rest || {};
  const out = { ...basis };
  const zeilen = (satz && satz.loehne) || [];
  const zusatzZeilen = (satz && satz.funktionsZusaetze) || [];
  if (vorhanden(basis, "loehne") || zeilen.length) {
    const loehne = {};
    for (const [ref, l] of Object.entries(basis.loehne || {})) loehne[ref] = { ...(l || {}) };
    for (const z of zeilen) {
      const ziel = loehne[z.ref] || (loehne[z.ref] = {});
      if (z.art === "grundlohn") ziel.std = z.satz;
      else if (z.art === "eigener_zusatz") (ziel.zusaetze || (ziel.zusaetze = {}))[z.funktion] = z.satz;
      else ziel[z.funktion] = z.satz;
    }
    out.loehne = loehne;
  }
  if (vorhanden(basis, "funktionsZusaetze") || zusatzZeilen.length) {
    const fz = { ...(basis.funktionsZusaetze || {}) };
    for (const z of zusatzZeilen) fz[z.funktion] = z.zusatz;
    out.funktionsZusaetze = fz;
  }
  return out;
}

// ---------------------------------------------------------------------------
//  Lignes SQL <-> `satz`. Séparé du réseau : le banc les exerce sans client.
// ---------------------------------------------------------------------------

/** La ligne `mitarbeiter` d'un salarié. `undefined` devient `null` pour les
 *  colonnes qui l'acceptent, et les trois `not null` sont OMISES : une
 *  colonne absente est absente, elle n'est ni « vide » ni « par défaut ».
 *  `name` est `not null` SANS défaut : sans lui la ligne ne peut pas exister,
 *  et le dire est plus juste que de poser une chaîne vide à la place. */
export function maZeileBauen(z) {
  if (!clean(z && z.name)) throw new Error("mitarbeiter: name fehlt (" + (z && z.ref) + ")");
  const row = { source_key: maQuelle(z.ref) };
  for (const [feld, spalte] of Object.entries(MA_SPALTEN)) {
    if (vorhanden(z, feld)) { row[spalte] = z[feld]; continue; }
    if (!MA_NICHT_NULL.includes(feld)) row[spalte] = null;
  }
  // La ligne dit ce que la fiche portait, et garde ce qui n'a pas de colonne :
  // les deux colonnes de pont de la migration 20260929004000.
  row.getragene_felder = MA_FELDER.filter((feld) => vorhanden(z, feld));
  row.weitere = z.weitere && Object.keys(z.weitere).length ? z.weitere : null;
  return row;
}

/** Le salarié que porte une ligne `mitarbeiter`, plus la liste des champs que
 *  la ligne renseigne vraiment. Cette liste sert au DIAGNOSTIC et au banc de
 *  tour complet ; elle ne commande pas la reconstruction du blob, qui suit
 *  `rest.tabellenFelder` (voir l'en-tête : une colonne `not null` ne sait pas
 *  dire « absent »). */
export function maZeileLesen(row) {
  const ref = String(row.source_key || "");
  const z = { ref, uuid: row.id || null };
  const felder = [];
  // Une ligne née du déversement dit quels champs la fiche portait
  // (`getragene_felder`) : on ne prend que ceux-là, car `funktionen` ou `aktiv`
  // rendent toujours une valeur. Une ligne sans cette liste (semence du 17.07,
  // miroir d'avant) se lit par ses colonnes non nulles, comme avant.
  const getragen = Array.isArray(row.getragene_felder) ? row.getragene_felder : null;
  for (const [feld, spalte] of Object.entries(MA_SPALTEN)) {
    if (getragen ? !getragen.includes(feld) : (row[spalte] === null || row[spalte] === undefined)) continue;
    z[feld] = spalteLesen(feld, row[spalte]); felder.push(feld);
  }
  return { zeile: z, felder };
}

/** Une colonne relue redevient la valeur que la fiche portait : un `numeric`
 *  peut arriver en chaîne selon le client, un `date` arrive déjà en jour nu. */
function spalteLesen(feld, v) {
  if (MA_TYPEN[feld] === "zahl" && typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

/** LA FICHE ENTIÈRE depuis sa ligne — ce que l'application lira le jour où
 *  la ligne est la source : les colonnes que la fiche portait, puis `weitere`
 *  (les champs sans colonne, à l'identique), et l'id = la clé. Rend `null`
 *  pour une ligne sans clé : sans id il n'y a pas de fiche. */
export function ficheAusZeile(row) {
  if (!row || !row.source_key) return null;
  const { zeile } = maZeileLesen(row);
  const fiche = { id: String(row.source_key) };
  for (const feld of MA_FELDER) if (vorhanden(zeile, feld)) fiche[feld] = zeile[feld];
  const weitere = row.weitere;
  if (weitere && typeof weitere === "object" && !Array.isArray(weitere))
    for (const [k, v] of Object.entries(weitere)) if (k !== "id") fiche[k] = v;
  return fiche;
}

/** LA LIGNE D'UN DEPART, et elle est la COPIE EXACTE de ce que
 *  `uebernahme_stammdaten()` ecrit (migration 20260929004000, bloc ②).
 *
 *  POURQUOI A L'IDENTIQUE, et non « mieux ». Le deversement se rejoue avant
 *  chaque bascule. Si l'application ecrivait un depart autrement que la
 *  fonction SQL, le second passage du deversement CHANGERAIT la ligne — et
 *  une recette qui change quelque chose au second passage n'est pas
 *  idempotente, ce que la maison a deja paye deux fois. On copie donc la
 *  regle du SQL, y compris sa convention de `getragene_felder` (`datum`, le
 *  nom du champ DU REGISTRE, et non `austritt`, le nom de la colonne) : la
 *  divergence est MESUREE et dite dans le rapport, elle n'est pas corrigee
 *  d'un seul cote.
 *
 *  `sd_text` accepte toute chaine, y compris vide : un `personalnr: ""` du
 *  registre entre donc en colonne et compte comme porte. Cette fonction fait
 *  pareil, pour la meme raison. */
export function austrittZeileBauen(ref, eintrag) {
  const e = eintrag || {};
  const name = typeof e.name === "string" ? e.name : null;
  if (!clean(name)) throw new Error("austritt: name fehlt (" + ref + ")");
  const genommen = ["name"];
  const row = { source_key: maQuelle(ref), name, aktiv: false, planbar: false };
  if (istNackterTag(e.datum)) { row.austritt = e.datum; genommen.push("datum"); }
  for (const feld of ["personalnr", "steuerklasse", "vertrag"]) {
    if (typeof e[feld] === "string") { row[feld] = e[feld]; genommen.push(feld); }
  }
  const rest = {};
  for (const [k, v] of Object.entries(e)) if (!genommen.includes(k)) rest[k] = v;
  row.weitere = Object.keys(rest).length ? rest : null;
  row.getragene_felder = genommen;
  return row;
}

/** Une personne qui part : sa ligne s'eteint, elle ne disparait pas. */
export async function austrittZeileSchreiben(ref, eintrag) {
  await zeileSchreiben("mitarbeiter", austrittZeileBauen(ref, eintrag), "source_key");
}

export function lohnsatzZeileBauen(z) {
  return {
    source_key: lohnsatzQuelle(z.ref, z.art, z.funktion),
    mitarbeiter_ref: z.ref, art: z.art,
    funktion: z.art === "grundlohn" ? null : z.funktion,
    satz: z.satz, gueltig_ab: z.gueltigAb || SEIT_IMMER,
  };
}

export function funktionszusatzZeileBauen(z) {
  return {
    source_key: funktionszusatzQuelle(z.funktion),
    funktion: z.funktion, zusatz: z.zusatz, gueltig_ab: z.gueltigAb || SEIT_IMMER,
  };
}

/** De plusieurs dates d'effet, celle qui vaut AUJOURD'HUI. Le blob n'a jamais
 *  eu cette dimension : tant que les lignes viennent du KV elles portent
 *  toutes `1970-01-01` et ce tri ne change rien. Le jour où un barème sera
 *  daté, c'est ici que la lecture le prendra en compte — pas dans un appelant. */
export function gueltigeZeilen(zeilen, heute, schluessel) {
  const tag = heute || new Date().toISOString().slice(0, 10);
  const beste = new Map();
  for (const r of zeilen || []) {
    const ab = String(r.gueltig_ab || SEIT_IMMER);
    if (ab > tag) continue;
    const k = schluessel(r);
    const alt = beste.get(k);
    if (!alt || String(alt.gueltig_ab || SEIT_IMMER) < ab) beste.set(k, r);
  }
  return [...beste.values()];
}

// ===========================================================================
//  ② LE RESEAU — une ligne par unité de métier, jamais un bloc.
// ===========================================================================

/** Un `upsert` d'UNE ligne. Il jette : l'appelant décide s'il avale ou non
 *  (le miroir best-effort avale, la lecture non). */
async function zeileSchreiben(tabelle, row, konflikt) {
  const supabase = await sb();
  const { error } = await supabase.from(tabelle).upsert(row, { onConflict: konflikt });
  if (error) throw new Error(tabelle + ": " + error.message);
}

async function tabelleLesen(tabelle, spalten) {
  const supabase = await sb();
  const { data, error } = await supabase.from(tabelle).select(spalten);
  if (error) throw new Error(tabelle + ": " + error.message);
  return data || [];
}

/** UNE personne, UNE ligne. C'est le geste que le §5 du relevé U14 réclame :
 *  deux mains sur deux salariés différents ne se croisent plus. */
export async function mitarbeiterZeileSchreiben(z) {
  await zeileSchreiben("mitarbeiter", maZeileBauen(z), "source_key");
}

/** La Zuordnung d'UNE personne : les lignes qui manquent sont posées, celles
 *  qui ne sont plus attribuées sont retirées. Le retrait est NOMMÉ (on liste
 *  d'abord) et jamais un `delete` en aveugle sur le salarié. */
export async function maFunktionenSchreiben(uuid, funktionen) {
  const supabase = await sb();
  const soll = [...new Set((funktionen || []).map((f) => clean(f)).filter(Boolean))];
  const { data, error } = await supabase.from("ma_funktionen")
    .select("funktion").eq("mitarbeiter_id", uuid);
  if (error) throw new Error("ma_funktionen: " + error.message);
  const ist = (data || []).map((r) => r.funktion);
  for (const f of soll) {
    if (ist.includes(f)) continue;
    await zeileSchreiben("ma_funktionen", { mitarbeiter_id: uuid, funktion: f },
      "mitarbeiter_id,funktion");
  }
  for (const f of ist) {
    if (soll.includes(f)) continue;
    const { error: e2 } = await supabase.from("ma_funktionen").delete()
      .eq("mitarbeiter_id", uuid).eq("funktion", f);
    if (e2) throw new Error("ma_funktionen: " + e2.message);
  }
}

export async function maFunktionenLesen(uuid) {
  const supabase = await sb();
  const { data, error } = await supabase.from("ma_funktionen")
    .select("funktion").eq("mitarbeiter_id", uuid);
  if (error) throw new Error("ma_funktionen: " + error.message);
  return (data || []).map((r) => r.funktion);
}

/** Le permis d'UNE personne. La table a `mitarbeiter_id` pour clé primaire
 *  (`20260724130000` l.54) : c'est une ligne par homme, pas un blob. */
export async function fuehrerscheinZeileSchreiben(uuid, fs) {
  await zeileSchreiben("fuehrerscheine", {
    mitarbeiter_id: uuid,
    nummer: fs && fs.nummer != null ? fs.nummer : null,
    klasse: (fs && fs.klasse) || "B",
    gueltig_bis: (fs && fs.gueltigBis) || null,
    geprueft_am: (fs && fs.geprueftAm) || null,
    geprueft_von: (fs && fs.geprueftVon) || null,
    privat_auto: !!(fs && fs.privatAuto),
  }, "mitarbeiter_id");
}

export async function fuehrerscheinLesen(uuid) {
  const supabase = await sb();
  const { data, error } = await supabase.from("fuehrerscheine")
    .select("nummer,klasse,gueltig_bis,geprueft_am,geprueft_von,privat_auto")
    .eq("mitarbeiter_id", uuid);
  if (error) throw new Error("fuehrerscheine: " + error.message);
  const r = (data || [])[0];
  if (!r) return null;
  return {
    nummer: r.nummer || "", klasse: r.klasse || "B",
    gueltigBis: r.gueltig_bis || "", geprueftAm: r.geprueft_am || "",
    geprueftVon: r.geprueft_von || "", privatAuto: !!r.privat_auto,
  };
}

/** UN interlocuteur de chantier. La table n'a PAS de `source_key`
 *  (`20260717000002` l.134) : l'unicité se fait donc sur le couple
 *  (chantier, nom), et c'est une faiblesse NOMMÉE, pas un choix — deux
 *  homonymes sur un chantier se confondraient. Voir « offen ». */
export async function ansprechpartnerZeileSchreiben(baustelleUuid, ap) {
  const supabase = await sb();
  const name = clean(ap && ap.name);
  if (!baustelleUuid || !name) return;
  const { data, error } = await supabase.from("ansprechpartner")
    .select("id").eq("baustelle_id", baustelleUuid).eq("name", name);
  if (error) throw new Error("ansprechpartner: " + error.message);
  const row = {
    baustelle_id: baustelleUuid, name,
    tel: (ap && ap.tel) || null, email: (ap && ap.email) || null,
    funktion: (ap && ap.funktion) || null,
  };
  if (data && data.length) {
    const { error: e2 } = await supabase.from("ansprechpartner").update(row).eq("id", data[0].id);
    if (e2) throw new Error("ansprechpartner: " + e2.message);
    return;
  }
  const { error: e3 } = await supabase.from("ansprechpartner").insert(row);
  if (e3) throw new Error("ansprechpartner: " + e3.message);
}

export async function ansprechpartnerLesen(baustelleUuid) {
  const supabase = await sb();
  const { data, error } = await supabase.from("ansprechpartner")
    .select("name,tel,email,funktion").eq("baustelle_id", baustelleUuid);
  if (error) throw new Error("ansprechpartner: " + error.message);
  return (data || []).map((r) => ({
    name: r.name, tel: r.tel || "", email: r.email || "", funktion: r.funktion || "",
  }));
}

export async function lohnsatzZeileSchreiben(z) {
  await zeileSchreiben("lohn_stundensaetze", lohnsatzZeileBauen(z), "source_key");
}

export async function funktionszusatzZeileSchreiben(z) {
  await zeileSchreiben("lohn_funktionszusaetze", funktionszusatzZeileBauen(z), "source_key");
}

/** LA LECTURE des deux domaines, ligne par ligne. Rend le `satz` que
 *  `stammdatenFuegen` et `lohnsaetzeFuegen` savent recoller, plus la carte
 *  des uuid (le pont entre l'id du KV et la clé étrangère des tables). */
export async function stammdatenSatzLesen({ heute = null } = {}) {
  const maRows = await tabelleLesen("mitarbeiter",
    "id,source_key,weitere,getragene_felder," + Object.values(MA_SPALTEN).join(","));
  const mitarbeiter = [];
  const zeilenFelder = {};
  const uuids = {};
  for (const row of maRows) {
    // Sans clé, pas de pont vers une fiche : la ligne n'est pas lue.
    if (!row.source_key) continue;
    const { zeile, felder } = maZeileLesen(row);
    mitarbeiter.push(zeile);
    if (felder.length) zeilenFelder[zeile.ref] = felder;
    if (row.id) uuids[zeile.ref] = row.id;
  }
  const satzRows = gueltigeZeilen(
    await tabelleLesen("lohn_stundensaetze", "mitarbeiter_ref,art,funktion,satz,gueltig_ab"),
    heute, (r) => r.mitarbeiter_ref + "|" + r.art + "|" + (r.funktion || ""));
  const zusatzRows = gueltigeZeilen(
    await tabelleLesen("lohn_funktionszusaetze", "funktion,zusatz,gueltig_ab"),
    heute, (r) => r.funktion);
  return {
    mitarbeiter, zeilenFelder, uuids,
    loehne: satzRows.map((r) => ({
      ref: r.mitarbeiter_ref, art: r.art, funktion: r.funktion, satz: Number(r.satz),
    })),
    funktionsZusaetze: zusatzRows.map((r) => ({ funktion: r.funktion, zusatz: Number(r.zusatz) })),
  };
}

/** 06.11.2026 · LOT notfall-sakra — LES COLONNES DU CHEMIN NOTFALL.
 *  Seulement des colonnes que 20260718400000_p5 (§11) accorde à
 *  `authenticated` : un Mitarbeiter qui appuie sur Notfall n'a pas le droit
 *  de lire pin, geburtstag, personalnr… et la lecture entière
 *  (`stammdatenSatzLesen`) lui répondait 403 (42501) — l'alerte partait sans
 *  Sakra. Le banc `notfall-sakra-spalten-pglite` tient cette liste dans le grant. */
export const NOTFALL_MA_SPALTEN = "id,source_key,name,tel,funktionen,aktiv,deleted_at";

/** La lecture DÉDIÉE du chemin Notfall : ce dont `sakraOf`/`maByName` ont
 *  besoin (nom, téléphone, fonctions), sous la forme d'un `sd` —
 *  `id` = la clé de la fiche (`source_key`), comme les cellules du plan
 *  (`maId`) et l'adresse `ma:<id>` de la Glocke. Les vivants seulement,
 *  comme `sd.mitarbeiter`. Jette en cas d'erreur. */
export async function notfallMitarbeiterLesen() {
  const rows = await tabelleLesen("mitarbeiter", NOTFALL_MA_SPALTEN);
  const mitarbeiter = [];
  for (const r of rows) {
    if (!r || !r.source_key || r.deleted_at || r.aktiv === false) continue;
    mitarbeiter.push({
      // Une clé reprise avec le préfixe « ma: » (même tolérance que
      // `ma_von_source`) : sans ce retrait, l'adresse devenait « ma:ma:… »
      // et la glocke n'atteignait personne.
      id: String(r.source_key).replace(/^ma:/, ""), uuid: r.id || null, name: r.name || "", tel: r.tel || "",
      funktionen: Array.isArray(r.funktionen) ? r.funktionen : [],
    });
  }
  return { mitarbeiter };
}

/** LE MIROIR D'ECRITURE, ligne par ligne, derrière `dualSchreiben()` —
 *  l'appelant décide, ce module n'interroge aucun drapeau. Best-effort au
 *  sens strict : une ligne qui échoue est NOMMÉE dans le compte rendu, elle
 *  n'emporte pas les autres, et elle ne fait jamais échouer la saisie qui
 *  est déjà, elle, posée dans le KV. */
export async function stammdatenSatzSchreiben(satz, lohnSatz) {
  const bericht = { geschrieben: 0, fehler: [] };
  const tue = async (was, f) => {
    try { await f(); bericht.geschrieben += 1; }
    catch (e) { bericht.fehler.push({ was, grund: String((e && e.message) || e) }); }
  };
  for (const z of (satz && satz.mitarbeiter) || [])
    await tue("mitarbeiter|" + z.ref, () => mitarbeiterZeileSchreiben(z));
  for (const z of (lohnSatz && lohnSatz.loehne) || [])
    await tue("lohn_stundensaetze|" + z.ref + "|" + z.art + "|" + (z.funktion || ""),
      () => lohnsatzZeileSchreiben(z));
  for (const z of (lohnSatz && lohnSatz.funktionsZusaetze) || [])
    await tue("lohn_funktionszusaetze|" + z.funktion, () => funktionszusatzZeileSchreiben(z));
  return bericht;
}

// ============================================================
//  CE QU'IL FAUDRA POUR BASCULER — les pièces du §4 d'U14, mises à jour le 29.09.
//   ① FAIT (mesure 32, A3) : aucune fonction n'avait jamais tourné, les douze
//      tables cibles étaient vides. FAIT (29.09) : `uebernahme_stammdaten()`
//      (migration 20260929004000) déverse fiches et registre des départs,
//      une ligne par personne, clé = id du bloc, rejouable sans doubler.
//   ② FAIT (29.09) : les colonnes manquantes sont posées, plus `weitere` et
//      `getragene_felder`. `ficheAusZeile` reconstruit la fiche entière.
//   ③ L'ÉCRITURE LIGNE PAR LIGNE D'ABORD : tant que l'application écrit le
//      blob en premier et ne fait des lignes qu'un miroir, lire les lignes
//      montrerait, au premier miroir en échec, la valeur d'AVANT la saisie.
//      La bascule de lecture vient donc APRÈS le geste rows-first dans
//      App.jsx (fenêtre suivante), avec `uebernahme_stammdaten()` rejouée
//      juste avant.
//   ④ Le drapeau : `app_config.read_from.verwaltung` et `.lohn` à `tables`,
//      un domaine à la fois, chacun prouvé à l'écran avant le suivant.
// ============================================================

// ============================================================
//  10.10.2026 · WORTLAUT 532, DOMAINE 3 — LA FICHE S'ÉCRIT DANS SA LIGNE,
//  PAR LA FONCTION SERVEUR, ET LE BLOC SUIT EN COPIE.
//
//  `stammdaten_fiche_schreiben` (migration 20261010130000) écrit les fiches
//  d'un geste en une transaction, chacune sur la version LUE de sa ligne. La
//  règle « fiche → ligne » est celle de la reprise du 29.09, au serveur, une
//  seule fois : le client envoie la fiche telle que le bloc la porte.
// ============================================================

/** Deux fiches disent-elles la même chose ? Ordre des clés indifférent, à
 *  toute profondeur ; `undefined` et absent se valent (JSON). */
export function ficheGleich(a, b) {
  const tri = (v) => (Array.isArray(v) ? v.map(tri)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, tri(v[k])])) : v);
  return JSON.stringify(tri(a == null ? null : a)) === JSON.stringify(tri(b == null ? null : b));
}

/** Les fiches ENTIÈRES de certaines lignes (`refs`), ou de toutes (`null`),
 *  avec leur version : `ref → {fiche, version}`. Une fiche sans ligne n'est
 *  pas dans la carte.
 *
 *  PAR LA FONCTION SERVEUR, PAS PAR UN `select`. `mitarbeiter` est lisible
 *  colonne par colonne depuis le 18.07 ; la PIN, la paie et `fiche_version`
 *  n'y sont pas (relevé de Proprietaire au staging, 10.10 : « mitarbeiter
 *  permission denied »). `stammdaten_fichen_lesen` (migration 20261010140000)
 *  rend la fiche entière à qui peut l'écrire, et refuse les autres
 *  (`code = "kein_recht"`). Jette en cas d'erreur. */
export async function fichenZeilenLesen(refs) {
  const liste = refs == null ? null : [...new Set(refs.map(String))];
  if (liste && !liste.length) return new Map();
  fix403Tor.stammdatenFichen(); const supabase = await sb();   // ROUGES 403 (18.12) : clé fix:403_rest_1218, garde client (src/lib/fix403.js)
  const { data, error } = await supabase.rpc("stammdaten_fichen_lesen", { p_refs: liste });
  if (error) {
    const e = new Error("stammdaten_fichen_lesen: " + error.message);
    if (error.code === "42501") e.code = "kein_recht";
    throw e;
  }
  return new Map((Array.isArray(data) ? data : []).filter((r) => r && r.source_key)
    .map((r) => [String(r.source_key), { fiche: ficheAusZeile(r), version: Number(r.fiche_version || 0) }]));
}

/** `[{fiche, version} | {ref, austritt, version}]` → les lignes, en une
 *  transaction. Le refus garde son nom : `code` vaut `fiche_geaendert` (la
 *  ligne `ref` a bougé depuis la lecture) ou `kein_recht`. */
export async function fichenSchreiben(liste) {
  if (!liste || !liste.length) return { ok: true, fichen: [] };
  const supabase = await sb();
  const { data, error } = await supabase.rpc("stammdaten_fiche_schreiben", { p_liste: liste });
  if (error) {
    const e = new Error("stammdaten_fiche_schreiben: " + error.message);
    if (error.code === "PT409" || error.code === "40001" || /fiche_geaendert/.test(error.message || "")) { e.code = "fiche_geaendert"; e.ref = error.details || null; }
    else if (error.code === "42501") e.code = "kein_recht";
    throw e;
  }
  return data || { ok: true, fichen: [] };
}

// ============================================================
//  10.10.2026 · WORTLAUT 532 — LES STUNDENLÖHNE DANS LEURS LIGNES.
//  `lohnsatz_schreiben` (migration 20261010150000) : les taux d'un geste en
//  une transaction, chacun sur la valeur LUE par la page (`alt`).
// ============================================================

/** Un taux tel que la base le garde : quatre décimales (numeric(12,4)). */
export const satzGerundet = (v) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10000) / 10000 : null);

/** Les lignes « depuis toujours » (1970-01-01) des deux barèmes :
 *  `{ saetze: Map<clé, {ref, art, funktion, satz}>, zusaetze: Map<clé, {funktion, zusatz}> }`.
 *  Un profil sans `lohnsatz.select` reçoit deux cartes vides (la RLS filtre,
 *  elle ne refuse pas) : l'appelant ne doit pas y lire « aucun taux ». */
export async function lohnZeilenLesen() {
  const saetze = new Map();
  for (const r of await alleZeilenLesen("lohn_stundensaetze", "source_key,mitarbeiter_ref,art,funktion,satz,gueltig_ab"))   // K3-STUNDENLOHN : toutes les pages (voir en fin de fichier)
    if (r.source_key && String(r.gueltig_ab || SEIT_IMMER).slice(0, 10) === SEIT_IMMER)
      saetze.set(r.source_key, { ref: r.mitarbeiter_ref, art: r.art, funktion: r.funktion || null, satz: Number(r.satz) });
  const zusaetze = new Map();
  for (const r of await alleZeilenLesen("lohn_funktionszusaetze", "source_key,funktion,zusatz,gueltig_ab"))
    if (r.source_key && String(r.gueltig_ab || SEIT_IMMER).slice(0, 10) === SEIT_IMMER)
      zusaetze.set(r.source_key, { funktion: r.funktion, zusatz: Number(r.zusatz) });
  return { saetze, zusaetze };
}

/** `[{ref, art, funktion, satz, alt} | {zusatz_funktion, zusatz, alt}]` → les
 *  lignes, en une transaction. `code` : `satz_geaendert` (`ref` = la clé) ou
 *  `kein_recht`. */
export async function lohnSchreiben(liste) {
  if (!liste || !liste.length) return { ok: true, geschrieben: 0 };
  const supabase = await sb();
  const { data, error } = await supabase.rpc("lohnsatz_schreiben", { p_liste: liste });
  if (error) {
    const e = new Error("lohnsatz_schreiben: " + error.message);
    if (error.code === "PT409" || error.code === "40001" || /satz_geaendert/.test(error.message || "")) { e.code = "satz_geaendert"; e.ref = error.details || null; }
    else if (error.code === "42501") e.code = "kein_recht";
    throw e;
  }
  return data || { ok: true, geschrieben: 0 };
}

/** R354 (a') · 28.10.2026 — die Zeilen dieser BÜRO-Fiches aus dem KV nachziehen
 *  (`stammdaten_buero_zeilen_nachziehen`, 20261030310000 : lohn.write, der Inhalt
 *  kommt vom Server aus app:stammdaten, Baustellen-Fiches → 42501). Jette en cas d'erreur. */
export async function bueroZeilenNachziehen(refs) {
  const liste = [...new Set((refs || []).map(String))];
  if (!liste.length) return { ok: true, fichen: [] };
  const supabase = await sb();
  const { data, error } = await supabase.rpc("stammdaten_buero_zeilen_nachziehen", { p_refs: liste });
  if (error) {
    const e = new Error("stammdaten_buero_zeilen_nachziehen: " + error.message);
    if (error.code === "42501") e.code = "kein_recht";
    throw e;
  }
  return data || { ok: true, fichen: [] };
}

// ============================================================
//  K3-STUNDENLOHN · 30.10.2026 (Meldung Nr. 12) — LES BARÈMES SE LISENT EN
//  ENTIER. PostgREST coupe une sélection sans `range` à `max_rows` (1000 par
//  défaut chez Supabase) ; la production porte 1549 taux (docs/EXT-DOMAENEN-EF.md:194).
//  `lohnZeilenLesen` rendait donc une table tronquée, et chaque taux au-delà
//  de la coupe partait avec `alt: null` — refusé (`satz_geaendert`) par une
//  ligne qui existe. Une réponse plus courte qu'une page est la table entière :
//  c'est EXACTEMENT la lecture d'avant (une requête). Une page pleine peut être
//  coupée : on relit alors par pages, dans un ordre stable (`source_key`,
//  unique), jusqu'à une page incomplète. Le jour est comparé sur ses dix
//  premiers caractères : une date rendue avec son heure reste « depuis toujours ».
// ============================================================
const SEITE = 1000;
async function alleZeilenLesen(tabelle, spalten) {
  const erste = await tabelleLesen(tabelle, spalten);
  if (erste.length < SEITE) return erste;
  const supabase = await sb();
  const aus = [];
  for (let ab = 0; ; ab += SEITE) {
    const { data, error } = await supabase.from(tabelle).select(spalten).order("source_key").range(ab, ab + SEITE - 1);
    if (error) throw new Error(tabelle + ": " + error.message);
    const seite = data || [];
    aus.push(...seite);
    if (seite.length < SEITE) return aus;
  }
}
import { fix403Tor } from "../../lib/fix403.js";   // ROUGES 403 (18.12) — import en bas (aucune ligne du haut ne bouge)
