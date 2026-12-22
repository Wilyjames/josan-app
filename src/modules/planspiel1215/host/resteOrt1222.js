// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P8 (22.12.2026) — LES LOTS DU CONCEPT, LÀ OÙ LEUR TRAVAIL SE FAIT DANS LA VILLE. Clé
//  planspiel:reste_orte_1222 (AUS : aucun pied, rien n'est chargé, le Planspiel d'hier à l'octet). Cinq lieux existants, une
//  section en bas de chacun (registre host/innenPied1221.js) :
//   · Einsatzleitung  : les heures prévues sans projet sûr (concept 5.4) ;
//   · Material        : ce qui est vraiment libre au Lager, une pièce déjà sortie n'étant pas retirée deux fois (7.8) ;
//   · Projekte        : les alertes LV d'une même cause et leur portée sur les Schichten (4.2) ;
//   · Kommunikation   : ce qu'une réponse retire comme rappels (4.1) ;
//   · Gedächtnis      : la leçon des départs de nuit (15.2), et « amélioré ou seulement déplacé » (1.3).
//  Les calculs sont ceux des lots P1, P6 et P7 ; ce fichier choisit le lieu, juge le droit et met en forme.
//  PUR : aucune lecture, aucune horloge, aucune écriture. Non lu → null, jamais 0.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { reservierungenAbziehen } from "../../v2/ressourcen/doppelabzug1222.js";

export const RESTE_SCHALTER = "planspiel:reste_orte_1222";
export function resteOrteAn(an = schalterAn) { try { return an(RESTE_SCHALTER) === true; } catch { return false; } }

/** Les lieux de la ville → la section. Seulement les lieux d'un domaine, jamais ses signaux ni ses Abläufe un par un. */
export const ORTE = Object.freeze({
  "prof.einsatzleiter": "zuordnung", "ap.plan": "zuordnung", "mod.plan": "zuordnung", "kat.dom.planung": "zuordnung",
  "prof.material": "material", "bed.material": "material", "mod.material": "material", "mod.matverfolgung": "material",
  "prof.projektmanager": "projekte", "mod.projekte": "projekte", lv: "projekte",
  "org.stimme": "erinnerung", "ort.kanal": "erinnerung", "ap.komm": "erinnerung", "mod.bestaetigungen": "erinnerung",
  "org.gedaechtnis": "gedaechtnis",
});
export const resteTeil = (id) => (id != null && Object.prototype.hasOwnProperty.call(ORTE, String(id).trim()) ? ORTE[String(id).trim()] : null);

/** Le droit de chaque section : un écran que le profil ouvre déjà. Erinnerung ne montre aucune donnée : personne n'est exclu. */
const RECHT = Object.freeze({ zuordnung: ["plan"], material: ["material", "matverfolgung"], projekte: ["projekte"], erinnerung: [], gedaechtnis: ["plan"] });
export const teilErlaubt = (teil, rechte) => { const r = RECHT[teil]; return !!r && (!r.length || (Array.isArray(rechte) && r.some((x) => rechte.includes(x)))); };

const r2 = (n) => Math.round(n * 100) / 100;
export const zahl = (n) => r2(n).toLocaleString("de-DE");
export const datum = (iso) => String(iso).split("-").reverse().join(".");
export const mehr = (n, eins, viele) => `${zahl(n)} ${n === 1 ? eins : viele}`;
const norm = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");

// ---- Einsatzleitung ----
/** Les heures en trois parts : sûres, plusieurs projets possibles, aucun projet. `r` : nichtZugeordnet(), ou null. */
export function zuordnungBild(r) {
  if (!r || !r.projekte) return null;
  const [m, k] = r.projekte.gruppen, g = r.projekte;
  const sicher = r2(Math.max(0, g.gesamtStunden - m.stunden - k.stunden));
  return { gesamt: g.gesamtStunden, schichten: g.gesamtSchichten, teile: [
    { key: "sicher", titel: "Sicher einem Projekt zugeordnet", stunden: sicher, schichten: g.gesamtSchichten - m.schichten - k.schichten, faelle: [] },
    { key: "mehrdeutig", ...m }, { key: "kein_projekt", ...k }] };
}

// ---- Material ----
/**
 * Par article demandé par le plan à partir d'aujourd'hui : son jour le plus tendu. Une réservation prend d'abord ce qui est
 * déjà sur sa Baustelle (doppelabzug1222) ; le reste quitte le Lager.
 * @param q { artikel: [{ id, name, imLager, jeBaustelle }], reservierungen: [{ artikelId, menge, baustelle, tag }] } | null
 * @returns [{ id, name, tag, lager, draussen, geplant, schonDort, ausLager, frei, fehlt, abgleich }] | null
 */
export function materialBild(q) {
  if (!q || !Array.isArray(q.artikel) || !Array.isArray(q.reservierungen)) return null;
  const out = [];
  for (const a of q.artikel) {
    const jeTag = new Map();
    for (const r of q.reservierungen) if (r.artikelId === a.id && Number(r.menge) > 0) jeTag.set(r.tag, [...(jeTag.get(r.tag) || []), r]);
    if (!jeTag.size) continue;
    let eng = null;
    for (const [tag, liste] of [...jeTag].sort((x, y) => x[0].localeCompare(y[0]))) {
      const vorOrt = new Map(Object.entries(a.jeBaustelle || {}).map(([k, v]) => [norm(k), Number(v) || 0])), viel = 1e9;
      const x = reservierungenAbziehen({ lager: viel, vorOrt, reservierungen: liste });
      const ausLager = r2(viel - x.lager), geplant = r2(liste.reduce((n, r) => n + Number(r.menge), 0));
      if (!eng || ausLager > eng.ausLager) eng = { tag, geplant, ausLager, schonDort: r2(geplant - ausLager), abgleich: x.offen };
    }
    const lager = Number.isFinite(a.imLager) ? a.imLager : null;
    out.push({ id: a.id, name: a.name || "Artikel ohne Namen", lager, draussen: r2(Object.values(a.jeBaustelle || {}).reduce((n, v) => n + (Number(v) || 0), 0)), ...eng,
      frei: lager == null ? null : Math.max(0, r2(lager - eng.ausLager)), fehlt: lager == null ? null : Math.max(0, r2(eng.ausLager - lager)) });
  }
  return out.sort((a, b) => (b.fehlt || 0) - (a.fehlt || 0) || (a.frei == null ? -1 : a.frei) - (b.frei == null ? -1 : b.frei) || a.name.localeCompare(b.name, "de"));
}

// ---- Projekte ----
/** Une ligne par cause : combien d'alertes elle réunit et combien de Schichten elle touche, la plus lourde d'abord. */
export function lvBild(ursachen, karte) {
  if (!Array.isArray(ursachen)) return null;
  const gelesen = karte instanceof Map;
  return ursachen.map((u) => {
    const k = String(u.id).replace(/^lv-ursache:/, ""), g = gelesen ? karte.get(k) : null, n = /(\d+) Alarme?\b/.exec(String(u.grund || ""));
    return { id: u.id, name: u.name, alarme: n ? Number(n[1]) : 1, betroffen: Array.isArray(u.betroffen) ? u.betroffen : [], schichten: gelesen ? (g ? g.schichten : 0) : null,
      stunden: gelesen ? (g ? Math.round(g.minuten / 6) / 10 : 0) : null, ohneZeit: g ? g.ohneZeit : 0, unklar: g ? g.unklar : 0, von: g ? g.von : "", bis: g ? g.bis : "" };
  }).sort((a, b) => (b.stunden || 0) - (a.stunden || 0) || (b.schichten || 0) - (a.schichten || 0) || String(a.name).localeCompare(String(b.name), "de"));
}

// ---- Kommunikation ----
/** Ce que chaque réponse retire (migration 20261222140000, fiche concept-v2-erinnerung-antwort-1222). */
export const ANTWORTEN = Object.freeze([
  { key: "anforderung", antwort: "Jemand erledigt eine Anforderung", weg: "Seine offene Erinnerung geht. Haben alle geantwortet, geht auch die des Absenders." },
  { key: "checkin", antwort: "„Vor Ort“ oder „Feierabend“ ist gemeldet", weg: "Die Erinnerungen an Mitarbeiter, Sakra und Einsatzleitung für diese Schicht gehen." },
  { key: "meldung", antwort: "Eine Meldung wird zurückgezogen", weg: "Die Weiterleitung an die Geschäftsführung geht mit." },
  { key: "antrag", antwort: "Urlaub oder Tankanfrage ist entschieden", weg: "Die Nachfrage des Qualitätsmanagements geht. Bei einer Rückfrage bleibt sie." },
  { key: "aufgabe", antwort: "Eine Aufgabe bekommt eine andere Person", weg: "Die bisherige Person verliert ihre Frist-Erinnerung." },
]);
export const ERINNERUNG_REGEL = "concept:v2_erinnerung_antwort_1222";
export const regelAn = (an = schalterAn) => { try { return an(ERINNERUNG_REGEL) === true; } catch { return false; } };

// ---- Gedächtnis ----
/** Les départs confirmés tôt contre tard, toutes les plages réunies : combien sans changement de dernière minute. */
export function nachtBild(n) {
  if (!n || !n.lektion || !n.lektion.gelesen) return null;
  const summe = (seite) => n.lektion.gruppen.reduce((s, g) => ({ ohne: s.ohne + (g[seite].guenstig || 0), alle: s.alle + (g[seite].auswertbar || 0) }), { ohne: 0, alle: 0 });
  return { frueh: summe("frueh"), spaet: summe("spaet"), last: n.last ? n.last.text : "", zusatz: n.lektion.zusatz || [], text: n.lektion.text };
}
