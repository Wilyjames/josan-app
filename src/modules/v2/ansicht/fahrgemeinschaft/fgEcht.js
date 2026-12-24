// ============================================================
//  V2 · ANSICHT · fahrgemeinschaft/fgEcht.js (compte 2, I167c, 19.12.2026) — LE LECTEUR RÉEL des propositions de covoiturage
//  pour R58 (concept §18.4 : « Covoiturage du lendemain, conducteur changé » → dernière analyse et son déclencheur ; recalcul ;
//  aucune confirmation déduite). Moteur : ausfuehrung/wirkung.js `fgStand` (inchangé). Clé `concept:v2_fg_echt_1219`, livrée AUS ;
//  agit seulement avec `concept:v2_echte_daten_1217` AN. AUS (l'une des deux) : `fgEchtLesen` rend `{ aus: true }` sans rien lire.
//  Aucun fichier de l'app n'importe ce fichier : app identique à l'octet. Fiche docs/schalter/concept-v2-fg-echt-1219.md.
//  Source : ce que l'app a DÉJÀ déposé dans appStand —
//   · `fgVorschlaege` = la valeur brute de `state:fahrgemeinschaft_vorschlaege` (fahrgemeinschaft/repository.js:589, cité sans
//     importer ce fichier) : `vorschlaege[]` (datum, baustelle, fahrer.maId, fahrzeugId, status « Vorschlag ») et `staende`
//     (heure de la dernière analyse PAR jour × Baustelle, repository.js vorschlagWert, U8 31.10.2026). Ce champ n'entre dans
//     appStand qu'avec le patch docs/plan-1217/compte2/besoins/I167c/r58-fg/ (zone anschluss, compte 1) ; sans lui :
//     « Fahrgemeinschaft: nicht gelesen », jamais la copie ;
//   · `fuhrpark.zuordnungen` (déjà déposé par anschluss/zusatz.js) : le conducteur ACTUEL du véhicule ce jour-là.
//  Le déclencheur de l'analyse n'est pas enregistré par l'app → « Auslöser: nicht gespeichert », jamais inventé.
//  Une proposition n'est jamais une confirmation (une proposition confirmée QUITTE cette clé, repository.entfernen « bestätigt »).
//  Affiché : le jour, la Baustelle, l'heure de la dernière analyse, le statut. JAMAIS un nom ni un kilométrage.
//  Profils : DETAIL.fahrzeug (fuhrpark, fahrgemeinschaft, einsatzleiter, chefin) ; tout autre profil : rien n'est lu.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { appStand } from "../../anschluss/appStand.js";
import { DETAIL } from "../../propagation/sichtbarkeit.js";
import { fgStand } from "../../ausfuehrung/wirkung.js";

export const V2_FG_ECHT = "concept:v2_fg_echt_1219";
const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const fgEchtAn = () => an(V2_FG_ECHT) && an(ECHTE_DATEN);
const txt = (v) => (v == null ? "" : String(v)).trim();
export const darfFg = (profil) => DETAIL.fahrzeug.includes(txt(profil));

export const NICHT_GELESEN = "Fahrgemeinschaft: nicht gelesen";
export const KEIN_RECHT = "Keine Berechtigung für Fahrgemeinschaften: hier wird nichts angezeigt.";
export const AUSLOESER = "Auslöser: nicht gespeichert";
export const FAHRER_UNGEMESSEN = "Fahrerwechsel seit der Analyse: nicht gemessen (Fuhrpark nicht gelesen)"; /** N6 24.12 : nennt der Vorschlag kein Fahrzeug, sagt es der Fuhrpark : das Fahrzeug, das der vorgeschlagene Fahrer an diesem Tag hat. */
function ausFuhrpark(fuhrpark, v, tag) {
  if (!fuhrpark || !Array.isArray(fuhrpark.zuordnungen)) return FAHRER_UNGEMESSEN;
  const id = txt(v.fahrer && v.fahrer.maId); if (!id) return "Der Vorschlag nennt noch keinen Fahrer";
  const z = fuhrpark.zuordnungen.find((x) => x && txt(x.mitarbeiterId) === id && txt(x.von).slice(0, 10) <= tag && (!txt(x.bis) || txt(x.bis).slice(0, 10) >= tag));
  if (!z) return "Der Fahrer hat an diesem Tag kein Fahrzeug im Fuhrpark";
  const f = (Array.isArray(fuhrpark.fahrzeuge) ? fuhrpark.fahrzeuge : []).find((x) => x && txt(x.id) === txt(z.fahrzeugId));
  return `Fahrer unverändert, Fahrzeug laut Fuhrpark: ${txt(f && f.kennzeichen) || "zugeordnet"}`;
}
const ISO = /^\d{4}-\d{2}-\d{2}$/;
// = slugig de fahrgemeinschaft/glocken.js:22 (recopié à l'identique, non importé) — même clé de Bereich que repository.vorschlagBereich.
const slug = (s) => String(s || "").trim().toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-");
const tagDe = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
const BERLIN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export function zeitDe(iso) {
  const ms = Date.parse(txt(iso)); if (!Number.isFinite(ms)) return null;
  const p = Object.fromEntries(BERLIN.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute} Uhr`;
}
const heuteBerlin = () => { const p = Object.fromEntries(BERLIN.formatToParts(new Date()).map((x) => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}`; };

/** Le conducteur du véhicule ce jour-là d'après les Zuordnungen du Fuhrpark (null = personne) ; undefined = Fuhrpark non lu. */
export function fahrerAmTag(fuhrpark, fahrzeugId, tag) {
  if (!fuhrpark || !Array.isArray(fuhrpark.zuordnungen)) return undefined;
  const z = fuhrpark.zuordnungen.find((x) => x && txt(x.fahrzeugId) === txt(fahrzeugId) && txt(x.mitarbeiterId)
    && txt(x.von).slice(0, 10) <= tag && (!txt(x.bis) || txt(x.bis).slice(0, 10) >= tag));
  return z ? txt(z.mitarbeiterId) : null;
}

/** PUR : la valeur de state:fahrgemeinschaft_vorschlaege (+ Fuhrpark) → les propositions à venir et leur statut (fgStand). null si non lue. */
export function fgZeilen(wert, { fuhrpark = null, heute } = {}) {
  if (!wert || typeof wert !== "object" || !Array.isArray(wert.vorschlaege)) return null;
  const staende = wert.staende && typeof wert.staende === "object" && !Array.isArray(wert.staende) ? wert.staende : {};
  const ab = txt(heute).slice(0, 10);
  return wert.vorschlaege
    .filter((v) => v && ISO.test(txt(v.datum).slice(0, 10)) && txt(v.datum).slice(0, 10) >= ab && txt(v.status || "Vorschlag") === "Vorschlag")
    .map((v) => {
      const tag = txt(v.datum).slice(0, 10);
      const zeit = staende[`${tag}|${slug(v.baustelle)}`] || txt(v.ts) || txt(wert.stand) || null;
      const jetzt = v.fahrzeugId ? fahrerAmTag(fuhrpark, v.fahrzeugId, tag) : undefined;
      const s = fgStand({ analyse: { zeit, ausloeser: "", basis: { fahrer: txt(v.fahrer && v.fahrer.maId) || null } },
        basisJetzt: jetzt === undefined ? null : { fahrer: jetzt }, bestaetigt: false });
      const teile = [s.text, `Letzte Analyse: ${zeitDe(zeit) || "nicht gespeichert"}`, AUSLOESER];
      if (jetzt === undefined) teile.push(v.fahrzeugId ? FAHRER_UNGEMESSEN : ausFuhrpark(fuhrpark, v, tag));
      return { tag: tagDe(tag), sortier: tag, baustelle: txt(v.baustelle), stand: s.stand, bestaetigt: s.bestaetigt, text: teile.join(" · ") };
    })
    .sort((x, y) => (x.sortier < y.sortier ? -1 : x.sortier > y.sortier ? 1 : x.baustelle < y.baustelle ? -1 : 1))
    .map(({ sortier, ...z }) => z);
}

/** → { aus: true } | { aus: false, recht: false, text } | { aus: false, recht: true, gelesen: false, text }
 *    | { aus: false, recht: true, gelesen: true, zeilen, text } */
export function fgEchtLesen({ profil = "", stand = undefined, heute = undefined } = {}) {
  if (!fgEchtAn()) return { aus: true };
  if (!darfFg(profil)) return { aus: false, recht: false, text: KEIN_RECHT };
  let s = stand;
  if (s === undefined) { try { s = appStand(); } catch { s = null; } }
  const zeilen = fgZeilen(s && s.fgVorschlaege, { fuhrpark: s && s.fuhrpark, heute: heute || heuteBerlin() });
  if (!zeilen) return { aus: false, recht: true, gelesen: false, text: NICHT_GELESEN };
  const neu = zeilen.filter((z) => z.stand === "neu_berechnen").length;
  return { aus: false, recht: true, gelesen: true, zeilen,
    text: `${zeilen.length} Vorschl${zeilen.length === 1 ? "ag" : "äge"} · ${neu} neu zu berechnen · 0 bestätigt (ein Vorschlag ist keine Bestätigung)` };
}
