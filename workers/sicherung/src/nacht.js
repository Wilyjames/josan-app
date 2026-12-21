// =============================================================================
// T18 (C) · LA NUIT DU WORKER — cœur PUR (décision du propriétaire, 14:08Z ; étude chef-serveur-2).
// Aucune dépendance au réseau : `abfrage(sql, params) → lignes` (Postgres, rôle sicherung_robot)
// et `fach` (la liaison R2 native : head / put / get) sont donnés par index.js — ou par le banc.
//
//  ① la clé PUBLIQUE est contrôlée d'abord (une clé privée dans le Worker = refus, rien n'est fait) ;
//  ② la photo du jour dans la base (sicherung_taeglich, idempotente ; le pg_cron de 432690 la fait aussi) ;
//  ③ l'export (sicherung_export_buendel) lu en ::text (jamais en jsonb parsé), BORNÉ EN SQL AVANT le transfert :
//     la base mesure octet_length et ne rend le texte que sous GRENZE (24 Mo : marge ×4–5 dans 128 Mo — UTF-16,
//     gzip, tampon chiffré ; avis chef-serveur-2). Au-delà la nuit S'ARRÊTE, rien n'est transféré : l'export
//     par table devient obligatoire. FRAÎCHEUR : l'export porte erstellt_am = now() de la base ; s'il a plus de
//     FRISCH ms (15 min) à l'horloge du Worker, c'est une copie (cache Hyperdrive) → arrêt, aucune preuve ;
//  ④ contrôle du paquet (buendel.mjs), chiffrement hybride (hybrid.mjs : le Worker ne peut PAS relire) ;
//  ⑤ R2 : la quotidienne posée si elle manque, la mensuelle posée si le mois n'en a pas — jamais
//     d'écrasement (le verrou du compartiment le garantit aussi), jamais d'effacement ;
//  ⑥ la PREUVE : la quotidienne RELUE sur R2 (hachée EN FLUX par crypto.DigestStream dans le Worker ; tampon
//     dans Node, au banc), SHA-256 = celui envoyé (ou, jour rejoué, celui qu'elle porte depuis son premier
//     envoi) ; sinon erreur, rien n'est confirmé, rien ne sort de la base ;
//  ⑦ sicherung_nacht_abschluss(tag, somme) : la preuve, PUIS la sortie des photos archivées prouvées.
// Le résultat ne porte que des nombres et des noms d'objets (journal du Worker).
// =============================================================================
import { schluesselFuer } from "../../../scripts/sicherung/schluessel.mjs";
import { buendelPruefen, zusammenfassung } from "../../../scripts/sicherung/buendel.mjs";
import { hybridVerschluesseln, sha256Hex, jwkPruefen } from "../../../scripts/sicherung/hybrid.mjs";

export const GRENZE = 24 * 1024 * 1024;
export const FRISCH = 15 * 60 * 1000;

/** SHA-256 du corps d'un objet R2 : en flux si le runtime l'offre (Workers), sinon par tampon. */
async function koerperSha(obj) {
  const DS = globalThis.crypto && globalThis.crypto.DigestStream;
  if (DS && obj.body) {
    const d = new DS("SHA-256");
    await obj.body.pipeTo(d);
    return [...new Uint8Array(await d.digest)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  return sha256Hex(new Uint8Array(await obj.arrayBuffer()));
}

/** Le jour de Berlin d'un instant (AAAA-MM-JJ) : 01:17 UTC = 02:17 (hiver) ou 03:17 (été), même date. */
export const berlinTag = (jetzt) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);

async function legen(fach, schluessel, datei, meta) {
  if (await fach.head(schluessel)) return "schon_da";
  await fach.put(schluessel, datei, { customMetadata: meta, httpMetadata: { contentType: "application/octet-stream" } });
  return "neu";
}

export async function nacht({ abfrage, fach, oeffentlichJwk, jetzt = new Date(), grenze = GRENZE, frisch = FRISCH, uhr = () => Date.now() }) {
  jwkPruefen(oeffentlichJwk, false);                                                         // ①
  const tag = berlinTag(jetzt);
  const k = schluesselFuer(tag);
  await abfrage("select public.sicherung_taeglich($1::date) r", [tag]);                      // ②
  const [ex] = await abfrage(                                                                // ③
    "with e as materialized (select public.sicherung_export_buendel()::text t) select octet_length(t)::bigint n, case when octet_length(t) <= $1 then t end t from e",   // un seul calcul
    [grenze]);
  const n = Number(ex.n);
  if (ex.t == null) throw new Error(`T18: Export ${n} Byte > Grenze ${grenze} — nach Tabellen teilen, nichts übertragen, nichts gesendet`);
  const b = buendelPruefen(ex.t);                                                            // ④
  const alter = uhr() - Date.parse(b.erstellt_am);   // l'horloge réelle du Worker, pas l'heure prévue du cron
  if (!(Math.abs(alter) <= frisch)) throw new Error(`T18: Export nicht frisch (erstellt_am ${b.erstellt_am}) — Hyperdrive-Cache? nichts gesendet`);
  const info = zusammenfassung(b);
  const roh = new TextEncoder().encode(ex.t);
  const datei = await hybridVerschluesseln(roh, oeffentlichJwk);
  const sha = await sha256Hex(datei);
  const meta = { sha256: sha, schema: String(info.schema ?? ""), tabellen: String(info.tabellen), zeilen: String(info.zeilen) };
  const taeglich = await legen(fach, k.taeglich, datei, meta);                               // ⑤
  const monatlich = await legen(fach, k.monatlich, datei, meta);
  const zurueck = await fach.get(k.taeglich);                                                // ⑥
  if (!zurueck) throw new Error(`T18: ${k.taeglich} nicht lesbar auf R2 (keine Bestätigung)`);
  const r2Pruefsumme = await koerperSha(zurueck);
  const soll = taeglich === "neu" ? sha : zurueck.customMetadata && zurueck.customMetadata.sha256;
  if (!soll || r2Pruefsumme !== soll) throw new Error(`T18: R2-Nachlesen von ${k.taeglich} stimmt nicht (keine Bestätigung)`);
  const ab = (await abfrage("select public.sicherung_nacht_abschluss($1::date, $2) r", [tag, r2Pruefsumme]))[0].r;   // ⑦
  return { tag, taeglich: { schluessel: k.taeglich, stand: taeglich }, monatlich: { schluessel: k.monatlich, stand: monatlich },
           bytes: datei.length, sha256: sha, r2Pruefsumme, tabellen: info.tabellen, zeilen: info.zeilen,
           bestaetigt: ab.bestaetigt, geleert: ab.geleert };
}
