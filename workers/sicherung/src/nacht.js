// =============================================================================
// T18 (C) · LA NUIT DU WORKER — cœur PUR (décision du propriétaire, 14:08Z ; étude chef-serveur-2).
// Aucune dépendance au réseau : `abfrage(sql, params) → lignes` (Postgres, rôle sicherung_robot)
// et `fach` (la liaison R2 native : head / put / get) sont donnés par index.js — ou par le banc.
//
//  ① la clé PUBLIQUE est contrôlée d'abord (une clé privée dans le Worker = refus, rien n'est fait) ;
//  ② la photo du jour dans la base (sicherung_taeglich, idempotente ; le pg_cron de 401800 la fait aussi) ;
//  ③ l'export (sicherung_export_buendel), borné : au-delà de GRENZE octets la nuit S'ARRÊTE et le dit
//     (128 Mo de mémoire dans un Worker : découper par table AVANT d'y arriver, mesure n°1 de l'étude) ;
//  ④ contrôle du paquet (buendel.mjs), chiffrement hybride (hybrid.mjs : le Worker ne peut PAS relire) ;
//  ⑤ R2 : la quotidienne posée si elle manque, la mensuelle posée si le mois n'en a pas — jamais
//     d'écrasement (le verrou du compartiment le garantit aussi), jamais d'effacement ;
//  ⑥ la PREUVE : la quotidienne RELUE sur R2, SHA-256 = celui envoyé (ou, jour rejoué, celui qu'elle
//     porte depuis son premier envoi) ; sinon erreur, rien n'est confirmé, rien ne sort de la base ;
//  ⑦ sicherung_nacht_abschluss(tag, somme) : la preuve, PUIS la sortie des photos archivées prouvées.
// Le résultat ne porte que des nombres et des noms d'objets (journal du Worker).
// =============================================================================
import { schluesselFuer } from "../../../scripts/sicherung/schluessel.mjs";
import { buendelPruefen, zusammenfassung } from "../../../scripts/sicherung/buendel.mjs";
import { hybridVerschluesseln, sha256Hex, jwkPruefen } from "../../../scripts/sicherung/hybrid.mjs";

export const GRENZE = 64 * 1024 * 1024;

/** Le jour de Berlin d'un instant (AAAA-MM-JJ) : 01:17 UTC = 02:17 (hiver) ou 03:17 (été), même date. */
export const berlinTag = (jetzt) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);

async function legen(fach, schluessel, datei, meta) {
  if (await fach.head(schluessel)) return "schon_da";
  await fach.put(schluessel, datei, { customMetadata: meta, httpMetadata: { contentType: "application/octet-stream" } });
  return "neu";
}

export async function nacht({ abfrage, fach, oeffentlichJwk, jetzt = new Date(), grenze = GRENZE }) {
  jwkPruefen(oeffentlichJwk, false);                                                         // ①
  const tag = berlinTag(jetzt);
  const k = schluesselFuer(tag);
  await abfrage("select public.sicherung_taeglich($1::date) r", [tag]);                      // ②
  const text = (await abfrage("select public.sicherung_export_buendel()::text t"))[0].t;     // ③
  const roh = new TextEncoder().encode(text);
  if (roh.length > grenze) throw new Error(`T18: Export ${roh.length} Byte > Grenze ${grenze} — nach Tabellen teilen, nichts gesendet`);
  const info = zusammenfassung(buendelPruefen(text));                                        // ④
  const datei = await hybridVerschluesseln(roh, oeffentlichJwk);
  const sha = await sha256Hex(datei);
  const meta = { sha256: sha, schema: String(info.schema ?? ""), tabellen: String(info.tabellen), zeilen: String(info.zeilen) };
  const taeglich = await legen(fach, k.taeglich, datei, meta);                               // ⑤
  const monatlich = await legen(fach, k.monatlich, datei, meta);
  const zurueck = await fach.get(k.taeglich);                                                // ⑥
  if (!zurueck) throw new Error(`T18: ${k.taeglich} nicht lesbar auf R2 (keine Bestätigung)`);
  const r2Pruefsumme = await sha256Hex(new Uint8Array(await zurueck.arrayBuffer()));
  const soll = taeglich === "neu" ? sha : zurueck.customMetadata && zurueck.customMetadata.sha256;
  if (!soll || r2Pruefsumme !== soll) throw new Error(`T18: R2-Nachlesen von ${k.taeglich} stimmt nicht (keine Bestätigung)`);
  const ab = (await abfrage("select public.sicherung_nacht_abschluss($1::date, $2) r", [tag, r2Pruefsumme]))[0].r;   // ⑦
  return { tag, taeglich: { schluessel: k.taeglich, stand: taeglich }, monatlich: { schluessel: k.monatlich, stand: monatlich },
           bytes: datei.length, sha256: sha, r2Pruefsumme, tabellen: info.tabellen, zeilen: info.zeilen,
           bestaetigt: ab.bestaetigt, geleert: ab.geleert };
}
