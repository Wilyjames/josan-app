// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026) — ① la doublure du navigateur.
//  Les modules de l'app demandent window, document ou localStorage à leur chargement. Dans un Worker, ils trouvent ici une doublure en mémoire : rien n'est
//  dessiné, rien n'est gardé, elle meurt avec le Worker. À importer AVANT tout module de l'app.
//  navigator, location, fetch, crypto et performance sont les vrais (même origine que l'app).
// ============================================================
const nichts = () => {}
export class Speicher {
  constructor() { this.m = new Map() }
  getItem(k) { return this.m.has(String(k)) ? this.m.get(String(k)) : null } setItem(k, v) { this.m.set(String(k), String(v)) } removeItem(k) { this.m.delete(String(k)) }
  clear() { this.m.clear() } key(i) { return [...this.m.keys()][i] ?? null } get length() { return this.m.size }
}
const knoten = (tag = 'div') => ({
  tagName: tag.toUpperCase(), nodeType: 1, style: { setProperty: nichts, removeProperty: nichts }, dataset: {}, children: [], childNodes: [], classList: { add: nichts, remove: nichts, toggle: nichts, contains: () => false },
  setAttribute: nichts, getAttribute: () => null, removeAttribute: nichts, hasAttribute: () => false, appendChild: (x) => x, append: nichts, prepend: nichts, insertBefore: (x) => x, removeChild: nichts, remove: nichts,
  addEventListener: nichts, removeEventListener: nichts, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
  textContent: '', innerHTML: '', isConnected: true, sheet: { insertRule: nichts }, cloneNode: () => knoten(tag), contains: () => false, getContext: () => null, focus: nichts,
})
/** Pose la doublure sur `g`, sans jamais toucher ce que `g` a déjà. */
export function huelleAnziehen(g) {
  const setz = (k, v) => { if (k in g && g[k] != null) return; try { Object.defineProperty(g, k, { configurable: true, writable: true, value: v }) } catch { /* fest */ } }
  setz('window', g)
  setz('document', { ...knoten('#document'), nodeType: 9, documentElement: knoten('html'), head: knoten('head'), body: knoten('body'), createElement: knoten, createElementNS: (_n, t) => knoten(t), createTextNode: (t) => ({ nodeType: 3, textContent: t }),
    createDocumentFragment: () => knoten('#fragment'), getElementById: () => null, getElementsByTagName: () => [], getElementsByClassName: () => [], hidden: false, visibilityState: 'visible', readyState: 'complete', cookie: '', currentScript: null, activeElement: null, adoptedStyleSheets: [] })
  setz('localStorage', new Speicher()); setz('sessionStorage', new Speicher()); setz('history', { pushState: nichts, replaceState: nichts, state: null, length: 1 })
  setz('matchMedia', () => ({ matches: false, media: '', addEventListener: nichts, removeEventListener: nichts, addListener: nichts, removeListener: nichts })); setz('getComputedStyle', () => ({ getPropertyValue: () => '' })); setz('scrollTo', nichts)
  setz('innerWidth', 1440); setz('innerHeight', 900); setz('devicePixelRatio', 1); setz('screen', { width: 1440, height: 900 })
  setz('requestAnimationFrame', (f) => setTimeout(() => f(performance.now()), 16)); setz('cancelAnimationFrame', (t) => clearTimeout(t)); setz('requestIdleCallback', (f) => setTimeout(() => f({ timeRemaining: () => 50, didTimeout: false }), 1)); setz('cancelIdleCallback', (t) => clearTimeout(t))
  class Beobachter { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } } for (const k of ['ResizeObserver', 'IntersectionObserver', 'MutationObserver']) setz(k, Beobachter)
  class Element {} for (const k of ['HTMLElement', 'Element', 'Node', 'SVGElement', 'HTMLInputElement', 'ShadowRoot', 'HTMLIFrameElement']) setz(k, Element)
  setz('CSS', { escape: (s) => String(s), supports: () => false }); setz('Image', class { set src(_v) {} }); setz('PopStateEvent', class extends Event { constructor(t, o = {}) { super(t); this.state = o.state } })
}
if (typeof globalThis.WorkerGlobalScope === 'function' && globalThis instanceof globalThis.WorkerGlobalScope) huelleAnziehen(globalThis)
