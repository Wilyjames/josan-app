// ============================================================
//  S5-LAGE · 23.12.2026 — LE NOMBRE OUI, LE TITRE NON (MA-2 ; COORD4 : aucun droit changé).
//  Le serveur partage les faits entre collègues : le titre d'une Abweichung arrivait chez Lohn, Statistiker ou Fahrgemeinschaft, à qui le registre
//  ne la montre pas (lib/audit/nichtkonformitaeten.js#nkSichtbarFuer : évaluer ou traiter). Le fait reste, donc le nombre ; son titre, son lieu, la
//  personne et la cause sortent. Un préavis (« Frist morgen: … ») porte le titre du fait qu'il annonce : pareil. PUR, sauf la carte des droits.
// ============================================================
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { nurWerKann } from "./werKann1224.js";

const SATZ = Object.freeze({
  nk_bewertung_offen: "Eine Abweichung ist noch nicht bewertet",
  nk_massnahme_fehlt: "Zu einer Abweichung fehlt eine Maßnahme",
  nk_frist_ueberschritten: "Eine Maßnahme zu einer Abweichung ist überfällig",
  nk_wirksamkeit_offen: "Ob eine Maßnahme gewirkt hat, ist noch nicht geprüft",
});
const GRUND = "Den Inhalt kennt das Qualitätsmanagement.";
export const siehtAbweichungen = (profil) => ["nichtkonformitaet", "nichtkonformitaet_massnahme"].some((b) => darfSchreiben(b, profil, schreibRechteAktuell()));
const nkRegel = (f) => [f && f.regel, f && f.daten && f.daten.quelle_regel].map((r) => String(r || "")).find((r) => /^nk_/.test(r)) || null;
/** Un fait du serveur, sans ce que le registre ne montrerait pas ; tout autre fait : le même objet. */
function ohneTitel(f) {
  const r = nkRegel(f); if (!r) return f;
  const kopf = (/^Frist (?:heute|morgen): /.exec(String(f.titel || "")) || [""])[0], satz = kopf + (SATZ[r] || "Eine Abweichung ist offen"), d = f.daten && typeof f.daten === "object" ? f.daten : {}, daten = { text: satz, ursache: GRUND };
  for (const k of ["ic", "ziel", "anker", "anzahl", "stand", "quelle_fakt", "quelle_regel"]) if (d[k] != null) daten[k] = d[k];
  return { ...f, titel: satz, daten, ...("objekt_ref" in f ? { objekt_art: null, objekt_ref: null } : {}) };
}
/** Les faits tels que ce profil (ou l'un des profils du compte) a le droit de les lire. Personne ne perd un fait, sauf une règle à qui il manque le droit d'y répondre (werKann1224.js, sa clé). */
export const faktenFuer = (profile, roh) => { const fakten = nurWerKann(profile, roh); return !Array.isArray(fakten) || [].concat(profile).some(siehtAbweichungen) || !fakten.some(nkRegel) ? fakten : fakten.map(ohneTitel); };
