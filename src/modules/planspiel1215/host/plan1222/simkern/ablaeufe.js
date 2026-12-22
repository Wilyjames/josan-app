// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES 53 ABLÄUFE COMME ÉVÉNEMENTS (concept §5 ; PUR).
//  « Et si cet Ablauf reste bloqué ? » : là où l'Ablauf tient des Schichten, son blocage devient un événement calculable sur la
//  semaine réelle ; là où il n'en tient aucune, on le DIT. Lohn (monatsabschluss_lohn, urlaub_antrag, vorschuss) : visible,
//  jamais simulé (concept §12). Forme : [art | null, profil, glied?, bedingung?] ; place = ablaeufe/rattachement.js.
//
//  LE CATALOGUE D'AUJOURD'HUI (~700 Abläufe, lesen/ablaeufeKatalog1217.gen.json) : reçu dans `eingang.katalog` tel que l'app l'a chargé,
//  jamais importé ici (0,6 Mo). Aucune table de 700 lignes n'est écrite à la main ; l'effet vient de ce que l'app dit déjà :
//   ① une étape de l'Ablauf porte un signal qui retire quelque chose à une Schicht (signalPlan.js) → ce signal décide ;
//   ② sinon l'appelant choisit les Schichten qui y pendent (`schichtIds`) → comptées à la place de l'Ablauf (rattachement.js) ;
//   ③ sinon : « kostet von selbst keine Schicht », dit. Lohn et Lexoffice : jamais joués.
// ============================================================
import { rattachement } from "../ablaeufe/rattachement.js";
import { signaleJeAblauf, zeile117, felderVon } from "./signale117.js";

export const ABLAEUFE = Object.freeze({
  neue_baustelle: ["auftrag_neu", "projektmanager"], ausschreibung_angebot: [null, "projektmanager"], nachtrag: [null, "projektmanager"], projekt_controlling: [null, "projektmanager"],
  projekt_wochenstatus: [null, "projektmanager"], altfall_klaerung: [null, "projektmanager"],
  wochenplan_bestaetigung: ["stunden_offen", "einsatzleiter", 3], schicht_tausch: ["ausfall", "einsatzleiter"], fahrgemeinschaft_ausfall: ["stunden_offen", "fahrgemeinschaft", 4, "fahrt"], abwesenheit_ersatz: ["krank", "einsatzleiter"],
  urlaub_antrag: [null, "lohn"],
  sicherungsplan: ["stunden_offen", "einsatzleiter", 4], problem_baustelle: ["stunden_offen", "einsatzleiter", 4], qualitaet_baustelle: [null, "qm"], arbeitsunfall: ["unfall", "chefin"], baustellenende: ["baustelle_ende", "projektmanager"],
  ln_anforderung: ["stunden_offen", "lnb", 5], audit_probe: [null, "qm"],
  monatsabschluss_lohn: [null, "lohn"], vorschuss: [null, "lohn"],
  einsatz_zur_rechnung: ["stunden_offen", "projektmanager", 7], rechnung_verfolgung: [null, "projektmanager"], storno_ausgangsrechnung: [null, "projektmanager"], eingangsrechnung: [null, "verwaltung"], ust_bwa: [null, "verwaltung"], steuer_finanzamt: [null, "verwaltung"], jahresabschluss: [null, "verwaltung"],
  nachweis_ablauf: ["nachweis_ab", "verwaltung"], neueinstellung: ["aufnahme", "verwaltung"], austritt: ["ausfall", "verwaltung"], mitarbeitergespraech: [null, "verwaltung"], strafzettel: [null, "verwaltung"], auslagen: [null, "verwaltung"],
  unterweisung_schulung: ["stunden_offen", "qm", 4, "einweisung"], nichtkonformitaet: [null, "qm"], prozess_verbesserung: [null, "qm"], qm_jahresbewertung: [null, "qm"],
  fahrzeug: ["tuev_ab", "fuhrpark"], fahrzeug_nehmen: ["stunden_offen", "fuhrpark", 4, "fahrzeug"], fahrzeug_rueckgabe: ["stunden_offen", "fuhrpark", 4, "fahrzeug"], fahrzeug_schaden: ["panne", "fuhrpark"], fuehrerschein_kontrolle: ["fuehrerschein_ab", "fuhrpark"],
  unterkunft: ["stunden_offen", "unterkunft", 4, "unterkunft"], unterkunft_einzug: ["stunden_offen", "unterkunft", 4, "unterkunft"], unterkunft_auszug: [null, "unterkunft"], unterkunft_problem: ["unterkunft_weg", "unterkunft"],
  materialbestellung: ["material_fehlt", "material"], mietmaterial: ["material_fehlt", "material"], material_qr: [null, "material"], material_verlust: ["material_fehlt", "material"],
  tankbeleg: [null, "kraftstoff"], tank_kontrolle: [null, "kraftstoff"], tank_beleg_fehlt: [null, "kraftstoff"],
});
const ohneFelder = (o, weg) => Object.fromEntries(Object.entries(o).filter(([k]) => !weg.includes(k)));
const LOHN = new Set(["monatsabschluss_lohn", "urlaub_antrag", "vorschuss"]);

/** Le catalogue rangé une fois par objet : ids d'aujourd'hui et d'hier (`passage`) → { id, name, profil, signale: [typ] }. */
const FERTIG = new WeakMap();
function katalogLesen(katalog) {
  if (!katalog || !Array.isArray(katalog.ablaeufe)) return null;
  if (FERTIG.has(katalog)) return FERTIG.get(katalog);
  const je = new Map(katalog.ablaeufe.filter((a) => a && a.id).map((a) => [String(a.id), { id: String(a.id), name: String(a.name || "Ablauf"), profil: a.profil || null, signale: [] }]));
  const von = new Map(Object.entries(katalog.passage || {}).map(([alt, z]) => [alt, String((z && z.nach) || "")]));
  for (const [alt, typen] of signaleJeAblauf()) { const a = je.get(alt) || je.get(von.get(alt)); if (a) a.signale.push(...typen); }
  const lesen = { je, finden: (id) => je.get(String(id)) || je.get(von.get(String(id))) || null };
  FERTIG.set(katalog, lesen);
  return lesen;
}
const NIE = (a) => (a.profil === "lohn" || /lohn|vorschuss/i.test(a.id) ? "Der Lohn wird hier nie gerechnet." : /lexoffice/i.test(a.id) ? "Lexoffice wird hier nie ausgelöst." : null);
/** La place où pendent les heures : le profil qui tient l'Ablauf. null : l'app ne le dit pas. */
const platz = (a) => { const r = rattachement(a.id, a.profil); return !r || r.glied === 6 ? null : { glied: r.glied || 4, bedingung: r.bedingung || null }; };
const erfuellt = (art, e) => (art === "stunden_offen" && !!e.baustelle) || felderVon(art).every((k) => e[k] != null && e[k] !== "" && !(Array.isArray(e[k]) && !e[k].length));

/** → null (inconnu) | { ohneRechnung, titel, satz, profil } | { ereignis }. `ablaufName` : le nom de l'Ablauf donné par l'écran. */
export function ablaufAlsEreignis(e, katalog = null) {
  const alt = Object.prototype.hasOwnProperty.call(ABLAEUFE, String(e && e.ablaufId)) ? ABLAEUFE[e.ablaufId] : null, K = alt ? null : katalogLesen(katalog), a = K ? K.finden(e.ablaufId) : null;
  if (!alt && !a) return null;
  const name = String(e.ablaufName || (a && a.name) || "").trim() || "Ablauf", titel = `${name} bleibt liegen`;
  const ohne = (profil, satz) => ({ ohneRechnung: true, profil, titel, satz });
  const wird = (art, profil, glied, bedingung) => ({ ereignis: { ...ohneFelder(e, ["art", "ablaufId", "ablaufName"]), art, ablauf: e.ablaufId, ...(e.ablaufName || a ? { signalTitel: titel } : {}), ...(glied ? { glied } : {}), ...(bedingung ? { bedingung } : {}), profil } });
  if (alt) {
    const [art, profil, glied, bedingung] = alt;
    return art ? wird(art, profil, glied, bedingung) : ohne(profil, LOHN.has(e.ablaufId) ? "Der Lohn wird hier nie gerechnet." : "Das kostet keine Schicht. Es wartet auf eine Person im Büro.");
  }
  const nie = NIE(a); if (nie) return ohne(a.profil, nie);
  const z = a.signale.map(zeile117), o = platz(a), haengt = Array.isArray(e.schichtIds) && e.schichtIds.length > 0;
  const s = z.find((x) => erfuellt(x[1], e));
  if (s) return wird(s[1], s[0] || a.profil, s[2], s[3]);
  if (haengt && o) return wird("stunden_offen", a.profil, o.glied, o.bedingung);
  if (z.length) return wird(z[0][1], z[0][0] || a.profil, z[0][2], z[0][3]);       // il manque un champ : l'événement est refusé et dit lequel
  return ohne(a.profil, o ? "Das kostet von selbst keine Schicht. Hängt eine Schicht daran, wähle sie aus." : "Das kostet keine Schicht. An welcher Stelle der Kette es steht, ist nicht hinterlegt.");
}

/** Tout ce que « Wenn? » peut proposer comme Ablauf. weg : "ereignis" (felder à choisir) | "schichten" (choisir ce qui y pend) | "ohne" | "nie". */
export function ablaufVerzeichnis(katalog) {
  const K = katalogLesen(katalog); if (!K) return null;
  return [...K.je.values()].map((a) => {
    const s = a.signale.map(zeile117)[0], weg = NIE(a) ? "nie" : s ? "ereignis" : platz(a) ? "schichten" : "ohne";
    return { ablaufId: a.id, name: a.name, profil: a.profil, weg, art: weg === "ereignis" ? s[1] : weg === "schichten" ? "stunden_offen" : null, felder: weg === "ereignis" ? felderVon(s[1]) : weg === "schichten" ? ["schichtIds"] : [] };
  });
}
