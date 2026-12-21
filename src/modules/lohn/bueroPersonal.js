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
import { clean, uid } from "../../lib/format.js";
import { heuteIso } from "../../lib/dates.js";
import { istTag } from "../../lib/einsatzbereich.js";
import { datevPnrSpeichern, DATEV_PNR_RECHT, LOHN_WRITE_SERVER } from "../../lib/datevPersonalnr.js";
import { tt } from "../../i18n.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { hatRecht } from "../../lib/rechte.js";
import { MITARBEITER_WRITE_SERVER, darfSchreiben, DROLE_LABEL } from "../../lib/roles.js";
import { darfLohnsaetzePflegen } from "../../lib/lohnsaetze.js";
import { logEreignis } from "../../lib/verlauf.js";
import { einsatzbereichUmstellen, einsatzbereichEreignis, ficheAendern, istBuero as istBueroFiche } from "../../lib/einsatzbereich.js"; import { urlaubAnspruchAusFiche } from "../verwaltung/urlaubSaisieFest.js";   // fix congés ③ (11.11)
export { ficheAendern };
import { geschlosseneMonate } from "../abschluss/logic.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { bueroRepository } from "./buero.js";
import { lohnRepository } from "./repository.js"; import { konditionFehler, konditionSchluessel, konditionenNorm, konditionenAngewandt, geschlosseneFuerBueroMa } from "./konditionen.js"; import { grundlohnAm } from "../../lib/lohn.js";

// Die Felder der Büro-Fiche (Nachtrag 7, Inhaber 09:30Z) : Name, Personalnummer
// (= DATEV-PNr., EXT-06-Prüfung), Telefon, Funktion im Büro (Freitext, Vorschlag
// aus der Dispo-Rolle), E-Mail (nur ohne Konto, nur mit Verwaltungsrecht),
// Geburtsdatum, Adresse (`start`, wie die Stammdaten-Maske), Eintritt/Austritt,
// Urlaub — und der Schalter « nicht über die App abrechnen » (9′).
import { ARBEITSTAGE_FELD, arbeitstageGleich, arbeitstageAb } from "./arbeitstageFeld.js";   /* T44 · P1 P54 (d2) (c) : les jours de travail, sous la cle, M6 rv0j */
import { arbeitstageNormalisieren, urlaubRegelTageAn, arbeitstageWechsel } from "../../lib/arbeitstage.js";

export const FICHE_FELDER = Object.freeze(["name", "tel", "bueroFunktion", "email", "geburtstag", "start",
  "eintritt", "austritt", "datevPersonalnr", "urlaubTage", "nichtAbrechnen"]);

/** Prüft die Fiche-Felder. `null` = in Ordnung, sonst der Satz. */
export function bueroFicheFehler(sd, maId, felder = {}) {
  if (!clean(felder.name)) return tt("Name ist Pflicht");
  for (const [k, w] of [["eintritt", "Eintritt"], ["austritt", "Austritt"], ["geburtstag", "Geburtsdatum"]])
    if (felder[k] && !istTag(felder[k])) return `${tt(w)}: ${tt("kein gültiges Datum")}`;
  if (felder.eintritt && felder.austritt && felder.austritt < felder.eintritt)
    return tt("Austritt liegt vor dem Eintritt");
  if (felder.urlaubTage != null && felder.urlaubTage !== "") {
    const u = Number(String(felder.urlaubTage).replace(",", "."));
    if (!Number.isFinite(u) || u < 0 || u > 60) return tt("Urlaubsanspruch: 0–60 Tage");
  }
  if (clean(felder.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(felder.email))) return tt("E-Mail ungültig");
  const p = datevPnrSpeichern(sd, maId, felder.datevPersonalnr);   // gleiches Feld, gleiche Prüfung wie EXT-06b
  if (!p.ok) return p.hinweis;
  return null;
}

/** Was die Fiche aus den Feldern übernimmt — nur was übergeben wurde ;
 *  leere Felder werden nicht erfunden. */
export function bueroFicheFelder(felder = {}) {
  const f = {};
  const da = (k) => Object.prototype.hasOwnProperty.call(felder, k);
  for (const k of ["name", "tel", "bueroFunktion", "start", "email"]) if (da(k)) f[k] = clean(felder[k]);
  for (const k of ["eintritt", "austritt", "geburtstag"]) if (da(k)) f[k] = istTag(felder[k]) ? String(felder[k]) : "";
  if (da("datevPersonalnr")) f.datevPersonalnr = String(felder.datevPersonalnr ?? "").trim();
  if (da("urlaubTage")) {
    const u = felder.urlaubTage == null || felder.urlaubTage === "" ? null : Number(String(felder.urlaubTage).replace(",", "."));
    f.urlaubTage = u != null && Number.isFinite(u) ? u : "";
  }
  if (da("nichtAbrechnen")) f.nichtAbrechnen = !!felder.nichtAbrechnen;
  //  T44 P1 P54 (d2) (c) : les jours de travail. SOUS LA CLÉ SEULEMENT — éteinte,
  //  le champ n'existe pas pour cette porte, et rien ne peut l'écrire. Une
  //  saisie illisible retombe sur null = lun–ven, jamais sur « aucun jour ».
  if (urlaubRegelTageAn() && da(ARBEITSTAGE_FELD)) f[ARBEITSTAGE_FELD] = arbeitstageNormalisieren(felder[ARBEITSTAGE_FELD]);
  return f;
}

/** Eine neue Büro-Fiche. Ohne `email` und ohne `pin` : kein Konto nötig. Mit
 *  `kontoId` (8′) ist sie die Fiche eines Dispo-Profils — Name aus dem Profil. */
export function bueroFicheNeu(id, felder = {}, ab = heuteIso(), kontoId = null) {
  const f = bueroFicheFelder(felder);
  for (const k of Object.keys(f)) if (f[k] === "" || f[k] === false) delete f[k];   // leer bleibt leer, nicht ""
  return { id, ...f, start: f.start || "", tel: f.tel || "", ...(kontoId ? { kontoId } : {}),
    einsatzbereich: "buero", einsatzbereichAb: istTag(ab) ? ab : heuteIso() };
}

// ------------------------------------------------------------
//  8′ (Inhaber 09:33Z) — JEDES DISPO-PROFIL IST BÜRO-PERSONAL, LIVE GELESEN.
//  Quelle : das Dispo-Verzeichnis `state:dispoprofiles` (der Server legt den
//  Eintrag in der Transaktion des Profils an, 20261029165000 ; lohn/verwaltung
//  lesen Name, E-Mail und Rolle über `dispo.kollegen_lesen`). Die Konten werden
//  nie geändert. `kontoId` = der Schlüssel des Verzeichnisses (E-Mail, klein).
// ------------------------------------------------------------
export const DISPO_VERZEICHNIS_KEY = "state:dispoprofiles";

/** Die Dispo-Profile des Verzeichnisses — MA-Konten nie (auch mit drole-Marke). */
export function dispoProfile(verzeichnis) {
  const v = verzeichnis && typeof verzeichnis === "object" ? verzeichnis : {};
  return Object.entries(v)
    .filter(([k, e]) => k && e && typeof e === "object" && clean(e.drole) && clean(e.drole) !== "mitarbeiter"
      && clean(e.role || "disposition") !== "mitarbeiter")
    .map(([k, e]) => ({ kontoId: String(k).toLowerCase(), email: clean(e.email) || k, name: clean(e.name), drole: clean(e.drole) }));
}

/** Die Büro-Personal-Liste (8′) = alle Dispo-Profile ∪ Büro-Fiches ohne Konto.
 *  Eine Fiche mit `kontoId`, deren Profil fehlt, bleibt sichtbar (`kontoWeg`). */
export function bueroPersonalListe(sd, verzeichnis, { mitGeloeschten = false } = {}) {
  const fichen = ((sd && sd.mitarbeiter) || []).filter((m) => m && istBueroFiche(m));
  const zuKonto = new Map(fichen.filter((m) => m.kontoId).map((m) => [String(m.kontoId).toLowerCase(), m]));
  const zeilen = [];
  const gesehen = new Set();
  for (const p of dispoProfile(verzeichnis)) {
    const fiche = zuKonto.get(p.kontoId) || null;
    if (fiche) gesehen.add(fiche.id);
    zeilen.push({ key: "konto:" + p.kontoId, kontoId: p.kontoId, profil: p, fiche, geloescht: istGeloescht(fiche),
      name: (fiche && fiche.name) || p.name || p.email, email: p.email,   // R354 : die korrigierte Fiche zuerst
      funktion: (fiche && fiche.bueroFunktion) || DROLE_LABEL[p.drole] || p.drole });
  }
  for (const m of fichen) {
    if (gesehen.has(m.id)) continue;
    zeilen.push({ key: "fiche:" + m.id, kontoId: m.kontoId || null, profil: null, fiche: m, kontoWeg: !!m.kontoId, geloescht: istGeloescht(m),
      name: m.name || "", email: m.email || "", funktion: m.bueroFunktion || "" });
  }
  return zeilen.filter((z) => mitGeloeschten || !z.geloescht).sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));   // R353 (b) : eine gelöschte Fiche (und damit ihr Profil) erscheint nicht mehr — außer in « Gelöschte anzeigen »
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
//   · `lohn.write` (ordre Proprietaire 28.10 « oui, même au lohn ») — eine Fiche
//     ANLEGEN, die als Büro entsteht ; eine Fiche ÄNDERN, die schon Büro ist ;
//     den Einsatzbereich JEDER Fiche umstellen — sonst nichts an Baustellen-Fiches.
export const ficheRechtVoll = (drole) => !!drole && drole !== "mitarbeiter"
  && rechtOderStandard("mitarbeiter.write", drole, MITARBEITER_WRITE_SERVER);
// `lohn.write` : DIESELBE Frage an DIESELBE Tabelle wie EXT-06 (`datevPnrSperre` →
// hatRecht auf role_permissions, Rückfall = Seed des Servers LOHN_WRITE_SERVER).
export const ficheRechtLohn = (drole) => !!drole && drole !== "mitarbeiter"
  && hatRecht(DATEV_PNR_RECHT, drole, LOHN_WRITE_SERVER);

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

/** Die E-MAIL einer Fiche bindet ein Konto : 3.5-Regel (20261029181000) —
 *  mitarbeiter.write UND schreiben.verwaltung. Profil-Zeilen : nur lesen. */
export const darfFicheEmail = (drole, schreibRechte = null) => ficheRechtVoll(drole) && darfSchreiben("verwaltung", drole, schreibRechte);

/** Die KONDITIONEN : Fixgehalt/Soll über die Büro-Tür (`buero`), der
 *  Stundenlohn über die Konditionen-Tür (`darfLohnsaetze`). */
export const darfBueroKonditionen = (drole, schreibRechte = null) => !!drole && drole !== "mitarbeiter"
  && darfSchreiben("buero", drole, schreibRechte) && darfLohnsaetzePflegen(drole);   // QCM R1 : le Stundenlohn se SAISIT par `lohn.saetze_pflegen`

export const FICHE_RECHT_FEHLT = "Fiche-Felder nur mit dem Recht „Mitarbeiter-Stammdaten pflegen“ (mitarbeiter.write) — die Lohnbuchhaltung (lohn.write) nur an Büro-Fiches.";
export const DATEV_PNR_RECHT_FEHLT = "DATEV-PNr. nur mit dem Lohn-Recht (lohn.write).";
export const EMAIL_RECHT_FEHLT = "E-Mail nur mit dem Verwaltungsrecht — sie verknüpft ein App-Konto.";
export const KONDITION_RECHT_FEHLT = "Konditionen nur mit dem Recht „Büro-Stunden“ und den Stundensätzen.";

// ------------------------------------------------------------
//  DIE GESCHLOSSENEN LOHNMONATE — Baustelle (Monatsabschluss) UND Büro.
// ------------------------------------------------------------
export async function geschlosseneLohnmonate(maId = null) {
  const [bau, buero] = await Promise.all([abschlussRepository.list(), bueroRepository.abschluesse()]);
  if (maId != null) return geschlosseneFuerBueroMa(bau, buero, maId);   // K3-FIX-BUERO (ii) : für eine Büro-Person nur die Monate, die ihre Zahl tragen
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

// K3-FIX-BUERO (d) · 29.10.2026 (Koordinator #20 6487502757) : Journal und Glocke als NEBENWEG — abgeschickt, nicht abgewartet ; ein Fehler dort bricht die Geste nie ab.
const nebenweg = (f) => { try { Promise.resolve(f()).catch((e) => console.warn("[büro-nebenweg]", e)); } catch (e) { console.warn("[büro-nebenweg]", e); } };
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
export async function bueroKonditionenSetzen({ maId, k = {}, ab = heuteIso(), akteur, drole, schreibRechte = null, notiz = "" }) {
  if (!darfBueroKonditionen(drole, schreibRechte)) throw new Error(tt(KONDITION_RECHT_FEHLT));
  const f = bueroKonditionFehler(k);
  if (f) throw new Error(f);
  const modus = k.modus === "fix" ? "fix" : "stunden"; ab = await bueroKonditionAb(ab, maId);   // K3-FIX-BUERO (ii) : je Büro-Person. R355 (6, Koordinator 6477917299) : auch beim Bearbeiten ab dem ersten offenen Lohnmonat — ein geschlossener Monat wird nie berührt
  const patch = { modus, fixgehalt: modus === "fix" ? zahl(k.fixgehalt) : null,
    stundenTag: zahl(k.stundenTag), stundenWoche: zahl(k.stundenWoche), stundenMonat: zahl(k.stundenMonat) };
  if (modus === "stunden" && zahl(k.stundenlohn))   // R355 : der Grundlohn ZUERST — er ist die Tür, die am geschlossenen Monat scheitert ; das Soll folgt erst, wenn er steht
    await lohnRepository.konditionenSetzen({ kondition: { art: "grundlohn", mitarbeiterId: maId,
      wert: zahl(k.stundenlohn), gueltigAb: ab, ...(notiz ? { notiz } : {}) }, akteur, drole, buero: true });
  await bueroRepository.konditionSetzen(maId, patch, akteur, String(ab).slice(0, 7), { nebenweg: true });   // K3-FIX-BUERO (d)
  return { ...patch, gueltigAb: ab };   // K3-FIX-BUERO : der Schirm nennt das Gültig-ab im Toast
}

/** K3-FIX-BUERO (Staging 3.5.5, Koordinator #20 6485533599) : der Stundenlohn,
 *  den das Formular zeigt. Gibt es eine künftige Version (ab dem ersten offenen
 *  Lohnmonat gesetzt), die nächste davon mit ihrem `ab` ; sonst der heute
 *  gültige Satz (`ab` null). Nur lesen — kein Monat wird berührt. */
export function bueroStundenlohnAnzeige(sd, maId, heute = heuteIso(), liste = konditionenAngewandt()) {
  const schl = maId ? konditionSchluessel({ art: "grundlohn", mitarbeiterId: maId }) : "";
  const kuenftig = schl ? konditionenNorm(liste || []).filter((k) => konditionSchluessel(k) === schl && k.gueltigAb > heute)
    .sort((a, b) => (a.gueltigAb < b.gueltigAb ? -1 : 1))[0] : null;
  if (kuenftig) return { satz: Number(kuenftig.wert) || 0, ab: kuenftig.gueltigAb };
  return { satz: maId ? grundlohnAm(sd, maId, heute) : 0, ab: null };
}

/** Einen Büro-MA anlegen — OHNE Konto, oder (8′) die Fiche eines Dispo-Profils
 *  bei seiner ERSTEN Bearbeitung (`profil` : {kontoId, name, email, drole}).
 *  Die Fiche zuerst (Stammdaten-Tür), die Konditionen danach (Lohn-Türen) ;
 *  fehlt ein Recht, bleibt die Hälfte, die der Profil nicht schreiben darf,
 *  ungeschrieben und wird benannt. */
export async function bueroPersonAnlegen({ sd, id, felder = {}, k = null, profil = null, mutiere, drole, akteur, schreibRechte = null }) {
  if (!darfBueroAnlegen(drole)) return { ok: false, fehler: tt(FICHE_RECHT_FEHLT) };
  const f = { ...felder };
  if (profil) {   // E-Mail und Rolle kommen aus dem Profil — nur lesen ; der Name ist Vorgabe
    if (!Object.prototype.hasOwnProperty.call(f, "name")) f.name = profil.name || profil.email;   // R354 (Inhaber 28.10) : eine Korrektur gilt, leer = Pflichtfeld
    delete f.email;
    if (!clean(f.bueroFunktion)) f.bueroFunktion = DROLE_LABEL[profil.drole] || profil.drole || "";
    const schon = ((sd && sd.mitarbeiter) || []).find((m) => m && m.kontoId && String(m.kontoId).toLowerCase() === profil.kontoId);
    if (schon) return { ok: false, fehler: tt("Für dieses Konto gibt es schon eine Fiche."), fiche: schon };
  }
  if (String(f.datevPersonalnr ?? "").trim() && !darfDatevPnr(drole)) return { ok: false, fehler: tt(DATEV_PNR_RECHT_FEHLT) };
  if (clean(f.email) && !darfFicheEmail(drole, schreibRechte)) return { ok: false, fehler: tt(EMAIL_RECHT_FEHLT) };
  const fehler = bueroFicheFehler(sd, id, f) || (k ? bueroKonditionFehler(k) : null);
  if (fehler) return { ok: false, fehler };
  // K3-FIX-BUERO (B) · 29.10.2026 (Koordinator #20 6486966642) : wieder die Reihenfolge von 3.5.4.1 — die FICHE
  // ZUERST, dann die Konditionen. Scheitern sie, bleibt die Fiche und die Meldung sagt es ; jeder Schritt hat eine
  // Frist (BUERO_FRIST_MS) und meldet statt still zu warten. Die Vorprüfung (geschlossener Monat) bleibt VOR der Fiche.
  const ab = istTag(f.eintritt) ? f.eintritt : heuteIso(); const darfK = !!k && darfBueroKonditionen(drole, schreibRechte);
  let kAb = ab, waise = null, kFehler = "";
  if (darfK) try {
    waise = await bueroMitFrist(bueroWaiseFinden(sd, f.name), tt("Konditionen nicht gelesen — keine Antwort in 20 s")); if (waise) id = waise;   // R355 (4) : ein verwaister Grundlohn (Abbruch eines früheren Anlegens) wird wiederverwendet
    kAb = await bueroMitFrist(bueroKonditionAb(ab, id), tt("Lohnmonate nicht gelesen — keine Antwort in 20 s"));   // K3-FIX-BUERO (ii) : je Person, nach der Waise
    const vorFehler = bueroGrundlohnVorpruefen(id, k, kAb); if (vorFehler) return { ok: false, fehler: vorFehler };
  } catch (e) { kFehler = e && e.message ? e.message : String(e); }
  const fiche = bueroFicheNeu(id, f, ab, profil ? profil.kontoId : null);
  try { await bueroMitFrist(mutiere(ficheAnhaengen(fiche)), tt(BUERO_FICHE_FRIST)); } catch (e) { return { ok: false, fehler: e && e.message ? e.message : String(e) }; }
  nebenweg(() => logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_angelegt", ref: id,
    vorher: null, nachher: fiche.name, details: { id, einsatzbereich: "buero", kontoId: fiche.kontoId || null } }));
  if (fiche.nichtAbrechnen) nebenweg(() => logEreignis({ domaene: "lohn", aktion: ABRECHNUNG_AUS, ref: id, vorher: "abrechnen", nachher: "nicht abrechnen", details: { name: fiche.name } }));
  let konditionen = null, hinweis = "";
  if (k && !darfK) hinweis = tt(KONDITION_RECHT_FEHLT);
  if (darfK && !kFehler) try { konditionen = await bueroMitFrist(bueroKonditionenSetzen({ maId: id, k, ab: kAb, akteur, drole, schreibRechte, notiz: bueroWaiseNotiz(f.name) }), tt("keine Antwort in 20 s")); } catch (e) { kFehler = e && e.message ? e.message : String(e); }
  if (kFehler) hinweis = `${tt(BUERO_LOHNSATZ_FEHLT)} ${kFehler}`;
  else if (waise) nebenweg(() => logEreignis({ domaene: "lohn", aktion: BUERO_KONDITION_WIEDERVERWENDET, ref: id, vorher: null, nachher: fiche.name, details: { gueltigAb: kAb, name: fiche.name } }));
  return { ok: true, fiche, konditionen, hinweis };
}

export const ABRECHNUNG_AUS = "abrechnung_ausgeschlossen";
export const ABRECHNUNG_EIN = "abrechnung_eingeschlossen";

/** Felder einer bestehenden Büro-Fiche ändern. Nur Geändertes ; Verlauf je Feld
 *  (`mitarbeiter_geaendert`, wie die Stammdaten-Maske ; der Schalter 9′ als
 *  `abrechnung_ausgeschlossen` / `abrechnung_eingeschlossen`). Austreten =
 *  Austritt-Datum setzen : die Fiche bleibt, ihr letzter Monat wird abgerechnet.
 *  Eine Profil-Fiche (`kontoId`) behält die E-Mail des Profils ; ihr Name ist korrigierbar (R354). */
export async function bueroFicheAendern({ sd, maId, felder = {}, mutiere, drole, schreibRechte = null }) {
  const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId);
  if (!ma) return { ok: false, fehler: tt("Mitarbeiter nicht gefunden") };
  if (!darfFicheAendern(drole, ma)) return { ok: false, fehler: tt(FICHE_RECHT_FEHLT) };
  const eingabe = { ...felder };
  if (ma.kontoId) delete eingabe.email;   // R354 : der Name der Fiche ist korrigierbar, das Konto/Profil nie
  const voll = { name: ma.name, eintritt: ma.eintritt || "", austritt: ma.austritt || "", geburtstag: ma.geburtstag || "",
    datevPersonalnr: ma.datevPersonalnr || "", urlaubTage: ma.urlaubTage ?? "", email: ma.email || "", ...eingabe };
  const fehler = bueroFicheFehler(sd, maId, voll);
  if (fehler) return { ok: false, fehler };
  const neu = bueroFicheFelder(eingabe);
  const patch = {};
  for (const k of FICHE_FELDER)
    if (Object.prototype.hasOwnProperty.call(neu, k) && (neu[k] ?? "") !== (ma[k] ?? (k === "nichtAbrechnen" ? false : ""))) patch[k] = neu[k];
  //  Les jours se comparent par VALEUR : deux tableaux égaux ne sont jamais
  //  `===`, et la boucle ci-dessus écrirait donc à chaque enregistrement.
  //  LES JOURS S'ÉCRIVENT DATÉS, JAMAIS À PLAT (M5, jxcx) : `arbeitstageWechsel`
  //  garde les anciens jours jusqu'à la VEILLE du 1er du mois en cours. Une
  //  case cochée aujourd'hui ne change donc pas un mois passé — ni le crédit
  //  AZK, ni le férié lu à sa date, ni la mesure d'une demande ancienne.
  //  Décocher jusqu'à revenir à lun–ven passe par le même chemin (null daté),
  //  pas par un effacement.
  const abTag = arbeitstageAb();
  if (urlaubRegelTageAn() && Object.prototype.hasOwnProperty.call(neu, ARBEITSTAGE_FELD)
    && !arbeitstageGleich(neu[ARBEITSTAGE_FELD], ma[ARBEITSTAGE_FELD])) Object.assign(patch, arbeitstageWechsel(ma, neu[ARBEITSTAGE_FELD], abTag));
  if (!Object.keys(patch).length) return { ok: true, nichts: true };
  if (Object.prototype.hasOwnProperty.call(patch, "datevPersonalnr") && !darfDatevPnr(drole))
    return { ok: false, fehler: tt(DATEV_PNR_RECHT_FEHLT) };
  if (Object.prototype.hasOwnProperty.call(patch, "email") && !darfFicheEmail(drole, schreibRechte))
    return { ok: false, fehler: tt(EMAIL_RECHT_FEHLT) };
  await mutiere(ficheAendern(maId, patch)); let urlaubKontoFehler = null; if (Object.prototype.hasOwnProperty.call(patch, "urlaubTage")) await urlaubAnspruchAusFiche(maId, patch.urlaubTage).catch((e) => { urlaubKontoFehler = String((e && e.message) || e); });   // fix congés ③ (verwaltung:urlaub_saisie_fest, EIN) : « Urlaub/J. » s'écrit aussi au compte — la dernière saisie fait le droit ; AUS = rien
  for (const [feld, wert] of Object.entries(patch)) {
    if (feld === "nichtAbrechnen") {
      nebenweg(() => logEreignis({ domaene: "lohn", aktion: wert ? ABRECHNUNG_AUS : ABRECHNUNG_EIN, ref: maId,
        vorher: wert ? "abrechnen" : "nicht abrechnen", nachher: wert ? "nicht abrechnen" : "abrechnen", details: { name: ma.name || "" } }));
      continue;
    }
    if (feld === "arbeitstageVerlauf") continue;   //  la trace est portée par `arbeitstage`, avec son « ab » — le Verlauf de la fiche n'est pas une ligne de cloche
    const a = ma[feld] == null || ma[feld] === "" ? "—" : String(ma[feld]);
    const b = wert == null || wert === "" ? "—" : String(wert);
    nebenweg(() => logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: maId,
      vorher: a, nachher: b, details: { feld, name: ma.name || "", einsatzbereich: "buero",
        ...(feld === ARBEITSTAGE_FELD ? { ab: abTag } : {}) } }));
  }
  return urlaubKontoFehler ? { ok: true, patch, urlaubKontoFehler } : { ok: true, patch };
}

/** Ist die Person zum Tag `heute` ausgetreten ? (Austritt liegt davor) */
export const istAusgetreten = (ma, heute = heuteIso()) => !!(ma && ma.austritt && ma.austritt < heute);

// ============================================================
//  R353 · 28.10.2026 — (b) BÜRO-PERSONAL LÖSCHEN, WEICH UND WIEDERHERSTELLBAR
//  (Inhaber ~15:05Z « le Büro-Personal, on doit pouvoir löschen également un
//  Mitarbeiter » ; Koordinator #25 6472578437).
//
//  Löschen = eine MARKE `geloescht {von, rolle, am, grund}` an der Fiche — die
//  Fiche bleibt in `app:stammdaten` (die Schrumpf-Wache sieht keine kürzere
//  Liste). Sie verschwindet aus der Büro-Liste und aus `bueroLohnMonat` AB dem
//  Löschmonat ; die Monate davor rechnen bytegleich. Ein Dispo-Profil OHNE
//  Fiche bekommt eine Fiche, die nur die Marke trägt : Konto und Profil
//  bleiben unberührt, die Person erscheint nicht mehr automatisch.
//  Rechte : wer die Fiche heute ändern darf (darfFicheAendern / darfBueroAnlegen,
//  auf dem Schirm also master, chefin, verwaltung, lohn) ; Wiederherstellen :
//  master, chefin. Grund Pflicht. Endgültig entfernen : später (EXT-21 Stufe 2).
// ============================================================
export const BUERO_GELOESCHT = "buero_fiche_geloescht";
export const BUERO_WIEDERHERGESTELLT = "buero_fiche_wiederhergestellt";
export const BUERO_WIEDERHERSTELLEN_ROLLEN = Object.freeze(["master", "chefin"]);
export const LOESCH_GRUND_FEHLT = "Grund ist Pflicht.";
export const WIEDERHERSTELLEN_RECHT_FEHLT = "Wiederherstellen nur durch Administrator oder Geschäftsführung.";

/** Trägt diese Fiche die Lösch-Marke ? */
export const istGeloescht = (m) => !!(m && m.geloescht && typeof m.geloescht === "object");

/** Darf dieser Profil die Zeile löschen ? (mit Fiche : sie ändern dürfen ; ohne : eine anlegen dürfen) */
export const darfBueroLoeschen = (drole, fiche = null) => siehtBueroPersonal(drole)
  && (fiche ? darfFicheAendern(drole, fiche) : darfBueroAnlegen(drole));
/** Darf dieser Profil eine gelöschte Fiche wiederherstellen ? */
export const darfBueroWiederherstellen = (drole, fiche = null) => BUERO_WIEDERHERSTELLEN_ROLLEN.includes(String(drole || ""))
  && (!fiche || darfFicheAendern(drole, fiche));

/** Löscht eine Zeile der Büro-Liste (`zeile` aus `bueroPersonalListe`). Rend `{ok, fehler?, fiche?}`. */
export async function bueroPersonLoeschen({ sd, zeile, grund, mutiere, drole, akteur, am = heuteIso(), id = null }) {
  const fiche = zeile && zeile.fiche;
  if (!zeile || (!fiche && !zeile.profil)) return { ok: false, fehler: tt("Mitarbeiter nicht gefunden") };
  if (!darfBueroLoeschen(drole, fiche)) return { ok: false, fehler: tt(FICHE_RECHT_FEHLT) };
  if (!clean(grund)) return { ok: false, fehler: tt(LOESCH_GRUND_FEHLT) };
  if (istGeloescht(fiche)) return { ok: false, fehler: tt("Schon gelöscht.") };
  const marke = { von: clean(akteur) || "Lohnbüro", rolle: String(drole || ""), am: istTag(am) ? am : heuteIso(), grund: clean(grund) };
  let neu;
  if (fiche) {
    neu = { ...fiche, geloescht: marke };
    await mutiere(ficheAendern(fiche.id, { geloescht: marke }));
  } else {
    const p = zeile.profil;
    neu = { ...bueroFicheNeu(id || uid(), { name: p.name || p.email }, marke.am, p.kontoId), geloescht: marke };
    const schon = ((sd && sd.mitarbeiter) || []).find((m) => m && m.kontoId && String(m.kontoId).toLowerCase() === p.kontoId);
    if (schon) return { ok: false, fehler: tt("Für dieses Konto gibt es schon eine Fiche."), fiche: schon };
    await mutiere(ficheAnhaengen(neu));
  }
  try { await logEreignis({ domaene: "stammdaten", aktion: BUERO_GELOESCHT, ref: neu.id, vorher: neu.name || "", nachher: "gelöscht",
    details: { name: neu.name || "", grund: marke.grund, rolle: marke.rolle, am: marke.am, kontoId: neu.kontoId || null } }); } catch { /* journal */ }
  return { ok: true, fiche: neu };
}

/** Nimmt die Lösch-Marke wieder ab — die Fiche ist wie vor dem Löschen. */
export const markeAbnehmen = (id) => (fr) => ({ ...fr,
  mitarbeiter: ((fr && fr.mitarbeiter) || []).map((x) => {
    if (!x || x.id !== id) return x;
    const rest = { ...x };
    delete rest.geloescht;
    return rest;
  }) });

export async function bueroPersonWiederherstellen({ sd, maId, mutiere, drole }) {
  const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId);
  if (!ma || !istGeloescht(ma)) return { ok: false, fehler: tt("Mitarbeiter nicht gefunden") };
  if (!darfBueroWiederherstellen(drole, ma)) return { ok: false, fehler: tt(WIEDERHERSTELLEN_RECHT_FEHLT) };
  await mutiere(markeAbnehmen(maId));
  try { await logEreignis({ domaene: "stammdaten", aktion: BUERO_WIEDERHERGESTELLT, ref: maId, vorher: "gelöscht", nachher: ma.name || "",
    details: { name: ma.name || "", geloescht: ma.geloescht } }); } catch { /* journal */ }
  return { ok: true };
}

// ------------------------------------------------------------
//  R355 · 28.10.2026 — BÜRO-ANLEGEN (Staging-Retest 3.5.4 #19 6476888442 ;
//  Koordinator #25 6477110335 ; Inhaber : « ein geschlossener Lohn bleibt
//  geschlossen »). Der Grundlohn ging mit gueltigAb = Eintritt an die
//  Konditionen-Tür und scheiterte an jedem geschlossenen Monat danach — die
//  Fiche und das Soll standen schon (« Konditionen — »). Kein Regress : so
//  schon in 3.5.3.
// ------------------------------------------------------------
export const BUERO_NICHTS_ANGELEGT = "Nichts angelegt — die Konditionen ließen sich nicht schreiben:";
//  K3-FIX-BUERO (B) : die Fiche steht vor den Konditionen ; jeder Schritt mit Frist und Meldung.
export const BUERO_LOHNSATZ_FEHLT = "Fiche angelegt, Lohnsatz nicht gespeichert:";
export const BUERO_FICHE_FRIST = "Fiche nicht bestätigt — keine Antwort in 20 s. Bitte neu laden und prüfen, bevor erneut angelegt wird.";
export const BUERO_LOHNSATZ_FRIST = "Fiche gespeichert, Lohnsatz nicht gespeichert: keine Antwort in 20 s. Bitte neu laden und prüfen.";
export const BUERO_FRIST_MS = 20000;
/** Ein Schritt mit Frist : antwortet er nicht in `ms`, wird mit `text` abgelehnt (nie stilles Warten). */
export function bueroMitFrist(p, text, ms = BUERO_FRIST_MS) {
  let t; const frist = new Promise((_, nein) => { t = setTimeout(() => nein(new Error(text)), ms); });
  return Promise.race([Promise.resolve(p), frist]).finally(() => clearTimeout(t));
}

/** Ab wann die Konditionen eines neuen Büro-MA gelten : der Eintritt, wenn ab
 *  seinem Monat kein Lohnmonat (Baustelle oder Büro) geschlossen ist ; sonst
 *  der 1. des Monats nach dem LETZTEN geschlossenen ab dem Eintritt — eine
 *  Version gilt bis zur nächsten, sie darf also auch keinen späteren
 *  geschlossenen Monat ändern (dieselbe Regel wie `konditionGeschlossenerMonat`). */
export async function bueroKonditionAb(eintritt, maId = null) {
  const ab = istTag(eintritt) ? eintritt : heuteIso();
  const zu = (await geschlosseneLohnmonate(maId)).filter((m) => m >= ab.slice(0, 7));
  if (!zu.length) return ab;
  const [j, m] = zu[zu.length - 1].split("-").map(Number);
  return m === 12 ? `${j + 1}-01-01` : `${j}-${String(m + 1).padStart(2, "0")}-01`;
}

/** Die Vorprüfung des Grundlohns (dieselbe Autorität wie die Tür : `konditionFehler`). */
export function bueroGrundlohnVorpruefen(maId, k = {}, ab) {
  if (k.modus === "fix" || !zahl(k.stundenlohn)) return null;
  const f = konditionFehler({ art: "grundlohn", mitarbeiterId: maId, wert: zahl(k.stundenlohn), gueltigAb: ab });
  return f ? tt(f) : null;
}

/** « Gelöschte anzeigen » : nur wer wiederherstellen darf (master, chefin). */
export const darfGeloeschteSehen = (drole) => BUERO_WIEDERHERSTELLEN_ROLLEN.includes(String(drole || ""));

// ------------------------------------------------------------
//  R355 (4) · 28.10.2026 — DIE VERWAISTE KONDITION (OFFEN BEI MIR 6477901614 ;
//  Koordinator #25 6477917299). Bricht ein Anlegen nach dem Grundlohn ab, bleibt
//  ein Grundlohn ohne Fiche (wirkungslos). Er trägt seit R355 die Notiz
//  « Büro-Anlegen: <Name> » ; das nächste Anlegen mit demselben Namen
//  übernimmt seine mitarbeiterId : die Konditionen-Tür legt dieselbe Version nicht doppelt an
//  (Serie + Tag), und das Lohn-Protokoll vermerkt es. Nie mehrdeutig : bei
//  zwei Kandidaten wird nichts wiederverwendet.
// ------------------------------------------------------------
export const BUERO_KONDITION_WIEDERVERWENDET = "buero_kondition_wiederverwendet";
const WAISE_PRAEFIX = "Büro-Anlegen:";
export const bueroWaiseNotiz = (name) => `${WAISE_PRAEFIX} ${clean(name)}`;

//  K3-FIX-BUERO (c) · 29.10.2026 (Koordinator #20 6485888791) : der Rückfall
//  « ohne Notiz, gleiches Ab-Datum » ist gestrichen — er übernahm einen FREMDEN
//  Grundlohn (anderer MA, nicht in `sd`) und überschrieb dessen Version. Ein
//  Grundlohn ohne die Notiz « Büro-Anlegen: <Name> » ist nie eine Waise.
export async function bueroWaiseFinden(sd, name) {
  let alle;
  try { alle = await lohnRepository.konditionen(); } catch { return null; }
  const ids = new Set(((sd && sd.mitarbeiter) || []).filter((m) => m && m.id != null).map((m) => String(m.id)));
  const waisen = (alle || []).filter((k) => k && k.art === "grundlohn" && !k.zurueckgenommen && clean(k.mitarbeiterId) && !ids.has(String(k.mitarbeiterId)));
  const eins = (liste) => { const s = [...new Set(liste.map((k) => String(k.mitarbeiterId)))]; return s.length === 1 ? s[0] : null; };
  const n = clean(name).toLowerCase();
  return n ? eins(waisen.filter((k) => String(k.notiz || "").trim().toLowerCase() === bueroWaiseNotiz(name).toLowerCase())) : null;
}
