// ============================================================
//  ZWILLING NEU — LES CAS CALCULÉS ET LES ABLÄUFE EN COURS, HORS DU PLANSPIEL (décision de COORD4, 23.12.2026).
//  Un seul calcul : le moteur du direct (dauerlauf.js, tel quel), réduit aux Teile dont FAELLE et DRAN ont besoin.
//   ① ce qui est gardé pour CE compte est montré tout de suite, avec son heure ;
//   ② l'écran visible et le navigateur au repos : ces Teile sont refaits en arrière-plan, puis remplacent et sont gardés ;
//   ③ rien de gardé, rien de calculé : null, et la liste dit « nicht gelesen ». Jamais 0.
//   ④ un résultat entier de moins de 5 minutes que rien n'a changé n'est pas refait ; rien ne part tant que l'écran est caché ou que personne ne regarde.
//  Tous les écrans ouverts partagent le même calcul (berechnetGeteilt).
//  Un changement dans l'app ne refait que ce qu'il touche (host/horchen.js : les sonnettes de l'app). Lecture seule, sauf le rangement par `ablage`.
// ============================================================
import { nurEiner, stadtHoeren, stadtVorn } from "../../../lib/einRechner.js";

export const ZIEL = Object.freeze(["FAELLE", "DRAN"]);
const T = "../../planspielFassung/direkt/teile/";
/** Seulement ces fichiers : tout le dossier ferait télécharger 78 morceaux. Un banc relit `braucht` et `gern` et refuse un oubli ; seul `verlaufSachen` (des noms pour les phrases du Verlauf, neuf lectures) reste dehors. */
// dans une fonction : un banc qui assemble l'écran sans vite ne connaît pas import.meta.glob, et n'en a pas besoin (il donne ses porten)
const TEILE = () => import.meta.glob(["../../planspielFassung/direkt/teile/{faelle,faelle_a,faelle_b,faelle_werkzeug,bau,quellen,ablaufKatalog,ablaeufe,verlauf,wochenwelt,eingang,appstand,dran,absage_gemeldet,verlaufRoh,woche}.js"]);
export const teileNamen = () => Object.keys(TEILE()).map((p) => p.slice(T.length, -3)).sort();
export async function teileLaden() { return { teile: (await Promise.all(Object.values(TEILE()).map((l) => l()))).map((m) => m.teil) }; }

/** Une lecture gardée de plus d'un jour ne dit plus rien de ce qui presse : elle n'est pas montrée (la même limite que les mesures de la file). */
export const ALT_MS = 24 * 3600 * 1000;
/** Plus jeune que cela, entier et sans changement signalé : montré tel quel, pas de nouveau calcul. */
export const FRISCH_MS = 5 * 60000;
/** Ce que l'on attend la garde du serveur avant de calculer sans elle. */
const HOLEN_MS = 3000;
/** Ce que cette session a déjà : compte + profil → { FAELLE, DRAN, gelesen }. En mémoire seulement, jamais sur l'appareil. */
let MERK = { wer: null, wert: null };
/** Ce que cette session a déjà pour ce compte et ce profil, sans attendre : à la réouverture, la première image est la bonne. */
export const gemerkt = (wer) => (MERK.wer === wer && MERK.wert ? { ...MERK.wert.stand, frisch: false, rechnet: true } : null);
export const vergessen = () => { MERK = { wer: null, wert: null }; for (const g of GETEILT.values()) g.aus(); };
const LEER = Object.freeze({ FAELLE: null, DRAN: null, gelesen: null, frisch: false, rechnet: false });

const DOK = { da: () => typeof document === "undefined" || !document.hidden, hoeren(f) { if (typeof document === "undefined") return () => {}; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); } };
/**
 * @param o.wer      compte + profil : ce que l'un a lu ne sert jamais à l'autre
 * @param o.lauf     ({ teile, stueck, fertig }) => { start, geaendert, halt }   le moteur
 * @param o.weg      () => void : ranger ce que `laden` a ouvert (le Worker), même si rien n'a encore couru
 * @param o.ruhen    () => void : den Worker beenden ; `laden` macht danach einen neuen (Telefon, lib/einRechner.js)
 * @param o.horcher  ({ tabellen, wecken }) => { stop }                         les sonnettes ; null : pas de direct
 * @param o.ablage   { holen: () => { FAELLE, DRAN, gelesen } | null, ablegen: (x) => void }
 * @param o.gilt     () => bool : c'est encore ce compte ; sinon rien n'est montré, gardé ni rangé
 * @param o.sicht    { da: () => bool, hoeren: (f) => stop }     l'écran est visible
 * @param o.ruhe     (f) => stop      attend que l'écran soit dessiné et le navigateur libre
 */
export function berechnetNeu({ wer, laden = teileLaden, lauf, horcher = null, weg = null, ruhen = null, nebenan = null, ablage = null, ruhe = nachDemBild, jetzt = Date.now, gilt = () => true, sicht = DOK }) {
  const da = MERK.wer === wer && MERK.wert;
  let lebt = true, D = null, H = null, abRuhe = null, abSicht = null, uhr = null, S = da ? { ...da.stand, frisch: false, rechnet: true } : { ...LEER, rechnet: true };
  let schlaeft = false, dran = false, runde = 0;   // schlafen() : ein Lauf von vorher setzt nichts mehr
  let wach = true, offen = null, gelaufen = false, begonnen = -Infinity, gebeten = -Infinity, ganz = da ? da.ganz : false;   // `offen` : ce qui a changé et attend un regard ; `ganz` : rien ne manquait au dernier résultat
  const hoerer = new Set(), setz = (neu) => { if (!lebt) return; S = { ...S, ...neu }; if (S.gelesen != null) MERK = { wer, wert: { ganz, stand: { FAELLE: S.FAELLE, DRAN: S.DRAN, gelesen: S.gelesen } } }; for (const f of [...hoerer]) { try { f(); } catch (e) { console.error(e); } } };
  const halt = () => { lebt = false; hoerer.clear(); clearTimeout(uhr); for (const f of [abRuhe, abSicht]) if (typeof f === "function") f(); if (H) H.stop(); if (D) D.halt(); if (weg) weg(); };
  const fertig = (r) => {
    if (!lebt) return; if (!gilt()) { halt(); return; } if (S.roh || S.leer) setz({ roh: null, leer: false });
    const w = r.K ? r.K.werte : new Map(), F = w.get("FAELLE") || null, d = w.get("DRAN") || null;
    // tombé cette fois : la valeur d'avant reste, avec SON heure ; jamais une vieille valeur sous l'heure d'aujourd'hui
    if (F && d) { const x = { FAELLE: F, DRAN: d, gelesen: r.K.jetzt }; ganz = !(r.nichtGelesen || []).length; setz({ ...x, frisch: true, rechnet: false }); if (ablage && ganz) Promise.resolve().then(() => ablage.ablegen(x)).catch(() => {}); return; }
    ganz = false;
    if (S.gelesen != null) { setz({ frisch: false, rechnet: false }); return; }
    setz({ FAELLE: F, DRAN: d, gelesen: F || d ? r.K.jetzt : null, frisch: false, rechnet: false });
  };
  /** L'état frais de l'app, dès qu'il est lu et tant que rien n'est montré. */
  const stueck = (x) => { if (lebt && gilt() && S.gelesen == null && x.werte && x.werte.AS) setz({ roh: { AS: x.werte.AS, jetzt: x.gelesen, woche: x.woche || null } }); };
  const gefallen = (e) => { console.warn("[zwilling-neu] berechnete Fälle:", String((e && e.message) || e).slice(0, 200)); setz({ rechnet: false }); };
  /** Refaire ce qui attend, si quelqu'un regarde. */
  const weiter = () => {
    if (!lebt || !D || !offen || !wach || !sicht.da()) return; if (!gilt()) { halt(); return; }
    const o = offen; offen = null; begonnen = jetzt(); clearTimeout(uhr);
    if (gelaufen && !o.has("*")) { D.geaendert(o); return; }
    gelaufen = true; setz({ rechnet: true }); Promise.resolve(D.start(S.gelesen != null)).catch(gefallen);
  };
  const noetig = (tab) => { offen = new Set([...(offen || []), ...tab]); weiter(); };
  // langsames Netz : was später als HOLEN_MS kommt, gilt noch, solange die Rechnung nichts hat (gemessen : 24 s ohne Zahl, weil es wenige Millisekunden zu spät war)
  const nimm = (x) => { if (x && x.FAELLE && x.DRAN && Number.isFinite(x.gelesen) && jetzt() - x.gelesen < ALT_MS && S.gelesen == null) { ganz = true; setz({ FAELLE: x.FAELLE, DRAN: x.DRAN, gelesen: x.gelesen, frisch: false, roh: null, leer: false }); } };
  const geholt = ablage && S.gelesen == null ? Promise.race([Promise.resolve().then(() => ablage.holen()).then(nimm).catch(() => {}), new Promise((ok) => setTimeout(ok, HOLEN_MS))]) : null;
  const los = async () => {
    const r = ++runde, gilts = () => lebt && r === runde;
    try {
      // rien de gardé : un écran peut montrer une première liste en attendant (entscheidung/schnell.js), avant même que le Worker ait démarré
      Promise.resolve(geholt).then(() => { if (gilts() && S.gelesen == null && S.rechnet) setz({ leer: true }); });
      const { teile } = await laden(); if (!gilts()) return;
      const d = lauf({ teile, fertig: (x) => { if (r === runde) fertig(x); }, stueck: (x) => { if (r === runde) stueck(x); } }); D = d; if (horcher) H = horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))], wecken: noetig });
      await geholt; if (!gilts() || gelaufen) return;
      const alter = ganz && S.gelesen != null ? jetzt() - S.gelesen : Infinity;
      if (offen || alter >= FRISCH_MS) { noetig(["*"]); return; }
      setz({ frisch: true, rechnet: false }); uhr = setTimeout(() => noetig(["*"]), FRISCH_MS - alter);
    } catch (e) { if (gilts()) gefallen(e); }
  };
  abSicht = sicht.hoeren(() => weiter()); abRuhe = ruhe(() => { dran = true; if (lebt && !schlaeft) los(); });
  return {
    stand: () => S, abonnieren(f) { hoerer.add(f); return () => hoerer.delete(f); }, halt, lebt: () => lebt, /** le Worker de la liste, pour un calcul de plus ; null : il ne tourne pas */ nebenan: () => (lebt && nebenan ? nebenan() : null),
    /** Quelque chose a été décidé à `ms` : un résultat lu avant n'est plus frais, même de deux minutes ; il est refait tout de suite, une seule fois par décision. */
    nach(ms) { if (!lebt || !(ms > gebeten) || S.gelesen == null || ms <= S.gelesen || (S.rechnet && begonnen >= ms)) return; gebeten = ms; noetig(["*"]); },
    /** true : der Rechner wird beendet, der letzte Stand bleibt mit seiner Uhrzeit. false : von vorn, denn niemand hat inzwischen gehört, was sich geändert hat. */
    schlafen(an) {
      if (!lebt || an === schlaeft) return; schlaeft = an; if (!an) { if (dran) los(); return; }
      runde++; clearTimeout(uhr); if (H) H.stop(); H = null; if (D) D.halt(); D = null; if (ruhen) ruhen();
      gelaufen = false; offen = null; ganz = false; setz({ frisch: false, rechnet: true });
    },
    /** false : plus personne ne regarde ; les changements sont notés, rien n'est calculé. true : ce qui attend est refait, et tout après 5 minutes. */
    regard(an) { wach = an; if (an) { if (gelaufen && S.gelesen != null && jetzt() - S.gelesen >= FRISCH_MS) noetig(["*"]); else weiter(); } },
  };
}

/** Un seul calcul par compte et profil, pour tous les écrans ouverts ; sans regard il écoute encore 5 minutes, puis s'arrête.
 *  Au téléphone il dort tant que la ville couvre l'écran, sauf pour qui se montre devant elle (`vorn` : un dossier ouvert par-dessus). */
const GETEILT = new Map();
export function berechnetGeteilt(porten, { nach = FRISCH_MS, vorn = false, einer = nurEiner, stadt = stadtVorn, hoeren = stadtHoeren } = {}) {
  const { wer } = porten; for (const [k, g] of [...GETEILT]) if ((k !== wer && !g.n) || !g.B.lebt()) g.aus();
  let g = GETEILT.get(wer);
  if (!g) { g = { n: 0, vorn: 0, weg: null, B: berechnetNeu(porten) }; g.sehen = () => { if (einer()) g.B.schlafen(stadt() && !g.vorn); }; const ab = hoeren(g.sehen); g.aus = () => { ab(); clearTimeout(g.weg); g.B.halt(); if (GETEILT.get(wer) === g) GETEILT.delete(wer); }; GETEILT.set(wer, g); }
  clearTimeout(g.weg); if (vorn) g.vorn++; g.sehen(); if (++g.n === 1) g.B.regard(true);
  const mein = new Set(); let zu = false;
  return {
    stand: g.B.stand, nebenan: g.B.nebenan, nach: g.B.nach, abonnieren(f) { const ab = g.B.abonnieren(f); mein.add(ab); return () => { mein.delete(ab); ab(); }; },
    halt() { if (zu) return; zu = true; for (const ab of mein) ab(); if (vorn) g.vorn--; g.sehen(); if (--g.n) return; g.B.regard(false); g.weg = setTimeout(g.aus, nach); },
  };
}

/** Deux images dessinées, puis un moment libre (au plus tard 1,5 s après). */
export function nachDemBild(f) {
  let aus = false, id = null; const g = globalThis, bild = g.requestAnimationFrame || ((h) => setTimeout(h, 16));
  bild(() => bild(() => { if (aus) return; id = g.requestIdleCallback ? g.requestIdleCallback(() => { if (!aus) f(); }, { timeout: 1500 }) : setTimeout(() => { if (!aus) f(); }, 200); }));
  return () => { aus = true; if (id != null) (g.cancelIdleCallback && g.requestIdleCallback ? g.cancelIdleCallback : clearTimeout)(id); };
}
