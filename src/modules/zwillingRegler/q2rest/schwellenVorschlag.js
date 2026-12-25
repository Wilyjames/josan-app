// ============================================================
//  N3 · Q2 RESTE (13.12.2026), point 3 — concept 5.11 « Apprendre : corrige ses seuils ». Clé n3:q2_reste_1213.
//  Des seuils qui s'ajustent à partir du RÉEL, PROPOSÉS, jamais appliqués sans le « Ja » de la Leitung.
//
//  MODULE PUR (aucun réseau, aucune écriture) : à partir de ce que le Regler lit DÉJÀ — la réponse de
//  zwilling_regler_ziel(modell) (rejeu des 4 dernières semaines par étape, et les 12 semaines de l'objectif) — il
//  calcule des PROPOSITIONS :
//   ① la Frist d'une étape d'Ablauf : la plus petite valeur, en Werktage ENTIERS (jamais sous MIN_FRIST), avec laquelle
//      au moins 80 % des étapes des 4 dernières semaines auraient été tenues. Valeurs mesurées : la Frist actuelle et les
//      variantes que le serveur rejoue déjà (−1, +1, +2) ; hors de ce champ mesuré, AUCUNE proposition (jamais deviner).
//      La mesure est celle de l'« Ist » du Regler : une étape ouverte compte en retard dès que sa Frist est dépassée.
//   ② le Soll % d'un objectif réglé par la Leitung : la valeur atteignable mesurée (médiane des 4 meilleures semaines,
//      ou de toutes quand il y en a moins), arrondie au pour-cent entier.
//  Dès le premier cas (ordre du Chef, 24.12.2026 : plus de minimum inventé) : la phrase dit toujours sur combien de cas elle s'appuie ; sans aucun cas, rien à proposer. Le seuil d'alarme LV n'est PAS proposé : aucun
//  historique réel de consommation par projet n'est lu par le Regler (limite documentée).
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";

export const SCHWELLEN_SCHALTER = "n3:q2_reste_1213";
/** Seul « an » allume ; carte illisible : éteint. */
export function schwellenAn() {
  try { return readFromKarte()[SCHWELLEN_SCHALTER] === "an"; } catch { return false; }
}

export const ZIEL_ANTEIL = 0.8;        // 80 % des étapes tenues
export const MIN_STICHPROBE = 1;       // hier 8
export const SICHER_AB = 12;           // à partir de là : proposition « sicher »
export const MIN_FRIST = 1;            // plancher : jamais moins d'un Werktag
export const MIN_WOCHEN = 1;           // hier 4
export const SICHER_WOCHEN = 8;
export const MIN_SCHRITTE_WOCHE = 1;   // hier 3
export const MIN_ABSTAND_SOLL = 3;     // en points : un écart plus petit ne vaut pas une proposition

const zahl = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");
const wtText = (n) => `${zahl(n)} ${Number(n) === 1 ? "Werktag" : "Werktagen"}`;
const pz = (a, n) => Math.round((100 * a) / n);
const endlich = (x) => x != null && x !== "" && Number.isFinite(Number(x));

/** La ligne de l'étape `nr` d'un rejeu ({ schritte: [{ nr, frist, anzahl, spaet }] }). */
function zeileVon(rejeu, nr) {
  const s = rejeu && Array.isArray(rejeu.schritte) ? rejeu.schritte.find((x) => x && Number(x.nr) === Number(nr)) : null;
  return s && endlich(s.anzahl) && endlich(s.spaet) ? { anzahl: Number(s.anzahl), spaet: Number(s.spaet) } : null;
}

/**
 * La proposition pour la Frist d'une étape.
 * @param z  la réponse de zwilling_regler_ziel ; @param p  un de ses `parameter` ({ element, nr, titel, frist, varianten })
 * @returns { vorschlag } ou { ohne: { schwelle, grund, stichprobe } }
 */
export function fristVorschlag(z, p) {
  const nr = p && Number(p.nr);
  const schwelle = `Frist · Schritt ${nr}${p && p.titel ? ` · ${p.titel}` : ""}`;
  const basis = { schwelle, ziel: (z && z.name) || "", element: p && p.element };
  const aktuell = p && p.frist && endlich(p.frist.wert) ? Number(p.frist.wert) : null;
  if (aktuell == null || !p || !/^[a-z0-9_]{2,40}#[1-8]$/.test(String(p.element || ""))) return { ohne: { ...basis, grund: "Keine Frist hinterlegt.", stichprobe: 0 } };
  const heute = zeileVon(z && z.ist, nr);
  const n = heute ? heute.anzahl : 0;
  if (n < MIN_STICHPROBE) return { ohne: { ...basis, grund: "Noch kein gemessener Schritt in 4 Wochen.", stichprobe: n } };
  // les points MESURÉS : la Frist actuelle et les variantes rejouées, sur le même échantillon
  const punkte = [{ wert: aktuell, ...heute }];
  for (const v of (p.varianten || [])) {
    const r = zeileVon(v && v.rejeu, nr);
    if (r && r.anzahl === n && endlich(v.wert)) punkte.push({ wert: Number(v.wert), ...r });
  }
  const ganz = punkte.filter((x) => Number.isInteger(x.wert) && x.wert >= MIN_FRIST).sort((a, b) => a.wert - b.wert);
  const treffer = ganz.find((x) => (x.anzahl - x.spaet) / x.anzahl >= ZIEL_ANTEIL);
  if (!treffer) {
    const max = ganz[ganz.length - 1];
    return { ohne: { ...basis, stichprobe: n, grund: max ? `Selbst mit ${wtText(max.wert)} wären nur ${pz(max.anzahl - max.spaet, n)} % fristgerecht — kein verlässlicher Vorschlag.` : "Keine ganzen Werktage gemessen." } };
  }
  if (treffer.wert === aktuell) return { ohne: { ...basis, stichprobe: n, grund: n === 1 ? "Passt: Der eine gemessene Schritt war fristgerecht." : `Passt: ${pz(n - heute.spaet, n)} % der letzten ${n} Schritte waren fristgerecht.` } };
  const ok = treffer.anzahl - treffer.spaet;
  const begruendung = treffer.wert < aktuell
    ? (n === 1 ? `Der eine gemessene Schritt war in ${wtText(treffer.wert)} erledigt.` : `${pz(ok, n)} % der letzten ${n} Schritte waren in ${wtText(treffer.wert)} erledigt (${ok} von ${n}).`)
    : `Mit ${wtText(aktuell)} waren nur ${pz(n - heute.spaet, n)} % fristgerecht; mit ${wtText(treffer.wert)} wären es ${pz(ok, n)} % gewesen (${ok} von ${n}).`;
  return { vorschlag: { ...basis, id: `frist:${p.element}:${aktuell}>${treffer.wert}`, art: "frist", modell: z && z.modell,
    aktuell, vorschlag: treffer.wert, einheit: "werktage", richtung: treffer.wert < aktuell ? "enger" : "weiter",
    begruendung, stichprobe: n, sicher: n >= SICHER_AB, quoteHeute: pz(n - heute.spaet, n), quoteVorschlag: pz(ok, n) } };
}

/** La proposition pour le Soll % d'un objectif (seulement quand la Leitung l'a fixé : sinon il suit déjà le réel). */
export function sollVorschlag(z) {
  const schwelle = "Soll · Schritte fristgerecht";
  const basis = { schwelle, ziel: (z && z.name) || "", objektiv: z && z.objektiv };
  const wochen = (z && Array.isArray(z.wochen) ? z.wochen : []).filter((w) => w && Number(w.anzahl) >= MIN_SCHRITTE_WOCHE && endlich(w.quote));
  const n = wochen.length;
  const soll = z && z.soll && endlich(z.soll.wert) ? z.soll : null;
  if (!soll || !/^ablauf_fristgerecht:[a-z0-9_]{2,40}$/.test(String((z && z.objektiv) || ""))) return { ohne: { ...basis, grund: "Kein Soll hinterlegt.", stichprobe: n } };
  if (n < MIN_WOCHEN) return { ohne: { ...basis, stichprobe: n, grund: "Noch keine gemessene Woche." } };
  if (soll.herkunft !== "leitung") return { ohne: { ...basis, stichprobe: n, grund: soll.herkunft === "verlauf" ? "Das Soll folgt schon dem gemessenen Verlauf." : "Das Soll ist nicht von der Leitung gesetzt — der Zwilling leitet es selbst ab." } };
  const beste = wochen.map((w) => Number(w.quote)).sort((a, b) => b - a).slice(0, 4).sort((a, b) => a - b);
  const mitte = beste.length / 2, median = (beste[Math.ceil(mitte) - 1] + beste[Math.floor(mitte)]) / 2;
  const vorschlag = Math.max(0, Math.min(100, Math.round(median)));
  const aktuell = Number(soll.wert);
  if (Math.abs(vorschlag - aktuell) < MIN_ABSTAND_SOLL) return { ohne: { ...basis, stichprobe: n, grund: `Passt: erreichbar sind ${vorschlag} %.` } };
  const schritte = wochen.reduce((s, w) => s + Number(w.anzahl), 0);
  return { vorschlag: { ...basis, id: `soll:${z.objektiv}:${zahl(aktuell)}>${vorschlag}`, art: "soll", modell: z.modell,
    aktuell, vorschlag, einheit: "prozent", richtung: vorschlag < aktuell ? "weiter" : "enger",
    begruendung: n === 1 ? `Die eine gemessene Woche lag bei ${zahl(median)} % fristgerecht (${schritte} ${schritte === 1 ? "Schritt" : "Schritte"} in 12 Wochen).`
      : `Die ${beste.length} besten von ${n} gemessenen Wochen lagen im Median bei ${zahl(median)} % fristgerecht (${schritte} Schritte in 12 Wochen).`,
    stichprobe: n, sicher: n >= SICHER_WOCHEN } };
}

/** Toutes les propositions des objectifs lus : { vorschlaege, ohne }. Les « sicher » d'abord, puis le plus grand échantillon. */
export function schwellenVorschlaege(details = []) {
  const vorschlaege = [];
  const ohne = [];
  for (const z of (Array.isArray(details) ? details : [])) {
    if (!z || z.fehler) continue;
    for (const r of [sollVorschlag(z), ...(Array.isArray(z.parameter) ? z.parameter : []).filter((p) => p && p.art === "schritt").map((p) => fristVorschlag(z, p))]) {
      if (r.vorschlag) vorschlaege.push(r.vorschlag); else ohne.push(r.ohne);
    }
  }
  vorschlaege.sort((a, b) => (b.sicher - a.sicher) || (b.stichprobe - a.stichprobe) || String(a.id).localeCompare(String(b.id)));
  return { vorschlaege, ohne };
}

/** Les arguments de la porte d'écriture EXISTANTE pour une proposition (le serveur garde ses droits et son journal). */
export function schreibAuftrag(v) {
  const grund = `Vorgeschlagene Schwelle: ${v.begruendung}`.slice(0, 240);
  if (v.art === "frist") return { port: "fristSetzen", args: { art: "schritt", element: v.element, portee: "firma", ref: "", wert: v.vorschlag, einheit: "werktage", grund } };
  if (v.art === "zeit") return { port: "fristSetzen", args: { art: v.fristArt, element: v.element, portee: "firma", ref: "", wert: v.vorschlag, einheit: v.einheit, grund } };
  if (v.art === "profilziel") return { port: "profilzielSetzen", args: { profil: v.profil, ziel: v.zielId, wert: v.vorschlag, grund } };
  if (v.art === "soll") return { port: "sollSetzen", args: { objektiv: v.objektiv, wert: v.vorschlag, grund } };
  return null;
}

/** « Übernehmen » (= le Ja) : la SEULE écriture — la porte existante du réglage ; sans porte : refus, rien d'écrit. */
export async function vorschlagUebernehmen(P, v) {
  const a = v ? schreibAuftrag(v) : null;
  if (!a || !P || typeof P[a.port] !== "function") return { fehler: true, code: "22023" };
  return P[a.port](a.args);
}

// ---- « Rückgängig » (Z1 25.12.2026) : die letzte Änderung je Frist oder Ziel, aus dem Verlauf des Servers ; der Wert davor kommt zurück, mit derselben Tür. ----
const FRIST_ZIEL = /^(objektiv|schritt|relance|vorwarnung|veraltet):(.+)@firma$/, PROFIL_ZIEL = /^profilziel:([a-z_]{2,30}):([a-z0-9_]{2,40})$/, SOLL_ZIEL = /^ablauf_fristgerecht:[a-z0-9_]{2,40}$/;
export const ZURUECK_WORT = "Rückgängig gemacht";
/** → [{ id, am, was: { art, element } | { profil, ziel } | { objektiv }, vorher, nachher, einheit, port, args }], das Neueste zuerst. Der Wert « vorher » null : es galt der Standard. */
export function letzteAenderungen(verlauf, max = 8) {
  const gesehen = new Set(), aus = [];
  for (const e of [...(Array.isArray(verlauf) ? verlauf : [])].filter((x) => x && (x.art === "frist" || x.art === "soll")).sort((a, b) => String(b.am).localeCompare(String(a.am)))) {
    const z = String(e.ziel || ""); if (gesehen.has(z)) continue; gesehen.add(z);
    const grund = String(e.grund || ""); if (grund === "Standardwert" || grund.startsWith(ZURUECK_WORT)) continue;   // der Startwert der App ; schon zurückgenommen
    const alt = e.vorher && endlich(e.vorher.wert) ? Number(e.vorher.wert) : null, neu = e.nachher && endlich(e.nachher.wert) ? Number(e.nachher.wert) : null; if (alt === neu) continue;
    const g = `${ZURUECK_WORT}: Der Wert davor gilt wieder.`, f = e.art === "frist" ? FRIST_ZIEL.exec(z) : null, p = PROFIL_ZIEL.exec(z), einheit = (e.vorher && e.vorher.einheit) || (e.nachher && e.nachher.einheit) || "werktage";
    const r = f ? { was: { art: f[1], element: f[2] }, einheit, port: "fristSetzen", args: { art: f[1], element: f[2], portee: "firma", ref: "", wert: alt, einheit, grund: g } }
      : p ? { was: { profil: p[1], ziel: p[2] }, einheit: "faelle", port: "profilzielSetzen", args: { profil: p[1], ziel: p[2], wert: alt, grund: g } }
        : SOLL_ZIEL.test(z) ? { was: { objektiv: z }, einheit: "prozent", port: "sollSetzen", args: { objektiv: z, wert: alt, grund: g } } : null;
    if (r) aus.push({ id: `${z}|${e.am}`, am: e.am, vorher: alt, nachher: neu, ...r });
    if (aus.length >= max) break;
  }
  return aus;
}
export async function aenderungZurueck(P, a) { return !a || !P || typeof P[a.port] !== "function" ? { fehler: true, code: "22023" } : P[a.port](a.args); }

// ---- « Verwerfen » : mémorisé PAR LECTEUR (navigateur), une proposition à la fois ; lecture et écriture protégées. ----
export const VERWORFEN_SCHLUESSEL = "zwilling.schwellen.verworfen.1213";
export function verworfenLesen(speicher = null) {
  try {
    const s = speicher || (typeof localStorage !== "undefined" ? localStorage : null);
    const roh = s ? s.getItem(VERWORFEN_SCHLUESSEL) : null;
    const a = roh ? JSON.parse(roh) : [];
    return Array.isArray(a) ? a.filter((x) => typeof x === "string").slice(-200) : [];
  } catch { return []; }
}
export function verworfenMerken(id, speicher = null) {
  const neu = [...new Set([...verworfenLesen(speicher), String(id)])].slice(-200);
  try { const s = speicher || (typeof localStorage !== "undefined" ? localStorage : null); if (s) s.setItem(VERWORFEN_SCHLUESSEL, JSON.stringify(neu)); } catch { /* sans mémoire : écartée pour cette visite seulement */ }
  return neu;
}
