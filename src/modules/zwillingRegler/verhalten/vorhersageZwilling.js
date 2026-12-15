// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — DIAGNOSE · « VORHERSAGE GEGEN IST » (concept ch. 6). Clé zwilling:modul_verhalten_1213.
//  Logique PURE, aucune lecture, aucune écriture, AUCUN montant (des heures de plan seulement).
//
//  LA VORHERSAGE D'UNE SEMAINE = la règle de Monat/Quartal (periodeZwilling.js) restreinte à la semaine : les heures
//  nettes des Schichten passées au statut posé + celles encore au plan jusqu'au dimanche (statut vide, non storniert).
//  Elle n'a de valeur que FIGÉE : le geste « Vorhersage festhalten » (Diagnose, un clic) la dépose datée, par semaine,
//  dans state:zwilling-vorhersage (vorhersageRepository.js) ; la première de la semaine gagne, elle ne se réécrit jamais.
//  L'IST d'une semaine close = les heures des Schichten au statut posé (Erfolgreich, Ausfallschicht…, Problem). Une
//  Schicht passée SANS statut n'est ni faite ni perdue : l'Ist est alors « unvollständig », l'écart n'est pas dit.
// ============================================================
import { datierteSchichten } from "./periodeZwilling.js"; import { vorhersageWas, vorhersageZahl } from "../../../lib/hotfixChiffresZwilling1215.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-08 ; Z-11 ; AUS : « N Schichten », « 1239 », hier)

export const VORHERSAGE_MAX_WOCHEN = 52;
export const ABWEICHUNG_SCHWELLE = 15;   // % : au-delà, la Vorhersage a manqué l'Ist — dit en orange
const GELAUFEN = new Set(["Erfolgreich", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Problem"]);
const h1 = (min) => Math.round((+min || 0) / 6) / 10;
const zahl = (n) => vorhersageZahl(String(n).replace(".", ","), n);   // Z-11 hotfix:chiffres_zwilling_1215 : « 1.239 » (AUS : « 1239 »)
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
export const tagPlus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const montagVon = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const kurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

/** Les Schichten (non storniert) de la semaine qui commence `montag`. */
function derWoche(weeks, montag) {
  const bis = tagPlus(montag, 6);
  return datierteSchichten(weeks).filter((e) => e.datum >= montag && e.datum <= bis && e.status !== "Storniert");
}

/** La Vorhersage de la semaine `montag`, vue le jour `heute`. → { montag, minuten, stunden, schichten, gemessen, geplant, ohne } */
export function wochenVorhersage(weeks, montag, heute) {
  let gemessen = 0, geplant = 0, ohne = 0, n = 0;
  for (const e of derWoche(weeks, montag)) {
    n++;
    if (e.datum < heute) { if (GELAUFEN.has(e.status)) gemessen += e.net; else ohne++; }
    else geplant += e.net;
  }
  return { montag, minuten: gemessen + geplant, stunden: h1(gemessen + geplant), schichten: n, gemessen: h1(gemessen), geplant: h1(geplant), ohne };
}

/** L'Ist d'une semaine close. → { montag, stunden, schichten, ohne } (ohne > 0 : unvollständig) */
export function wochenIst(weeks, montag) {
  let ist = 0, ohne = 0, n = 0;
  for (const e of derWoche(weeks, montag)) { n++; if (GELAUFEN.has(e.status)) ist += e.net; else ohne++; }
  return { montag, stunden: h1(ist), schichten: n, ohne };
}

/** La liste lue (forme tolérante) → [{ montag, stunden, schichten, am, wer }] triée, bornée. */
export function vorhersagenLesen(v) {
  const l = v && typeof v === "object" && Array.isArray(v.wochen) ? v.wochen : Array.isArray(v) ? v : [];
  return l.filter((x) => x && isoOk(x.montag) && Number.isFinite(+x.stunden)).sort((a, b) => b.montag.localeCompare(a.montag)).slice(0, VORHERSAGE_MAX_WOCHEN);
}

/** Ajoute les Vorhersagen des semaines pas encore figées (la première gagne). → { liste, neu:[…] } | { refus } */
export function vorhersagenEintragen(liste, eintraege = [], { jetzt, wer = null } = {}) {
  const alt = vorhersagenLesen(liste);
  const schon = new Set(alt.map((x) => x.montag));
  const neu = (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && isoOk(e.montag) && !schon.has(e.montag) && e.schichten > 0)
    .map((e) => ({ montag: e.montag, stunden: e.stunden, schichten: e.schichten, am: jetzt || new Date().toISOString(), wer: wer || null }));
  if (!neu.length) return { refus: { code: "schon_festgehalten", text: "Die Vorhersage dieser Wochen ist schon festgehalten — sie wird nie überschrieben." } };
  return { liste: vorhersagenLesen([...alt, ...neu]), neu };
}

/** Ce que le geste figerait aujourd'hui : la semaine qui court et la suivante, si le plan en porte et rien n'est figé. */
export function festzuhalten({ vorhersagen = [], weeks = [], heute }) {
  const m = montagVon(heute);
  const schon = new Set(vorhersagenLesen(vorhersagen).map((x) => x.montag));
  return [m, tagPlus(m, 7)].filter((mo) => !schon.has(mo)).map((mo) => wochenVorhersage(weeks, mo, heute)).filter((v) => v.schichten > 0);
}

/**
 * Le Befund « Vorhersage gegen Ist ».
 * @param vorhersagen  la liste lue de state:zwilling-vorhersage, ou null (non lue)
 * @param weeks        le plan lu (semaines passées et à venir), ou null (non lu)
 * @param festhalten   (eintraege) => Promise : le geste (absent : pas de bouton)
 */
export function vorhersageIstBefund({ vorhersagen = null, weeks = null, heute, festhalten = null } = {}) {
  if (vorhersagen === null || weeks === null) {
    return { titel: "Vorhersage gegen Ist: nicht gemessen", ruhig: true, ruhigText: "Vorhersage gegen Ist: nicht gemessen", ruhigSub: vorhersagen === null ? "Die gespeicherten Vorhersagen sind gerade nicht gelesen." : "Der Plan ist gerade nicht gelesen.", zahlen: [], zeilen: [] };
  }
  const liste = vorhersagenLesen(vorhersagen);
  const zeilen = [];
  const abw = [];
  let unvollstaendig = 0;
  for (const v of liste) {
    const sonntag = tagPlus(v.montag, 6);
    if (sonntag >= heute) {
      zeilen.push({ key: `l|${v.montag}`, tag: `ab ${kurz(v.montag)}`, klein: "läuft", wer: `${zahl(v.stunden)} Std. vorhergesagt`, was: `${v.schichten} Schichten`, grund: "Festgehalten — der Vergleich folgt nach dem Sonntag", warum: [`Festgehalten am ${kurz(String(v.am || "").slice(0, 10) || v.montag)}${v.wer ? ` von ${v.wer}` : ""}.`], ton: "info" });
      continue;
    }
    const ist = wochenIst(weeks, v.montag);
    if (!ist.schichten) {
      zeilen.push({ key: `n|${v.montag}`, tag: `ab ${kurz(v.montag)}`, klein: "nicht gemessen", wer: `${zahl(v.stunden)} Std. vorhergesagt`, was: "", grund: "Die Woche liegt nicht mehr im gelesenen Plan — kein Ist", ton: "info" });
      continue;
    }
    if (ist.ohne) {
      unvollstaendig++;
      zeilen.push({ key: `u|${v.montag}`, tag: `ab ${kurz(v.montag)}`, klein: "Ist unvollständig", wer: `${zahl(v.stunden)} Std. vorhergesagt · ${zahl(ist.stunden)} Std. Ist`, was: "", grund: `${ist.ohne} ${ist.ohne === 1 ? "Schicht" : "Schichten"} ohne Status — die Abweichung wird erst danach gemessen`, warum: ["Gemessen zählt nur eine Schicht mit gesetztem Status (Erfolgreich, Ausfallschicht, Problem)."], ton: "orange" });
      continue;
    }
    const pz = v.stunden > 0 ? Math.round(((ist.stunden - v.stunden) / v.stunden) * 100) : null;
    if (pz != null) abw.push(Math.abs(pz));
    const daneben = pz != null && Math.abs(pz) >= ABWEICHUNG_SCHWELLE;
    zeilen.push({ key: `v|${v.montag}`, tag: `ab ${kurz(v.montag)}`, klein: pz == null ? "—" : `${pz > 0 ? "+" : pz < 0 ? "−" : "±"}${Math.abs(pz)}\u00a0%`, wer: `${zahl(v.stunden)} Std. vorhergesagt · ${zahl(ist.stunden)} Std. Ist`, was: "",
      grund: daneben ? `Die Vorhersage lag ${Math.abs(pz)}\u00a0% ${pz > 0 ? "unter" : "über"} dem Ist` : "Vorhersage und Ist stimmen überein (unter 15\u00a0% Abweichung)",
      warum: [`Vorhersage festgehalten am ${kurz(String(v.am || "").slice(0, 10) || v.montag)}${v.wer ? ` von ${v.wer}` : ""}: Plan und Status der Woche zu diesem Zeitpunkt.`, `Ist: ${ist.schichten} Schichten mit Status, nach der Woche gemessen.`], ton: daneben ? "orange" : "ok" });
  }
  const offen = festzuhalten({ vorhersagen: liste, weeks, heute });
  for (const v of offen) zeilen.push({ key: `f|${v.montag}`, tag: `ab ${kurz(v.montag)}`, klein: "nicht festgehalten", wer: `${zahl(v.stunden)} Std. vorhergesagt`, was: vorhersageWas(`${v.schichten} Schichten`, v), grund: "Noch nicht gespeichert — ohne Festhalten gibt es später keinen Vergleich", ton: "info" });
  const verglichen = abw.length;
  const mittel = verglichen ? Math.round(abw.reduce((s, x) => s + x, 0) / verglichen) : null;
  const daneben = zeilen.filter((z) => z.key.startsWith("v|") && z.ton === "orange").length;
  return {
    titel: verglichen ? `${verglichen} ${verglichen === 1 ? "Woche" : "Wochen"} verglichen — im Mittel ${mittel}\u00a0% Abweichung` : liste.length ? "Vorhersage festgehalten — noch keine Woche abgeschlossen" : "Noch keine Vorhersage gespeichert",
    sub: "Die Vorhersage einer Woche (Stunden aus Plan und Status) wird mit einem Klick festgehalten und nach dem Sonntag gegen das gemessene Ist gelegt. Stunden, keine Beträge.",
    ruhig: !zeilen.length,
    ruhigText: "Vorhersage gegen Ist: keine Woche im Plan",
    ruhigSub: "Sobald Schichten geplant sind, kann ihre Vorhersage festgehalten werden.",
    zahlen: [
      { n: verglichen, text: "Wochen verglichen", ton: verglichen ? "info" : "ok" },
      { n: mittel == null ? "—" : `${mittel}\u00a0%`, text: "mittlere Abweichung", ton: mittel == null ? "info" : mittel >= ABWEICHUNG_SCHWELLE ? "orange" : "ok" },
      { n: daneben + unvollstaendig, text: "daneben / offen", ton: daneben + unvollstaendig ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Vorhersage und Ist je Woche",
    aktion: offen.length && typeof festhalten === "function" ? { text: offen.length === 1 ? "Vorhersage festhalten" : `${offen.length} Vorhersagen festhalten`, anker: "zwilling.vorhersage-festhalten", los: () => festhalten(offen) } : null,
    verglichen,
  };
}
