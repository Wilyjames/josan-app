// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — INTÉRIEUR « FAHRGEMEINSCHAFT » (clé planspiel:innen_fahrgemeinschaft_1218, AUS par défaut).
//  Ordre COORD LOT 5 (repris de PLANSPIEL-2). Module PUR, contrat et aides de ./_innen.js (importées, jamais recopiées).
//  La KW se déduit de « heute » (le curseur KW fixe heute) : seules les fahrten de cette KW sortent.
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · fahrgemeinschaften = fahrgemeinschaftenRepository.liste() (src/modules/fahrgemeinschaft/repository.js,
//       state:fahrgemeinschaften) : [{ id, datum, baustelle, fahrer: { maId, name } | fahrerId, mitfahrer: [{ maId, name }],
//       plaetze, fahrzeugId, status }] — status ∈ FG_STATUS (logic.js:662).
//       JAMAIS LUS : treffpunkt, adresses (aucune ville ni adresse pour un Mitarbeiter), ablehnGrund (texte libre).
//   · vorschlaege = fgVorschlagRepository.liste() (state:fahrgemeinschaft_vorschlaege) : la même forme, status « Vorschlag ».
//   · probleme    = fgProblemRepository.liste() (state:fahrgemeinschaft_probleme) : [{ id, fgId, typ, status }]
//       — typ ∈ FG_PROBLEM_TYPEN ; le texte libre (text) n'est jamais lu.
//   · baustellen  = [{ id, name }] des Stammdaten (le champ baustelle est un nom → baustellenIndex).
//   · mitarbeiter = [{ id, name }] des Stammdaten : le nom pour le bureau (_innen.js#namenRegel).
//   · signale     = la file des signaux : [{ code|regel|typ, objektId? }].
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, namenRegel, nurSelbst, bueroSicht, innenSchluessel,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag, baustellenIndex,
} from "./_innen.js";
import { kwGrenzen, kwVon, inKw, standKw } from "./kw.js";

export const DOMAENE = "fahrgemeinschaft";
export const INNEN_FAHRGEMEINSCHAFT_SCHALTER = "planspiel:innen_fahrgemeinschaft_1218";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const INNEN_SCHLUESSEL = innenSchluessel(DOMAENE);
export const ANSICHTEN = Object.freeze(["fahrgemeinschaft"]);
export const QUELLEN = Object.freeze(["fahrgemeinschaften", "vorschlaege", "probleme", "baustellen", "mitarbeiter", "signale"]);
export const ABLAUF_IDS = Object.freeze([
  "d1_befehle_fahrgemeinschaft", "fahrgemeinschaft_ablauf_vorschlag", "fahrgemeinschaft_ablauf_pflege",
  "fahrgemeinschaft_ablauf_probleme", "fahrgemeinschaft_ablauf_fahrten", "fahrgemeinschaft_ablauf_einstellungen",
]);
export const SIGNALE = Object.freeze({ fahrt_nach_planaenderung: "Fahrt nach Planänderung prüfen" });
export const SCHIRME = [
  [/^src\/modules\/fahrgemeinschaft\//, { view: "fahrgemeinschaft" }],
  [/./, null],
];
const PROBLEM_TEXT = Object.freeze({ sonstiges: "Problem", adresse_pruefen: "Treffpunkt prüfen", passagier_offen: "Mitfahrer offen",
  fahrer_ausgefallen: "Fahrer fällt aus", fahrzeug_problem: "Fahrzeug-Problem" });
const STATUS = Object.freeze(["Vorschlag", "Bestätigt", "Abgelehnt", "Änderung erforderlich", "Problem", "Beendet"]);
const stat = (s) => (STATUS.includes(txt(s)) ? txt(s) : txt(s) || NICHT_GELESEN);

export function lesenInnenFahrgemeinschaft(quellen = {}, { profil = null, heute = null, kw = null, rechte = null, namen = null, selbst = null } = {}) {
  void namen;   // la règle des noms est namenRegel
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  // la KW du curseur de la ville (opt.kw, « 2026-W51 ») ; sans elle, celle du jour
  const g = kw || tag ? kwGrenzen(kw || kwVon(tag)) : null;
  const nichtGelesen = [];
  const lies = (k) => (Array.isArray(q[k]) && !istFehler(q[k]) ? q[k].filter(istObj) : null);
  const FG = lies("fahrgemeinschaften"), VS = lies("vorschlaege"), PR = lies("probleme");
  for (const [k, v] of [["fahrgemeinschaften", FG], ["vorschlaege", VS], ["probleme", PR]]) if (!v) nichtGelesen.push(nichtGelesenEintrag(k));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.mitarbeiter)) nichtGelesen.push(nichtGelesenEintrag("mitarbeiter"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));
  if (!g) nichtGelesen.push(nichtGelesenEintrag("kw"));
  const N = namenRegel(profil, { selbst, mitarbeiter: q.mitarbeiter });
  const sicht = nurSelbst(profil, selbst), team = bueroSicht(profil);   // M6 : un Mitarbeiter ne voit que SES Fahrgemeinschaften

  const objekte = [], links = [];
  const ab = { vorschlag: [], pflege: [], probleme: [] };
  const imKw = new Set();
  const fahrt = (f, art) => {
    if (!txt(f.id) || !g || !inKw(isoTag(f.datum), g)) return;
    const id = `${art}:${txt(f.id)}`;
    imKw.add(txt(f.id));
    const mit = liste(f.mitfahrer).filter(istObj);
    const fahrer = istObj(f.fahrer) ? f.fahrer : { maId: f.fahrerId, name: "" };
    if (!team && !sicht(fahrer.maId) && !mit.some((m) => sicht(m.maId))) return;
    objekte.push({ id, art, titel: art === "vorschlag" ? "Vorschlag Fahrgemeinschaft" : "Fahrgemeinschaft",
      zustand: stat(f.status || (art === "vorschlag" ? "Vorschlag" : "")), zustandText: stat(f.status || (art === "vorschlag" ? "Vorschlag" : "")),
      stand: NICHT_GELESEN,
      werte: { tag: isoTag(f.datum), mitfahrer: mit.length, plaetze: leer(typeof f.plaetze === "number" && f.plaetze > 0 ? f.plaetze : "", f, "plaetze") },
      innen: null });
    const bs = txt(f.baustelle), bid = bs && bauId ? bauId(bs) : null;
    if (bid) links.push({ von: id, nach: `baustelle:${bid}`, art: "fahrt_zu" });
    if (txt(fahrer.maId) && sicht(fahrer.maId)) { links.push({ von: id, nach: `mitarbeiter:${txt(fahrer.maId)}`, art: "fahrer" }); N.add(txt(fahrer.maId), txt(fahrer.name)); }
    for (const m of mit) if (txt(m.maId) && sicht(m.maId)) { links.push({ von: id, nach: `mitarbeiter:${txt(m.maId)}`, art: "mitfahrer" }); N.add(txt(m.maId), txt(m.name)); }
    if (txt(f.fahrzeugId)) links.push({ von: id, nach: `fahrzeug:${txt(f.fahrzeugId)}`, art: "mit_fahrzeug" });
    const st = txt(f.status);
    if (art === "vorschlag" || st === "Vorschlag" || st === "Änderung erforderlich") ab.vorschlag.push(id);
    if (st === "Bestätigt") ab.pflege.push(id);
  };
  for (const f of liste(FG)) fahrt(f, "fahrgemeinschaft");
  for (const f of liste(VS)) fahrt(f, "vorschlag");

  for (const p of liste(PR)) {
    if (!txt(p.id)) continue;
    const zuKw = txt(p.fgId) && imKw.has(txt(p.fgId));
    if (!team && !zuKw) continue;   // un problème hors de ses propres Fahrgemeinschaften : bureau seulement
    const offen = txt(p.status) !== "geklaert";
    if (!zuKw && !(offen && g && (!isoTag(p.ts || p.createdAt) || isoTag(p.ts || p.createdAt) <= g.bis))) continue;
    const id = `problem:${txt(p.id)}`;
    const typ = txt(p.typ).replace(/^fahrgemeinschaft_/, "");
    objekte.push({ id, art: "problem", titel: PROBLEM_TEXT[typ] || "Problem", zustand: offen ? "offen" : "geklaert",
      zustandText: offen ? "offen" : "geklärt", stand: NICHT_GELESEN, werte: {}, innen: null });
    if (txt(p.fgId)) links.push({ von: id, nach: `fahrgemeinschaft:${txt(p.fgId)}`, art: "problem_zu" });
    if (offen) ab.probleme.push(id);
  }

  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, null]));
  if (g) {
    if (FG || VS) { imAblauf.set("fahrgemeinschaft_ablauf_vorschlag", ab.vorschlag); imAblauf.set("d1_befehle_fahrgemeinschaft", ab.vorschlag); }
    if (FG) imAblauf.set("fahrgemeinschaft_ablauf_pflege", ab.pflege);
    if (PR) imAblauf.set("fahrgemeinschaft_ablauf_probleme", ab.probleme);
  }
  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const aus = {
    domaene: DOMAENE, titel: "Fahrgemeinschaft",
    stand: standKw(standBauen(q, QUELLEN, tag), g),
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, (e) => txt(e.objektId) || null),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
  const namenKarte = N.karte();
  if (namenKarte) aus.namen = namenKarte;
  return aus;
}
