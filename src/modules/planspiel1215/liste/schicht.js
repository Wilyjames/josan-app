// ============================================================
//  FENÊTRE P · H6 — LA LISTE EN COUCHE (décision COORD 18.12. : PlanspielTor.jsx n'est pas modifié ; PLANSPIEL monte la Liste
//  depuis host/appDaten.jsx). Clé planspiel:liste_1218 : AUS → rien n'est créé, rien n'est rendu (null), la ville d'hier à l'octet.
//  AN → une petite racine React posée en PREMIER enfant du conteneur de la ville (le bandeau Echt / Simulation et la bascule
//  Karte | Liste) ; en « Liste », la ville (toujours montée) est cachée et la liste prend sa place ; « Karte » la rend.
//  Idempotent : appDaten passe à chaque ouverture de l'onglet ; une couche déjà posée est gardée (même poignée).
// ============================================================
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { listeAn } from "./tor.js";
import { ListeTor } from "./PlanspielListe.jsx";

const MARKE = "data-ps-liste-schicht";
const POIGNEE = new WeakMap();

/** Pose la couche. `ort` : le conteneur de la ville (ex. [data-anker="planspiel-1215"]) ; `stadt` : l'élément de la ville à
 *  cacher en « Liste » (par défaut le premier enfant .ps1215 de `ort`). → { el, abbauen() } | null (AUS, ou pas de conteneur). */
export function listeSchichtSetzen(ort, { profil = null, stadt = null, an = schalterAn, wurzel = createRoot, takt = 1500, holen, oeffnen, kwSetzen } = {}) {
  if (!listeAn(an) || !ort || typeof ort.insertBefore !== "function" || typeof document === "undefined") return null;
  const alt = POIGNEE.get(ort);
  if (alt && alt.el.parentNode === ort) return alt;
  const s = stadt || (typeof ort.querySelector === "function" ? ort.querySelector(".ps1215") : null) || null;
  const el = document.createElement("div");
  el.setAttribute(MARKE, "");
  ort.insertBefore(el, ort.firstChild);
  const r = wurzel(el);
  const props = { profil, stadt: s || null, an, takt, ...(holen ? { holen } : {}), ...(oeffnen ? { oeffnen } : {}), ...(kwSetzen ? { kwSetzen } : {}) };
  r.render(h(ListeTor, props));
  const p = {
    el,
    abbauen() {
      try { r.unmount(); } catch { /* déjà démontée */ }
      if (el.parentNode) el.parentNode.removeChild(el);
      if (s && s.style) s.style.display = "";
      POIGNEE.delete(ort);
    },
  };
  POIGNEE.set(ort, p);
  return p;
}
