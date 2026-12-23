// K2 · 23.12.2026 — LA MÉMOIRE D'UN SEUL PASSAGE DU DIRECT. Lire 34 maisons demandait 200 requêtes pour 80 réponses différentes, et chaque
// métier reconstruisait une maison déjà construite. `innenLesen(ref, { …, merk })` : la même maison, la même lecture, une seule fois.
//  · Créée au début d'un passage, jetée à la fin (K.einmal) : jamais gardée plus longtemps, jamais partagée avec un écran de l'app, qui
//    lit toujours lui-même. Sans `merk`, innenLesen fait exactement ce qu'il faisait.
//  · Un échec n'est pas gardé. Une réponse « nicht gelesen » (null) ne l'est pas non plus : le suivant réessaie, comme avant.
//  · Ce qui dépend du plan est rangé par l'objet « weeks » reçu : un autre plan, une autre réponse. Lecture seule, rien n'est modifié.
import { W1_LESEN } from "./innenW1Lesen1222.js";
import { W3_LESER } from "./innenW3Lesen1222.js";
import { PLAN_STAND_LESEN } from "./planStand1222.js";
import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";

/** Ce que la lecture des projets et celle de la Wirtschaft ont en commun. */
const GLEICHE = ["weeks", "projekte", "kataloge"];
/** `wirtschaftGemerkt` garde son bilan toute la journée : dans un écran, un choix ; en direct, un chiffre qui ne bouge plus. Ici, il est relu à chaque passage,
 *  et `wirtschaft` (facultatif) est la lecture que les autres Teile du passage font déjà : un seul bilan pour tous. */
const frisch = (wirtschaft) => ({ ...W3_LESER, wirtschaft: async (o) => { const w = wirtschaft ? await wirtschaft(o) : await (await import("./wirtschaftLesen1222.js")).wirtschaftGemerkt({ ...o, neu: true }); return (w && w.bild) || null; } });

export function leseMerkNeu({ w1 = W1_LESEN, wirtschaft = null, w3 = frisch(wirtschaft), plan = PLAN_STAND_LESEN } = {}) {
  const m = new Map(), nummern = new WeakMap(); let n = 0;
  const nr = (o) => { if (!o || typeof o !== "object") return String(o); if (!nummern.has(o)) nummern.set(o, ++n); return `#${nummern.get(o)}`; };
  const einmal = (name, f) => {
    if (!m.has(name)) { const p = Promise.resolve().then(f), weg = () => { if (m.get(name) === p) m.delete(name); }; m.set(name, p); p.then((v) => { if (v == null) weg(); }, weg); }
    return m.get(name);
  };
  const wort = (a) => JSON.stringify(a, (_, v) => (v === undefined ? "∅" : v));
  const merken = (art, tafel, schluessel) => Object.freeze(Object.fromEntries(Object.entries(tafel).map(([k, f]) => [k, (...a) => einmal(`${art}|${k}|${schluessel(a)}`, () => f(...a))])));
  /** Le même contenu lu deux fois dans ce passage devient le même objet : ce que l'app garde par objet (projektIstGemerkt : les heures de chaque projet) sert alors aux deux. */
  const gleiche = new Map(), gleich = (name, x) => { if (!x || typeof x !== "object") return x; const t = JSON.stringify(x), da = gleiche.get(name); if (da && da.t === t) return da.x; if (!da) gleiche.set(name, { t, x }); return x; };
  const w3n = { ...w3, ...(w3.projekte ? { projekte: async (...a) => { const w = await w3.projekte(...a); return w && typeof w === "object" && !Array.isArray(w) ? { ...w, ...Object.fromEntries(GLEICHE.filter((k) => w[k]).map((k) => [k, gleich(k, w[k])])) } : w; } } : {}) };
  const W3 = Object.freeze({ ...merken("w3", w3n, wort), ...(w3.qm ? { qm: async () => merken("qm", await w3.qm(), wort) } : {}) });
  return Object.freeze({
    einmal, nr, gleich,
    /** Une maison entière : lieu, semaine, regardeur, avec ou sans le bâtiment dessiné. Un `an` de banc ne se mélange pas : un passage n'en a qu'un. */
    haus: (ref, o, f) => einmal(`haus|${wort([ref, o.kw ?? null, o.profil ?? null, o.heute ?? null, innenModellAn(o.an)])}|${nr(o.quellen)}|${nr(o.q)}`, f),
    /** Les lectures de W1 (Baustelle, Mitarbeiter, Wochenplan …) : (basis, rechte, profil). */
    w1: merken("w1", { ...w1, ...(w1.projektStunden && W3.projekte ? { projektStunden: (b, rechte, profil) => w1.projektStunden(b, rechte, profil, W3.projekte) } : {}) }, ([b, rechte, profil]) => `${nr(b && b.weeks)}|${nr(b && b.mitarbeiter)}|${wort([rechte, profil])}`),
    /** « Plan envoyé ou non » et les constats datés : la même réponse pour toutes les maisons qui montrent ce plan. */
    plan: merken("plan", plan, ([b]) => `${nr(b && b.weeks)}|${nr(b && b.mitarbeiter)}`),
    /** Celles de W3 (Statistik, Projekte, Verwaltung, Datencenter …). `qm` rend une table de lectures : elles sont gardées une à une. */
    w3: W3,
  });
}
