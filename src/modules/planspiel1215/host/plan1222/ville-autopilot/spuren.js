// ============================================================
//  PLANSPIEL 1222 · K7 — LES TRACES de l'autopilote, sur 28 jours, en une seule forme. PUR (`jetzt` est donné, rien n'est lu ici).
//  Deux sources déjà lues par le moteur (../motor/lesen.js) :
//   · netzVerlauf : netz_zwilling_verlauf(28) → aktionen, vorgaenge, vorschlaege (Leitung) ;
//   · auftraege   : auftraegeGanz (lib/vernetzung) → les ordres ouverts et terminés, au plus 1000 de chaque (Büro).
//  Une trace : ce qui a été fait, POURQUOI (l'occasion, puis le niveau), et le RÉSULTAT RELU — un envoi n'est pas un résultat
//  (concept V2 §14.7). Le résultat vient du Vorgang suivi (netz_motor_vorgaenge), jamais du seul départ.
//  Jamais repris : entwurf, grund libre et ergebnis d'un ordre (noms ou montants possibles). Lohn : compté, jamais nommé.
// ============================================================
import { TAG, NICHT_GELESEN, txt, obj, arr, ganz, zeitMs, zeitDe, datumDe, tagIso, schutzWort, AKTION_WORT, PALIER_WORT, ablaufName, schrittName, istAbwesenheit } from "../motor/_form.js";
import { offeneNetz, istLohnAuftrag, istLohnNetz } from "../motor/lauf.js";
import { ABLAUF_DOMAENE } from "../../../../../lib/vernetzung/domaenen.gen.js";
import { BEREICH } from "../../../../v2/autonomie/zulaessigkeit.js";
import { SIGNALE } from "../../../../signale1216/signalPlan.js";
import { istGekuerzt } from "../../../../../lib/vernetzung/auftraegeGanz.js";

export const TAGE = 28;
const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

const SIGNAL_NAME = new Map();
for (const s of SIGNALE) for (const k of [s.typ, ...(s.vorher || [])]) if (!SIGNAL_NAME.has(k)) SIGNAL_NAME.set(k, s.name);
/** Le nom d'aujourd'hui (117 signaux) ; un signal inconnu n'est pas deviné : null. */
export function signalName(x) {
  const s = txt(x); if (!s) return null;
  return SIGNAL_NAME.get(s) || SIGNAL_NAME.get(s.replace(/^[a-z]+:/, "")) || null;
}

const NETZ_STUFE = Object.freeze({ 0: "Netz-Stufe 0: aus.", 1: "Netz-Stufe 1: Er schlägt nur vor.", 2: "Netz-Stufe 2: Er macht es selbst, wenn niemand widerspricht.", 3: "Netz-Stufe 3: Er macht es selbst." });
const SEITE_STUFE = Object.freeze({ 2: "Stufe 2: Er schlägt vor, du wählst.", 3: "Stufe 3: Er macht es nach deinem Ja.", 4: "Stufe 4: Er macht es selbst, du kannst widersprechen." });
/** La raison machine d'une fin de Vorgang → { wort, geprueft } ; geprueft = une donnée de l'app le montre. */
const ENDE = Object.freeze({
  fakt_da: { wort: "In der App nachgewiesen", geprueft: true }, erledigt: { wort: "Schritt ist als erledigt gemeldet", geprueft: true },
  signal_weg: { wort: "Der Anlass ist weggefallen", geprueft: true }, abgebrochen: { wort: "Der Ablauf wurde abgebrochen", geprueft: false },
});
const FEHLER_WORT = Object.freeze({ ohne_ausfuehrer: "Für diesen Schritt kann die App noch nichts selbst ausführen.", ausfuehren: "Der Versuch ist fehlgeschlagen. Nichts wurde als erledigt gezählt." });

const wegZeile = (name, text, zustand, wer = null) => ({ name, text, zustand, wer });

function netzSpur(a, q, je) {
  const z = txt(a.zustand), v = je.vorgang.get(txt(a.vorgang_id)) || je.vorgangVonVorschlag.get(txt(a.vorschlag_id)) || null;
  const name = ablaufName(a.ablauf_id, q), schritt = ganz(a.nr) ? `Schritt ${a.nr}` : null;
  const was = a.aktion === "erinnern" && PALIER_WORT[a.palier] ? `Erinnern (${PALIER_WORT[a.palier]})` : AKTION_WORT[a.aktion] || "Aktion";
  const sig = signalName(a.signal), frist = v && txt(v.frist) ? datumDe(v.frist) : null;
  const anlass = a.aktion === "starten" ? (sig ? `Das Signal „${sig}“ kam an.` : "Ein Signal der App kam an.")
    : a.aktion === "schliessen" ? "Der Nachweis für diesen Schritt war in der App."
      : a.aktion === "weitergeben" ? "Der vorige Schritt war erledigt."
        : a.aktion === "erinnern" ? `Der Schritt war noch offen${frist ? `, Frist ${frist}` : ""}.` : "Anlass nicht gelesen.";
  const schutz = txt(a.schutz) ? schutzWort(a.schutz) : null, gebremst = !!schutz && (ganz(a.gewollt) == null ? a.stufe < 3 : a.gewollt > a.stufe);
  const stufe = `${NETZ_STUFE[a.stufe] || "Stufe nicht gelesen."}${gebremst ? ` Schutz: ${schutz}.` : ""}`;
  const erstellt = zeitMs(a.erstellt_am), erledigt = zeitMs(a.erledigt_am), faellig = zeitMs(a.faellig_ab);
  const nachJa = z === "ausgefuehrt" && a.durch_mensch === true;
  const art = z === "ausgefuehrt" ? "getan" : z === "abgelehnt" ? "abgelehnt" : z === "eingespruch" ? "korrigiert" : z === "kein_empfaenger" ? "steckt" : z === "wartet" ? "wartet" : z === "vorgeschlagen" ? "offen" : "hinfaellig";
  let ergebnis = null;
  if (art === "getan") {
    const e = v && v.stand === "geschlossen" ? ENDE[txt(v.grund)] || { wort: "Schritt ist geschlossen", geprueft: false } : null;
    ergebnis = a.aktion === "schliessen" ? { wort: "Schritt ist geschlossen, der Nachweis war da", geprueft: true, offen: false }
      : e ? { ...e, offen: false, am: zeitMs(v.geschlossen_am) }
        : v ? { wort: `Schritt ist noch offen${frist ? `, Frist ${frist}` : ""}`, geprueft: false, offen: true } : { wort: "Kein Ergebnis gefunden", geprueft: false, offen: true };
  }
  const grund = art === "korrigiert" || art === "abgelehnt" ? (z === "eingespruch" ? "Einspruch von einem Menschen" : "Ein Mensch hat Nein gesagt")
    : art === "steckt" ? (a.grund === "ohne_glocke" ? "Glocke nicht zugestellt" : "Niemand zuständig oder erreichbar")
      : art === "offen" ? (gebremst ? `Schutz: ${schutz}` : "Wartet auf ein Ja") : null;
  return { stufe: ganz(a.stufe), id: `netz:${txt(a.id) || txt(a.schluessel)}`, von: "netz", fall: v ? `v:${txt(v.id)}` : `a:${txt(a.id)}`, bereich: "ablaeufe", ablauf: txt(a.ablauf_id), name, was, schritt, art, nachJa, gebremst, grund,
    zeit: art === "getan" || art === "korrigiert" || art === "abgelehnt" ? erledigt ?? erstellt : erstellt, bis: art === "wartet" ? faellig : null, warum: [anlass, stufe], ergebnis,
    weg: wegVon({ anlass, stufe, gebremst, erstellt, art, grund, faellig, erledigt, nachJa, ergebnis }) };
}

function auftragSpur(a, q) {
  const s = txt(a.status), abw = istAbwesenheit(a.ablauf, a.schritt, a.geste);
  const name = abw ? "Abwesenheit" : ablaufName(a.ablauf, q) || "Auftrag ohne Ablauf", schritt = abw ? null : schrittName(a.ablauf, a.schritt);
  const dom = hat(ABLAUF_DOMAENE, txt(a.ablauf)) ? ABLAUF_DOMAENE[a.ablauf] : hat(ABLAUF_DOMAENE, txt(a.geste)) ? ABLAUF_DOMAENE[a.geste] : null;
  const anlass = abw ? "Ein Schritt einer Abwesenheit war dran." : schritt ? `Im Ablauf war der Schritt „${schritt}“ dran.` : "Der Ablauf hat den Auftrag ausgelöst.";
  const stufe = SEITE_STUFE[a.stufe] || "Stufe nicht gelesen.";
  const erstellt = zeitMs(a.erstellt_am), aus = zeitMs(a.ausgefuehrt_am), ent = zeitMs(a.entschieden_am), rueck = zeitMs(a.rueckgaengig_am), bis = zeitMs(a.einspruch_bis);
  const art = s === "ausgefuehrt" ? "getan" : s === "fehler" ? "fehler" : s === "einspruch_frist" || s === "faellig" ? "wartet" : s === "vorschlag" || s === "wartet_ja" ? "offen"
    : s === "abgelehnt" || s === "verworfen" ? "abgelehnt" : ["einspruch", "rueckgaengig", "rueckgaengig_laeuft"].includes(s) ? "korrigiert" : "hinfaellig";
  const grund = art === "korrigiert" || art === "abgelehnt" ? ({ abgelehnt: "Ein Mensch hat Nein gesagt", einspruch: "Einspruch von einem Menschen", verworfen: "Vorschlag verworfen" }[s] || "Von einem Menschen zurückgenommen")
    : art === "fehler" ? FEHLER_WORT[txt(obj(a.ergebnis) ? a.ergebnis.fehler : "")] || "Ausführung fehlgeschlagen." : art === "offen" ? (s === "vorschlag" ? "Wartet auf deine Auswahl" : "Wartet auf dein Ja") : null;
  const ergebnis = art === "getan" ? { wort: "Von der App ausgeführt, Wirkung nicht einzeln geprüft", geprueft: false, offen: false } : null;
  const nachJa = art === "getan" && a.stufe === 3;
  return { stufe: ganz(a.stufe), id: `auftrag:${txt(a.id)}`, von: "auftrag", fall: `o:${txt(a.id)}`, bereich: (dom && BEREICH[dom]) || "ohne", ablauf: abw ? "abwesenheit" : txt(a.ablauf), name, was: schritt || "Auftrag", schritt: null, art, nachJa, gebremst: false, grund,
    zeit: (art === "korrigiert" || art === "abgelehnt" ? rueck ?? ent : art === "getan" || art === "fehler" ? aus : null) ?? erstellt, bis: s === "einspruch_frist" ? bis : null, faellig: s === "faellig", warum: [anlass, stufe], ergebnis,
    weg: wegVon({ anlass, stufe, gebremst: false, erstellt, art, grund, faellig: bis, erledigt: art === "korrigiert" || art === "abgelehnt" ? rueck ?? ent : aus, nachJa, ergebnis }) };
}

/** Le chemin d'UNE exécution : Anlass → Stufe → Frist ou Ja → Ausführung → Ergebnis. */
function wegVon({ anlass, stufe, gebremst, erstellt, art, grund, faellig, erledigt, nachJa, ergebnis }) {
  const w = [wegZeile("Anlass", `${anlass}${erstellt == null ? "" : ` ${zeitDe(erstellt)}`}`, "ja"), wegZeile("Stufe", stufe, gebremst ? "nein" : "ja")];
  if (art === "offen") return [...w, wegZeile("Entscheidung", grund, "offen"), wegZeile("Ausführung", "kommt danach", "offen")];
  if (art === "wartet") return [...w, wegZeile("Einspruch", faellig == null ? "Frist ist vorbei" : `möglich bis ${zeitDe(faellig)}`, "offen"), wegZeile("Ausführung", "kommt nach der Frist", "offen")];
  if (nachJa) w.push(wegZeile("Entscheidung", "Ein Mensch hat Ja gesagt", "ja")); else if (faellig != null && art === "getan") w.push(wegZeile("Einspruch", "Frist lief ohne Einspruch ab", "ja"));
  if (art === "korrigiert" || art === "abgelehnt") return [...w, wegZeile("Entscheidung", `${grund}${erledigt == null ? "" : `, ${zeitDe(erledigt)}`}`, "nein")];
  if (art === "steckt" || art === "fehler") return [...w, wegZeile("Ausführung", grund, "nein")];
  if (art === "hinfaellig") return [...w, wegZeile("Ausführung", "nicht mehr nötig", "entfaellt")];
  return [...w, wegZeile("Ausführung", erledigt == null ? NICHT_GELESEN : zeitDe(erledigt), "ja"), wegZeile("Ergebnis", `${ergebnis.wort}${ergebnis.am == null ? "" : `, ${zeitDe(ergebnis.am)}`}`, ergebnis.offen ? "offen" : ergebnis.geprueft ? "ja" : "ng")];
}

const LAUFEND = new Set(["offen", "wartet"]);
/** → { spuren: [] (la plus récente d'abord), lohn, gekuerzt, nichtGelesen } ; spuren null = aucune source lue. */
export function spurenVon(q = {}, { jetzt, bereich = null } = {}) {
  const V = obj(q.netzVerlauf) && !q.netzVerlauf.fehler ? q.netzVerlauf : null, N = V ? arr(V.aktionen) : null, A = arr(q.auftraege);
  const nichtGelesen = [], mitNetz = bereich == null || bereich === "ablaeufe";
  if (!N && mitNetz) nichtGelesen.push({ name: "Verlauf des Netzes (liest nur die Leitung)" });
  if (!A) nichtGelesen.push({ name: "Aufträge des Zwillings" });
  const offen = mitNetz ? offeneNetz(q) : null;
  if (!A && !(N && mitNetz) && !offen) return { spuren: null, lohn: null, gekuerzt: false, nichtGelesen };
  const je = { vorgang: new Map(), vorgangVonVorschlag: new Map() };
  for (const v of (V && arr(V.vorgaenge)) || []) { if (!obj(v)) continue; if (txt(v.id)) je.vorgang.set(txt(v.id), v); if (txt(v.vorschlag_id)) je.vorgangVonVorschlag.set(txt(v.vorschlag_id), v); }
  let lohn = (mitNetz && V && obj(V.paie) && ganz(V.paie.aktionen)) || 0; const alle = [];   // garde:null-ok le serveur rend les pas de paie en compte seulement
  // ce qui attend encore vient de la MÊME liste que les autres bâtiments (motor/lauf.js) ; le Verlauf y ajoute son détail quand c'est la même action
  const LAEUFT = new Set(["vorgeschlagen", "wartet"]), ausV = (o) => (N || []).find((a) => obj(a) && a.simuliert !== true && a.zustand === o.zustand && a.ablauf_id === o.ablauf_id && a.nr === o.nr && a.aktion === o.aktion && a.palier === o.palier && zeitMs(a.erstellt_am) === zeitMs(o.erstellt_am));
  for (const o of (offen && offen.ausLeitung && offen.liste) || []) alle.push(netzSpur(ausV(o) || { ...o, id: o.id || o.ref }, q, je));
  for (const a of (mitNetz && N) || []) { if (!obj(a) || a.simuliert === true || a.zustand === "simuliert" || (offen.ausLeitung && LAEUFT.has(a.zustand))) continue; if (istLohnNetz(a)) { lohn += 1; continue; } alle.push(netzSpur(a, q, je)); }
  for (const a of A || []) {
    if (!obj(a) || !txt(a.id)) continue;
    if (istLohnAuftrag(a)) { lohn += 1; continue; }
    alle.push(auftragSpur(a, q));
  }
  // la Frist est passée (à la fin exacte aussi, comme au serveur) : plus d'Einspruch, pas encore exécuté
  for (const s of alle) if (s.art === "wartet" && (s.faellig || (s.bis != null && s.bis <= jetzt))) { s.vorbei = true; s.grund = "Frist vorbei, noch nicht ausgeführt"; s.weg = s.weg.map((w) => (w.name === "Einspruch" ? { ...w, text: s.bis == null ? "Frist ist vorbei" : `war möglich bis ${zeitDe(s.bis)}`, zustand: "ja" } : w.name === "Ausführung" ? { ...w, text: "noch nicht geschehen" } : w)); }
  const spuren = alle.filter((s) => (bereich == null || s.bereich === bereich) && (LAUFEND.has(s.art) || (s.zeit != null && s.zeit <= jetzt && jetzt - s.zeit <= TAGE * TAG)))
    .sort((a, b) => (b.zeit ?? 0) - (a.zeit ?? 0) || a.id.localeCompare(b.id));   // garde:null-ok tri seulement
  return { spuren, lohn, gekuerzt: istGekuerzt(A), nichtGelesen };
}

/** Les 28 jours de Berlin, le plus ancien d'abord : { tag, text, getan, korrigiert, fehler }. */
export function jeTag(spuren, jetzt) {
  if (!spuren) return null;
  const heute = tagIso(jetzt), t0 = Date.parse(`${heute}T00:00:00Z`);
  const l = Array.from({ length: TAGE }, (_, i) => { const tag = new Date(t0 - (TAGE - 1 - i) * TAG).toISOString().slice(0, 10); return { tag, text: datumDe(tag), getan: 0, korrigiert: 0, fehler: 0 }; });
  const m = new Map(l.map((x) => [x.tag, x]));
  for (const s of spuren) { const k = s.art === "steckt" ? "fehler" : s.art, x = s.zeit != null && ["getan", "korrigiert", "fehler"].includes(k) ? m.get(tagIso(s.zeit)) : null; if (x) x[k] += 1; }
  return l;
}
export const amTag = (s, tag) => s.zeit != null && tagIso(s.zeit) === tag;
