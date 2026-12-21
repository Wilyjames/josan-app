// ============================================================
//  V5.f (16.11.2026, DIAG, règle R9) — l'essai de geste de la vague V5 se joue
//  sous la carte read_from ENTIÈRE, jamais une clé isolée.
//    AVANT = carte cible « après V4 » (6ec8b969c1db) ;
//    APRES = carte cible « après V5 » (eed6182cfd61, 165 clés de plus).
//  Cartes lues dans V5F_KARTEN ; sans lui, bancs sautés avec leur raison.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const DIR = process.env.V5F_KARTEN || "";
const datei = (n) => path.join(DIR, `read-from-cible-43-apres-${n}.json`);
export const DA = !!DIR && fs.existsSync(datei("V4")) && fs.existsSync(datei("V5"));
const lade = (n) => { const j = JSON.parse(fs.readFileSync(datei(n), "utf8")); return j.read_from || j; };
export const MD5 = DA ? Object.fromEntries(["V4", "V5"].map((n) => [n, crypto.createHash("md5").update(fs.readFileSync(datei(n))).digest("hex").slice(0, 12)])) : {};
export const KARTEN = DA ? { AVANT: lade("V4"), APRES: lade("V5") } : { AVANT: {}, APRES: {} };
export const karteSetzen = (db, karte) => db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
export const clientKarte = (karte) => _readFromFuerBank(karte ? { ...karte } : {});
/** Les 165 clés que V5 pose (calculées, pas recopiées). */
export const V5_KLEFS = Object.keys(KARTEN.APRES).filter((k) => JSON.stringify(KARTEN.APRES[k]) !== JSON.stringify(KARTEN.AVANT[k])).sort();
