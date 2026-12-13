// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 201 (concept M4.5 « six gestes sur chaque écran ») : l'aperçu d'impact
//  n'était posé que sur ~6 formulaires (IMPAKT_FORMULARE, étape 5b + raccordement 7). Trois de plus, sous la clé
//  zwilling:impakt_mehr_1213 :
//   · Unterkunft · « N zuweisen » (Bedarf) — qui reçoit un lit, si la maison en a assez, ce qui se ferme dans la file ;
//   · Fahrgemeinschaft · « Speichern » (Fahrt bearbeiten) — places contre équipage, qui est prévenu, véhicule ;
//   · Schicht-Detail · Einweisung (Pflicht / Status) — la Schicht devient-elle rouge, combien d'heures en jeu.
//  Même forme que etape5/impakt.js (ImpaktVorschau les rend tels quels). PUR : rien n'est écrit, rien n'est publié.
//  Aucun montant, aucune donnée de santé. Une heure inconnue reste inconnue (null).
//  Präsenz feststellen reste hors portée ici (le geste mène à la paie : à décider avec Z1).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { nachEffekt, stundenImSpiel } from "../etape5/gesten.js";
import { schichtStunden, nachWirkung } from "../etape5/impakt.js";

export const IMPAKT_MEHR_SCHALTER = "zwilling:impakt_mehr_1213";
export function impaktMehrAn() {
  try { return schalterAn(IMPAKT_MEHR_SCHALTER) === true; } catch { return false; }
}
export const IMPAKT_MEHR_GESTEN = Object.freeze(["bett_zuweisen", "fahrt_aendern", "einweisung"]);

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const profilW = (p, was) => ({ profil: p, label: DROLE_LABEL[p] || p, was });
const kurz = (e) => ({ id: e.id, regel: e.regel, text: e.text, schwere: e.schwere, stunden: stundenImSpiel(e), ziel: e.ziel, profile: null });
const gemessen = (l) => liste(l).filter((e) => e && !e.nichtGemessen && e.id != null);
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const anzahl = (x) => { if (x == null || txt(x) === "") return null; const n = Number(x); return Number.isFinite(n) && n >= 0 ? Math.trunc(n) : null; };   // inconnu ≠ zéro

/** Unterkunft · Bedarf « N zuweisen ». `haus` : { name, freiMin } ; `personen` : [{ name, baustelle?, von?, bis? }]. */
export function bettZuweisenImpakt({ haus, personen = [], baustelle = "", faelle = [] } = {}) {
  const ps = liste(personen).filter((p) => p && txt(p.name));
  if (!haus || !ps.length) return null;
  const n = ps.length;
  const frei = anzahl(haus.freiMin);
  const fehlen = frei == null ? null : Math.max(0, n - frei);
  const bs = txt(baustelle) || txt(ps[0].baustelle);
  const schliesst = nachEffekt(gemessen(faelle).filter((e) => e.regel === "unterkunft_fehlt"
    && ps.some((p) => txt(e.text).toLowerCase().includes(txt(p.name).toLowerCase()) || (bs && gleich(e.baustelle, bs) && !e.name)))).map(kurz).slice(0, 6);
  const optionen = nachWirkung([
    { key: "zuweisen", label: `Zuweisen — ${txt(haus.name) || "Unterkunft"}`, offeneStunden: 0, rot: fehlen ? 1 : 0,
      punkte: [{ art: "ok", text: n === 1 ? "Person bekommt ein Bett" : "Personen bekommen ein Bett", zahl: n },
        fehlen ? { art: "rot", text: fehlen === 1 ? "Bett fehlt im Haus für den Zeitraum" : "Betten fehlen im Haus für den Zeitraum", zahl: fehlen }
          : frei == null ? { art: "info", text: "Freie Betten im Zeitraum nicht bekannt" } : { art: "ok", text: "Das Haus hat genug freie Betten" },
        { art: "info", text: "Treffpunkt der Fahrgemeinschaft ab der Unterkunft prüfen" }],
      betroffen: [profilW("fahrgemeinschaft", "Treffpunkt ab Unterkunft"), profilW("einsatzleiter", "Anreise zur Schicht")] },
    { key: "offen", label: "Nicht zuweisen", offeneStunden: 0, rot: 1,
      punkte: [{ art: "rot", text: n === 1 ? "Person bleibt ohne Bett" : "Personen bleiben ohne Bett", zahl: n }],
      betroffen: [profilW("unterkunft", "Bedarf bleibt offen"), profilW("einsatzleiter", "Schicht ohne Bett")] },
  ]);
  return { geste: "bett_zuweisen", titel: "Was diese Zuweisung bewirkt", schichten: 0, stunden: null, stundenBekannt: 0,
    baustellen: bs ? [bs] : [], optionen, oeffnet: [], schliesst, rot: fehlen ? 1 : 0, beruehrt: [] };
}

/** Fahrgemeinschaft · Fahrt bearbeiten « Speichern ». `fahrt` : la Fahrt d'hier ; `neu` : le formulaire. */
export function fahrtAendernImpakt({ fahrt, neu, faelle = [] } = {}) {
  if (!fahrt || !neu) return null;
  const crew = [fahrt.fahrer, ...liste(fahrt.mitfahrer)].filter((p) => p && txt(p.name));
  const mit = liste(fahrt.mitfahrer).filter((p) => p && txt(p.name)).length;
  const plaetze = anzahl(neu.plaetze);
  const zuWenig = plaetze != null && plaetze > 0 && plaetze < crew.length ? crew.length - plaetze : 0;
  const zeit = txt(neu.abfahrtZeit) !== txt(fahrt.abfahrtZeit);
  const ort = txt(neu.abfahrtOrt) !== txt(fahrt.abfahrtOrt);
  const fz = txt(neu.fahrzeugId) !== txt(fahrt.fahrzeugId);
  const punkte = [];
  if (zeit || ort) punkte.push({ art: "info", text: `${[zeit ? "Abfahrt" : "", ort ? "Abfahrtsort" : ""].filter(Boolean).join(" und ")} ändert sich — die Mitfahrer erfahren es`, zahl: mit || null });
  if (fz) punkte.push({ art: "info", text: txt(neu.fahrzeugId) === "privat" ? "Privatauto statt Firmenfahrzeug — Kraftstoff-Regel prüfen" : "Anderes Fahrzeug — Fahrzeugplan prüfen" });
  if (zuWenig) punkte.push({ art: "rot", text: zuWenig === 1 ? "Platz fehlt für die Besatzung" : "Plätze fehlen für die Besatzung", zahl: zuWenig });
  if (!punkte.length) punkte.push({ art: "ok", text: "Keine Änderung für die Besatzung" });
  const beruehrt = nachEffekt(gemessen(faelle).filter((e) => e.regel === "fahrt_nach_planaenderung"
    && gleich(e.baustelle, fahrt.baustelle) && (!e.tag || txt(e.tag) === txt(fahrt.datum)))).map(kurz).slice(0, 6);
  const optionen = nachWirkung([
    { key: "speichern", label: "Speichern", offeneStunden: 0, rot: zuWenig ? 1 : 0, punkte,
      betroffen: [...(zeit || ort ? [profilW("fahrgemeinschaft", "Mitfahrer informieren")] : []), ...(fz ? [profilW("fuhrpark", "Fahrzeug der Fahrt"), profilW("kraftstoff", "Tankgeld der Fahrt")] : [])] },
    { key: "abbrechen", label: "Abbrechen — Fahrt bleibt", offeneStunden: 0, rot: 0, punkte: [{ art: "ok", text: "Die Fahrt bleibt, wie sie ist" }], betroffen: [] },
  ]);
  return { geste: "fahrt_aendern", titel: "Was diese Änderung der Fahrt bewirkt", schichten: 0, stunden: null, stundenBekannt: 0,
    baustellen: txt(fahrt.baustelle) ? [txt(fahrt.baustelle)] : [], optionen, oeffnet: [], schliesst: [], rot: zuWenig ? 1 : 0, beruehrt };
}

/** Schicht-Detail · Einweisung. `einweisung` : { pflicht, status } ; `schicht` : { baustelle, datum, von, bis, personen? }. */
export function einweisungImpakt({ einweisung, schicht, faelle = [] } = {}) {
  if (!schicht) return null;
  const e = einweisung || {};
  const erhalten = e.status === "nachweis_erhalten";
  const h = schichtStunden(schicht);
  const personen = anzahl(schicht.personen);
  const beruehrt = nachEffekt(gemessen(faelle).filter((f) => f.regel === "einweisung_fehlt"
    && gleich(f.baustelle, schicht.baustelle) && (!f.tag || txt(f.tag) === txt(schicht.datum)))).map(kurz).slice(0, 6);
  const optionen = nachWirkung([
    { key: "pflicht", label: e.pflicht ? "Pflicht bleibt" : "Einweisung zur Pflicht machen", offeneStunden: erhalten ? 0 : h, rot: erhalten ? 0 : 1,
      punkte: [erhalten ? { art: "ok", text: "Nachweis liegt vor — die Schicht bleibt frei" }
        : { art: "rot", text: "Ohne Nachweis wird die Schicht rot (Person eingewiesen)", zahl: personen }],
      betroffen: erhalten ? [] : [profilW("qm", "Einweisung festhalten"), profilW("einsatzleiter", "Schicht absichern")] },
    { key: "keine", label: e.pflicht ? "Pflicht aufheben" : "Keine Pflicht", offeneStunden: 0, rot: 0,
      punkte: [{ art: "info", text: "Keine Bedingung „eingewiesen“ für diese Schicht" }, ...(beruehrt.length ? [{ art: "ok", text: "offener Punkt „Einweisung fehlt“ kann sich schließen", zahl: beruehrt.length }] : [])],
      betroffen: [profilW("qm", "Entscheidung dokumentieren")] },
  ]);
  return { geste: "einweisung", titel: "Was die Einweisungs-Pflicht bewirkt", schichten: 1, stunden: h, stundenBekannt: h == null ? 0 : 1,
    baustellen: txt(schicht.baustelle) ? [txt(schicht.baustelle)] : [], optionen, oeffnet: [], schliesst: [], rot: 0, beruehrt };
}

/** Le dispatch, pour ImpaktVorschau. */
export function impaktMehr(geste, daten = {}, faelle = []) {
  if (geste === "bett_zuweisen") return bettZuweisenImpakt({ ...daten, faelle });
  if (geste === "fahrt_aendern") return fahrtAendernImpakt({ ...daten, faelle });
  if (geste === "einweisung") return einweisungImpakt({ ...daten, faelle });
  return null;
}
