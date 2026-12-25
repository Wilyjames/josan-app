// PLANSPIEL-FASSUNG · JOSAN ANTWORTET IN DER STADT — le côté de l'app : écouter la page, répondre, ne rien ouvrir. À côté de josan/anschluss.js (qui ouvre l'assistant), sans le toucher.
import { harmlos } from "../host/harmlos.js";
import { FRAGE, STAND, MARKE, frageRein } from "./vertrag.js";
import { josanStadtAn } from "./schalter.js";
import { istOui, vorschlagMerken } from "../josan/post.js";
import { dreiStadtAn } from "../../zielPlan1224/stadt/schalter.js";
import { planspielRechte } from "../rechte/planspielRechte.js";

/** Chargé à la première question, jamais avant. */
const WERK = async () => { const [A, R] = await Promise.all([import("./antworten.js"), import("../josan/rechenwerk.js")]); return { antwort: A.stadtAntwort, bloecke: A.bloeckeNeu(), werk: R.rechenwerkNeu() }; };

/** Seulement avec la clé : sinon rien n'est chargé. */
const ZIEL = async (text) => (dreiStadtAn() ? (await import("../../zielPlan1224/stadt/satz.js")).zielSatzAntwort(text) : null);

/** @param o.stand () => la lecture à l'écran (host/buehne.js#stand) ; o.k : le profil de la ville (direkt/ich.js) @returns la fonction qui arrête l'écoute */
export function josanStadtAnschliessen({ rahmen, stand, profil, k, fenster = window, an = josanStadtAn, darf = (p) => planspielRechte(p).lesen === true, laden = WERK, zielSatz = ZIEL }) {
  const marke = (ja) => { try { if (ja) fenster.sessionStorage.setItem(MARKE, "1"); else fenster.sessionStorage.removeItem(MARKE); } catch { /* sans mémoire : la page ouvre l'assistant */ } };
  if (!an()) { marke(false); return () => {}; }
  let W = null, zu = false; marke(true);
  const hoeren = async (e) => {
    if (e.origin !== fenster.location.origin || !e.data || e.data.art !== FRAGE) return;
    const seite = rahmen(), f = frageRein(e.data); if (!seite || e.source !== seite) return;
    const sag = (x) => { if (zu) return; const s = rahmen(); try { if (s) s.postMessage(harmlos({ von: "josan-app", art: STAND, nr: e.data.nr, ...x }), fenster.location.origin); } catch { /* la page est déjà partie */ } };
    if (!f || !an() || !darf(profil)) return sag({ stand: "nein" });
    sag({ stand: "liest" });
    try {
      const plan = await zielSatz(f.text); if (plan) return sag({ stand: "antwort", antwort: plan });   // « Mach mir einen Plan für 3 Mann in … » : les trois plans s'ouvrent au-dessus de la ville (zielPlan1224/stadt/satz.js)
      const w = await (W = W || laden()), b = await w.bloecke(stand(), k), a = await w.antwort(f, b, (q) => w.werk.frage(b, q));
      if (a || !istOui(f.text)) vorschlagMerken(a);   // « Mach das » passe d'abord par ici, sans réponse : la proposition reste
      sag(a ? { stand: "antwort", antwort: a } : { stand: "nein" });
    } catch (x) { W = null; console.warn("[planspiel-josan] " + String((x && x.message) || x).slice(0, 200)); sag({ stand: "nein" }); }
  };
  fenster.addEventListener("message", hoeren);
  return () => { zu = true; marke(false); fenster.removeEventListener("message", hoeren); if (W) W.then((w) => w.werk.halt(), () => {}); };
}
