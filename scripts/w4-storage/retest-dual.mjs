// =============================================================================
// scripts/w4-storage/retest-dual.mjs — EXT-28 / S1 (29.10.2026, K3-STORAGE,
// #36 6489932017) : LE RETEST DU SCHALTER `read_from.dateien_file` SUR STAGING,
// AVEC LES 16 RÔLES. Jamais contre la production.
// =============================================================================
//   node scripts/w4-storage/retest-dual.mjs --ref sbiwnyrmfroabvnbjslj                 (dual : le schalter de Staging)
//   node scripts/w4-storage/retest-dual.mjs --ref <staging> --modus kv                   (le retour : lecture KV, zéro appel Storage)
//   node scripts/w4-storage/retest-dual.mjs --ref <staging> --modus storage              (lecture par le bucket : S2 §6.2 Schritt 5 ;
//        exige ausBucket ≥ 1 et ausKv = 0, et un second poste qui lit le nouveau contenu après chaque écriture)
//   node scripts/w4-storage/retest-dual.mjs --ref <staging> --familie foto               (S2 : foto:)
//   options : --konten <fichier> (défaut .env.staging.users), --lauf <id> (suffixe des
//             clés, défaut : aucun), --behalten (ne pas effacer les clés à la fin),
//             --rollen a,b,c (sous-ensemble), --json (sortie JSON seule)
//
// · CE QUE LE SCRIPT FAIT, PAR RÔLE, PAR LE VRAI CHEMIN DE L'APPLICATION
//   (lib/dateienSpeicher.js, dateienAnbinden, sur un magasin app_state minimal
//   qui écrit comme src/supabase.js : insert version 1 / update version+1) :
//     1. écrire `file:retest-dual-<rôle>` (schreiben1) ; puis une 2e valeur (schreiben2) ;
//     2. après chaque écriture acceptée au KV : l'objet du bucket doit exister
//        pour ce compte et porter l'empreinte du KV, et kv_dateien_stand aussi :
//        KV = Objekt = Hash. L'objet se lit à l'ORIGINE, pas au CDN (#36
//        6490580620, cache-sonde.mjs) : `download` avec `cacheNonce=<empreinte
//        du KV>` (le contenu), et `/object/info` (eTag = md5 du contenu) ;
//     3. une écriture REFUSÉE au KV doit l'être aussi au bucket (sonde directe) :
//        les droits sont les mêmes des deux côtés ;
//     4. lire par l'enveloppe dans le mode demandé : la valeur du KV ;
//     4b. (storage) le stockage se tait : la valeur vient quand même, de la base ;
//     5. effacer l'objet : NON pour tous (DELETE sans policy) — l'objet reste ;
//     6. le retour : la même clé, enveloppe en `kv` : même valeur, ZÉRO appel Storage ;
//     7. fin : la clé est remise à null par le chemin de l'application (set null),
//        sauf --behalten. L'objet du bucket n'est jamais effacé (règle : rien effacer).
// · Les clés sont les siennes (préfixe retest-dual-) : seize petites lignes,
//   réécrites à chaque passage ; aucune donnée réelle n'est touchée.
// · La sortie ne porte que des rôles, des comptes, des oui/non et des empreintes
//   courtes. Aucune valeur, aucun e-mail, aucun mot de passe, aucune clé API.
// · ERLAUBNISLISTE (Koordinator #36 6490356555) : seule la ref de Staging est
//   admise ; toute autre ref, la production comprise, arrête le script (EXIT 2).
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { DATEIEN_BUCKET, DATEIEN_MODI, dateienAnbinden, objektText } from "../../src/lib/dateienSpeicher.js";

export const STAGING = "sbiwnyrmfroabvnbjslj";
/** Les refs admises : Staging seulement. La production n'y sera jamais. */
export const ERLAUBTE_REFS = Object.freeze([STAGING]);
export const refErlaubt = (ref) => ERLAUBTE_REFS.includes(ref);
export const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];

export const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
export const md5 = (s) => createHash("md5").update(s, "utf8").digest("hex");
const kurz = (s) => (s ? sha256(s).slice(0, 12) : null);

/** La clé d'essai d'un rôle, par famille. */
export function schluessel(familie, rolle, lauf) {
  return `${familie}:retest-dual-${rolle}${lauf ? "-" + lauf : ""}`;
}
/** La valeur d'essai n (JSON comme l'application : {name,type,data,sha256}). */
export function wert(familie, rolle, n) {
  const data = familie === "foto"
    ? `data:image/png;base64,${Buffer.from(`retest-dual ${rolle} ${n}`).toString("base64")}`
    : `data:text/plain;base64,${Buffer.from(`retest-dual ${rolle} ${n}\n`).toString("base64")}`;
  if (familie === "foto") return JSON.stringify(data);
  return JSON.stringify({ name: `retest-dual-${n}.txt`, type: "text/plain", data, sha256: sha256(data) });
}

const refus = (e) => {
  const s = e && (e.status || e.code || e.message || "");
  return /42501|403|401|permission|policy|row-level|nurLesen|Kollision|refus/i.test(String(s)) ? "refus" : "fehler";
};

/** Un seul rôle, sur sa « welt » (voir weltSupabase / le banc pour la forme). */
export async function retestRolle(rolle, welt, { familie = "file", modus = "dual", lauf = "", behalten = false, log = () => {}, anbinden = dateienAnbinden } = {}) {
  const key = schluessel(familie, rolle, lauf);
  const r = { rolle, key: kurz(key), modus, kv: {}, objekt: {}, paritaet: {}, stand: {}, befunde: [] };
  const befund = (t) => { r.befunde.push(t); log(`  ✗ ${rolle} : ${t}`); };
  const ls = new Map();
  const lsApi = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, v), removeItem: (k) => ls.delete(k) };
  const huelle = (m, l = lsApi, eimer = welt.bucket) => {
    const s = { get: welt.speicher.get, getViele: welt.speicher.getViele, set: welt.speicher.set };
    return anbinden(s, { bucket: () => eimer, modus: () => m, stand: welt.stand, holen: welt.holen,
      warn: () => {}, localStorage: l, onlineQuelle: null });
  };
  const s = huelle(modus);
  // 29.10.2026 (S2 §6.2 Schritt 5) : en `storage`, un SECOND poste (cache d'URL à lui) lit après chaque
  // écriture du premier — le cas du CDN (objet périmé sous l'ancienne URL signée, §6.3).
  const ls2 = new Map();
  const fremd = modus === "storage"
    ? huelle(modus, { getItem: (k) => (ls2.has(k) ? ls2.get(k) : null), setItem: (k, v) => ls2.set(k, v), removeItem: (k) => ls2.delete(k) })
    : null;

  // L'état d'avant (une ligne nulle d'un passage précédent est possible).
  let vorher = null;
  try { vorher = await welt.speicher.get(key, true); } catch { vorher = null; }
  r.kv.vorher = vorher ? (vorher.value == null ? "null" : "wert") : "fehlt";

  // 1./2. deux écritures par l'enveloppe.
  let letzter = null;
  for (const [n, name] of [[1, "schreiben1"], [2, "schreiben2"]]) {
    const w = wert(familie, rolle, n);
    try {
      const z = await welt.speicher.get(key, true);
      await s.set(key, w, z ? { da: true, v: z.version } : { da: false });
      r.kv[name] = "ja"; letzter = w;
    } catch (e) { r.kv[name] = refus(e); }
    if (r.kv[name] === "ja") {
      // l'objet, l'empreinte, et le KV relu : KV = Objekt = Hash
      const relu = await welt.speicher.get(key, true);
      const kvText = relu ? objektText(relu.value) : null;
      const sKv = kvText == null ? null : sha256(kvText);
      const obj = await welt.objektLesen(key, sKv);                       // l'origine : cacheNonce = empreinte attendue
      const st = await welt.stand([key]);
      const sObj = obj == null ? null : sha256(obj), sSt = st[key] ? st[key].sha256 : null;
      r.objekt[name] = obj == null ? "fehlt" : "da";
      r.stand[name] = sSt ? kurz(sSt) : "fehlt";
      let ursprung = null;                                                // eTag de /object/info = md5(contenu), sans CDN
      if (welt.objektUrsprung && modus !== "kv") {
        const etag = await welt.objektUrsprung(key);
        ursprung = etag == null ? "fehlt" : (kvText != null && etag === md5(kvText) ? "gleich" : "ABWEICHEND");
        if (!r.ursprung) r.ursprung = {};
        r.ursprung[name] = ursprung;
      }
      const gleich = modus === "kv" ? (sKv != null && sKv === sSt)
        : (sKv != null && sKv === sObj && sKv === sSt && ursprung !== "ABWEICHEND" && ursprung !== "fehlt");
      r.paritaet[name] = gleich;
      if (!gleich) befund(`${name} : KV ${kurz(sKv)} / Objekt ${kurz(sObj)} / Stand ${kurz(sSt)} / Ursprung ${ursprung || "–"} nicht gleich`);
      if (fremd) {
        const f = await fremd.get(key, true);
        if (!r.fremd) r.fremd = {};
        r.fremd[name] = f && f.value === w ? "gleich" : "ABWEICHEND";
        if (r.fremd[name] !== "gleich") befund(`${name} : zweites Gerät liest nicht den neuen Wert`);
      }
    } else {
      // 3. refusé au KV → refusé au bucket aussi
      const direkt = await welt.objektSchreiben(key, objektText(w));
      r.objekt[name] = direkt === "ja" ? "JA (obwohl KV nein)" : direkt;
      r.paritaet[name] = direkt !== "ja";
      if (direkt === "ja") befund(`${name} : KV verweigert, Bucket nimmt an`);
    }
  }

  // 4. lire par l'enveloppe, dans le mode demandé.
  if (letzter != null) {
    const z = await s.get(key, true);
    r.lesen = z && z.value === letzter ? "gleich" : "ABWEICHEND";
    if (r.lesen !== "gleich") befund("lesen : Hülle liefert nicht den geschriebenen Wert");
    const viele = await s.getViele([key]);
    r.lesenViele = viele[key] && viele[key].value === letzter ? "gleich" : "ABWEICHEND";
    if (r.lesenViele !== "gleich") befund("getViele : Hülle liefert nicht den geschriebenen Wert");
    r.status = s.dateienStatus();
    if (modus === "storage") {
      // en storage, la valeur doit venir du BUCKET : un repli silencieux sur le KV serait vert sans rien prouver
      if (!(r.status.ausBucket >= 1) || r.status.ausKv !== 0) befund(`lesen : nicht aus dem Bucket (ausBucket ${r.status.ausBucket}, ausKv ${r.status.ausKv})`);
      if (fremd) {
        r.fremdStatus = fremd.dateienStatus();
        if (!(r.fremdStatus.ausBucket >= 2) || r.fremdStatus.ausKv !== 0) befund(`zweites Gerät : nicht aus dem Bucket (ausBucket ${r.fremdStatus.ausBucket}, ausKv ${r.fremdStatus.ausKv})`);
      }
    }
    if (modus === "storage") {
      // 4b. 24.12.2026 : le stockage se tait (la signature ne revient jamais) : un poste neuf lit quand même, à la base, bien avant les 30 s de l'app
      const st = huelle(modus, { getItem: () => null, setItem: () => {}, removeItem: () => {} }, { createSignedUrls: () => new Promise(() => {}) });
      const t = Date.now();
      let uhr;
      const x = await Promise.race([st.get(key, true).catch(() => null), new Promise((ok) => { uhr = setTimeout(() => ok("wartet"), 12_000); })]);
      clearTimeout(uhr);
      r.stumm = x === "wartet" ? "wartet" : x && x.value === letzter ? "aus der Basis" : "ABWEICHEND";
      r.stummMs = Date.now() - t;
      if (r.stumm !== "aus der Basis") befund(`Speicher stumm : ${r.stumm}`);
    }
  } else {
    const z = await s.get(key, true);
    r.lesen = z ? (z.value == null ? "null" : "wert") : "fehlt";
  }

  // 5. effacer l'objet : non, pour tous (lecture à l'origine, empreinte du KV).
  const sJetzt = letzter == null ? null : sha256(objektText(letzter));
  const vorLoeschen = await welt.objektLesen(key, sJetzt);
  const del = await welt.objektLoeschen(key);
  const nachLoeschen = await welt.objektLesen(key, sJetzt);
  if (vorLoeschen == null) r.loeschenObjekt = "unlesbar";
  else r.loeschenObjekt = nachLoeschen != null ? "nein" : "JA";
  if (r.loeschenObjekt === "JA" || del === "ja") { r.loeschenObjekt = "JA"; befund("DELETE auf dem Objekt ist möglich"); }

  // 6. le retour : enveloppe en kv, même valeur, zéro appel Storage.
  if (letzter != null) {
    const vorherZaehler = welt.zaehler ? { ...welt.zaehler } : null;
    const k = huelle("kv");
    const z = await k.get(key, true);
    const st = k.dateienStatus();
    r.rueckweg = { gleich: !!(z && z.value === letzter), storageAufrufe: st.ausBucket + st.signiert + st.signierRunden + st.abgelegt };
    if (vorherZaehler && welt.zaehler) r.rueckweg.bucketAufrufe = (welt.zaehler.upload - vorherZaehler.upload) + (welt.zaehler.sign - vorherZaehler.sign) + (welt.zaehler.holen - vorherZaehler.holen);
    if (!r.rueckweg.gleich) befund("Rückweg : Lesen im Modus kv weicht ab");
    if (r.rueckweg.storageAufrufe || r.rueckweg.bucketAufrufe) befund("Rückweg : Storage wurde angesprochen");
  }

  // 7. fin : null par le chemin de l'application (jamais l'objet).
  if (letzter != null && !behalten) {
    try {
      const z = await welt.speicher.get(key, true);
      await s.set(key, null, z ? { da: true, v: z.version } : { da: false });
      const st = await welt.stand([key]);
      r.abschluss = st[key] && st[key].sha256 == null ? "null" : (st[key] ? "stand bleibt" : "ohne stand");
    } catch (e) { r.abschluss = refus(e); }
  } else r.abschluss = behalten ? "behalten" : "nichts geschrieben";

  r.gruen = r.befunde.length === 0;
  return r;
}

/** Les 16 rôles. weltFuer(rolle) → { speicher, bucket, stand, holen, objektLesen(name, sha), objektUrsprung?(name) → etag md5,
 *  objektSchreiben, objektLoeschen, zaehler?, schliessen? } */
export async function retest({ rollen = ROLLEN, weltFuer, familie = "file", modus = "dual", lauf = "", behalten = false, log = () => {}, anbinden }) {
  if (!DATEIEN_MODI.includes(modus)) throw new Error("modus muss kv|dual|storage sein");
  const aus = { familie, modus, lauf: lauf || null, rollen: [], zusammenfassung: {} };
  for (const rolle of rollen) {
    const welt = await weltFuer(rolle);
    if (!welt) { aus.rollen.push({ rolle, fehlt: true, gruen: false, befunde: ["kein Konto"] }); log(`  ✗ ${rolle} : kein Konto`); continue; }
    try { aus.rollen.push(await retestRolle(rolle, welt, { familie, modus, lauf, behalten, log, ...(anbinden ? { anbinden } : {}) })); }
    finally { if (welt.schliessen) await welt.schliessen(); }
    const r = aus.rollen[aus.rollen.length - 1];
    log(`  ${r.gruen ? "✓" : "✗"} ${rolle.padEnd(16)} KV ${r.kv.schreiben1}/${r.kv.schreiben2} · Objekt ${r.objekt.schreiben1}/${r.objekt.schreiben2} · Ursprung ${r.ursprung ? r.ursprung.schreiben1 + "/" + r.ursprung.schreiben2 : "–"} · Parität ${r.paritaet.schreiben1}/${r.paritaet.schreiben2} · löschen ${r.loeschenObjekt} · Rückweg ${r.rueckweg ? (r.rueckweg.gleich ? "gleich" : "ABW") + "/" + r.rueckweg.storageAufrufe : "–"}`);
  }
  const z = aus.zusammenfassung;
  z.rollen = aus.rollen.length;
  z.gruen = aus.rollen.filter((r) => r.gruen).length;
  z.schreibendeRollen = aus.rollen.filter((r) => r.kv.schreiben1 === "ja").length;
  z.verweigerteRollen = aus.rollen.filter((r) => r.kv.schreiben1 === "refus").length;
  z.paritaetVerletzt = aus.rollen.filter((r) => r.paritaet.schreiben1 === false || r.paritaet.schreiben2 === false).length;
  z.loeschenMoeglich = aus.rollen.filter((r) => r.loeschenObjekt === "JA").length;
  z.rueckwegAbweichend = aus.rollen.filter((r) => r.rueckweg && (!r.rueckweg.gleich || r.rueckweg.storageAufrufe || r.rueckweg.bucketAufrufe)).length;
  aus.gruen = z.gruen === z.rollen && z.rollen > 0;
  return aus;
}

// ----------------------------------------------------------------------------- Supabase (Staging)
/** Les comptes : `.env.staging.users` (scripts/staging-konten.mjs ; ignoré par git).
 *  Une ligne = e-mail, étiquette (rôle/sous-rôle), mot de passe. Un compte par rôle. */
export function kontenLesen(text) {
  const aus = {};
  for (const zeile of String(text || "").split("\n")) {
    const t = zeile.trim();
    if (!t || t.startsWith("#")) continue;
    const [email, etikett, passwort] = t.split(/\s+/);
    if (!email || !etikett || !passwort) continue;
    const teile = etikett.toLowerCase().split("/");
    const rolle = teile[1] || teile[0];
    if (ROLLEN.includes(rolle) && !aus[rolle]) aus[rolle] = { email, passwort };
  }
  return aus;
}

async function weltSupabase({ url, anonKey, konto }) {
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await sb.auth.signInWithPassword({ email: konto.email, password: konto.passwort });
  if (error) throw new Error("Anmeldung verweigert");
  const mitStatus = (e, status) => { const f = new Error(e.message || "Fehler"); f.status = status || e.status; f.code = e.code; return f; };
  const speicher = {
    async get(key) {
      const { data, error, status } = await sb.from("app_state").select("value,version").eq("key", key).maybeSingle();
      if (error) throw mitStatus(error, status);
      return data ? { value: data.value, version: data.version, da: true } : null;
    },
    async getViele(keys) {
      const { data, error, status } = await sb.from("app_state").select("key,value,version").in("key", keys);
      if (error) throw mitStatus(error, status);
      const a = {}; for (const z of data || []) a[z.key] = { value: z.value, version: z.version, da: true }; return a;
    },
    async set(key, value, erwartung) {
      const jetzt = new Date().toISOString();
      if (erwartung && erwartung.da && erwartung.v != null) {
        const { data, error, status } = await sb.from("app_state").update({ value, version: erwartung.v + 1, updated_at: jetzt })
          .eq("key", key).eq("version", erwartung.v).select("version");
        if (error) throw mitStatus(error, status);
        if (!data || !data.length) { const f = new Error("Kollision oder nurLesen: " + key); f.status = 42501; throw f; }
        return { version: data[0].version };
      }
      const { data, error, status } = await sb.from("app_state").insert({ key, value, version: 1, updated_at: jetzt }).select("version");
      if (error) throw mitStatus(error, status);
      return { version: data && data[0] ? data[0].version : null };
    },
  };
  const bucket = sb.storage.from(DATEIEN_BUCKET);
  const zaehler = { upload: 0, sign: 0, holen: 0 };
  const bucketGezaehlt = {
    upload: (...a) => { zaehler.upload += 1; return bucket.upload(...a); },
    createSignedUrls: (...a) => { zaehler.sign += 1; return bucket.createSignedUrls(...a); },
  };
  return {
    speicher, bucket: bucketGezaehlt, zaehler,
    stand: async (keys) => {
      const { data, error } = await sb.from("kv_dateien_stand").select("key,version,sha256").in("key", keys);
      if (error) throw error;
      const a = {}; for (const z of data || []) a[z.key] = { version: z.version, sha256: z.sha256 || null }; return a;
    },
    holen: async (u, opts) => { zaehler.holen += 1; const r = await fetch(u, { signal: opts && opts.signal }); return r.ok ? await r.text() : null; },
    // l'origine, pas le CDN : download + cacheNonce (storage-js 2.110) ; info → eTag (md5 du contenu)
    objektLesen: async (name, sha) => { const { data, error } = await bucket.download(name, sha ? { cacheNonce: String(sha).slice(0, 16) } : undefined); return error || !data ? null : await data.text(); },
    objektUrsprung: async (name) => {
      const { data, error } = await bucket.info(name);
      if (error || !data) return null;
      const etag = data.etag || data.eTag || (data.metadata && data.metadata.eTag) || null;
      return etag == null ? null : String(etag).replace(/"/g, "");
    },
    objektSchreiben: async (name, text) => {
      const { error } = await bucket.upload(name, new Blob([text], { type: "application/json" }), { upsert: true, contentType: "application/json" });
      return error ? refus(error) : "ja";
    },
    objektLoeschen: async (name) => { const { data, error } = await bucket.remove([name]); return error ? refus(error) : (Array.isArray(data) && data.length ? "ja" : "nein"); },
    schliessen: async () => { try { await sb.auth.signOut(); } catch { /* egal */ } },
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n, d = null) => { const i = argv.indexOf(n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref", STAGING);
  if (!refErlaubt(ref)) { console.error("retest-dual : nur gegen Staging (Erlaubnisliste); diese Ref ist nicht zugelassen."); process.exit(2); }
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!anonKey) { console.error("SUPABASE_ANON_KEY fehlt (der anon-Schlüssel des Staging-Projekts)."); process.exit(2); }
  const kontenDatei = opt("--konten", ".env.staging.users");
  if (!fs.existsSync(kontenDatei)) { console.error(`Kontendatei fehlt: ${kontenDatei} (scripts/staging-konten.mjs)`); process.exit(2); }
  const konten = kontenLesen(fs.readFileSync(kontenDatei, "utf8"));
  const modus = opt("--modus", "dual");
  const familie = opt("--familie", "file");
  const rollen = opt("--rollen") ? opt("--rollen").split(",").map((s) => s.trim()).filter(Boolean) : ROLLEN;
  const json = argv.includes("--json");
  const url = `https://${ref}.supabase.co`;
  const log = json ? () => {} : (t) => console.log(t);
  log(`retest-dual · staging · familie ${familie} · modus ${modus} · ${rollen.length} Rollen`);
  const aus = await retest({
    rollen, familie, modus, lauf: opt("--lauf", ""), behalten: argv.includes("--behalten"), log,
    weltFuer: async (rolle) => (konten[rolle] ? weltSupabase({ url, anonKey, konto: konten[rolle] }) : null),
  });
  for (const r of aus.rollen) delete r.status;
  if (json) console.log(JSON.stringify(aus, null, 1));
  else {
    const z = aus.zusammenfassung;
    log(`\n${aus.gruen ? "GRÜN" : "ROT"} · ${z.gruen}/${z.rollen} Rollen · schreibend ${z.schreibendeRollen} · verweigert ${z.verweigerteRollen} · Parität verletzt ${z.paritaetVerletzt} · DELETE möglich ${z.loeschenMoeglich} · Rückweg abweichend ${z.rueckwegAbweichend}`);
  }
  process.exit(aus.gruen ? 0 : 1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("retest-dual :", String(e && e.message || e).slice(0, 200)); process.exit(2); });
}
