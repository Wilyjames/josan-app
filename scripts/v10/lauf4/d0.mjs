// ============================================================
//  LAUF 4 · LE D0 DE LA FENÊTRE 25.11 AU 16.12.2026 (lot K15, Wortlaut 540).
//
//  12.10.2026. `scripts/v10/kampagne/diagnose-d0.mjs` (LAUF 3) lisait
//  `plan:week:KW42` et `plan:week:KW43`, deux clefs qui n'existent pas (les
//  vraies clefs sont `plan:week:DD.MM-DD.MM.YY`) : son « porteUnPlan: false »
//  était faux, et il ne lisait ni la fenêtre du LAUF 4 ni les tables du lot
//  532 (relevé M2, RAPPORTS/M2-PHASE-E.md §5.4). Cet outil le remplace POUR CE
//  LAUF : même porte, même garde SELECT seul, mais sur les quatre semaines de
//  la fenêtre (25.11 au 16.12.2026) et sur les tables ET le KV.
//
//  CE QU'IL AJOUTE À `schnappschuss.mjs` : un découpage par JOUR de la
//  fenêtre (Schichten, Bestätigungen, Vorschüsse, LN, cloche), au lieu de
//  l'état courant de tout le monde. Les comparaisons tables/KV du planning
//  réutilisent `planVergleichen` et `datumVersatz` à l'identique.
//
//  LES VORSCHÜSSE N'ONT PAS DE TABLE (lot 532 ne porte que planning, cloche,
//  fiches, taux) : ils se lisent au KV seul (`state:sonstige_antraege`,
//  SONSTIGE_KEY). LES BESTÄTIGUNGEN ONT LEURS TABLES DEPUIS LE 12.09
//  (schicht_bestaetigungen, wochen_bestaetigungen, migration M1) MAIS AUCUNE
//  ÉCRITURE N'Y PART ENCORE (mesuré par M2 : 0 ligne dans les deux) : l'outil
//  lit les deux, et NOMME l'écart si les tables portent des lignes pour la
//  fenêtre alors que le KV en porte d'autres (silence tant que les tables
//  restent vides, ce n'est pas un défaut, c'est l'état connu).
//
//  LES LN SE DATENT PAR LA CLEF DE LEUR SCHICHT (`source_key`, jamais par
//  `schichten.datum`) : `plan:<tag>:b<i>:t<d>` donne le tag et le jour `d`,
//  d'où la date par `tagZuMontag(tag) + d`, exactement la règle du planning.
//
//  Usage (sur le PC, depuis un arbre qui porte `.env`) :
//    node scripts/v10/lauf4/d0.mjs --staging [--aus <dossier>] [--ersetzen]
//  Toute autre cible (--production, --prod, --miroir) est refusée.
//  Écrit : docs/AUTOPILOT/VT2609/LAUF-4/DIAGNOSE-D0-LAUF4.json (lecture seule
//  du staging ; distinct du relevé manuel D0-LAUF-4.json de l'agent M2, que
//  cet outil ne touche pas).
// ============================================================
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import {
  RACINE, LAUF4_DIR, WELT, weltPruefen, porteOeffnen, pruefeSelect, stabil, zaehlen,
  zeit, berlinTag, plusTage, tageZwischen, tagZuMontag, montagZuTag, montagVon,
  wocheAusTabellen, schichtenDerWoche, datumVersatz, planVergleichen, ecartsTrier,
  alsText, schreiben, imDepot,
} from "./schnappschuss.mjs";

const P = (v) => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };

// ------------------------------------------------------------
//  1. La fenêtre : 25.11.2026 (J0) au 16.12.2026, et ses semaines.
// ------------------------------------------------------------
export const FENSTER = Object.freeze({ j0: "2026-11-25", von: "2026-11-26", bis: "2026-12-16" });

/** Les tags de semaine (format du magasin) qui touchent la fenêtre, du lundi
 *  du J0 à celui du dernier jour. */
export function semainesDeLaFenetre() {
  const tags = [];
  for (let m = montagVon(FENSTER.j0); m <= montagVon(FENSTER.bis); m = plusTage(m, 7)) tags.push(montagZuTag(m));
  return tags;
}
/** Les jours de la fenêtre, dans l'ordre. */
export function joursDeLaFenetre() {
  const jours = [];
  for (let j = FENSTER.j0; j <= FENSTER.bis; j = plusTage(j, 1)) jours.push(j);
  return jours;
}
const dansLaFenetre = (jour) => !!jour && jour >= FENSTER.j0 && jour <= FENSTER.bis;

// ------------------------------------------------------------
//  2. Les requêtes propres au D0 (le reste vient de schnappschuss.mjs)
// ------------------------------------------------------------
export const ABFRAGEN_D0 = Object.freeze({
  read_from: "select value from public.app_config where key = 'read_from'",
  plan_wochen: "select id, tag, monday::text as monday, version::text as version, kopf, struktur_hash, deleted_at::text as deleted_at from public.plan_wochen order by tag",
  plan_bloecke: "select b.id, b.woche_id, b.block_index, b.kasten, b.material, b.zeilen_anzahl, b.inhalt_hash from public.plan_bloecke b order by b.woche_id, b.block_index",
  schichten: "select s.id, s.woche_id, s.block_id, s.wochentag, s.datum::text as datum, s.roh, s.status::text as status, s.belegt, s.source_key from public.schichten s where s.woche_id is not null order by s.source_key",
  schicht_zeilen: "select z.schicht_id, z.zeilen_index, z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where s.woche_id is not null order by z.schicht_id, z.zeilen_index",
  kv_wochen: `select key, value::text as value, updated_at::text as updated_at from public.app_state where key = any(array[${semainesDeLaFenetre().map((t) => `'plan:week:${t}'`).join(", ")}])`,
  schicht_bestaetigungen: "select woche_tag, schicht_key, status::text as status, quelle::text as quelle, entschieden_am::text as entschieden_am from public.schicht_bestaetigungen order by woche_tag, schicht_key",
  wochen_bestaetigungen: "select woche_tag, bestaetigt_am::text as bestaetigt_am, quelle::text as quelle from public.wochen_bestaetigungen order by woche_tag",
  kv_conf2: "select value::text as value from public.app_state where key = 'state:conf2'",
  kv_conf: "select value::text as value from public.app_state where key = 'state:conf'",
  kv_anwesen: "select value::text as value from public.app_state where key = 'state:anwesen'",
  kv_antraege: "select value::text as value from public.app_state where key = 'state:sonstige_antraege'",
  ln: "select l.status::text as status, l.version, split_part(s.source_key, ':', 2) as tag, split_part(s.source_key, ':', 4) as tjour, l.updated_at::text as updated_at from public.leistungsnachweise l join public.schichten s on s.id = l.schicht_id order by s.source_key",
  kv_dokumente: "select value::text as value from public.app_state where key = 'state:dokumente'",
  glocke: "select coalesce(n.quelle_id, n.id::text) as avis, n.typ, n.created_at::text as created_at, count(*) as zeilen, count(*) filter (where n.zurueckgezogen_am is null) as offen from public.notifications n group by 1, 2, 3 order by 3",
  kv_notifv2: "select value::text as value from public.app_state where key = 'state:notifv2'",
  groesse: "select pg_database_size(current_database()) as base, pg_total_relation_size('public.app_state') as app_state",
});

export async function lesen(lire) {
  const roh = {};
  for (const [nom, q] of Object.entries(ABFRAGEN_D0)) { pruefeSelect(q); roh[nom] = await lire(q, nom); }
  return roh;
}

// ------------------------------------------------------------
//  3. Les Schichten de la fenêtre : tables ET KV, datées par la semaine
// ------------------------------------------------------------
/** `{ tag -> { tabellen: [...], kv: [...] } }`, chaque Schicht datée par le
 *  tag et le jour (jamais par `schichten.datum`). */
export function schichtenFenetre(roh) {
  const wochen = new Map((roh.plan_wochen || []).filter((w) => !w.deleted_at).map((w) => [w.tag, w]));
  const kvParTag = new Map((roh.kv_wochen || []).map((r) => [r.key.slice("plan:week:".length), P(r.value)]));
  const out = {};
  for (const tag of semainesDeLaFenetre()) {
    const w = wochen.get(tag) || null;
    const tab = w ? wocheAusTabellen(w, roh.plan_bloecke, roh.schichten, roh.schicht_zeilen) : null;
    const kv = kvParTag.get(tag) || null;
    out[tag] = {
      tabellen: (tab ? schichtenDerWoche(tag, tab) : []).filter((s) => dansLaFenetre(s.datum)),
      kv: (kv ? schichtenDerWoche(tag, kv) : []).filter((s) => dansLaFenetre(s.datum)),
    };
  }
  return out;
}

// ------------------------------------------------------------
//  4. Bestätigungen, Vorschüsse, LN, cloche : datés et bornés à la fenêtre
// ------------------------------------------------------------
/** Les entrées de `state:conf2` (par personne et semaine) dont le jour
 *  d'écriture (`ts`) tombe dans la fenêtre. `nach_tag` compte par jour. */
function kvConfParTag(valeur) {
  const v = P(valeur) || {};
  const lignes = [];
  for (const [entree, bloc] of Object.entries(v)) {
    const tag = entree.split("_")[0];
    for (const [schicht, s] of Object.entries((bloc && bloc.schichten) || {})) {
      const jour = berlinTag(s.ts);
      if (dansLaFenetre(jour)) lignes.push({ tag, schicht, statut: s.st, jour });
    }
  }
  return lignes;
}
function kvConfSimpleParTag(valeur) {
  const v = P(valeur) || {};
  return Object.entries(v).map(([entree, ts]) => ({ tag: entree.split("_")[0], jour: berlinTag(ts) })).filter((x) => dansLaFenetre(x.jour));
}
function kvAnwesenFenetre(valeur) {
  const v = P(valeur) || {};
  return Object.entries(v).map(([k, e]) => ({ cle: k, statut: e && e.st, jour: berlinTag(e && e.ts) })).filter((x) => dansLaFenetre(x.jour));
}

/** Les Vorschüsse (`typ === "vorschuss"`) créés dans la fenêtre (KV seul : ce
 *  domaine n'a pas de table dans le lot 532). */
export function vorschuesseFenetre(valeur) {
  const v = P(valeur) || {};
  const liste = Array.isArray(v.antraege) ? v.antraege : [];
  return liste.filter((a) => a && a.typ === "vorschuss" && dansLaFenetre(berlinTag(a.createdAt)))
    .map((a) => ({ id: a.id, ma: String(a.mitarbeiterId || "").toUpperCase(), betrag: a.betrag, statut: a.status, jour: berlinTag(a.createdAt) }));
}

/** Les lignes `leistungsnachweise` datées par leur Schicht (`source_key`),
 *  bornées à la fenêtre. */
export function lnFenetre(lignes) {
  return (lignes || []).map((r) => {
    const montag = tagZuMontag(r.tag);
    const d = Number(String(r.tjour || "").replace(/^t/, ""));
    const jour = montag && Number.isFinite(d) ? plusTage(montag, d) : null;
    return { statut: r.status, version: Number(r.version), tag: r.tag, jour };
  }).filter((r) => dansLaFenetre(r.jour));
}
/** Les versions de documents (LN, Checklisten…) nées dans la fenêtre. */
export function documentsFenetre(valeur) {
  const liste = P(valeur) || [];
  return (Array.isArray(liste) ? liste : []).filter((d) => dansLaFenetre(berlinTag(d && d.erstelltAm)))
    .map((d) => ({ id: d.id, version: d.version, vorlage: d.vorlage, jour: berlinTag(d.erstelltAm) }));
}

/** La cloche de la fenêtre : lignes des tables (par avis) et avis du KV, l'un
 *  et l'autre bornés par leur propre date (`c` / `created_at`). */
export function glockeFenetre(roh) {
  const tab = (roh.glocke || []).filter((g) => dansLaFenetre(berlinTag(g.created_at)));
  const kv = (P((roh.kv_notifv2 || [])[0] && roh.kv_notifv2[0].value) || []).filter((e) => dansLaFenetre(berlinTag(e && e.created_at)));
  const tabAvis = new Set(tab.map((g) => String(g.avis)));
  const kvIds = new Set(kv.map((e) => String(e.id)));
  return stabil({
    tables: { avis: tabAvis.size, zeilen: tab.reduce((s, g) => s + Number(g.zeilen || 0), 0), par_type: zaehlen(tab, (g) => g.typ) },
    kv: { avis: kv.length, par_type: zaehlen(kv, (e) => e.typ) },
    kv_sans_ligne: [...kvIds].filter((id) => !tabAvis.has(id)).length,
    tables_sans_kv: [...tabAvis].filter((id) => !kvIds.has(id)).length,
  });
}

// ------------------------------------------------------------
//  5. Assemble le D0
// ------------------------------------------------------------
export function d0Bauen(roh, { erzeugt = new Date().toISOString() } = {}) {
  const readFrom = stabil(P((roh.read_from || [])[0] && roh.read_from[0].value) || {});
  const sf = schichtenFenetre(roh);
  const wochen = new Map((roh.plan_wochen || []).filter((w) => !w.deleted_at).map((w) => [w.tag, w]));
  const kvParTag = new Map((roh.kv_wochen || []).map((r) => [r.key.slice("plan:week:".length), P(r.value)]));
  const ecarts = [];
  const semaines = {};
  for (const tag of semainesDeLaFenetre()) {
    const w = wochen.get(tag) || null;
    const tab = w ? wocheAusTabellen(w, roh.plan_bloecke, roh.schichten, roh.schicht_zeilen) : null;
    const kv = kvParTag.get(tag) || null;
    const v = planVergleichen(tag, tab, kv, readFrom.planung);
    ecarts.push(...v.ecarts);
    const dv = w ? datumVersatz(tag, w, roh.schichten) : null;
    if (dv && dv.urteil !== "juste" && dv.urteil !== "sans_objet")
      ecarts.push({ domaene: "planung", art: dv.urteil === "un_jour_de_retard" ? "date_un_jour_de_retard" : "date_decalee", ref: tag, spalte: "plan_wochen.monday/schichten.datum", versatz: dv });
    semaines[tag] = stabil({
      gilt: v.gilt, gleich_regel_der_app: v.gleich_regel_der_app, read_from: readFrom.planung || "kv",
      tabellen: { kaesten: tab ? tab.blocks.length : 0, schichten_fenetre: sf[tag].tabellen.length },
      kv: { kaesten: kv ? kv.blocks.length : 0, schichten_fenetre: sf[tag].kv.length },
      schichten_fenetre: { tabellen: sf[tag].tabellen, kv: sf[tag].kv },
      datum: dv,
    });
  }

  const conf2 = kvConfParTag(((roh.kv_conf2 || [])[0] || {}).value);
  const conf = kvConfSimpleParTag(((roh.kv_conf || [])[0] || {}).value);
  const anwesen = kvAnwesenFenetre(((roh.kv_anwesen || [])[0] || {}).value);
  const bestTables = { schicht: (roh.schicht_bestaetigungen || []).length, woche: (roh.wochen_bestaetigungen || []).length };
  if ((bestTables.schicht || bestTables.woche) && (conf2.length || conf.length))
    ecarts.push({ domaene: "bestaetigung", art: "tables_et_kv_toutes_deux_peuplees", ref: "fenetre", hinweis: "les deux sources portent des lignes : à comparer (pas encore outillé, les tables étaient vides au 11.10)" });

  const vorschuesse = vorschuesseFenetre(((roh.kv_antraege || [])[0] || {}).value);
  const ln = lnFenetre(roh.ln);
  const documents = documentsFenetre(((roh.kv_dokumente || [])[0] && roh.kv_dokumente[0].value));
  const glocke = glockeFenetre(roh);
  const g = (roh.groesse || [])[0] || {};

  return stabil({
    art: "D0-LAUF4", fenetre: FENSTER, erzeugt, welt: WELT, read_from: readFrom,
    semaines, bestaetigungen: { schicht_kv: conf2, woche_kv: conf, tables: bestTables, anwesenheit_kv: anwesen },
    vorschuesse, ln: { lignes: ln, par_statut: zaehlen(ln, (r) => r.statut) },
    documents_derives: { versions: documents.length, liste: documents }, cloche: glocke,
    taille: { base_octets: g.base == null ? null : Number(g.base), app_state_octets: g.app_state == null ? null : Number(g.app_state) },
    ecarts: ecartsTrier(ecarts), ecarts_anzahl: zaehlen(ecarts, (e) => `${e.domaene} ${e.art}`),
  });
}

// ------------------------------------------------------------
//  6. Ligne de commande (même garde que `diagnose-d0.mjs`)
// ------------------------------------------------------------
export function argumente(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === "--staging") a.welt = "staging";
    else if (/^--(production|produktion|prod|miroir)$/.test(x)) a.welt = "production";
    else if (x === "--ersetzen") a.ersetzen = true;
    else if (x === "--aus") a.aus = argv[++i];
    else throw new Error(`argument inconnu : ${x}`);
  }
  if (!a.welt) a.welt = "staging";
  return a;
}

export async function main(argv, { lire = null, jetzt = () => new Date().toISOString(), log = console.log } = {}) {
  const a = argumente(argv);
  const leser = lire || await porteOeffnen(a.welt);
  if (!lire) weltPruefen(a.welt, (await import(new URL("../balayage/sql-mondes.mjs", import.meta.url).href)).refs);
  const roh = await lesen(leser);
  const d0 = d0Bauen(roh, { erzeugt: jetzt() });
  const datei = join(a.aus || LAUF4_DIR, "DIAGNOSE-D0-LAUF4.json");
  schreiben(datei, alsText(d0), { ersetzen: a.ersetzen });
  log(`[d0] ${datei} : ${Object.keys(d0.semaines).length} semaines, ${d0.vorschuesse.length} Vorschüsse, ${d0.ln.lignes.length} LN, ${d0.ecarts.length} écarts, dates : ${Object.values(d0.semaines).map((s) => s.datum && s.datum.urteil).filter(Boolean)[0] || "sans objet"}`);
  return d0;
}

const direkt = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direkt) main(process.argv.slice(2)).catch((e) => { console.error(String(e && e.message ? e.message : e)); process.exitCode = 1; });
