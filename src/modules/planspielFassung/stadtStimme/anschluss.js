// WILY HÖRT UND SPRICHT IN DER STADT (FONCTIONS-2, 25.12.2026) — le côté de l'app. Das Mikrofon öffnet die App, nicht die Seite : dasselbe Ohr wie bei Wily (26.12.) : zuerst unser Server (josan:ohr_server_1225, nur mit der Erlaubnis der Person), dann das Modell auf dem Gerät. Hört der Server, wird vorher nichts geladen.
// Rien n'est demandé ni écrit d'ici : le texte entendu retourne à la page, qui pose la question comme si elle était tapée.
import { harmlos } from "../host/harmlos.js";
import { verbundenHost } from "../../smart/verbundenHost.js";
import { planspielRechte } from "../rechte/planspielRechte.js";
import { OHR, OHR_STAND, MUND_STAND, MARKE, botschaft, grundWort, wahlAus } from "./vertrag.js";
import { stadtStimmeAn, stadtOhrDa, stadtNurServer } from "./schalter.js";

/** Der Motor wohnt bei Wily (Teil « AssistentFrage », wie beim Tagesbericht) ; er kommt erst beim ersten Griff zum Mikrofon. */
const OHR_WERK = () => Promise.all([import("../../assistent/components/AssistentFrage.jsx"), import("../../assistent/ohrServer.js"), import("../../assistent/stimme.js"), import("../../smart/speicher.js")]).then(([m, o, s, l]) => {
  const speicher = l.geraeteSpeicher();   // derselbe Speicher wie bei Wily : einmal erlaubt, gilt es hier wie dort
  return { hoeren: m.diktierenGeraet, namenDerWelt: m.namenDerWelt, lesbar: m.gehoertLesbar, speicher, voll: () => (o.ohrVoll() ? o.OHR_VOLL_SATZ : ""), frageOffen: () => o.ohrFrageOffen(speicher), entscheiden: (ja) => { o.ohrEntscheiden(speicher, ja); s.dikatErlauben(speicher, true); } };
});
const MUND_WERK = () => Promise.all([import("../../assistent/stimme.js"), import("../../../lib/assistent/lesart.js")]).then(([s, l]) => ({ ...s, fuersOhr: l.fuersOhr }));

/** `fragen(antwort)` zeigt die Frage der Erlaubnis in der App (Erlaubnis.jsx) und gibt zurück, was sie schließt ; antwort(true|false|null).
 *  @returns die Funktion, die alles beendet : Mikrofon zu, Stimme still. */
export function stadtStimmeAnschliessen({ rahmen, profil, fenster = window, an = stadtStimmeAn, da = stadtOhrDa, darf = (p) => planspielRechte(p).lesen === true, ohr = OHR_WERK, mund = MUND_WERK, haus = verbundenHost, fragen = null }) {
  const marke = (wert) => { try { if (wert) fenster.sessionStorage.setItem(MARKE, wert); else fenster.sessionStorage.removeItem(MARKE); } catch { /* sans mémoire : la page garde son ancien micro */ } };
  if (!an()) { marke(""); return () => {}; }
  marke(da(fenster) ? "1" : "mund");
  let zu = false, lauf = null, M = null, liest = null;
  const post = (x) => { if (zu) return; const s = rahmen(); try { if (s) s.postMessage(harmlos({ von: "josan-app", ...x }), fenster.location.origin); } catch { /* la page est déjà partie */ } };
  const werk = () => (M = M || mund().catch((e) => { M = null; throw e; }));
  const still = () => { const l = liest; liest = null; if (l) post({ art: MUND_STAND, nr: l, stand: "ende" }); if (M) M.then((m) => { if (!liest) m.vorlesenStoppen(fenster); }, () => {}); };
  /** Die Namen, die der Wochenplan dieses Profils schon zeigt ; nichts wird dafür gelesen. */
  const namen = (f) => { try { const h = haus(); return h && f ? f({ data: { weeks: h.weeks, stammdaten: h.stammdaten } }, h.drole || profil) : null; } catch { return null; } };
  const weg = () => { const l = lauf; lauf = null; if (l) { l.vorbei = true; if (l.frageZu) l.frageZu(); if (l.d) l.d.verwerfen(); } };

  const hoeren = (nr) => {
    weg(); still();
    const l = lauf = { nr, d: null, vorbei: false, aus: false }, sag = (x) => { if (!l.vorbei) post({ art: OHR_STAND, nr, ...x }); };
    const ende = (g) => { if (l.vorbei) return; sag({ stand: "ende", grund: grundWort(g) }); l.vorbei = true; if (lauf === l) lauf = null; };
    sag({ stand: "laedt" }); werk().then((m) => m.vorlesenVorbereiten("de", fenster), () => {});
    /** Noch nie entschieden, ob der Server zuhören darf ? Dann fragt die App, wie beim Mikrofon von Wily. `null` : nicht jetzt. */
    const darfServer = (w) => (!fragen || !w.frageOffen || !w.frageOffen() ? true : new Promise((ok) => { l.frageZu = fragen(ok); }).then((ja) => { l.frageZu = null; if (typeof ja === "boolean" && !l.vorbei) w.entscheiden(ja); return ja !== null; }));
    ohr().then(async (w) => {
      if (l.vorbei) return; const gefragt = await darfServer(w);
      if (l.vorbei) return; if (!gefragt) sag({ stand: "text", text: "" });   // « Nicht jetzt » : die Seite sagt « Schreib zuerst eine Frage », nicht « Ich habe nichts gehört »
      if (l.aus || !gefragt) return ende("ende");
      l.d = w.hoeren({
        sprache: "de", darf: true, speicher: w.speicher || null, w: fenster, namen: () => namen(w.namenDerWelt),
        onZustand: (z, mehr) => { if (z === "laedt") sag({ stand: "laedt", anteil: Math.max(0, Number((mehr || {}).anteil) || 0) }); else if (z === "hoert") sag({ stand: "hoert" }); else if (z === "denkt" || z === "genauer") sag({ stand: "denkt", ...((mehr || {}).text ? { text: mehr.text } : {}), ...(w.voll && w.voll() && !stadtNurServer(fenster) ? { hinweis: w.voll() } : {}) }); },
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
    else if (lauf && lauf.nr === b.nr) { lauf.aus = true; if (lauf.d) lauf.d.stop(); else if (lauf.frageZu) lauf.frageZu(); }
  };
  fenster.addEventListener("message", annehmen);
  return () => { weg(); still(); zu = true; marke(""); fenster.removeEventListener("message", annehmen); };
}
