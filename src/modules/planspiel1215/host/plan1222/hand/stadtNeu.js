// PLAN 1222 · HAND — après un geste (ou son retour), la ville relit TOUT DE SUITE, par la relecture qui suit déjà un « Ja » dans
//  « Einstellen » (appDaten.jsx, nachher). Sans cela, l'objet touché disait encore l'état d'avant jusqu'au battement des 60 s.
//  Un Schritt ou une Aufgabe ne changent que les Vorgänge : la lecture ciblée de l'app (pulsRelesen) suffit, au lieu d'une soixantaine.
//  Une seule inscription par ville ; plusieurs gestes de suite → une seule relecture. Clé AUS : aucun geste, donc rien.
import { beiTagebuch } from "./tagebuchNeu.js";
import { ART } from "./_vertrag.js";

const NUR_VORGAENGE = new Set([ART.weitergeben, ART.aufgabe]), KLINGEL = ["state:ketten", "state:koordination"].map((schluessel) => ({ quelle: "app_state", schluessel }));
const JE_APP = new WeakMap();
export function stadtNeuAnlegen(app, nachher, { warten = 300, da = () => typeof document === "undefined" || !!document.querySelector(".ps1215") } = {}) {
  let z = JE_APP.get(app);
  if (!z) {
    z = { nachher, uhr: null, ab: null, voll: false };
    z.ab = beiTagebuch((arten) => {
      z.voll = z.voll || !Array.isArray(arten) || !arten.length || !arten.every((a) => NUR_VORGAENGE.has(a)); clearTimeout(z.uhr); z.uhr = setTimeout(() => { if (!da()) { z.ab(); JE_APP.delete(app); return; }
        const gezielt = !z.voll && typeof app.pulsRelesen === "function"; z.voll = false;
        Promise.resolve().then(async () => { if (!gezielt || !(await app.pulsRelesen(KLINGEL))) await z.nachher(); }).catch(() => { /* le battement suivant relit */ });
      }, warten);
    });
    JE_APP.set(app, z);
  }
  z.nachher = nachher;
}
