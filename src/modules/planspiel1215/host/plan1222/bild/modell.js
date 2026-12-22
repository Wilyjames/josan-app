// ============================================================
//  PLANSPIEL 1222 · bild/ — LE MODÈLE DE LA SCÈNE (pur : ni React, ni DOM, ni horloge). Il LIT l'état commun
//  (stunde/_vertrag.js) et le range pour le dessin ; il ne recalcule ni Soll, ni Ist, ni goulot, ni somme.
//  Pas lu = null partout, jamais 0.
// ============================================================
import { GLIEDER, BEDINGUNGEN, PROFILE } from "../stunde/_vertrag.js";

export const STUFEN = Object.freeze(["unternehmen", "projekt", "profil", "schicht"]);
export const PROFIL_NAME = Object.freeze({ chefin: "Geschäftsführung", teamleiter: "Teamleiter", master: "Administrator", einsatzleiter: "Einsatzleitung", lohn: "Lohnbuchhaltung",
  verwaltung: "Verwaltung", lnb: "LN-Management", projektmanager: "Projektmanager", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Materialwirtschaft", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", qm: "QM", statistiker: "Statistiker", mitarbeiter: "Mitarbeiter", sakra: "Sakra vor Ort" });

/** Où chaque profil est posé (konzept §2, plans A et B) : son maillon, sa condition, ou l'élément du Regelkreis qu'il tient. */
export const PROFIL_ORT = Object.freeze({ projektmanager: ["g1", "g7"], einsatzleiter: ["g2", "g3", "g4"], sakra: ["g4"], mitarbeiter: ["g3", "g4"], lnb: ["g5"], lohn: ["g6"], statistiker: ["g7"],
  verwaltung: ["bed.person_regel"], qm: ["bed.einweisung"], fuhrpark: ["bed.fahrzeug"], fahrgemeinschaft: ["bed.fahrt"], unterkunft: ["bed.unterkunft"], material: ["bed.material"],
  kraftstoff: ["bed.kraftstoff"], master: ["bed.system"], chefin: ["soll"], teamleiter: ["stell"] });
export const profileAn = (ort) => Object.keys(PROFIL_ORT).filter((p) => PROFIL_ORT[p].includes(ort));

/** Les 7 éléments du Regelkreis ; `ziel` = le bâtiment de la ville dont la fiche s'ouvre ; `dazu` = complément (bleu pointillé, ch. 2). */
// « Beobachtung » et pas « Beobachter » : la ville réécrit ce mot-là en « Zuschauer » (docs/planspiel-1215/plan/p1b-app.js, VOKAB). Ses autres
// mots simples (Soll → Ziel, Engpass → knappste Stelle, Regelkreis → Kreislauf) valent aussi ici : les mêmes que dans les fiches.
export const KREIS = Object.freeze([
  { id: "soll", name: "Soll", ziel: "prof.chefin", dazu: false }, { id: "summe", name: "Vergleich Σ", ziel: "zw.tuerme", dazu: false },
  { id: "regler", name: "Regler", ziel: "org.vorschlag", dazu: false }, { id: "stell", name: "Stellglieder", ziel: "org.haende", dazu: false },
  { id: "stoerung", name: "Störungen", ziel: "org.sinne", dazu: true }, { id: "voraus", name: "Vorausschau", ziel: "org.voraus", dazu: true },
  { id: "beobachter", name: "Beobachtung", ziel: "org.sinne", dazu: true },
].map(Object.freeze));

const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const ZF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const NICHT = "nicht gelesen";
export const std = (x) => (zahl(x) == null ? NICHT : `${ZF.format(x)} Std.`);
export const wert = (x, einheit) => (zahl(x) == null ? NICHT : einheit === "h" || !einheit ? std(x) : `${ZF.format(x)} ${einheit === "Fälle" && x === 1 ? "Fall" : einheit}`);
export function uhr(iso) {
  const t = Date.parse(iso || ""); if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(t);
}
export function tag(iso) { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ""); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; }

/** L'état d'une mesure : "gut" | "achtung" | "rot" | "offen" (lu, sans Soll) | null (nicht gelesen). Rouge à partir de 10 % du Soll. */
export const ROT_AB = 0.1;
export function zustandVon(m) {
  if (!m || zahl(m.ist) == null) return null;
  const a = zahl(m.abstandStunden) != null ? m.abstandStunden : zahl(m.abstand);
  if (a == null) return "offen";
  if (a <= 0) return "gut";
  return zahl(m.soll) > 0 && a / m.soll < ROT_AB ? "achtung" : m.einheit === "h" || zahl(m.soll) > 0 ? "rot" : "achtung";
}
export const ZUSTAND_WORT = Object.freeze({ gut: "in Ordnung", achtung: "Achtung", rot: "hakt", offen: "ohne Soll" });
export const zustandWort = (z) => ZUSTAND_WORT[z] || NICHT;

/** Les heures à chaque maillon : `lebt` (la largeur de la voie), sa part prouvée, sa part encore en route, ce qui se perd là. */
export function flussVon(glieder) {
  let lebt = null; const voll = glieder[0] ? zahl(glieder[0].messung && glieder[0].messung.ist) : null;
  return glieder.map((g) => {
    const m = g.messung || {}, ist = zahl(m.ist), offen = zahl(g.offenStunden), verlust = zahl(g.verlustStunden), vorher = lebt;
    if (ist != null) lebt = ist + (offen || 0); else if (lebt != null) lebt = Math.max(0, lebt - (verlust || 0));
    return { nr: g.nr, gelesen: ist != null, vorher: vorher == null ? lebt : vorher, lebt, ist, offen, verlust, soll: zahl(m.soll), voll };
  });
}

const leereMessung = Object.freeze({ soll: null, ist: null, abstandStunden: null, einheit: "h", nichtGelesen: "Wochenplan" });
const leeresGlied = (g) => ({ ...g, messung: leereMessung, verlustStunden: null, offenStunden: null, engpass: false });

/** Le modèle entier. `stand` null (pas encore lu) → la même scène, tout « nicht gelesen ». `projekt` : la chaîne d'un seul projet. */
export function szeneModell(stand, { projekt = null } = {}) {
  const s = stand || {}, P = projekt ? (s.projekte || []).find((p) => p.id === projekt) || null : null;
  const roh = P ? P.glieder : Array.isArray(s.glieder) && s.glieder.length === 7 ? s.glieder : GLIEDER.map(leeresGlied);
  const fluss = flussVon(roh);
  const glieder = roh.map((g, i) => ({ ...g, id: `g${g.nr}`, zustand: zustandVon(g.messung), fluss: fluss[i], profile: profileAn(`g${g.nr}`), engpass: P ? false : !!g.engpass }));
  if (P) { const max = glieder.reduce((a, g) => ((g.verlustStunden || 0) > (a ? a.verlustStunden : 0) ? g : a), null); if (max) max.engpass = true; }
  const schichten = (s.schichten || []).filter((x) => !P || x.projekt === P.id);
  const bedRoh = Array.isArray(s.bedingungen) && s.bedingungen.length === 8 ? s.bedingungen : BEDINGUNGEN.map((b) => ({ ...b, messung: leereMessung, faelle: null }));
  const bedingungen = bedRoh.map((b) => {
    const blockiert = schichten.filter((x) => x.bedingungen && x.bedingungen[b.key] === "blockiert"), gelesen = zahl(b.messung && b.messung.ist) != null;
    const messung = P && gelesen && b.messung.einheit === "h" ? null : b.messung;
    const stunden = blockiert.reduce((a, x) => a + (zahl(x.stunden) || 0), 0);
    return { ...b, id: `bed.${b.key}`, gelesen, messung: messung || b.messung, stunden: gelesen && b.messung.einheit === "h" ? (P ? stunden : b.messung.ist) : null,
      faelle: P ? (gelesen && b.messung.einheit === "h" ? blockiert.length : null) : zahl(b.faelle), schichten: blockiert.map((x) => x.id), profile: profileAn(`bed.${b.key}`),
      zustand: P ? (!gelesen || b.messung.einheit !== "h" ? null : blockiert.length ? "rot" : "gut") : zustandVon(b.messung) };
  });
  return { P, glieder, bedingungen, schichten, voll: fluss[0].voll, kreis: kreisModell(s, glieder, bedingungen), kacheln: kachelModell(s, glieder, bedingungen), gelesen: !!stand };
}

/** Le Regelkreis : ce que l'état sait dire ; `stand.kreis[id]` (motor/) passe devant. */
function kreisModell(s, glieder, bedingungen) {
  const S = s.summe || {}, eigene = s.kreis || {}, faelle = bedingungen.filter((b) => b.faelle != null), summeF = faelle.reduce((a, b) => a + b.faelle, 0);
  const geschaetzt = glieder.filter((g) => g.messung && g.messung.geschaetzt).length, zeit = uhr(s.gelesenAm);
  const text = {
    soll: { wert: std(S.stunden), text: "beauftragt" }, summe: { wert: S.verlust == null ? NICHT : S.verlust > 0 ? `−${std(S.verlust)}` : "kein Abstand", text: "Soll gegen Ist", zustand: S.verlust == null ? null : S.verlust > 0 ? "rot" : "gut" },
    regler: { wert: s.zwilling && zahl(s.zwilling.vorschlaege) != null ? String(s.zwilling.vorschlaege) : NICHT, text: "Vorschläge" },
    stell: { wert: s.zwilling && zahl(s.zwilling.selbst) != null ? String(s.zwilling.selbst) : NICHT, text: "selbst ausgeführt" },
    stoerung: { wert: faelle.length ? `${summeF} ${summeF === 1 ? "Fall" : "Fälle"}` : NICHT, text: "in den Bedingungen", zustand: faelle.length ? (summeF ? "rot" : "gut") : null },
    voraus: { wert: NICHT, text: "handelt, bevor es hakt" },
    beobachter: { wert: zeit ? `${zeit} Uhr` : NICHT, text: geschaetzt ? `${geschaetzt} ${geschaetzt === 1 ? "Wert" : "Werte"} geschätzt` : "misst das Ist" },
  };
  return KREIS.map((k) => ({ ...k, ...text[k.id], ...(eigene[k.id] || {}), profile: profileAn(k.id) }));
}

/** Les 4 tuiles (konzept §11). Points comptés une seule fois : les 7 maillons et les 8 conditions. */
function kachelModell(s, glieder, bedingungen) {
  const S = s.summe || {}, punkte = [...glieder, ...bedingungen], je = (z) => punkte.filter((p) => p.zustand === z).length, gelesen = punkte.filter((p) => p.zustand != null).length;
  const e = s.engpass || null, Z = s.zwilling || null;
  return [
    { id: "abstand", titel: "Abstand gesamt", wert: S.verlust == null ? NICHT : S.verlust > 0 ? `−${std(S.verlust)}` : "0 Std.", zustand: S.verlust == null ? null : S.verlust > 0 ? "rot" : "gut",
      text: S.stunden == null ? "Wochenplan nicht gelesen" : `von ${std(S.stunden)}${S.offen ? ` · ${std(S.offen)} noch unterwegs` : ""}`, ziel: "summe" },
    { id: "engpass", titel: "Engpass", wert: e ? e.label : s.gelesenAm ? "keiner" : NICHT, zustand: e ? "rot" : s.gelesenAm ? "gut" : null,
      text: e ? `${std(e.stunden)} ${e.regel === "unter_soll" ? "unter dem Soll" : "gehen hier verloren"}` : s.gelesenAm ? "Alle Glieder im Soll" : "Kette nicht gelesen", ziel: e ? `g${e.nr}` : null },
    { id: "punkte", titel: "Rote und orange Punkte", wert: gelesen ? `${je("rot")} rot · ${je("achtung")} orange` : NICHT, zustand: !gelesen ? null : je("rot") ? "rot" : je("achtung") ? "achtung" : "gut",
      text: `${gelesen} von ${punkte.length} Punkten gelesen`, ziel: null },
    { id: "zwilling", titel: "Macht der Zwilling allein", wert: Z && zahl(Z.selbst) != null ? String(Z.selbst) : NICHT, zustand: Z && zahl(Z.selbst) != null ? "offen" : null,
      text: Z ? Z.text || "in den letzten 7 Tagen" : "Autopilot nicht gelesen", ziel: "stell" },
  ];
}

/** Ce que le Zwilling a fait seul, depuis le panneau « Betrieb » déjà lu par l'hôte (betrieb1221.js) ; null = pas lu. */
export function zwillingAus(fluss) {
  const b = fluss && fluss.betrieb, z = b && Array.isArray(b.zeilen) ? b.zeilen.find((x) => x.k === "autopilot") : null;
  if (!z || !z.gelesen) return null;
  const n = (w) => (b.ereignisse || []).filter((e) => e.zeile === "autopilot" && e.wort === w).length;
  return { selbst: n("Aktion ausgeführt"), vorschlaege: n("Vorschlag gemacht"), text: "Aktionen in den letzten 7 Tagen" };
}

/** Les points liés à `id` (konzept §2 : « un clic relie les trois plans ») : profils, maillons, conditions. */
export function verbunden(modell, id) {
  const L = [], dazu = (von, nach, text) => { if (von !== nach) L.push({ von, nach, text }); };
  if (!id) return L;
  if (/^prof\./.test(id)) (PROFIL_ORT[id.slice(5)] || []).forEach((o) => dazu(id, o, "hält"));
  const g = modell.glieder.find((x) => x.id === id), b = modell.bedingungen.find((x) => x.id === id);
  if (g) { if (g.nr > 1) dazu(`g${g.nr - 1}`, id, g.verlustStunden ? `−${std(g.verlustStunden)}` : "bringt die Stunden"); if (g.nr < 7) dazu(id, `g${g.nr + 1}`, "gibt weiter");
    const weg = new Set(modell.schichten.filter((s) => s.verlorenAn === g.nr).map((s) => s.id));
    modell.bedingungen.forEach((c) => { const n = c.schichten.filter((x) => weg.has(x)).length; if (n) dazu(c.id, id, `${n} ${n === 1 ? "Schicht" : "Schichten"} blockiert`); });
    dazu(id, "beobachter", "gemessen"); }
  if (b) { const an = new Set(modell.schichten.filter((s) => b.schichten.includes(s.id) && s.verlorenAn).map((s) => `g${s.verlorenAn}`)); an.forEach((o) => dazu(id, o, "blockiert Schichten")); if (!an.size) dazu(id, "g4", "Voraussetzung"); }
  const R = { soll: [["soll", "summe"]], summe: [["soll", "summe"], ["beobachter", "summe"], ["summe", "regler"]], regler: [["summe", "regler"], ["voraus", "regler"], ["regler", "stell"]], stell: [["regler", "stell"], ["stell", "g4"]],
    stoerung: [["stoerung", "g4"], ["stoerung", "voraus"]], voraus: [["stoerung", "voraus"], ["voraus", "regler"]], beobachter: [["g7", "beobachter"], ["beobachter", "summe"]] }[id];
  if (R) R.forEach(([v, n]) => dazu(v, n, ""));
  return L;
}
export { PROFILE };
