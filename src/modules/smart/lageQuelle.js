// ============================================================
//  S5-LAGE · 23.12.2026 — LA LISTE DE TOUTE LA COQUE, UNE SEULE FOIS : la Lage, la bande de chaque écran et le bouton J.
//  Le calcul est celui de Z0 (kern/faelle.js, kern/teile.js), le même que useListe. Pourquoi pas le crochet lui-même : dans la coque,
//  chaque nouvelle liste redessine toute l'app ; ici elle n'est annoncée que si quelque chose de visible a changé (`merkmal`).
//  Le calcul est partagé avec les écrans qui prennent useListe (berechnetGeteilt) : jamais deux à la fois.
//  La liste de l'app sort tout de suite, puis les cas calculés gardés pour ce compte (lageErste.js, avec leur heure), puis le calcul, puis le direct. Un compte, un profil : une source.
// ============================================================
import { KONTO_EREIGNIS } from "./auftragRepository.js";
import { geraeteSpeicher } from "./speicher.js";
import { lageListe } from "./lageListe.js";
import { zustandAbonnieren } from "../zwillingZustand/zustand.js";
import { berechnetGeteilt, ALT_MS } from "../zwillingNeu/kern/faelle.js";
import { LAGE_ERSTE } from "./lageErste.js";
import { ladenNachWily } from "../../lib/nachDerLage.js";

/** K7 26.12 : die lebende Liste der Schale, für den, der dieselbe Zahl sagen muss (Wily, « Was kommt diese Woche? ») ; null : keine. */
let LETZTE = null;
export const lageJetzt = (profil) => { try { return LETZTE && LETZTE.profil === profil ? LETZTE.stand() : null; } catch { return null; } };

const ausDerApp = (profil) => ladenNachWily(() => import("../zwillingNeu/kern/anschluss.js")).then((m) => m.berechnetPorten(profil));
const WARTET = Object.freeze({ FAELLE: null, DRAN: null, gelesen: null, frisch: false, rechnet: true });
/** Ce qui se voit d'une liste : deux listes de même `merkmal` donnent le même écran. */
export const merkmal = (l) => JSON.stringify(l && [l.gelesen, l.zahlen, l.stand, l.hinweis, l.nichtGelesen, l.laedt, l.vertagt.map((e) => e.id), (l.andere || []).map((e) => e.id),
  [...l.eintraege, ...l.danach].map((e) => [e.id, e.was, e.wo, e.wann, e.bis, e.anzahl, e.schwere, e.dringend, e.warumDu, e.ziel && e.ziel.pfad, e.spaeter])]);

export function lageQuelle(profil, { porten = ausDerApp, speicher = geraeteSpeicher, liste = lageListe, erste = LAGE_ERSTE, takt = 60000, sammeln = 120 } = {}) {
  let S = null, m = null, B = null, b = WARTET, laeuft = false;
  const hoerer = new Set();
  const rechne = () => { try { return liste({ drole: profil, speicher: speicher(), dazu: { ...(b.FAELLE ? { FAELLE: b.FAELLE } : {}), ...(b.DRAN ? { DRAN: b.DRAN } : {}), BERECHNET: { gelesen: b.gelesen, frisch: b.frisch, rechnet: b.rechnet } } }); } catch (e) { console.error("[lage]", e); return S; } };
  let wartet = null, zweiter = null;
  const zeig = (l) => { const x = merkmal(l); if (S && x === m) return; S = l; m = x; for (const f of [...hoerer]) f(); };
  const neu = () => { clearTimeout(wartet); clearTimeout(zweiter); wartet = zweiter = null; zeig(rechne()); };
  /** Steht schon eine Liste da, in zwei Zügen : rechnen, dann vergleichen und ansagen. Dazwischen malt der Bildschirm (am langsamen Telefon sonst ein Halt von 0,16 s mitten im Film der Stadt). */
  const sanft = () => { if (!S) return neu(); clearTimeout(wartet); clearTimeout(zweiter); wartet = null; const l = rechne(); zweiter = setTimeout(() => { zweiter = null; zeig(l); }, 0); };
  /** K11 23.12 : à l'ouverture, la file, les « Später » et le calcul s'annoncent l'un après l'autre ; la liste se refait une fois pour tous, au plus `sammeln` ms plus tard. */
  const bald = () => { if (wartet == null) wartet = setTimeout(sanft, sammeln); };
  function start() {
    laeuft = true; if (S) bald();   // la file a pu arriver entre le premier dessin et l'abonnement
    const weg = zustandAbonnieren(bald), uhr = setInterval(sanft, takt), fenster = typeof window === "undefined" ? null : window;
    if (fenster) fenster.addEventListener(KONTO_EREIGNIS, bald);   // les « Später » du compte arrivent après la première image
    const vorab = Promise.resolve().then(() => erste.direkt(profil)).catch(() => null);
    vorab.then((d) => { const w = d && d.wert; if (!laeuft || !w || b.gelesen != null || Date.now() - w.gelesen >= ALT_MS) return; b = { ...w, frisch: false, rechnet: b.rechnet }; neu(); });
    Promise.resolve(porten(profil)).then((p) => {
      if (!laeuft) return;
      const p0 = p.ablage; if (p0) p = { ...p, ablage: { ...p0, holen: async () => { const d = await vorab; return d ? d.wert : p0.holen(); } } };
      // le calcul n'a encore rien : les cas gardés restent, avec leur heure
      B = berechnetGeteilt(p); const nimm = (sofort) => { const s = B.stand(), war = b.gelesen != null && b.frisch; b = s.gelesen == null && b.gelesen != null ? { ...b, rechnet: s.rechnet } : s; if (sofort === false || (war && s.gelesen != null)) bald(); else neu(); };   /* eine frische Liste steht schon da : die nächste kommt gleich danach, nicht im selben Zug wie der Empfang (ein Halt von 0,3 s am langsamen Telefon) */ B.abonnieren(() => nimm()); nimm(false);
    }).catch((e) => { console.warn("[lage] berechnete Fälle:", String((e && e.message) || e).slice(0, 200)); b = { ...b, rechnet: false }; neu(); });
    return () => { laeuft = false; clearTimeout(wartet); clearTimeout(zweiter); wartet = zweiter = null; weg(); clearInterval(uhr); if (fenster) fenster.removeEventListener(KONTO_EREIGNIS, bald); if (B) B.halt(); B = null; };
  }
  let halt = null;
  const quelle = {
    stand() { if (!S) { S = rechne(); m = merkmal(S); } return S; },
    neu,
    /** Le premier abonné fait partir le calcul, le dernier l'arrête. */
    abonnieren(f) { hoerer.add(f); LETZTE = { profil, stand: quelle.stand }; if (!halt) halt = start(); return () => { hoerer.delete(f); if (!hoerer.size && halt) { halt(); halt = null; } }; },
  };
  return quelle;
}
