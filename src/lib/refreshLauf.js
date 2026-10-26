// ============================================================
//  26.10.2026 · W2 P03 — LE RATTRAPAGE NE SE CHEVAUCHE PLUS, ET IL LIT GROUPÉ.
//
//  Audit P03, vérifié dans legacy/App.jsx : `refresh` (filet de 120 s, retour
//  au premier plan, rafales du temps réel, relecture ciblée n°460 ③) n'avait
//  AUCUN verrou partagé — deux déclencheurs rapprochés lançaient deux passes
//  complètes en parallèle — et chaque passe lisait l'index puis CHAQUE semaine
//  avec `await` dans la boucle, puis ~30 clés `state:*` une requête chacune.
//  Mesuré (MESSUNG.md, Admin) : ~100 requêtes par filet de 120 s.
//
//  ① `einzelLauf` : une passe à la fois. Ce qui arrive pendant une passe est
//     FUSIONNÉ en UNE passe suivante (rien n'est perdu : un changement survenu
//     pendant la lecture peut ne pas y être, d'où la passe de rattrapage).
//  ② `leseBuendel` : les lectures `sGet(k, fb)` lancées dans le même tour
//     partent en UNE lecture groupée par repli (`sGetViele`, mêmes gardes que
//     `sGet` clef par clef : version, miroir, saisie en file).
//  ③ `wochenGleich` : une semaine relue identique garde SON objet — l'écran
//     ne se redessine pas et `planFolger` ne repart pas pour rien.
// ============================================================

/** ① Une passe à la fois ; les demandes pendant une passe n'en font qu'une de plus. */
export function einzelLauf(fn, vereinen = (a, b) => b) {
  let laeuft = false;
  let naechster = null;   // { arg, promise, ok, nein }
  const los = (arg) => {
    laeuft = true;
    let p;
    try { p = Promise.resolve(fn(arg)); } catch (e) { p = Promise.reject(e); }
    const weiter = () => {
      laeuft = false;
      if (!naechster) return;
      const n = naechster;
      naechster = null;
      los(n.arg).then(n.ok, n.nein);
    };
    p.then(weiter, weiter);
    return p;
  };
  const rufen = (arg) => {
    if (!laeuft) return los(arg);
    if (naechster) { naechster.arg = vereinen(naechster.arg, arg); return naechster.promise; }
    let ok, nein;
    const promise = new Promise((a, b) => { ok = a; nein = b; });
    naechster = { arg, promise, ok, nein };
    return promise;
  };
  rufen.laeuft = () => laeuft;
  return rufen;
}

const kopie = (v) => (v == null || typeof v !== "object" ? v : JSON.parse(JSON.stringify(v)));

/** ② Les `(clé, repli)` d'un même tour → une lecture groupée par repli. */
export function leseBuendel(leseViele, { takt = (f) => Promise.resolve().then(f) } = {}) {
  let offen = null;   // Map(repli sérialisé → { fb, eintraege })
  const abschicken = (gruppen) => Promise.all([...gruppen.values()].map(async (g) => {
    let werte;
    try { werte = await leseViele([...new Set(g.eintraege.map((e) => e.k))], g.fb); }
    catch (err) { for (const e of g.eintraege) e.nein(err); return; }
    const vergeben = new Set();
    for (const e of g.eintraege) {
      const v = werte ? werte[e.k] : undefined;
      // Deux lecteurs de la même clé ne partagent jamais le même objet.
      if (vergeben.has(e.k)) e.ok(kopie(v)); else { vergeben.add(e.k); e.ok(v); }
    }
  }));
  return (k, fb) => new Promise((ok, nein) => {
    if (!offen) {
      offen = new Map();
      takt(() => { const g = offen; offen = null; return abschicken(g); });
    }
    let s;
    try { s = JSON.stringify(fb === undefined ? null : fb); } catch { s = "?" + offen.size; }
    if (!offen.has(s)) offen.set(s, { fb, eintraege: [] });
    offen.get(s).eintraege.push({ k, ok, nein });
  });
}

/** ③ Deux semaines dépliées portent-elles le même contenu ? */
export function wochenGleich(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; }
}

/** ③ La liste relue, où chaque semaine inchangée garde l'objet déjà tenu ;
 *  rend `alt` lui-même quand rien n'a changé (même ordre, mêmes contenus). */
export function wochenBehalten(alt, neu) {
  const vorher = new Map((alt || []).map((w) => [w && w.tag, w]));
  let gleich = Array.isArray(alt) && alt.length === neu.length;
  const aus = neu.map((w, i) => {
    const a = w ? vorher.get(w.tag) : undefined;
    const behalten = a && wochenGleich(a, w) ? a : w;
    if (gleich && alt[i] !== behalten) gleich = false;
    return behalten;
  });
  return gleich ? alt : aus;
}
