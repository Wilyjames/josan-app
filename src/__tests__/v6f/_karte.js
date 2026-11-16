// ============================================================
//  V6.f (16.11.2026, DIAG, règle R9) — l'essai de geste de la vague V6 se joue
//  sous la carte read_from ENTIÈRE, jamais une clé isolée.
//    AVANT = carte prod « après V5b » (815 clés, fichier 070b40f4bbfb) ;
//    APRES = cette carte + les 13 clés de V6 (828 clés).
//  Cartes lues dans V6F_KARTEN (dossier travail/M4/controle du bus) ; sans lui,
//  bancs sautés avec leur raison.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const DIR = process.env.V6F_KARTEN || "";
const datei = (n) => path.join(DIR, `read-from-cible-43-apres-${n}.json`);
export const DA = !!DIR && fs.existsSync(datei("V5b.12")) && fs.existsSync(datei("V6"));
const lade = (n) => { const j = JSON.parse(fs.readFileSync(datei(n), "utf8")); return j.read_from || j; };
export const MD5 = DA ? Object.fromEntries(["V5b.12", "V6"].map((n) => [n, crypto.createHash("md5").update(fs.readFileSync(datei(n))).digest("hex").slice(0, 12)])) : {};
export const KARTEN = DA ? { AVANT: lade("V5b.12"), APRES: lade("V6") } : { AVANT: {}, APRES: {} };
export const karteSetzen = (db, karte) => db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
export const clientKarte = (karte) => _readFromFuerBank(karte ? { ...karte } : {});
/** Les clés que V6 pose (calculées, pas recopiées). */
export const V6_KLEFS = Object.keys(KARTEN.APRES).filter((k) => JSON.stringify(KARTEN.APRES[k]) !== JSON.stringify(KARTEN.AVANT[k])).sort();
/** La liste de M6 (journal-allumage/V6-patch.json), recopiée pour la comparer au calcul. */
export const V6_PATCH = Object.freeze({
  "abschluss.durchfuehrung_pflicht": "an", "abschluss.erzwungen_mit_notiz": "an", "abschluss:lohnkosten_beim_abschluss": "an",
  "abwesenheit:krank_df_zuruecknehmen": "an", "fuhrpark:bussgeld_abzug": "an", "lohn.aussendienst_monatssperre": "ein",
  "lohn:azk_lesefehler_sperre": "an", "lohn:azk_vormonat_grund_folgemonat": "an", "lohn:buero_freigabe_tueren": "an",
  "lohn:bulletin_bis_heute": "an", "lohn:freigabe_sperre_lesefehler": "an", "lohn:pruef_vertrag_volumen": "an",
  "lohn:vma_regel_geschlossen": "an",
});
