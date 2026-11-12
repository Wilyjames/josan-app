// ============================================================
//  FERMER À LA MAIN UNE INTENTION DE CASCADE QUI NE PEUT PLUS SE FERMER.
//
//  24.09.2026 — ORDRE DE LE PROPRIÉTAIRE (« décide tout selon ton vorschlag », 14 h,
//  sur la recommandation : « fermer à la main, avec un motif, une fois la cause
//  corrigée »). LE FAIT, mesuré par lecture SQL de la production : l'intention
//  `baustelle_geloescht:alles` de `state:kaskade_journal` est OUVERTE depuis le
//  17.09 (cinq branches sur six, « tabellen » tombée sur l'ancien défaut
//  `t.rpc(...).catch`). Elle a été ouverte SANS CIBLE : son identifiant est
//  retombé sur le suffixe de repli, et la reprise commence par « sans nom, on
//  saute » — elle ne peut donc jamais ni se reprendre ni se fermer seule. La
//  cause (une intention qui n'enregistrait ses cibles que par le nom du
//  chantier) est corrigée par 7ba48777 (fenêtre Repair) ; ce correctif ne rend
//  PAS ses cibles à l'entrée déjà coincée.
//
//  CE QUE FAIT L'OUTIL, dans l'ordre, et rien d'autre :
//   1. SANS `--anwenden` : il LIT les deux mondes et montre l'intention visée.
//      Il n'écrit rien.
//   2. AVEC `--anwenden --welt=prod|staging --id=<id> --motif="<texte>"` :
//      a. il relit la clé et vérifie qu'il y a EXACTEMENT une intention de cet
//         identifiant, et qu'elle est OUVERTE ;
//      b. PHOTO de la valeur COMPLÈTE sous `backup:kaskade-journal:<ts>`
//         (insert qui refuse d'écraser une photo existante), RELUE dans la base
//         et comparée octet pour octet avant d'aller plus loin ;
//      c. écriture CONDITIONNÉE à la version lue (compare-and-swap : la même
//         règle que le client, src/supabase.js `storage.set`) : `offen:false`,
//         `beendetAm`, et `vonHandGeschlossen { am, von, motif, photo }`. Les
//         branches faites, le compteur et les erreurs restent LISIBLES : on
//         ferme, on n'efface rien ;
//      d. UNE ligne au Verlauf (`state:eventlog`, même CAS, même forme que
//         `logEreignis`), aktion `kaskade_von_hand_geschlossen` : une fermeture
//         qui ne se lirait nulle part serait un geste sans trace. On AJOUTE
//         sans rien retirer : si la fenêtre vive dépasse 500, le prochain
//         `logEreignis` de l'app déplace le débordement vers l'archive ;
//      e. relecture de la clé et affichage.
//   3. `--wiederherstellen=<ts> --welt=…` : remet la photo, même CAS.
//  Une COLLISION (quelqu'un a écrit entre la lecture et l'écriture) arrête
//  tout, sans écriture partielle de l'étape en cours ; on relance.
//
//  usage :
//    node scripts/v10/balayage/kaskade-von-hand-schliessen.mjs --id=baustelle_geloescht:alles
//    node scripts/v10/balayage/kaskade-von-hand-schliessen.mjs --welt=prod --anwenden --id=baustelle_geloescht:alles --motif="…"
//    node scripts/v10/balayage/kaskade-von-hand-schliessen.mjs --welt=prod --wiederherstellen=<ts>
// ============================================================
import { historischGesperrt } from "../../lib/historisch.mjs";
import { randomUUID } from "node:crypto";
import { sql } from "./sql-mondes.mjs";

const JOURNAL = "state:kaskade_journal";
const EVENTLOG = "state:eventlog";
const PHOTO = "backup:kaskade-journal";
const AKTION = "kaskade_von_hand_geschlossen";
const WELTEN = { prod: "production", staging: "staging" };

const txt = (s) => `'${String(s == null ? "" : s).replace(/'/g, "''")}'`;

function args(argv) {
  const get = (n) => { const x = argv.find((a) => a.startsWith(`--${n}=`)); return x ? x.slice(n.length + 3) : null; };
  const o = { anwenden: argv.includes("--anwenden"), welt: get("welt"), id: get("id"), motif: get("motif"),
    wiederherstellen: get("wiederherstellen"), von: get("von") || "le propriétaire (Anweisung vom 24.09.2026, per SQL ausgeführt)" };
  if (o.welt != null && !WELTEN[o.welt]) throw new Error(`--welt= accepte « prod » ou « staging » (lu : « ${o.welt} »)`);
  if ((o.anwenden || o.wiederherstellen) && !o.welt) throw new Error("--anwenden et --wiederherstellen exigent --welt=prod ou --welt=staging — aucun monde par défaut");
  if (o.anwenden && o.wiederherstellen) throw new Error("--anwenden et --wiederherstellen s'excluent");
  if (o.anwenden && (!o.id || !o.motif || o.motif.trim().length < 20)) throw new Error("--anwenden exige --id=<intention> et un --motif écrit (20 caractères au moins)");
  return o;
}

async function lesen(welt, key) {
  const r = await sql(welt, `select value, version from public.app_state where key = ${txt(key)}`);
  return r.length ? { value: r[0].value, version: Number(r[0].version) } : null;
}

async function cas(welt, key, value, version) {
  const r = await sql(welt, `update public.app_state set value = ${txt(value)}, version = ${version + 1}, updated_at = now()
    where key = ${txt(key)} and version = ${version} returning key`);
  if (!r.length) throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base — quelqu'un a écrit entre-temps. Cette étape n'a rien écrit ; relancer.`);
}

function zeigen(welt, liste, id) {
  const offen = liste.filter((e) => e && e.offen === true);
  console.log(`\n=== ${welt} : ${liste.length} intention(s), ${offen.length} ouverte(s)`);
  for (const e of liste.filter((x) => x && (!id || x.id === id))) {
    const f = Object.entries(e.fehler || {}).map(([k, x]) => `${k}: ${String(x && x.grund).slice(0, 80)}`).join(" | ");
    console.log(`  · ${e.offen ? "OUVERTE" : "close"} ${e.id} — ${Object.keys(e.erledigt || {}).length}/${(e.zweige || []).length} branches, versuche=${e.versuche}, ziele=${JSON.stringify(e.ziele || [])}, fehler=[${f}]${e.vonHandGeschlossen ? `, fermée à la main le ${e.vonHandGeschlossen.am}` : ""}`);
  }
}

async function main() {
  const o = args(process.argv.slice(2));
  if (o.wiederherstellen) {
    const welt = WELTEN[o.welt];
    const p = await lesen(welt, `${PHOTO}:${o.wiederherstellen}`);
    if (!p) throw new Error(`photo ${PHOTO}:${o.wiederherstellen} introuvable dans ${welt}`);
    const j = await lesen(welt, JOURNAL);
    await cas(welt, JOURNAL, p.value, j.version);
    console.log(`${welt} : ${JOURNAL} remis à la photo ${o.wiederherstellen} (version ${j.version} → ${j.version + 1}).`);
    return;
  }
  if (!o.anwenden) {
    for (const welt of Object.values(WELTEN)) {
      const j = await lesen(welt, JOURNAL);
      zeigen(welt, j ? JSON.parse(j.value) : [], o.id);
    }
    console.log("\nLECTURE SEULE — rien n'a été écrit. Ajouter --welt=… --anwenden --id=… --motif=\"…\" pour fermer.");
    return;
  }
  const welt = WELTEN[o.welt];
  const j = await lesen(welt, JOURNAL);
  if (!j) throw new Error(`${JOURNAL} absent de ${welt}`);
  const liste = JSON.parse(j.value);
  if (!Array.isArray(liste)) throw new Error(`${JOURNAL} n'est pas une liste dans ${welt} : rien n'est touché`);
  const treffer = liste.filter((e) => e && e.id === o.id);
  if (treffer.length !== 1) throw new Error(`${treffer.length} intention(s) « ${o.id} » dans ${welt} : il en faut exactement UNE — rien n'est touché`);
  if (treffer[0].offen !== true) throw new Error(`l'intention « ${o.id} » n'est pas ouverte dans ${welt} : rien à fermer`);
  zeigen(`${welt} (avant)`, liste, o.id);

  // b. photo, relue
  const jetzt = new Date().toISOString();
  const ts = jetzt.replace(/[:.]/g, "-");
  const photoKey = `${PHOTO}:${ts}`;
  const ins = await sql(welt, `insert into public.app_state (key, value, version, updated_at) values (${txt(photoKey)}, ${txt(j.value)}, 1, now())
    on conflict (key) do nothing returning key`);
  if (!ins.length) throw new Error(`la photo ${photoKey} existe déjà : rien n'est touché`);
  const relu = await lesen(welt, photoKey);
  if (!relu || relu.value !== j.value) throw new Error(`la photo ${photoKey} ne se relit pas à l'identique : rien d'autre n'est touché`);
  console.log(`photo ${photoKey} : ${j.value.length} octets, relue à l'identique.`);

  // c. la fermeture, CAS
  const neu = liste.map((e) => (e && e.id === o.id
    ? { ...e, offen: false, beendetAm: jetzt, vonHandGeschlossen: { am: jetzt, von: o.von, motif: o.motif, photo: photoKey } }
    : e));
  await cas(welt, JOURNAL, JSON.stringify(neu), j.version);
  console.log(`${JOURNAL} : intention fermée (version ${j.version} → ${j.version + 1}).`);

  // d. la ligne de Verlauf, CAS
  const log = await lesen(welt, EVENTLOG);
  const alle = log ? JSON.parse(log.value) : [];
  const ev = { id: randomUUID().replace(/-/g, "").slice(0, 12), ts: jetzt, domaene: "planung", aktion: AKTION,
    akteur: "le propriétaire", rolle: "administrator", grund: o.motif, ref: o.id,
    details: { von: o.von, photo: photoKey, branchenFertig: Object.keys(treffer[0].erledigt || {}), fehler: treffer[0].fehler || {} },
    demo: false };
  if (log) await cas(welt, EVENTLOG, JSON.stringify([...(Array.isArray(alle) ? alle : []), ev]), log.version);
  else await sql(welt, `insert into public.app_state (key, value, version, updated_at) values (${txt(EVENTLOG)}, ${txt(JSON.stringify([ev]))}, 1, now())`);
  console.log(`${EVENTLOG} : ligne « ${AKTION} » ajoutée (${Array.isArray(alle) ? alle.length + 1 : 1} entrées).`);

  // e. relecture
  const nach = await lesen(welt, JOURNAL);
  zeigen(`${welt} (après)`, JSON.parse(nach.value), o.id);
  console.log(`\nRetour possible : node scripts/v10/balayage/kaskade-von-hand-schliessen.mjs --welt=${o.welt} --wiederherstellen=${ts}`);
}

historischGesperrt("kaskade-von-hand-schliessen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
main().catch((e) => { console.error("ARRÊT :", e.message); process.exitCode = 1; });
