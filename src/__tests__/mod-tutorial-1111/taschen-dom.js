// ============================================================
//  mod-tutorial-1111 · UN ÉCRAN DE POCHE. Le dépôt n'a pas de DOM (ni jsdom
//  ni happy-dom) : les gestes purs du Tutorial reçoivent un document INJECTÉ.
//  Celui-ci connaît les sélecteurs d'attribut que ces gestes emploient
//  (`[a="v"]`, `[a^="v"]`, `[a]`, enchaînés), et rien d'autre.
// ============================================================
export function element(attrs = {}, { onClick = null, sichtbar = true, tag = "button" } = {}) {
  const el = {
    tagName: tag.toUpperCase(), attrs: { ...attrs }, klicks: 0, fokus: 0, isConnected: true,
    getAttribute: (n) => (n in el.attrs ? el.attrs[n] : null),
    setAttribute: (n, v) => { el.attrs[n] = String(v); },
    click: () => { el.klicks += 1; if (onClick) onClick(el); },
    focus: () => { el.fokus += 1; },
    getBoundingClientRect: () => (sichtbar ? { left: 10, top: 10, width: 100, height: 40, right: 110, bottom: 50 } : { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
  };
  return el;
}

function passt(el, selektor) {
  const teile = [...selektor.matchAll(/\[([\w-]+)(?:(\^?=)"([^"]*)")?\]/g)];
  if (!teile.length) return false;
  return teile.every(([, name, op, wert]) => {
    const v = el.getAttribute(name);
    if (v == null) return false;
    if (!op) return true;
    return op === "^=" ? v.startsWith(wert) : v === wert;
  });
}

export function dokument(elemente = []) {
  const doc = {
    elemente,
    querySelectorAll: (sel) => doc.elemente.filter((el) => passt(el, sel)),
    querySelector: (sel) => doc.elemente.find((el) => passt(el, sel)) || null,
  };
  return doc;
}
