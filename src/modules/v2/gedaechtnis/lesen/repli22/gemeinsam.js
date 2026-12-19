// ============================================================
//  V2 · L6 GEDÄCHTNIS · lesen/repli22/gemeinsam.js (compte 2, I166, 19.12.2026) — ce que partagent les quatre lecteurs réels
//  du lot REPLI-22 (R15, R16, R17, R35). Modèle : le lecteur réel des factures (R25).
//  Chaque lecteur a SA clé (livrée AUS) et n'agit qu'avec `concept:v2_echte_daten_1217` AN. Lecture seule : un SELECT d'une clé
//  `app_state` (sous les droits déjà posés, `app_state_lesbar`) ou une fonction de lecture existante. Aucune migration, aucune
//  écriture. Source absente, illisible ou vide → « nicht gelesen » (jamais la Kopie, jamais 0).
//  Profil Mitarbeiter (et sans profil) : rien n'est lu. Aucun fichier de paie importé (banc : graphe d'import parcouru).
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";

export const ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const NICHT_GELESEN = "nicht gelesen";
export const KEIN_RECHT = "Keine Berechtigung für diese Ansicht: hier wird nichts angezeigt.";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
/** La clé des vraies données, « an » strict (chaque lecteur lit en plus SA clé, « an » strict, par schalterAn). */
export const echteDatenAn = () => an(ECHTE_DATEN);

/** Le droit : jamais pour un Mitarbeiter ni sans profil ; sinon le droit nommé (role_permissions sous fix:rollen_recht_1219),
 *  repli sur la liste. `rechte` = un ou plusieurs droits, tous exigés. */
export function darf(profil, rechte, liste) {
  const p = String(profil || "").trim();
  if (!p || p === "mitarbeiter") return false;
  try { return [].concat(rechte).every((r) => rechtOderListe1219(r, p, liste)); } catch { return false; }
}

const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
/** SELECT seul d'une clé app_state → l'objet, ou null (absente, illisible, JSON cassé, pas un objet). */
export async function kvLesen(client, key) {
  try {
    const { data, error } = await client.from("app_state").select("value").eq("key", key).maybeSingle();
    if (error || !data) return null;
    let v = data.value;
    if (typeof v === "string") { try { v = JSON.parse(v); } catch { return null; } }
    return objekt(v) ? v : null;
  } catch { return null; }
}

export const txt = (v) => (v == null ? "" : String(v)).trim();
// I172e (SELBST, refus de 67bf8b58b0) : jamais d'identifiant brut à l'écran. Sans nom : « eine Person » / « ein Fahrzeug » ;
// les sources sont nommées en allemand (jamais la clé app_state ni le nom de la fonction serveur).
export const EINE_PERSON = "eine Person";
export const EIN_FAHRZEUG = "ein Fahrzeug";
/** Le nom affiché d'une personne : son nom, sinon « eine Person » (jamais l'id). */
export const personDe = (name) => txt(name) || EINE_PERSON;
/** Le nom affiché d'un Fahrzeug : son Kennzeichen (ou nom), sinon « ein Fahrzeug » (jamais l'id). */
export const fahrzeugDe = (f) => { const n = txt(f && (f.kennzeichen || f.name)); return n || EIN_FAHRZEUG; };
export const QUELLE_DE = Object.freeze({ "state:fuhrpark": "Fuhrpark", "state:unterkunft": "Unterkünfte", "waechter_uhr_stand()": "Server-Uhr der Kontrollen" });
export const quelleDe = (k) => QUELLE_DE[k] || "weitere Quelle";
export const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
/** Un instant ou un jour → le jour de Berlin « AAAA-MM-JJ » (null si illisible). */
export function berlinTag(v) {
  const s = txt(v);
  if (!s) return null;
  if (ISO_TAG.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return ISO_TAG.test(t) ? t : null;
}
/** « AAAA-MM-JJ » → « TT.MM.JJJJ ». */
export const tagDe = (t) => (t && ISO_TAG.test(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "—");
/** Deux périodes de jours [von, bis] (bis vide = ouverte) se chevauchent-elles ? → { von, bis } ou null. */
export function ueberlappung(aVon, aBis, bVon, bBis) {
  if (!aVon || !bVon) return null;
  const von = aVon > bVon ? aVon : bVon;
  const enden = [aBis, bBis].filter(Boolean).sort();
  const bis = enden.length ? enden[0] : "";
  return !bis || von <= bis ? { von, bis } : null;
}
export const zeitraumDe = ({ von, bis }) => (bis ? `${tagDe(von)}–${tagDe(bis)}` : `ab ${tagDe(von)}`);
/** Le jour d'aujourd'hui à Berlin, + n jours. */
export function heutePlus(jetzt, n = 0) {
  const t = berlinTag(jetzt instanceof Date ? jetzt.toISOString() : jetzt) || berlinTag(new Date().toISOString());
  const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
