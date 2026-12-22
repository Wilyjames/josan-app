// ============================================================
//  PLANSPIEL 1222 · bild/ — l'état commun posé sur la ville ACTUELLE (clé planspiel:plan_konzept_1222). Aucune scène à part :
//  app.planStadt() rend les valeurs des gares, des ponts et de l'anneau (stadt.js) ; la ville les lit quand elle se peint.
// ============================================================
import { neuMalen } from "../../neuMalen.js";
import { standSammeln, TEILE } from "../register.js";
import { zwillingAus } from "./modell.js";
import { stadtModell } from "./stadt.js";
import { beiLesung, lesungBeobachten } from "./lesung.js";
import { STIL } from "./stil.js";

/** L'état commun du moment ; app.planStand (et app.planTeile) = donnée d'essai des bancs. */
export function standVon(app) {
  if (app.planStand) return app.planStand;
  const s = standSammeln(app); if (!s) return null;
  const z = zwillingAus(app.fluss); return z ? { ...s, zwilling: z } : s;
}

const gleich = (a, b) => a === b || (!!a && !!b && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]));

let AB = null;
export function planMontieren(app, dok = document) {
  const pl = dok.querySelector(".ps1215 .pl.pl-in-app"); if (!pl) return null;
  if (typeof app.planStadt !== "function") {
    const Z = { stand: undefined, betrieb: undefined, wert: null };   // le même état → le même objet : une peinture ne recalcule rien
    Object.defineProperty(app, "planStadt", { configurable: true, enumerable: false, value: () => {
      const s = app.planStand || standSammeln(app), b = app.fluss && app.fluss.betrieb;
      if (!gleich(s, Z.stand) || b !== Z.betrieb) Object.assign(Z, { stand: s, betrieb: b, wert: stadtModell(standVon(app)) });
      return Z.wert;
    } });
  }
  pl.setAttribute("data-plan1222", "");
  if (!dok.getElementById("ps1222-plan")) { const s = dok.createElement("style"); s.id = "ps1222-plan"; s.textContent = STIL; dok.head.appendChild(s); }
  lesungBeobachten(app);
  if (AB) AB(); AB = beiLesung(neuMalen);
  // les morceaux qui se branchent eux-mêmes dans un panneau (ablaeufe/ : « Läuft », pastilles) ; appelés à chaque lecture
  for (const t of app.planTeile || TEILE) { if (typeof t.stadt !== "function") continue; try { t.stadt(app); } catch (e) { console.error(e); } }
  neuMalen();
  // les morceaux qui dessinent (register.js) : dans la fiche et en bas de page, seulement s'il y en a
  const teile = (app.planTeile || TEILE).filter((t) => t.plaetze);
  if (teile.length) import("./plaetzeHost.js").then((m) => m.plaetzeMontieren(app, pl, { standVon, teile })).catch((e) => { console.error(e); });
  return pl;
}
