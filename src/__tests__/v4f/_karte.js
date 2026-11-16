// ============================================================
//  V4.f (16.11.2026, DIAG, règle R9) — l'essai de geste de la vague paie V4
//  se joue sous la carte read_from ENTIÈRE, jamais une clé isolée.
//    AVANT = carte cible « après V3 » (aaab743c486c) ;
//    APRES = carte cible « après V4 » (6ec8b969c1db, 33 clés de plus).
//  Les cartes sont lues dans V4F_KARTEN (dossier qui porte
//  read-from-cible-43-apres-V3.json et …-V4.json) ; sans lui, les bancs se
//  sautent avec leur raison (jamais un vert inventé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const DIR = process.env.V4F_KARTEN || "";
const datei = (n) => path.join(DIR, `read-from-cible-43-apres-${n}.json`);
export const DA = !!DIR && fs.existsSync(datei("V3")) && fs.existsSync(datei("V4"));
const lade = (n) => { const j = JSON.parse(fs.readFileSync(datei(n), "utf8")); return j.read_from || j; };
export const MD5 = DA ? Object.fromEntries(["V3", "V4"].map((n) => [n, crypto.createHash("md5").update(fs.readFileSync(datei(n))).digest("hex").slice(0, 12)])) : {};
export const KARTEN = DA ? { AVANT: lade("V3"), APRES: lade("V4") } : { AVANT: {}, APRES: {} };
/** La carte ENTIÈRE dans app_config.read_from (PGlite). */
export const karteSetzen = (db, karte) => db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
/** La carte ENTIÈRE côté client (backendFlag). */
export const clientKarte = (karte) => _readFromFuerBank(karte ? { ...karte } : {});
/** Les 33 clés que V4 pose (calculées, pas recopiées). */
export const V4_KLEFS = Object.keys(KARTEN.APRES).filter((k) => JSON.stringify(KARTEN.APRES[k]) !== JSON.stringify(KARTEN.AVANT[k])).sort();
