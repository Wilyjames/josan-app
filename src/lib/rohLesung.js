// ============================================================
//  04.11.2026 · Business-Audit AUD-X-003 / AUD-D17-008 / AUD-D07-G2-004 /
//  AUD-D04-G2-003 / AUD-D12-011 (lot perf-transverse) — LES LECTURES D'UN
//  MÊME INSTANT PARTENT ENSEMBLE, ET UNE CLEF EN VOL N'EST PAS RELUE.
//
//  MESURÉ (staging, 04.11) : à l'ouverture de la Disposition (Unterkunft)
//  6× GET app_state key=state:unterkunft:elmarke, 6× kv_zeilen_lesen
//  state:tankbelegzuordnung ; au Cockpit 5 GET app_state séparés
//  (buerokonfig, nachweis, azkkorrektur, azkeinstellungen, erloeszuordnung,
//  ≈ 1,2 s chacun) et app_state_eigen_lesen ×4 ; au Statistiker ≈ 10 GET
//  app_state en parallèle ; après un geste Unterkunft ~12 relectures.
//  Chaque requête TanStack lit sa clef par `sGet`, chacune son aller-retour.
//
//  LA RÈGLE (le magasin, `sGet`, ne change rien d'autre) :
//   ① les lectures demandées dans la même tâche (`planen`, un tour de boucle)
//     partent en UNE lecture groupée (`viele`, = window.storage.getViele :
//     app_state key=in.(…), la porte des tables, les parts eigen groupées) ;
//   ② une clef déjà demandée et pas encore partie rejoint la demande ;
//   ③ une clef PARTIE et pas encore revenue est partagée — SAUF si une
//     écriture locale de cette clef est partie depuis le départ
//     (`geschriebenSeit`) ou si le temps réel l'a annoncée (`vergessen`) :
//     une réponse d'avant ne sert personne après ;
//   ④ la lecture groupée tombe → chaque clef repart seule (`einzeln`), avec
//     ses propres gardes : aucune erreur n'est mise en commun.
//   ⑤ `vorn()` (des Sets, ou null) : les clés de chacun partent dans LEUR groupe. Un groupe ne rend rien avant sa réponse la plus lente ; ce que le
//     premier écran attend n'est donc plus retenu par trente clés que personne ne regarde encore. Une demande de plus par groupe, au même instant.
//  Rien n'est gardé après la réponse : ce n'est pas un cache.
//  Allumé par `lesenBuendeln(true)` (main.jsx) ; éteint par défaut, les bancs
//  qui doublent `window.storage.get` voient le chemin d'avant.
// ============================================================

export function rohLeseBuendel({ einzeln, viele, max = 60, planen = (f) => setTimeout(f, 0),
  geschriebenSeit = () => false, vorn = () => null, jetzt = () => Date.now() } = {}) {
  const imFlug = new Map();   // clef → { p, los }
  let warte = null;           // Map clef → { p, ok, nein } (pas encore partie)
  const einzelnLos = (k, w) => { Promise.resolve().then(() => einzeln(k)).then(w.ok, w.nein); };
  function abschicken() {
    const los = warte; warte = null;
    if (!los) return;
    const t = jetzt();
    const keys = [...los.keys()];
    for (const k of keys) { const e = imFlug.get(k); if (e && e.p === los.get(k).p) e.los = t; }
    const v = vorn() || [], gruppen = [];
    for (const g of [...v.map((s) => keys.filter((k) => s.has(k))), keys.filter((k) => !v.some((s) => s.has(k)))]) for (let i = 0; i < g.length; i += max) gruppen.push(g.slice(i, i + max));
    for (const teil of gruppen) {
      if (teil.length === 1) { einzelnLos(teil[0], los.get(teil[0])); continue; }   // une seule clef : la lecture d'avant, mot pour mot
      Promise.resolve().then(() => viele(teil)).then(
        (r) => { for (const k of teil) los.get(k).ok((r && r[k]) || null); },
        () => { for (const k of teil) einzelnLos(k, los.get(k)); });
    }
  }
  return {
    lies(key) {
      if (warte && warte.has(key)) return warte.get(key).p;                       // ②
      const da = imFlug.get(key);
      if (da && da.los != null && !geschriebenSeit(key, da.los)) return da.p;     // ③
      let ok, nein;
      const p = new Promise((a, b) => { ok = a; nein = b; });
      if (!warte) { warte = new Map(); planen(abschicken); }
      warte.set(key, { p, ok, nein });
      const e = { p, los: null };
      imFlug.set(key, e);
      const weg = () => { if (imFlug.get(key) === e) imFlug.delete(key); };
      p.then(weg, weg);
      return p;
    },
    /** Le temps réel a annoncé `key` (ou tout, sans clef) : plus de partage d'une lecture partie avant. */
    vergessen(key) { if (typeof key === "string" && key) imFlug.delete(key); else imFlug.clear(); },
    _imFlug: () => imFlug.size,
  };
}
