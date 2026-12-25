// PLANSPIEL-FASSUNG · JOSAN ANTWORTET IN DER STADT — le côté de l'app : écouter la page, répondre, ne rien ouvrir. À côté de josan/anschluss.js (qui ouvre l'assistant), sans le toucher.
import { harmlos } from "../host/harmlos.js";
import { FRAGE, STAND, MARKE, FRAGEN, FRAGEN_LESEN, frageRein } from "./vertrag.js";
import { dreiFragen, hierRein } from "./hier1225.js";
import { wilyStadtAn } from "./wilyBruecke.js";
import { josanStadtAn } from "./schalter.js";
import { istOui, vorschlagMerken } from "../josan/post.js";
import { dreiStadtAn } from "../../zielPlan1224/stadt/schalter.js";
import { planspielRechte } from "../rechte/planspielRechte.js";

const WILY = async () => (await import("./wilyAntwort1225.js")).wilyNeu();
/** Chargé à la première question, jamais avant. */
const WERK = async () => { const [A, R] = await Promise.all([import("./antworten.js"), import("../josan/rechenwerk.js")]); return { antwort: A.stadtAntwort, bloecke: A.bloeckeNeu(), werk: R.rechenwerkNeu() }; };

/** Seulement avec la clé : sinon rien n'est chargé. */
const ZIEL = async (text) => (dreiStadtAn() ? (await import("../../zielPlan1224/stadt/satz.js")).zielSatzAntwort(text) : null);

/** @param o.stand () => la lecture à l'écran (host/buehne.js#stand) ; o.k : le profil de la ville (direkt/ich.js) @returns la fonction qui arrête l'écoute */
export function josanStadtAnschliessen({ rahmen, stand, profil, k, fenster = window, an = josanStadtAn, darf = (p) => planspielRechte(p).lesen === true, laden = WERK, zielSatz = ZIEL, wilyAn = wilyStadtAn, wilyLaden = WILY }) {
  const marke = (ja) => { try { if (ja) fenster.sessionStorage.setItem(MARKE, "1"); else fenster.sessionStorage.removeItem(MARKE); } catch { /* sans mémoire : la page ouvre l'assistant */ } };
  if (!an()) { marke(false); return () => {}; }
  let W = null, zu = false, Y = null; marke(true);
  const hoeren = async (e) => {
    if (e.origin !== fenster.location.origin || !e.data || (e.data.art !== FRAGE && e.data.art !== FRAGEN_LESEN)) return;
    const seite = rahmen(); if (!seite || e.source !== seite) return;
    if (e.data.art === FRAGEN_LESEN) { if (wilyAn() && an() && darf(profil)) seite.postMessage(harmlos({ von: "josan-app", art: FRAGEN, fragen: dreiFragen(profil, hierRein(e.data.hier)) }), fenster.location.origin); return; }
    const f = frageRein(e.data);
    const sag = (x) => { if (zu) return; const s = rahmen(); try { if (s) s.postMessage(harmlos({ von: "josan-app", art: STAND, nr: e.data.nr, ...x }), fenster.location.origin); } catch { /* la page est déjà partie */ } };
    if (!f || !an() || !darf(profil)) return sag({ stand: "nein" });
    sag({ stand: "liest" });
    // Der echte Wily hinter der Stadt : zuerst sein Knopf, wenn der Satz einer ist ; dann die Stadt selbst ; dann sein ganzer Kopf (wilyAntwort1225.js). Nichts öffnet sich.
    const wily = f && wilyAn() ? await (Y = Y || wilyLaden()).catch(() => { Y = null; return null; }) : null; if (wily && wily.druck(f, sag)) return;
    try {
      const plan = await zielSatz(f.text); if (plan) { if (wily) wily.halt(); return sag({ stand: "antwort", antwort: plan }); }   // « Mach mir einen Plan für 3 Mann in … » : les trois plans s'ouvrent au-dessus de la ville (zielPlan1224/stadt/satz.js)
      const w = await (W = W || laden()), b = await w.bloecke(stand(), k), a = await w.antwort(f, b, (q) => w.werk.frage(b, q));
      if (a || !istOui(f.text)) vorschlagMerken(a);   // « Mach das » passe d'abord par ici, sans réponse : la proposition reste
      if (a) { if (wily) wily.halt(); sag({ stand: "antwort", antwort: a }); } else if (!wily || !(await wily.frage(f, sag))) sag({ stand: "nein" });
    } catch (x) { W = null; console.warn("[planspiel-josan] " + String((x && x.message) || x).slice(0, 200)); if (!wily || !(await wily.frage(f, sag).catch(() => false))) sag({ stand: "nein" }); }
  };
  fenster.addEventListener("message", hoeren);
  return () => { zu = true; marke(false); fenster.removeEventListener("message", hoeren); if (W) W.then((w) => w.werk.halt(), () => {}); if (Y) Y.then((y) => y && y.halt(), () => {}); };
}
