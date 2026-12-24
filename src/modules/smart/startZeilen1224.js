// S5-LAGE · 24.12.2026 — ce que l'écran « wird geladen » montre au bureau (StartLage.jsx) : les premières lignes de la liste commune, telles que la Lage les écrira.
import { echteWelt, fuehrtZurLage } from "../zwillingRegler/leitstand/vorab1224.js";
import { startAnsicht } from "../../lib/roles.js";
import { bestandNeu } from "../zwillingNeu/kern/bestand.js";
import { LAGE_ERSTE } from "./lageErste.js";
import { lageListe } from "./lageListe.js";
import { kurzTag, kurzTitel } from "../zwillingNeu/kern/zeile.js";
import { geraeteSpeicher } from "./speicher.js";

export const START_ZEILEN = 3;
/** Diese Öffnung führt auf die Lage oder auf « Start » (Wily, MAQUETTE 24.12.) : beide beginnen mit derselben Liste. `vorabStarten` bleibt bei der Lage. */
export const fuehrtZuBeiDir = (drole, l = typeof location === "undefined" ? null : location) => fuehrtZurLage(drole, l) || (!!l && !/[?&]ort=/.test(l.search || "") && /^\/?$/.test(l.pathname) && startAnsicht(drole) === "assistent");
/** Les premières lignes de la liste, avec le jour et le lieu ; [] : rien à montrer. */
export async function startZeilen(drole, { hier = fuehrtZuBeiDir, echt = echteWelt, erste = LAGE_ERSTE, liste = lageListe, speicher = geraeteSpeicher } = {}) {
  try {
    if (!drole || !hier(drole)) return [];
    const [d, ja] = await Promise.all([erste.direkt(drole), echt()]), w = d && d.wert; if (!w || ja !== true) return [];
    const l = bestandNeu().sieh(drole, liste({ drole, speicher: speicher(), dazu: { FAELLE: w.FAELLE, DRAN: w.DRAN, BERECHNET: { gelesen: w.gelesen, frisch: false, rechnet: true } } }));
    return l.gelesen ? l.vorn.slice(0, START_ZEILEN).map((e) => ({ id: e.id, was: kurzTitel(e), dazu: [kurzTag(e), e.wer || e.wo].filter(Boolean).join(" · ") })) : [];
  } catch { return []; }
}
