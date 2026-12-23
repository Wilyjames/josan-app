// ============================================================
//  ZWILLING · EINE EINSTELLUNG TESTEN, BEVOR SIE GILT (M10, 03.12, lot R ; clé zwilling:rejeu_reglage_1203).
//  Un changement (Frist d'une étape, Träger = fonction d'une étape, niveau d'un Ablauf / d'une étape, paliers d'escalade)
//  est REJOUÉ sur les 4 dernières semaines RÉELLES (le verlauf de netz_zwilling_verlauf, déjà pseudonymisé, aucun nom) :
//  le jumeau de la Steuerung (src/lib/zwilling/reglerSimulation.js, rejoue) tourne deux fois — l'Ablauf tel qu'il est, puis
//  l'Ablauf changé — et l'on montre la différence :
//   · les gestes du réseau qui auraient changé (démarrer, fermer, relayer, rappeler), par sorte ;
//   · les retards évités / créés : pour chaque étape réelle de la fenêtre, l'échéance d'hier contre l'échéance proposée
//     (jours ouvrés RP, fériés du verlauf), la fin réelle (ou le jour du rejeu si elle est encore ouverte) ;
//   · la charge par fonction avant / après : étapes de la fenêtre et étapes ouvertes au jour du rejeu, cloches du rejeu.
//  RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ : « Simulieren » est un calcul au clic, en mémoire. Seul « Übernehmen » écrit.
//  Plafonds : le verlauf est déjà plafonné par le serveur (5 000 lignes par liste) ; ici au plus REJEU_MAX_SCHRITTE étapes
//  comptées pour les retards et la charge (au-delà : « gekappt »), un seul rejeu par clic.
//  Le seuil d'un signal n'existe pas dans le réseau (aucun réglage, aucun moteur ne le lit) : « nicht verfügbar », jamais
//  un faux résultat.
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de personne, aucune donnée de paie
//  (le verlauf ne rend la paie qu'en compte ; ce nombre est redit tel quel).
// ============================================================
import { rejoue, berlinTag, tagPlus, werteVon, PALIER_NAMEN, AKTIONEN, elementSchutz, stufeVon, verlaufAbdeckung } from "../../lib/zwilling/reglerSimulation.js";
import { netzAbdeckungText, nachgespieltText } from "../../lib/zwilling/verlaufEhrlichText.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";   // Z1 V394 (13.12) : mots purs, aucune clé lue ici

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const ms = (x) => { const t = typeof x === "string" || typeof x === "number" ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : null; };
const TAG = /^\d{4}-\d{2}-\d{2}$/;

// les mots de la paie et de l'argent du catalogue serveur (netz_motor_schutz, 20261202000520), sur un identifiant de fonction
const LOHN_WORT = /(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)/;
const GELD_WORT = /(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|kosten|bestellung|einkauf)/;
// M10 (04.12) F1 (revue M3) : les mots du client du même catalogue (« kunde » y est jugé AVANT « geld » : Rechnung bezahlen, Mahnung …
// Zahlung) — un Träger qui les porte ne se déplace pas non plus (hier : —)
const KUNDE_WORT = /(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreib|mahn|lieferschein|gutschrift|inkasso|reklamation|aufmass)/;
export const FRIST_MAX = 30;   // la règle du modèle (tagesbericht_ablauf_schreiben : 0–30 jours ouvrés)
export const REJEU_MAX_SCHRITTE = 5000;
export const GRUND_MIN = 3;
export const GRUND_MAX = 300;
/** Les changements que CE lot écrit lui-même (versionnés par netz_reglage_*) ; « stufe » et « eskalation » passent par la
 *  Steuerung existante (netz_steuerung_*), « signal_schwelle » n'existe pas dans le réseau. */
export const EIGENE_ARTEN = Object.freeze(["frist", "traeger"]);
export const STEUERUNG_ARTEN = Object.freeze(["stufe", "eskalation"]);

export const REJEU_TEXT = Object.freeze({
  titel: "Einstellung testen",
  was: "Eine Änderung wird zuerst mit den letzten vier echten Wochen nachgespielt. Erst „Übernehmen“ speichert sie — als neue Version, jederzeit zurücksetzbar.",
  nicht_gelesen: "Die letzten vier Wochen konnten nicht gelesen werden — keine Simulation möglich.",
  nicht_verfuegbar_schwelle: "Nicht verfügbar: das Netz kennt keinen Schwellenwert für Signale.",
  nicht_verfuegbar_signal: "Nicht verfügbar: dieses Signal ist in den letzten vier Wochen nicht vorgekommen.",
  nicht_verfuegbar_kette: "Nicht verfügbar: eine Eskalationskette gilt für einen Schritt — bitte den Schritt angeben. Die Werktage je Stufe gelten für alle Abläufe (Steuerung des Netzes).",
  schon_so: "Schon so eingestellt — nichts zu ändern.",
  traeger_schutz: "Lohn oder Geld: dieser Schritt wird nicht verschoben — darüber entscheidet ein Mensch.",
  traeger_neu: "Dieser Schritt ist noch nicht eingestuft: erst einstufen, dann verschieben.",
  // M14 (04.12) F1-quater (e) : la liste blanche du serveur (20261204100030) — un pas sans « frei » explicite (hier : —)
  traeger_nicht_freigegeben: "Nicht freigegeben: Schritt erst unter Einstufung als frei markieren",
  // M10 (04.12) F1 (revue M3) : toute autre classe du serveur (Kunde, extra, Plan, Person, Unterschrift, Unumkehrbares) (hier : —)
  traeger_geschuetzt: "Abgelehnt: geschützter Schritt (z. B. Kunde, Rechnung, Mahnung, besonders geschützt) — er wird nicht verschoben, darüber entscheidet ein Mensch.",
  kette_lohn: "Lohn: das Netz bleibt bei diesem Schritt auf Stufe 0 (Aus), bis „alle Abläufe“ entschieden ist — Erinnerungen hier nur von Hand.",
  kette_schutz: "Geschützter Schritt: die Erinnerung bleibt ein Vorschlag (höchstens Stufe 1).",
  ungueltig: "Angabe ungültig.",
  unbekannt: "Dieser Schritt ist nicht (mehr) im Ablauf.",
  gleich: "Das ist schon die geltende Einstellung.",
  simuliert: "Simuliert: vier Wochen nachgespielt — nichts gespeichert. Prüf den Unterschied, dann „Übernehmen“ oder „Verwerfen“.",
  verworfen: "Verworfen — nichts gespeichert.",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — neue Version",
  grund_fehlt: "Bitte einen Grund angeben (3–300 Zeichen).",
  kein_recht: "Nur die Geschäftsführung ändert Abläufe.",
  aus: "Das Testen von Einstellungen ist ausgeschaltet.",
  konflikt: "Der Ablauf wurde inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  neu_einstufen: "Ein anderer Träger macht den Schritt zu einem geänderten Schritt: bis er neu eingestuft ist, schlägt das Netz ihn nur vor (höchstens Stufe 1).",
  paie: "Lohn: das Netz schlägt nur vor (höchstens Stufe 1); ein Mensch entscheidet.",
  annahme: "Nachgespielt mit denselben Regeln wie der Server. Die echten Erledigt-Zeitpunkte bleiben gleich; nur Fristen, Träger und Stufen ändern sich.",
  gekappt: "Mehr Schritte als gezählt — die Zahlen sind eine Untergrenze.",
  ausschnitt: "Nachgespielt wurde nur dieser Ablauf: Obergrenzen, die alle Abläufe teilen (Gesten je Lauf, Glocken je Empfänger und Tag), sind nicht mitgerechnet.",
  ausschnitt_eskalation: "Die Eskalation gilt für alle Abläufe; nachgespielt wurde nur dieser Ablauf.",
  zu_gross: "Zu viele Schritte für eine Simulation im Browser — bitte für einen Ablauf testen oder in der „Steuerung des Netzes“ simulieren.",
});

const ART_TEXT = Object.freeze({ frist: "Frist", traeger: "Träger", stufe: "Stufe", eskalation: "Eskalation", signal_schwelle: "Schwelle" });

// ---- le calendrier (netz_motor_werktage_plus, comme le jumeau) ----
function kalender(feiertage) {
  const frei = new Set(Array.isArray(feiertage) ? feiertage.filter((t) => TAG.test(txt(t))) : []);
  const werktag = (tag) => { const d = new Date(`${tag}T00:00:00Z`).getUTCDay(); return d >= 1 && d <= 5 && !frei.has(tag); };
  const memo = new Map();   // (jour, n) → jour : les étapes d'un même jour ne recalculent pas le calendrier
  const plus = (tag, n) => {
    const key = `${tag}|${n}`;
    if (memo.has(key)) return memo.get(key);
    memo.set(key, plusRoh(tag, n));
    return memo.get(key);
  };
  const plusRoh = (tag, n) => {
    let d = tag; let i = 0; let k = Math.max(0, n || 0);
    while (!werktag(d) && i < 30) { d = tagPlus(d, 1); i += 1; }
    while (k > 0 && i < 400) { d = tagPlus(d, 1); i += 1; if (werktag(d)) k -= 1; }
    return d;
  };
  return { werktag, plus };
}
/** Le jour ouvré RP `n` jours après `tag` (exporté pour les bancs). */
export function werktagePlus(tag, n, feiertage = []) { return kalender(feiertage).plus(tag, n); }
/** M10 (04.12) lot G1 : le même calendrier (mémorisé), relu par rejeuGlobal.js pour recalculer « avant » par tranches (hier : privé). */
export { kalender as reglageKalender };

/** Le pas d'un Ablauf dans le verlauf. → { funktion_id, frist_werktage } | null */
function schrittVon(verlauf, ablaufId, nr) {
  const a = liste(verlauf && verlauf.ablaeufe).find((x) => x.id === ablaufId);
  const s = a ? liste(a.schritte).find((x) => x.nr === nr) : null;
  return s ? { funktion_id: txt(s.funktion_id) || null, frist_werktage: Number.isInteger(s.frist_werktage) ? s.frist_werktage : 0 } : null;
}

/** L'escalade d'un brouillon : ["erinnerung:1", "vertretung:2", "leitung:3"] (nom ou nom:jours ouvrés 1–60) → { paliers } | null.
 *  Un nom seul garde sa valeur actuelle ; un palier absent n'est pas touché. */
export function paliersAus(wert, werte) {
  if (!Array.isArray(wert) || !wert.length) return null;
  const ist = werteVon(werte).paliers;
  const out = {};
  for (const roh of wert) {
    const [name, tage] = txt(roh).split(":");
    if (!PALIER_NAMEN.includes(name) || name in out) return null;
    if (tage === undefined) { out[name] = ist[name]; continue; }
    const n = Number(tage);
    if (!Number.isInteger(n) || n < 1 || n > 60) return null;
    out[name] = n;
  }
  const folge = PALIER_NAMEN.filter((p) => p in out).map((p) => out[p]);
  for (let i = 1; i < folge.length; i += 1) if (folge[i] < folge[i - 1]) return null;   // une échelle monte
  return out;
}

/** La chaîne d'une étape → la ligne de niveau du geste « erinnern » de cette étape (voir aenderungAus). */
function ketteAus(e, basis, verlauf, werte) {
  if (!basis.ablaufId || basis.nr === null) return { fehler: REJEU_TEXT.nicht_verfuegbar_kette, nichtVerfuegbar: true };
  if (!schrittVon(verlauf, basis.ablaufId, basis.nr)) return { fehler: REJEU_TEXT.unbekannt };
  const namen = e.wert.map((p) => txt(p));
  const idx = namen.map((n) => PALIER_NAMEN.indexOf(n));
  if (idx.some((i) => i < 0) || idx.some((i, k) => k > 0 && i <= idx[k - 1])) return { fehler: REJEU_TEXT.ungueltig };
  const element = `${basis.ablaufId}#${basis.nr}`;
  const schutz = elementSchutz(verlauf, werte, "schritt", element) || null;
  const alles = istObj(verlauf.schalter) && verlauf.schalter.alles === true;
  if (schutz === "paie" && !alles) return { fehler: REJEU_TEXT.kette_lohn, nichtVerfuegbar: true, schutz };
  const gewollt = namen.includes("leitung") || namen.includes("gf") ? 2 : 1;
  const wert = schutz ? Math.min(gewollt, 1) : gewollt;
  const ist = stufeVon(verlauf, { werte, stufen: liste(verlauf.stufen) }, { aktion: "erinnern", ablauf: basis.ablaufId, nr: basis.nr }).stufe;
  if (ist === wert) return { fehler: REJEU_TEXT.schon_so, gleich: true };
  return { ...basis, art: "eskalation", kette: true, namen, wert, alt: ist, gewollt, stufeArt: "schritt", element, aktion: "erinnern", schutz, eigen: false,
    paliers: { erinnerung: werte.paliers.erinnerung, vertretung: werte.paliers.vertretung, leitung: werte.paliers.leitung } };
}

/**
 * Le brouillon (zwillingEntwurf.js) → l'Änderung que le rejeu sait jouer, contre le verlauf lu.
 * → { art, ablaufId, nr, signal, wert, alt, schutz, eigen, quelle, beleg } | { fehler, nichtVerfuegbar? }
 */
export function aenderungAus(entwurf, verlauf) {
  const e = istObj(entwurf) ? entwurf : null;
  if (!e) return { fehler: REJEU_TEXT.ungueltig };
  if (e.art === "signal_schwelle") return { fehler: REJEU_TEXT.nicht_verfuegbar_schwelle, nichtVerfuegbar: true };
  if (!istObj(verlauf)) return { fehler: REJEU_TEXT.nicht_gelesen, nichtGelesen: true };
  const werte = werteVon(verlauf.einstellungen && verlauf.einstellungen.werte);
  const basis = { art: e.art, ablaufId: e.ablaufId || null, nr: Number.isInteger(e.nr) ? e.nr : null, signal: e.signal || null,
    quelle: e.quelle || "hand", beleg: istObj(e.beleg) ? e.beleg : null };
  if (e.art === "frist" || e.art === "traeger") {
    if (!basis.ablaufId || basis.nr === null) return { fehler: REJEU_TEXT.ungueltig };
    const s = schrittVon(verlauf, basis.ablaufId, basis.nr);
    if (!s) return { fehler: REJEU_TEXT.unbekannt };
    const schutz = elementSchutz(verlauf, werte, "schritt", `${basis.ablaufId}#${basis.nr}`) || null;
    if (e.art === "frist") {
      if (!Number.isInteger(e.wert) || e.wert < 0 || e.wert > FRIST_MAX) return { fehler: REJEU_TEXT.ungueltig };
      if (e.wert === s.frist_werktage) return { fehler: REJEU_TEXT.gleich, gleich: true };
      return { ...basis, wert: e.wert, alt: s.frist_werktage, schutz, eigen: true };
    }
    const f = txt(e.wert);
    if (!/^[a-z0-9_]{1,120}$/.test(f)) return { fehler: REJEU_TEXT.ungueltig };
    if (f === s.funktion_id) return { fehler: REJEU_TEXT.gleich, gleich: true };
    // R1 (revue M3, 04.12) : une étape Lohn / Geld ne se déplace pas — ni DEPUIS (classe du serveur, verlauf.schutz), ni VERS une
    // fonction de paie / d'argent (mots du catalogue serveur, netz_motor_schutz) ; non classée (« neu ») : dans le doute, non.
    // Le serveur rejuge (netz_reglage_schutz, 22023).
    const wort = (x) => LOHN_WORT.test(txt(x)) || GELD_WORT.test(txt(x));   // la fonction d'hier ET celle de demain
    // M10 (04.12) F1 (revue M3) : TOUTE classe du serveur refuse (kunde, extra, plan, person, signatur, irreversibel …) — seul « frei »,
    // ou rien, laisse passer ; et les mots du client sur la fonction d'hier / de demain (hier : paie, geld, neu et les mots Lohn / Geld)
    const kunde = (x) => KUNDE_WORT.test(txt(x).toLowerCase());
    // M14 (04.12) F1-bis nit 4 (revue M3) : le titre du pas aussi (indice d'affichage seulement ; le serveur juge, 20261204100020)
    if ((schutz != null && schutz !== "frei") || wort(f) || wort(s.funktion_id) || kunde(f) || kunde(s.funktion_id) || kunde(s.titel)) {
      const lohnGeld = schutz === "paie" || schutz === "geld" || wort(f) || wort(s.funktion_id);
      return { fehler: schutz === "neu" ? REJEU_TEXT.traeger_neu : schutz === "ohne_freigabe" ? REJEU_TEXT.traeger_nicht_freigegeben   // F1-quater (e)
        : lohnGeld ? REJEU_TEXT.traeger_schutz : REJEU_TEXT.traeger_geschuetzt,
        nichtVerfuegbar: true, abgelehnt: true, schutz };
    }
    return { ...basis, wert: f, alt: s.funktion_id, schutz, eigen: true };
  }
  if (e.art === "stufe") {
    if (!Number.isInteger(e.wert) || e.wert < 0 || e.wert > 3) return { fehler: REJEU_TEXT.ungueltig };
    let art; let element;
    if (basis.signal) {
      const k = Object.keys(istObj(verlauf.schutz) ? verlauf.schutz : {}).find((x) => x === `signal:${basis.signal}`);
      if (!k) return { fehler: REJEU_TEXT.nicht_verfuegbar_signal, nichtVerfuegbar: true };
      art = "signal"; element = basis.signal;
    } else if (basis.ablaufId && basis.nr !== null) {
      if (!schrittVon(verlauf, basis.ablaufId, basis.nr)) return { fehler: REJEU_TEXT.unbekannt };
      art = "schritt"; element = `${basis.ablaufId}#${basis.nr}`;
    } else if (basis.ablaufId) {
      if (!liste(verlauf.ablaeufe).some((a) => a.id === basis.ablaufId)) return { fehler: REJEU_TEXT.unbekannt };
      art = "ablauf"; element = basis.ablaufId;
    } else return { fehler: REJEU_TEXT.ungueltig };
    const schutz = elementSchutz(verlauf, werte, art, element) || null;
    const grenze = schutz === "paie" && !(istObj(verlauf.schalter) && verlauf.schalter.alles === true) ? 0 : schutz ? 1 : 3;
    if (e.wert > grenze) return { fehler: grenze === 0 ? "Lohn: Stufe 0 (Schutz)" : "Schutz: dieses Element bleibt höchstens auf Stufe 1.", schutz };
    const zeile = liste(verlauf.stufen).find((z) => z.art === art && z.element === element && (z.aktion || "alle") === "alle");
    if (zeile && zeile.stufe === e.wert) return { fehler: REJEU_TEXT.gleich, gleich: true };
    return { ...basis, wert: e.wert, alt: zeile ? zeile.stufe : null, stufeArt: art, element, schutz, eigen: false };
  }
  if (e.art === "eskalation") {
    // une CHAÎNE par étape (noms seuls, lot L : ["erinnerung","vertretung","leitung"], ou ["erinnerung"] pour une étape Lohn/Geld).
    // Décision M10 (03.12) : régler le geste « erinnern » de CETTE étape par la Steuerung (ligne schritt / erinnern) — un nom seul :
    // Stufe 1 (proposé, un humain confirme) ; une liste qui monte jusqu'à « leitung » : Stufe 2 (automatique avec opposition) ;
    // garde-fou : 1 au plus ; paie : la règle du serveur (0 tant que « alle Abläufe » n'est pas décidé, 1 ensuite). Les jours par
    // palier (globaux) ne changent pas. La forme « nom:jours » reste le réglage GLOBAL des paliers (plus bas).
    if (Array.isArray(e.wert) && e.wert.every((p) => !txt(p).includes(":"))) return ketteAus(e, basis, verlauf, werte);
    const p = paliersAus(e.wert, werte);
    if (!p) return { fehler: REJEU_TEXT.ungueltig };
    const alt = Object.fromEntries(Object.keys(p).map((k) => [k, werte.paliers[k]]));
    if (Object.keys(p).every((k) => p[k] === alt[k])) return { fehler: REJEU_TEXT.gleich, gleich: true };
    return { ...basis, wert: p, alt, schutz: null, eigen: false };
  }
  return { fehler: REJEU_TEXT.ungueltig };
}

/** Le verlauf avec l'Änderung (copie : l'original n'est pas touché). Frist : l'étape du modèle ET l'échéance de chaque étape
 *  réelle de ce pas (ouverte → échéance = jour d'ouverture + n jours ouvrés). Träger : la fonction du pas et des étapes réelles. */
export function verlaufMit(verlauf, a) {
  if (!istObj(verlauf) || !a || !a.eigen) return verlauf;
  const kal = kalender(verlauf.feiertage);
  const ablaeufe = liste(verlauf.ablaeufe).map((x) => (x.id !== a.ablaufId ? x : {
    ...x, schritte: liste(x.schritte).map((s) => (s.nr !== a.nr ? s : a.art === "frist" ? { ...s, frist_werktage: a.wert } : { ...s, funktion_id: a.wert })),
  }));
  const vorgaenge = liste(verlauf.vorgaenge).map((v) => {
    if (v.ablauf_id !== a.ablaufId || v.nr !== a.nr) return v;
    if (a.art === "traeger") return { ...v, funktion_id: a.wert };
    const auf = ms(v.eroeffnet_am);
    return auf === null ? v : { ...v, frist: kal.plus(berlinTag(auf), a.wert) };
  });
  return { ...verlauf, ablaeufe, vorgaenge };
}

/** Le réglage (pour le jumeau) avec l'Änderung de niveau / d'escalade ; { werte, stufen } (forme de simuliereEinstellung). */
export function einstellungMit(verlauf, a) {
  const werte = werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte);
  const stufen = liste(verlauf && verlauf.stufen).map((z) => ({ ...z }));
  const basis = { werte, stufen };
  if (!a || a.eigen) return { alt: basis, neu: basis, p_werte: {}, p_stufen: [] };
  if (a.art === "eskalation" && !a.kette) {
    return { alt: basis, neu: { werte: { ...werte, paliers: { ...werte.paliers, ...a.wert } }, stufen }, p_werte: { paliers: { ...a.wert } }, p_stufen: [] };
  }
  const zeile = { art: a.stufeArt, element: a.element, aktion: a.aktion || "alle", stufe: a.wert };
  const neu = stufen.filter((z) => !(z.art === zeile.art && z.element === zeile.element && (z.aktion || "alle") === zeile.aktion));
  return { alt: basis, neu: { werte, stufen: [...neu, zeile] }, p_werte: {}, p_stufen: [zeile] };
}

/** Un générateur jusqu'au bout (les bancs, le calcul d'un tenant). */
export function laufen(gen) { let x = gen.next(); while (!x.done) x = gen.next(); return x.value; }
/** Lignes par tranche entre deux `yield` (R2, revue M3 : l'écran rend la main au navigateur entre deux tranches). */
export const TRANCHE = 400;

/** Retards et charge, lus dans l'HISTOIRE de la fenêtre (les étapes réelles), avant / après. Générateur : `yield` toutes les
 *  TRANCHE lignes (l'écran l'avance par tranches ; laufen() d'un tenant). */
function* historieSchritte(alt, neu, a, { stichtag, von }) {
  const vonMs = ms(`${von}T00:00:00Z`);
  const imFenster = (v) => v.ablauf_id && Number.isInteger(v.nr) && !v.signal
    && (v.stand === "offen" || (ms(v.eroeffnet_am) ?? -Infinity) >= vonMs || (ms(v.geschlossen_am) ?? -Infinity) >= vonMs);
  const la = liste(alt.vorgaenge); const ln = liste(neu.vorgaenge);
  const va = []; const vn = [];
  for (let i = 0; i < Math.max(la.length, ln.length); i += 1) {
    if (i < la.length && imFenster(la[i])) va.push(la[i]);
    if (i < ln.length && imFenster(ln[i])) vn.push(ln[i]);
    if (i % TRANCHE === TRANCHE - 1) yield;
  }
  const gekappt = va.length > REJEU_MAX_SCHRITTE;
  const zu = (v) => (v.stand === "geschlossen" && ms(v.geschlossen_am) !== null ? berlinTag(ms(v.geschlossen_am)) : null);
  const spaet = (v) => { const f = txt(v.frist); if (!TAG.test(f)) return false; const e = zu(v) || stichtag; return e > f; };
  const verspaetung = { betroffen: 0, alt: 0, neu: 0, vermieden: 0, entstanden: 0 };
  const last = new Map();
  const lastZeile = (f) => { const k = f || "?"; if (!last.has(k)) last.set(k, { funktion_id: f || null, alt: { schritte: 0, offen: 0, ueberfaellig: 0 }, neu: { schritte: 0, offen: 0, ueberfaellig: 0 } }); return last.get(k); };
  for (let i = 0; i < Math.min(va.length, REJEU_MAX_SCHRITTE); i += 1) {
    if (i % TRANCHE === TRANCHE - 1) yield;
    const x = va[i]; const y = vn[i] || x;
    const offen = x.stand === "offen";
    for (const [seite, v] of [["alt", x], ["neu", y]]) {
      const l = lastZeile(v.funktion_id)[seite];
      l.schritte += 1; if (offen) { l.offen += 1; if (spaet(v)) l.ueberfaellig += 1; }
    }
    if (x.ablauf_id !== a.ablaufId || x.nr !== a.nr) continue;
    verspaetung.betroffen += 1;
    const sa = spaet(x); const sn = spaet(y);
    if (sa) verspaetung.alt += 1; if (sn) verspaetung.neu += 1;
    if (sa && !sn) verspaetung.vermieden += 1; if (!sa && sn) verspaetung.entstanden += 1;
  }
  return { verspaetung, last: [...last.values()], gekappt };
}

/** Les gestes qui changent entre les deux rejeux, par sorte (clé logique du geste). */
function gestenVergleich(aAkt, nAkt) {
  const pro = Object.fromEntries(AKTIONEN.map((k) => [k, { alt: 0, neu: 0, geaendert: 0 }]));
  const alt = new Map(aAkt.map((x) => [x.schluessel, x]));
  let geaendert = 0;
  for (const x of aAkt) if (pro[x.aktion]) pro[x.aktion].alt += 1;
  for (const x of nAkt) {
    if (pro[x.aktion]) pro[x.aktion].neu += 1;
    const y = alt.get(x.schluessel);
    if (!y || y.zustand !== x.zustand || y.stufe !== x.stufe) { geaendert += 1; if (pro[x.aktion]) pro[x.aktion].geaendert += 1; }
    alt.delete(x.schluessel);
  }
  for (const y of alt.values()) { geaendert += 1; if (pro[y.aktion]) pro[y.aktion].geaendert += 1; }
  return { geaendert, pro_aktion: pro };
}

/** Le rejeu complet du jumeau coûte cher au volume réel (≈ 35 s par passe à 48 Abläufe / 5 000 gestes, mesuré : banc pglite ⑤).
 *  Un changement d'UN Ablauf (Frist, Träger, Stufe d'un Ablauf / d'une étape) ne change que les gestes de CET Ablauf : on
 *  rejoue SEULEMENT ses lignes (étapes, gestes, propositions, dossiers) ; un signal : ses lignes. Les plafonds communs à tous
 *  les Abläufe (gestes par passage, cloches par destinataire et par jour) ne sont donc pas rejoués ici — l'écran le dit. Une
 *  Eskalation sans Ablauf vaut pour tous : rejouée en entier seulement sous REJEU_MAX_ZEILEN lignes, sinon « zu groß ». */
export const REJEU_MAX_ZEILEN = 1500;
export function verlaufAusschnitt(verlauf, a) {
  if (!istObj(verlauf) || !a) return { verlauf, ausschnitt: false };
  const sig = a.art === "stufe" && a.stufeArt === "signal" ? a.signal : null;
  const ab = sig ? null : a.ablaufId;
  if (!sig && !ab) {
    const n = liste(verlauf.vorgaenge).length + liste(verlauf.aktionen).length + liste(verlauf.vorschlaege).length;
    return n > REJEU_MAX_ZEILEN ? { zuGross: true, zeilen: n } : { verlauf, ausschnitt: false };
  }
  const passt = (x, feldAblauf, feldSignal) => (sig ? x[feldSignal] === sig : x[feldAblauf] === ab);
  return { ausschnitt: true, verlauf: { ...verlauf,
    vorgaenge: liste(verlauf.vorgaenge).filter((x) => passt(x, "ablauf_id", "signal")),
    aktionen: liste(verlauf.aktionen).filter((x) => passt(x, "ablauf_id", "signal")),
    vorschlaege: liste(verlauf.vorschlaege).filter((x) => passt(x, "ablauf_id", "quelle")),
    dossiers: liste(verlauf.dossiers).filter((d) => (sig ? false : d.modell === ab)) } };
}

/** R3 (revue M3) : « avant » est RECALCULÉ PAR LE JUMEAU, comme « après » — l'échéance de chaque étape réelle de l'Ablauf
 *  rejoué = jour d'ouverture + Frist du modèle (jours ouvrés RP, fériés du verlauf). Jamais l'échéance du serveur (posée à
 *  l'ouverture, parfois sous une autre Frist) contre celle du client. `ablaufId` null : toutes les étapes (rejeu entier). */
export function verlaufBasis(verlauf, ablaufId = null) {
  if (!istObj(verlauf)) return verlauf;
  const kal = kalender(verlauf.feiertage);
  const fristen = new Map();
  for (const x of liste(verlauf.ablaeufe)) {
    if (ablaufId && x.id !== ablaufId) continue;
    for (const s of liste(x.schritte)) if (Number.isInteger(s.frist_werktage)) fristen.set(`${x.id}#${s.nr}`, s.frist_werktage);
  }
  const vorgaenge = liste(verlauf.vorgaenge).map((v) => {
    if (ablaufId && v.ablauf_id !== ablaufId) return v;
    const n = fristen.get(`${v.ablauf_id}#${v.nr}`); const auf = ms(v.eroeffnet_am);
    return n === undefined || auf === null ? v : { ...v, frist: kal.plus(berlinTag(auf), n) };
  });
  return { ...verlauf, vorgaenge };
}

/**
 * LE PLAN du rejeu (fil principal, sans le jumeau) : les deux verlauf à rejouer (« avant » recalculé, « après » changé),
 * le réglage de chaque côté, la clé de cache de « avant » (Ablauf + verlauf.stand + version du réglage + jour + takt).
 * → { stichtag, von, takt, a, ein, ausschnitt, vAlt, vNeu, alt: { verlauf, einstellung }, neu: { … }, schluessel } | { fehler }
 */
export function rejeuPlan(verlauf, a, opts) { return laufen(rejeuPlanSchritte(verlauf, a, opts)); }
/** Le plan par tranches (`yield` entre ses passes sur les listes du verlauf). */
export function* rejeuPlanSchritte(verlauf, a, { takt = 15 } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: REJEU_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || REJEU_TEXT.ungueltig };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const ein = einstellungMit(verlauf, a);
  const cut = verlaufAusschnitt(verlauf, a);
  if (cut.zuGross) return { fehler: REJEU_TEXT.zu_gross, zuGross: true };
  yield;
  const sig = a.art === "stufe" && a.stufeArt === "signal";
  const vAlt = sig ? verlauf : verlaufBasis(verlauf, cut.ausschnitt ? a.ablaufId : null);
  yield;
  const vNeu = verlaufMit(vAlt, a);
  yield;
  const altV = cut.ausschnitt ? verlaufAusschnitt(vAlt, a).verlauf : vAlt;
  yield;
  const neuV = cut.ausschnitt ? verlaufAusschnitt(vNeu, a).verlauf : vNeu;
  const scope = sig ? `signal:${a.signal}` : cut.ausschnitt ? `ablauf:${a.ablaufId}` : "alle";
  const version = verlauf.einstellungen && verlauf.einstellungen.version;
  // M10 (04.12) lot G2 : sous la clé zwilling:eskalation_1204, « avant » dépend aussi des chaînes en vigueur (verlauf.eskalation, absent
  // clé AUS : la clé d'hier) — une chaîne changée ne rend jamais un « avant » d'avant (hier : —)
  const esk = istObj(verlauf.eskalation) ? `|esk:${JSON.stringify(Object.keys(verlauf.eskalation).sort()
    .filter((k) => !cut.ausschnitt || sig || k.startsWith(`${a.ablaufId}#`)).map((k) => [k, verlauf.eskalation[k]]))}` : "";
  const schluessel = typeof verlauf.stand === "string" && verlauf.stand ? `${scope}|${verlauf.stand}|${version ?? "-"}|${stichtag}|${takt}${esk}` : null;   // M10 (04.12) lot G2 : + esk (hier : sans)
  return { stichtag, von, takt, a, ein, ausschnitt: cut.ausschnitt, vAlt, vNeu, schluessel,
    alt: { verlauf: altV, einstellung: ein.alt }, neu: { verlauf: neuV, einstellung: ein.neu } };
}

/** Retards et charge du plan (Frist / Träger), par tranches ; sans objet pour Stufe / Eskalation. L'écran le calcule PENDANT
 *  que le jumeau tourne dans son Worker. */
export function* rejeuHistorieSchritte(plan) {
  if (!plan.a.eigen) return { verspaetung: null, last: [], gekappt: false };
  return yield* historieSchritte(plan.vAlt, plan.vNeu, plan.a, { stichtag: plan.stichtag, von: plan.von });
}

/** LE RÉSULTAT : le plan + les deux rejeux ({ summe, aktionen } de rejoue) [+ la part « histoire », déjà calculée par
 *  tranches] → ce que l'écran montre et ce qui part avec « Übernehmen ». Les deux côtés viennent du MÊME calcul (R3). */
export function rejeuErgebnis(plan, ra, rn, hv = laufen(rejeuHistorieSchritte(plan))) {
  const { a, stichtag, von, ein } = plan;
  const gesten = gestenVergleich(ra.aktionen, rn.aktionen);
  // la charge vue par le rejeu (cloches par fonction) et l'arriéré au jour du rejeu
  const glocken = { alt: ra.summe.glocken.gesamt, neu: rn.summe.glocken.gesamt };
  const fs = new Set([...Object.keys(ra.summe.glocken.pro_funktion || {}), ...Object.keys(rn.summe.glocken.pro_funktion || {})]);
  const glockenFunktion = [...fs].sort().map((f) => ({ funktion_id: f === "?" ? null : f, alt: ra.summe.glocken.pro_funktion[f] || 0, neu: rn.summe.glocken.pro_funktion[f] || 0 }));
  const ueberfaelligEnde = { alt: ra.summe.schritte.ueberfaellig_am_ende, neu: rn.summe.schritte.ueberfaellig_am_ende };
  const hinweise = [];
  if (a.art === "traeger") hinweise.push(REJEU_TEXT.neu_einstufen);
  if (a.schutz === "paie") hinweise.push(REJEU_TEXT.paie);
  if (hv.gekappt) hinweise.push(REJEU_TEXT.gekappt);
  if (a.kette) {
    hinweise.push(`Erinnerung nach ${a.paliers.erinnerung}, Vertretung nach ${a.paliers.vertretung}, Leitung nach ${a.paliers.leitung} Werktagen — gilt für alle Abläufe (bleibt unverändert).`);
    if (a.gewollt > a.wert) hinweise.push(REJEU_TEXT.kette_schutz);
  }
  if (plan.ausschnitt) hinweise.push(a.art === "eskalation" && !a.kette ? REJEU_TEXT.ausschnitt_eskalation : REJEU_TEXT.ausschnitt);
  const ergebnis = {
    von, stichtag, art: a.art, gesten_geaendert: gesten.geaendert,
    verspaetung_alt: hv.verspaetung ? hv.verspaetung.alt : null, verspaetung_neu: hv.verspaetung ? hv.verspaetung.neu : null,
    vermieden: hv.verspaetung ? hv.verspaetung.vermieden : null, entstanden: hv.verspaetung ? hv.verspaetung.entstanden : null,
    glocken_alt: glocken.alt, glocken_neu: glocken.neu, ueberfaellig_alt: ueberfaelligEnde.alt, ueberfaellig_neu: ueberfaelligEnde.neu,
    lohn_nur_gezaehlt: rn.summe.lohn_nur_gezaehlt || 0,
  };
  return { von, stichtag, art: a.art, aenderung: a, ausschnitt: plan.ausschnitt, gesten, verspaetung: hv.verspaetung, last: hv.last.sort((x, y) => txt(x.funktion_id).localeCompare(txt(y.funktion_id))),
    glocken, glockenFunktion, ueberfaelligEnde, hinweise, ergebnis, lohnNurGezaehlt: rn.summe.lohn_nur_gezaehlt || 0,
    alt: ra.summe, neu: rn.summe, steuerung: a.eigen ? null : ein };
}

/**
 * LE REJEU d'un seul tenant (bancs, outils) : plan → deux rejeux → résultat. L'écran, lui, passe par zwillingRechnen
 * (src/modules/zwillingRechner/rejeuRechner.js : le jumeau hors du fil principal, « avant » en cache). Aucun appel.
 */
export function rejeuVergleich(verlauf, a, { takt = 15 } = {}) {
  const plan = rejeuPlan(verlauf, a, { takt });
  if (plan.fehler) return plan;
  let ra; let rn;
  try {
    ra = rejoue(plan.alt.verlauf, plan.alt.einstellung, { stichtag: plan.stichtag, takt });
    rn = rejoue(plan.neu.verlauf, plan.neu.einstellung, { stichtag: plan.stichtag, takt });
  } catch { return { fehler: REJEU_TEXT.nicht_gelesen, nichtGelesen: true }; }
  return rejeuErgebnis(plan, ra, rn);
}

/** Z1 V394 (13.12.2026, clé zwilling:verlauf_ehrlich_1213 — c'est l'ÉCRAN qui la lit) : ce que les « 4 dernières semaines »
 *  couvrent vraiment, en mots. → { text, warnung, kein, zuWenig, nachgespielt } | null. Ajout pur : rejeuErgebnis et
 *  l'`ergebnis` envoyé avec « Übernehmen » restent ceux d'hier. */
export function rejeuAbdeckung(verlauf) {
  const ab = verlaufAbdeckung(verlauf);
  const w = netzAbdeckungText(ab);
  return w ? { ...w, abdeckung: ab, nachgespielt: nachgespieltText(ab) } : null;
}

// ---- en mots (l'écran) ----
const name = (funktionen, id) => (Array.isArray(funktionen) ? funktionen.find((f) => f && f.id === id) : null)?.name || id || "ohne Funktion";
const PALIER_TEXT_KURZ = Object.freeze({ erinnerung: "Erinnerung", vertretung: "Vertretung", leitung: "Leitung", gf: "Geschäftsführung" });
const vz = (d) => (d > 0 ? `+${d}` : d < 0 ? `${d}` : "±0");

/** Ce que change le brouillon, en une ligne : « Frist · Schritt 2 (Auftrag): 5 → 3 Werktage ». */
export function aenderungText(a, { modelle = [], funktionen = [] } = {}) {
  if (!a || a.fehler) return "";
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === a.ablaufId);
  const wo = a.signal ? "Signal" : a.nr !== null && a.nr !== undefined ? `Schritt ${a.nr}${m && m.name ? ` (${txt(m.name)})` : ""}` : (m && m.name ? txt(m.name) : "Ablauf");
  if (a.art === "frist") return `${ART_TEXT.frist} · ${wo}: ${a.alt} → ${a.wert} Werktage`;
  if (a.art === "traeger") return `${ART_TEXT.traeger} · ${wo}: ${name(funktionen, a.alt)} → ${name(funktionen, a.wert)}`;
  if (a.art === "stufe") return `${ART_TEXT.stufe} · ${a.stufeArt === "ablauf" ? (m && m.name ? txt(m.name) : "Ablauf") : wo}: ${a.alt === null ? "Standard" : a.alt} → ${a.wert}`;
  if (a.art === "eskalation" && a.kette) return `Erinnern · ${wo}: Stufe ${a.alt} → ${a.wert} (${a.namen.map((n) => PALIER_TEXT_KURZ[n] || n).join(" → ")})`;
  if (a.art === "eskalation") return `${ART_TEXT.eskalation}: ${Object.keys(a.wert).map((k) => `${k} ${a.alt[k]} → ${a.wert[k]} Werktage`).join(", ")}`;
  return "";
}

/** La preuve mesurée d'un brouillon (des nombres), en mots ; "" sans preuve. */
export function belegText(beleg) {
  if (!istObj(beleg)) return "";
  const t = [];
  if (Number.isInteger(beleg.median_wt)) t.push(`Median gemessen: ${beleg.median_wt} ${beleg.median_wt === 1 ? "Werktag" : "Werktage"}`);
  if (Number.isInteger(beleg.n)) t.push(`${beleg.n} ${beleg.n === 1 ? "Fall" : "Fälle"}`);
  if (Number.isInteger(beleg.tage)) t.push(`letzte ${beleg.tage} Tage`);
  return t.join(" · ");
}

/** Les lignes de la différence : [{ key, text }]. M10 (04.12) lot P-2 : une sous-ligne par geste sans changement (même nombre avant /
 *  après, aucun geste changé — « · Erinnern: 7 → 7 (geändert: 0) ») n'est plus montrée (hier : toute action présente). */
export function vergleichZeilen(r) {
  if (!r || r.fehler) return [];
  const z = [];
  z.push({ key: "gesten", text: `Gesten des Netzes, die sich ändern würden: ${r.gesten.geaendert}` });
  for (const k of AKTIONEN) {
    const p = r.gesten.pro_aktion[k];
    if (p && (p.alt !== p.neu || p.geaendert)) z.push({ key: `gesten-${k}`, text: `· ${{ starten: "Starten", schliessen: "Schließen", weitergeben: "Weitergeben", erinnern: "Erinnern" }[k]}: ${p.alt} → ${p.neu} (geändert: ${p.geaendert})` });
  }
  if (r.verspaetung) {
    const v = r.verspaetung;
    z.push({ key: "verspaetung", text: `Verspätete Schritte (dieser Schritt, ${v.betroffen} in vier Wochen): ${v.alt} → ${v.neu}` });
    z.push({ key: "vermieden", text: `Verspätungen vermieden: ${v.vermieden} · neu entstanden: ${v.entstanden}` });
  }
  z.push({ key: "ueberfaellig", text: `Überfällig am Ende (alle Schritte): ${r.ueberfaelligEnde.alt} → ${r.ueberfaelligEnde.neu} (${vz(r.ueberfaelligEnde.neu - r.ueberfaelligEnde.alt)})` });
  z.push({ key: "glocken", text: `Glocken gesamt: ${r.glocken.alt} → ${r.glocken.neu} (${vz(r.glocken.neu - r.glocken.alt)})` });
  if (r.lohnNurGezaehlt) z.push({ key: "lohn", text: `Lohn-Einträge nur gezählt, nicht nachgespielt: ${r.lohnNurGezaehlt}` });
  return z;
}

/** La charge par fonction, en mots : seulement les fonctions qui changent (étapes, ouvertes, cloches). [{ key, text }] */
export function lastZeilen(r, { funktionen = [] } = {}) {
  if (!r || r.fehler) return [];
  const gl = new Map(r.glockenFunktion.map((g) => [g.funktion_id || "?", g]));
  const keys = new Set([...r.last.map((l) => l.funktion_id || "?"), ...gl.keys()]);
  const out = [];
  for (const k of [...keys].sort()) {
    const l = r.last.find((x) => (x.funktion_id || "?") === k);
    const g = gl.get(k) || { alt: 0, neu: 0 };
    const la = l ? l.alt : { schritte: 0, offen: 0 }; const ln = l ? l.neu : { schritte: 0, offen: 0 };
    if (la.schritte === ln.schritte && la.offen === ln.offen && g.alt === g.neu) continue;
    out.push({ key: k, text: `${name(funktionen, k === "?" ? null : k)}: Schritte ${la.schritte} → ${ln.schritte} · offen ${la.offen} → ${ln.offen} · Glocken ${g.alt} → ${g.neu}` });
  }
  return out;
}

/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots ; { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function reglageFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(REJEU_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: REJEU_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation|Probelauf/.test(f))) return { text: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.", gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: REJEU_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023" && f.includes("Schutz (ohne_freigabe)")) return { text: REJEU_TEXT.traeger_nicht_freigegeben, gesperrt: false, neuLaden: false };   // M14 F1-quater (e)
  if (code === "22023") return { text: f || REJEU_TEXT.ungueltig, gesperrt: false, neuLaden: false };
  return { text: f || REJEU_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}

const VERSION_ART = Object.freeze({ anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
/** L'historique (netz_reglage_versionen) en mots ; « Zurücksetzen » là où le serveur dit « gilt » : la DERNIÈRE version de son pas
 *  (Frist et Träger confondus), le pas encore exactement dans son état d'après (une version « zurueck » aussi : la défaire rétablit). */
export function reglageVersionZeilen(antwort, { modelle = [], funktionen = [] } = {}) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => {
    const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === v.ablauf_id);
    const wo = `Schritt ${v.nr}${m && m.name ? ` (${txt(m.name)})` : ""}`;
    const wert = (s) => (v.feld === "frist" ? `${istObj(s) ? s.frist_werktage : "?"} Werktage` : name(funktionen, istObj(s) ? s.funktion_id : null));
    return { version: v.version, art: VERSION_ART[v.art] || txt(v.art), feld: v.feld, zurueckAuf: v.zurueck_auf ?? null,
      text: `${ART_TEXT[v.feld] || v.feld} · ${wo}: ${wert(v.alt)} → ${wert(v.neu)}`, grund: txt(v.grund), am: txt(v.geaendert_am),
      von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true };
  });
}

/** Le motif proposé d'office pour un brouillon venu d'ailleurs (L, Entlastung) ; modifiable. */
export function grundVorschlag(a) {
  if (!a || a.fehler) return "";
  const b = belegText(a.beleg);
  const q = a.quelle === "lernen" ? "Vorschlag aus der Messung" : a.quelle === "entlastung" ? "Entlastung Einsatzleitung" : "";
  return [q, b].filter(Boolean).join(": ").slice(0, GRUND_MAX);
}
