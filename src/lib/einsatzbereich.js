// ============================================================
//  28.10.2026 · EXT-15 · BÜRO-PERSONAL — EIN REGISTER, EIN FELD.
//
//  Inhaber 28.10 : « on doit pouvoir dire que tel mitarbeiter est de la
//  disposition (büro) et tel mitarbeiter travaille au chantier … créer un
//  Mitarbeiter-Stammdaten uniquement pour les mitarbeiter qui travaillent au
//  bureau. Ils n'ont pas nécessairement besoin de compte dans l'app … mais tout
//  le Lohn du personnel du bureau doit être abgerechnet dans l'app. »
//
//  ENTSCHEID 1 (Koordinator, Vollmacht des Inhabers) : KEIN zweites Register.
//  Die Büro-Leute sind Fichen in `app:stammdaten.mitarbeiter`, wie alle ; ein
//  Feld `einsatzbereich` im Blob sagt « baustelle » | « buero ». Fehlt es, gilt
//  « baustelle » — genau wie heute. Keine Migration : der Blob behält
//  unbekannte Felder (stammdatenTabellen → `weitere`), die Feldprojektion
//  ordnet sie der Gruppe « mitarbeiter » zu — also der bestehenden
//  Stammdaten-Tür (`mitarbeiter.write`, Entscheid 6).
//  DATEV-PNr. (EXT-06b), Lohn-Konditionen (`maId`), Austritt-Register und
//  MA-Projektion bleiben dadurch EINE Quelle.
//
//  ENTSCHEID 3 : Büro-Personal erscheint in keinem Baustellen-Ablauf. Die
//  Auswahl-Listen gehen durch `baustellenPersonal` ; was schon geplant oder
//  erfasst ist, bleibt unangetastet und sichtbar (wir filtern Auswahl, nicht
//  Fakten).
//
//  ENTSCHEID 5 : die Umstellung ist eine Geste mit Verlauf
//  (`einsatzbereich_geaendert`) und wirkt « ab » einem Tag ; sie wird
//  abgewiesen, wenn ein geschlossener Lohnmonat (Baustelle oder Büro) in ihre
//  Wirkung fiele — wie eine Kondition (`konditionGeschlossenerMonat`).
//
//  Dieses Modul ist REIN : es rechnet und urteilt, die Schirme schreiben.
// ============================================================
import { clean, gleicherName } from "./format.js";
import { heuteIso } from "./dates.js";
import { datevPnrSpeichern } from "./datevPersonalnr.js";
import { tt } from "../i18n.js";

export const EINSATZBEREICHE = Object.freeze(["baustelle", "buero"]);
export const EINSATZBEREICH_LABEL = Object.freeze({ baustelle: "Baustelle", buero: "Büro" });
export const EINSATZBEREICH_AKTION = "einsatzbereich_geaendert";

/** Der Einsatzbereich einer Fiche — fehlt oder unbekannt = « baustelle ». */
export const einsatzbereich = (ma) => (ma && ma.einsatzbereich === "buero" ? "buero" : "baustelle");
export const istBuero = (ma) => einsatzbereich(ma) === "buero";

// Die gefilterte Liste behält ihre IDENTITÄT, solange die Eingabe dieselbe ist :
// Schirme hängen useMemo/useEffect an `mitarbeiter` — eine neue Liste bei jedem
// Rendern würde dort Rechnungen (und Abrufe) neu anstoßen. Ohne Büro-Fiche
// kommt die Eingabe selbst zurück : heute ändert sich nichts.
const CACHE = new WeakMap();
/** Die Fichen für Baustellen-Abläufe (Wochenplan, Dispo, Heute, LN,
 *  Kraftstoff, Fahrgemeinschaft, Unterkunft, Baustellen-Lohn). */
export function baustellenPersonal(liste) {
  if (!Array.isArray(liste)) return liste;
  if (!liste.some(istBuero)) return liste;
  let r = CACHE.get(liste);
  if (!r) { r = liste.filter((m) => !istBuero(m)); CACHE.set(liste, r); }
  return r;
}
/** Nur das Büro-Personal. */
export const bueroPersonal = (liste) => (Array.isArray(liste) ? liste.filter(istBuero) : []);

/** Trägt dieser NAME eine Büro-Fiche ? (Baustellen-Abläufe kennen oft nur den Namen.) */
export function istBueroName(sd, name) {
  const n = clean(name);
  if (!n) return false;
  const m = ((sd && sd.mitarbeiter) || []).find((x) => x && gleicherName(x.name, n));
  return !!m && istBuero(m);
}

const istTag = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""))
  && !isNaN(new Date(String(v) + "T12:00:00"));

// ------------------------------------------------------------
//  ANLEGEN / BEARBEITEN — die Fiche des Büro-Personals.
// ------------------------------------------------------------
/** Prüft die Fiche-Felder. `null` = in Ordnung, sonst der Satz.
 *  `felder` : { name, eintritt, austritt, datevPersonalnr, urlaubTage }. */
export function bueroFicheFehler(sd, maId, felder = {}) {
  if (!clean(felder.name)) return tt("Name ist Pflicht");
  if (felder.eintritt && !istTag(felder.eintritt)) return tt("Eintritt: kein gültiges Datum");
  if (felder.austritt && !istTag(felder.austritt)) return tt("Austritt: kein gültiges Datum");
  if (felder.eintritt && felder.austritt && felder.austritt < felder.eintritt)
    return tt("Austritt liegt vor dem Eintritt");
  if (felder.urlaubTage != null && felder.urlaubTage !== "") {
    const u = Number(String(felder.urlaubTage).replace(",", "."));
    if (!Number.isFinite(u) || u < 0 || u > 60) return tt("Urlaubsanspruch: 0–60 Tage");
  }
  const p = datevPnrSpeichern(sd, maId, felder.datevPersonalnr);   // gleiches Feld, gleiche Prüfung wie EXT-06b
  if (!p.ok) return p.hinweis;
  return null;
}

/** Was die Fiche aus den Feldern übernimmt (leere Felder werden nicht erfunden). */
export function bueroFicheFelder(felder = {}) {
  const f = { name: clean(felder.name) };
  for (const k of ["eintritt", "austritt"]) f[k] = istTag(felder[k]) ? String(felder[k]) : "";
  f.datevPersonalnr = String(felder.datevPersonalnr ?? "").trim();
  const u = felder.urlaubTage == null || felder.urlaubTage === "" ? null : Number(String(felder.urlaubTage).replace(",", "."));
  if (u != null && Number.isFinite(u)) f.urlaubTage = u;
  return f;
}

/** Eine neue Büro-Fiche — ohne Konto (kein `email`, kein `pin`) : ein Konto
 *  bleibt über den bestehenden Weg (Einladen) optional. */
export function bueroFicheNeu(id, felder = {}, ab = heuteIso()) {
  return { id, ...bueroFicheFelder(felder), start: "", tel: "",
    einsatzbereich: "buero", einsatzbereichAb: istTag(ab) ? ab : heuteIso() };
}

/** Die Mutation, die eine neue Fiche anhängt (rejouierbar : dieselbe id kommt nie zweimal). */
export const ficheAnhaengen = (fiche) => (fr) => {
  const liste = (fr && fr.mitarbeiter) || [];
  if (liste.some((x) => x && x.id === fiche.id)) return fr;
  return { ...fr, mitarbeiter: [...liste, fiche] };
};

/** Die Mutation, die Felder einer Fiche setzt. */
export const ficheAendern = (id, patch) => (fr) => ({ ...fr,
  mitarbeiter: ((fr && fr.mitarbeiter) || []).map((x) => (x && x.id === id ? { ...x, ...patch } : x)) });

// ------------------------------------------------------------
//  UMSTELLEN Baustelle ↔ Büro (Entscheid 5).
// ------------------------------------------------------------
/** Der geschlossene Monat, den eine Umstellung ab `ab` änderte, oder "".
 *  `geschlossene` : « YYYY-MM » — Baustelle (Monatsabschluss) UND Büro. */
export function einsatzbereichGesperrt(ab, geschlossene = []) {
  const m = String(ab || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m)) return "";
  return [...(geschlossene || [])].map((x) => clean(x)).filter((x) => /^\d{4}-\d{2}$/.test(x) && x >= m).sort()[0] || "";
}

export const EINSATZBEREICH_GESPERRT_TEXT =
  "Der Lohnmonat {monat} ist geschlossen — die Umstellung würde ihn nachträglich ändern. Ein späteres „ab“ wählen oder den Monat wieder öffnen.";

/** Urteil + Mutation einer Umstellung. Rend
 *  `{ ok:true, mutation, vorher, nachher, ab, name }` oder `{ ok:false, fehler }`. */
export function einsatzbereichUmstellen(sd, maId, ziel, { ab = heuteIso(), geschlossene = [] } = {}) {
  if (!EINSATZBEREICHE.includes(ziel)) return { ok: false, fehler: tt("Einsatzbereich unbekannt") };
  const ma = ((sd && sd.mitarbeiter) || []).find((x) => x && x.id === maId);
  if (!ma) return { ok: false, fehler: tt("Mitarbeiter nicht gefunden") };
  const vorher = einsatzbereich(ma);
  if (vorher === ziel) return { ok: false, fehler: "", nichts: true };
  if (!istTag(ab)) return { ok: false, fehler: tt("„ab“: kein gültiges Datum") };
  const zu = einsatzbereichGesperrt(ab, geschlossene);
  if (zu) return { ok: false, fehler: tt(EINSATZBEREICH_GESPERRT_TEXT).replace("{monat}", zu), monat: zu };
  return { ok: true, vorher, nachher: ziel, ab, name: ma.name || "",
    mutation: ficheAendern(maId, { einsatzbereich: ziel, einsatzbereichAb: ab }) };
}

/** Der Verlauf-Eintrag einer Umstellung (für `logEreignis`). */
export const einsatzbereichEreignis = (maId, u) => ({ domaene: "stammdaten", aktion: EINSATZBEREICH_AKTION,
  ref: maId, vorher: u.vorher, nachher: u.nachher, details: { name: u.name, ab: u.ab } });

// ------------------------------------------------------------
//  Entscheid 4 : wer Büro-Stunden hat, aber als Baustelle geführt wird.
// ------------------------------------------------------------
/** Die Baustellen-Fichen mit lebenden Büro-Einträgen (`state:buero`) — sie
 *  bekommen den Hinweis « als Büro-Personal führen? ». Keine Umstellung hier. */
export function bueroHinweisKandidaten(sd, eintraege = []) {
  const ids = new Set((eintraege || []).filter((e) => e && !e.geloescht && e.maId).map((e) => e.maId));
  return ((sd && sd.mitarbeiter) || []).filter((m) => m && ids.has(m.id) && !istBuero(m));
}
