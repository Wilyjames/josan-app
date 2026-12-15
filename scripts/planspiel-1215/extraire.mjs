// Planspiel 1215 · maquette — extraction des VRAIES listes de l'app (lecture seule, aucun calcul métier).
// Usage : node scripts/planspiel-1215/extraire.mjs  → docs/planspiel-1215/listen.json
// Chaque liste dit son fichier source et son compte ; le compte attendu par le concept est à côté. Un écart est ÉCRIT.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const req = createRequire(path.join(WURZEL, "package.json"));
const imp = (p) => import(path.join(WURZEL, p));
const json = (p) => req(path.join(WURZEL, p));

const katalog = json("docs/ZWILLING-1213/KATALOG-1213.json");                       // = le seed de 20261213030000_zwilling_katalog_verteilung.sql
const modelle = json("src/lib/zwilling/katalogModelle-1204.gen.json");
// La répartition PAS PAR PAS des Abläufe entre les profils (Profil-Verteilung v2 du 07.12, clé netz:profil_verteilung_1207, « an » en prod) :
// chaque pas reçoit UN profil (`profil`) ou des PARTIES (`teile`) ; les pas refusés d'avance (Lohn, quatre yeux) restent à la fonction.
const verteilung = json("src/modules/tagesbericht/profilVerteilungV2.json");
const PROD = json("src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json");
const V2 = new Map(verteilung.ablaeufe.map((a) => [a.id, new Map(a.schritte.map((s) => [s.nr, s]))]));
const V2_NEIN = new Map((verteilung.nicht_anwendbar || []).map((x) => [`${x.ablauf_id}#${x.nr}`, x]));
const ABT = Object.fromEntries(modelle.funktionen.map((f) => [f.id, f.abteilung]));
function schrittProfil(aid, s) {
  const v = V2.get(aid) && V2.get(aid).get(s.nr), nein = V2_NEIN.get(`${aid}#${s.nr}`);
  if (v && v.profil) return { p: v.profil, ps: [v.profil], teile: null, titel: v.titel, quelle: "v2" };
  if (v && v.teile) return { p: v.teile[0].profil, ps: [...new Set(v.teile.map((t) => t.profil))], teile: v.teile.map((t) => ({ p: t.profil, titel: t.titel, frist: t.frist_werktage })), titel: v.titel, quelle: "v2" };
  const f = ABT[s.funktion_id] || null;
  return { p: f, ps: f ? [f] : [], teile: null, titel: nein ? nein.titel : null, quelle: nein ? `nicht_anwendbar:${nein.grund}` : "funktion", offen: nein ? { grund: nein.grund, vorschlag: nein.vorschlag, text: nein.text } : null };
}
const netz = json("src/lib/zwilling/netzKern.gen.json");
const manifest = json("src/modules/zwillingRegler/messung/schalterManifest.json");
const { DROLE_LABEL } = await imp("src/lib/roles.js");
const { MODUL_KARTE } = await imp("src/modules/zwillingRegler/etape5/modulKarte.js");
const { KETTEN_DEFINITIONEN } = await imp("src/lib/ketten/repository.js");

// Le rattachement Ablauf → maillon du concept §5 (PROPOSITION, à valider par la propriétaire) — recopié du concept, pas du code.
const RATTACHEMENT = {
  "1 Beauftragt": ["neue_baustelle", "ausschreibung_angebot", "nachtrag", "projekt_controlling", "projekt_wochenstatus", "altfall_klaerung"],
  "2–3 Geplant / Bestätigt": ["wochenplan_bestaetigung", "schicht_tausch", "fahrgemeinschaft_ausfall", "abwesenheit_ersatz", "urlaub_antrag"],
  "4 Durchgeführt": ["sicherungsplan", "problem_baustelle", "qualitaet_baustelle", "arbeitsunfall", "baustellenende"],
  "5 Nachgewiesen": ["ln_anforderung", "audit_probe"],
  "6 Freigegeben": ["monatsabschluss_lohn", "vorschuss"],
  "7 Bilanz": ["einsatz_zur_rechnung", "rechnung_verfolgung", "storno_ausgangsrechnung", "eingangsrechnung", "ust_bwa", "steuer_finanzamt", "jahresabschluss"],
  "Person in Regel": ["nachweis_ablauf", "neueinstellung", "austritt", "mitarbeitergespraech", "strafzettel", "auslagen"],
  "Eingewiesen": ["unterweisung_schulung", "nichtkonformitaet", "prozess_verbesserung", "qm_jahresbewertung"],
  "Fahrzeug & Fahrer": ["fahrzeug", "fahrzeug_nehmen", "fahrzeug_rueckgabe", "fahrzeug_schaden", "fuehrerschein_kontrolle"],
  "Unterkunft": ["unterkunft", "unterkunft_einzug", "unterkunft_auszug", "unterkunft_problem"],
  "Material": ["materialbestellung", "mietmaterial", "material_qr", "material_verlust"],
  "Kraftstoff": ["tankbeleg", "tank_kontrolle", "tank_beleg_fehlt"],
};

const zaehle = (arr, f) => arr.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});
const mids = modelle.modelle.map((m) => m.id);
const zugeordnet = Object.values(RATTACHEMENT).flat();
const ladung = {};
for (const z of katalog) for (const p of z.v || []) ladung[p] = (ladung[p] || 0) + 1;

const kettenListe = Object.entries(KETTEN_DEFINITIONEN).map(([code, k]) => ({ code, schritte: (k.schritte || []).map((s) => s.code) }));

const listen = {
  _quelle: "scripts/planspiel-1215/extraire.mjs — lecture seule des fichiers de l'app ; ne pas éditer à la main",
  _stand: new Date().toISOString().slice(0, 10),
  zaehler: {
    katalog: { ist: katalog.length, konzept: 1535, quelle: "docs/ZWILLING-1213/KATALOG-1213.json (seed de supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql)" },
    ablaeufe: { ist: PROD.ablaeufe.length, konzept: 53, quelle: "src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json (copie prod 07.12, après T16 et v2)" },
    funktionen: { ist: modelle.funktionen.length, konzept: 17, quelle: "src/lib/zwilling/katalogModelle-1204.gen.json#funktionen" },
    signale: { ist: netz.register.length, konzept: 46, quelle: "src/lib/zwilling/netzKern.gen.json#register (signalRegister())" },
    starter: { ist: netz.starter.length, konzept: 8, quelle: "src/lib/zwilling/netzKern.gen.json#starter" },
    profile: { ist: Object.keys(DROLE_LABEL).length, konzept: 15, quelle: "src/lib/roles.js#DROLE_LABEL" },
    module: { ist: Object.keys(MODUL_KARTE).length, konzept: 73, quelle: "src/modules/zwillingRegler/etape5/modulKarte.js#MODUL_KARTE (clés = vues de l'app)" },
    ketten: { ist: kettenListe.length, konzept: 10, quelle: "src/lib/ketten/repository.js#KETTEN_DEFINITIONEN" },
    schalter: { ist: manifest.schalter, konzept: 1017, quelle: "src/modules/zwillingRegler/messung/schalterManifest.json#schalter" },
  },
  katalog: {
    nachArt: zaehle(katalog, (z) => z.art),
    nachDomaene: zaehle(katalog, (z) => z.d),
    nachModul: zaehle(katalog, (z) => z.m),
    ladungJeProfil: ladung,
    inhaberin: katalog.filter((z) => z.eig).length,
    beispiele: katalog.filter((_, i) => i % 97 === 0).map((z) => ({ id: z.id, d: z.d, m: z.m, e: z.e, art: z.art, v: z.v })),
  },
  // Les pas TELS QU'EN PRODUCTION (copie prod du 07.12 au soir, après la Verteilung T16 et la Profil-Verteilung v2) : titre, fonction,
  // délai, profil OU parties. Source : src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json. Un pas sans profil
  // (garde Lohn, quatre yeux) va au porteur de sa fonction ce jour-là (ablauf.js:327-334) : on le montre chez le profil de la fonction.
  ablaeufe: PROD.ablaeufe.map((m) => ({ id: m.id, ergaenzung: !!(modelle.modelle.find((x) => x.id === m.id) || {}).ergaenzung, schritte: m.schritte.map((s) => {
    const teile = Array.isArray(s.teile) && s.teile.length ? s.teile.map((t) => ({ p: t.profil, titel: t.titel, frist: t.frist_werktage })) : null, f = ABT[s.funktion_id] || null;
    const nein = V2_NEIN.get(`${m.id}#${s.nr}`);
    return { nr: s.nr, f: s.funktion_id, frist: s.frist_werktage, titel: s.titel || null, p: s.profil || (teile ? teile[0].p : f), ps: s.profil ? [s.profil] : teile ? [...new Set(teile.map((t) => t.p))] : f ? [f] : [], teile,
      quelle: s.profil || teile ? "prod" : "funktion", offen: !s.profil && !teile && nein ? { grund: nein.grund, vorschlag: nein.vorschlag, text: nein.text } : null };
  }) })),
  verteilung: { quelle: "src/modules/tagesbericht/profilVerteilungV2.json", version: verteilung.version, schluessel: "netz:profil_verteilung_1207", hinweise: verteilung.hinweise || [] },
  funktionen: modelle.funktionen,
  signale: netz.register,
  starter: netz.starter,
  profile: DROLE_LABEL,
  module: Object.entries(MODUL_KARTE).map(([view, m]) => ({ view, bereich: m.bereich, modul: m.modul, satz: m.satz, simulator: m.simulator?.text || null, schutz: m.schutz || null, ohneBand: !!m.ohneBand })),
  ketten: kettenListe,
  schalter: { gesamt: manifest.schalter, mitFiche: manifest.mitFiche, ohneFiche: (manifest.ohneFiche || []).length, ohneRueckweg: (manifest.ohneRueckweg || []).length },
  rattachement: {
    status: "VORSCHLAG — von der Inhaberin zu bestätigen (Konzept §5)",
    tabelle: RATTACHEMENT,
    imKonzeptAberNichtImCode: zugeordnet.filter((id) => !mids.includes(id)),
    imCodeAberNichtImKonzept: mids.filter((id) => !zugeordnet.includes(id)),
  },
};
fs.writeFileSync(path.join(WURZEL, "docs/planspiel-1215/listen.json"), JSON.stringify(listen, null, 1) + "\n");
for (const [k, z] of Object.entries(listen.zaehler)) console.log(`${z.ist === z.konzept ? "ok " : "ÉCART"} ${k}: ${z.ist} (concept ${z.konzept})`);
console.log("rattachement — concept sans code:", listen.rattachement.imKonzeptAberNichtImCode, "| code sans concept:", listen.rattachement.imCodeAberNichtImKonzept);
