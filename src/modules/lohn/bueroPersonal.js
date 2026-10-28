// ============================================================
//  28.10.2026 · EXT-15 · DIE FICHE DES BÜRO-PERSONALS (Entscheid 2).
//
//  Name, Eintritt, Austritt, DATEV-PNr. (gleiches Feld, gleiche Prüfung wie
//  EXT-06b), Urlaubsanspruch — in DERSELBEN Fiche von `app:stammdaten`, mit
//  `einsatzbereich: "buero"`. Kein Konto : weder `email` noch `pin` ; ein
//  Konto bleibt über den bestehenden Weg (Einladen) optional.
//  Rein : prüft und baut Mutationen ; der Schirm schreibt.
//  Getrennt von `lib/einsatzbereich.js`, damit der Filter der Baustellen-
//  Abläufe keine Lohn-Module nachzieht (keine Import-Kreise).
// ============================================================
import { clean } from "../../lib/format.js";
import { heuteIso } from "../../lib/dates.js";
import { istTag } from "../../lib/einsatzbereich.js";
import { datevPnrSpeichern } from "../../lib/datevPersonalnr.js";
import { tt } from "../../i18n.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { MITARBEITER_WRITE_SERVER, darfSchreiben } from "../../lib/roles.js";
import { darfLohnsaetze } from "../../lib/lohnsaetze.js";
import { logEreignis } from "../../lib/verlauf.js";
import { einsatzbereichUmstellen, einsatzbereichEreignis, ficheAendern, istBuero as istBueroFiche } from "../../lib/einsatzbereich.js";
export { ficheAendern };
import { geschlosseneMonate } from "../abschluss/logic.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { bueroRepository } from "./buero.js";
import { lohnRepository } from "./repository.js";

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


// ------------------------------------------------------------
//  RECHTE (Entscheid 2 + 6) — keine neue Rechte-Zeile, kein neuer Schlüssel.
// ------------------------------------------------------------
/** Wer den Schirm « Büro-Personal » SIEHT — Entscheid 2, wörtlich : die Rollen
 *  mit Lohn- oder Verwaltungs-Stammdatenrecht. Ein MA-Konto nie. */
export const BUERO_PERSONAL_ROLLEN = Object.freeze(["master", "chefin", "lohn", "verwaltung"]);
export const siehtBueroPersonal = (drole) => BUERO_PERSONAL_ROLLEN.includes(String(drole || ""));

// Die FICHE — zwei Türen, EINE Regel, dieselbe wie am Server (Feldprojektion
// app:stammdaten, 20261028020400 + 20261030150000) :
//   · `mitarbeiter.write` (Stammdaten-Tür) — jede Fiche, wie bisher ;
//   · `lohn.write` (ordre Wilfrid 28.10 « oui, même au lohn ») — eine Fiche
//     ANLEGEN, die als Büro entsteht ; eine Fiche ÄNDERN, die schon Büro ist ;
//     den Einsatzbereich JEDER Fiche umstellen — sonst nichts an Baustellen-Fiches.
export const ficheRechtVoll = (drole) => !!drole && drole !== "mitarbeiter"
  && rechtOderStandard("mitarbeiter.write", drole, MITARBEITER_WRITE_SERVER);
export const LOHN_WRITE_STANDARD = Object.freeze(["master", "chefin", "lohn"]);   // seed 20260718990000 : lohn.write
export const ficheRechtLohn = (drole) => !!drole && drole !== "mitarbeiter"
  && rechtOderStandard("lohn.write", drole, LOHN_WRITE_STANDARD);

/** Darf dieser Profil eine Büro-Fiche anlegen ? */
export const darfBueroAnlegen = (drole) => ficheRechtVoll(drole) || ficheRechtLohn(drole);
/** Darf dieser Profil die Fiche-Felder von `ma` ändern ? (lohn : nur Büro-Fiches) */
export const darfFicheAendern = (drole, ma) => ficheRechtVoll(drole) || (ficheRechtLohn(drole) && istBueroFiche(ma));
/** Darf dieser Profil den Einsatzbereich (irgendeiner Fiche) umstellen ? */
export const darfEinsatzbereich = (drole) => ficheRechtVoll(drole) || ficheRechtLohn(drole);
/** Kurzform des Schirms : legt an / bearbeitet Büro-Fiches. */
export const darfBueroFiche = darfBueroAnlegen;

// DIE DATEV-PNr. — EINE Stelle (Koordinator PR #25 09:42Z) : sie wandert mit
// dem Nachzug von EXT-06 in die Feldgruppe `lohn` (wie steuerklasse) ; also
// schreibt sie, wer `lohn.write` hat — nicht über `mitarbeiter.write`.
export const darfDatevPnr = (drole) => ficheRechtLohn(drole);

/** Die KONDITIONEN : Fixgehalt/Soll über die Büro-Tür (`buero`), der
 *  Stundenlohn über die Konditionen-Tür (`darfLohnsaetze`). */
export const darfBueroKonditionen = (drole, schreibRechte = null) => !!drole && drole !== "mitarbeiter"
  && darfSchreiben("buero", drole, schreibRechte) && darfLohnsaetze(drole);

export const FICHE_RECHT_FEHLT = "Fiche-Felder nur mit dem Recht „Mitarbeiter-Stammdaten pflegen“ (mitarbeiter.write) — die Lohnbuchhaltung (lohn.write) nur an Büro-Fiches.";
export const DATEV_PNR_RECHT_FEHLT = "DATEV-PNr. nur mit dem Lohn-Recht (lohn.write).";
export const KONDITION_RECHT_FEHLT = "Konditionen nur mit dem Recht „Büro-Stunden“ und den Stundensätzen.";

// ------------------------------------------------------------
//  DIE GESCHLOSSENEN LOHNMONATE — Baustelle (Monatsabschluss) UND Büro.
// ------------------------------------------------------------
export async function geschlosseneLohnmonate() {
  const [bau, buero] = await Promise.all([abschlussRepository.list(), bueroRepository.abschluesse()]);
  const b = Object.entries(buero || {}).filter(([, r]) => r && r.status !== "offen").map(([m]) => m);
  return [...new Set([...geschlosseneMonate(bau), ...b])].sort();
}

// ------------------------------------------------------------
//  DIE GESTEN. `mutiere(mutation)` ist die Stammdaten-Tür des Schirms.
// ------------------------------------------------------------
/** Umstellen Baustelle ↔ Büro (Entscheid 4/5) : Urteil, Schreiben, Verlauf.
 *  Rend `{ok, fehler?}` — schreibt NICHTS, wenn das Urteil Nein sagt. */
export async function einsatzbereichSetzen({ sd, maId, ziel, ab = heuteIso(), mutiere, drole }) {
  if (!darfEinsatzbereich(drole)) return { ok: false, fehler: tt(FICHE_RECHT_FEHLT) };
  const geschlossene = await geschlosseneLohnmonate();
  const u = einsatzbereichUmstellen(sd, maId, ziel, { ab, geschlossene });
  if (!u.ok) return u;
  await mutiere(u.mutation);
  try { await logEreignis(einsatzbereichEreignis(maId, u)); } catch { /* der Verlauf hält nie eine Geste auf */ }
  return { ok: true, vorher: u.vorher, nachher: u.nachher };
}

const zahl = (v) => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : null; };

/** Die Konditionen eines Büro-MA aus dem Formular : `{modus, fixgehalt, stundenlohn,
 *  stundenTag, stundenWoche, stundenMonat}` → was die Türen erwarten. */
export function bueroKonditionFehler(k = {}) {
  if (k.modus === "fix" && !zahl(k.fixgehalt)) return tt("Fixgehalt fehlt");
  if (k.modus !== "fix" && k.stundenlohn != null && k.stundenlohn !== "" && !zahl(k.stundenlohn)) return tt("Stundenlohn ist keine Zahl");
  return null;
}

/** Konditionen setzen : Fixgehalt/Soll → `state:buerokonfig` ; Stundenlohn →
 *  datierte Kondition « grundlohn » ab `ab`. Beide Türen prüfen den Monat. */
export async function bueroKonditionenSetzen({ maId, k = {}, ab = heuteIso(), akteur, drole, schreibRechte = null }) {
  if (!darfBueroKonditionen(drole, schreibRechte)) throw new Error(tt(KONDITION_RECHT_FEHLT));
  const f = bueroKonditionFehler(k);
  if (f) throw new Error(f);
  const modus = k.modus === "fix" ? "fix" : "stunden";
  const patch = { modus, fixgehalt: modus === "fix" ? zahl(k.fixgehalt) : null,
    stundenTag: zahl(k.stundenTag), stundenWoche: zahl(k.stundenWoche), stundenMonat: zahl(k.stundenMonat) };
  await bueroRepository.konditionSetzen(maId, patch, akteur, String(ab).slice(0, 7));
  if (modus === "stunden" && zahl(k.stundenlohn))
    await lohnRepository.konditionenSetzen({ kondition: { art: "grundlohn", mitarbeiterId: maId,
      wert: zahl(k.stundenlohn), gueltigAb: ab }, akteur, drole });
  return patch;
}

/** Einen Büro-MA anlegen — OHNE Konto. Die Fiche zuerst (Stammdaten-Tür), die
 *  Konditionen danach (Lohn-Türen) ; fehlt ein Recht, bleibt die Hälfte, die
 *  der Profil nicht schreiben darf, ungeschrieben und wird benannt. */
export async function bueroPersonAnlegen({ sd, id, felder = {}, k = null, mutiere, drole, akteur, schreibRechte = null }) {
  if (!darfBueroAnlegen(drole)) return { ok: false, fehler: tt(FICHE_RECHT_FEHLT) };
  if (String(felder.datevPersonalnr ?? "").trim() && !darfDatevPnr(drole)) return { ok: false, fehler: tt(DATEV_PNR_RECHT_FEHLT) };
  const fehler = bueroFicheFehler(sd, id, felder) || (k ? bueroKonditionFehler(k) : null);
  if (fehler) return { ok: false, fehler };
  const ab = istTag(felder.eintritt) ? felder.eintritt : heuteIso();
  const fiche = bueroFicheNeu(id, felder, ab);
  await mutiere(ficheAnhaengen(fiche));
  try { await logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_angelegt", ref: id,
    vorher: null, nachher: fiche.name, details: { id, einsatzbereich: "buero" } }); } catch { /* journal */ }
  let konditionen = null, hinweis = "";
  if (k) {
    if (darfBueroKonditionen(drole, schreibRechte)) konditionen = await bueroKonditionenSetzen({ maId: id, k, ab, akteur, drole, schreibRechte });
    else hinweis = tt(KONDITION_RECHT_FEHLT);
  }
  return { ok: true, fiche, konditionen, hinweis };
}

/** Felder einer bestehenden Büro-Fiche ändern (Name, Eintritt, Austritt,
 *  DATEV-PNr., Urlaub). Nur geänderte Felder ; Verlauf `mitarbeiter_geaendert`
 *  je Feld, wie die Stammdaten-Maske. Austreten = Austritt-Datum setzen : die
 *  Fiche bleibt, ihr letzter Monat wird noch abgerechnet. */
export async function bueroFicheAendern({ sd, maId, felder = {}, mutiere, drole }) {
  const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId);
  if (!ma) return { ok: false, fehler: tt("Mitarbeiter nicht gefunden") };
  if (!darfFicheAendern(drole, ma)) return { ok: false, fehler: tt(FICHE_RECHT_FEHLT) };
  const voll = { name: ma.name, eintritt: ma.eintritt || "", austritt: ma.austritt || "",
    datevPersonalnr: ma.datevPersonalnr || "", urlaubTage: ma.urlaubTage ?? "", ...felder };
  const fehler = bueroFicheFehler(sd, maId, voll);
  if (fehler) return { ok: false, fehler };
  const neu = bueroFicheFelder(voll);
  const patch = {};
  for (const k of ["name", "eintritt", "austritt", "datevPersonalnr", "urlaubTage"])
    if (Object.prototype.hasOwnProperty.call(felder, k) && (neu[k] ?? "") !== (ma[k] ?? "")) patch[k] = neu[k] ?? "";
  if (!Object.keys(patch).length) return { ok: true, nichts: true };
  if (Object.prototype.hasOwnProperty.call(patch, "datevPersonalnr") && !darfDatevPnr(drole))
    return { ok: false, fehler: tt(DATEV_PNR_RECHT_FEHLT) };
  await mutiere(ficheAendern(maId, patch));
  for (const [feld, wert] of Object.entries(patch)) {
    const a = ma[feld] == null || ma[feld] === "" ? "—" : String(ma[feld]);
    const b = wert == null || wert === "" ? "—" : String(wert);
    try { await logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: maId,
      vorher: a, nachher: b, details: { feld, name: ma.name || "", einsatzbereich: "buero" } }); } catch { /* journal */ }
  }
  return { ok: true, patch };
}

/** Ist die Person zum Tag `heute` ausgetreten ? (Austritt liegt davor) */
export const istAusgetreten = (ma, heute = heuteIso()) => !!(ma && ma.austritt && ma.austritt < heute);
