// Z1 · 24.12.2026 (audit du serveur, V5) — « NUR, WAS SICH SEITDEM GEÄNDERT HAT », für mehrere Schlüssel von app_state in einer Frage :
//   or=(and(key.eq."a",or(version.neq.3,updated_at.neq."…")),and(key.eq."b",version.neq.7))
// Eine Schreibung ohne neue Version ändert die Uhr : darum beide. Ohne bekannte Uhr zählt die Version allein.
export const inAnf = (s) => `"${String(s).replace(/["\\]/g, "\\$&")}"`;
/** [[Schlüssel, { version, am }]] → der Inhalt der Klammer */
export const seitText = (l) => l.map(([k, e]) => `and(key.eq.${inAnf(k)},${e.am ? `or(version.neq.${Number(e.version)},updated_at.neq.${inAnf(e.am)})` : `version.neq.${Number(e.version)}`})`).join(",");
const TEIL = /and\(key\.eq\."((?:[^"\\]|\\.)*)",(?:or\(version\.neq\.(\d+),updated_at\.neq\."([^"]*)"\)|version\.neq\.(\d+))\)/g;
/** « (…) » → Map Schlüssel → { v, am }, oder null : eine andere Frage */
export function seitLesen(t) {
  const m = new Map(), rest = String(t).replace(TEIL, (_, k, v, am, v2) => { m.set(k.replace(/\\(.)/g, "$1"), { v: v ?? v2, am: am ?? null }); return ""; });
  return /^\(,*\)$/.test(rest) && m.size ? m : null;
}
/** Hat sich diese Zeile seit dem Stand `e` geändert ? */
export const seitNeu = (z, e) => String(z.version) !== e.v || (e.am !== null && z.updated_at !== e.am);

// LA MÊME GARDE POUR UN LOT DE CLÉS. `get` (supabase.js#pufferGet) ne reprend une clé que si sa version a changé ; `getViele` reprenait tout, à chaque
// écran (mesuré : state:durchfuehrung et state:anwesen huit fois, inchangées). Les clés déjà en tampon partent avec leur version : seules les changées
// reviennent. Sous VIELE_AB caractères déjà connus, une seule lecture entière, comme avant.
export const VIELE_AB = 4096, VIELE_ALT = 24;   // 24 clés, les plus lourdes : l'adresse reste sous 6 Ko (le serveur refuse au-delà de 8)
/** h : { zeilen(), puffer() → Map du compte, pufferbar(k), ab, mitAbbruch, mitStatus } — tout vient de supabase.js */
export function vieleNurNeues(speicher, h) {
  const voll = speicher.getViele;
  speicher.getViele = async function getViele(keys, opts) {
    const p = await h.puffer();
    const merken = (k, z) => { if (z && z.da && z.version != null && typeof z.value === "string" && z.value.length >= h.ab && h.pufferbar(k)) p.set(k, { value: z.value, version: z.version, am: z.am || null }); else p.delete(k); };
    const alle = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && k))];
    const alt = new Map(alle.filter((k) => p.has(k) && h.pufferbar(k)).map((k) => [k, p.get(k)]).sort((a, b) => b[1].value.length - a[1].value.length).slice(0, VIELE_ALT));
    let n = 0; for (const e of alt.values()) n += e.value.length;
    const q = n >= VIELE_AB && alle.length <= speicher.VIELE_MAX ? h.zeilen().select("key,value,version,updated_at") : null;
    if (!q || typeof q.or !== "function") { const r = await voll.call(this, keys, opts); for (const k of alle) merken(k, r[k]); return r; }
    const rest = alle.filter((k) => !alt.has(k)), restP = rest.length ? voll.call(this, rest, opts) : Promise.resolve({});
    restP.catch(() => {});   // un échec est rendu plus bas, par « await restP »
    const { data, error, status } = await h.mitAbbruch(q.in("key", [...alt.keys()]).or(seitText([...alt])), opts && opts.signal);
    if (error) throw h.mitStatus(error, status);
    const neu = new Map((Array.isArray(data) ? data : []).filter((z) => z && typeof z.key === "string").map((z) => [z.key, { value: z.value, version: z.version, am: z.updated_at || null, da: true }]));
    const restR = await restP, aus = {};
    for (const k of alle) {
      const e = alt.get(k), z = e ? neu.get(k) || { value: e.value, version: e.version, am: e.am || null, da: true } : restR[k];
      if (!e || neu.has(k)) merken(k, z);
      if (z !== undefined) aus[k] = z;
    }
    return aus;
  };
}

// CE QUE LA PAGE A LU, PRÊTÉ AU FIL DE CALCUL (Mein Zwilling, Planspiel). Il a ses propres tampons, vides : à chaque ouverture il retéléchargeait 2 Mo
// que la page venait de lire. Il reçoit les valeurs avec leur version et demande « changé depuis ? » ; le serveur juge la version de chaque clé, comme
// pour la page. Jamais une part (eigen), jamais un fichier, jamais pour un autre compte.
let dort = null;   // der Tab, sobald supabase.js geladen ist
export const gelesenLeihen = () => (dort ? dort.gelesenLeihen() : null), gelesenNehmen = (l) => !!l && !!dort && dort.gelesenNehmen(l), leiheNachholen = () => { if (dort) dort.leiheNachholen(); };
/** h : { konto(), puffer(konto) → Map, tuerGelesen(), tuerNehmen(l), versionDa() } — supabase.js */
export function leihenBauen(speicher, h) {
  const nur = (l) => l.filter(([k]) => /^(state|app|plan):/.test(k));
  let spaeter = null;   // lib/liesZeile.js n'est peut-être pas encore chargé
  dort = {
    gelesenLeihen() {
      const konto = h.konto(); if (!konto) return null;
      return { konto, zeilen: nur([...h.puffer(konto)].filter(([, e]) => e.am)), kv: nur(h.tuerGelesen()), stand: speicher.zeilenGelesen ? nur(speicher.zeilenGelesen()) : [] };
    },
    gelesenNehmen(l) {
      if (!l || !l.konto || l.konto !== h.konto()) return false;
      const p = h.puffer(l.konto); h.versionDa(); for (const [k, e] of l.zeilen || []) if (!p.has(k)) p.set(k, e);
      h.tuerNehmen(l.kv); if (speicher.zeilenNehmen) speicher.zeilenNehmen(l.stand); else spaeter = l;
      return true;
    },
    leiheNachholen() { if (spaeter && spaeter.konto === h.konto() && speicher.zeilenNehmen) speicher.zeilenNehmen(spaeter.stand); spaeter = null; },
  };
  return dort;
}
