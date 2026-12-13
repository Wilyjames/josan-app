// ============================================================
//  JOSAN VOLL · SZENARIO (Z1, 13.12.2026) — clé `josan:voll_handeln_1213`.
//  Concept ch. 7 : Josan « peut lancer un scénario » ; raccordement 4 « un seul simulateur » ; raccordement 7 :
//  « Frage an Josan répond avec la chaîne de l'heure, les prévisions et les scénarios ».
//
//  « Was wäre wenn <Profil> ausfällt » et « Was wäre wenn <Baustelle> stoppt ». Josan lit la phrase, construit les
//  entrées et rend l'effet EN HEURES sur la chaîne de l'heure (stundenKette.js, la même mesure que l'écran « Kette
//  der Stunde »). Pour un profil, l'hôte appelle ensuite le simulateur commun `zwilling_szenario_vorschau("vertretung")`
//  — une LECTURE — et la réponse se complète (lignes du catalogue sans destinataire, charge de la Vertretung), avec le
//  geste « Als Szenario speichern », qui attend « Ja ».
//  Une Baustelle : le simulateur commun ne connaît que Fristen et Vertretungen ; Josan le dit, compte les heures du
//  Wochenplan qui tombent, et ne propose pas d'enregistrer ce que le serveur ne sait pas garder.
//  Une PERSONNE nommée : la famille d'hier (FACH.SIMULATION, wochenLots.wasWaereWenn) garde la question.
//  Ce fichier est pur : aucun appel réseau, aucune écriture.
// ============================================================
import { normalisieren } from "../lesehilfe.js";
import { ansichtenVon, DROLE_LABEL } from "../../roles.js";
import { berlinTag, dayDate, isoDay } from "../../dates.js";
import { GLIEDER, BEDINGUNGEN, ketteSumme, wochenMessen } from "../../../modules/zwillingRegler/stundenKette.js";
import { montagVon } from "../../../modules/zwillingRegler/stundenKetteLaden.js";
import { vollHandelnAn } from "./vollHandeln.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);
const flach = (s) => ` ${normalisieren(String(s || "").replace(/ß/g, "ss")).replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim()} `;
const zahl = (x) => String(Math.round((Number(x) || 0) * 10) / 10).replace(".", ",");
const std = (h) => `${zahl(h)} Std.`;

export const BUERO_PROFILE = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
export const SZENARIO_DOMAIN = "zwilling_szenario";
export const SZENARIO_TITEL = "Was wäre wenn";

const WENN = / (was ware wenn|was waere wenn|was wurde passieren wenn|was passiert wenn|was geschieht wenn|what if|what would happen if|que se passerait il si|que se passerait si|et si|ya|co jesli|ce ar fi daca) /;
const AUSFALL = / (ausfallt|ausfaellt|ausfallen|ausfallt|ausgefallen|fehlt|fehlen|krank|abwesend|weg ist|nicht da|im urlaub|urlaub hat|frei hat|absent|absente|manque|missing|is out|is away|yok|nieobecn|lipseste) /;
const STOPP = / (stoppt|gestoppt|stopp|steht still|stillsteht|stillgelegt|ruht|eingestellt|abgesagt|endet|beendet|pausiert|stops|stopped|halts|sarrete|arrete|durur|durdu|zatrzym|opreste) /;

/** Les mots qui nomment chaque profil (allemand d'abord ; l'app parle allemand). */
const PROFIL_WORTE = Object.freeze({
  master: ["administrator", "admin"], chefin: ["geschaftsfuhrung", "geschaeftsfuehrung", "geschaftsfuhrerin", "chefin"],
  teamleiter: ["teamleiter", "teamleitung"], einsatzleiter: ["einsatzleitung", "einsatzleiter", "disposition", "dispo"],
  statistiker: ["statistiker", "statistik"], kraftstoff: ["kraftstoff"], fuhrpark: ["fuhrpark"], verwaltung: ["verwaltung"],
  lohn: ["lohnbuchhaltung", "lohnburo", "lohn"], material: ["materialwirtschaft", "material", "lager"], lnb: ["ln management", "lnb", "ln abteilung"],
  projektmanager: ["projektmanager", "projektmanagement", "projektleitung"], unterkunft: ["unterkunft", "unterkunfte"],
  fahrgemeinschaft: ["fahrgemeinschaft", "fahrgemeinschaften"], qm: ["qualitatsmanagement", "qualitaetsmanagement", "qm"],
});

/** Les Baustellen du plan (titres des blocs). */
function baustellen(welt) {
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : [];
  const s = new Set();
  for (const w of weeks) for (const b of liste(w && w.blocks)) for (const t of liste(b && b.titles)) if (txt(t)) s.add(txt(t));
  return [...s];
}
function personen(welt) {
  const sd = welt && welt.data && welt.data.stammdaten;
  return sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.map((m) => txt(m && m.name)).filter(Boolean) : [];
}

/**
 *  La phrase est-elle un scénario de Josan voll ? `null` sinon (et toujours `null` pour une personne nommée).
 *  @returns `{ art: "profil", profil }` | `{ art: "baustelle", baustelle }` | null
 */
export function szenarioErkennen(text, welt = null) {
  const n = flach(text);
  if (!WENN.test(n)) return null;
  const nennt = (wort) => n.includes(` ${flach(wort).trim()} `);
  if (personen(welt).some((p) => flach(p).trim().length >= 3 && n.includes(flach(p)))) return null;   // FACH.SIMULATION garde la personne
  if (STOPP.test(n)) {
    const b = baustellen(welt).filter((x) => flach(x).trim().length >= 3 && n.includes(flach(x))).sort((a, c) => c.length - a.length)[0];
    if (b) return { art: "baustelle", baustelle: b };
  }
  if (AUSFALL.test(n)) {
    let best = null; let laenge = 0;
    for (const [p, worte] of Object.entries(PROFIL_WORTE)) for (const w of worte) if (nennt(w) && w.length > laenge) { best = p; laenge = w.length; }
    if (best) return { art: "profil", profil: best };
  }
  return null;
}

/** Le droit : un profil du bureau qui a la Lage (comme les domaines du Zwilling). */
export function darfSzenario(kontext) {
  const d = kontext && kontext.drole;
  if (!d || !BUERO_PROFILE.includes(d)) return false;
  try { return (ansichtenVon(d) || []).includes("lage"); } catch { return false; }
}

const heuteVon = (welt) => berlinTag((welt && welt.jetzt) || new Date()) || isoDay(new Date());
const montagIso = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };
function fenster(weeks, heute) {
  const mo = montagVon(heute);
  const vor = new Date(`${mo}T12:00:00Z`); vor.setUTCDate(vor.getUTCDate() - 7);
  const von = vor.toISOString().slice(0, 10);
  return liste(weeks).filter((w) => { const iso = montagIso(w); return iso >= von && iso <= mo; });
}

/** La chaîne de la fenêtre de l'écran « Kette der Stunde » (cette semaine et la précédente). */
function kette(welt) {
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  if (!weeks) return null;
  const heute = heuteVon(welt);
  const m = wochenMessen(fenster(weeks, heute), { lnState: welt.lnState && typeof welt.lnState === "object" ? welt.lnState : null, bis: heute });
  return ketteSumme(m.jeProjekt);
}

/** Les heures qui passent par les maillons d'un profil : celles arrivées au maillon d'avant (ou commandées, pour le 1er). */
export function profilStunden(k, profil) {
  if (!k) return null;
  return k.glieder.filter((g) => g.profil === profil).map((g) => {
    const vor = g.nr > 1 ? k.glieder[g.nr - 2] : g;
    const h = vor && vor.gemessen ? Number(vor.wirksam != null ? vor.wirksam : vor.stunden) || 0 : null;
    return { nr: g.nr, label: g.label, stunden: h };
  });
}

function vertretungVon(welt, profil) {
  const k = welt && welt.wissen ? welt.wissen.zwillingKatalog : null;
  const v = k && Array.isArray(k.vertretungen) ? k.vertretungen.find((x) => x && x.profil === profil) : null;
  return v && txt(v.vertretung) ? txt(v.vertretung) : null;
}

const label = (p) => DROLE_LABEL[p] || txt(p);

/** La réponse « un profil fait défaut » — la part locale (la chaîne) ; le simulateur commun complète. */
export function profilSzenario(profil, welt) {
  const L = label(profil);
  const k = kette(welt);
  const glieder = profilStunden(k, profil) || [];
  const bed = BEDINGUNGEN.filter((b) => b.profil === profil);
  const vt = vertretungVon(welt, profil);
  const summe = glieder.reduce((m, g) => Math.max(m, g.stunden || 0), 0);   // les mêmes heures traversent plusieurs maillons : jamais additionnées deux fois
  const zeilen = [];
  for (const g of glieder) {
    zeilen.push({ text: g.stunden == null ? `${g.label}: nicht gemessen · zuständig: ${L}`
      : `${g.label}: ${std(g.stunden)} laufen durch dieses Glied · ${vt ? `Vertretung: ${label(vt)}` : "ohne Vertretung stehen sie still"}`, ziel: { view: "lage", anker: "zwilling.stundenkette" } });
  }
  for (const b of bed) zeilen.push({ text: `Bedingung ${b.label}: zuständig ${L} — ${vt ? `geht an ${label(vt)}` : "bleibt ohne Vertretung liegen"}`, ziel: { view: "lage" } });
  zeilen.push({ text: "Gemeinsamer Simulator (Katalog und Vertretungen): wird gerechnet …", ziel: { view: "lage" }, rechnet: true });
  const kopf = !k ? `Ausfall ${L}: die Kette der Stunde ist auf diesem Gerät nicht gelesen.`
    : glieder.length
      ? `Ausfall ${L}: ${std(summe)} der Kette der Stunde (diese und letzte Woche) laufen über die Glieder ${glieder.map((g) => g.label).join(", ")}${vt ? `; die Vertretung ${label(vt)} übernimmt` : "; ohne Vertretung stehen sie"}.`
      : `Ausfall ${L}: ${L} hält kein Glied der Kette der Stunde${bed.length ? `, aber ${bed.length === 1 ? "eine Bedingung" : `${bed.length} Bedingungen`}` : ""}; der Simulator zeigt, welche Punkte des Katalogs liegen bleiben.`;
  return {
    art: "wissen", domain: SZENARIO_DOMAIN, titel: "Kette der Stunde", quelle: "Kette der Stunde · zwilling_szenario_vorschau", gemessen: true,
    kopf, zeilen, ziel: { view: "lage", anker: "zwilling.stundenkette" },
    grenze: "Nur eine Rechnung: nichts wird geändert. Abwesenheiten von Personen und Lohn bleiben auf ihrem eigenen Bildschirm.",
    szenario: { art: "vertretung", eingaben: { abwesend: [profil], vertretung: {} }, titel: `${L} fällt aus`, profil, rechnen: true },
  };
}

/** La réponse « une Baustelle s'arrête » : les heures planifiées qui tombent, d'aujourd'hui à 4 semaines. */
export function baustelleSzenario(baustelle, welt) {
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  const heute = heuteVon(welt);
  const bis = (() => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 27); return d.toISOString().slice(0, 10); })();
  const titel = `Stopp ${baustelle}`;
  if (!weeks) {
    return { art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", gemessen: false, kopf: `${titel}: der Wochenplan ist auf diesem Gerät nicht gelesen.`, zeilen: [],
      grenze: "Keine Zahl wird geschätzt, solange der Plan fehlt.", ziel: { view: "plan" } };
  }
  const m = wochenMessen(weeks.filter((w) => { const iso = montagIso(w); return iso && iso <= bis && iso >= montagVon(heute); }), { bis });
  const eigene = m.einsaetze.filter((x) => x.iso >= heute && x.iso <= bis && txt(x.baustelle) === baustelle);
  const beauftragt = eigene.reduce((s, x) => s + x.stunden, 0);
  const geplant = eigene.filter((x) => x.geplant).reduce((s, x) => s + x.stunden, 0);
  const leute = new Set(eigene.filter((x) => x.geplant).map((x) => txt(x.e && x.e.name)).filter(Boolean));
  const tage = new Set(eigene.map((x) => x.iso));
  const zeilen = eigene.length ? [
    { text: `Beauftragt: ${std(beauftragt)} fallen weg (${tage.size} ${tage.size === 1 ? "Tag" : "Tage"} bis ${bis.slice(8, 10)}.${bis.slice(5, 7)}.)`, ziel: { view: "plan" } },
    { text: `Geplant: ${std(geplant)} in ${eigene.filter((x) => x.geplant).length} Schichten werden frei · ${leute.size} ${leute.size === 1 ? "Person wird" : "Personen werden"} für andere Baustellen planbar`, ziel: { view: "plan" } },
    { text: "Bestätigt, Durchgeführt, Nachgewiesen: diese Stunden kommen gar nicht erst an — kein Verlust, sondern weniger Auftrag.", ziel: { view: "lage", anker: "zwilling.stundenkette" } },
  ] : [];
  return {
    art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", quelle: "Wochenplan · Kette der Stunde", gemessen: true,
    kopf: eigene.length ? `${titel}: ${std(beauftragt)} der Kette der Stunde fallen in den nächsten vier Wochen weg, ${std(geplant)} davon schon geplant.`
      : `${titel}: in den nächsten vier Wochen ist auf ${baustelle} keine Stunde im Plan.`,
    zeilen, ziel: { view: "plan" },
    grenze: "Der gemeinsame Simulator rechnet heute Fristen und Vertretungen, noch keine Baustellen: diese Zahlen kommen aus dem Wochenplan und lassen sich nicht als Szenario speichern. Nichts wird geändert.",
  };
}

/**
 *  La porte du Faktenraum : rend un résultat au format de `frageStellen`, ou `null` (la phrase continue son chemin :
 *  FACH.SIMULATION, puis le reste). AUS : `null`, toujours.
 */
export function szenarioStellen(text, kontext = null, welt = null) {
  if (!vollHandelnAn()) return null;
  const s = szenarioErkennen(text, welt);
  if (!s) return null;
  const kopf = { erkannt: true, spracheDerFrage: "de", fehlend: [], praezisierung: null, refus: null, verstanden: [], frage: `wissen:${SZENARIO_DOMAIN}`, parameter: { art: s.art } };
  if (!darfSzenario(kontext)) return { ...kopf, refus: { code: "kein_recht", text: "Szenarien des Zwillings gehören nicht zu deinem Bereich." } };
  let antwort;
  try { antwort = s.art === "profil" ? profilSzenario(s.profil, welt || {}) : baustelleSzenario(s.baustelle, welt || {}); } catch {
    antwort = { art: "wissen", domain: SZENARIO_DOMAIN, titel: SZENARIO_TITEL, gemessen: false, kopf: `${SZENARIO_TITEL}: konnte nicht gerechnet werden.`, zeilen: [] };
  }
  return { ...kopf, antwort };
}

const anzahl = (x) => (Number.isFinite(Number(x)) ? Number(x) : null);

/**
 *  La réponse complétée par le simulateur commun (`vorschau` = ce que `zwilling_szenario_vorschau` a rendu, ou
 *  `{ fehler }`). Rend un NOUVEAU résultat (le premier n'est pas touché), avec le geste « Als Szenario speichern ».
 */
export function szenarioMitVorschau(e, vorschau, { refusText = null } = {}) {
  const a = e && e.antwort;
  if (!a || !a.szenario || !a.szenario.rechnen) return null;
  const s = a.szenario;
  const L = label(s.profil);
  const ohneRechnen = liste(a.zeilen).filter((z) => !z.rechnet);
  if (!vorschau || vorschau.fehler) {
    const warum = typeof refusText === "function" ? refusText(vorschau) : "Der gemeinsame Simulator hat nicht geantwortet.";
    return { ...e, antwort: { ...a, zeilen: [...ohneRechnen, { text: `Gemeinsamer Simulator: ${warum}`, ziel: { view: "lage" } }], szenario: { ...s, rechnen: false } } };
  }
  const h = vorschau.heute || {}; const si = vorschau.simuliert || {};
  const jeH = h.je_profil || {}; const jeS = si.je_profil || {};
  const zeilen = [...ohneRechnen];
  const ohneH = anzahl(h.ohne_empfaenger); const ohneS = anzahl(si.ohne_empfaenger);
  if (ohneS != null) zeilen.push({ text: `Katalog: ${ohneS} ${ohneS === 1 ? "Punkt hätte" : "Punkte hätten"} keinen Empfänger mehr (heute ${ohneH != null ? ohneH : "—"})`, ziel: { view: "lage" } });
  const mehr = Object.keys(jeS).filter((p) => p !== s.profil && anzahl(jeS[p]) != null && anzahl(jeH[p]) != null && anzahl(jeS[p]) > anzahl(jeH[p]))
    .sort((x, y) => (anzahl(jeS[y]) - anzahl(jeH[y])) - (anzahl(jeS[x]) - anzahl(jeH[x])));
  for (const p of mehr.slice(0, 3)) zeilen.push({ text: `${label(p)} bekäme ${anzahl(jeS[p])} statt ${anzahl(jeH[p])} Punkte`, ziel: { view: "lage" } });
  if (anzahl(jeH[s.profil]) != null) zeilen.push({ text: `${L} erhält heute ${anzahl(jeH[s.profil])} Punkte des Katalogs`, ziel: { view: "lage" } });
  const geste = { auftrag: "szenario-speichern", label: "Als Szenario speichern", lesart: { roh: `Szenario: ${s.titel}` }, ansicht: "lage",
    szenario: { titel: s.titel, art: s.art, eingaben: s.eingaben } };
  return { ...e, antwort: { ...a, zeilen, szenario: { ...s, rechnen: false, gerechnet: true }, auftraege: [geste] } };
}
