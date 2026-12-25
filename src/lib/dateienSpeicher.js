// ============================================================
//  27.10.2026 · W2 STUFE D — LES BINAIRES `file:*` ET `foto:*` VERS SUPABASE
//  STORAGE, COUPÉ PAR DÉFAUT.
//  27.10.2026 · W4 STORAGE — l'objet EST la valeur KV, sa fraîcheur se juge
//  par l'EMPREINTE serveur (et non plus par la version), la lecture passe par
//  des URL signées EN LOT, avec cache.
//
//  POURQUOI ICI, ET PAS DANS `files.js`/`fotoLader.js`. Les binaires ne
//  passent pas tous par `saveFile`/`getFile` : `ln/repository.js`,
//  `ln/managementRepository.js`, `dateien/repository.js`, `demo/global.js`,
//  la sauvegarde (`backup.js`) et l'avatar de `legacy/App.jsx` (qu'on ne
//  touche pas) écrivent et lisent `file:<id>`/`foto:<id>` directement par
//  `sGet`/`sSet`/`sGetViele`. Le seul point par lequel TOUS passent est
//  l'adaptateur du magasin d'équipe (`window.storage`, `src/supabase.js`).
//  On l'enveloppe là, pour ces deux familles seulement : `files.js`,
//  `fotoLader.js`, l'index (`state:fileindex`), les versions, la file hors
//  ligne et le compare-and-swap de `storage.js` restent MOT POUR MOT ceux
//  d'aujourd'hui. Inventaire des points de dépôt : docs/W4-STORAGE.md.
//
//  LE SCHALTER (`app_config.read_from.dateien`, une valeur par monde) :
//    · `kv` (défaut, et toute valeur inconnue) : rien ne change, l'enveloppe
//      appelle l'adaptateur tel quel.
//    · `dual` : l'écriture va au KV (la source) PUIS la valeur est déposée
//      dans le bucket. La lecture reste au KV.
//    · `storage` : même écriture ; la lecture prend l'objet du bucket QUAND
//      son sha256 est celui que le serveur tient pour la clé
//      (`kv_dateien_stand`, migration 20261027104400, tenue par déclencheur
//      dans la transaction de l'écriture KV), sinon elle retombe sur le KV.
//
//  W4 (27.10.2026) · POURQUOI L'EMPREINTE ET PLUS LA VERSION. L'écriture
//  inconditionnelle de l'adaptateur (`upsert` : tout `file:<id>` neuf, toute
//  clé pas encore lue dans l'onglet) change la valeur SANS changer `version`.
//  Un dépôt au bucket tombé — ou un poste resté en `kv` — laissait l'ancien
//  contenu au bucket sous la même version : Stufe D l'aurait servi. Un
//  contenu dont l'empreinte n'est pas celle du serveur ne se sert JAMAIS.
//
//  L'OBJET. Nom = la clé KV elle-même (`file:<id>`, `foto:<id>`,
//  `demo:file:<id>`…) : la policy du bucket juge le nom par les mêmes
//  fonctions que la RLS de app_state (migration 20261027030000). Contenu = la
//  valeur KV TELLE QUELLE (le texte JSON, octet pour octet) : l'empreinte se
//  compare sans rien reconstruire. Un objet Stufe D (`{v, wert}`) n'a pas la
//  bonne empreinte : il se lit au KV et l'übernahme le redépose.
//  Effacer (`sSet(key, null)`, Art. 17) dépose `null` : le contenu quitte le
//  bucket comme il quitte le KV, sans policy DELETE.
//
//  LA LECTURE (`storage`), pour N clés : UNE requête d'empreintes, UNE
//  signature en lot pour les URL qui manquent au cache (`createSignedUrls`,
//  10 min), puis les octets par groupes de six ; un contenu déjà vu sous la
//  même empreinte sort du cache sans réseau. Tout écart — empreinte autre,
//  objet absent, réseau tombé, signature refusée — retombe sur le KV pour CES
//  clés-là : jamais un écran vide, jamais un contenu en retard.
//
//  UN DÉPÔT TOMBÉ (hors ligne, 5xx) ne fait pas tomber l'écriture : le KV
//  reste la source. La clé est notée (`NACHHOLEN`, aussi dans localStorage) et
//  redéposée au retour du réseau ou à l'écriture suivante.
//
//  Module FEUILLE : aucun import. Client Storage, empreintes et mode injectés.
// ============================================================

export const DATEIEN_BUCKET = "kv-dateien";
export const DATEIEN_MODI = Object.freeze(["kv", "dual", "storage"]);
export const URL_GUELTIG_S = 600;          // durée d'une URL signée
const URL_RESERVE_MS = 60_000;             // une URL qui expire dans moins d'une minute est re-signée
const CACHE_MAX_BYTES = 16 * 1024 * 1024;  // contenus gardés en mémoire (caractères), par empreinte
const STAND_MAX = 60;                      // clés par requête d'empreintes (URL courte, comme VIELE_MAX)
const NACHHOLEN_KEY = "josan:dateien:nachholen";
const NACHHOLEN_MAX = 200;
// 24.12.2026 · UN STOCKAGE QUI NE RÉPOND PAS (ni oui ni non). Sans borne, la lecture attendait les 30 s de sGet puis
// échouait, sans jamais relire le KV ; l'écriture, faite au KV, restait « en attente » sur l'appareil et repartait sans fin. Les bornes tiennent dans ces 30 s.
export const FRIST_SIGNIEREN_MS = 5_000;   // la signature des URL
export const FRIST_STILLE_MS = 6_000;      // pendant l'abruf : silence le plus long toléré (un gros fichier lent mais vivant passe)
export const FRIST_ABLEGEN_MS = 10_000;    // l'attente du dépôt ; au-delà la clé est notée et redéposée plus tard
export const RUHE_NACH_STUMM_MS = 60_000;  // après un silence, les lectures vont droit au KV pendant ce temps
const SCHLUESSEL = /^(demo:)?(file|foto):[A-Za-z0-9_!.*'() &$@=;:+,?-]{1,900}$/;

/** Cette clé a-t-elle sa copie dans le bucket ? */
export function dateiSchluessel(key) {
  return typeof key === "string" && SCHLUESSEL.test(key);
}

/** La famille d'une clé de fichier : `file` ou `foto` (demo: compris), sinon null. */
export function dateiFamilie(key) {
  if (!dateiSchluessel(key)) return null;
  return /^(demo:)?foto:/.test(key) ? "foto" : "file";
}

/** Le mode, ramené aux trois valeurs connues.
 *  28.10.2026 · EXT-28 (#36, Frage 3 : Variante a) : avec une famille, le
 *  schalter `dateien_<famille>` prime s'il est connu ; sinon `dateien` ; sinon
 *  `kv`. Sans famille, la réponse d'avant, mot pour mot. */
export function dateienModusAus(konfig, familie) {
  const f = familie && konfig && konfig["dateien_" + familie];
  if (DATEIEN_MODI.includes(f)) return f;
  const w = konfig && konfig.dateien;
  return DATEIEN_MODI.includes(w) ? w : "kv";
}

/** 25.12.2026 · LE RENVOI. Une pièce sortie du KV (kv_datei_auslagern, 20261224016800) y laisse son nom, son type et
 *  l'empreinte de l'objet ; le contenu n'est plus que dans le bucket. → { objekt } ou null.
 *  Lu dans TOUS les modes : le KV n'a alors rien d'autre à donner. */
export function dateiVerweis(wert) {
  if (typeof wert !== "string" || !wert.startsWith('{"kvDatei":1,')) return null;
  try { const j = JSON.parse(wert); return typeof j.objekt === "string" && /^[0-9a-f]{64}$/.test(j.objekt) ? j : null; } catch { return null; }
}

/** Le texte déposé pour une valeur KV : la valeur elle-même (`null` pour une ligne vide). */
export function objektText(valueText) {
  return valueText == null ? "null" : String(valueText);
}

/** sha256 hexadécimal des octets UTF-8 d'un texte (WebCrypto ; null sans lui). */
export async function sha256Hex(text) {
  const c = globalThis.crypto && globalThis.crypto.subtle;
  if (!c) return null;
  const d = await c.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

const stummFehler = (was) => Object.assign(new Error("Speicher antwortet nicht: " + was), { stumm: true });
/** `lauf`, ou un refus « stumm » après `ms` ; la montre est toujours éteinte. */
export function mitFrist(lauf, ms, was) {
  let uhr;
  return Promise.race([Promise.resolve(lauf), new Promise((_, nein) => { uhr = setTimeout(() => nein(stummFehler(was)), ms); })]).finally(() => clearTimeout(uhr));
}

const GLEICHZEITIG = 6;
async function inGruppen(liste, fn) {
  for (let i = 0; i < liste.length; i += GLEICHZEITIG) await Promise.all(liste.slice(i, i + GLEICHZEITIG).map(fn));
}

function lokalLesen(ls) {
  try { const a = JSON.parse((ls && ls.getItem(NACHHOLEN_KEY)) || "[]"); return Array.isArray(a) ? a.filter(dateiSchluessel) : []; }
  catch { return []; }
}
function lokalSchreiben(ls, set) {
  try { if (ls) { if (set.size) ls.setItem(NACHHOLEN_KEY, JSON.stringify([...set])); else ls.removeItem(NACHHOLEN_KEY); } }
  catch { /* stockage local plein ou interdit : la mémoire suffit pour cet onglet */ }
}

/**
 *  Enveloppe `get`, `getViele` et `set` de l'adaptateur pour les clés
 *  `file:`/`foto:`.
 *   · `bucket()` : le client Storage du bucket (`supabase.storage.from(…)`),
 *     dont `upload` et `createSignedUrls` ;
 *   · `modus()` : le mode courant ;
 *   · `stand(keys)` : `{ key: { version, sha256 } }` pour les clés qui
 *     EXISTENT au KV et que ce compte peut lire (`kv_dateien_stand`) ; lève
 *     si la table manque — l'enveloppe lit alors le KV ;
 *   · `holen(url, {signal})` : le texte derrière une URL signée (fetch) ;
 *   · `hash(text)` : sha256 hexadécimal (WebCrypto par défaut).
 *  Idempotent : un second appel ne double pas.
 */
export function dateienAnbinden(speicher, {
  bucket, modus, stand, holen = standardHolen, hash = sha256Hex, warn = console.warn,
  localStorage: ls = (typeof window !== "undefined" ? safeLs() : null), jetzt = () => Date.now(),
  onlineQuelle = (typeof window !== "undefined" ? window : null),
} = {}) {
  if (!speicher || speicher.__dateien) return speicher;
  const orig = { get: speicher.get, getViele: speicher.getViele, set: speicher.set };
  // EXT-28 : le mode se demande PAR CLÉ (`modus(key)` → celui de sa famille) ;
  // un `modus` qui ignore la clé garde un seul mode pour tous, comme avant.
  const m = (key) => { try { const w = modus(key); return DATEIEN_MODI.includes(w) ? w : "kv"; } catch { return "kv"; } };
  const zaehler = { ausBucket: 0, ausKv: 0, cacheTreffer: 0, signiert: 0, signierRunden: 0, abgelegt: 0, ablageFehler: 0, nachgeholt: 0 };
  const urlCache = new Map();          // key → { url, bis, sha } (sha : l'empreinte pour laquelle l'URL vaut ; S1, urlsFuer)
  const inhaltCache = new Map();       // sha256 → texte (ordre d'insertion = LRU)
  let cacheBytes = 0;
  let stummBis = 0;                    // le stockage s'est tu : jusque-là, tout se lit au KV
  const stummMerken = (e) => { if (e && e.stumm) { stummBis = jetzt() + RUHE_NACH_STUMM_MS; zaehler.stumm = (zaehler.stumm || 0) + 1;   /* erst nach einem Schweigen im Stand : sonst bleibt er, wie er war */ } };
  const nachholen = new Set(lokalLesen(ls));

  const merken = (sha, text) => {
    if (!sha || text.length > CACHE_MAX_BYTES / 4) return;
    if (inhaltCache.has(sha)) { inhaltCache.delete(sha); inhaltCache.set(sha, text); return; }
    inhaltCache.set(sha, text); cacheBytes += text.length;
    for (const [k, t] of inhaltCache) { if (cacheBytes <= CACHE_MAX_BYTES) break; inhaltCache.delete(k); cacheBytes -= t.length; }
  };
  const ausCache = (sha) => {
    if (!sha || !inhaltCache.has(sha)) return null;
    const t = inhaltCache.get(sha); inhaltCache.delete(sha); inhaltCache.set(sha, t); return t;
  };

  const ablageNr = new Map();          // key → numéro du dernier dépôt parti
  const ablegen = async (key, valueText) => {
    const nr = (ablageNr.get(key) || 0) + 1; ablageNr.set(key, nr);
    try {
      const text = objektText(valueText);
      const lauf = Promise.resolve(bucket().upload(key, new Blob([text], { type: "application/json" }),
        { upsert: true, contentType: "application/json" }));
      const { error } = await mitFrist(lauf, FRIST_ABLEGEN_MS, "Ablage").catch((e) => {
        // lent, pas perdu : s'il aboutit quand même et qu'aucun autre dépôt de cette clé n'est parti depuis, il n'est pas refait
        if (e && e.stumm) lauf.then((x) => { if (x && !x.error && ablageNr.get(key) === nr) { zaehler.abgelegt += 1; urlCache.delete(key); if (nachholen.delete(key)) lokalSchreiben(ls, nachholen); } }, () => {});
        throw e;
      });
      if (error) throw error;
      zaehler.abgelegt += 1;
      urlCache.delete(key);                 // la prochaine lecture signe de nouveau : jeton neuf, l'origine (voir urlsFuer)
      if (nachholen.delete(key)) lokalSchreiben(ls, nachholen);
      return true;
    } catch (e) {
      zaehler.ablageFehler += 1;
      if (nachholen.size < NACHHOLEN_MAX || nachholen.has(key)) { nachholen.add(key); lokalSchreiben(ls, nachholen); }
      warn("[dateien] Ablage im Bucket fehlgeschlagen — der KV bleibt die Quelle, wird nachgeholt:", key, e && e.message);
      return false;
    }
  };

  // Les dépôts en attente : relus au KV (la source), redéposés. Un seul passage à la fois.
  let nachholLauf = null;
  const nachholenLaufen = () => {
    if (nachholLauf || !nachholen.size || ![...nachholen].some((k) => m(k) !== "kv")) return nachholLauf;
    nachholLauf = (async () => {
      for (const key of [...nachholen]) {
        if (m(key) === "kv") continue;                                       // famille repassée en kv : elle attend, comme avant
        let z;
        try { z = await orig.get.call(speicher, key, true); } catch { break; }   // toujours hors ligne : on réessaiera
        if (!z || dateiVerweis(z.value)) { nachholen.delete(key); continue; }  // la clé n'existe plus, ou l'objet est déjà la seule copie : rien à déposer
        if (await ablegen(key, z.value)) zaehler.nachgeholt += 1; else break;
      }
      lokalSchreiben(ls, nachholen);
    })().finally(() => { nachholLauf = null; });
    return nachholLauf;
  };
  try { if (onlineQuelle && onlineQuelle.addEventListener) onlineQuelle.addEventListener("online", () => { nachholenLaufen(); }); }
  catch { /* pas de DOM */ }

  // Les URL signées qui manquent, EN UNE requête pour toutes les clés.
  // S1 (29.10.2026, #36 6490580620) : une URL vaut pour UNE empreinte. Le CDN
  // garde l'objet sous son jeton (cache-sonde.mjs sur Staging : même URL signée
  // après réécriture = ancien contenu, cf-cache-status HIT, `cacheNonce` sans
  // effet sur une URL signée ; un NOUVEAU jeton = MISS = contenu de l'origine).
  // Quand l'empreinte du stand change, on signe de nouveau : le jeton change, le
  // CDN va à l'origine. Les objets déjà déposés n'ont rien à refaire.
  const urlsFuer = async (keys, st = {}) => {
    const t = jetzt();
    const fehlt = keys.filter((k) => { const u = urlCache.get(k); return !u || u.bis - URL_RESERVE_MS <= t || (st[k] && u.sha !== st[k].sha256); });
    if (fehlt.length) {
      zaehler.signierRunden += 1;
      const { data, error } = await mitFrist(bucket().createSignedUrls(fehlt, URL_GUELTIG_S), FRIST_SIGNIEREN_MS, "Signatur");
      if (error) throw error;
      for (const z of Array.isArray(data) ? data : []) {
        if (z && z.path && z.signedUrl && !z.error) { urlCache.set(z.path, { url: z.signedUrl, bis: t + URL_GUELTIG_S * 1000, sha: st[z.path] ? st[z.path].sha256 : null }); zaehler.signiert += 1; }
      }
    }
    const aus = {};
    for (const k of keys) { const u = urlCache.get(k); if (u) aus[k] = u.url; }
    return aus;
  };

  // Le cœur de la lecture `storage` : { treffer: { key: zeile }, nachKv: [keys] }.
  const ausBucket = async (keys, opts) => {
    const st = {};                                // lève → l'appelant lit le KV
    for (let i = 0; i < keys.length; i += STAND_MAX) Object.assign(st, await stand(keys.slice(i, i + STAND_MAX)));
    const treffer = {}, nachKv = [], zuHolen = [];
    for (const k of keys) {
      const s = st[k];
      if (!s) continue;                           // absente au KV (ou illisible pour ce compte) : absente
      if (!s.sha256) { nachKv.push(k); continue; }
      const c = ausCache(s.sha256);
      if (c != null) { zaehler.cacheTreffer += 1; treffer[k] = { value: c, version: s.version, da: true }; continue; }
      zuHolen.push(k);
    }
    if (zuHolen.length && jetzt() < stummBis) nachKv.push(...zuHolen);
    else if (zuHolen.length) {
      let urls = {};
      try { urls = await urlsFuer(zuHolen, st); } catch (e) { stummMerken(e); urls = {}; }
      await inGruppen(zuHolen, async (k) => {
        const s = st[k];
        try {
          if (!urls[k] || jetzt() < stummBis) throw new Error("ohne URL");
          const text = await holen(urls[k], opts);
          if (text == null || (await hash(text)) !== s.sha256) throw new Error("Empreinte");
          merken(s.sha256, text);
          treffer[k] = { value: text, version: s.version, da: true };
        } catch (e) { stummMerken(e); urlCache.delete(k); nachKv.push(k); }
      });
    }
    zaehler.ausBucket += Object.keys(treffer).length;
    return { treffer, nachKv };
  };

  // 25.12.2026 · le renvoi → le contenu du bucket, à l'empreinte près. Ici le KV n'est plus un repli : un échec LÈVE (comme un
  // réseau tombé), jamais « absent », jamais le renvoi pris pour la pièce.
  const verweiseAufloesen = async (zeilen, opts) => {
    const offen = Object.keys(zeilen).map((k) => [k, zeilen[k], zeilen[k] && dateiVerweis(zeilen[k].value)]).filter((x) => x[2]);
    if (!offen.length) return zeilen;
    const aus = { ...zeilen }, st = {}, holenJetzt = [];
    for (const [k, z, v] of offen) {
      const c = ausCache(v.objekt);
      if (c != null) { zaehler.cacheTreffer += 1; aus[k] = { ...z, value: c }; } else { st[k] = { sha256: v.objekt }; holenJetzt.push([k, z, v]); }
    }
    if (holenJetzt.length) {
      const urls = await urlsFuer(holenJetzt.map((x) => x[0]), st);
      await inGruppen(holenJetzt, async ([k, z, v]) => {
        const text = urls[k] ? await holen(urls[k], opts) : null;
        if (text == null || (await hash(text)) !== v.objekt) { urlCache.delete(k); throw new Error("Datei im Dateispeicher gerade nicht lesbar"); }
        merken(v.objekt, text); zaehler.ausBucket += 1;
        aus[k] = { ...z, value: text };
      });
    }
    return aus;
  };
  const kvGet = async (key, frisch, opts) => { const z = await orig.get.call(speicher, key, frisch, opts); return z && dateiVerweis(z.value) ? (await verweiseAufloesen({ [key]: z }, opts))[key] : z; };
  const kvViele = async (keys, opts) => verweiseAufloesen((await orig.getViele.call(speicher, keys, opts)) || {}, opts);

  // Les lectures isolées d'un même instant (une vignette par ligne : Material,
  // Postfach, Chat) partent EN UN lot : une requête d'empreintes, une signature.
  let fenster = null;
  const imLos = (key) => {
    if (!fenster) {
      const f = { keys: new Set() };
      fenster = f;
      f.lauf = new Promise((r) => setTimeout(r, 16)).then(() => { if (fenster === f) fenster = null; return ausBucket([...f.keys]); });
    }
    fenster.keys.add(key);
    return fenster.lauf;
  };

  speicher.get = async function get(key, frisch, opts) {
    if (!dateiSchluessel(key)) return orig.get.call(speicher, key, frisch, opts);
    if (m(key) !== "storage") return kvGet(key, frisch, opts);
    let r;
    try { r = await imLos(key); } catch { zaehler.ausKv += 1; return kvGet(key, frisch, opts); }
    if (r.treffer[key]) return r.treffer[key];   // une ligne effacée (`null`) EXISTE et garde sa version : le CAS en dépend
    if (!r.nachKv.includes(key)) return null;    // absente au KV : absente tout court
    zaehler.ausKv += 1;
    return kvGet(key, frisch, opts);
  };

  speicher.getViele = async function getViele(keys, opts) {
    const liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && k))];
    const datei = liste.filter((k) => dateiSchluessel(k) && m(k) === "storage");
    if (!datei.length) return liste.some(dateiSchluessel) ? kvViele(keys, opts) : orig.getViele.call(speicher, keys, opts);
    const rest = liste.filter((k) => !datei.includes(k));
    const aus = rest.length ? await (rest.some(dateiSchluessel) ? kvViele(rest, opts) : orig.getViele.call(speicher, rest, opts)) : {};
    let r;
    try { r = await ausBucket(datei, opts); } catch { r = null; }
    if (!r) { zaehler.ausKv += datei.length; return { ...aus, ...(await kvViele(datei, opts)) }; }
    Object.assign(aus, r.treffer);
    if (r.nachKv.length) { zaehler.ausKv += r.nachKv.length; Object.assign(aus, await kvViele(r.nachKv, opts)); }
    return aus;
  };

  speicher.set = async function set(key, value, erwartung) {
    const r = await orig.set.call(speicher, key, value, erwartung);
    if (dateiSchluessel(key) && m(key) !== "kv") {
      if (await ablegen(key, value)) nachholenLaufen();
    }
    return r;
  };

  Object.defineProperty(speicher, "__dateien", { value: true });
  Object.defineProperty(speicher, "dateienStatus", {
    value: () => ({ modus: m(), modi: { file: m("file:-"), foto: m("foto:-") }, ...zaehler, nachholen: nachholen.size, urlCache: urlCache.size, cacheBytes }),
  });
  Object.defineProperty(speicher, "dateienNachholen", { value: () => nachholenLaufen() });
  return speicher;
}

/** Le texte derrière une URL signée. Chaque morceau reçu relance la montre : seul le SILENCE coupe, pas la lenteur. */
export async function standardHolen(url, opts) {
  const ab = typeof AbortController === "function" ? new AbortController() : null;
  const aussen = opts && opts.signal, weiter = () => { if (ab) ab.abort(aussen.reason); };
  if (aussen && ab) { if (aussen.aborted) weiter(); else aussen.addEventListener("abort", weiter, { once: true }); }
  const still = (p) => mitFrist(p, FRIST_STILLE_MS, "Abruf");
  try {
    const r = await still(fetch(url, { signal: ab ? ab.signal : aussen, cache: "default" }));
    if (!r.ok) return null;
    const leser = r.body && typeof r.body.getReader === "function" && typeof TextDecoder === "function" ? r.body.getReader() : null;
    if (!leser) return await still(r.text());
    const lesen = new TextDecoder("utf-8", { ignoreBOM: true });
    let text = "";
    for (;;) {
      const { done, value } = await still(leser.read());
      if (done) return text + lesen.decode();
      text += lesen.decode(value, { stream: true });
    }
  } catch (e) {
    if (ab) try { ab.abort(e); } catch { /* rien à couper */ }
    throw e;
  } finally { if (aussen && ab) aussen.removeEventListener("abort", weiter); }
}
function safeLs() { try { return window.localStorage; } catch { return null; } }
