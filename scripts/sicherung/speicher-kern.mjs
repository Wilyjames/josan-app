// =============================================================================
// scripts/sicherung/speicher-kern.mjs — SRV2-SCHNELL (24.12.2026) : la copie du casier `kv-dateien`, sa preuve, la remise. Cœur sans disque ni réglage :
// partagé par speicher-kopie.mjs (à la main) et workers/dateien-kopie (chaque nuit). Source, cible et réseau sont donnés par l'appelant.
// =============================================================================
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { hybridEntschluesseln, hybridVerschluesseln, jwkPruefen } from "./hybrid.mjs";

export const BUCKET = "kv-dateien", DATEIEN = "dateien/", VERZEICHNIS = "dateien-verzeichnis/";
const SEITE = 500;
export const sha = (b) => createHash("sha256").update(b).digest("hex");
/** Le nom de la copie ne dit rien. Empreinte connue de la base : elle-même ; sinon la version donnée par le stockage (eTag). */
export const kopieName = (name, inhalt) => `${DATEIEN}${sha(name)}/${inhalt}.jsc`;
const fassung = (o, soll) => soll || (o.etag ? `e-${sha(`${o.etag}|${o.bytes}`)}` : null);

// hybrid.mjs rend du texte : un contenu qui n'est pas du texte UTF-8 exact voyage en base64. L'en-tête porte l'empreinte du contenu.
function packen(b) {
  const t = new TextDecoder("utf-8", { ignoreBOM: true }).decode(b), text = Buffer.from(t, "utf8").equals(Buffer.from(b));
  return `${JSON.stringify({ sha256: sha(b), form: text ? "text" : "base64" })}\n${text ? t : Buffer.from(b).toString("base64")}`;
}
async function oeffnen(roh, privat) {
  const t = await hybridEntschluesseln(roh, privat), i = t.indexOf("\n"), k = JSON.parse(t.slice(0, i)), b = Buffer.from(t.slice(i + 1), k.form === "text" ? "utf8" : "base64");
  if (sha(b) !== k.sha256) throw new Error("empreinte");
  return { inhalt: b, sha256: k.sha256 };
}

async function bestand(quelle) {
  const stand = new Map(); for await (const z of quelle.stand()) if (z.sha256) stand.set(z.key, z.sha256);
  const objekte = []; for await (const o of quelle.liste()) objekte.push(o);
  if (new Set(objekte.map((o) => o.name)).size !== objekte.length) throw new Error("la liste du stockage a bougé pendant la lecture : recommencer");
  return { stand, objekte };
}
async function verzeichnis(ziel, privat) {
  jwkPruefen(privat, true);
  const n = (await ziel.liste(VERZEICHNIS)).sort().at(-1), roh = n ? await ziel.lesen(n) : null;
  return roh ? JSON.parse(await hybridEntschluesseln(roh, privat)) : null;
}

/** quelle : { liste() → { name, bytes, etag }…, lesen(name, sha) → octets | null, stand() → { key, sha256 }… } ; ziel : { lesen(n) → octets | null, legen(n, octets) (n'écrase jamais), liste(préfixe) → noms }.
 *  hoechstens : au plus n fichiers par passage, le reste au suivant ; grenze : un fichier plus gros est compté et laissé. */
export async function kopieren({ quelle, ziel, oeffentlich, ja = false, lauf = new Date().toISOString().replace(/[:.]/g, "-"), hoechstens = Infinity, grenze = Infinity, log = () => {} }) {
  if (ja) jwkPruefen(oeffentlich, false);
  const { stand, objekte } = await bestand(quelle), namen = new Set(objekte.map((o) => o.name)), da = new Set(await ziel.liste(DATEIEN));
  const b = { lauf, objekte: objekte.length, bytes: objekte.reduce((n, o) => n + (o.bytes || 0), 0), schon_da: 0, fehlt_in_der_kopie: 0, kopiert: 0, zu_gross: 0, anders_als_die_basis: 0,
    fehlt_im_speicher: [...stand.keys()].filter((k) => !namen.has(k)).length, fehler: 0, verzeichnis: false };
  const zeilen = [];
  for (const o of objekte) {
    const soll = stand.get(o.name) || null, zeile = (z, s) => zeilen.push({ name: o.name, sha: s, ziel: z });
    try {
      const f = fassung(o, soll);
      if (f && da.has(kopieName(o.name, f))) { b.schon_da += 1; zeile(kopieName(o.name, f), soll); continue; }
      if (!ja || b.kopiert >= hoechstens) { b.fehlt_in_der_kopie += 1; continue; }
      if (o.bytes > grenze) { b.zu_gross += 1; continue; }
      const inhalt = await quelle.lesen(o.name, soll); if (inhalt == null) throw new Error("verschwunden");
      const ist = sha(inhalt); let z = kopieName(o.name, f || ist);
      if (soll && ist !== soll) { b.anders_als_die_basis += 1; z = kopieName(o.name, ist); }   // copié quand même, sous son empreinte à lui ; à regarder
      if (!da.has(z)) {
        const zu = Buffer.from(await hybridVerschluesseln(packen(inhalt), oeffentlich));
        await ziel.legen(z, zu);
        const zurueck = await ziel.lesen(z); if (!zurueck || sha(zurueck) !== sha(zu)) throw new Error("relu ≠ déposé");
        da.add(z); b.kopiert += 1; if (b.kopiert % 100 === 0) log(`… ${b.kopiert} copiés`);
      } else b.schon_da += 1;
      zeile(z, ist);
    } catch { b.fehler += 1; }
  }
  if (ja && !b.fehler && zeilen.length === objekte.length) {
    await ziel.legen(`${VERZEICHNIS}${lauf}.jsc`, Buffer.from(await hybridVerschluesseln(JSON.stringify({ lauf, zeilen }), oeffentlich))); b.verzeichnis = true;
  }
  return b;
}

/** Preuve : le dernier Verzeichnis, autant de lignes que d'objets à la source, chaque copie ouverte et à la bonne empreinte. */
export async function pruefen({ quelle, ziel, privat, stichprobe = null, zufall = Math.random }) {
  const v = await verzeichnis(ziel, privat); if (!v) return { ok: false, grund: "aucune copie terminée" };
  const { lauf, zeilen } = v, { stand, objekte } = await bestand(quelle), kopie = new Map(zeilen.map((z) => [z.name, z]));
  const b = { lauf, objekte: objekte.length, in_der_kopie: zeilen.length, neu_seit_der_kopie: 0, geaendert_seit_der_kopie: 0, geprueft: 0, gleich: 0, schlecht: 0, ok: false };
  for (const o of objekte) {
    const z = kopie.get(o.name), soll = stand.get(o.name);
    if (!z) b.neu_seit_der_kopie += 1; else if (soll ? soll !== z.sha : o.etag && z.ziel !== kopieName(o.name, fassung(o, null)) && z.ziel.includes("/e-")) b.geaendert_seit_der_kopie += 1;
  }
  let wahl = zeilen;
  if (stichprobe != null) { wahl = [...zeilen]; for (let i = wahl.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [wahl[i], wahl[j]] = [wahl[j], wahl[i]]; } wahl = wahl.slice(0, stichprobe); }
  for (const z of wahl) {
    b.geprueft += 1;
    try { const roh = await ziel.lesen(z.ziel), o = roh && await oeffnen(roh, privat); if (o && (!z.sha || o.sha256 === z.sha)) b.gleich += 1; else b.schlecht += 1; } catch { b.schlecht += 1; }
  }
  b.ok = b.geprueft > 0 && !b.schlecht && !b.neu_seit_der_kopie && !b.geaendert_seit_der_kopie;
  return b;
}

/** Remise. Le point de départ est la BASE (kv_dateien_stand), pas le dernier Verzeichnis : un fichier perdu hier n'y figure plus, sa copie est pourtant là.
 *  Absent du stockage → déposé, jamais par-dessus. Présent mais abîmé → laissé et compté ; remplacé seulement avec `beschaedigte`. Ce que la base n'attend plus ne revient pas.
 *  schreiben(name, octets, ersetzen) : le seul geste qui écrit. */
export async function zurueckgeben({ quelle, ziel, privat, schreiben, ja = false, erwartet = null, beschaedigte = false, nur = null, log = () => {} }) {
  jwkPruefen(privat, true);
  const { stand, objekte } = await bestand(quelle), da = new Set(objekte.map((o) => o.name)), kopien = new Set(await ziel.liste(DATEIEN)), plan = [];
  const b = { erwartet: 0, gleich: 0, fehlt_im_speicher: 0, beschaedigt: 0, ohne_kopie: 0, geplant: 0, zurueck: 0, fehler: 0 };
  for (const [name, soll] of stand) {
    if (nur && name !== nur) continue;
    b.erwartet += 1;
    const weg = !da.has(name);
    if (!weg) { let ist; try { const x = await quelle.lesen(name, soll); ist = x && sha(x); } catch { b.fehler += 1; continue; } if (ist === soll) { b.gleich += 1; continue; } }
    b[weg ? "fehlt_im_speicher" : "beschaedigt"] += 1;
    if (!kopien.has(kopieName(name, soll))) b.ohne_kopie += 1;
    else if (weg || beschaedigte) plan.push({ name, soll, ersetzen: !weg });
  }
  b.geplant = plan.length;
  if (!ja) return b;
  if (erwartet == null || Number(erwartet) !== plan.length) return { ...b, abbruch: `--erwartet ${erwartet} ≠ geplant ${plan.length} : rien n'est écrit` };
  for (const { name, soll, ersetzen } of plan) {
    try {
      const { inhalt, sha256 } = await oeffnen(await ziel.lesen(kopieName(name, soll)), privat); if (sha256 !== soll) throw new Error("copie");
      await schreiben(name, inhalt, ersetzen);
      const x = await quelle.lesen(name, soll); if (!x || sha(x) !== soll) throw new Error("relu ≠ déposé");
      b.zurueck += 1; if (b.zurueck % 100 === 0) log(`… ${b.zurueck} remis`);
    } catch { b.fehler += 1; }
  }
  return b;
}

const TAG = 86_400_000, WEG = "dateien-weg/";
/** Conservation. Une copie que ni la base ni le stockage ne demandent plus (fichier supprimé, version remplacée) reçoit une marque datée ; après `tage` jours
 *  elle part, avec sa marque, et les Verzeichnisse aussi vieux. Redevenue utile avant : la marque part, la copie reste. tage = 0 : on marque, rien ne part.
 *  Freins : au plus `hoechstens` copies par passage ; si plus du dixième des copies devient inutile d'un coup (base ou stockage perdu ?), rien n'est marqué ni effacé,
 *  sauf si `erwartet` annonce exactement ce nombre (à la main, après avoir regardé). */
export async function aufraeumen({ quelle, ziel, tage = 0, jetzt = new Date(), hoechstens = 100, erwartet = null, ja = false }) {
  const { stand, objekte } = await bestand(quelle), noetig = new Set(), offen = new Set(), heute = jetzt.toISOString().slice(0, 10);
  for (const [name, soll] of stand) noetig.add(kopieName(name, soll));
  for (const o of objekte) { const f = fassung(o, stand.get(o.name)); if (f) noetig.add(kopieName(o.name, f)); if (!stand.has(o.name) && !o.etag) offen.add(sha(o.name)); }   // version inconnue : toutes ses copies restent
  const kopien = await ziel.liste(DATEIEN), da = new Set(kopien), marken = new Map();
  for (const m of await ziel.liste(WEG)) { const t = m.slice(WEG.length, -4).split("/"); marken.set(`${DATEIEN}${t[0]}/${t[1]}.jsc`, { m, seit: t[2] }); }
  const weg = kopien.filter((k) => !noetig.has(k) && !offen.has(k.split("/")[1])), neu = weg.filter((k) => !marken.has(k)), alt = (d) => tage > 0 && Date.parse(heute) - Date.parse(d) >= tage * TAG;
  const reif = weg.filter((k) => marken.has(k) && alt(marken.get(k).seit)), wieder = [...marken].filter(([k]) => !da.has(k) || !weg.includes(k));
  const b = { kopien: kopien.length, nicht_mehr_gebraucht: weg.length, neu_markiert: 0, wieder_gebraucht: wieder.length, reif: reif.length, entfernt: 0, verzeichnisse_entfernt: 0 };
  if (!stand.size || !objekte.length || (neu.length > Math.max(20, kopien.length / 10) && !(erwartet != null && Number(erwartet) === neu.length))) return { ...b, bremse: `${neu.length} Kopien auf einmal nicht mehr gebraucht : nichts geändert` };
  if (!ja) return b;
  for (const [, { m }] of wieder) await ziel.entfernen(m);
  for (const k of neu) { const t = k.slice(DATEIEN.length, -4); await ziel.legen(`${WEG}${t}/${heute}.jsc`, Buffer.from(heute)); b.neu_markiert += 1; }
  for (const k of reif.slice(0, hoechstens)) { await ziel.entfernen(k); await ziel.entfernen(marken.get(k).m); b.entfernt += 1; }
  const vz = (await ziel.liste(VERZEICHNIS)).sort();
  for (const v of vz.slice(0, -1).filter((v) => alt(v.slice(VERZEICHNIS.length, VERZEICHNIS.length + 10))).slice(0, hoechstens)) { await ziel.entfernen(v); b.verzeichnisse_entfernt += 1; }
  return b;
}

/** Supabase, lecture seule : GET, et la liste du stockage (un POST qui ne fait que lire). `zugang` : la clé du projet (texte), ou le compte de copie
 *  { oeffentlich, email, passwort } (migration 20261223664000), qui ne lit que ce casier. */
export function supabaseQuelle(ref, zugang, holen = globalThis.fetch) {
  const basis = `https://${ref}.supabase.co`, zeit = () => AbortSignal.timeout(300_000), konto = typeof zugang === "object";
  let marke = null, bis = 0;
  async function kopfHolen() {
    if (!konto) return { Authorization: `Bearer ${zugang}`, apikey: zugang };
    if (Date.now() >= bis) {   // la session dure une heure ; une longue copie en ouvre une autre
      const r = await holen(`${basis}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: zugang.oeffentlich, "Content-Type": "application/json" }, body: JSON.stringify({ email: zugang.email, password: zugang.passwort }), signal: zeit() });
      if (!r.ok) throw new Error(`Anmeldung des Kopie-Kontos ${r.status}`);
      const j = await r.json(); marke = j.access_token; bis = Date.now() + (Math.max(Number(j.expires_in) || 3600, 120) - 60) * 1000 / 2;
    }
    return { Authorization: `Bearer ${marke}`, apikey: zugang.oeffentlich };
  }
  async function* ordner(prefix) {
    for (let offset = 0; ; offset += SEITE) {
      const r = await holen(`${basis}/storage/v1/object/list/${BUCKET}`, { method: "POST", headers: { ...(await kopfHolen()), "Content-Type": "application/json" }, signal: zeit(),
        body: JSON.stringify({ prefix, limit: SEITE, offset, sortBy: { column: "name", order: "asc" } }) });
      if (!r.ok) throw new Error(`Storage liste ${r.status}`);
      const seite = await r.json();
      for (const o of seite) { const name = prefix ? `${prefix}/${o.name}` : o.name; if (o.id == null) yield* ordner(name); else yield { name, bytes: Number(o.metadata?.size) || 0, etag: o.metadata?.eTag || null }; }
      if (seite.length < SEITE) return;
    }
  }
  return {
    liste: () => ordner(""),
    async lesen(name, soll) {
      const r = await holen(`${basis}/storage/v1/object/${BUCKET}/${name.split("/").map(encodeURIComponent).join("/")}${soll ? `?cacheNonce=${soll.slice(0, 16)}` : ""}`, { headers: await kopfHolen(), signal: zeit() });
      if (r.status === 404 || r.status === 400) return null; if (!r.ok) throw new Error(`Storage lesen ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    },
    async *stand() {
      for (let nach = null; ;) {
        let r;
        if (konto) r = await holen(`${basis}/rest/v1/rpc/dateien_kopie_stand`, { method: "POST", headers: { ...(await kopfHolen()), "Content-Type": "application/json" }, body: JSON.stringify({ p_nach: nach, p_zahl: SEITE }), signal: zeit() });
        else {
          const u = new URL(`${basis}/rest/v1/kv_dateien_stand`); u.searchParams.set("select", "key,sha256"); if (nach != null) u.searchParams.set("key", `gt.${nach}`); u.searchParams.set("order", "key.asc"); u.searchParams.set("limit", String(SEITE));
          r = await holen(u, { headers: await kopfHolen(), signal: zeit() });
        }
        if (!r.ok) throw new Error(`kv_dateien_stand ${r.status}`);
        const seite = await r.json(); yield* seite; if (seite.length < SEITE) return; nach = seite.at(-1).key;
      }
    },
  };
}

/** Le seul geste qui écrit dans Supabase (remise, à la main) : sans `ersetzen`, un objet déjà là fait échouer l'écriture. */
export function supabaseSchreiben(ref, schluessel, holen = globalThis.fetch) {
  return async (name, inhalt, ersetzen) => {
    const r = await holen(`https://${ref}.supabase.co/storage/v1/object/${BUCKET}/${name.split("/").map(encodeURIComponent).join("/")}`, { method: "POST", body: inhalt, signal: AbortSignal.timeout(300_000),
      headers: { Authorization: `Bearer ${schluessel}`, apikey: schluessel, "Content-Type": "application/json", "x-upsert": ersetzen ? "true" : "false" } });
    if (!r.ok) throw new Error(`Storage schreiben ${r.status}`);
  };
}
