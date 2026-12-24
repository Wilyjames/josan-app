// ============================================================
//  V2 · AUSFÜHRUNG (plan 1217, LOT E, 18.12.2026) · stand.js — BRIQUE PURE de l'écran d'exécution d'un dossier de décision.
//  Concept 14.1 (« Exécution », « Vérification »), 14.2 (cycle de vie), 14.4 (« une annulation dit ce qu'elle restaure »).
//  L'état vient de l'ORDRE de la Vernetzung lu par jointure (zwilling_entscheidungen_lesen, R6) — jamais d'une copie :
//    erfolgreich (ausgefuehrt) · abgelehnt (fehler, abgelehnt, einspruch, verworfen) · wartet (vorschlag, wartet_ja,
//    einspruch_frist, faellig) · rueckgaengig · ohne_wirkung (niveau 0/1) · offen (non décidé) · verworfen (dossier) ·
//    nicht_gelesen (ordre absent de la lecture).
//  Les gestes permis (Ja, Nein, Einspruch, Verwerfen, Rückgängig, Neu entscheiden) suivent les passages de la migration
//  20261217120400 ; « Rückgängig » seulement si le geste de la Vernetzung sait défaire (gesten.js rueckgaengig).
//  Reprise : un ordre en échec ne se rejoue pas (un schluessel = un ordre) → « Neu entscheiden » = un nouveau dossier.
//  Clé concept:v2_ausfuehrung_1218 ; AUS : l'écran n'est pas monté. Aucun import.
// ============================================================

export const ZUSTAND_TEXT = Object.freeze({
  erfolgreich: "Ausgeführt",
  abgelehnt: "Nicht ausgeführt",
  wartet: "Wartet",
  rueckgaengig: "Rückgängig gemacht",
  ohne_wirkung: "Ohne Wirkung",
  offen: "Noch nicht entschieden",
  verworfen: "Verworfen (ohne Wirkung)",
  nicht_gelesen: "nicht gelesen",
});
const AUS_AUFTRAG = Object.freeze({
  ausgefuehrt: "erfolgreich", fehler: "abgelehnt", abgelehnt: "abgelehnt", einspruch: "abgelehnt", verworfen: "abgelehnt",
  vorschlag: "wartet", wartet_ja: "wartet", einspruch_frist: "wartet", faellig: "wartet", rueckgaengig: "rueckgaengig",
});
const GRUND_TEXT = Object.freeze({
  vorschlag: "Vorschlag: nichts geschrieben, bis jemand ihn übernimmt",
  wartet_ja: "Wartet auf dein Ja",
  einspruch_frist: "Läuft selbst nach der Einspruchsfrist",
  faellig: "Wird beim nächsten Öffnen ausgeführt",
  ausgefuehrt: "Vom Ausführer der Vernetzung erledigt",
  fehler: "Beim Ausführen gescheitert",
  abgelehnt: "Mit Nein beantwortet",
  einspruch: "Einspruch eingelegt",
  verworfen: "Vorschlag verworfen",
  rueckgaengig: "Wieder zurückgenommen",
});

/** « 18.12. 21:05 » en heure de Berlin (indépendant du fuseau de l'appareil) ; "" si illisible.
 *  RACCORD I158c (19.12) : `mitJahr` (clé fix:ausfuehrung_anzeige_1219, anzeige1219.js) → « 18.12.2026 21:05 » (TT.MM.JJJJ). */
export function zeitBerlin(iso, mitJahr = false) {
  const d = new Date(iso);
  if (iso == null || Number.isNaN(d.getTime())) return "";
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", ...(mitJahr ? { year: "numeric" } : {}), hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).map((p) => [p.type, p.value]));
  return mitJahr ? `${t.day}.${t.month}.${t.year} ${t.hour}:${t.minute}` : `${t.day}.${t.month}. ${t.hour}:${t.minute}`;
}

/**
 * L'état d'exécution d'un dossier stocké.
 * @returns {{ zustand: string, text: string, grund: string, auftragStatus: string|null }}
 */
export function ausfuehrungsZustand(d) {
  const r = (zustand, grund = "", auftragStatus = null) => ({ zustand, text: ZUSTAND_TEXT[zustand], grund, auftragStatus });
  if (!d || typeof d !== "object") return r("nicht_gelesen");
  if (d.phase === "verworfen") return r("verworfen", d.grund ? String(d.grund) : "");
  if (d.phase !== "entschieden") return r("offen");
  if (d.effekt === "nichts") return r("ohne_wirkung", "Stufe 0: der Zwilling tut hier nichts");
  if (d.effekt === "signal") return r("ohne_wirkung", "Stufe 1: nur ein Hinweis, kein Auftrag");
  const a = d.auftrag;
  if (!a || !AUS_AUFTRAG[a.status]) return r("nicht_gelesen", "Auftrag nicht gelesen");
  return r(AUS_AUFTRAG[a.status], (AUS_AUFTRAG[a.status] === "wartet" && a.darf_entscheiden === false && a.entscheidet) || GRUND_TEXT[a.status] || "", a.status);   // zwilling:ja_nur_zustaendige_1223 : statt « dein Ja » der Satz, wer entscheidet
}

const rueckGeht = (g, a) => !!g && typeof g.rueckgaengig === "function" && (typeof g.rueckGeht !== "function" || g.rueckGeht((a && a.ergebnis) || {}) === true);   // JUMEAU-2 24.12 : wie gesten.js rueckMoeglich (hier ohne Import)

/**
 * Les gestes permis sur un dossier (dans l'ordre d'affichage).
 * @param geste le geste de la Vernetzung (gesten.js gesteVon) ou null
 * @returns {string[]} parmi "ja", "nein", "einspruch", "verwerfen", "rueckgaengig", "neu_entscheiden"
 */
export function erlaubteAktionen(d, geste = null) {
  const z = ausfuehrungsZustand(d);
  const s = z.auftragStatus;
  if (d && d.auftrag && d.auftrag.darf_entscheiden === false && AUS_AUFTRAG[s] === "wartet") return [];
  if (s === "wartet_ja") return ["ja", "nein"];
  if (s === "einspruch_frist") return ["einspruch"];
  if (s === "vorschlag") return ["verwerfen"];
  if (s === "ausgefuehrt") return rueckGeht(geste, d.auftrag) ? ["rueckgaengig"] : [];
  if (z.zustand === "abgelehnt") return ["neu_entscheiden"];
  return [];
}

/**
 * Ce que l'annulation restaure et ce qui demeure (14.4). Ce qui est restauré = le geste de la Vernetzung, défait par son
 * propre `rueckgaengig` ; ce qui demeure, le registre des gestes ne le dit pas aujourd'hui → « nicht gelesen » (rien d'inventé).
 * @returns {{ moeglich: boolean, stelltHer: string, bleibt: string }}
 */
export function rueckgaengigSatz(d, geste = null) {
  const ok = ausfuehrungsZustand(d).auftragStatus === "ausgefuehrt" && rueckGeht(geste, d.auftrag);
  if (!ok) return { moeglich: false, stelltHer: "", bleibt: "" };
  return { moeglich: true, stelltHer: `Nimmt zurück: ${geste.text}`, bleibt: "nicht gelesen" };
}

/** Une ligne du dossier pour l'écran : option choisie, quand (Berlin), état. Aucun nom, aucun montant. */
export function dossierZeile(d, { mitJahr = false } = {}) {   // RACCORD I158c : options de anzeige1219.js ; sans elles, comme avant
  const z = ausfuehrungsZustand(d);
  const o = d && Array.isArray(d.optionen) ? d.optionen.find((x) => x && x.id === d.gewaehlt) : null;
  const fehlend = d && d.diagnose && Array.isArray(d.diagnose.fehlendeLesung) ? d.diagnose.fehlendeLesung : [];
  return {
    id: d && d.id ? String(d.id) : "",
    objekt: d && d.objekt ? String(d.objekt) : "nicht gelesen",
    option: o ? String(o.name || o.id) : (d && d.phase === "entschieden" ? "nicht gelesen" : ""),
    entschiedenAm: d ? zeitBerlin(d.entschieden_am, mitJahr) : "",
    ausgefuehrtAm: d && d.auftrag ? zeitBerlin(d.auftrag.ausgefuehrt_am, mitJahr) : "",
    einspruchBis: d && d.auftrag ? zeitBerlin(d.auftrag.einspruch_bis, mitJahr) : "",
    nichtGelesen: fehlend.map(String),
    ...z,
  };
}

/** Le lien d'un dossier (signal → dossier, R4) : « ?v2dossier=ent-… ». "" si l'id n'est pas un id de dossier. */
export const DOSSIER_PARAM = "v2dossier";
export function dossierAdresse(id) {
  const s = String(id || "");
  return /^ent-[0-9a-f]{16}$/.test(s) ? `?${DOSSIER_PARAM}=${s}` : "";
}
/** L'id de dossier lu dans une adresse (search ou URL complète) ; null s'il n'y en a pas ou s'il est invalide. */
export function dossierAusAdresse(adresse) {
  const m = /[?&]v2dossier=([^&#]*)/.exec(String(adresse || ""));
  if (!m) return null;
  let v; try { v = decodeURIComponent(m[1]); } catch { return null; }
  return /^ent-[0-9a-f]{16}$/.test(v) ? v : null;
}

/**
 * AUDIT §19.3 (18.12, clé concept:v2_audit_19_1218) — les trois questions qu'un autre responsable doit pouvoir poser à un
 * dossier une fois la prestation terminée : « Was hatten wir versprochen? Was haben wir getan? Welche Daten belegen das? ».
 * Tout vient du dossier stocké (R6) et de l'ordre lu par jointure ; ce qui manque est dit « nicht gelesen », rien n'est déduit.
 * @returns {{ versprochen: string, getan: string, belege: string }}
 */
export function dreiFragen(d, messungen = null, { mitJahr = false, messungNichtGelesen = false } = {}) {   // RACCORD I158c : options de anzeige1219.js   // G3 (clé v2audit:g3_messung_1218) : `messungen` = les observations du dossier ; null = sans G3, comme avant
  if (!d || typeof d !== "object") return { versprochen: "nicht gelesen", getan: "nicht gelesen", belege: "nicht gelesen" };
  const m = d.mandat && typeof d.mandat === "object" ? d.mandat : {};
  const ziel = String(m.ziel || "").trim();
  const o = Array.isArray(d.optionen) ? d.optionen.find((x) => x && x.id === d.gewaehlt) : null;
  const versprochen = [ziel ? `Ziel: ${ziel}` : "Ziel: nicht gelesen", o ? `gewählt: ${o.name || o.id}` : ""].filter(Boolean).join(" · ");
  const z = ausfuehrungsZustand(d);
  const wann = d.auftrag ? zeitBerlin(d.auftrag.ausgefuehrt_am, mitJahr) : "";
  let getan = z.zustand === "erfolgreich" && wann ? `${z.text} am ${wann}` : z.text;
  if (messungNichtGelesen && ["erfolgreich", "ohne_wirkung"].includes(z.zustand)) getan += " · Ergebnis nicht gelesen";   // lecture des mesures en échec
  else if (Array.isArray(messungen) && ["erfolgreich", "ohne_wirkung"].includes(z.zustand)) {   // G3 : le résultat mesuré, la dernière observation
    const m = messungen[messungen.length - 1];
    getan += m ? ` · gemessen: ${m.ergebnis} (${m.population}, ${m.referenzzeit}; Quelle: ${m.quelle})` : " · Ergebnis nicht gemessen";
  }
  const q = d.diagnose && typeof d.diagnose.quellen === "object" && d.diagnose.quellen ? d.diagnose.quellen : {};
  const gelesen = Object.keys(q).filter((k) => q[k] === "gelesen").sort();
  const fehlt = Object.keys(q).filter((k) => q[k] !== "gelesen").sort();
  const v = d.diagnose && typeof d.diagnose.versionen === "object" && d.diagnose.versionen ? d.diagnose.versionen : {};
  const belege = !gelesen.length && !fehlt.length ? "nicht gelesen" : [
    gelesen.length ? `gelesen: ${gelesen.map((k) => (v[k] ? `${k} (${v[k]})` : k)).join(", ")}` : "",
    fehlt.length ? `nicht gelesen: ${fehlt.join(", ")}` : "",
  ].filter(Boolean).join(" · ");
  return { versprochen, getan, belege };
}

// ============================================================
//  LOT concept:v2_ausfuehrung_bleibt_1220 (compte 3, 20.12.2026) — concept 14.4 (l. 1045) : « Le dossier garde les effets qui
//  demeurent malgré la correction. » Ajout seulement (clé AUS : rien de ce qui suit n'est appelé). Ce que le dossier garde
//  VRAIMENT après un « Rückgängig » : l'ordre avec ses dates (ausgeführt, rückgängig) et le Verlauf du dossier. Ce que le
//  geste a changé HORS du dossier (un message déjà reçu, une réservation) : le registre des gestes ne le dit pas → « nicht gelesen ».
// ============================================================
const verlaufAnzahl = (d) => (d && Array.isArray(d.verlauf) ? d.verlauf.length : null);

/** Ce qui demeure dans le dossier malgré la correction : liste de phrases (allemand, TT.MM.JJJJ), jamais inventée. */
export function bleibtImDossier(d) {
  if (!d || typeof d !== "object") return ["nicht gelesen"];
  const a = d.auftrag && typeof d.auftrag === "object" ? d.auftrag : null;
  const t = [];
  if (a) {
    const aus = zeitBerlin(a.ausgefuehrt_am, true), rueck = zeitBerlin(a.rueckgaengig_am, true);
    if (aus) t.push(`Auftrag bleibt eingetragen (ausgeführt ${aus})`);
    if (rueck) t.push(`rückgängig ${rueck}`);
  }
  const n = verlaufAnzahl(d);
  t.push(n == null ? "Verlauf nicht gelesen" : `Verlauf: ${n} ${n === 1 ? "Eintrag bleibt" : "Einträge bleiben"}`);
  return t;
}

/** Variante de rueckgaengigSatz (clé concept:v2_ausfuehrung_bleibt_1220) : `bleibt` dit ce que le dossier garde ; l'effet hors dossier reste « nicht gelesen ». */
export function rueckgaengigSatzBleibt(d, geste = null) {
  const r = rueckgaengigSatz(d, geste);
  if (!r.moeglich) return r;
  return { ...r, bleibt: `${bleibtImDossier(d).join(", ")} · Wirkung außerhalb des Dossiers: nicht gelesen` };
}

/** Après la correction : une ligne de plus sur un dossier dont l'ordre est rückgängig gemacht ; sinon "". */
export function bleibtNachKorrektur(d) {
  return ausfuehrungsZustand(d).auftragStatus === "rueckgaengig" ? `${bleibtImDossier(d).join(", ")} · Wirkung außerhalb des Dossiers: nicht gelesen` : "";
}
