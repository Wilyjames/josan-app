// ============================================================
//  V2 · GEDÄCHTNIS · baustelleAbschluss.js (compte 3, lot c3/v2-baustelle-abschluss-1220, 20.12.2026)
//  Concept §12.1, tableau, ligne « Fin d'un chantier » (l. 900, 12-17) : effets à contrôler « restitutions, lit, matériel, véhicules,
//  pièces et quantités restantes » ; le dossier se clôt sur « une liste de clôture justifiée, les dépenses résiduelles et les leçons
//  enregistrées ». Clé concept:v2_baustelle_abschluss_1220 (AUS). Avant : seul l'événement `baustellenende` existait.
//
//  Sources RÉELLES, déjà chargées par l'app et déjà lues par le calcul de la semaine (anschluss/echt.js `lauf`) :
//   · le plan (a.eingabe.bedarfe : Baustelle, Schicht, début) → Schichten encore prévues après maintenant (semaine lue) ;
//   · les logements (état `unterkuenfte` : baustelle, status, kosten_monat) → maisons encore actives pour cette Baustelle,
//     et leur loyer mensuel = dépense résiduelle (sans loyer lu : « Preis nicht festgelegt ») ;
//   · le plan Material (welt.engagements[].material des Schichten encore prévues ; welt.material null = non lu).
//  La Baustelle est rattachée au fait du serveur par le MÊME identifiant que l'émetteur (zwillingZustand/n3Emittenten1213.js
//  `baustelleEreignis` : objektRef = kurzHash(`baustelle|${nom normalisé}`)), jamais par un texte affiché.
//  Sans source en V2 : véhicules de la Baustelle, pièces et quantités restantes (Projekte : jamais lus ici), leçons → « nicht gelesen ».
//  Écran : JAMAIS le nom de la Baustelle, d'une maison ni une ville (« die Baustelle », « eine Unterkunft ») ; aucun id ; aucune paie.
//  PUR : aucune lecture, aucune écriture, aucune horloge (`jetzt` en minutes est passé par l'appelant).
// ============================================================
import { kurzHash } from "../../zwillingZustand/kurzHash.js"; import { euroSatz } from "../../../lib/format.js";

export const V2_BAUSTELLE_ABSCHLUSS_SCHALTER = "concept:v2_baustelle_abschluss_1220";
/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function baustelleAbschlussAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[V2_BAUSTELLE_ABSCHLUSS_SCHALTER] === "an"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => (Array.isArray(x) ? x : []);
export const NICHT_GELESEN = "nicht gelesen";
export const PREIS_NICHT_FESTGELEGT = "Preis nicht festgelegt";
/** Les points du catalogue (ereignisse.js `baustellenende.pruefen`) qu'aucune source V2 ne lit aujourd'hui. */
export const OHNE_QUELLE = Object.freeze(["Fahrzeuge der Baustelle", "Belege und Restmengen", "Lehren"]);

/** Un dossier dont une cause est « Baustellenende ». */
export const baustellenendeDossier = (d) => !!d && (d.ursachen || []).some((u) => u && u.typ === "baustellenende");
/** La « quelle » du dossier V2 d'une Baustelle (même normalisation que l'émetteur du serveur). */
export const baustelleQuelle = (name) => { const n = txt(name).replace(/\s+/g, " ").toLowerCase(); return n ? `baustelle:${kurzHash(`baustelle|${n}`)}` : null; };
const gleich = (a, b) => txt(a).replace(/\s+/g, " ").toLowerCase() === txt(b).replace(/\s+/g, " ").toLowerCase();
/** Même règle que ressourcen/betten.js `hausAktiv` (non importée : ce fichier reste sans lien vers les ressources). */
const hausAktiv = (u) => !!u && !u.geloescht && !/beendet|gekündigt|inaktiv/i.test(String(u.status || "Aktiv"));
const zahl = (v) => (v != null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const EURO = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const anzahl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;

/**
 * La liste de clôture d'une Baustelle terminée. → { dossierId, zu, gelesen, text, punkte, restausgaben } ; pas un dossier « Baustellenende » → null.
 * @param lauf         { a, welt } du calcul de la semaine (anschluss/echt.js `lauf`)
 * @param unterkuenfte l'état `unterkuenfte` déjà chargé (null = non lu)
 * @param jetzt        minutes (depuis 1970) ; absent → les Schichten restantes ne sont pas jugées (« nicht gelesen »)
 */
export function baustelleAbschluss(d, { lauf = null, unterkuenfte = null, jetzt = null } = {}) {
  if (!baustellenendeDossier(d)) return null;
  const bedarfe = lauf && lauf.a && lauf.a.eingabe && Array.isArray(lauf.a.eingabe.bedarfe) ? lauf.a.eingabe.bedarfe : null;
  const haeuser = Array.isArray(unterkuenfte) ? unterkuenfte : null;
  const namen = [...liste(bedarfe).map((b) => b && b.baustelle), ...liste(haeuser).map((u) => u && u.baustelle)].map(txt).filter(Boolean);
  const name = namen.find((n) => baustelleQuelle(n) === d.quelle) || null;
  const punkte = [];
  const restausgaben = [];
  if (!name) punkte.push({ name: "Baustelle im Plan oder bei den Unterkünften", stand: NICHT_GELESEN });
  else {
    // ① les Schichten encore prévues (semaine lue)
    const offen = bedarfe && Number.isInteger(jetzt) ? bedarfe.filter((b) => b && gleich(b.baustelle, name) && b.segment && Number.isInteger(b.segment.von) && b.segment.von > jetzt) : null;
    punkte.push(offen === null ? { name: "Restliche Schichten", stand: NICHT_GELESEN }
      : offen.length ? { name: "Restliche Schichten", stand: "offen", hinweis: `${anzahl(offen.length, "Schicht", "Schichten")} noch geplant (gelesene Woche)` }
        : { name: "Restliche Schichten", stand: "erledigt", hinweis: "keine mehr geplant (gelesene Woche)" });
    // ② les logements (restitution du lit) et leur loyer
    if (!haeuser) punkte.push({ name: "Unterkunft", stand: NICHT_GELESEN });
    else {
      const aktiv = haeuser.filter((u) => hausAktiv(u) && gleich(u.baustelle, name));
      punkte.push(aktiv.length ? { name: "Unterkunft", stand: "offen", hinweis: `${anzahl(aktiv.length, "Unterkunft", "Unterkünfte")} noch aktiv, Rückgabe offen` }
        : { name: "Unterkunft", stand: "erledigt", hinweis: "keine aktive Unterkunft" });
      for (const u of aktiv) {
        const k = zahl(u.kosten_monat ?? u.kostenMonat);
        restausgaben.push({ was: "Miete einer Unterkunft", betrag: k !== null && k > 0 ? k : null, text: k !== null && k > 0 ? `Miete einer Unterkunft: ${euroSatz(k, EURO.format(k))} im Monat` : `Miete einer Unterkunft: ${PREIS_NICHT_FESTGELEGT}` });
      }
    }
    // ③ le matériel prévu sur les Schichten encore planifiées
    const welt = lauf && lauf.welt ? lauf.welt : null;
    if (!welt || !welt.material || offen === null) punkte.push({ name: "Material", stand: NICHT_GELESEN });
    else {
      const ids = new Set(offen.map((b) => b.engagementId));
      const zeilen = liste(welt.engagements).filter((e) => e && ids.has(e.engagementId)).flatMap((e) => liste(e.material));
      punkte.push(zeilen.length ? { name: "Material", stand: "offen", hinweis: `${anzahl(zeilen.length, "Materialposition", "Materialpositionen")} noch eingeplant` }
        : { name: "Material", stand: "erledigt", hinweis: "nichts mehr eingeplant" });
    }
  }
  for (const n of OHNE_QUELLE) punkte.push({ name: n, stand: NICHT_GELESEN });
  const zu = punkte.every((p) => p.stand === "erledigt");
  const gelesen = punkte.every((p) => p.stand !== NICHT_GELESEN);
  const liste1 = punkte.map((p) => `${p.name}: ${p.stand}${p.hinweis ? ` (${p.hinweis})` : ""}`).join("; ");
  const rest = restausgaben.length ? restausgaben.map((r) => r.text).join("; ") : name && haeuser ? "keine bekannt" : NICHT_GELESEN;
  const text = `Abschlussliste der Baustelle ${zu ? "belegt" : "offen"}: ${liste1} · Restausgaben: ${rest}`;
  return { dossierId: d.id, zu, gelesen, text, punkte, restausgaben };
}
