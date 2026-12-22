// ============================================================
//  V2 · RESSOURCEN · plaetze1222.js (C2-KONZEPT-RESTE, AU-6.18 et AU-4.2e, 22.12.2026) — LES PLACES D'UNE ÉQUIPE, CONDUCTEUR COMPRIS.
//  Clé fix:v2_fahrzeug_plaetze_1222 (AUS). Trois défauts, chacun avec son banc :
//   1. l'app enregistre les places PASSAGERS (fahrgemeinschaft/logic.js `sitzplaetze`, conducteur non compris) ; la V2 les lisait
//      comme places totales : cinq personnes dans une voiture à cinq sièges étaient « nicht möglich » ;
//   2. une équipe plus grande qu'un véhicule était « nicht möglich » même avec deux voitures et deux conducteurs ;
//   3. le véhicule nommé était le premier de la liste, pas celui que l'équipe tient déjà.
//  Un véhicule = un conducteur au permis valable : deux voitures avec un seul conducteur ne suffisent pas.
//  Fiche : docs/schalter/fix-v2-fahrzeug-plaetze-1222.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_FAHRZEUG_PLAETZE_1222 = "fix:v2_fahrzeug_plaetze_1222";
export const plaetzeAn = () => { try { return schalterAn(V2_FAHRZEUG_PLAETZE_1222) === true; } catch { return false; } };

/** Places passagers de l'app → places totales du moteur. Inconnu reste inconnu. AUS : la valeur d'avant. */
export const mitFahrerPlatz = (mitfahrer) => (plaetzeAn() && Number(mitfahrer) > 0 ? Number(mitfahrer) + 1 : mitfahrer);

const sitzeVon = (f) => { const e = (f && f.eigenschaften) || {}, n = e.sitze == null ? NaN : Number(e.sitze); return Number.isFinite(n) ? n : null; };
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** L'équipe tient-elle ce véhicule pendant sa Schicht ? */
export const eigenes = (f, bedarf, belegt, ueberlappt) => (belegt || []).some((z) => z && z.ressourceId === f.id && z.personId && (bedarf.personIds || []).includes(z.personId) && ueberlappt(z.segment, bedarf.segment));

/** Les candidats dans l'ordre : celui de l'équipe, puis le plus petit qui suffit. `l` : [{ f, e }] */
export const geordnet = (l, bedarf, belegt, ueberlappt) => l.map((x) => ({ x, own: eigenes(x.f, bedarf, belegt, ueberlappt) ? 0 : 1, n: sitzeVon(x.f) ?? 99 }))
  .sort((a, b) => a.own - b.own || a.n - b.n || cmp(a.x.f.id, b.x.f.id)).map((y) => y.x);

/**
 * Plusieurs véhicules pour une équipe : ceux qu'elle tient d'abord, puis les plus grands ; un conducteur par véhicule.
 * @param kandidaten [{ f, e:{ ok, sicher, gruende }, own }] admissibles pour UNE personne, non pris par une autre équipe
 * → { fahrzeuge, sicher, plaetze, reicht, fahrerFehlen } ; `reicht` false → `plaetze` = toutes les places qui existent
 */
export function mehrereFahrzeuge(kandidaten, bedarf) {
  const n = Math.max(1, Number(bedarf.personen) || 1);
  const l = kandidaten.filter((k) => sitzeVon(k.f) > 0);
  const gross = (a, b) => sitzeVon(b.f) - sitzeVon(a.f) || cmp(a.f.id, b.f.id);
  const nimm = (folge) => { const g = []; let s = 0; for (const k of folge) { if (s >= n) break; g.push(k); s += sitzeVon(k.f); } return { g, s }; };
  const fahrer = Array.isArray(bedarf.fahrer) ? bedarf.fahrer : [];
  const gueltig = fahrer.filter((x) => x && x.fuehrerschein === "gueltig").length, offen = fahrer.filter((x) => x && x.fuehrerschein === "unbekannt").length;
  let w = nimm([...l].sort((a, b) => (b.own ? 1 : 0) - (a.own ? 1 : 0) || gross(a, b)));
  if (w.s < n) return { fahrzeuge: [], sicher: false, plaetze: w.s, reicht: false, fahrerFehlen: 0 };
  if (w.g.length > gueltig + offen) w = nimm([...l].sort(gross));   // le moins de voitures = le moins de conducteurs
  const fahrerFehlen = Math.max(0, w.g.length - gueltig - offen);
  return { fahrzeuge: w.g, sicher: w.g.every((k) => k.e.sicher) && w.g.length <= gueltig, plaetze: w.s, reicht: true, fahrerFehlen };
}

export const PLAETZE_TEXT = Object.freeze({
  MEHRERE: (k, n, namen) => `${k} Fahrzeuge für ${n} Personen, je ein Fahrer: ${namen}`,
  ZU_WENIG: (p, n) => `${p} ${p === 1 ? "Platz" : "Plätze"} mit Fahrerplatz für ${n} Personen, ${n - p} ${n - p === 1 ? "fehlt" : "fehlen"}`,
  FAHRER: (k, n) => `${k} Fahrzeuge nötig, ${n} ${n === 1 ? "Fahrer fehlt" : "Fahrer fehlen"}`,
  OFFEN: "Nicht jeder Fahrer hat einen geprüften Führerschein",
});
