// ============================================================
//  LOT F · 11.11.2026 « Lesen schnell » ① — LES DOCUMENTS DU MITARBEITER NE SE
//  RELISENT QUE S'ILS ONT CHANGÉ.
//
//  LE FAIT (maKatalog.js, lu avec les dernières définitions serveur) : chaque
//  rafraîchissement de la vue (temps réel, focus, geste) refaisait TOUT —
//  têtes de choix, puis chaînes — et, la ligne cachée au Mitarbeiter (Schalter
//  e16_01), un premier appel à vide (dokumente_wahlkoepfe_lesen → NULL) suivi
//  de deux portes qui recalculent chacune ses droits (Stammdaten et toutes les
//  semaines du plan converties deux fois).
//
//  LA RÈGLE : la PREMIÈRE lecture d'un compte passe par les portes d'avant,
//  mot pour mot (et sert la lecture anticipée du démarrage). Ensuite :
//   · le compte dont la ligne est cachée va DROIT à sa porte (plus d'appel à vide) ;
//   · les têtes se demandent avec la MARQUE de la dernière réponse
//     (dokumente_wahlkoepfe_seit / dokumente_ma_koepfe_seit, 20261111106000) :
//     « unverändert » → les têtes gardées, sans liste sur le fil ;
//   · les chaînes ne se relisent pas quand la marque ET les racines choisies
//     sont les mêmes et que les chaînes gardées portent la version et l'heure
//     que le serveur vient de confirmer.
//  Le serveur juge seul de « unverändert » (sa marque couvre tout ce dont la
//  réponse dépend) et revérifie le droit à chaque appel. Serveur sans les
//  portes neuves (PGRST202 / 42883 / 404) : les portes d'avant, pour toujours.
//  La mémoire est PAR COMPTE : un autre compte ne reçoit rien d'elle.
//  Banc : src/__tests__/lot-f-lesen-1111/ma-katalog-seit.test.js
// ============================================================
import { kontoAktuell } from "../storage.js"; import { perfSchalterAn } from "../imLeerlauf.js";   // 18.11 lenteur : perf:ma_katalog_marke_sofort (voir sofortHolen, au pied)

const OHNE_TUER = (r) => !!(r && r.error) && (r.status === 404 || /PGRST202|42883/.test(String(r.error.code || "")));
const istListe = (k) => !!(k && !k.error && k.data && Array.isArray(k.data.liste));
let seitFehlt = false;
let merk = null;   // { konto, ma, marke, liste, ketten: { sch, version, am, liste } | null }
function meins() {
  if (merk && merk.konto !== kontoAktuell()) merk = null;
  return merk;
}

/** Les têtes de choix : `{ k, ma, gleich }` — `k` a la forme d'une réponse rpc (`data.liste` toujours remplie quand elle aboutit). */
export async function koepfeHolen(rpc, vor) {
  const konto = kontoAktuell();
  const m = meins();
  if (vor || !m || seitFehlt) { if (!vor && !m && !seitFehlt && markeSofortAn()) { const s = await sofortHolen(rpc, konto); if (s) return s; }   // 18.11 lenteur : la marque dès la 1re lecture (clé AUS = les portes d'avant)
    // première lecture du compte, lecture anticipée, ou serveur d'avant : les portes d'avant, mot pour mot
    let k = (vor && await vor) || await rpc("dokumente_wahlkoepfe_lesen");
    const ma = !k.error && k.data == null;
    if (ma) k = await rpc("dokumente_ma_koepfe_lesen");
    merk = istListe(k) && konto && konto === kontoAktuell() ? { konto, ma, marke: null, liste: k.data.liste, ketten: null } : null;
    return { k, ma, gleich: false };
  }
  const k = await rpc(m.ma ? "dokumente_ma_koepfe_seit" : "dokumente_wahlkoepfe_seit", { p_marke: m.marke });
  if (OHNE_TUER(k)) { seitFehlt = true; merk = null; return koepfeHolen(rpc, null); }
  if (!k.error && k.data == null) { merk = null; return koepfeHolen(rpc, null); }   // la vue a changé (Schalter, rôle) : comme une première lecture
  if (k.error) return { k, ma: m.ma, gleich: false };
  if (k.data.unveraendert === true) {
    if (m.marke && k.data.marke === m.marke && meins() === m)
      return { k: { data: { liste: m.liste, version: k.data.version, am: k.data.am }, error: null }, ma: m.ma, gleich: true };
    merk = null; return koepfeHolen(rpc, null);   // « inchangé » sans mémoire qui lui réponde : on relit
  }
  if (istListe(k) && meins() === m) merk = { konto, ma: m.ma, marke: typeof k.data.marke === "string" && k.data.marke ? k.data.marke : null, liste: k.data.liste, ketten: null };
  else merk = null;
  return { k, ma: m.ma, gleich: false };
}

/** Les chaînes des racines choisies : la réponse rpc d'avant, ou celle gardée quand rien n'a changé. */
export async function kettenHolen(rpc, kk, wurzeln) {
  const sch = [...wurzeln].sort().join("\n");
  const m = meins();
  const kd = kk && kk.k && kk.k.data;
  if (kk && kk.gleich && m && m.ketten && kd && m.ketten.sch === sch && m.ketten.version != null
    && m.ketten.version === kd.version && m.ketten.am != null && m.ketten.am === kd.am)
    return { data: { liste: m.ketten.liste, version: kd.version, am: kd.am }, error: null };
  const v = kk.ma ? await rpc("dokumente_ketten_der_ids", { p_ids: wurzeln }) : await rpc("dokumente_ketten_lesen", { p_wurzeln: wurzeln });
  if (m && meins() === m && m.marke) m.ketten = istListe(v) ? { sch, version: v.data.version, am: v.data.am, liste: v.data.liste } : null;
  return v;
}

/** Pour les bancs. */
export function _seitVergessen() { seitFehlt = false; merk = null; }

// ============================================================
//  18.11.2026 · LENTEUR (M3.lent) — LA MARQUE DÈS LA PREMIÈRE LECTURE.
//
//  MESURÉ EN PROD (M6, pg_stat_statements) : `dokumente_ketten_der_ids` = 1 974 ms en moyenne, max 7 954 ms.
//  Ci-dessus, la première lecture d'un compte passe par les portes d'avant, qui ne rendent PAS de marque :
//  `kettenHolen` ne garde donc pas les chaînes (il exige `m.marke`), la deuxième lecture reçoit la liste
//  entière avec sa première marque et RELIT les chaînes. Deux fois ~2 s à chaque chargement de l'app.
//
//  Or `dokumente_wahlkoepfe_seit(null)` et `dokumente_ma_koepfe_seit(null)` (20261111106000) rendent déjà
//  « la réponse de la porte d'avant || {marke} », avec le droit revérifié par le serveur à chaque appel.
//  Sous `perf:ma_katalog_marke_sofort` = "an", la première lecture SANS lecture anticipée les appelle tout de
//  suite : mêmes têtes, plus la marque ; les chaînes lues à ce passage sont gardées aux MÊMES conditions
//  qu'aujourd'hui au passage suivant (marque ET racines identiques, version et heure confirmées par le serveur).
//  Rien n'est gardé de plus qu'avant : seulement un passage plus tôt.
//  Porte absente, erreur, réponse sans liste : `null` → les portes d'avant, mot pour mot.
//  Éteint (Standard) : rien ne change. Fiche : docs/schalter/perf-ma-katalog-marke-sofort.md
//  Banc : src/__tests__/lenteur-1118/ma-katalog-marke-sofort.test.js
// ============================================================
export const MARKE_SOFORT_SCHALTER = "perf:ma_katalog_marke_sofort";
function markeSofortAn() { try { return !!perfSchalterAn(MARKE_SOFORT_SCHALTER); } catch { return false; } }
async function sofortHolen(rpc, konto) {
  try {
    let k = await rpc("dokumente_wahlkoepfe_seit", { p_marke: null });
    if (OHNE_TUER(k)) { seitFehlt = true; return null; }
    if (!k || k.error) return null;
    const ma = k.data == null;
    if (ma) { k = await rpc("dokumente_ma_koepfe_seit", { p_marke: null }); if (OHNE_TUER(k)) { seitFehlt = true; return null; } }
    if (!istListe(k)) return null;
    const marke = typeof k.data.marke === "string" && k.data.marke ? k.data.marke : null;
    merk = konto && konto === kontoAktuell() ? { konto, ma, marke, liste: k.data.liste, ketten: null } : null;
    return { k, ma, gleich: false };
  } catch { return null; }
}
