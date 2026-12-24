// ============================================================
//  ZWILLING · LA FONCTION RESPONSABLE PAR ABLAUF (M10-A13, 04.12, lot T17 ; clé zwilling:eskalation_verantwortung_1204).
//  Le palier « Leitung » (3) de l'escalade sonne, pour une étape de l'Ablauf A portée par la fonction F :
//   · sans fonction responsable réglée pour A : comme hier (la leitung_funktion globale) ;
//   · la fonction responsable R ≠ F : le Träger du jour de R ;
//   · R = F (l'étape en retard est portée par la fonction responsable elle-même) : la Geschäftsführung.
//  Le geste reste « erinnern » (il sonne ; il ne déplace rien, n'exécute rien), le niveau reste celui d'hier (paie / argent ≤ 1).
//  LA LISTE BLANCHE est celle du SERVEUR (netz_verantwortung_lesen().ablaeufe[].erlaubt, jugée par netz_reglage_schutz) : la
//  carte n'offre et n'accepte QUE ces fonctions — jamais de liste de mots ici. Illisible : « nicht gelesen », jamais « in Ordnung ».
//  LE REJEU : le jumeau (rejoue) tourne deux fois sur les lignes de l'Ablauf — la fonction en vigueur, puis la proposée
//  (verlauf.eskalation["@verantwortung"], comme netz_verantwortung_marken). RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ. FICHIER PUR.
// ============================================================
import { werteVon, tagPlus } from "../../lib/zwilling/reglerSimulation.js";
import { verlaufAusschnitt, verlaufBasis, rejeuErgebnis, vergleichZeilen, REJEU_TEXT } from "./rejeuReglage.js";
import { kettenSchluessel } from "./eskalationKette.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
export const VERANTWORTUNG_ART = "eskalation_verantwortung";

export const VERANTWORTUNG_TEXT = Object.freeze({
  titel: "Eskalation: Kette und verantwortliche Funktion",
  was: "Wer auf der Stufe „Leitung“ erinnert wird, wenn ein Schritt dieses Ablaufs über der Frist liegt. Trägt die verantwortliche Funktion den Schritt selbst, wird die Geschäftsführung erinnert. Das Netz erinnert nur: es verschiebt nichts und erledigt nichts.",
  art_verantwortung: "Verantwortliche Funktion (Stufe Leitung)",
  art_kette: "Eskalationskette",
  standard: "Standard (wie bisher)",
  nicht_gelesen: REJEU_TEXT.nicht_gelesen,
  liste_nicht_gelesen: "Die verantwortlichen Funktionen konnten nicht gelesen werden — keine Simulation möglich.",
  unbekannt: REJEU_TEXT.unbekannt,
  abgelehnt: "Nicht freigegeben: diese Funktion darf für diesen Ablauf nicht verantwortlich sein. Ein Mensch entscheidet.",
  schutz_hinweis: "Geschützter Ablauf (Lohn, Geld, Kunde oder nicht freigegeben): nur Funktionen, die schon einen Schritt dieses Ablaufs tragen. Die Erinnerung bleibt ein Vorschlag, wie bisher.",
  motor: "Der Motor liest die verantwortliche Funktion noch nicht — Übernehmen ist noch nicht möglich.",
  gleich: "Das ist schon die geltende Funktion.",
  simuliert: REJEU_TEXT.simuliert,
  verworfen: REJEU_TEXT.verworfen,
  uebernommen: REJEU_TEXT.uebernommen,
  zurueck: REJEU_TEXT.zurueck,
  grund_fehlt: "Der Grund ist zu lang (höchstens 300 Zeichen).",
  kein_recht: "Nur die Geschäftsführung ändert die verantwortliche Funktion.",
  aus: "Die verantwortliche Funktion je Ablauf ist ausgeschaltet.",
  konflikt: "Die verantwortliche Funktion wurde inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  nicht_gespeichert: REJEU_TEXT.nicht_gespeichert,
  annahme: "Nachgespielt mit denselben Regeln wie der Server: ein Schritt je Tag höchstens eine Stufe, Glocken wie bisher. Die echten Erledigt-Zeitpunkte bleiben gleich.",
  ausschnitt: REJEU_TEXT.ausschnitt,
  nur_erinnern: "Die verantwortliche Funktion wird nur erinnert — sie übernimmt keinen Schritt.",
});

/** La ligne de netz_verantwortung_lesen().ablaeufe pour un Ablauf, ou null. */
export function verantwortungZeile(antwort, ablaufId) {
  return liste(istObj(antwort) ? antwort.ablaeufe : null).find((x) => x.ablauf_id === ablaufId) || null;
}
/** Une réponse de lecture utilisable ? (forme du serveur ; sinon « nicht gelesen ») */
export const antwortLesbar = (antwort) => istObj(antwort) && Array.isArray(antwort.ablaeufe) && typeof antwort.motor === "boolean";
/** La liste blanche du serveur pour un Ablauf ([] si absente : dans le doute, rien). */
export function erlaubtVon(antwort, ablaufId) {
  const z = verantwortungZeile(antwort, ablaufId);
  return z && Array.isArray(z.erlaubt) ? z.erlaubt.filter((x) => typeof x === "string" && x) : [];
}

/**
 * Le brouillon { ablaufId, funktionId | null } contre l'état en vigueur (LISTE BLANCHE DU SERVEUR seulement).
 * → { art, ablaufId, funktionId, alt, stand, schutz } | { fehler, nichtGelesen?, abgelehnt?, gleich?, motorFehlt? }
 */
export function verantwortungAenderung(entwurf, verlauf, antwort) {
  const e = istObj(entwurf) ? entwurf : null;
  if (!e) return { fehler: VERANTWORTUNG_TEXT.unbekannt };
  if (!istObj(verlauf)) return { fehler: VERANTWORTUNG_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!antwortLesbar(antwort)) return { fehler: VERANTWORTUNG_TEXT.liste_nicht_gelesen, nichtGelesen: true };
  const ablaufId = txt(e.ablaufId);
  const z = verantwortungZeile(antwort, ablaufId);
  if (!z || !liste(verlauf.ablaeufe).some((x) => x.id === ablaufId)) return { fehler: VERANTWORTUNG_TEXT.unbekannt };
  const funktionId = e.funktionId == null || e.funktionId === "" ? null : txt(e.funktionId);
  if (funktionId !== null && !erlaubtVon(antwort, ablaufId).includes(funktionId)) return { fehler: VERANTWORTUNG_TEXT.abgelehnt, abgelehnt: true, nichtVerfuegbar: true };
  const alt = typeof z.funktion_id === "string" && z.funktion_id ? z.funktion_id : null;
  if (alt === funktionId) return { fehler: VERANTWORTUNG_TEXT.gleich, gleich: true };
  return { art: VERANTWORTUNG_ART, ablaufId, funktionId, alt, stand: Number.isInteger(z.version) ? z.version : 0,
    schutz: z.schutz == null ? null : txt(z.schutz) || "unbekannt", motorFehlt: antwort.motor !== true, eigen: false, nr: null, signal: null };
}

/** Le verlauf avec la fonction responsable de l'Ablauf posée (ou retirée : null) — les deux formes de netz_verantwortung_marken. */
export function verlaufMitVerantwortung(verlauf, ablaufId, funktionId) {
  const esk = istObj(verlauf.eskalation) ? { ...verlauf.eskalation } : {};
  const vt = istObj(esk["@verantwortung"]) ? { ...esk["@verantwortung"] } : {};
  delete vt[ablaufId]; delete esk[`${ablaufId}#verantwortung`]; delete esk["@verantwortung"];
  if (funktionId) { vt[ablaufId] = funktionId; esk[`${ablaufId}#verantwortung`] = funktionId; }
  return { ...verlauf, eskalation: Object.keys(vt).length ? { ...esk, "@verantwortung": vt } : esk };
}

/** LE PLAN du rejeu (par tranches) : les lignes de l'Ablauf, « avant » = la fonction LUE (antwort), « après » = la proposée. */
export function* verantwortungPlanSchritte(verlauf, a, { takt = 15 } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: VERANTWORTUNG_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || VERANTWORTUNG_TEXT.unbekannt };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const basis = { werte: werteVon(verlauf.einstellungen && verlauf.einstellungen.werte), stufen: liste(verlauf.stufen).map((z) => ({ ...z })) };
  yield;
  const vBasis = verlaufBasis(verlauf, a.ablaufId);
  yield;
  const vAlt = verlaufMitVerantwortung(vBasis, a.ablaufId, a.alt);
  const vNeu = verlaufMitVerantwortung(vBasis, a.ablaufId, a.funktionId);
  yield;
  const altV = verlaufAusschnitt(vAlt, { ablaufId: a.ablaufId }).verlauf;
  yield;
  const neuV = verlaufAusschnitt(vNeu, { ablaufId: a.ablaufId }).verlauf;
  const version = verlauf.einstellungen && verlauf.einstellungen.version;
  const schluessel = typeof verlauf.stand === "string" && verlauf.stand
    ? `ablauf:${a.ablaufId}|${verlauf.stand}|${version ?? "-"}|${stichtag}|${takt}${kettenSchluessel(vAlt, a.ablaufId)}|vt:${a.alt ?? "-"}` : null;
  return { stichtag, von, takt, a, ein: { alt: basis, neu: basis, p_werte: {}, p_stufen: [] }, ausschnitt: true, vAlt, vNeu, schluessel,
    alt: { verlauf: altV, einstellung: basis }, neu: { verlauf: neuV, einstellung: basis } };
}

/** Les cloches du palier « Leitung » de l'Ablauf, par rôle (« traeger:<fonction> » | « gf ») — gestes « erinnern » qui sonnent. */
export function leitungGlocken(aktionen, ablaufId) {
  const out = {};
  for (const x of liste(aktionen)) {
    if (x.aktion !== "erinnern" || x.ablauf_id !== ablaufId || x.palier !== 3 || !x.rolle) continue;
    out[x.rolle] = (out[x.rolle] || 0) + 1;
  }
  return out;
}

/** LE RÉSULTAT : le plan + les deux rejeux → l'écran et le résumé qui part avec « Übernehmen ». */
export function verantwortungErgebnis(plan, ra, rn) {
  const r = rejeuErgebnis(plan, ra, rn, { verspaetung: null, last: [], gekappt: false });
  const la = leitungGlocken(ra.aktionen, plan.a.ablaufId); const ln = leitungGlocken(rn.aktionen, plan.a.ablaufId);
  const summe = (m) => Object.values(m).reduce((s, n) => s + n, 0);
  const hinweise = [VERANTWORTUNG_TEXT.nur_erinnern];
  // le garde-fou est déjà écrit au-dessus du résultat (« Geschützter Ablauf … ») : pas deux fois (règle 8 du style)
  hinweise.push(VERANTWORTUNG_TEXT.ausschnitt);
  const ergebnis = { ...r.ergebnis, art: VERANTWORTUNG_ART, ablauf_id: plan.a.ablaufId, funktion_alt: plan.a.alt, funktion_neu: plan.a.funktionId,
    leitung_alt: summe(la), leitung_neu: summe(ln) };
  return { ...r, hinweise, leitung: { alt: la, neu: ln }, ergebnis, steuerung: null };
}

// ---- en mots (l'écran) ----
const fName = (funktionen, id) => (Array.isArray(funktionen) ? funktionen.find((f) => f && f.id === id) : null)?.name || id;
/** Une fonction responsable en mots ; null : « Standard (wie bisher: <leitung_funktion>) ». */
export function verantwortungWort(funktionId, { funktionen = [], standard = null } = {}) {
  if (!funktionId) return standard ? `${VERANTWORTUNG_TEXT.standard}: ${fName(funktionen, standard)}` : VERANTWORTUNG_TEXT.standard;
  return fName(funktionen, funktionId);
}
const rolleWort = (rolle, funktionen) => (rolle === "gf" ? "Geschäftsführung" : rolle.startsWith("traeger:") ? `Träger von ${fName(funktionen, rolle.slice(8))}` : rolle);
const aName = (modelle, id) => { const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === id); return m && m.name ? txt(m.name) : id; };
/** Ce que change le brouillon, en une ligne. */
export function verantwortungText(a, { modelle = [], funktionen = [], standard = null } = {}) {
  if (!a || a.fehler) return "";
  return `Verantwortlich · ${aName(modelle, a.ablaufId)}: ${verantwortungWort(a.alt, { funktionen, standard })} ⇒ ${verantwortungWort(a.funktionId, { funktionen, standard })}`;
}
/** Les lignes de la différence : celles du lot R, plus les cloches « Leitung » par destinataire qui changent. */
export function verantwortungZeilen(r, { funktionen = [] } = {}) {
  if (!r || r.fehler) return [];
  const z = vergleichZeilen(r);
  const rollen = [...new Set([...Object.keys(r.leitung.alt), ...Object.keys(r.leitung.neu)])].sort();
  for (const k of rollen) {
    const x = r.leitung.alt[k] || 0; const y = r.leitung.neu[k] || 0;
    if (x !== y) z.push({ key: `leitung-${k}`, text: `· Stufe Leitung, ${rolleWort(k, funktionen)}: ${x} → ${y}` });
  }
  return z;
}
/** La réponse d'erreur d'un dépôt en mots ; { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function verantwortungFehlerText(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(VERANTWORTUNG_TEXT.kein_recht), gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: VERANTWORTUNG_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation/.test(f))) return { text: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.", gesperrt: false, neuLaden: false };
  if (code === "55000" && (r.motor === true || /Motor/.test(f))) return { text: VERANTWORTUNG_TEXT.motor, gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: VERANTWORTUNG_TEXT.aus, gesperrt: true, neuLaden: false };
  if (code === "22023" && /Nicht freigegeben/.test(f)) return { text: VERANTWORTUNG_TEXT.abgelehnt, gesperrt: false, neuLaden: false };
  if (code === "22023") return { text: f || VERANTWORTUNG_TEXT.unbekannt, gesperrt: false, neuLaden: false };
  return { text: f || VERANTWORTUNG_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}
const VERSION_ART = Object.freeze({ anwenden: "Übernommen", zurueck: "Zurückgesetzt" });
/** L'historique (netz_verantwortung_lesen().liste) en mots ; « Zurücksetzen » sur chaque version encore en vigueur. */
export function verantwortungVersionZeilen(antwort, { modelle = [], funktionen = [], standard = null } = {}) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => ({ version: v.version, art: VERSION_ART[v.art] || txt(v.art), zurueckAuf: v.zurueck_auf ?? null,
    text: `Verantwortlich · ${aName(modelle, txt(v.ablauf_id))}: ${verantwortungWort(v.alt, { funktionen, standard })} ⇒ ${verantwortungWort(v.neu, { funktionen, standard })}`,
    grund: txt(v.grund), am: txt(v.geaendert_am), von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true }));
}
