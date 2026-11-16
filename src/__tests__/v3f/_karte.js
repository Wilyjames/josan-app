// ============================================================
//  V3.f (16.11.2026, DIAG, règle R9) — l'essai de geste de la vague paie V3
//  se joue sous la carte read_from ENTIÈRE, jamais une clé isolée (leçon
//  HF2.b : une clé voisine peut fermer une écriture).
//    AVANT = carte cible « après V2 » (l'état du staging avant V3) ;
//    APRES = carte cible « après V3 » (aaab743c486c, 37 clés de plus).
//  Les cartes sont lues dans V3F_KARTEN (dossier qui porte
//  read-from-cible-43-apres-V2.json et …-V3.json) ; sans lui, les bancs se
//  sautent avec leur raison (jamais un vert inventé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const DIR = process.env.V3F_KARTEN || "";
const datei = (n) => path.join(DIR, `read-from-cible-43-apres-${n}.json`);
export const DA = !!DIR && fs.existsSync(datei("V2")) && fs.existsSync(datei("V3"));
const lade = (n) => { const j = JSON.parse(fs.readFileSync(datei(n), "utf8")); return j.read_from || j; };
export const KARTEN = DA ? { AVANT: lade("V2"), APRES: lade("V3") } : { AVANT: {}, APRES: {} };
/** La carte ENTIÈRE dans app_config.read_from (PGlite). */
export const karteSetzen = (db, karte) => db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
/** La carte ENTIÈRE côté client (backendFlag) ; null = remise à zéro. */
export const clientKarte = (karte) => _readFromFuerBank(karte ? { ...karte } : {});
/** Les 37 clés que V3 pose (calculées, pas recopiées). */
export const V3_KLEFS = Object.keys(KARTEN.APRES).filter((k) => JSON.stringify(KARTEN.APRES[k]) !== JSON.stringify(KARTEN.AVANT[k])).sort();
