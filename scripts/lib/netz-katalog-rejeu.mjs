// ============================================================
//  ZWILLING · T13 (M10, 04.12) — LE REJEU DU CATALOGUE DANS PGLITE, SANS LIRE LA PROD.
//  L'export prod lecture seule du 28.11 (ablaeufe-prod-20261128.json, sha256 10d3afec…) est posé dans un monde pglite
//  (weltAufbauen : toutes les migrations du dépôt, droits de PRODUCTION) JUSTE AVANT la première migration datée du
//  28.11 (STICHTAG) ; les migrations suivantes se jouent PAR-DESSUS ces données (une migration qui ajoute ou modifie un
//  Ablauf modèle s'y voit), puis les GESTES connus faits une fois en prod (la fiche Q-E : netz_qe_saisie_1202, appelée
//  par la Leitung). On relit alors la base dans la forme de l'export du 28.11.
//  Ce qui n'a pas pu être rejoué — les « Übernehmen » de l'app (netz_reglage_schreiben) faits en prod après le 28.11 —
//  reste NICHT GELESEN : seul un nouvel export prod lecture seule le dira (scripts/netz-katalog-generieren.mjs --1204).
//  La base de l'export peut venir du fichier lui-même (bus) ou être RECONSTRUITE depuis le dépôt (katalogModelle.gen.json
//  + fixture des titres du 28.11) : les deux donnent le même instantané (banc zwilling-katalog-1204-pglite).
//  Le monde est un monde de banc (mémoire) : rien n'est écrit ailleurs, aucune lecture réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen, KONTEN } from "../../src/__tests__/m2-s-droits/_welt.js";

/** Première date de migration rejouée APRÈS la base (l'export a été lu le 28.11 à 12:41Z). */
export const STICHTAG = "20261128";

/** Les noms des 17 fonctions de l'export du 28.11 (des noms de service, aucun nom de personne) — pour la reconstruction. */
export const FUNKTION_NAMEN = Object.freeze({
  buchhaltung: "Buchhaltung & Digitalisierung", ln_ausgang: "LN & Ausgangsrechnung", einsatzleitung: "Einsatzleitung",
  personal_lohn: "Personal & Lohn", verwaltung: "Verwaltung & Versicherungen", steuer: "Steuer & Rechnungsprüfung",
  lager_fuhrpark: "Lager & Fuhrpark", rechnung_unterkunft: "Rechnung & Unterkunft", qm: "QM & Nachhaltigkeit",
  rechnungswesen: "Rechnungswesen", sicherung: "Sicherung & Baustellenkoordination", tank_ln: "Tank & Leistungsnachweise",
  bilanz_eingang: "Bilanz & Eingangsrechnungen", material_logistik: "Materialvorbereitung & Baustellenlogistik",
  fuhrpark_uebergabe: "Fuhrpark: Fahrzeugübergabe & Schäden", projekt_altlasten_steuer: "Projektmanagement, Altlasten & Steuern",
  ausschreibung_qm: "Ausschreibungen & Qualitätsmanagement",
});

/**
 * L'INVENTAIRE des migrations datées du 28.11 et après qui créent ou modifient un Ablauf modèle, ses étapes ou ses
 * fonctions (ou la porte qui les écrit). Le banc relit l'arbre : une migration de plus qui touche ces tables échoue
 * tant qu'elle n'est pas inventoriée ici (et l'instantané régénéré).
 *  art « porte » : redéfinit la porte d'écriture, n'écrit AUCUNE donnée ;
 *  art « geste » : une fonction appelée une fois en prod — REJOUÉE ici (GESTEN) ;
 *  art « app »   : un geste de l'app (« Übernehmen ») — delta prod NICHT GELESEN.
 */
export const INVENTAR = Object.freeze({
  "20261128140000_tagesbericht_ablauf_archiv.sql": "porte",
  "20261128900100_netz_ablauf_aufgabe_anker.sql": "porte",
  "20261202000100_netz_qe_saisie.sql": "geste",
  "20261203100000_netz_reglage.sql": "app",
  // M10-A16c (intégration 6) : T7 et T8, arrivés après T13 — fonctions de l'app sous clé AUS qui écrivent par la porte
  // (tagesbericht_stamm_schreiben / tagesbericht_ablauf_schreiben) ; la migration elle-même n'écrit aucune donnée
  "20261204200500_netz_verteilung.sql": "app",
  "20261204201000_netz_schritt_steuerung.sql": "app",
  // PROFIL (06.12) lot 1 : redéfinit la porte tagesbericht_ablauf_schreiben (champ `profil`, clé netz:profil_empfang_1206 AUS) ;
  // la migration elle-même n'écrit aucune donnée
  "20261206120500_netz_profil_empfang.sql": "porte",
  // M3-P2 (07.12) lot 2 : redéfinit la porte tagesbericht_ablauf_schreiben (champ `teile`, clé netz:profil_teile_1206 AUS) ;
  // la migration elle-même n'écrit aucune donnée
  "20261207070500_netz_profil_teile.sql": "porte",
  // M3-P3 (07.12) lot 3 : « Profil-Verteilung (v2) » — fonctions de l'app sous clé AUS (netz:profil_verteilung_1207) qui écrivent
  // par la porte tagesbericht_ablauf_schreiben sur le geste de la Leitung ; la migration elle-même n'écrit aucune donnée
  "20261207120700_netz_profil_verteilung.sql": "app",
  // FIX-CHIFFRES (16.12, revue ROUGES 18.12) : trigger de l'app sous clé AUS (hotfix:frist_eine_1216) — une Frist réglée au
  // Regler (zwilling_frist, firma) est recopiée dans l'étape du modèle (frist_werktage seul, version + 1) ; la migration
  // elle-même n'écrit aucune donnée
  "20261216110200_frist_eine_quelle.sql": "app",
});

/** Ce qui, dans une migration (commentaires retirés), écrit un Ablauf, une étape ou une fonction. */
export const SCHREIBT_ABLAUF = /(insert\s+into|update|delete\s+from|alter\s+table|truncate)\s+(only\s+)?public\.tagesbericht_(ablaeufe|funktionen|funktion_abteilungen)\b|tagesbericht_(ablauf|stamm)_schreiben\s*\(/i;

/** Les migrations datées de STICHTAG et après qui touchent les Abläufe (texte relu, commentaires `--` retirés). */
export function migrationenMitAblauf(root = process.cwd()) {
  const dir = path.join(root, "supabase", "migrations");
  return fs.readdirSync(dir).filter((f) => f.endsWith(".sql") && f >= STICHTAG).sort()
    .filter((f) => SCHREIBT_ABLAUF.test(fs.readFileSync(path.join(dir, f), "utf8").replace(/--[^\n]*/g, "")));
}

/** Les gestes faits une fois en prod après le 28.11, rejoués dans le monde (journal M3 : « geste unique fait »). */
export const GESTEN = Object.freeze([
  Object.freeze({ migration: "20261202000100_netz_qe_saisie.sql", schalter: "netz:qe_saisie_1202", konto: "chefin",
    aufruf: "select public.netz_qe_saisie_1202() r",
    ablaeufe: Object.freeze(["altfall_klaerung", "ausschreibung_angebot", "projekt_wochenstatus", "qm_jahresbewertung", "steuer_finanzamt"]),
    ergaenzt: Object.freeze(["jahresabschluss", "neue_baustelle", "nichtkonformitaet"]) }),
]);

const lies = (root, p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

/**
 * L'export du 28.11 RECONSTRUIT depuis le dépôt : les ids, versions, délais et fonctions de katalogModelle.gen.json, les
 * noms et titres de la fixture lecture seule du même export (ablaeufe-prod-20261128-schutz.json). Les Aufgaben ne sont
 * pas dans le dépôt : seules celles que la fiche Q-E compte (6 et 5 Aufgaben actuelles) sont posées, sous un titre
 * neutre — le catalogue ne lit aucune Aufgabe.
 */
export function basisAusRepo(root = process.cwd()) {
  const gen = lies(root, "src/lib/zwilling/katalogModelle.gen.json");
  const fix = lies(root, "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json");
  const titel = new Map(fix.ablaeufe.map((a) => [a.id, a]));
  const ablaeufe = gen.modelle.map((m) => {
    const t = titel.get(m.id);
    if (!t) throw new Error(`basisAusRepo : ${m.id} absent de la fixture des titres`);
    return { id: m.id, name: t.name, version: m.version,
      schritte: m.schritte.map((s) => ({ nr: s.nr, titel: t.schritte.find((x) => x.nr === s.nr).titel, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })),
      archiviert: m.archiviert };
  });
  const funktionen = gen.funktionen.map((f, i) => {
    if (!FUNKTION_NAMEN[f.id]) throw new Error(`basisAusRepo : fonction ${f.id} sans nom`);
    return { id: f.id, name: FUNKTION_NAMEN[f.id], position: i + 1, geteilt: false, archiviert: false, abteilung: f.abteilung };
  });
  const aufgaben = [["projekt_altlasten_steuer", 6], ["ausschreibung_qm", 5]].flatMap(([f, n]) => Array.from({ length: n }, (_, i) => ({
    id: `00000000-0000-4000-8000-13${f === "ausschreibung_qm" ? "2" : "1"}000000${String(i + 1).padStart(3, "0")}`,
    funktion_id: f, titel: `Aufgabe ${i + 1}`, position: i + 1, gueltig_ab: "2026-11-27", gueltig_bis: null })));
  return { quelle: `reconstruit depuis le dépôt (katalogModelle.gen.json sha256 ${gen.sha256} + fixture des titres)`, ablaeufe, funktionen, aufgaben, sha256: gen.sha256 };
}

/** Pose la base (export du 28.11) dans le monde : fonctions, Abteilungen, Aufgaben, Abläufe — tels que lus. */
async function basisSetzen(db, basis) {
  for (const f of basis.funktionen) {
    await db.query("insert into public.tagesbericht_funktionen (id, name, position, geteilt, archiviert_am) values ($1, $2, $3, $4, $5)",
      [f.id, f.name, f.position, !!f.geteilt, f.archiviert ? "2026-11-28T00:00:00Z" : null]);
    if (f.abteilung) await db.query("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ($1, $2)", [f.id, f.abteilung]);
  }
  for (const a of basis.aufgaben || []) {
    await db.query("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab, gueltig_bis) values ($1, $2, $3, $4, $5, $6)",
      [a.id, a.funktion_id, a.titel, a.position, a.gueltig_ab, a.gueltig_bis]);
  }
  for (const a of basis.ablaeufe) {
    await db.query("insert into public.tagesbericht_ablaeufe (id, name, version, schritte, archiviert_am) values ($1, $2, $3, $4::jsonb, $5)",
      [a.id, a.name, a.version, JSON.stringify(a.schritte), a.archiviert ? "2026-11-28T00:00:00Z" : null]);
  }
}

const J = (x) => JSON.stringify(x);
async function schalter(db, o) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
}

/** Un geste, comme la Leitung le fait à l'écran (son compte, clé allumée le temps du geste puis rendue « aus »). */
async function gestSpielen(db, g) {
  await schalter(db, { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:fristen": "an", [g.schalter]: "an" });
  await db.exec("begin");
  let r;
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[g.konto].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    r = (await db.query(g.aufruf)).rows[0].r;
    await db.exec("commit");
  } catch (e) { await db.exec("rollback"); throw new Error(`${g.migration} : geste refusé (${e.code || ""} ${e.message})`, { cause: e }); }
  await schalter(db, { [g.schalter]: "aus" });
  return r;
}

/**
 * Le monde : toutes les migrations, la base posée avant la première datée de STICHTAG, puis (si `gesten`) les gestes.
 * Rend { db, gesten: [réponse de chaque geste] }.
 */
export async function rejeuWelt(basis, { gesten = true } = {}) {
  let gesetzt = false;
  const db = await weltAufbauen({ vorMigration: async (d, f) => { if (!gesetzt && f >= STICHTAG) { await basisSetzen(d, basis); gesetzt = true; } } });
  if (!gesetzt) await basisSetzen(db, basis);
  const antworten = [];
  if (gesten) for (const g of GESTEN) antworten.push(await gestSpielen(db, g));
  return { db, gesten: antworten };
}

export const EXPORT_QUELLE = "pglite (aucune lecture de la prod) : export prod lecture seule du 28.11 rejoué avec les migrations datées du 28.11 et après, puis le geste Q-E (netz_qe_saisie_1202, fait une fois en prod) ; tables tagesbericht_ablaeufe, tagesbericht_funktionen + tagesbericht_funktion_abteilungen. Sans geaendert_von, sans titre d'Aufgabe, sans nom de personne. Les « Übernehmen » de l'app après le 28.11 : nicht gelesen.";

/** La base relue dans la forme de l'export du 28.11 (sans les Aufgaben, que le catalogue ne lit pas). Déterministe. */
export async function exportAusWelt(db) {
  const ablaeufe = (await db.query("select id, name, version, schritte, archiviert_am is not null archiviert from public.tagesbericht_ablaeufe order by id collate \"C\"")).rows
    .map((a) => ({ id: a.id, name: a.name, version: a.version,
      schritte: (Array.isArray(a.schritte) ? a.schritte : []).map((s) => ({ nr: s.nr, titel: s.titel, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })),
      archiviert: a.archiviert }));
  const funktionen = (await db.query(`select f.id, f.name, f.position, f.geteilt, f.archiviert_am is not null archiviert, fa.rolle abteilung
      from public.tagesbericht_funktionen f left join public.tagesbericht_funktion_abteilungen fa on fa.funktion_id = f.id
     order by f.position, f.id collate "C"`)).rows
    .map((f) => ({ id: f.id, name: f.name, position: f.position, geteilt: !!f.geteilt, archiviert: f.archiviert, abteilung: f.abteilung || null }));
  return {
    quelle: EXPORT_QUELLE,
    aufgaben_filtre: "non exportées (le catalogue ne lit aucune Aufgabe)",
    zaehler: { ablaeufe: ablaeufe.length, schritte: ablaeufe.reduce((n, a) => n + a.schritte.length, 0), funktionen: funktionen.length },
    ablaeufe, funktionen,
  };
}

/** Les octets de l'export (ceux dont le sha256 entre dans l'instantané). */
export const exportRoh = (exp) => JSON.stringify(exp, null, 2) + "\n";
