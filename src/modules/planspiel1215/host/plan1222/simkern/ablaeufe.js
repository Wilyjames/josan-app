// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES 53 ABLÄUFE COMME ÉVÉNEMENTS (concept §5 ; PUR).
//  « Et si cet Ablauf reste bloqué ? » : là où l'Ablauf tient des Schichten, son blocage devient un événement calculable sur la
//  semaine réelle ; là où il n'en tient aucune, on le DIT. Lohn (monatsabschluss_lohn, urlaub_antrag, vorschuss) : visible,
//  jamais simulé (concept §12). Forme : [art | null, profil, glied?, bedingung?] ; place = ablaeufe/rattachement.js.
// ============================================================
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

/** → null (inconnu) | { ohneRechnung, titel, satz, profil } | { ereignis }. `ablaufName` : le nom de l'Ablauf donné par l'écran. */
export function ablaufAlsEreignis(e) {
  const z = Object.prototype.hasOwnProperty.call(ABLAEUFE, String(e && e.ablaufId)) ? ABLAEUFE[e.ablaufId] : null;
  if (!z) return null;
  const [art, profil, glied, bedingung] = z, name = String(e.ablaufName || "").trim() || "Ablauf";
  if (!art) return { ohneRechnung: true, profil, titel: `${name} bleibt liegen`, satz: LOHN.has(e.ablaufId) ? "Der Lohn wird hier nie gerechnet." : "Das kostet keine Schicht. Es wartet auf eine Person im Büro." };
  return { ereignis: { ...ohneFelder(e, ["art", "ablaufId", "ablaufName"]), art, ablauf: e.ablaufId, ...(e.ablaufName ? { signalTitel: `${name} bleibt liegen` } : {}), ...(glied ? { glied } : {}), ...(bedingung ? { bedingung } : {}), profil } };
}
