// ============================================================
//  27.10.2026 · W2 STUFE D — LES BINAIRES `file:*` ET `foto:*` VERS SUPABASE
//  STORAGE, COUPÉ PAR DÉFAUT.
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
//  d'aujourd'hui.
//
//  LE SCHALTER (`app_config.read_from.dateien`, une valeur par monde — chaque
//  projet Supabase a son app_config) :
//    · `kv` (défaut, et toute valeur inconnue) : rien ne change, l'enveloppe
//      appelle l'adaptateur tel quel.
//    · `dual` : l'écriture va au KV (la source, avec sa version) PUIS l'objet
//      est déposé dans le bucket. La lecture reste au KV.
//    · `storage` : même écriture ; la lecture prend l'objet du bucket QUAND
//      il porte la version que le KV annonce (`kopf`, quelques octets), sinon
//      elle retombe sur le KV. Un objet en retard (écrit avant un retour à
//      `kv`, dépôt tombé) ne se lit donc jamais.
//  Le KV n'est NI vidé NI remplacé par un pointeur : le retour à `kv` est
//  immédiat et sans perte. Sortir les octets du KV est l'étape suivante, et
//  elle se décide à part (KV-PLAN, « Stufe D »).
//
//  L'OBJET. Nom = la clé KV elle-même (`file:<id>`, `foto:<id>`,
//  `demo:file:<id>`…) : la policy du bucket juge le nom par les mêmes
//  fonctions que la RLS de app_state (migration 20261027030000). Contenu =
//  `{"v": <version KV>, "wert": <la valeur KV>}` en JSON : sans perte, et la
//  version dit si l'objet est à jour. Une clé dont le nom sortirait des
//  caractères admis par Storage reste au KV seul (`dateiSchluessel`).
//  Effacer (`sSet(key, null)`, Art. 17) dépose `wert: null` : le contenu
//  quitte le bucket comme il quitte le KV, sans policy DELETE.
//
//  Module FEUILLE : aucun import. Le client Storage et le mode sont injectés.
// ============================================================

export const DATEIEN_BUCKET = "kv-dateien";
export const DATEIEN_MODI = Object.freeze(["kv", "dual", "storage"]);
const SCHLUESSEL = /^(demo:)?(file|foto):[A-Za-z0-9_!.*'() &$@=;:+,?-]{1,900}$/;

/** Cette clé a-t-elle sa copie dans le bucket ? */
export function dateiSchluessel(key) {
  return typeof key === "string" && SCHLUESSEL.test(key);
}

/** Le mode, ramené aux trois valeurs connues. */
export function dateienModusAus(konfig) {
  const w = konfig && konfig.dateien;
  return DATEIEN_MODI.includes(w) ? w : "kv";
}

/** Le contenu de l'objet pour une valeur KV (texte JSON) et sa version. */
export function objektInhalt(valueText, version) {
  const wert = valueText == null ? null : JSON.parse(valueText);
  return JSON.stringify({ v: version == null ? null : Number(version), wert });
}

/** Relit un objet : `{ v, value }` (value = texte KV) ou null si illisible. */
export function objektLesen(text) {
  try {
    const o = JSON.parse(text);
    if (!o || typeof o !== "object" || !("wert" in o)) return null;
    return { v: o.v == null ? null : Number(o.v), value: o.wert == null ? null : JSON.stringify(o.wert) };
  } catch { return null; }
}

const GLEICHZEITIG = 6;
async function inGruppen(liste, fn) {
  for (let i = 0; i < liste.length; i += GLEICHZEITIG) await Promise.all(liste.slice(i, i + GLEICHZEITIG).map(fn));
}

/**
 *  Enveloppe `get`, `getViele` et `set` de l'adaptateur pour les clés
 *  `file:`/`foto:`. `bucket()` rend le client Storage du bucket
 *  (`supabase.storage.from(DATEIEN_BUCKET)`), `modus()` le mode courant,
 *  `versionen(keys)` la version KV des lignes qui EXISTENT (`{ key: version }`,
 *  sans leur valeur ; une clé sans ligne n'y est pas). Idempotent : un second appel ne double pas.
 */
export function dateienAnbinden(speicher, { bucket, modus, versionen, warn = console.warn } = {}) {
  if (!speicher || speicher.__dateien) return speicher;
  const orig = { get: speicher.get, getViele: speicher.getViele, set: speicher.set };
  const m = () => { try { return DATEIEN_MODI.includes(modus()) ? modus() : "kv"; } catch { return "kv"; } };

  const ablegen = async (key, valueText, version) => {
    try {
      const inhalt = objektInhalt(valueText, version);
      const { error } = await bucket().upload(key, new Blob([inhalt], { type: "application/json" }),
        { upsert: true, contentType: "application/json" });
      if (error) throw error;
    } catch (e) { warn("[dateien] Ablage im Bucket fehlgeschlagen — der KV bleibt die Quelle:", key, e && e.message); }
  };
  const holen = async (key) => {
    try {
      const { data, error } = await bucket().download(key);
      if (error || !data) return null;
      return objektLesen(await data.text());
    } catch { return null; }
  };

  speicher.get = async function get(key, frisch, opts) {
    if (m() !== "storage" || !dateiSchluessel(key)) return orig.get.call(speicher, key, frisch, opts);
    let stand = null;
    try { stand = await versionen([key]); } catch { stand = null; }
    if (!stand) return orig.get.call(speicher, key, frisch, opts);
    if (!(key in stand)) return null;                       // absente au KV : absente tout court
    if (stand[key] == null) return orig.get.call(speicher, key, frisch, opts);   // version inconnue : le KV
    const o = await holen(key);
    if (!o || o.v == null || o.v !== Number(stand[key])) return orig.get.call(speicher, key, frisch, opts);
    // Même forme que l'adaptateur : une ligne effacée (JSON `null`) EXISTE et
    // porte sa version — la rendre absente fausserait le compare-and-swap.
    return { value: o.value == null ? "null" : o.value, version: stand[key], da: true };
  };

  speicher.getViele = async function getViele(keys, opts) {
    const liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && k))];
    const datei = m() === "storage" ? liste.filter(dateiSchluessel) : [];
    if (!datei.length) return orig.getViele.call(speicher, keys, opts);
    const rest = liste.filter((k) => !dateiSchluessel(k));
    const aus = rest.length ? await orig.getViele.call(speicher, rest, opts) : {};
    let stand;
    try { stand = await versionen(datei); } catch { stand = null; }
    if (!stand) return { ...aus, ...(await orig.getViele.call(speicher, datei, opts)) };
    const nachKv = [];
    await inGruppen(datei.filter((k) => k in stand), async (k) => {
      if (stand[k] == null) { nachKv.push(k); return; }
      const o = await holen(k);
      if (!o || o.v == null || o.v !== Number(stand[k])) { nachKv.push(k); return; }
      aus[k] = { value: o.value == null ? "null" : o.value, version: stand[k], da: true };
    });
    if (nachKv.length) Object.assign(aus, await orig.getViele.call(speicher, nachKv, opts));
    return aus;
  };

  speicher.set = async function set(key, value, erwartung) {
    const r = await orig.set.call(speicher, key, value, erwartung);
    if (m() !== "kv" && dateiSchluessel(key)) await ablegen(key, value, r && r.version != null ? r.version : null);
    return r;
  };

  Object.defineProperty(speicher, "__dateien", { value: true });
  return speicher;
}
