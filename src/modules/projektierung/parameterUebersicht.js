// ============================================================
//  PROJEKTIERUNG · TOUS LES PARAMÈTRES D'UN DOSSIER
//
//  Demande du propriétaire (16.11.2026) : « où sont tous les paramètres… je
//  veux quelque chose de concret ». Ce fichier rassemble en UNE liste chaque
//  valeur qui entre dans le calcul de CE dossier : le nom, la valeur en
//  vigueur, son origine, ses bornes, la source de la règle et l'étape de
//  l'écran où elle se change.
//
//  Calcul pur, rien d'inventé : il relit les mêmes tables que le calcul
//  (regelwerk.js, weitereProjektierungen.js, akustikDaten.js, bedarf.js,
//  sonderfaelleDaten.js, wochenplanBindung.js, systeme.js) et les mêmes
//  couches (défaut, maison, plan lu, dossier). Une valeur qui manque reste
//  `null` et se dit « nicht festgelegt ».
// ============================================================
import { A08_GRENZEN, PARAMETER, regelwerk } from "./regelwerk.js";
import { PARAMETER_WEITERE, regelwerkWeitere } from "./weitereProjektierungen.js";
import { PARAMETER_AKUSTIK, akustikParameter } from "./akustikDaten.js";
import { BEDARF_PARAMETER } from "./bedarf.js";
import { PARAMETER_SONDER } from "./sonderfaelleDaten.js";
import { BINDUNG_PARAMETER } from "./wochenplanBindung.js";
import { A08_REGELN, GRENZEN_FELDER, HERSTELLERWERTE, STANDARD_PROFIL, profilVon } from "./systeme.js";
import { PARAMETER_WORT } from "./hinweisTextDossier.js";

/** D'où vient la valeur en vigueur. */
export const HERKUNFT = Object.freeze({
  STANDARD: "Standard", HAUS: "Haus", PLAN: "im Sicherungsplan gelesen", DOSSIER: "im Dossier eingestellt",
  BLATT: "am Blatt eingegeben", FEST: "Regel (fest)", HERSTELLER: "Herstellerangabe",
});

/** Les thèmes, dans l'ordre où le calcul s'en sert. */
export const GRUPPEN = Object.freeze([
  ["gleis", "Je Gleis: Geschwindigkeit, Räumzeit, Zuschlag"],
  ["frist", "Sicherheitsfrist und Räumzeit"],
  ["as", "Annäherungsstrecke"],
  ["warn", "Warnsystem und Warngeber"],
  ["system", "Gewähltes Warnsystem und seine Grenzen"],
  ["a08", "Feste Grenzen nach RRil 132.0118 A08"],
  ["fa", "Feste Absperrung"],
  ["lf", "Lf-Signalisierung"],
  ["weitere", "Weitere Projektierungen (Posten, Sicherheitsraum, Oberleitung)"],
  ["akustik", "Akustik"],
  ["sonder", "Sonderfälle"],
  ["bedarf", "Material"],
  ["bindung", "Bindung an den Wochenplan"],
]);

// Le thème d'un paramètre de regelwerk.js, par son nom.
const gruppeVon = (k) => (/^(fa)/.test(k) ? "fa" : /^lf/.test(k) ? "lf"
  : /^(asVerfahren|stufeKmh|laVerfahren|maschinen|handschalterV|vMax)/.test(k) ? "as"
    : /^(abstandWarngeber|warngeber|warnsignal)/.test(k) ? "warn" : "frist");

// Ce que l'écran « Rechenregeln » du dossier sait régler ; le reste se règle pour la maison.
const IM_DOSSIER = new Set(["sicherheitszuschlagS", "raeumzeitAglS", "raeumzeitNglS", "abstandWarngeberM", "faElementLaengeM", "faUeberstandM",
  "asVerfahren", "laVerfahren", "maschineneigeneWarnanlage", "handschalterVerlaengerung"]);

const AKUSTIK_WORT = Object.freeze({
  ueberStoerschallDb: "Warnsignal über dem Störschall, mindestens", bezugsabstandM: "Bezugsabstand des Nennpegels",
  abnahmeJeDekadeDb: "Pegelabnahme je Abstandsdekade", ketteAbstandGleisachseM: "Abstand der Warngeberkette zur Gleisachse",
  abstandDiagrammMaxM: "Größter Abstand im Diagramm", summierung: "Summierung der Warngeber",
  stoerschallDrittesGleisDbA: "Störschall eines Zuges im dritten Gleis", stoerschallSpitzeFeldketteDbA: "Störschallspitze, bis zu der die Feldkette genügt",
  pegelAmOhrMaxDbA: "Höchster Pegel am Ohr", pegelAmOhrMinDbA: "Kleinster Pegel am Ohr",
});
const BEDARF_WORT = Object.freeze({ reserveProzent: "Reserve", reserveStueck: "Reserve je Position", jePosten: "Ausrüstung je Posten", menge: "Menge von Hand" });
const SONDER_WORT = Object.freeze({
  buepSchliesszeitS: "Bahnübergangsposten: Schließzeit", buepPosten: "Bahnübergangsposten: Anzahl",
  weicheZweigVKmh: "Weichenbereich: Geschwindigkeit je Fahrweg", rangierVKmh: "Rangierbetrieb: Geschwindigkeit",
  stromschieneNennspannungV: "Stromschiene: Nennspannung", stromschieneAbdeckungElementM: "Stromschiene: Länge eines Abdeckelements",
  ohneRaumRaeumzeitS: "Ohne seitlichen Sicherheitsraum: Räumzeit",
});
// Où se lit la saisie d'un paramètre des Sonderfälle dans `optionen.sonder`.
const SONDER_PFAD = Object.freeze({
  buepSchliesszeitS: ["buep", "schliesszeitS"], buepPosten: ["buep", "posten"], rangierVKmh: ["rangier", "vKmh"],
  stromschieneNennspannungV: ["stromschiene", "nennspannungV"], stromschieneAbdeckungElementM: ["stromschiene", "abdeckungElementM"],
  ohneRaumRaeumzeitS: ["ohneRaum", "raeumzeitS"],
});
const BINDUNG_WORT = Object.freeze({
  pruefFristTage: "Schicht auf ungeprüftem Dossier: Frist", ablaufWarnTage: "Ablauf der Gültigkeit: Vorwarnung", dringlichTage: "Dringlichkeitsstufen (sofort, hoch, mittel)",
});
const A08_WORT = Object.freeze({
  zuschlagMinAtwsS: "Mindestsicherheitszuschlag ATWS", zuschlagMinFunkBidirektionalS: "Mindestsicherheitszuschlag, bidirektionaler Funk (mit Zustimmung der BzS)",
  zuschlagMinKabelS: "Mindestsicherheitszuschlag, Kabelanlage (mit Zustimmung der BzS)", handschalterAglVerlaengerungM: "Handschalter im nicht gesperrten Arbeitsgleis: Verlängerung",
  handschalterAglRaeumzeitMaxS: "Handschalter im nicht gesperrten Arbeitsgleis: größte Räumzeit", handschalterAglZuschlagMinS: "Handschalter im nicht gesperrten Arbeitsgleis: kleinster Zuschlag",
  ketteLaengeMaxM: "Länge einer Warnkette, höchstens", ketteLaengeErsteLetzteMaxM: "Erste oder letzte Kette, höchstens",
  ketteLaengeManuelleRuecknahmeMaxM: "Kette mit manueller Rücknahme, höchstens", vereinfachtArbeitsstelleMaxM: "Vereinfachte ATWS-Planung: Arbeitsstelle, höchstens",
  vereinfachtArbeitszeitMaxH: "Vereinfachte ATWS-Planung: Arbeitszeit, höchstens", vereinfachtEinschaltstellenMax: "Vereinfachte ATWS-Planung: Einschaltstellen, höchstens",
  mindestsicherheitszuschlagS: "Mindestsicherheitszuschlag ATWS", mindestsicherheitszuschlagFunkBidirektionalS: "Mindestsicherheitszuschlag, bidirektionaler Funk",
  mindestsicherheitszuschlagKabelS: "Mindestsicherheitszuschlag, Kabelanlage", zuschlagMannueberwachungManuellS: "Zuschlag bei manueller Mannüberwachung",
  zuschlagMannueberwachungAutomatischS: "Zuschlag bei automatischer Mannüberwachung", verlaengerungHandschalterAglM: "Verlängerung bei Handschalter im Arbeitsgleis",
  wsgAbstandAladinM: "Aufstellabstand ALADIN / Autoprowa+",
});
const GRENZE_WORT = Object.freeze({
  warnbereichMaxM: "Warnbereich, höchstens", warnbereichUeblichM: "Übliche Länge des Warnbereichs", warngeberMaxJeZentrale: "Warngeber je Zentrale, höchstens",
  warngeberMaxJeKette: "Warngeber je Kette, höchstens", folgegeraeteJeFunkWarngeber: "Folgegeräte je Funkwarngeber", warngruppenMax: "Warngruppen, höchstens",
  warngeberMaxJeGruppe: "Warngeber je Gruppe, höchstens", teilnehmerMax: "Teilnehmer, höchstens", einschaltstellenMax: "Einschaltstellen, höchstens",
  senderMaxJeZentrale: "Sender je Zentrale, höchstens", detektorenMaxJeSender: "Detektoren je Sender, höchstens", funkreichweiteM: "Funkreichweite",
  repeaterFaktor: "Faktor mit Repeater", kabelMaxM: "Kabellänge, höchstens", pegelMinDbA: "Pegel, mindestens", pegelMaxDbA: "Pegel, höchstens",
  systemeJeFrequenzMax: "Systeme je Frequenz, höchstens", maschinenLaengeMinM: "Maschinenlänge, mindestens", maschinenLaengeMaxM: "Maschinenlänge, höchstens",
  zuschlagMannueberwachungS: "Zuschlag der Mannüberwachung",
});
const HERSTELLER_WORT = Object.freeze({
  funkWarnmittelMaxJeZentrale: "Funkwarnmittel je Zentrale, höchstens", baustellenlaengeJeKetteM: "Baustellenlänge je Kette, bis zu",
  pegelStufenAw126LDbA: "Pegelstufen AW126-L", handtasterKabelMaxM: "Kabel des Handtasters, bis zu", kabelMaxM: "Kabellänge, höchstens",
  baustellenlaengeMinM: "Baustellenlänge, mindestens", baustellenlaengeMaxM: "Baustellenlänge, bis zu", geraeteMaxJeZentrale: "Geräte je Zentrale, höchstens",
  detektorInduktivVMaxKmh: "Induktiver Detektor: Geschwindigkeit, bis zu", funkreichweiteM: "Funkreichweite",
});

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const zahl = (x) => String(Math.round(x * 1000) / 1000).replace(".", ",");
const WAHL_TEXT = Object.freeze({
  tabelle: "nach amtlicher Tabelle", stufe: "nächste Stufe, dann Formel", formel: "genaue Geschwindigkeit, Formel",
  durchgehend: "auf der ganzen Annäherungsstrecke", arbeitsstelle: "nur an der Arbeitsstelle",
  punktuell: "wie die Blätter des Hauses (punktuelle Warnung: einer je Richtung)", annaeherung: "Annäherungsstrecke ÷ Abstand (Vorgabe des Hauses, keine Regel der DB)", haus: "Länge der Arbeitsstelle ÷ Abstand", aufstellregel: "Aufstellregel (je Kette + 1)",
  naechster: "nur der nächste Warngeber", energetisch: "alle Warngeber, energetisch",
  handschalter: "Sicherungsposten mit Handschalter", technisch: "technische Detektion", posten: "Sicherungsposten ohne Warnsystem",
});

/** Une valeur, en texte ; `null` = « nicht festgelegt ». */
export function wertText(wert, einheit) {
  if (wert == null || (typeof wert === "number" && !Number.isFinite(wert))) return "nicht festgelegt";
  if (typeof wert === "boolean") return wert ? "ja" : "nein";
  if (Array.isArray(wert)) return wert.length ? `${wert.map((x) => (istZahl(x) ? zahl(x) : String(x))).join(" / ")}${einheit ? ` ${einheit}` : ""}` : "nicht festgelegt";
  if (typeof wert === "string") return WAHL_TEXT[wert] || wert;
  if (istZahl(wert)) return einheit ? `${zahl(wert)} ${einheit}` : zahl(wert);
  return "nicht festgelegt";
}

/** Les bornes d'un paramètre, en texte. */
export function grenzenText(p) {
  if (!p) return "";
  if (Array.isArray(p.werte)) return p.werte.map((w) => wertText(w)).join(" · ");
  const e = p.einheit ? ` ${p.einheit}` : "";
  if (istZahl(p.min) && istZahl(p.max)) return `${zahl(p.min)} – ${zahl(p.max)}${e}`;
  if (istZahl(p.min)) return `mindestens ${zahl(p.min)}${e}`;
  if (istZahl(p.max)) return `höchstens ${zahl(p.max)}${e}`;
  return "";
}

const zeile = (gruppe, id, name, wert, p, herkunft, ziel, mehr = {}) => ({
  gruppe, id, name, wert: wert ?? null, wertText: wertText(wert, p && p.einheit), einheit: (p && p.einheit) || "",
  herkunft, grenzen: grenzenText(p), quelle: (p && p.quelle) || "", ziel: ziel || null, ...mehr,
});

/**
 * Tous les paramètres qui entrent dans le calcul de ce dossier.
 * @param {object} dossier  le dossier (optionen, korrekturen)
 * @param {object} plan     le résultat de planVon(dossier, {haus})
 * @param {object} modell   le plan lu, corrigé (modellMitKorrekturen)
 * @param {{haus?:object}} [umfeld]
 * @returns {{zeilen:object[], gruppen:Array<{id:string, titel:string, zeilen:object[]}>, zahl:{gesamt:number, offen:number, eingestellt:number}}}
 */
export function parameterUebersicht(dossier, plan, modell, { haus } = {}) {
  const optionen = (dossier && dossier.optionen) || {};
  const korrekturen = (dossier && dossier.korrekturen) || {};
  const hausWerte = haus && typeof haus === "object" ? haus : {};
  const zeilen = [];

  // ── Je Gleis : ce que le plan dit, ou ce que le dossier a corrigé ──
  const tabelle = (plan && plan.tabelle31) || [];
  for (const g of (modell && modell.gleise) || []) {
    const key = `${g.art}${g.nr}`;
    const k = korrekturen[key] || {};
    const s = tabelle.find((t) => t.gleis === key) || {};
    const name = `${g.art === "agl" ? "Arbeitsgleis" : "Nachbargleis"} ${g.nr}`;
    const zusatz = g.name ? String(g.name) : undefined;
    const her = (feld) => (k[feld] && k[feld].wert != null ? HERKUNFT.DOSSIER : HERKUNFT.PLAN);
    const zahlOder = (x) => (istZahl(x) || x === "entfällt" ? x : null);
    zeilen.push(zeile("gleis", `${key}.vArbeitKmh`, `${name}: Geschwindigkeit aus 2.9`, s.sperrung === "Ja" ? "gesperrt" : zahlOder(g.vArbeitKmh), { einheit: "km/h", quelle: "Sicherungsplan, Abschnitt 2.9" }, her("vArbeitKmh"), "dossier", { zusatz }));
    zeilen.push(zeile("gleis", `${key}.raeumzeit`, `${name}: Räumzeit`, zahlOder(s.raeumzeit), { einheit: "s", quelle: PARAMETER.raeumzeitAglS.quelle },
      k.raeumzeitS && k.raeumzeitS.wert != null ? HERKUNFT.DOSSIER : istZahl(g.raeumzeitS) ? HERKUNFT.PLAN : HERKUNFT.STANDARD, "dossier", { zusatz }));
    zeilen.push(zeile("gleis", `${key}.zuschlag`, `${name}: Sicherheitszuschlag`, zahlOder(s.zuschlag), { einheit: "s", quelle: PARAMETER.sicherheitszuschlagS.quelle },
      optionen.zuschlagS != null || optionen.sicherheitszuschlagS != null ? HERKUNFT.DOSSIER : HERKUNFT.STANDARD, "regeln", { zusatz }));
    zeilen.push(zeile("gleis", `${key}.annaeherungsstrecke`, `${name}: Annäherungsstrecke (berechnet)`, zahlOder(s.annaeherungsstrecke), { einheit: "m", quelle: PARAMETER.asVerfahren.quelle }, "berechnet", "rechenweg", { zusatz }));
  }

  // ── regelwerk.js : défaut, maison, plan lu, dossier ──
  const rw = (plan && plan.regelwerk && plan.regelwerk.werte) ? plan.regelwerk : regelwerk(hausWerte, optionen);
  const HERKUNFT_RW = [HERKUNFT.STANDARD, HERKUNFT.HAUS, HERKUNFT.PLAN, HERKUNFT.DOSSIER];
  for (const [k, p] of Object.entries(PARAMETER)) {
    zeilen.push(zeile(gruppeVon(k), k, PARAMETER_WORT[k] || k, rw.werte[k], p, HERKUNFT_RW[(rw.herkunft && rw.herkunft[k]) || 0], IM_DOSSIER.has(k) ? "regeln" : "hausregeln"));
  }
  if (!Object.hasOwn(optionen, "einschaltungWahl") || optionen.einschaltungWahl == null) {
    zeilen.push(zeile("as", "einschaltungWahl", "Einschaltung, wenn die BzS sie offen lässt", null, { quelle: "Vordruck 132.0118V10, 2.11" }, HERKUNFT.STANDARD, "regeln"));
  } else zeilen.push(zeile("as", "einschaltungWahl", "Einschaltung, wenn die BzS sie offen lässt", optionen.einschaltungWahl, { quelle: "Vordruck 132.0118V10, 2.11" }, HERKUNFT.DOSSIER, "regeln"));

  // ── Le système choisi et ses limites ──
  const profilId = optionen.systemProfil || STANDARD_PROFIL;
  const hausProfile = hausWerte.systemProfile && typeof hausWerte.systemProfile === "object" ? hausWerte.systemProfile : {};
  const profil = profilVon(hausProfile[profilId] || profilId);
  const profilName = profil ? [profil.hersteller, profil.baureihe].filter(Boolean).join(" · ") || "ohne Hersteller (keine Grenzen geprüft)" : null;
  zeilen.push(zeile("system", "systemProfil", "Gewähltes Warnsystem", profilName, { quelle: "DB-Freigabeliste ATWS (Zöllner, Schweizer Electronic)" }, optionen.systemProfil ? HERKUNFT.DOSSIER : HERKUNFT.STANDARD, "system"));
  if (profil) {
    const g = profil.grenzen || {};
    for (const feld of Object.keys(GRENZEN_FELDER)) {
      const f = g[feld];
      zeilen.push(zeile("system", `grenze.${feld}`, GRENZE_WORT[feld] || feld, f ? f.wert : null, { einheit: GRENZEN_FELDER[feld], quelle: f && f.stelle ? f.stelle : "" },
        hausProfile[profilId] ? HERKUNFT.HAUS : f && f.wert != null ? HERKUNFT.HERSTELLER : HERKUNFT.STANDARD, "system"));
    }
    if (Array.isArray(profil.aufstellabstaendeM)) zeilen.push(zeile("system", "aufstellabstaendeM", "Zugelassene Aufstellabstände", profil.aufstellabstaendeM, { einheit: "m" }, HERKUNFT.HERSTELLER, "system"));
    const hw = HERSTELLERWERTE[profil.basis || profil.id] || null;
    for (const [feld, f] of Object.entries(hw || {})) {
      zeilen.push(zeile("system", `hersteller.${feld}`, HERSTELLER_WORT[feld] || feld, f.wert, { einheit: f.einheit, quelle: f.stelle || "" }, HERKUNFT.HERSTELLER, null));
    }
  }

  // ── Bornes fixes de A08 ──
  for (const [k, f] of Object.entries(A08_GRENZEN)) zeilen.push(zeile("a08", `a08.${k}`, A08_WORT[k] || k, f.wert, { einheit: f.einheit, quelle: f.quelle }, HERKUNFT.FEST, null));
  for (const [k, f] of Object.entries(A08_REGELN)) zeilen.push(zeile("a08", `a08r.${k}`, A08_WORT[k] || k, f.wert, { einheit: f.einheit, quelle: f.stelle || "" }, HERKUNFT.FEST, null));

  // ── weitereProjektierungen.js : défaut, maison, dossier ──
  const rwW = plan && plan.weitere && plan.weitere.regelwerk && plan.weitere.regelwerk.werte ? plan.weitere.regelwerk : regelwerkWeitere(hausWerte, optionen);
  const HERKUNFT_W = [HERKUNFT.STANDARD, HERKUNFT.HAUS, HERKUNFT.DOSSIER];
  for (const [k, p] of Object.entries(PARAMETER_WEITERE)) {
    zeilen.push(zeile(/^fa/.test(k) ? "fa" : "weitere", k, PARAMETER_WORT[k] || k, rwW.werte[k], p, HERKUNFT_W[(rwW.herkunft && rwW.herkunft[k]) || 0], "weitere"));
  }

  // ── Akustik : maison puis dossier ──
  const ak = akustikParameter((hausWerte.akustik || {}).parameter, ((optionen.akustik || {}).parameter) || {});
  for (const [k, p] of Object.entries(PARAMETER_AKUSTIK)) {
    zeilen.push(zeile("akustik", `akustik.${k}`, AKUSTIK_WORT[k] || k, ak.werte[k], p, [HERKUNFT.STANDARD, HERKUNFT.HAUS, HERKUNFT.DOSSIER][ak.herkunft[k] || 0], "akustik"));
  }

  // ── Sonderfälle : saisies du dossier ──
  const sonder = optionen.sonder || {};
  for (const [k, p] of Object.entries(PARAMETER_SONDER)) {
    let wert = null;
    if (k === "weicheZweigVKmh") {
      const v = (Array.isArray((sonder.weiche || {}).zweige) ? sonder.weiche.zweige : []).map((z) => z && z.vKmh).filter(istZahl);
      wert = v.length ? v : null;
    } else if (SONDER_PFAD[k]) { const [b, f] = SONDER_PFAD[k]; const x = (sonder[b] || {})[f]; wert = istZahl(x) ? x : null; }
    zeilen.push(zeile("sonder", `sonder.${k}`, SONDER_WORT[k] || k, wert ?? p.wert, p, wert != null ? HERKUNFT.DOSSIER : HERKUNFT.STANDARD, "sonder"));
  }

  // ── Material ──
  const bd = optionen.bedarf || {};
  for (const [k, p] of Object.entries(BEDARF_PARAMETER)) {
    if (k === "menge") continue;   // une saisie par position, visible dans l'étape Material
    let wert = bd[k];
    if (k === "jePosten") { const v = Object.entries(bd.jePosten || {}).filter(([, x]) => istZahl(x)); wert = v.length ? v.map(([, x]) => x) : null; }
    zeilen.push(zeile("bedarf", `bedarf.${k}`, BEDARF_WORT[k] || k, wert ?? p.wert, p, wert != null ? HERKUNFT.DOSSIER : HERKUNFT.STANDARD, "bedarf"));
  }

  // ── Wochenplan ──
  for (const [k, p] of Object.entries(BINDUNG_PARAMETER)) zeilen.push(zeile("bindung", `bindung.${k}`, BINDUNG_WORT[k] || k, p.wert, p, HERKUNFT.STANDARD, "wochenplan"));

  const gruppen = GRUPPEN.map(([id, titel]) => ({ id, titel, zeilen: zeilen.filter((z) => z.gruppe === id) })).filter((g) => g.zeilen.length);
  return {
    zeilen, gruppen,
    zahl: {
      gesamt: zeilen.length,
      offen: zeilen.filter((z) => z.wert == null).length,
      eingestellt: zeilen.filter((z) => z.herkunft === HERKUNFT.DOSSIER || z.herkunft === HERKUNFT.HAUS).length,
    },
  };
}
