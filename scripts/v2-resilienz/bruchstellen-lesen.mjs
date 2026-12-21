// =============================================================================
// scripts/v2-resilienz/bruchstellen-lesen.mjs — V2 L5 (T-C, vague 2) : REJEU DES RETRAITS SUR DONNÉES RÉELLES.
// NUR LESEN. Agrégats seulement : aucun nom, aucune adresse, aucun identifiant en clair dans la sortie (refs hachées).
//
//   node scripts/v2-resilienz/bruchstellen-lesen.mjs --abfragen
//        → imprime les requêtes nommées (JSON { nom: sql }), TOUTES en lecture seule (garde nurLesend).
//   node scripts/v2-resilienz/bruchstellen-lesen.mjs --lesen-aus=<fichier.json> --heute=YYYY-MM-DD [--tage=14]
//        → rejoue sur { nom: lignes } (essai à blanc ; une requête absente = REFUS, jamais un « vide »).
//   node scripts/v2-resilienz/bruchstellen-lesen.mjs --ref=<staging|prod> --heute=… [--tage=14]
//        → lecture par l'API de gestion via scripts/kollision/messung.mjs `lesen` (transaction READ ONLY, read_only: true,
//          liste d'autorisation des refs). Le jeton reste dans l'environnement : il n'est JAMAIS imprimé.
//
// Modèles suivis : scripts/reparatur/_rahmen.mjs (requêtes nommées, --lesen-aus, refus d'une requête absente) et
// scripts/kollision/messung.mjs (nurLesend, lecture read only, sortie sans valeurs personnelles).
// Moteurs : src/modules/v2/resilienz/ruptur.js `bruchstellen` (purs), qui rejouent les moteurs R-C.
// La règle traegerAm (tagesbericht/traegerAm.js) N'EST PAS importée : sa chaîne atteint la paie
// (tagesbericht/logic → lib/feiertageLand → lib/lohnEinstellungenWirkung). Ici : règle de suppléance SIMPLIFIÉE (titulaire
// présent, sinon le relais de plus petit rang présent ; lundi–vendredi ; sans fériés RP ni « Kann nicht ») — signalée
// `regel: "vereinfacht"` dans la sortie ; le résultat bureau reste donc « zu bestätigen ».
// AUCUNE écriture : aucune requête autre que SELECT/WITH n'est envoyée (nurLesend lève avant l'envoi).
// =============================================================================
import process from "node:process";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { nurLesend, lesen as apiLesen, PRODUKTION, STAGING } from "../kollision/messung.mjs";
import { bruchstellen } from "../../src/modules/v2/resilienz/ruptur.js";
import { schichtSegment, tagSegment, plusTage, fnv64 } from "../../src/modules/v2/kern/index.js";

const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Les requêtes nommées : colonnes strictement utiles, AUCUN nom, adresse, téléphone ni courriel. */
export function abfragen(heute, tage = 14) {
  if (!ISO.test(String(heute))) throw new Error("--heute=YYYY-MM-DD obligatoire");
  const bis = plusTage(heute, tage);
  return {
    fahrzeuge: `select id::text id, status::text status, typ::text typ from public.fahrzeuge`,
    fahrzeug_zuordnungen: `select fahrzeug_id::text fahrzeug_id, mitarbeiter_id::text mitarbeiter_id, (von at time zone 'Europe/Berlin')::date::text von, (bis at time zone 'Europe/Berlin')::date::text bis
      from public.fahrzeug_zuordnungen where von < ${lit(bis)}::date and (bis is null or bis >= ${lit(heute)}::date)`,
    schichten: `select s.id::text id, s.baustelle_id::text baustelle_id, s.datum::text datum, to_char(s.von, 'HH24:MI') von, to_char(s.bis, 'HH24:MI') bis, s.status::text status
      from public.schichten s where s.datum >= ${lit(heute)}::date and s.datum < ${lit(bis)}::date`,
    schicht_zeilen: `select z.schicht_id::text schicht_id, coalesce(z.abgerechnet_mitarbeiter_id, z.gemeldet_mitarbeiter_id)::text mitarbeiter_id, z.mit_auto
      from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where s.datum >= ${lit(heute)}::date and s.datum < ${lit(bis)}::date`,
    unterkuenfte: `select id::text id, status, baustelle_id::text baustelle_id, plaetze from public.unterkuenfte where deleted_at is null`,
    unterkunft_belegungen: `select b.id::text id, b.unterkunft_id::text unterkunft_id, b.mitarbeiter_id::text mitarbeiter_id, b.bett, b.von::text von, b.bis::text bis
      from public.unterkunft_belegungen b where b.von < ${lit(bis)}::date and (b.bis is null or b.bis >= ${lit(heute)}::date)`,
    tagesbericht_funktionen: `select id from public.tagesbericht_funktionen where archiviert_am is null`,
    tagesbericht_zuordnungen: `select profil_id::text profil_id, funktion_id, art, gueltig_ab::text gueltig_ab, gueltig_bis::text gueltig_bis
      from public.tagesbericht_zuordnungen where archiviert_am is null`,
    tagesbericht_fenster: `select profil_id::text profil_id, von::text von, bis::text bis from public.tagesbericht_fenster where archiviert_am is null`,
  };
}

/** Règle de suppléance SIMPLIFIÉE (voir l'en-tête) : même forme de sortie que traegerAm. */
export function traegerVereinfacht(fid, tag, w) {
  if (!(w.funktionen || []).some((f) => f.id === fid)) return null;
  const wd = new Date(`${tag}T12:00:00Z`).getUTCDay();
  if (wd === 0 || wd === 6) return { art: "ungedeckt", traeger: null, werktag: false };
  const gilt = (z) => z.gueltig_ab <= tag && (!z.gueltig_bis || tag <= z.gueltig_bis);
  const abw = (p) => (w.fenster || []).some((f) => f.profil_id === p && f.von <= tag && (!f.bis || tag <= f.bis));
  const z = (w.zuordnungen || []).filter((x) => x.funktion_id === fid && gilt(x));
  const h = z.filter((x) => x.art === "haupt" && !abw(x.profil_id)).sort((a, b) => (a.gueltig_ab < b.gueltig_ab ? -1 : 1));
  if (h.length) return { art: "haupt", traeger: h[0].profil_id, werktag: true };
  const v = z.filter((x) => x.art === "vertretung" && !abw(x.profil_id)).sort((a, b) => (a.rang ?? 99) - (b.rang ?? 99));
  if (v.length) return { art: "vertretung", traeger: v[0].profil_id, rang: v[0].rang ?? null, werktag: true };
  return { art: "ungedeckt", traeger: null, werktag: true };
}

/** Lignes lues → entrée de `bruchstellen` (formes R-C et buero.js). `fehlt` compte ce qui n'a pas pu servir. */
export function aufbauen(d, { heute, tage = 14 } = {}) {
  const fehlt = { schichtenOhneZeit: 0, schichtenOhneTeam: 0, belegungenOffen: 0 };
  const ende = plusTage(heute, tage);
  const team = new Map();
  for (const z of d.schicht_zeilen) {
    if (!team.has(z.schicht_id)) team.set(z.schicht_id, { personen: new Set(), auto: false });
    const t = team.get(z.schicht_id);
    if (z.mitarbeiter_id) t.personen.add(z.mitarbeiter_id);
    if (z.mit_auto === true) t.auto = true;
  }
  const fzBedarfe = [];
  for (const s of d.schichten) {
    if (/storn|abgesagt|annull/i.test(String(s.status || ""))) continue;
    if (!s.von || !s.bis) { fehlt.schichtenOhneZeit += 1; continue; }
    const t = team.get(s.id);
    if (!t || !t.personen.size) { fehlt.schichtenOhneTeam += 1; continue; }
    if (!t.auto) continue;                                   // pas de trajet en véhicule demandé pour cette Schicht
    fzBedarfe.push({ engagementId: s.id, baustelle: s.baustelle_id, segment: schichtSegment(s.datum, s.von, s.bis), personen: t.personen.size,
      personIds: [...t.personen], fahrer: [...t.personen].map((p) => ({ personId: p, fuehrerschein: "unbekannt" })) });
  }
  const fahrzeuge = d.fahrzeuge.map((f) => ({ typ: "fahrzeug", id: f.id, verfuegbar: [{ von: 0, bis: 9e12 }],
    eigenschaften: { kennzeichen: f.id, status: f.status || "verfuegbar", sitze: null, reserve: null, zulaessigFuer: null, extern: false } }));
  const belegt = d.fahrzeug_zuordnungen.map((z, i) => ({ ressourceId: z.fahrzeug_id, engagementId: `fuhrpark-zuordnung:${i}`, personId: z.mitarbeiter_id || null,
    segment: { von: tagSegment(z.von).von, bis: z.bis ? tagSegment(z.bis).bis : 9e12 }, rolle: "zuordnung" }));
  const unterkuenfte = d.unterkuenfte.map((u) => ({ id: u.id, name: u.id, status: u.status || "Aktiv", baustelle: u.baustelle_id || "", plaetze: Number(u.plaetze) || 0,
    belegungen: d.unterkunft_belegungen.filter((b) => b.unterkunft_id === u.id).map((b) => ({ id: b.id, maId: b.mitarbeiter_id || "", von: b.von, bis: b.bis, bett: b.bett || "" })) }));
  const bettBedarfe = [];
  for (const b of d.unterkunft_belegungen) {
    if (!b.mitarbeiter_id) continue;
    if (!b.bis) fehlt.belegungenOffen += 1;
    const anreise = b.von > heute ? b.von : heute;
    const abreise = b.bis && plusTage(b.bis, 1) < ende ? plusTage(b.bis, 1) : ende;   // `bis` de l'app = dernière nuit incluse
    if (abreise <= anreise) continue;
    const u = d.unterkuenfte.find((x) => x.id === b.unterkunft_id);
    bettBedarfe.push({ engagementId: `belegung:${b.id}`, baustelle: (u && u.baustelle_id) || "", anreise, abreise, personen: [{ personId: b.mitarbeiter_id }] });
  }
  // bureau : chaque fonction doit être portée chaque jour ouvré de l'horizon (« Funktionstag »), durée inconnue
  const funktionen = d.tagesbericht_funktionen.map((f) => ({ id: f.id }));
  const aufgaben = [];
  for (let t = heute; t < ende; t = plusTage(t, 1)) for (const f of funktionen) aufgaben.push({ id: `${f.id}|${t}`, titel: `Funktionstag ${f.id}`, funktion_id: f.id, frist: t });
  const welt = { funktionen, zuordnungen: d.tagesbericht_zuordnungen, fenster: d.tagesbericht_fenster };
  return {
    fahrzeug: { bedarfe: fzBedarfe, fahrzeuge, belegt, quellen: { fuehrerscheine: "nicht gelesen" } },
    betten: { bedarfe: bettBedarfe, unterkuenfte, werkzeuge: {}, quellen: {} },
    buero: { aufgaben, welt, traeger: traegerVereinfacht, von: heute, bis: plusTage(ende, -1) },
    fehlt,
  };
}

const ref = (typ, id) => `${typ.slice(0, 2)}-${fnv64(`${typ}|${id}`).slice(0, 8)}`;

/** La sortie publiable : comptes et classement, refs hachées, aucun identifiant ni nom en clair. */
export function aggregat(r, { fehlt = {}, heute, tage } = {}) {
  const je = (typ) => {
    const z = r.zeilen.filter((x) => x.typ === typ);
    return { geprueft: z.length, mitBetroffenen: z.filter((x) => x.anzahlBetroffen).length, einzelpunkte: z.filter((x) => x.ohneErsatz > 0).length,
      betroffen: z.reduce((s, x) => s + x.anzahlBetroffen, 0), ohneErsatz: z.reduce((s, x) => s + x.ohneErsatz, 0),
      nurAbhaengigerErsatz: z.reduce((s, x) => s + x.betroffen.filter((b) => b.nurAbhaengigerErsatz.length).length, 0) };
  };
  return {
    heute, tage, quellen: r.quellen, vollstaendig: r.vollstaendig, regelBuero: "vereinfacht", fehlt,
    fahrzeuge: je("fahrzeug"), unterkuenfte: je("unterkunft"), titulare: je("titular"),
    rangliste: r.rangliste.slice(0, 20).map((x) => ({ rang: x.rang, typ: x.typ, ref: ref(x.typ, x.ref), betroffen: x.betroffen, ohneErsatz: x.ohneErsatz, einheit: x.einheit,
      stundenOhneErsatz: x.stundenOhneErsatz, naechte: x.naechte, ersteEntscheidungBis: x.ersteEntscheidung ? x.ersteEntscheidung.bis : null })),
  };
}

/** Lecture complète par une porte `abfrage(name, sql)` (fichier ou API), puis rejeu. */
export async function messen({ abfrage, heute, tage = 14, jetzt = null }) {
  const q = abfragen(heute, tage), d = {};
  for (const [name, sql] of Object.entries(q)) {
    nurLesend(sql);                                          // lève AVANT l'envoi si la requête n'est pas une lecture
    const l = await abfrage(name, sql);
    if (!Array.isArray(l)) throw new Error(`REFUS : « ${name} » illisible`);
    d[name] = l;
  }
  const e = aufbauen(d, { heute, tage });
  const r = bruchstellen({ fahrzeug: e.fahrzeug, betten: e.betten, buero: e.buero, jetzt });
  return aggregat(r, { fehlt: e.fehlt, heute, tage });
}

export function dateiPorte(pfad) {
  const d = JSON.parse(fs.readFileSync(pfad, "utf8"));
  return async (name) => {
    if (!d || !Object.prototype.hasOwnProperty.call(d, name)) throw new Error(`REFUS : la requête « ${name} » manque dans ${pfad} (absente ≠ vide)`);
    return d[name];
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const arg = (k) => { const a = argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : null; };
  const heute = arg("heute"), tage = Number(arg("tage") || 14);
  if (argv.includes("--abfragen")) { console.log(JSON.stringify(abfragen(heute || "2026-12-16", tage), null, 1)); return; }
  if (!ISO.test(String(heute))) { console.error("--heute=YYYY-MM-DD obligatoire"); process.exit(2); }
  let abfrage;
  if (arg("lesen-aus")) abfrage = dateiPorte(arg("lesen-aus"));
  else {
    const welt = arg("ref");
    const r = welt === "prod" ? PRODUKTION : welt === "staging" ? STAGING : null;
    if (!r) { console.error("--lesen-aus=<fichier> ou --ref=<staging|prod>"); process.exit(2); }
    abfrage = async (_name, sql) => apiLesen(r, sql);
  }
  console.log(JSON.stringify(await messen({ abfrage, heute, tage }), null, 1));
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("v2-resilienz/bruchstellen-lesen :", String((e && e.message) || e).slice(0, 300)); process.exit(1); });
}
