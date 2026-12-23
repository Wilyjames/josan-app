// ============================================================
//  PROJEKTIERUNG · LE PERSONNEL QUE LE PLAN IMPOSE, CONTRE CELUI DE LA SCHICHT
//  (calcul pur)
//
//  Ordre du propriétaire, 16.11.2026 : « le concept de connexion avec le
//  Wochenplan doit être encore optimisé, mieux établi, poussé à une nouvelle
//  dimension. » Une Projektierung ne dit pas seulement des mètres : elle dit
//  combien de postes il faut au bord de la voie. Ce fichier le compte, puis le
//  compare à ce que la Schicht du Wochenplan porte réellement ce jour-là, et
//  aux titres valables des personnes posées.
//
//  Trois temps, trois fonctions :
//    bedarfVon(plan)              ce que le plan calculé exige, rôle par rôle ;
//    personalDerSchicht(block, d) qui est posé, avec quelle fonction ;
//    besetzungPruefen(…)          manque, surplus, titre échu.
//
//  Ce qui ne se décide pas ne se devine pas : un nombre que le plan ne donne
//  pas reste `null` (« offen ») et sort en Hinweis ; un registre de titres
//  qui n'a pas répondu ne juge personne.
//
//  Le rôle ↔ la fonction du Wochenplan (catalogue lib/funktionen.js) :
//    Sicherungsaufsicht              150 SA, 175 SA W
//    Sicherungsposten mit Handsch.   425 WS HFE (et 100 SI quand l'interrupteur
//                                    de la maison « Sipo ⇒ 425 » est allumé)
//    Bediener des Warnsystems        400 ATWS BED
//    Sicherungsposten                100 SI
//    Absperrposten                   100 SI (propriétaire, 16.09.2026 :
//                                    « ASP c'est SIPO »)
//    Bahnerder                       250 BAE
// ============================================================
import { funktionsCode, funktionsLabel } from "../../lib/funktionen.js";
import { effektiveZelle } from "../../lib/woche.js";
import { maByName } from "../../lib/lohn.js";
import { qualifikationFuer, scheineFuer } from "../../lib/planungsAssistent.js";
import { sipo425An } from "../verwaltung/sipo425.js";

export const ROLLE = Object.freeze({
  AUFSICHT: "sicherungsaufsicht",
  BEDIENER: "bediener_warnsystem",
  HFE: "posten_handschalter",
  SIPO: "sicherungsposten",
  ABSPERR: "absperrposten",
  BAHNERDER: "bahnerder",
});

/** L'ordre dans lequel les rôles se servent : les fonctions qui n'ont qu'un
 *  rôle d'abord, les deux rôles du « 100 SI » ensuite. */
export const ROLLEN_FOLGE = Object.freeze([ROLLE.AUFSICHT, ROLLE.BEDIENER, ROLLE.HFE, ROLLE.SIPO, ROLLE.ABSPERR, ROLLE.BAHNERDER]);

/** Les codes de fonction qui tiennent un rôle. */
export const ROLLEN_CODES = Object.freeze({
  [ROLLE.AUFSICHT]: Object.freeze(["150", "175"]),
  [ROLLE.BEDIENER]: Object.freeze(["400"]),
  [ROLLE.HFE]: Object.freeze(["425"]),
  [ROLLE.SIPO]: Object.freeze(["100"]),
  [ROLLE.ABSPERR]: Object.freeze(["100"]),
  [ROLLE.BAHNERDER]: Object.freeze(["250"]),
});

/** Les fonctions de Sicherung : posées sans que le plan les demande, elles se signalent. */
export const SICHERUNGS_CODES = Object.freeze(["100", "150", "175", "400", "425"]);

// ── Les sources (affichées à côté du besoin) ───────────────────────────
const Q_AUFSICHT = "Vordruck 132.0118V10, Abschnitt 4 (Durchführung der Sicherungsmaßnahmen); DGUV Vorschrift 78 (Sicherungsaufsicht)";
const Q_BEDIENER = "Vorgabe des Hauses: ein Warnsystem wird von einem ATWS-Bediener (Funktion 400) aufgebaut und bedient; die Anzahl je Zentrale legt keine öffentliche Quelle fest";
const Q_HFE = "Vordruck 132.0118V10, 2.1 Nr. 4 und 2.2 Nr. 5; Projektierungsblatt: je Einschaltstelle ein Sicherungsposten mit Handschalter";
const Q_SIPO = "DGUV Regel 101-024, 5.3.1 (Außen-, Zwischen- und Innenposten); Vordruck 132.0118V10, 2.1 Nr. 3 und 4 (Überwachungsposten)";
const Q_ABSPERR = "Vordruck 132.0118V10, 3.7; DGUV Regel 101-024, 4.3; im Wochenplan als 100 SI geführt (Vorgabe des Hauses, 16.09.2026)";
const Q_BAHNERDER = "DGUV Regel 101-024, 5.13.4; Anzahl und Standorte der Bahnerdung nach Betra";

export const ROLLEN_QUELLE = Object.freeze({
  [ROLLE.AUFSICHT]: Q_AUFSICHT, [ROLLE.BEDIENER]: Q_BEDIENER, [ROLLE.HFE]: Q_HFE,
  [ROLLE.SIPO]: Q_SIPO, [ROLLE.ABSPERR]: Q_ABSPERR, [ROLLE.BAHNERDER]: Q_BAHNERDER,
});

export const STUFE = Object.freeze({ ABWEICHUNG: "abweichung", HINWEIS: "hinweis" });

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Une ligne de besoin : la somme de ce qui est connu ; `offen` dès qu'une part manque. */
function rolleAus(rolle, teile, mehr = {}) {
  const bekannt = teile.filter((t) => istZahl(t.anzahl));
  return {
    rolle, anzahl: bekannt.length ? bekannt.reduce((s, t) => s + t.anzahl, 0) : teile.length ? null : 0,
    offen: teile.some((t) => !istZahl(t.anzahl)), mindestens: false,
    codes: ROLLEN_CODES[rolle], quelle: ROLLEN_QUELLE[rolle], teile, ...mehr,
  };
}

/**
 * Combien d'Überwachungsposten ce plan demande ; `null` = la saisie manque. Le nombre est UNE saisie du dossier : il sert
 * au plan de postes comme à la mesure « … und Überwachungsposten », sur une ou plusieurs voies ; compté une fois.
 * Personnel, matériel et calculation lisent ce nombre-ci.
 */
export function ueberwachungspostenZahl(plan) {
  const w = (plan && plan.weitere) || {};
  const ausMassnahme = (Array.isArray(w.ueberwachung) ? w.ueberwachung : []).map((u) => (istZahl(u.anzahl) ? u.anzahl : null));
  if (ausMassnahme.some((n) => n == null)) return null;
  const ausPlan = (Array.isArray(w.postenplaene) ? w.postenplaene : []).map((p) => (p.anzahl && istZahl(p.anzahl.ueberwachungsposten) ? p.anzahl.ueberwachungsposten : 0));
  return Math.max(0, ...ausPlan, ...ausMassnahme);
}

/**
 * Le personnel que le plan calculé impose à chaque Schicht.
 *
 * @param {object} plan  rendu par planen() ou planVon() (blaetter, weitere, festeAbsperrungen)
 * @returns {{rollen: Array<{rolle:string, anzahl:number|null, offen:boolean, mindestens:boolean, codes:string[], quelle:string,
 *   teile:Array<{anzahl:number|null, grund:string, gleis?:string}>}>, hinweise: Array<{code:string}>, personalNoetig: boolean}}
 */
export function bedarfVon(plan) {
  if (!plan || typeof plan !== "object") return { rollen: [], hinweise: [{ code: "bedarf_plan_fehlt" }], personalNoetig: false };
  const hinweise = [];
  const blaetter = Array.isArray(plan.blaetter) ? plan.blaetter : [];
  const weitere = plan.weitere && typeof plan.weitere === "object" ? plan.weitere : {};
  const warn = blaetter.filter((b) => b && b.blattArt === "warnsystem");
  const gleisVon = (b) => (Array.isArray(b.schutzgleise) ? b.schutzgleise.join(" / ") : "");
  const rollen = [];

  // ── Postes à Handschalter : un par point de déclenchement ──
  const hfe = warn.filter((b) => b.einschaltArt === "handschalter").map((b) => ({
    anzahl: b.stueckliste && istZahl(b.stueckliste.handschalter) ? b.stueckliste.handschalter : ["links", "rechts"].filter((s) => b[s]).length,
    grund: "handschalter", gleis: gleisVon(b),
  }));

  // ── Postes sans système : Außen-, Zwischen-, Innenposten ; Überwachungsposten ──
  const sipo = [];
  const plaene = Array.isArray(weitere.postenplaene) ? weitere.postenplaene : [];
  for (const p of plaene) {
    const gleis = p.blatt ? gleisVon(p.blatt) : "";
    if (p.fehler || !p.anzahl) { sipo.push({ anzahl: null, grund: "postenplan", gleis, fehler: p.fehler || null }); continue; }
    sipo.push({ anzahl: p.anzahl.aussenposten, grund: "aussenposten", gleis });
    sipo.push({ anzahl: istZahl(p.anzahl.zwischenposten) ? p.anzahl.zwischenposten : null, grund: "zwischenposten", gleis });
    sipo.push({ anzahl: p.anzahl.innenposten, grund: "innenposten", gleis });
  }
  const ueberwachung = Array.isArray(weitere.ueberwachung) ? weitere.ueberwachung : [];
  const ueberwachungen = ueberwachungspostenZahl(plan);
  if (ueberwachungen !== 0) sipo.push({ anzahl: ueberwachungen, grund: "ueberwachungsposten", gleis: ueberwachung.map((u) => u.gleis).join(" / ") });

  // ── Absperrposten ──
  const absperr = (Array.isArray(weitere.absperrposten) ? weitere.absperrposten : []).map((a) => ({
    anzahl: !a.fehler && istZahl(a.anzahl) ? a.anzahl : null, grund: "absperrposten", gleis: a.gleis || "", fehler: a.fehler || null,
  }));

  const fa = Array.isArray(plan.festeAbsperrungen) ? plan.festeAbsperrungen : [];
  const personalNoetig = warn.length > 0 || sipo.length > 0 || absperr.length > 0 || fa.length > 0;

  // ── Sicherungsaufsicht : une, dès que le plan porte une mesure tenue par le Sicherungsunternehmen ──
  if (personalNoetig) rollen.push(rolleAus(ROLLE.AUFSICHT, [{ anzahl: 1, grund: "sicherungsmassnahme" }], { mindestens: true }));
  else hinweise.push({ code: "aufsicht_nicht_ableitbar" });

  // ── Bediener : un au moins dès qu'un système d'avertissement se pose ──
  if (warn.length) {
    rollen.push(rolleAus(ROLLE.BEDIENER, [{ anzahl: 1, grund: "warnsystem" }], { mindestens: true }));
    const zentralen = warn.reduce((s, b) => s + (b.stueckliste && istZahl(b.stueckliste.zentralen) ? b.stueckliste.zentralen : 1), 0);
    if (zentralen > 1) hinweise.push({ code: "bediener_je_zentrale_pruefen", zentralen });
  }
  if (hfe.length) rollen.push(rolleAus(ROLLE.HFE, hfe));
  if (sipo.length) rollen.push(rolleAus(ROLLE.SIPO, sipo));
  if (absperr.length) rollen.push(rolleAus(ROLLE.ABSPERR, absperr));
  // Plusieurs feuilles : les postes s'additionnent, le planificateur le sait.
  if (hfe.length > 1 || plaene.length > 1) hinweise.push({ code: "posten_mehrerer_blaetter_summiert", blaetter: Math.max(hfe.length, plaene.length) });

  // ── Bahnerder : la caténaire coupée se met à la terre ; le nombre relève de la Betra ──
  const ol = weitere.oberleitung;
  if (ol && !ol.fehler && ol.ausgeschaltet === true) {
    rollen.push(rolleAus(ROLLE.BAHNERDER, [{ anzahl: null, grund: "bahnerdung" }], { mindestens: true, erdungsgarnituren: istZahl(ol.erdungsgarniturenAnzahl) ? ol.erdungsgarniturenAnzahl : null }));
  }

  for (const r of rollen) if (r.offen && r.rolle !== ROLLE.BAHNERDER) hinweise.push({ code: "bedarf_offen", rolle: r.rolle });
  return { rollen, hinweise, personalNoetig };
}

/**
 * Qui est posé sur ce jour du Kasten. La règle « abgerechnet prime » est celle
 * de la maison (`effektiveZelle`) ; une fonction sans nom est un poste à
 * pourvoir et ne compte pas ; un nom sans fonction lisible se signale.
 *
 * @returns {{personen: Array<{pi:number, name:string, maId:string, funktion:string, code:string, zweitfunktion:string, zweitCode:string|null}>,
 *   offenePositionen: Array<{pi:number, funktion:string, code:string|null}>, ohneFunktion: Array<{pi:number, name:string}>}}
 */
export function personalDerSchicht(block, tag) {
  const personen = [];
  const offenePositionen = [];
  const ohneFunktion = [];
  ((block && block.pers) || []).forEach((p, pi) => {
    const pd = p && p.perDay && p.perDay[tag];
    if (!pd) return;
    const eff = effektiveZelle(pd);
    const code = funktionsCode(pd.funktion);
    if (!eff.name) {
      if (txt(pd.funktion)) offenePositionen.push({ pi, funktion: code ? funktionsLabel(code) : txt(pd.funktion), code });
      return;
    }
    if (!code) { ohneFunktion.push({ pi, name: eff.name }); return; }
    const zweitCode = funktionsCode(pd.zweitfunktion);
    personen.push({
      pi, name: eff.name, maId: eff.maId || "", funktion: funktionsLabel(code), code,
      zweitfunktion: zweitCode ? funktionsLabel(zweitCode) : "", zweitCode,
    });
  });
  return { personen, offenePositionen, ohneFunktion };
}

/** Le titre d'une personne pour une fonction, ce jour-là, avec la pièce qui le porte. */
function titel(person, funktion, { datum, qualis, stammdaten }) {
  if (!datum) return { urteil: "unbekannt", schein: null };
  const ma = person.maId ? null : maByName(stammdaten, person.name);
  const maId = person.maId || (ma && ma.id) || "";
  const tag = new Date(`${datum}T12:00:00`);
  const urteil = qualifikationFuer(qualis, person.name, funktion, tag, maId);
  let schein = null;
  if (urteil === "abgelaufen" || urteil === "ja") {
    const t = scheineFuer(qualis, person.name, funktion, maId);
    const passt = (t && t.passt) || [];
    // La pièce qui porte le verdict : la plus tardive (sans échéance = sans fin).
    const beste = [...passt].sort((a, b) => String(b.ablauf || "9999").localeCompare(String(a.ablauf || "9999")))[0];
    if (beste) schein = { name: beste.name || "", ablauf: beste.ablauf || null };
  }
  return { urteil, schein };
}

/**
 * Le besoin contre le personnel posé.
 *
 * @param {object} bedarf    rendu par bedarfVon()
 * @param {object} personal  rendu par personalDerSchicht()
 * @param {object} optionen  { datum: "AAAA-MM-JJ", qualis: Array|null (null = registre non lu),
 *                             stammdaten, sipoAls425: boolean (défaut : l'interrupteur de la maison) }
 * @returns {{zeilen:Array, sonstige:Array, befunde:Array<{code:string, stufe:string}>, zaehler:object, ok:boolean}}
 */
export function besetzungPruefen(bedarf, personal, optionen = {}) {
  const { datum = null, qualis = null, stammdaten = null } = optionen;
  const sipoAls425 = optionen.sipoAls425 ?? sipo425An();
  const rollen = (bedarf && bedarf.rollen) || [];
  const leute = (personal && personal.personen) || [];
  const offenePositionen = (personal && personal.offenePositionen) || [];
  const befunde = [];
  const frei = leute.map((p) => ({ ...p }));
  // Une personne tient UN poste : inscrite sur deux lignes, elle ne compte pas pour deux. Seules la Sicherungsaufsicht et
  // la conduite du système (« mindestens ») peuvent être la même personne ; un poste au Gleis, jamais.
  const schluesselVon = (p) => String(p.maId || p.name).trim().toLowerCase().replace(/\s+/g, " ");
  const amPosten = new Set(); const mitRolle = new Set(); const doppelt = new Map();
  const nehmen = (codes, hoechstens, geteilt = false) => {
    const aus = [];
    for (let i = 0; i < frei.length && aus.length < hoechstens;) {
      const p = frei[i]; const s = schluesselVon(p);
      if (!codes.includes(p.code)) { i += 1; continue; }
      frei.splice(i, 1);
      if (mitRolle.has(s)) doppelt.set(s, p.name);
      if (amPosten.has(s) || (geteilt ? aus.some((q) => schluesselVon(q) === s) : mitRolle.has(s))) continue;
      mitRolle.add(s); if (!geteilt) amPosten.add(s);
      aus.push(p);
    }
    return aus;
  };

  const zeilen = [...rollen].sort((a, b) => ROLLEN_FOLGE.indexOf(a.rolle) - ROLLEN_FOLGE.indexOf(b.rolle)).map((r) => {
    // « mindestens » : toute personne de la fonction tient le rôle, il n'y a pas de surplus.
    // Sinon le rôle prend d'abord sa part CONNUE : deux rôles partagent le 100 SI.
    const grenze = r.mindestens ? Infinity : istZahl(r.anzahl) ? r.anzahl : 0;
    const personen = nehmen(ROLLEN_CODES[r.rolle], grenze, r.mindestens).map((p) => ({ ...p, ersatz: false, alsFunktion: p.funktion }));
    return { rolle: r.rolle, soll: r.anzahl, offen: r.offen, mindestens: r.mindestens, quelle: r.quelle, teile: r.teile, personen };
  });

  // Sipo ⇒ 425 (interrupteur de la maison) : un 100 SI resté libre tient un Handschalter.
  const hfe = zeilen.find((z) => z.rolle === ROLLE.HFE);
  if (hfe && sipoAls425 && istZahl(hfe.soll) && hfe.personen.length < hfe.soll) {
    for (const p of nehmen(["100"], hfe.soll - hfe.personen.length)) hfe.personen.push({ ...p, ersatz: true, alsFunktion: funktionsLabel("425") });
  }
  // Un rôle dont une part du nombre est ouverte reçoit ce qui reste de sa fonction :
  // ces personnes ne sont ni un manque ni un surplus tant que le nombre manque.
  for (const z of zeilen) {
    if (!z.offen || z.mindestens) continue;
    for (const p of nehmen(ROLLEN_CODES[z.rolle], Infinity)) z.personen.push({ ...p, ersatz: false, alsFunktion: p.funktion });
  }

  let ungelesen = false;
  for (const z of zeilen) {
    z.ist = z.personen.length;
    z.fehlt = istZahl(z.soll) ? Math.max(0, z.soll - z.ist) : 0;
    z.vakant = offenePositionen.filter((o) => ROLLEN_CODES[z.rolle].includes(o.code)).length;
    z.status = z.fehlt > 0 ? "fehlt" : !istZahl(z.soll) || z.offen ? "offen" : "gedeckt";
    if (z.fehlt > 0) befunde.push({ code: "besetzung_fehlt", stufe: STUFE.ABWEICHUNG, rolle: z.rolle, soll: z.soll, ist: z.ist, fehlt: z.fehlt });
    if (z.rolle === ROLLE.BAHNERDER && z.ist === 0) befunde.push({ code: "bahnerder_nicht_gesetzt", stufe: STUFE.HINWEIS, rolle: z.rolle });
    for (const p of z.personen) {
      const t = titel(p, p.alsFunktion, { datum, qualis, stammdaten });
      p.qualifikation = t.urteil;
      p.schein = t.schein;
      if (t.urteil === "ungelesen") ungelesen = true;
      if (t.urteil === "abgelaufen") befunde.push({ code: "qualifikation_abgelaufen", stufe: STUFE.ABWEICHUNG, rolle: z.rolle, name: p.name, funktion: p.alsFunktion, schein: t.schein && t.schein.name, ablauf: t.schein && t.schein.ablauf });
      // Décision du 17.11.2026 : un poste de sécurité tenu sans justificatif au registre est une Abweichung, pas une simple remarque —
      // le registre est la seule preuve que le module a ; elle se lève en inscrivant le justificatif ou en remplaçant la personne.
      if (t.urteil === "fehlt") befunde.push({ code: "qualifikation_nicht_hinterlegt", stufe: STUFE.ABWEICHUNG, rolle: z.rolle, name: p.name, funktion: p.alsFunktion });
      if (p.ersatz) befunde.push({ code: "handschalter_durch_sipo", stufe: STUFE.HINWEIS, rolle: z.rolle, name: p.name });
    }
  }

  // Ce qui reste : un surplus d'une fonction demandée, une fonction de Sicherung
  // que le plan ne demande pas, ou du personnel dont le plan ne dit rien.
  const gefragt = new Set(zeilen.flatMap((z) => ROLLEN_CODES[z.rolle]));
  // Tant qu'un nombre du besoin est ouvert, un « surplus » de la même fonction ne se juge pas.
  const ungewiss = new Set(zeilen.filter((z) => z.offen || !istZahl(z.soll)).flatMap((z) => ROLLEN_CODES[z.rolle]));
  const jeCode = new Map();
  const sonstige = [];
  for (const p of frei) {
    if (gefragt.has(p.code) || SICHERUNGS_CODES.includes(p.code)) jeCode.set(p.code, [...(jeCode.get(p.code) || []), p]);
    else sonstige.push(p);
  }
  const ueber = [];
  for (const [code, liste] of jeCode) {
    const namen = liste.map((p) => p.name);
    if (!gefragt.has(code)) befunde.push({ code: "funktion_ohne_bedarf", stufe: STUFE.HINWEIS, funktion: funktionsLabel(code), anzahl: liste.length, namen });
    else if (!ungewiss.has(code)) { befunde.push({ code: "besetzung_ueberzaehlig", stufe: STUFE.HINWEIS, funktion: funktionsLabel(code), anzahl: liste.length, namen }); ueber.push(...liste); }
    else sonstige.push(...liste);
  }
  // Un manque que la seconde fonction de quelqu'un pourrait couvrir : à regarder, pas compté.
  for (const z of zeilen.filter((x) => x.fehlt > 0)) {
    const zweite = leute.filter((p) => p.zweitCode && ROLLEN_CODES[z.rolle].includes(p.zweitCode) && !z.personen.some((q) => q.pi === p.pi));
    if (zweite.length) befunde.push({ code: "deckung_durch_zweitfunktion_pruefen", stufe: STUFE.HINWEIS, rolle: z.rolle, namen: zweite.map((p) => p.name) });
  }

  for (const name of doppelt.values()) befunde.push({ code: "person_doppelt", stufe: STUFE.HINWEIS, name });

  // Ce que le Wochenplan ne dit pas.
  if (!leute.length && !offenePositionen.length && rollen.length) befunde.push({ code: "kein_personal_gesetzt", stufe: STUFE.HINWEIS });
  if (offenePositionen.length) befunde.push({ code: "position_ohne_name", stufe: STUFE.HINWEIS, anzahl: offenePositionen.length, funktionen: [...new Set(offenePositionen.map((o) => o.funktion))] });
  for (const o of (personal && personal.ohneFunktion) || []) befunde.push({ code: "person_ohne_funktion", stufe: STUFE.HINWEIS, name: o.name });
  if (ungelesen) befunde.push({ code: "qualis_nicht_gelesen", stufe: STUFE.HINWEIS });
  if (!datum && zeilen.some((z) => z.personen.length)) befunde.push({ code: "datum_der_schicht_fehlt", stufe: STUFE.HINWEIS });
  for (const h of (bedarf && bedarf.hinweise) || []) if (h.code === "bedarf_offen") befunde.push({ ...h, stufe: STUFE.HINWEIS });

  const zaehle = (code) => befunde.filter((b) => b.code === code).length;
  return {
    zeilen, sonstige, ueberzaehlig: ueber, befunde,
    zaehler: {
      soll: zeilen.reduce((s, z) => s + (istZahl(z.soll) ? z.soll : 0), 0), ist: zeilen.reduce((s, z) => s + z.ist, 0),
      fehlt: zeilen.reduce((s, z) => s + z.fehlt, 0), ueberzaehlig: ueber.length,
      abgelaufen: zaehle("qualifikation_abgelaufen"), nichtHinterlegt: zaehle("qualifikation_nicht_hinterlegt"),
    },
    ok: !befunde.some((b) => b.stufe === STUFE.ABWEICHUNG),
  };
}

/** Le besoin en une ligne, pour une cellule du Wochenplan : « 1 SA, 2 Sipo HFE, 1 ATWS BED ». */
const KURZ = { [ROLLE.AUFSICHT]: "SA", [ROLLE.BEDIENER]: "ATWS BED", [ROLLE.HFE]: "Sipo HFE", [ROLLE.SIPO]: "Sipo", [ROLLE.ABSPERR]: "ASP", [ROLLE.BAHNERDER]: "BAE" };
export function bedarfKurz(bedarf, { ohne = [] } = {}) {
  return ((bedarf && bedarf.rollen) || [])
    .filter((r) => istZahl(r.anzahl) && r.anzahl > 0 && !ohne.includes(r.rolle))
    .map((r) => `${r.anzahl}${r.offen ? "+" : ""} ${KURZ[r.rolle]}`);
}
export const ROLLE_KURZ = Object.freeze(KURZ);
