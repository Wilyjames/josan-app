// ============================================================
//  ZWILLING NEU — LES CAS CALCULÉS ET LES ABLÄUFE EN COURS, HORS DU PLANSPIEL (décision de COORD4, 23.12.2026).
//  Un seul calcul : le moteur du direct (dauerlauf.js, tel quel), réduit aux Teile dont FAELLE et DRAN ont besoin.
//   ① ce qui est gardé pour CE compte est montré tout de suite, avec son heure ;
//   ② l'écran visible et le navigateur au repos : ces Teile sont refaits en arrière-plan, puis remplacent et sont gardés ;
//   ③ rien de gardé, rien de calculé : null, et la liste dit « nicht gelesen ». Jamais 0.
//  Un changement dans l'app ne refait que ce qu'il touche (host/horchen.js : les sonnettes de l'app). Lecture seule, sauf le rangement par `ablage`.
// ============================================================
export const ZIEL = Object.freeze(["FAELLE", "DRAN"]);
const T = "../../planspielFassung/direkt/teile/";
/** Seulement ces fichiers : tout le dossier ferait télécharger 78 morceaux. Un banc relit `braucht` et `gern` et refuse un oubli. */
// dans une fonction : un banc qui assemble l'écran sans vite ne connaît pas import.meta.glob, et n'en a pas besoin (il donne ses porten)
const TEILE = () => import.meta.glob(["../../planspielFassung/direkt/teile/{faelle,faelle_a,faelle_b,faelle_werkzeug,bau,quellen,ablaufKatalog,ablaeufe,verlauf,wochenwelt,eingang,appstand,dran,absage_gemeldet}.js"]);
export const teileNamen = () => Object.keys(TEILE()).map((p) => p.slice(T.length, -3)).sort();
export async function teileLaden() { return { teile: (await Promise.all(Object.values(TEILE()).map((l) => l()))).map((m) => m.teil) }; }

/** Une lecture gardée de plus d'un jour ne dit plus rien de ce qui presse : elle n'est pas montrée (la même limite que les mesures de la file). */
export const ALT_MS = 24 * 3600 * 1000;
/** Ce que cette session a déjà : compte + profil → { FAELLE, DRAN, gelesen }. En mémoire seulement, jamais sur l'appareil. */
let MERK = { wer: null, wert: null };
export const vergessen = () => { MERK = { wer: null, wert: null }; };
const LEER = Object.freeze({ FAELLE: null, DRAN: null, gelesen: null, frisch: false, rechnet: false });

/**
 * @param o.wer      compte + profil : ce que l'un a lu ne sert jamais à l'autre
 * @param o.lauf     ({ teile, stueck, fertig }) => { start, geaendert, halt }   le moteur
 * @param o.horcher  ({ tabellen, wecken }) => { stop }                         les sonnettes ; null : pas de direct
 * @param o.ablage   { holen: () => { FAELLE, DRAN, gelesen } | null, ablegen: (x) => void }
 * @param o.ruhe     (f) => stop      attend que l'écran soit dessiné et le navigateur libre
 */
export function berechnetNeu({ wer, laden = teileLaden, lauf, horcher = null, ablage = null, ruhe = nachDemBild, jetzt = Date.now }) {
  let lebt = true, D = null, H = null, abRuhe = null, S = MERK.wer === wer && MERK.wert ? { ...MERK.wert, frisch: false, rechnet: true } : { ...LEER, rechnet: true };
  const hoerer = new Set(), setz = (neu) => { if (!lebt) return; S = { ...S, ...neu }; if (S.gelesen != null) MERK = { wer, wert: { FAELLE: S.FAELLE, DRAN: S.DRAN, gelesen: S.gelesen } }; for (const f of [...hoerer]) { try { f(); } catch (e) { console.error(e); } } };
  const fertig = (r) => {
    const w = r.K ? r.K.werte : new Map(), F = w.get("FAELLE") || null, d = w.get("DRAN") || null;
    // tombé cette fois : la valeur d'avant reste, avec SON heure ; jamais une vieille valeur sous l'heure d'aujourd'hui
    if (F && d) { const x = { FAELLE: F, DRAN: d, gelesen: r.K.jetzt }; setz({ ...x, frisch: true, rechnet: false }); if (ablage && !(r.nichtGelesen || []).length) Promise.resolve().then(() => ablage.ablegen(x)).catch(() => {}); return; }
    if (S.gelesen != null) { setz({ frisch: false, rechnet: false }); return; }
    setz({ FAELLE: F, DRAN: d, gelesen: F || d ? r.K.jetzt : null, frisch: false, rechnet: false });
  };
  const los = async () => {
    try {
      const { teile } = await laden(); if (!lebt) return;
      D = lauf({ teile, fertig }); if (horcher) H = horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))], wecken: (tab) => (tab.has("*") ? D.start() : D.geaendert(tab)) });
      await D.start();
    } catch (e) { console.warn("[zwilling-neu] berechnete Fälle:", String((e && e.message) || e).slice(0, 200)); setz({ rechnet: false }); }
  };
  if (ablage && S.gelesen == null) Promise.resolve().then(() => ablage.holen()).then((x) => { if (x && x.FAELLE && x.DRAN && Number.isFinite(x.gelesen) && jetzt() - x.gelesen < ALT_MS && !(S.gelesen >= x.gelesen)) setz({ FAELLE: x.FAELLE, DRAN: x.DRAN, gelesen: x.gelesen, frisch: false }); }).catch(() => {});
  abRuhe = ruhe(() => { if (lebt) los(); });
  return {
    stand: () => S, abonnieren(f) { hoerer.add(f); return () => hoerer.delete(f); },
    halt() { lebt = false; hoerer.clear(); if (typeof abRuhe === "function") abRuhe(); if (H) H.stop(); if (D) D.halt(); },
  };
}

/** Deux images dessinées, puis un moment libre (au plus tard 1,5 s après). */
export function nachDemBild(f) {
  let aus = false, id = null; const g = globalThis, bild = g.requestAnimationFrame || ((h) => setTimeout(h, 16));
  bild(() => bild(() => { if (aus) return; id = g.requestIdleCallback ? g.requestIdleCallback(() => { if (!aus) f(); }, { timeout: 1500 }) : setTimeout(() => { if (!aus) f(); }, 200); }));
  return () => { aus = true; if (id != null) (g.cancelIdleCallback && g.requestIdleCallback ? g.cancelIdleCallback : clearTimeout)(id); };
}
