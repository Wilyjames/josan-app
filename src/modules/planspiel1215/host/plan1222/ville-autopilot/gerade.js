// ============================================================
//  PLANSPIEL 1222 · K7 — « DER ZWILLING MACHT GERADE » (AU-5.14). PUR. Deux files :
//   · gleich     : annoncé, le délai pour s'opposer court ;
//   · nachweis   : exécuté, la preuve manque → QUI doit la donner (la fonction de l'étape) et la PROCHAINE relance.
//  La relance suit la règle du serveur (netz_motor_ticken ⓕ) : le palier après le dernier fait, N jours ouvrés après l'échéance
//  (chaîne de l'étape si elle existe, sinon le réglage `paliers`). « frühestens » : le moteur peut lisser et sonner plus tard.
//  Une règle non lue est dite, jamais devinée.
// ============================================================
import { obj, arr, txt, ganz, zeitDe, dauerDe, datumDe, tagIso, PALIER_WORT, TAG } from "../motor/_form.js";
import { FUNKTION_TEXT } from "../ablaeufe/worte.js";
import { laufModell } from "../motor/lauf.js";

const NAMEN = ["erinnerung", "vertretung", "leitung", "gf"];
/** Le n-ième jour ouvré après `tag` : lundi à vendredi, sans les jours fériés lus (comme netz_motor_werktage_plus). */
export function plusWerktage(tag, n, feiertage = null) {
  const frei = new Set(arr(feiertage) || []), istWerktag = (d) => d.getUTCDay() >= 1 && d.getUTCDay() <= 5 && !frei.has(d.toISOString().slice(0, 10));
  let t = Date.parse(`${tag}T12:00:00Z`), rest = n; if (!Number.isFinite(t)) return null;
  for (let i = 0; i < 400 && rest > 0; i += 1) { t += TAG; if (istWerktag(new Date(t))) rest -= 1; }
  return new Date(t).toISOString().slice(0, 10);
}
const funktionVon = (V, ablauf, nr) => { const a = (arr(V.ablaeufe) || []).find((x) => obj(x) && x.id === ablauf), s = a && (arr(a.schritte) || []).find((x) => obj(x) && x.nr === nr); return s ? txt(s.funktion_id) || null : null; };

/** La prochaine relance d'un Vorgang ouvert → { text, palier, ab } */
export function naechsteErinnerung(v, V, { heute, steht = false }) {
  const nein = (text) => ({ text, palier: null, ab: null }), frist = txt(v.frist).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(frist)) return nein("keine geplant, der Schritt hat keine Frist");
  const er = (arr(V.aktionen) || []).filter((a) => obj(a) && a.aktion === "erinnern" && a.vorgang_id === v.id && a.simuliert !== true);
  if (er.some((a) => a.zustand === "vorgeschlagen")) return nein("wartet auf ein Ja");
  if (er.some((a) => a.zustand === "wartet")) return nein("steht bevor, die Zeit zum Widersprechen läuft");
  if (er.some((a) => a.zustand === "eingespruch" || a.zustand === "abgelehnt")) return nein("keine mehr, ein Mensch hat widersprochen");
  let palier = er.filter((a) => a.zustand === "ausgefuehrt" || a.zustand === "kein_empfaenger").reduce((m, a) => Math.max(m, ganz(a.palier) || 0), 0) + 1, tage = null;   // garde:null-ok un rappel sans palier ne fait pas monter
  const kette = obj(V.eskalation) ? arr(V.eskalation[`${v.ablauf_id}#${v.nr}`]) : null;
  if (kette) { const n = kette.map((e) => ({ p: NAMEN.indexOf(obj(e) ? e.palier : "") + 1, wt: obj(e) ? ganz(e.nach_werktagen) : null })).find((e) => e.p > 0 && e.p >= palier); if (!n) return nein("keine mehr, alle wurden erinnert"); palier = n.p; tage = n.wt; }
  else { if (palier > 4) return nein("keine mehr, alle wurden erinnert"); const P = obj(V.einstellungen) && obj(V.einstellungen.werte) && obj(V.einstellungen.werte.paliers) ? V.einstellungen.werte.paliers : null; tage = P ? ganz(P[NAMEN[palier - 1]]) : null; }
  if (!tage) return nein("nicht gelesen");
  const echt = obj(V.uhr) && txt(V.uhr.echt_seit) ? tagIso(Date.parse(V.uhr.echt_seit)) : null, ab = plusWerktage(echt && echt > frist ? echt : frist, tage, V.feiertage);
  const wen = PALIER_WORT[palier];
  return { palier, ab, text: steht ? `${wen}, sobald der Motor wieder läuft` : ab <= heute ? `${wen}, frühestens beim nächsten Durchgang` : `${wen}, frühestens am ${datumDe(ab)}` };
}

/** → { gleich: [], nachweis: [] , gelesen } */
export function geradeVon(S, q, { jetzt } = {}) {
  if (!S.spuren) return { gelesen: false, teil: false, gleich: [], nachweis: [] };
  const V = obj(q.netzVerlauf) && !q.netzVerlauf.fehler ? q.netzVerlauf : {}, heute = tagIso(jetzt), l = laufModell(q, { jetzt }), steht = !!(l.letzter && l.letzter.ueberfaellig);
  const gleich = S.spuren.filter((s) => s.art === "wartet").sort((a, b) => (a.bis ?? Infinity) - (b.bis ?? Infinity)).map((s) => ({ id: s.id, name: s.name, was: s.was, text: s.bis == null || s.bis <= jetzt ? (steht ? "startet erst, wenn der Motor wieder läuft" : s.bis == null ? "Startzeit nicht gelesen" : "Frist vorbei, noch nicht ausgeführt") : `startet ab ${zeitDe(s.bis)}, du kannst noch ${dauerDe(s.bis - jetzt)} widersprechen` }));
  const vor = new Map((arr(V.vorgaenge) || []).filter((v) => obj(v) && txt(v.id)).map((v) => [`v:${v.id}`, v])), faelle = new Map();
  for (const s of S.spuren) if (s.art === "getan" && s.ergebnis.offen && vor.has(s.fall) && !faelle.has(s.fall)) faelle.set(s.fall, s);
  const nachweis = [...faelle.values()].map((s) => { const v = vor.get(s.fall), f = funktionVon(V, v.ablauf_id, v.nr); return { id: s.id, name: s.name, schritt: ganz(v.nr) ? `Schritt ${v.nr}` : null, frist: txt(v.frist) ? datumDe(v.frist) : null, von: (f && FUNKTION_TEXT[f]) || "nicht gelesen", erinnerung: naechsteErinnerung(v, V, { heute, steht }).text }; });
  return { gelesen: true, teil: S.nichtGelesen.length > 0, gleich, nachweis };
}
