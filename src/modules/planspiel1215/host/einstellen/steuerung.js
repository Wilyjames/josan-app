// ============================================================
//  Planspiel 1215 · O5 EINSTELLEN — la logique de l'onglet « Einstellen » d'une fiche (PURE : ni React, ni réseau).
//  Chaque réglage de l'élément (relevé de la maquette V23 : stadt/einstellungen-*.json ou window.ZS_STELL) passe par
//  zuordnen (gesten/index.js, lot H2) → un geste EXISTANT, ou gris (Lohn, Machbarkeit, Lexoffice), ou « pas réglable ici ».
//  Probe : geste.probe (rien n'est écrit). Ja : geste.ja (la fonction existante, ses droits, son Verlauf).
//  Droits : geste.darf(profil, rechte) — master ou chefin ET le droit du geste lu chez le serveur. Sinon lecture seule.
// ============================================================
import { zuordnen, geste as gesteNach, NUR_LESEN } from "../../gesten/index.js";
import { ARTEN as FRIST_ARTEN } from "../../gesten/fristen.js"; import { bedingungZiel } from "../../gesten/soll.js";
import { LEITUNG } from "../../gesten/rechte.js";   import { festZeile } from "./festZeilen1219.js"; import { lesbarProbe } from "./lesbar1219.js"; import { ehrlichProbe } from "./netzEhrlich1219.js"; import { versuchMelden } from "./versuchMelden1222.js";
import { a3Eingabe } from "../gestenBruecke.js"; import { NUR_ANSEHEN, nurAnsehen, planspielRechteAn, simulierenDarf } from "../../../../lib/planspielRechtPult1223.js";   // PLANSPIEL A3 17.12. : autopilot.stufe.<d>, netz.signal.<regel> (clé AUS : jamais atteint)

export const GRUND_MIN = 3;
export const GRUND_MAX = 300;

export const TEXT = Object.freeze({
  nurLesen: NUR_LESEN,
  keinRecht: "Dafür fehlt dir das Recht in der App. Du siehst den Wert, stellen kannst du ihn nicht.",
  nurGf: "Wie selbstständig der Zwilling arbeitet, stellt nur die Geschäftsführung ein.",
  nichtHier: "Das wird hier nicht eingestellt.",
  ohneWert: "Erst einen Wert wählen.",
  erstProbe: "Erst die Probe machen, dann „Ja“.",
  erstSimulieren: "Erst simulieren, dann übernehmen.",
  grund: `Ein Grund ist nötig: ${GRUND_MIN} bis ${GRUND_MAX} Zeichen.`,
  gespeichert: "Gespeichert. Die App hat es in den Verlauf geschrieben.",
  zurueck: "Zurückgenommen. Auch das steht im Verlauf.",
  nichtGespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  nichtGelesen: "nicht gelesen",
});

const EINHEIT = { "std.": "stunden", std: "stunden", stunden: "stunden", tage: "tage", tag: "tage", werktage: "werktage", wt: "werktage" };

const TECHNISCH = /^[a-z0-9]+(?:[_.:][a-z0-9#*]+)+$/i;
const nameLesbar = (n) => { const t = n == null ? "" : String(n).trim(); return !t || TECHNISCH.test(t) ? "nicht gelesen" : t; };

/** Une ligne de la maquette, forme longue (einstellungen-*.json) ou courte (ZS_STELL), → forme unique. */
export function normEinstellung(e = {}) {
  const opt = Array.isArray(e.optionen) ? e.optionen : Array.isArray(e.opt) ? e.opt : [];
  return {
    key: String(e.key ?? e.k ?? ""),
    // jamais une clé brute à l'écran (« schicht_problem », « soll.glied.2 ») : sans nom lisible, « nicht gelesen »
    name: nameLesbar(e.name ?? e.n),
    art: String(e.art || "zahl"),
    einheit: e.einheit ?? e.e ?? null,
    start: e.start ?? e.s ?? null,
    heute: Object.prototype.hasOwnProperty.call(e, "heute") ? e.heute : undefined,
    min: e.min ?? null,
    max: e.max ?? null,
    schritt: e.schritt ?? e.st ?? null,
    optionen: opt.map((o) => (o && typeof o === "object" ? { w: o.w ?? o.wert ?? o.n, n: String(o.n ?? o.name ?? o.w), zu: !!o.zu } : { w: o, n: String(o), zu: false }))
      .map((o) => (LOHN_RE.test(String(o.w)) ? { ...o, zu: true } : o)),   // la paie n'est jamais un choix (ex. Vertretung = lohn)
    regeln: Array.isArray(e.regeln) ? e.regeln : Array.isArray(e.reg) ? e.reg : [],
    fenster: e.fenster ?? e.fen ?? "",
  };
}

// Décision REPRISE/Chefin du 15.12. : tout ce qui touche la paie reste GRIS ici (Soll Lohn, Frist vorschuss_2t, Vertretung et
// Träger de la paie), même si l'app laisse la Leitung les régler ailleurs. Même motif que host/gestenBruecke.js (LOHN_RE).
export const LOHN_RE = /lohn|paie|vorschuss|soll\.glied\.6$/i;
export const LOHN_GRAU = Object.freeze({ id: "lohn", name: "Lohn", satz: "Lohn stellst du im Lohnbereich ein, nicht hier." });

/** Le geste d'une clé : la paie d'abord (grise), puis zuordnen (H2), plus les Fristen « frist.<art>.<element> » du relevé. */
export function gesteFuer(key) {
  if (LOHN_RE.test(String(key || ""))) return { grau: LOHN_GRAU };
  const z = zuordnen(key);
  if (z) return z;
  const m = /^frist\.([a-z]+)\.(.+)$/.exec(String(key || ""));
  if (m && FRIST_ARTEN.includes(m[1]) && /^[A-Za-z0-9_#:.-]{1,120}$/.test(m[2])) return { geste: gesteNach("fristen") };
  return null;
}

const zahl = (v) => (v == null || v === "" ? null : Number(v));

/**
 * La saisie du geste pour une clé et une valeur (les mêmes arguments que les écrans d'aujourd'hui) ; null si la clé
 * n'a pas de saisie directe ici (gestes nommés du relevé, Glied 1…). Netz : `entwurf` = la valeur (brouillon de l'écran).
 */
export function eingabeAus(key, wert, { einheit = null, grund = "" } = {}) {
  const k = String(key || "");
  let m;
  if (k === "soll.gesamt") return { id: "soll", eingabe: { ziel: "gesamt", geste: "ersetzen", wert: zahl(wert) == null ? null : zahl(wert) / 100 } }; if (bedingungZiel(k)) return { id: "soll", eingabe: { ziel: bedingungZiel(k), geste: "ersetzen", wert: zahl(wert) } };
  if ((m = /^soll\.glied\.([2-7])$/.exec(k))) return { id: "soll", eingabe: { ziel: `glied:${m[1]}`, geste: "ersetzen", wert: zahl(wert) == null ? null : zahl(wert) / 100 } };
  // PLANSPIEL A2 17.12. (clé planspiel:soll_gesten_1217) : lignes ajoutées par l'hôte seulement si la clé est AN
  if ((m = /^soll\.bestaetigen\.glied\.([2-57])$/.exec(k))) return { id: "soll", eingabe: { ziel: `glied:${m[1]}`, geste: "bestaetigen", wert: zahl(wert) == null ? null : zahl(wert) / 100 } };
  if ((m = /^soll\.zurueck\.glied\.([2-57])$/.exec(k))) return { id: "soll", eingabe: { ziel: `glied:${m[1]}`, geste: "zuruecksetzen", wert: null } };
  if (k === "soll.alle_bestaetigen") return { id: "soll", eingabe: { ziel: "alle", geste: "bestaetigen", liste: null } };
  if (k === "selbst.global") return { id: "selbst", eingabe: { stufe: zahl(wert) } };
  if ((m = /^selbst\.bereich\.([a-z]+)$/.exec(k))) return { id: "selbst", eingabe: { stufe: zahl(wert), bereich: m[1] } };
  if ((m = /^profil\.([a-z]+)\.vertretung$/.exec(k))) return { id: "vertretung", eingabe: { profil: m[1], vertretung: wert == null || wert === "" ? "keine" : String(wert) } };
  if ((m = /^frist\.([a-z]+)\.(.+)$/.exec(k)) && FRIST_ARTEN.includes(m[1])) {
    return { id: "fristen", eingabe: { art: m[1], element: m[2], portee: "firma", ref: "", wert: zahl(wert), einheit: EINHEIT[String(einheit || "").toLowerCase()] || "werktage" } };
  }
  if (/^netz\.steuerung\./.test(k)) return { id: "netz", eingabe: { entwurf: wert, grund: String(grund || "") } };
  if (/^(autopilot\.stufe|netz\.signal)\./.test(k)) return a3Eingabe(k, wert, { grund });
  if ((m = /^autonomie\.([A-Za-z0-9_:.-]{1,120})$/.exec(k))) return { id: "autonomie", eingabe: { id: m[1], stufe: zahl(wert) } };   // REPRISE 16.12. : Stufe d'une ligne du catalogue
  return null;
}

/**
 * « Zurücknehmen » : la saisie qui défait un geste fait, avec le MÊME geste existant ; null si l'écran ne le permet pas.
 * Soll d'un Glied : « zuruecksetzen ». Soll gesamt (vorher en %), Selbstständigkeit, Vertretung : la valeur d'avant (si elle est connue).
 * Frist : l'enlever (wert null, comme « Entfernen »). Netz : jamais (une nouvelle version passe par Simulieren → Übernehmen).
 */
export function zuruecknehmenEingabe(id, eingabe = {}, vorher = undefined) {
  if (id === "soll") {
    if (eingabe.geste === "zuruecksetzen") return null;   // A2 : « Abgeleiteten Wert nehmen » se défait par « Übernehmen » ou « Ersetzen »
    if (eingabe.ziel === "alle") return Array.isArray(eingabe.liste) && eingabe.liste.length ? { ziel: "alle", geste: "zuruecksetzen", liste: eingabe.liste } : null; if (/^bedingung:/.test(String(eingabe.ziel || "")) && typeof vorher === "number" && vorher > 0) return { ziel: eingabe.ziel, geste: "ersetzen", wert: vorher };
    if (eingabe.ziel && eingabe.ziel !== "gesamt") return { ziel: eingabe.ziel, geste: "zuruecksetzen" };
    return typeof vorher === "number" && vorher > 0 ? { ziel: "gesamt", geste: "ersetzen", wert: vorher / 100 } : null;   // vorher en % (comme l'écran)
  }
  if (id === "fristen") return { ...eingabe, wert: null };
  if (id === "vertretung") return vorher === undefined ? null : { profil: eingabe.profil, vertretung: vorher == null ? "keine" : vorher };
  if (id === "selbst" || id === "autonomie") return typeof vorher === "number" ? { ...eingabe, stufe: vorher } : null;
  return null;
}

/** La raison d'une lecture seule, en allemand simple ; "" si le profil règle. */
export function grundNurLesen(g, profil, rechte) {
  if (!g) return TEXT.nichtHier;
  if (g.darf(profil, rechte)) return "";
  if (planspielRechteAn()) return NUR_ANSEHEN; if (!LEITUNG.includes(profil)) return TEXT.nurLesen;
  if (g.rechte && Array.isArray(g.rechte.profile) && !g.rechte.profile.includes(profil)) return TEXT.nurGf;
  return TEXT.keinRecht;
}

/**
 * Les lignes de l'onglet pour un élément.
 * → [{ key, name, art, einheit, heute, start, optionen, regeln, fenster, stand: "geste"|"grau"|"nicht", gesteId,
 *      darf, warum, satz }]
 */
export function zeilenFuer(element = {}, profil, rechte, { wert = null } = {}) {
  const roh = Array.isArray(element.einstellungen) ? element.einstellungen : [];
  return roh.map(normEinstellung).filter((e) => e.key).map((e) => {
    const heute = typeof wert === "function" ? wert(e.key) : e.heute;
    const basis = { ...e, heute: heute === undefined ? null : heute };
    const z = gesteFuer(e.key);
    if (z && z.grau) return { ...basis, stand: "grau", gesteId: null, darf: false, warum: z.grau.satz, satz: z.grau.name };
    const g = z && z.geste;
    const direkt = g && e.art !== "geste" && eingabeAus(e.key, null, { einheit: e.einheit });
    if (!g || !direkt) return { ...basis, stand: "nicht", gesteId: g ? g.id : null, darf: false, warum: e.fenster ? `${TEXT.nichtHier} In der App: ${e.fenster}.` : TEXT.nichtHier, satz: "" };
    const warum = grundNurLesen(g, profil, rechte);
    // REPRISE 16.12. : une Probe n'écrit rien — Admin et GF (profils du geste) la lancent même sans droit serveur lu ;
    //  « Ja » exige toujours le droit serveur, lu et vrai (darf).
    const probeDarf = !warum || simulierenDarf(LEITUNG.includes(profil) && !(g.rechte && Array.isArray(g.rechte.profile) && !g.rechte.profile.includes(profil)));
    return festZeile(roh, { ...basis, stand: "geste", gesteId: g.id, darf: !warum, probeDarf, warum, satz: g.name });   // ROUGES 19.12 ④ : fermée au catalogue → grise (clé AUS : la ligne telle quelle)
  });
}

const fehler = (r) => !r || !!r.fehler;
const grundOk = (t) => { const s = String(t || "").trim(); return s.length >= GRUND_MIN && s.length <= GRUND_MAX; };

/** Les quellen de la Probe du geste `id` : porten.quellen[id] si présent, sinon porten.quellen. */
const quellenFuer = (porten, id) => {
  const q = porten && porten.quellen;
  return q && typeof q === "object" && q[id] && typeof q[id] === "object" ? q[id] : q || {};
};

/** La saisie : porten.eingabeAus (l'hôte H1) gagne, sinon la nôtre. */
function eingabeFuer(zeile, wert, grund, porten) {
  if (porten && typeof porten.eingabeAus === "function") {
    const r = porten.eingabeAus(zeile.key, wert, quellenFuer(porten, zeile.gesteId));
    if (r && r.eingabe) return { id: r.id || zeile.gesteId, eingabe: zeile.gesteId === "netz" ? { ...r.eingabe, grund } : r.eingabe };
  }
  return eingabeAus(zeile.key, wert, { einheit: zeile.einheit, grund });
}

/**
 * PROBE : geste.probe(eingabe, quellen) — rien n'est écrit, aucun appel serveur.
 * → { ok, geschrieben: false, satz, nein?, … } (le résultat du geste, plus `eingabe` et `id`)
 */
export async function probeMachen(zeile, wert, { grund = "", porten = {} } = {}) {
  if (!zeile || zeile.stand !== "geste") return { ok: false, geschrieben: false, satz: zeile ? zeile.warum : TEXT.nichtHier };
  if (!zeile.darf && !zeile.probeDarf) return { ok: false, geschrieben: false, satz: zeile.warum || nurAnsehen(TEXT.nurLesen) };   // lecture seule : bouton gris
  if (wert == null && zeile.gesteId !== "netz") return { ok: false, geschrieben: false, satz: TEXT.ohneWert };
  if (zeile.gesteId === "netz" && !grundOk(grund)) return { ok: false, geschrieben: false, satz: TEXT.grund };
  const l = lesbarProbe(zeile, wert, porten && porten.einstellenStamm); if (l) return l; const eh = ehrlichProbe(zeile, quellenFuer(porten, "netz"), wert); if (eh) return eh; const e = eingabeFuer(zeile, wert, grund, porten);   // ROUGES 19.12 : Zuordnung d'un signal → la vraie différence (AUS : null)
  if (!e) return { ok: false, geschrieben: false, satz: TEXT.nichtHier };
  const g = gesteNach(e.id);
  let r;
  try { r = await g.probe(e.eingabe, quellenFuer(porten, e.id)); }
  catch { r = { ok: false, satz: TEXT.nichtGespeichert }; } versuchMelden(zeile, r, e);
  return { ...r, geschrieben: false, satz: r && (r.satz || r.nein) ? r.satz || r.nein : "", id: e.id, eingabe: e.eingabe, wert };
}

/** Les options du « Ja » pour le geste `id` (ports de l'écran, comme les écrans d'aujourd'hui). */
function jaOptionen(id, { profil, rechte, porten = {}, probe = null }) {
  const extra = (porten.jaOptionen && typeof porten.jaOptionen === "object" && porten.jaOptionen[id]) || {};
  const o = { profil, rechte, ...extra };
  if (id === "selbst" && o.lesen == null) o.lesen = quellenFuer(porten, "selbst").lesen ?? null;
  if (id === "autonomie" && o.lesen == null) { const a = quellenFuer(porten, "autonomie"); o.lesen = a && Array.isArray(a.zeilen) ? a : (a && a.lesen) ?? null; }
  if (id === "netz") { o.probe = probe; if (o.verlauf == null) o.verlauf = quellenFuer(porten, "netz").verlauf ?? null; }
  return o;
}

/**
 * JA : geste.ja(eingabe, { profil, rechte, …ports }) — la fonction existante, ses droits, son Verlauf.
 * Exige la Probe réussie de la MÊME valeur. Sans droit : rien n'est appelé.
 * → { ok, text, antwort, eintrag? } ; eintrag = ce qu'il faut pour « Zurücknehmen ».
 */
export async function jaMachen(zeile, probe, { profil, rechte, porten = {}, grund = "" } = {}) {
  if (!zeile || zeile.stand !== "geste") return { ok: false, text: zeile ? zeile.warum : TEXT.nichtHier };
  const g = gesteNach(zeile.gesteId);
  if (!g || !g.darf(profil, rechte)) return { ok: false, text: grundNurLesen(g, profil, rechte) || TEXT.nurLesen };
  if (!probe || !probe.ok || !probe.eingabe) return { ok: false, text: zeile.gesteId === "netz" ? TEXT.erstSimulieren : TEXT.erstProbe };
  if (zeile.gesteId === "netz" && !grundOk(grund)) return { ok: false, text: TEXT.grund };
  const eingabe = zeile.gesteId === "netz" ? { ...probe.eingabe, grund: String(grund).trim() } : probe.eingabe;
  let antwort;
  try { antwort = await g.ja(eingabe, jaOptionen(probe.id, { profil, rechte, porten, probe })); }
  catch { antwort = { fehler: TEXT.nichtGespeichert, code: null }; }
  if (fehler(antwort)) return { ok: false, text: (g.neinText && g.neinText(antwort)) || TEXT.nichtGespeichert, antwort };
  if (porten && typeof porten.nachher === "function") { try { await porten.nachher(zeile.key); } catch { /* l'hôte relit plus tard */ } }
  const vorher = probe.vorher !== undefined ? probe.vorher : zeile.heute;
  const rueck = zuruecknehmenEingabe(probe.id, eingabe, vorher);
  return { ok: true, text: TEXT.gespeichert, antwort, eintrag: { key: zeile.key, name: zeile.name, id: probe.id, eingabe, vorher, rueck } };
}

/** ZURÜCKNEHMEN : le même geste, avec la saisie qui défait (si le geste le permet). */
export async function zuruecknehmen(eintrag, { profil, rechte, porten = {} } = {}) {
  if (!eintrag || !eintrag.rueck) return { ok: false, text: TEXT.nichtHier };
  const g = gesteNach(eintrag.id);
  if (!g || !g.darf(profil, rechte)) return { ok: false, text: grundNurLesen(g, profil, rechte) || TEXT.nurLesen };
  let antwort;
  try { antwort = await g.ja(eintrag.rueck, jaOptionen(eintrag.id, { profil, rechte, porten })); }
  catch { antwort = { fehler: TEXT.nichtGespeichert, code: null }; }
  if (fehler(antwort)) return { ok: false, text: (g.neinText && g.neinText(antwort)) || TEXT.nichtGespeichert, antwort };
  if (porten && typeof porten.nachher === "function") { try { await porten.nachher(eintrag.key); } catch { /* idem */ } }
  return { ok: true, text: TEXT.zurueck, antwort };
}

/** Le texte d'une valeur (« Std. », jamais « h » ; inconnu → « nicht gelesen », jamais 0). */
export function wertText(zeile, v) {
  if (v == null || v === "") return TEXT.nichtGelesen;
  const o = (zeile.optionen || []).find((x) => String(x.w) === String(v));
  if (o) return zeile.art === "stufe" && String(o.n) !== String(o.w) ? `Stufe ${o.w} · ${o.n}` : o.n;
  if (typeof v === "boolean") return v ? "an" : "aus";
  if (typeof v === "object") return "Entwurf";
  const e = zeile.einheit === "h" ? "Std." : zeile.einheit;
  const s = typeof v === "number" ? String(v).replace(".", ",") : String(v);
  return e ? `${s} ${e}` : s;
}

/** Un pas du réglage −/+ (bornes du relevé). */
export function schrittWert(zeile, alt, richtung) {
  const st = zeile.schritt || (zeile.einheit === "Std." && typeof alt === "number" && alt >= 24 ? 12 : 1);
  const basis = typeof alt === "number" ? alt : typeof zeile.start === "number" ? zeile.start : zeile.min != null ? zeile.min : 0;
  let v = Math.round((basis + richtung * st) * 100) / 100;
  if (zeile.min != null && v < zeile.min) v = zeile.min;
  if (zeile.max != null && v > zeile.max) v = zeile.max;
  return v;
}
