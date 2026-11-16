// ============================================================
//  PERF 03.11 · UNE FRAPPE NE COPIE PLUS TOUTE LA SEMAINE.
//
//  `updateWeek` (legacy/App.jsx) faisait `JSON.parse(JSON.stringify(semaine))`
//  à CHAQUE geste — une semaine de 40 Kästen sérialisée puis relue pour
//  changer une lettre (audit : 152 ms médiane par touche en dev). Les
//  mutateurs (`mut(w=>{w.blocks[bi].mat[mi].name=v;})`) écrivent où ils
//  veulent : on ne peut pas deviner le chemin d'avance.
//
//  `wocheAendern(semaine, mut)` donne au mutateur un BROUILLON qui se lit
//  comme la semaine et ne copie, à l'écriture, que le chemin touché
//  (copie-sur-écriture). Le reste de la semaine est PARTAGÉ avec l'état
//  précédent — ce qui suppose qu'on ne le mute jamais en place, et c'est
//  précisément la règle que le brouillon garantit : l'objet d'origine n'est
//  JAMAIS écrit.
//
//  Ce que le mutateur voit ne change pas : les tableaux restent des tableaux
//  (`Array.isArray`, `push`, `splice`, `sort`, `filter`), un objet sorti du
//  brouillon puis réinséré ailleurs (`w.blocks.push(w.blocks[0])`) y retrouve
//  sa valeur finale, un objet neuf qui CONTIENT des morceaux du brouillon
//  (`{...m, name}`) est résolu en profondeur.
// ============================================================

const ZUSTAENDE = new WeakMap(); // proxy → état

function istPlain(v) {
  if (!v || typeof v !== "object") return false;
  if (Array.isArray(v)) return true;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
}

function flacheKopie(v) {
  if (Array.isArray(v)) return v.slice();
  return Object.assign(Object.create(Object.getPrototypeOf(v)), v);
}

function entwurf(basis, eltern) {
  const z = { basis, kopie: null, kinder: new Map(), eltern, fertig: false, ergebnis: undefined, proxy: null };
  const aktuell = () => z.kopie || z.basis;
  const schreibbar = () => {
    if (!z.kopie) {
      z.kopie = flacheKopie(z.basis);
      if (z.eltern) z.eltern.schreibbar();
    }
    return z.kopie;
  };
  z.schreibbar = schreibbar;
  const ziel = Array.isArray(basis) ? [] : {};
  z.proxy = new Proxy(ziel, {
    get(_t, prop) {
      const quelle = aktuell();
      const v = quelle[prop];
      if (typeof prop === "symbol" || !Object.prototype.hasOwnProperty.call(quelle, prop)) return v;
      if (!istPlain(v) || ZUSTAENDE.has(v)) return v;
      const kind = z.kinder.get(prop);
      if (kind && kind.basis === v) return kind.proxy;
      const neu = entwurf(v, z);
      z.kinder.set(prop, neu);
      return neu.proxy;
    },
    set(_t, prop, wert) {
      const k = schreibbar();
      k[prop] = wert;
      z.kinder.delete(prop);
      return true;
    },
    deleteProperty(_t, prop) {
      const k = schreibbar();
      delete k[prop];
      z.kinder.delete(prop);
      return true;
    },
    has(_t, prop) { return prop in aktuell(); },
    ownKeys() { return Reflect.ownKeys(aktuell()); },
    getOwnPropertyDescriptor(_t, prop) {
      const quelle = aktuell();
      const d = Reflect.getOwnPropertyDescriptor(quelle, prop);
      if (!d) return undefined;
      if (Array.isArray(quelle) && prop === "length") return d;
      if ("value" in d) d.value = this.get(_t, prop);
      d.configurable = true;
      return d;
    },
    defineProperty(_t, prop, desc) {
      const k = schreibbar();
      z.kinder.delete(prop);
      return Reflect.defineProperty(k, prop, { configurable: true, enumerable: true, writable: true, ...desc });
    },
    getPrototypeOf() { return Object.getPrototypeOf(z.basis); },
  });
  ZUSTAENDE.set(z.proxy, z);
  return z;
}

function abschliessen(z, gesehen) {
  if (z.fertig) return z.ergebnis;
  z.fertig = true;
  if (!z.kopie) { z.ergebnis = z.basis; return z.ergebnis; }
  const k = z.kopie;
  z.ergebnis = k;
  for (const key of Object.keys(k)) {
    const v = k[key];
    const kind = z.kinder.get(key);
    const r = (kind && kind.basis === v) ? abschliessen(kind, gesehen) : aufloesen(v, gesehen);
    if (r !== v) k[key] = r;
  }
  return k;
}

/** Une valeur ASSIGNÉE pendant le geste : un brouillon se résout, un objet
 *  neuf est parcouru (il peut porter des brouillons : `{...m}`). Un objet
 *  sans brouillon n'est jamais écrit — même s'il vient de l'ancien état. */
function aufloesen(v, gesehen) {
  const z = v && typeof v === "object" ? ZUSTAENDE.get(v) : null;
  if (z) return abschliessen(z, gesehen);
  if (!istPlain(v) || gesehen.has(v)) return v;
  gesehen.add(v);
  for (const key of Object.keys(v)) {
    const alt = v[key];
    const r = aufloesen(alt, gesehen);
    if (r !== alt) v[key] = r;
  }
  return v;
}

/** La semaine après le geste `mut`, en ne copiant que ce que `mut` a écrit.
 *  Rend l'objet d'ORIGINE quand rien n'a été écrit. Une semaine qui n'est pas
 *  un objet simple retombe sur l'ancienne copie complète. */
export function wocheAendern(woche, mut) {
  if (!istPlain(woche)) {
    const w = JSON.parse(JSON.stringify(woche));
    mut(w);
    return w;
  }
  const wurzel = entwurf(woche, null);
  mut(wurzel.proxy);
  return abschliessen(wurzel, new Set());
}

/** Pour les bancs : vrai si `v` est un brouillon encore vivant. */
export function istEntwurf(v) { return !!(v && typeof v === "object" && ZUSTAENDE.has(v)); }
