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
export const MA_QUELLE_PRAEFIX = "app:stammdaten|mitarbeiter|";
export const maQuelle = (id) => MA_QUELLE_PRAEFIX + id;
export const lohnsatzQuelle = (ref, art, funktion) =>
  "state:lohnsaetze|loehne|" + ref + "|" + art + (funktion ? "|" + funktion : "");
export const funktionszusatzQuelle = (funktion) =>
  "state:lohnsaetze|funktionsZusaetze|" + funktion;

/** Les champs du Mitarbeiter que la table PEUT porter, et leur colonne.
 *  Tout ce qui n'est pas ici reste dans le blob — `personalnr`, `vertrag`,
 *  `steuerklasse` et `sprache` en tête, faute de colonne. */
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
};
const MA_FELDER = Object.keys(MA_SPALTEN);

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
      if (MA_FELDER.includes(k) && v !== null && v !== undefined) {
        zeile[k] = v; gehalten.push(k);
      } else { rest[k] = v; }
    }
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
  return row;
}

/** Le salarié que porte une ligne `mitarbeiter`, plus la liste des champs que
 *  la ligne renseigne vraiment. Cette liste sert au DIAGNOSTIC et au banc de
 *  tour complet ; elle ne commande pas la reconstruction du blob, qui suit
 *  `rest.tabellenFelder` (voir l'en-tête : une colonne `not null` ne sait pas
 *  dire « absent »). */
export function maZeileLesen(row) {
  const ref = String(row.source_key || "").startsWith(MA_QUELLE_PRAEFIX)
    ? String(row.source_key).slice(MA_QUELLE_PRAEFIX.length)
    : "";
  const z = { ref, uuid: row.id || null };
  const felder = [];
  for (const [feld, spalte] of Object.entries(MA_SPALTEN))
    if (row[spalte] !== null && row[spalte] !== undefined) { z[feld] = row[spalte]; felder.push(feld); }
  return { zeile: z, felder };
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
    "id,source_key," + Object.values(MA_SPALTEN).join(","));
  const mitarbeiter = [];
  const zeilenFelder = {};
  const uuids = {};
  for (const row of maRows) {
    if (!String(row.source_key || "").startsWith(MA_QUELLE_PRAEFIX)) continue;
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
//  CE QU'IL FAUDRA POUR BASCULER — les trois pièces du §4 d'U14.
//   ① Le déversement : compter d'abord les lignes en production (mesure 32),
//      puis exécuter les fonctions de déversement par service_role. Tant que
//      ce comptage n'est pas fait, l'état de remplissage reste INCONNU.
//   ② Quatre colonnes manquantes sur `mitarbeiter` : `personalnr`, `vertrag`,
//      `steuerklasse`, `sprache`. Sans elles la lecture « tables » reste une
//      surcouche du blob.
//   ③ Le drapeau : `app_config.read_from.verwaltung` et `.lohn` à `tables`,
//      un domaine à la fois, chacun prouvé à l'écran avant le suivant.
// ============================================================
