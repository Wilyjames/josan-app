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
//  Une Baustelle (J3, 13.12.2026) : Josan compte sur le Wochenplan des 4 semaines les heures et Schichten qui tombent,
//  les personnes libérées, le LV (numéros de commande du plan), l'Unterkunft liée et les Fahrzeuge libérés — des
//  NOMBRES ; puis le simulateur commun `zwilling_szenario_vorschau("baustelle_stopp")` (migration 20261213153000) borne
//  ces nombres et rend les profils touchés sur le catalogue ; geste « Als Szenario speichern » (toujours en Übung).
//  Une PERSONNE nommée (J3) : ses heures du plan sur 4 semaines et les Schichten à couvrir — un nombre et des cases du
//  plan, JAMAIS un motif ni une donnée de santé ; la proposition de la semaine (wochenLots.wasWaereWenn, celle de
//  FACH.SIMULATION) est reprise en une ligne. Sans la vue « plan », la question reste à FACH.SIMULATION (son refus).
//  Ce fichier est pur : aucun appel réseau, aucune écriture.
// ============================================================
import { normalisieren } from "../lesehilfe.js";
import { ansichtenVon, DROLE_LABEL, darfSchreiben, schreibRechteAktuell } from "../../roles.js";
import { berlinTag, dayDate, isoDay } from "../../dates.js"; import { einFensterAn, wochenEinFenster } from "../../einFenster1222.js"; import { ketteLage, zeitWort } from "./ketteGemeinsam1222.js";
import { GLIEDER, BEDINGUNGEN, ketteSumme, wochenMessen } from "../../../modules/zwillingRegler/stundenKette.js";
import { montagVon } from "../../../modules/zwillingRegler/stundenKetteLaden.js";
import { vollHandelnAn, darfAuftrag } from "./vollHandeln.js";
import { wasWaereWenn } from "../../planung/wochenLots.js";
import { zwillingEinsAn } from "../../../modules/planspielFassung/josan/schalter.js"; import { schichtVorbei } from "../../../modules/planenSmart/gemeinsam/bitte.js"; import { sehenKann } from "./fragen/werkzeug.js";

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
  const person = personen(welt).filter((p) => flach(p).trim().length >= 3 && n.includes(flach(p))).sort((a, c) => c.length - a.length)[0];
  if (person) return AUSFALL.test(n) ? { art: "person", person } : null;   // J3 : ses heures du plan ; sinon FACH.SIMULATION garde la personne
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
  if (einFensterAn()) return wochenEinFenster(liste(weeks), heute);   // PLAN 1222 (fix:ein_fenster_1222) : la fenêtre de tous les écrans
  const mo = montagVon(heute);
  const vor = new Date(`${mo}T12:00:00Z`); vor.setUTCDate(vor.getUTCDate() - 7);
  const von = vor.toISOString().slice(0, 10);
  return liste(weeks).filter((w) => { const iso = montagIso(w); return iso >= von && iso <= mo; });
}

/** La chaîne de la fenêtre de l'écran « Kette der Stunde » (cette semaine et la précédente). */
function kette(welt) {
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  if (!weeks) return null;
  const heute = heuteVon(welt), gem = ketteLage(welt.wissen ? welt.wissen.zwillingSoll : null);
  if (gem) return gem.fehlt ? null : gem.kette;   // PLAN 1222 : la chaîne du Leitstand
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
      ? `Ausfall ${L}: ${std(summe)} der Kette der Stunde (${zeitWort(heuteVon(welt))}) laufen über die Glieder ${glieder.map((g) => g.label).join(", ")}${vt ? `; die Vertretung ${label(vt)} übernimmt` : "; ohne Vertretung stehen sie"}.`
      : `Ausfall ${L}: ${L} hält kein Glied der Kette der Stunde${bed.length ? `, aber ${bed.length === 1 ? "eine Bedingung" : `${bed.length} Bedingungen`}` : ""}; der Simulator zeigt, welche Punkte des Katalogs liegen bleiben.`;
  return {
    art: "wissen", domain: SZENARIO_DOMAIN, titel: "Kette der Stunde", quelle: "Kette der Stunde · zwilling_szenario_vorschau", gemessen: true,
    kopf, zeilen, ziel: { view: "lage", anker: "zwilling.stundenkette" },
    grenze: "Nur eine Rechnung: nichts wird geändert. Abwesenheiten von Personen und Lohn bleiben auf ihrem eigenen Bildschirm.",
    szenario: { art: "vertretung", eingaben: { abwesend: [profil], vertretung: {} }, titel: `${L} fällt aus`, profil, rechnen: true },
  };
}

const PLUS27 = (heute) => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 27); return d.toISOString().slice(0, 10); };
const ddmm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagText = (iso) => `${WOCHENTAG[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${ddmm(iso)}`;
const gleich = (a, b) => flach(a) === flach(b);
const eins = (n, ein, viele) => `${n} ${n === 1 ? ein : viele}`;

/** Les Einsätze du Wochenplan d'aujourd'hui à 4 semaines (aujourd'hui compris). `null` sans plan. */
function vierWochen(welt) {
  const weeks = welt && welt.data && Array.isArray(welt.data.weeks) ? welt.data.weeks : null;
  if (!weeks) return null;
  const heute = heuteVon(welt);
  const bis = PLUS27(heute);
  const m = wochenMessen(weeks.filter((w) => { const iso = montagIso(w); return iso && iso <= bis && iso >= montagVon(heute); }), { bis });
  return { heute, bis, einsaetze: m.einsaetze.filter((x) => x.iso >= heute && x.iso <= bis) };
}

/** Ce que le stopp libère dans les Unterkünfte liées à la Baustelle (nombres). `null` : la source n'est pas lue. */
function unterkunftFrei(welt, baustelle, heute, bis) {
  const l = welt && welt.wissen ? welt.wissen.r_unterkuenfte : null;
  if (!Array.isArray(l)) return null;
  const haeuser = l.filter((u) => u && !u.deletedAt && !u.archiviert && txt(u.baustelle) && gleich(u.baustelle, baustelle));
  const betten = haeuser.reduce((s, u) => s + (Number(u.plaetze) > 0 ? Math.round(Number(u.plaetze)) : Array.isArray(u.betten) ? u.betten.length : 0), 0);
  const belegungen = haeuser.reduce((s, u) => s + liste(u.belegungen).filter((b) => b && txt(b.von) && txt(b.von).slice(0, 10) <= bis && (!txt(b.bis) || txt(b.bis).slice(0, 10) >= heute)).length, 0);
  return { haeuser: haeuser.length, betten, belegungen };
}

/** Les Fahrzeuge dont la personne attribuée n'a, en 4 semaines, de Schicht planifiée QUE sur cette Baustelle. `null` : non lu. */
function fahrzeugeFrei(welt, baustelle, einsaetze, heute) {
  const fp = welt && welt.wissen ? welt.wissen.r_fuhrpark : null;
  if (!fp || !Array.isArray(fp.zuordnungen)) return null;
  const geplant = einsaetze.filter((x) => x.geplant);
  const nurHier = (z) => {
    const id = txt(z.mitarbeiterId); const name = txt(z.mitarbeiterName);
    const seine = geplant.filter((x) => (id && txt(x.e && x.e.maId) === id) || (name && gleich(x.e && x.e.name, name)));
    return seine.length > 0 && seine.every((x) => gleich(x.baustelle, baustelle));
  };
  const offen = fp.zuordnungen.filter((z) => z && txt(z.fahrzeugId) && (txt(z.mitarbeiterId) || txt(z.mitarbeiterName)) && (!txt(z.bis) || txt(z.bis).slice(0, 10) >= heute));
  return { frei: new Set(offen.filter(nurHier).map((z) => txt(z.fahrzeugId))).size };
}

/**
 *  Les entrées du simulateur commun pour un stopp (forme de `zwilling_baustelle_stopp_rechnen`) : des nombres et des
 *  numéros de commande, aucun nom de personne.
 */
export function baustelleEingaben(baustelle, welt) {
  const v = vierWochen(welt);
  if (!v) return null;
  const eigene = v.einsaetze.filter((x) => txt(x.baustelle) === baustelle);
  const rund = (h) => Math.round(h * 10) / 10;
  const geplant = eigene.filter((x) => x.geplant);
  const lv = new Map();
  for (const x of eigene) { const anr = txt(x.e && x.e.anr).slice(0, 40); if (anr) lv.set(anr, (lv.get(anr) || 0) + x.stunden); }
  return {
    baustelle, von: v.heute, bis: v.bis,
    plan: { beauftragt: rund(eigene.reduce((s, x) => s + x.stunden, 0)), geplant: rund(geplant.reduce((s, x) => s + x.stunden, 0)), schichten: geplant.length,
      personen: new Set(geplant.map((x) => txt(x.e && (x.e.maId || x.e.name))).filter(Boolean)).size },
    lv: [...lv.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50).map(([anr, h]) => ({ anr, stunden: rund(h) })),
    unterkunft: unterkunftFrei(welt, baustelle, v.heute, v.bis),
    fahrzeuge: fahrzeugeFrei(welt, baustelle, v.einsaetze, v.heute),
  };
}

/** La réponse « une Baustelle s'arrête » : ce qui tombe et ce qui se libère sur 4 semaines ; le simulateur commun complète. */
export function baustelleSzenario(baustelle, welt) {
  const titel = `Stopp ${baustelle}`;
  const e = baustelleEingaben(baustelle, welt);
  if (!e) {
    return { art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", gemessen: false, kopf: `${titel}: der Wochenplan ist auf diesem Gerät nicht gelesen.`, zeilen: [],
      grenze: "Keine Zahl wird geschätzt, solange der Plan fehlt.", ziel: { view: "plan" } };
  }
  const p = e.plan;
  const leer = p.beauftragt <= 0;
  const zeilen = leer ? [] : [
    { text: `Geplant: ${std(p.geplant)} in ${eins(p.schichten, "Schicht", "Schichten")} werden frei · ${eins(p.personen, "Person wird", "Personen werden")} für andere Baustellen planbar`, ziel: { view: "plan" } },
    { text: e.lv.length ? `LV: ${eins(e.lv.length, "Auftragsnummer", "Auftragsnummern")} betroffen — ${e.lv.slice(0, 3).map((x) => `${x.anr} (${std(x.stunden)})`).join(", ")}${e.lv.length > 3 ? " …" : ""}`
      : "LV: keine Auftragsnummer im Plan dieser Baustelle", ziel: { view: "projekte" } },
    { text: e.unterkunft == null ? "Unterkunft: nicht gelesen (nicht in deinem Bereich oder nicht geladen)"
      : e.unterkunft.haeuser ? `Unterkunft: ${eins(e.unterkunft.haeuser, "Haus", "Häuser")} an dieser Baustelle · ${eins(e.unterkunft.betten, "Platz", "Plätze")} · ${eins(e.unterkunft.belegungen, "Belegung", "Belegungen")} im Zeitraum`
        : "Unterkunft: kein Haus ist dieser Baustelle zugeordnet", ziel: { view: "unterkunft" } },
    { text: e.fahrzeuge == null ? "Fahrzeuge: nicht gelesen (nicht in deinem Bereich oder nicht geladen)"
      : `Fahrzeuge: ${e.fahrzeuge.frei ? `${eins(e.fahrzeuge.frei, "Fahrzeug wird", "Fahrzeuge werden")} frei (die Person fährt in vier Wochen nur hierhin)` : "keines wird frei"}`, ziel: { view: "fzliste" } },
    { text: "Gemeinsamer Simulator (betroffene Profile im Katalog): wird gerechnet …", ziel: { view: "lage" }, rechnet: true },
  ];
  return {
    art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", quelle: "Wochenplan · Kette der Stunde · zwilling_szenario_vorschau", gemessen: true,
    kopf: leer ? `${titel}: in den nächsten vier Wochen ist auf ${baustelle} keine Stunde im Plan.`
      : `${titel}: ${std(p.beauftragt)} der Kette der Stunde fallen in den nächsten vier Wochen weg (bis ${ddmm(e.bis)}), ${p.geplant >= p.beauftragt ? "alle schon geplant" : `${std(p.geplant)} davon schon geplant`}.`,
    zeilen, ziel: { view: "plan" },
    grenze: "Nur eine Rechnung: nichts wird geändert. Gespeichert wird ein Baustellen-Stopp nur als Übung — entschieden wird im Plan.",
    ...(leer ? {} : { szenario: { art: "baustelle_stopp", eingaben: e, titel, baustelle, rechnen: true } }),
  };
}

/** Le droit d'une question sur une personne : la vue « plan » (comme FACH.SIMULATION). */
export function darfPersonSzenario(kontext) {
  const d = kontext && kontext.drole;
  if (!d) return false;
  try { return (ansichtenVon(d) || []).includes("plan"); } catch { return false; }
}

/**
 *  La réponse « une personne nommée fait défaut » : ses heures du plan sur 4 semaines et les Schichten à couvrir.
 *  Un nombre et des cases du plan (jour, Baustelle, Funktion) ; aucun motif, aucune donnée de santé.
 */
export function personSzenario(person, welt, kontext = null, text = "") {
  const v = vierWochen(welt);
  const titel = `Ausfall ${person}`;
  if (!v) {
    return { art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", gemessen: false, kopf: `${titel}: der Wochenplan ist auf diesem Gerät nicht gelesen.`, zeilen: [],
      grenze: "Keine Zahl wird geschätzt, solange der Plan fehlt.", ziel: { view: "plan" } };
  }
  const sd = welt && welt.data && welt.data.stammdaten;
  const ma = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.find((m) => m && gleich(m.name, person)) : null;
  const maId = ma ? txt(ma.id) : "";
  const seine = v.einsaetze.filter((x) => x.geplant && ((maId && txt(x.e && x.e.maId) === maId) || gleich(x.e && x.e.name, person)))
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
  if (zwillingEinsAn()) return personBisSonntag({ seine, v, welt, kontext, titel, naechste: /\bn(?:ä|ae|a)chste[nr]?\s+woche\b|\bkommende[nr]?\s+woche\b/iu.test(String(text || "")) });
  const stunden = seine.reduce((s, x) => s + x.stunden, 0);
  const baustellenZahl = new Set(seine.map((x) => txt(x.baustelle))).size;
  const zeilen = seine.slice(0, 4).map((x) => ({ text: `${tagText(x.iso)} · ${txt(x.baustelle)}${txt(x.e && x.e.funktion) ? ` · ${txt(x.e.funktion)}` : ""} · ${std(x.stunden)} zu besetzen`, ziel: { view: "plan" } }));
  if (seine.length > 4) zeilen.push({ text: `… und ${eins(seine.length - 4, "weitere Schicht", "weitere Schichten")} bis ${ddmm(v.bis)}`, ziel: { view: "plan" } });
  // la proposition de la semaine en cours (la même que « Was wäre wenn … » d'hier), en une ligne
  const weeks = welt.data.weeks;
  const woche = weeks.find((w) => montagIso(w) === montagVon(v.heute));
  if (seine.length && woche && typeof welt.ctxFuer === "function") {
    let r = null;
    try { r = wasWaereWenn({ week: woche, ctxFuer: welt.ctxFuer, ohne: ma ? ma.name : person }); } catch { r = null; }
    if (r && r.gemessen && r.zahl) zeilen.push({ text: `Diese Woche: ${eins(r.posten, "Posten", "Posten")} — für ${r.zahl.uebernommen} gibt es einen Vorschlag, ${r.zahl.offen} ${r.zahl.offen === 1 ? "bleibt" : "bleiben"} offen`, ziel: { view: "plan" } });
  }
  const ersatz = seine.length && darfAuftrag("ersatz-suchen", kontext, "plan")
    ? [{ auftrag: "ersatz-suchen", label: "Ersatz suchen", lesart: { verb: "such", objekt: "kette", roh: "Ersatz suchen" }, ansicht: "plan" }] : null;
  return {
    art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", quelle: "Wochenplan · Kette der Stunde", gemessen: true,
    kopf: seine.length
      ? `${titel}: ${std(stunden)} im Plan der nächsten vier Wochen, ${eins(seine.length, "Schicht", "Schichten")} auf ${eins(baustellenZahl, "Baustelle", "Baustellen")} zu besetzen.`
      : `${titel}: in den nächsten vier Wochen ist keine Schicht für ${person} geplant.`,
    zeilen, ziel: { view: "plan" },
    grenze: "Nur Planstunden: kein Grund, keine Gesundheitsangabe. Nichts wird geändert; die Abwesenheit selbst wird auf ihrem Bildschirm erfasst.",
    ...(ersatz ? { auftraege: ersatz } : {}),
  };
}

/** S2 (23.12, MA-2) : la même question donnait 15 Std. à la direction et 82,5 Std. aux autres. Clé AN : la même durée pour tous (de maintenant à dimanche, une Schicht finie ne
 *  s'annule plus), la suite des quatre semaines dite à part. Les noms viennent du Planungsassistent, lu par qui a la ville : ici on dit qui les voit, jamais « 0 Vorschlag ». */
const planer = (p) => { try { return darfSchreiben("plan", p, schreibRechteAktuell()); } catch { return false; } };
function personBisSonntag({ seine, v, welt, kontext, titel, naechste = false }) {
  const jetzt = welt.jetzt ? new Date(welt.jetzt).getTime() : Date.now(), d = new Date(`${v.heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7)); const sonntag = d.toISOString().slice(0, 10);
  // Z0 24.12 : « … nächste Woche krank » rechnete « von heute bis Sonntag ». Genannt : die nächste Woche, Montag bis Sonntag ; was davor noch kommt, bleibt draußen.
  const plus = (iso, t) => { const x = new Date(`${iso}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + t); return x.toISOString().slice(0, 10); }, ab = naechste ? plus(sonntag, 1) : v.heute, ende = naechste ? plus(sonntag, 7) : sonntag;
  const da = seine.filter((x) => x.iso >= ab && schichtVorbei(x.iso, txt(x.e && x.e.von), txt(x.e && x.e.bis), jetzt) !== true), l = da.filter((x) => x.iso <= ende), danach = da.filter((x) => x.iso > ende);
  const summe = (a) => std(a.reduce((s, x) => s + x.stunden, 0)), datum = (iso) => iso.split("-").reverse().join("."), bis = naechste ? `nächste Woche, ${datum(ab)} bis ${datum(ende)}` : sonntag === v.heute ? `heute, ${datum(sonntag)}` : `von heute bis Sonntag, ${datum(sonntag)}`;
  const zeilen = l.map((x) => ({ text: `${tagText(x.iso)} · ${txt(x.baustelle)}${txt(x.e && x.e.funktion) ? ` · ${txt(x.e.funktion)}` : ""} · ${std(x.stunden)} ohne Person`, ziel: { view: "plan" } }));
  if (danach.length) zeilen.push({ text: `Danach bis ${ddmm(v.bis)}: ${eins(danach.length, "weitere Schicht", "weitere Schichten")}, ${summe(danach)}`, ziel: { view: "plan" } });
  const ersatz = da.length && darfAuftrag("ersatz-suchen", kontext, "plan") ? [{ auftrag: "ersatz-suchen", label: "Ersatz suchen", lesart: { verb: "such", objekt: "kette", roh: "Ersatz suchen" }, ansicht: "plan" }] : null;
  return { art: "wissen", domain: SZENARIO_DOMAIN, titel: "Wochenplan", quelle: "Wochenplan · Kette der Stunde", gemessen: true, zeilen, ziel: { view: "plan" },
    kopf: l.length ? `${titel} (${bis}): ${summe(l)} fallen aus, in ${eins(l.length, "Schicht", "Schichten")}.` : `${titel} (${bis}): Dadurch wird keine Schicht offen.`,
    grenze: [da.length ? `Wer einspringen kann, rechnet der Planungsassistent. ${planer(kontext && kontext.drole) ? "Du findest ihn im Wochenplan." : sehenKann(BUERO_PROFILE.filter(planer), kontext && kontext.drole, "plan")}` : "", "Nur gerechnet, nichts wird geändert. Den Grund nenne ich nicht."].filter(Boolean).join(" "),
    ...(ersatz ? { auftraege: ersatz } : {}) };
}

/**
 *  La porte du Faktenraum : rend un résultat au format de `frageStellen`, ou `null` (la phrase continue son chemin :
 *  FACH.SIMULATION, puis le reste). AUS : `null`, toujours.
 */
export function szenarioStellen(text, kontext = null, welt = null) {
  if (!vollHandelnAn()) return null;
  const s = szenarioErkennen(text, welt);
  if (!s) return null;
  if (s.art === "person" && !darfPersonSzenario(kontext)) return null;   // J3 : sans la vue « plan », FACH.SIMULATION garde la question (et son refus)
  const kopf = { erkannt: true, spracheDerFrage: "de", fehlend: [], praezisierung: null, refus: null, verstanden: [], frage: `wissen:${SZENARIO_DOMAIN}`, parameter: { art: s.art } };
  if (s.art !== "person" && !darfSzenario(kontext)) return { ...kopf, refus: { code: "kein_recht", text: "Szenarien des Zwillings gehören nicht zu deinem Bereich." } };
  let antwort;
  try { antwort = s.art === "profil" ? profilSzenario(s.profil, welt || {}) : s.art === "person" ? personSzenario(s.person, welt || {}, kontext, text) : baustelleSzenario(s.baustelle, welt || {}); } catch {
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
  if (s.art === "baustelle_stopp") return baustelleMitVorschau(e, a, s, ohneRechnen, vorschau);   // J3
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

/** J3 : la réponse d'un stopp complétée par le simulateur commun (profils touchés sur le catalogue), avec le geste. */
function baustelleMitVorschau(e, a, s, ohneRechnen, vorschau) {
  const je = vorschau.profile && vorschau.profile.je_profil && typeof vorschau.profile.je_profil === "object" ? vorschau.profile.je_profil : {};
  const profile = Object.keys(je).filter((p) => anzahl(je[p]) > 0).sort((x, y) => anzahl(je[y]) - anzahl(je[x]) || (x < y ? -1 : 1));
  const zeilen = [...ohneRechnen];
  zeilen.push(profile.length
    ? { text: `Betroffene Profile (Punkte des Katalogs): ${profile.slice(0, 4).map((p) => `${label(p)} ${anzahl(je[p])}`).join(" · ")}${profile.length > 4 ? ` · +${profile.length - 4} weitere` : ""}`, ziel: { view: "lage" } }
    : { text: "Betroffene Profile: kein Punkt des Katalogs wird berührt", ziel: { view: "lage" } });
  const geste = { auftrag: "szenario-speichern", label: "Als Szenario speichern", lesart: { roh: `Szenario: ${s.titel}` }, ansicht: "lage",
    szenario: { titel: s.titel, art: s.art, eingaben: s.eingaben } };
  return { ...e, antwort: { ...a, zeilen, szenario: { ...s, rechnen: false, gerechnet: true }, auftraege: [geste] } };
}
