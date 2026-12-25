// WILY HÖRT UND SPRICHT IN DER STADT (FONCTIONS-2, 25.12.2026) — le côté de l'app. Das Mikrofon öffnet die App, nicht die Seite : derselbe Motor wie bei Wily, kein Ton verlässt das Gerät.
// Rien n'est demandé ni écrit d'ici : le texte entendu retourne à la page, qui pose la question comme si elle était tapée.
import { harmlos } from "../host/harmlos.js";
import { verbundenHost } from "../../smart/verbundenHost.js";
import { planspielRechte } from "../rechte/planspielRechte.js";
import { OHR, OHR_STAND, MUND_STAND, MARKE, botschaft, grundWort, wahlAus } from "./vertrag.js";
import { stadtStimmeAn, stadtOhrDa } from "./schalter.js";

/** Der Motor wohnt bei Wily (Teil « AssistentFrage », wie beim Tagesbericht) ; er kommt erst beim ersten Griff zum Mikrofon. */
const OHR_WERK = () => import("../../assistent/components/AssistentFrage.jsx").then((m) => ({ hoeren: m.diktierenGeraet, namenDerWelt: m.namenDerWelt, lesbar: m.gehoertLesbar }));
const MUND_WERK = () => Promise.all([import("../../assistent/stimme.js"), import("../../../lib/assistent/lesart.js")]).then(([s, l]) => ({ ...s, fuersOhr: l.fuersOhr }));

/** @returns die Funktion, die alles beendet : Mikrofon zu, Stimme still. */
export function stadtStimmeAnschliessen({ rahmen, profil, fenster = window, an = stadtStimmeAn, da = stadtOhrDa, darf = (p) => planspielRechte(p).lesen === true, ohr = OHR_WERK, mund = MUND_WERK, haus = verbundenHost }) {
  const marke = (wert) => { try { if (wert) fenster.sessionStorage.setItem(MARKE, wert); else fenster.sessionStorage.removeItem(MARKE); } catch { /* sans mémoire : la page garde son ancien micro */ } };
  if (!an()) { marke(""); return () => {}; }
  marke(da(fenster) ? "1" : "mund");
  let zu = false, lauf = null, M = null, liest = null;
  const post = (x) => { if (zu) return; const s = rahmen(); try { if (s) s.postMessage(harmlos({ von: "josan-app", ...x }), fenster.location.origin); } catch { /* la page est déjà partie */ } };
  const werk = () => (M = M || mund().catch((e) => { M = null; throw e; }));
  const still = () => { const l = liest; liest = null; if (l) post({ art: MUND_STAND, nr: l, stand: "ende" }); if (M) M.then((m) => { if (!liest) m.vorlesenStoppen(fenster); }, () => {}); };
  /** Die Namen, die der Wochenplan dieses Profils schon zeigt ; nichts wird dafür gelesen. */
  const namen = (f) => { try { const h = haus(); return h && f ? f({ data: { weeks: h.weeks, stammdaten: h.stammdaten } }, h.drole || profil) : null; } catch { return null; } };
  const weg = () => { const l = lauf; lauf = null; if (l) { l.vorbei = true; if (l.d) l.d.verwerfen(); } };

  const hoeren = (nr) => {
    weg(); still();
    const l = lauf = { nr, d: null, vorbei: false, aus: false }, sag = (x) => { if (!l.vorbei) post({ art: OHR_STAND, nr, ...x }); };
    const ende = (g) => { if (l.vorbei) return; sag({ stand: "ende", grund: grundWort(g) }); l.vorbei = true; if (lauf === l) lauf = null; };
    sag({ stand: "laedt" }); werk().then((m) => m.vorlesenVorbereiten("de", fenster), () => {});
    ohr().then((w) => {
      if (l.vorbei) return; if (l.aus) return ende("ende");
      l.d = w.hoeren({
        sprache: "de", darf: true, w: fenster, namen: () => namen(w.namenDerWelt),
        onZustand: (z, mehr) => { if (z === "laedt") sag({ stand: "laedt", anteil: Math.max(0, Number((mehr || {}).anteil) || 0) }); else if (z === "hoert") sag({ stand: "hoert" }); else if (z === "denkt" || z === "genauer") sag({ stand: "denkt", ...((mehr || {}).text ? { text: mehr.text } : {}) }); },
        onText: (t, endgueltig, mehr) => { const g = (x) => (w.lesbar ? w.lesbar(x) : x), wahl = endgueltig ? wahlAus(t, (mehr || {}).gleich) : null; sag({ stand: endgueltig ? "text" : "teil", text: endgueltig ? g(t) : t, ...(wahl ? { wahl: [...new Set(wahl.map(g))] } : {}) }); },
        onEnde: ende,
      });
    }).catch(() => ende("fehler:geraet"));
  };
  const lesen = (nr, text) => {
    still(); liest = nr; const aus = () => { if (liest !== nr) return; liest = null; post({ art: MUND_STAND, nr, stand: "ende" }); };
    werk().then((m) => { if (zu || liest !== nr) return; if (m.vorlesen(m.fuersOhr(text, "de"), { sprache: "de", w: fenster, onEnde: aus, onFehler: aus })) post({ art: MUND_STAND, nr, stand: "spricht" }); else aus(); }).catch(aus);
  };
  const annehmen = (e) => {
    if (e.origin !== fenster.location.origin) return; const b = botschaft(e.data), seite = b && rahmen(); if (!seite || e.source !== seite) return;
    if (b.tun === "still") { if (b.art === OHR) { if (lauf && lauf.nr === b.nr) weg(); } else still(); return; }
    if (!an() || !darf(profil)) { post(b.art === OHR ? { art: OHR_STAND, nr: b.nr, stand: "ende", grund: "geraet" } : { art: MUND_STAND, nr: b.nr, stand: "ende" }); return; }
    if (b.art !== OHR) lesen(b.nr, b.text);
    else if (b.tun === "hoeren") hoeren(b.nr);
    else if (lauf && lauf.nr === b.nr) { lauf.aus = true; if (lauf.d) lauf.d.stop(); }
  };
  fenster.addEventListener("message", annehmen);
  return () => { weg(); still(); zu = true; marke(""); fenster.removeEventListener("message", annehmen); };
}
