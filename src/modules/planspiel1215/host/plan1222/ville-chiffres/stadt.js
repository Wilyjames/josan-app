// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — LE BRANCHEMENT DANS LA VILLE. Clé AUS : ce fichier n'est pas chargé.
//  Comme p9-engagement et dinge/ : PL.app.blatt et PL.app.frage sont enveloppées, rien de la ville n'est retiré. Lecture seule.
//   · question « Überblick »  : quatre réponses repliées, en tête ;
//   · gares g1 à g7           : sûreté de la valeur, attente ou retard ; conditions bed.* : leurs heures, chacune une fois
//     (fiche, et pied de l'intérieur : host/pied1221/villeChiffres.js).
// ============================================================
import { stundeAnlegen } from "../stunde/anschluss.js";
import { neuMalen } from "../../neuMalen.js";
import { modellBauen, engagementMitFristen } from "./modell.js";
import { ueberblickBlock, gliedBlock, bedingungBlock, STIL } from "./ansicht.js";
import { std, datumDe } from "./zeit.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";

const dran = (b, html, vorn) => (b && typeof b === "object" && !Array.isArray(b) ? { ...b, inhalt: vorn ? html + (b.inhalt || "") : (b.inhalt || "") + html, keine: false } : b);

export function inDieStadt(app, { fenster = typeof window !== "undefined" ? window : null, jetzt = () => Math.floor(Date.now() / 60000) } = {}) {
  const PL = fenster && fenster.PL, wurzel = fenster && fenster.PL_WURZEL;
  if (!app || !PL || !PL.app || !wurzel) return false;
  if (PL.p22Chiffren) { PL.p22Chiffren.app(app); return true; }   // la ville tourne déjà : la même enveloppe, la nouvelle lecture
  let APP = app, M = null, fuer = null, um = null;
  const offen = new Set();
  const modell = () => {
    const stand = stundeAnlegen(APP).stunde || null, t = jetzt();
    if (stand !== fuer || t !== um) { fuer = stand; um = t; try { M = modellBauen({ stand, daten: APP._q ? APP._q.leitstand || null : null, quellenListe: typeof APP.quellenStand === "function" ? APP.quellenStand() : null, jetzt: t }); } catch (e) { console.error(e); M = null; } }
    return M;
  };
  const stil = () => { if (wurzel.querySelector("style[data-vc]")) return; const s = fenster.document.createElement("style"); s.setAttribute("data-vc", "1"); s.textContent = STIL; wurzel.appendChild(s); };
  const engagementRichten = () => {   // une seule vérité par gare : « Wahrheit der Zahlen » prend les mêmes échéances
    const d = Object.getOwnPropertyDescriptor(APP, "engagement"); if (!d || !d.get || !d.configurable || d.get.vc) return;
    const alt = d.get; let von = null, mit = null, aus = null;
    const get = () => { const e = alt.call(APP), m = modell(); if (e !== von || m !== mit) { von = e; mit = m; aus = engagementMitFristen(e, m, { std, datumVon: (x) => datumDe(berlinTeile(x).tag) }); } return aus; };
    get.vc = true; Object.defineProperty(APP, "engagement", { ...d, get });
  };
  const blatt0 = PL.app.blatt, frage0 = PL.app.frage;
  /** Le bloc d'un lieu, pour sa fiche et pour son intérieur ; null : pas ce lieu, ou rien de lu. */
  const html = (id) => {
    const g = /^g([1-7])$/.exec(id), bed = /^bed\.(\w+)$/.exec(id); if (!g && !bed) return null;
    const m = modell(); if (!m) return null;
    stil(); return g ? gliedBlock(m, +g[1], offen) : bedingungBlock(m, bed[1]);
  };
  PL.app.blatt = (id, reiter) => { const b = blatt0(id, reiter), h = typeof id === "string" && (!reiter || reiter === "was") ? html(id) : null; return h ? dran(b, h) : b; };
  PL.app.frage = (f) => { const r = frage0(f); if (f !== "ueberblick" || !Array.isArray(r)) return r; const m = modell(); if (!m) return r; stil(); return [r[0], r[1], ueberblickBlock(m, offen) + (r[2] || "")]; };
  // un bloc ouvert le reste quand la ville repeint (« toggle » ne remonte pas : écouté à la descente)
  wurzel.addEventListener("toggle", (e) => { const k = e.target && e.target.getAttribute && e.target.getAttribute("data-vc-k"); if (k) { if (e.target.open) offen.add(k); else offen.delete(k); } }, true);
  PL.p22Chiffren = { app: (a) => { APP = a; fuer = null; engagementRichten(); }, modell, html };
  engagementRichten(); neuMalen();
  return true;
}
