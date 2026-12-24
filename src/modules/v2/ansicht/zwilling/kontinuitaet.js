// ============================================================
//  C2-KONTINUITAET-EXPERTE (compte 2, lot F38 = lot P-D de l'audit docs/plan-1217/audit/AUDIT-09-10.md, 19.12.2026) —
//  le modèle PUR de la continuité et du mode expert des écrans du Digitaler Zwilling, sous la clé
//  concept:v2_kontinuitaet_experte_1219 (AUS : rien n'est lu ni écrit, les écrans d'hier à l'octet) :
//   · concept 10.1 (l. 732) : la question Szenarien et le mode du Digitaler Zwilling restitués au retour, par l'adresse
//     (paramètres `v2zfrage`, `v2zmodus`, même patron que `v2fall` de warum/adresse.js : jamais le #, replaceState) ;
//   · concept 10.6 (l. 812) : une recherche sur tous les réglages de la Zwilling-Steuerung (onglets présents, les quatre
//     choix, le pupitre, les questions Szenarien) ;
//   · concept 10.3 (l. 783) + 10.7 (l. 822) : le volet « Für Fachleute » : versions (état des clés), règles appliquées,
//     délai de lecture, objets du calcul ;
//   · concept 10.7 (l. 820) : les différences entre deux lectures (Büro) ou deux calculs (Strategie), et ce qui reste valable.
//  Aucune paie, aucune écriture serveur, aucun réseau. Tout le texte affiché est en allemand.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { kriseWelt, OPTIONEN, PLAENE } from "../kriseWelt.js";
import { bueroBild } from "./echt.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING } from "./schalter.js";

export const V2_KONTINUITAET = "concept:v2_kontinuitaet_experte_1219";
export const v2KontinuitaetAn = () => { try { return schalterAn(V2_KONTINUITAET) === true; } catch { return false; } };

// ---------------------------------------------------------------- 10.1 · l'adresse garde la question et le mode
export const FRAGE_PARAM = "v2zfrage";
export const MODUS_PARAM = "v2zmodus";
const fensterStd = () => (typeof window !== "undefined" ? window : null);

/** La valeur du paramètre dans une chaîne de requête, si elle fait partie des `erlaubt` ; sinon null. Pur. */
export function wertAusSuche(search, param, erlaubt = []) {
  try {
    const v = new URLSearchParams(String(search || "").replace(/^\?/, "")).get(param);
    return v && (Array.isArray(erlaubt) ? erlaubt : []).includes(v) ? v : null;
  } catch { return null; }
}

/** État initial : clé AUS → null (l'adresse n'est même pas lue). */
export function startAusAdresse(param, erlaubt, fenster = fensterStd(), an = v2KontinuitaetAn) {
  if (!an() || !fenster || !fenster.location) return null;
  return wertAusSuche(fenster.location.search, param, erlaubt);
}

/** Écrit (ou retire, `wert` null) le paramètre sans recharger ni empiler l'historique. Clé AUS → rien. Ne lève jamais. */
export function adresseMerken(param, wert, fenster = fensterStd(), an = v2KontinuitaetAn) {
  try {
    if (!an() || !fenster || !fenster.location || !fenster.history || typeof fenster.history.replaceState !== "function") return false;
    const u = new URL(fenster.location.href);
    const alt = u.searchParams.get(param);
    if (wert == null || wert === "") { if (alt == null) return false; u.searchParams.delete(param); }
    else { if (alt === String(wert)) return false; u.searchParams.set(param, String(wert)); }
    fenster.history.replaceState(fenster.history.state, "", `${u.pathname}${u.search}${u.hash}`);
    return true;
  } catch { return false; }
}

// ---------------------------------------------------------------- 10.6 · recherche sur tous les réglages
export const PULT_EINTRAG = Object.freeze({ id: "pult", art: "pult", titel: "Stufen je Ablauf, Bereich und Kette · Stopp je Bereich",
  wo: "Steuerpult des Digitalen Zwillings · nur Geschäftsführung", text: "Autonomie Stufe Ablauf Bereich Kette Stopp Pult Digitaler Zwilling", tab: null });

export const norm = (s) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Le catalogue cherchable : chaque onglet PRÉSENT de l'hôte (avec le choix qui le contient), le pupitre, les questions Szenarien.
 * @param tabs   [[clé, libellé], …] de l'hôte
 * @param wahl   steuerungWahl(tabs) (modell.js)
 * @param fragen la liste des questions de l'entrée Szenarien
 */
export function einstellungenKatalog(tabs = [], wahl = [], fragen = []) {
  const da = (Array.isArray(tabs) ? tabs : []).filter(Array.isArray);
  const out = da.map(([tab, label]) => {
    const w = (Array.isArray(wahl) ? wahl : []).filter((x) => (x.ziele || []).some((z) => z.tab === tab));
    return { id: `reiter:${tab}`, art: "reiter", titel: String(label), tab,
      wo: w.length ? `Reiter · ${w.map((x) => x.titel).join(", ")}` : "Reiter",
      text: [label, tab, ...w.flatMap((x) => [x.titel, x.frage, x.hinweis || ""])].join(" ") };
  });
  out.push({ ...PULT_EINTRAG });
  if (da.some(([t]) => t === "szenarien")) {
    for (const f of (Array.isArray(fragen) ? fragen : [])) out.push({ id: `frage:${f.id}`, art: "frage", titel: f.frage, tab: "szenarien", frage: f.id, wo: "Szenarien · Frage", text: f.frage });
  }
  return out;
}

/** Tous les mots de la recherche doivent se trouver dans l'entrée (titre, lieu, texte). Recherche vide → []. */
export function einstellungenSuchen(katalog, q) {
  const woerter = norm(q).split(/\s+/).filter(Boolean);
  if (!woerter.length) return [];
  return (Array.isArray(katalog) ? katalog : []).filter((e) => { const t = norm(`${e.titel} ${e.wo} ${e.text}`); return woerter.every((w) => t.includes(w)); });
}

// ---------------------------------------------------------------- 10.3 / 10.7 · le volet « Für Fachleute »
const ALLGEMEIN = Object.freeze(["Gerechnet auf einer Kopie: nichts wird gespeichert, reserviert oder gesendet.",
  "Fehlt eine Quelle, steht „nicht gemessen“ oder „nicht gelesen“, nie 0."]);

export const FACH = Object.freeze({
  krise: { kern: ["szenario/krise.js · kriseVerstehen, stresstest", "ansicht/krise.js"], regeln: ["Feste Einsätze A und B zuerst geschützt.", "Verdikt je Einsatz: bereit · zu bestätigen · nicht möglich."], welt: true },
  plaene: { kern: ["krise/uebung.js · plaeneRechnen", "szenario/krise.js · stresstest"], regeln: ["Referenz P0: ihre Kosten werden C nicht ein zweites Mal angerechnet.", "Zwei gleiche Pläne sind keine zwei Alternativen."], welt: true, optionen: true },
  belastung: { kern: ["krise/uebung.js · Belastungsprobe", "szenario/krise.js · stresstest"], regeln: ["Je Störung wird neu gerechnet; veraltete Pläne werden genannt."], welt: true, optionen: true },
  1640: { kern: ["krise/uebung.js · 16:40", "resilienz/anwendung.js"], regeln: ["Geänderte Prognose, keine Rechnung.", "Mandat: Überschreitung wird genannt, nicht entschieden."], welt: true, optionen: true },
  vergleich: { kern: ["szenario/gesamt.js · gesamtPruefen, variante"], regeln: ["Gleiche Bevölkerung für beide Pläne."], welt: true },
  neu: { kern: ["szenario/neueBaustelle.js · neueBaustellePruefen, termineAusFenster"], regeln: ["Jeder Tag einzeln; zugesagte Einsätze werden mitgerechnet.", "Geschützte Einsätze dürfen nicht schlechter werden."], welt: true },
  ziel: { kern: ["zwilling/zielUebung.js · zielBild", "ziel/varianten.js · zielSuche"], regeln: ["Nur die gewählten Hebel.", "Kostengrenze: darüber braucht es eine neue Freigabe."], welt: true, optionen: true },
  buero: { kern: ["zwilling/echt.js · bueroBild", "Lesung zwilling_buero_offen_lesen (Migration 20261218510000)"], regeln: ["Die Abwesenheit ist nur angenommen: keine Abwesenheit wird gelesen.", "Kein Titel, kein Name, kein Betrag aus den Fakten: nur der Katalogtext."], welt: false },
  strategie: { kern: ["zwilling/echt.js · strategieEcht", "ziel/lesen/realZustand.js", "ziel/strategie.js · strategieVergleich"], regeln: ["Plan aus dieser Sitzung (appStand); nicht geladene Wochen werden genannt.", "Kosten nur aus der Eingabe; ohne Eingabe „nicht gemessen“."], welt: false },
  "modus-unternehmen": { kern: ["zwilling/modell.js · unternehmenBild", "szenario/gesamt.js · gesamtPruefen, variante"], regeln: ["Einzelner Ausfallpunkt: genau eine Person oder ein Fahrzeug weniger, und ein Einsatz wird schlechter."], welt: true },
  "modus-karte": { kern: ["zwilling/modell.js · karteListe", "szenario/gesamt.js · gesamtPruefen"], regeln: ["Kein GPS, keine Ortsdaten: keine Fahrzeit wird berechnet."], welt: true },
});

const uhr = (d) => (d instanceof Date && !Number.isNaN(d.getTime())
  ? new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d) : null);

/** Le délai de lecture, en minutes entières, en allemand. */
export function leseAlter(gelesen, jetzt) {
  if (!(gelesen instanceof Date) || !(jetzt instanceof Date)) return "nicht gelesen";
  const min = Math.max(0, Math.floor((jetzt.getTime() - gelesen.getTime()) / 60000));
  return min < 1 ? "gerade eben" : `vor ${min} Min.`;
}

/** Les objets du monde d'exercice qui ont servi au calcul. */
export function weltObjekte(mitOptionen = false) {
  const w = kriseWelt();
  const z = [
    `Einsätze: ${w.engagements.map((e) => e.engagementId).join(", ")}`,
    `Personen: ${w.personal.ressourcen.map((r) => r.id).join(", ")}`,
    `Fahrzeuge: ${w.fahrzeug.fahrzeuge.map((f) => `${f.id}${f.eigenschaften.status !== "verfuegbar" ? ` (${f.eigenschaften.status})` : ""}`).join(", ")}`,
    `Unterkünfte: ${w.betten.unterkuenfte.map((u) => `${u.id} · ${u.plaetze} Platz`).join(", ")}`,
  ];
  if (mitOptionen) {
    z.push(`Optionen: ${OPTIONEN.map((o) => o.id).join(", ")}`);
    z.push(`Pläne: ${Object.keys(PLAENE).join(", ")}`);
  }
  return z;
}

/**
 * Le volet « Für Fachleute » d'une réponse.
 * @param id      id de la question (FRAGEN) ou « modus-<mode> »
 * @param o.schluessel [[clé, an?], …] : les clés lues par l'écran (la « version » des règles)
 * @param o.jetzt  Date du calcul ; o.gelesen Date de la lecture serveur (Büro) ; o.objekte lignes propres (Büro, Strategie)
 */
export function fachBild(id, { schluessel = [], jetzt = null, gelesen = null, objekte = null } = {}) {
  const f = FACH[id];
  if (!f) return null;
  const versionen = (Array.isArray(schluessel) ? schluessel : []).map(([k, a]) => `${k}: ${a ? "an" : "aus"}`);
  const lesen = f.welt
    ? [`Keine Lesung: Übung auf erfundenen Daten, im Browser gerechnet${uhr(jetzt) ? ` um ${uhr(jetzt)}` : ""}.`]
    : gelesen ? [`Gelesen um ${uhr(gelesen)} · ${leseAlter(gelesen, jetzt)}`] : ["nicht gelesen"];
  return {
    id, kern: [...f.kern], regeln: [...ALLGEMEIN, ...f.regeln], versionen, lesen,
    objekte: Array.isArray(objekte) ? objekte : f.welt ? weltObjekte(!!f.optionen) : ["nicht gelesen"],
  };
}

/** Objets d'une lecture Büro (compteurs seulement : aucun titre, aucun nom). */
export function bueroObjekte(antwort) {
  if (!antwort || antwort.fehler) return ["nicht gelesen"];
  const profile = Array.isArray(antwort.profile) ? antwort.profile : [];
  const konten = new Set(profile.flatMap((p) => (Array.isArray(p.konten) ? p.konten : []).map((k) => String(k.id))));
  return [`Offene Punkte: ${(Array.isArray(antwort.offen) ? antwort.offen : []).length}`, `Profile: ${profile.length}`, `Konten: ${konten.size}`];
}

/** Objets d'un calcul Strategie. */
export function strategieObjekte(r) {
  if (!r || !r.gelesen) return ["nicht gelesen"];
  return [`Wochen gelesen: ${r.abdeckung.gelesen.length} von ${r.abdeckung.soll.length}`, `Offene Posten im Plan: ${r.stand.offenePosten}`,
    `Funktionen: ${r.funktionen.length ? r.funktionen.join(", ") : "keine"}`, `Optionen: ${r.ergebnis.optionen.map((x) => x.label).join(", ") || "keine"}`];
}

// ---------------------------------------------------------------- 10.7 · données concurrentes : deux lectures
/**
 * Büro : ce qui a changé entre deux lectures, et, pour l'absence choisie, ce qui reste valable.
 * → null si l'une des deux lectures manque ou a échoué.
 */
export function bueroUnterschied(alt, neu, abwesend = []) {
  if (!alt || alt.fehler || !neu || neu.fehler) return null;
  const m = (a) => new Map((Array.isArray(a.offen) ? a.offen : []).map((f) => [String(f.id), f]));
  const A = m(alt), N = m(neu);
  const neuDa = [...N.keys()].filter((k) => !A.has(k)).map((k) => N.get(k).titel);
  const erledigt = [...A.keys()].filter((k) => !N.has(k)).map((k) => A.get(k).titel);
  const frist = [...N.keys()].filter((k) => A.has(k) && (A.get(k).frist || null) !== (N.get(k).frist || null))
    .map((k) => ({ id: k, titel: N.get(k).titel, vorher: A.get(k).frist || null, jetzt: N.get(k).frist || null }));   // C2-CORRIGE-DELTA-N (D-3) : `id` = clé de la ligne (le titre du catalogue se répète)
  let gueltig = null;
  if (Array.isArray(abwesend) && abwesend.length) {
    const klasse = (b) => { const x = new Map(); for (const [n, l] of [["faellig", []], ["uebernommen", b.uebernommen], ["kapazitaet", b.kapazitaet], ["ohne", b.ohneEmpfaenger]]) for (const z of l) x.set(String(z.id), n); return x; };
    const ka = klasse(bueroBild(alt, abwesend)), kn = klasse(bueroBild(neu, abwesend));
    const ids = [...new Set([...ka.keys(), ...kn.keys()])];
    gueltig = { bleibt: ids.filter((i) => ka.get(i) === kn.get(i)).length, geaendert: ids.filter((i) => ka.get(i) !== kn.get(i)).length };
  }
  return { neu: neuDa, erledigt, frist, gleich: [...N.keys()].filter((k) => A.has(k)).length - frist.length, gueltig,
    leer: !neuDa.length && !erledigt.length && !frist.length };
}

/**
 * Strategie : deux calculs. Mêmes saisies → ce que le plan a changé, option par option (ce qui reste valable) ;
 * saisies différentes → `eingabe: true`, aucune comparaison inventée. → null s'il manque un calcul lu.
 */
export function strategieUnterschied(alt, neu) {
  if (!alt || !neu || !alt.r || !neu.r || !alt.r.gelesen || !neu.r.gelesen) return null;
  if (alt.eingabe !== neu.eingabe) return { eingabe: true };
  const a = alt.r, n = neu.r;
  const opt = n.ergebnis.optionen.map((x) => {
    const v = a.ergebnis.optionen.find((y) => y.id === x.id);
    return { label: x.label, vorher: v ? v.gewonnenMinuten : null, jetzt: x.gewonnenMinuten, bleibt: !!v && v.gewonnenMinuten === x.gewonnenMinuten };
  });
  const plan = [];
  if (a.stand.offenePosten !== n.stand.offenePosten) plan.push(`Offene Posten: ${a.stand.offenePosten} → ${n.stand.offenePosten}`);
  if (a.abdeckung.gelesen.length !== n.abdeckung.gelesen.length) plan.push(`Wochen gelesen: ${a.abdeckung.gelesen.length} → ${n.abdeckung.gelesen.length}`);
  if (a.ergebnis.basisText !== n.ergebnis.basisText) plan.push(`Ohne Option: ${a.ergebnis.basisText} → ${n.ergebnis.basisText}`);
  return { eingabe: false, plan, optionen: opt, leer: !plan.length && opt.every((o) => o.bleibt) };
}

// ---------------------------------------------------------------- la « version » d'un écran : l'état des clés qu'il lit
export const ZWILLING_SCHLUESSEL = Object.freeze([V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING, V2_KONTINUITAET]);
export const zwillingSchluessel = () => ZWILLING_SCHLUESSEL.map((k) => { let a = false; try { a = schalterAn(k) === true; } catch { a = false; } return [k, a]; });
