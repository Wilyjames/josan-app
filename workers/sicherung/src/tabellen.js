// =============================================================================
// T18 (C) v3 · LA NUIT DU WORKER, PAR TABLE ET PAR TRANCHES — cœur PUR (mesure M2 14:44Z : 193 Mo en prod,
// app_state 70,8 Mo ; la borne de 24 Mo du paquet entier est dépassée → export par table obligatoire).
// Aucune dépendance au réseau : `abfrage` (Postgres, rôle sicherung_robot), `transaktion(fn)` (UNE transaction
// REPEATABLE READ READ ONLY : fn reçoit son `abfrage`) et `fach` (liaison R2 : head / put / get /
// createMultipartUpload) sont donnés par index.js — ou par le banc.
//
//  ① la clé PUBLIQUE contrôlée d'abord (une clé privée = refus, rien n'est fait) ;
//  ② la photo du jour dans la base (sicherung_taeglich, idempotente) ;
//  ③ le jour a déjà son manifeste sur R2 → on ne réexporte RIEN : on revérifie et on prouve (rejeu) ;
//  ④ sinon, DANS la transaction (le même instantané pour tout) : le plan (sicherung_export_plan) ; refus AVANT
//     tout envoi si une ligne seule dépasse GRENZE (16 Mo : marge ×4–5 dans 128 Mo) ou si le plan n'est pas
//     frais (cache Hyperdrive) ; puis chaque table par tranches de SCHEIBE octets (sicherung_export_scheibe,
//     bornée EN SQL), chaque tranche gzip + AES-GCM en un segment, les segments mis bout à bout dans des parties
//     multipart de TEIL octets (R2 : parties de même taille, ≥ 5 Mio). Mémoire : une tranche + une partie.
//     Une erreur → l'envoi multipart est ANNULÉ (abort), aucun manifeste, aucune preuve ;
//  ⑤ les données RELUES sur R2 en flux, SHA-256 de CHAQUE segment comparé ; PUIS le manifeste posé (jamais
//     d'écrasement : head avant put) ;
//  ⑥ la mensuelle : si le mois n'a pas de manifeste, les données du jour sont recopiées (flux → multipart),
//     relues, et son manifeste posé ;
//  ⑦ la PREUVE : le manifeste du jour relu, son SHA-256 = celui envoyé (ou, rejeu, celui qu'il porte) ;
//     sicherung_nacht_abschluss(tag, somme) : la preuve, PUIS la sortie des photos archivées prouvées.
// Le résultat ne porte que des nombres et des noms d'objets (journal du Worker).
// =============================================================================
import { jwkPruefen, sha256Hex } from "../../../scripts/sicherung/hybrid.mjs";
import {
  FORMAT3, PLAN, laufErzeugen, umschlagErzeugen, segmentVerschluesseln, manifestPruefen, segmenteLesen, teilPuffer,
} from "../../../scripts/sicherung/segmente.mjs";
import { berlinTag } from "./nacht.js";

// une ligne seule, au plus : 16 Mo (avis chef-serveur-2 14:48Z : tampon du pilote + chaîne V8 à 2 octets dès un
// umlaut + TextEncoder + gzip ≈ 4–5 × la ligne, dans un isolat de 128 Mo)
export const GRENZE = 16 * 1024 * 1024;
// au-delà, ALARME au manifeste et au journal (décision M2 15:10Z ; prod : plus grosse ligne 6,35 Mo, app_state)
export const WARNUNG = 10 * 1024 * 1024;
export const SCHEIBE = 4 * 1024 * 1024;     // une tranche (texte), au plus — sauf une ligne seule plus grosse
export const TEIL = 8 * 1024 * 1024;        // une partie multipart (R2 : ≥ 5 Mio, toutes égales sauf la dernière)
export const FRISCH = 15 * 60 * 1000;
// le PLAN mesure sa propre durée (manifeste : plan_ms) ; au-delà, alarme T18_PLAN_LANG (décision M2 15:16Z)
export const PLAN_LANG = 3 * 60 * 1000;
// avis chef-serveur-2 (relayé par M2 15:44Z), sans renuméroter 432710 :
// · le md5 du plan agrège UNE table entière en une seule valeur (limite Postgres : 1 Go par valeur) →
//   alarme T18_TABELLE_GROSS au-delà de 256 Mo par table (prod : app_state 70,8 Mo) ;
// · la transaction REPEATABLE READ retient le VACUUM tant qu'elle vit (plan + tranches + envoi R2) →
//   sa durée est mesurée (tx_ms au manifeste) ; alarme T18_TX_LANG au-delà de 10 min.
export const TABELLE_GROSS = 256 * 1024 * 1024;
export const TX_LANG = 10 * 60 * 1000;

/** Les noms d'un jour (v3) : manifeste et préfixe des données, pour la quotidienne et la mensuelle. */
export function schluessel3Fuer(tag) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) throw new Error("T18: Tag AAAA-MM-JJ erwartet");
  const t = `taeglich/josan-sicherung-${tag}`, m = `monatlich/josan-sicherung-${tag.slice(0, 7)}`;
  return { taeglich: { manifest: `${t}.manifest.json`, praefix: t }, monatlich: { manifest: `${m}.manifest.json`, praefix: m } };
}

const META = { httpMetadata: { contentType: "application/octet-stream" } };

async function hochladen(fach, schluessel, laufen) {
  const up = await fach.createMultipartUpload(schluessel, META);
  try {
    const p = teilPuffer(up, laufen.teil);
    await laufen(p);
    const teile = await p.schliessen();
    await up.complete(teile);
    return teile.length;
  } catch (e) {
    try { await up.abort(); } catch { /* l'erreur d'origine compte */ }
    throw e;
  }
}

async function manifestLesen(fach, schluessel) {
  const o = await fach.get(schluessel);
  if (!o) throw new Error(`T18: ${schluessel} nicht lesbar auf R2 (keine Bestätigung)`);
  const bytes = new Uint8Array(await o.arrayBuffer());
  return { m: manifestPruefen(JSON.parse(new TextDecoder().decode(bytes))), sha: await sha256Hex(bytes), meta: o.customMetadata || {} };
}

async function datenPruefen(fach, m) {
  const o = await fach.get(m.daten);
  if (!o) throw new Error(`T18: ${m.daten} nicht lesbar auf R2 (keine Bestätigung)`);
  return segmenteLesen(o, m);
}

async function manifestLegen(fach, schluessel, m) {
  if (await fach.head(schluessel)) return "schon_da";
  const bytes = new TextEncoder().encode(JSON.stringify(m));
  await fach.put(schluessel, bytes, { customMetadata: { sha256: await sha256Hex(bytes), lauf: m.lauf }, httpMetadata: { contentType: "application/json" } });
  return "neu";
}

/** ④ : le plan et les tranches dans UNE transaction, segments chiffrés, multipart. Rend le manifeste. */
async function exportieren({ transaktion, fach, oeffentlichJwk, tag, praefix, grenze, warnung, planLang, tabelleGross, txLang, scheibe, teil, frisch, uhr }) {
  const lauf = laufErzeugen();
  const daten = `${praefix}.${lauf}.daten`;
  return transaktion(async (q) => {
    const t0 = uhr();
    const plan = JSON.parse((await q("select public.sicherung_export_plan()::text p"))[0].p);
    const planMs = uhr() - t0;
    if (plan?.format !== "josan-sicherung-plan" || !Array.isArray(plan.tabellen)) throw new Error("T18: Plan unlesbar — nichts gesendet");
    const alter = uhr() - Date.parse(plan.erstellt_am);
    if (!(Math.abs(alter) <= frisch)) throw new Error(`T18: Export nicht frisch (erstellt_am ${plan.erstellt_am}) — Hyperdrive-Cache? nichts gesendet`);
    const zuGross = plan.tabellen.filter((t) => Number(t.groesste) > grenze);
    if (zuGross.length) throw new Error(`T18: Zeile > Grenze ${grenze} in ${zuGross.map((t) => t.tabelle).join(", ")} — nichts gesendet`);
    const warnungen = plan.tabellen.filter((t) => Number(t.groesste) > warnung).map((t) => ({ tabelle: t.tabelle, groesste: Number(t.groesste) }));
    if (planMs > planLang) warnungen.push({ art: "T18_PLAN_LANG", plan_ms: planMs });
    for (const t of plan.tabellen) if (Number(t.bytes) > tabelleGross) warnungen.push({ art: "T18_TABELLE_GROSS", tabelle: t.tabelle, bytes: Number(t.bytes) });
    const { aes, umschlag } = await umschlagErzeugen(oeffentlichJwk);
    const segmente = [];
    let von = 0;
    const segment = async (p, tabelle, text) => {
      const nr = segmente.length;
      const bytes = await segmentVerschluesseln(aes, { lauf, nr, tabelle }, text);
      segmente.push({ nr, tabelle, von, laenge: bytes.length, sha256: await sha256Hex(bytes) });
      von += bytes.length;
      await p.schreiben(bytes);
    };
    const laufen = async (p) => {
      await segment(p, PLAN, JSON.stringify(plan));
      for (const t of plan.tabellen) {
        let n = 0;
        // G1 (24.12) : une table partagée (event_log, par mois) se lit morceau par morceau — un ctid n'est unique que dans son morceau
        for (const stueck of t.stuecke && t.stuecke.length ? t.stuecke : [t.tabelle]) {
          let nach = "(0,0)";
          for (;;) {
            const [s] = await q("select zeilen, n, letzter::text letzter, fertig from public.sicherung_export_scheibe($1, $2::tid, $3)", [stueck, nach, scheibe]);
            if (s.n > 0) { await segment(p, t.tabelle, s.zeilen); n += s.n; s.zeilen = null; }   // jamais JSON.parse d'une tranche
            if (s.fertig) break;
            if (s.letzter === nach) throw new Error(`T18: Scheibe von ${t.tabelle} kommt nicht voran — nichts bestätigt`);
            nach = s.letzter;
          }
        }
        if (n !== Number(t.anzahl)) throw new Error(`T18: ${t.tabelle}: ${n} Zeilen gelesen, Plan ${t.anzahl} — kein gleicher Stand, nichts bestätigt`);
      }
    };
    laufen.teil = teil;
    const teile = await hochladen(fach, daten, laufen);
    const txMs = uhr() - t0;                       // le plan ouvre la transaction : t0 ≈ son début
    if (txMs > txLang) warnungen.push({ art: "T18_TX_LANG", tx_ms: txMs });
    return {
      m: { format: FORMAT3, lauf, tag, erstellt_am: plan.erstellt_am, schema: plan.schema, umschlag, daten, daten_bytes: von, teil, plan_ms: planMs, tx_ms: txMs, warnungen, segmente },
      teile,
      tabellen: plan.tabellen.length,
      zeilen: plan.tabellen.reduce((s, t) => s + Number(t.anzahl), 0),
    };
  });
}

/** ⑥ : les données du jour recopiées sous la mensuelle (flux → multipart, mêmes parties). */
async function kopieren(fach, m, ziel, teil) {
  const o = await fach.get(m.daten);
  if (!o) throw new Error(`T18: ${m.daten} nicht lesbar auf R2 (keine Bestätigung)`);
  const laufen = async (p) => {
    const r = o.body.getReader();
    for (;;) { const { value, done } = await r.read(); if (done) break; await p.schreiben(value instanceof Uint8Array ? value : new Uint8Array(value)); }
  };
  laufen.teil = teil;
  return hochladen(fach, ziel, laufen);
}

export async function nachtTabellen({ abfrage, transaktion, fach, oeffentlichJwk, jetzt = new Date(), grenze = GRENZE, warnung = WARNUNG, planLang = PLAN_LANG, tabelleGross = TABELLE_GROSS, txLang = TX_LANG, scheibe = SCHEIBE, teil = TEIL, frisch = FRISCH, uhr = () => Date.now() }) {
  jwkPruefen(oeffentlichJwk, false);                                                          // ①
  const tag = berlinTag(jetzt);
  const k = schluessel3Fuer(tag);
  await abfrage("select public.sicherung_taeglich($1::date) r", [tag]);                       // ②
  let stand = "schon_da", m, teile = 0, tabellen = null, zeilen = null, gesendet = null;
  if (await fach.head(k.taeglich.manifest)) {                                                 // ③
    m = (await manifestLesen(fach, k.taeglich.manifest)).m;
    await datenPruefen(fach, m);
  } else {
    const e = await exportieren({ transaktion, fach, oeffentlichJwk, tag, praefix: k.taeglich.praefix, grenze, warnung, planLang, tabelleGross, txLang, scheibe, teil, frisch, uhr });   // ④
    ({ m, teile, tabellen, zeilen } = e);
    await datenPruefen(fach, m);                                                              // ⑤
    stand = await manifestLegen(fach, k.taeglich.manifest, m);
    gesendet = await sha256Hex(new TextEncoder().encode(JSON.stringify(m)));
  }
  let monatStand = "schon_da";                                                                // ⑥
  if (!(await fach.head(k.monatlich.manifest))) {
    const mm = { ...m, daten: `${k.monatlich.praefix}.${m.lauf}.daten` };
    await kopieren(fach, m, mm.daten, m.teil);
    await datenPruefen(fach, mm);
    monatStand = await manifestLegen(fach, k.monatlich.manifest, mm);
  }
  const zurueck = await manifestLesen(fach, k.taeglich.manifest);                              // ⑦
  const soll = stand === "neu" ? gesendet : zurueck.meta.sha256;
  if (!soll || zurueck.sha !== soll) throw new Error(`T18: R2-Nachlesen von ${k.taeglich.manifest} stimmt nicht (keine Bestätigung)`);
  const ab = (await abfrage("select public.sicherung_nacht_abschluss($1::date, $2) r", [tag, zurueck.sha]))[0].r;
  return {
    tag, format: FORMAT3,
    taeglich: { manifest: k.taeglich.manifest, daten: m.daten, stand },
    monatlich: { manifest: k.monatlich.manifest, stand: monatStand },
    segmente: m.segmente.length, teile, bytes: m.daten_bytes, tabellen, zeilen, planMs: m.plan_ms ?? null, txMs: m.tx_ms ?? null, warnungen: m.warnungen || [],
    r2Pruefsumme: zurueck.sha, bestaetigt: ab.bestaetigt, geleert: ab.geleert,
  };
}
