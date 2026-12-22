// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — le montage : montieren(app). Chargé à la demande, clé planspiel:ville_passation_1222 AN
//  seulement (tor.js). Trois choses, ajoutées à la ville actuelle : le lien de passation entre deux bâtiments, la passation en tête de
//  la fiche du profil, et la relecture quand la ville relit. Rien n'est retiré, aucune porte d'écriture neuve.
// ============================================================
import { createElement, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { heuteIso } from "../../../../../lib/dates.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { tagesberichtUebergabeAn } from "../../../../tagesbericht/schalter.js";
import { ausStadt, passationLesen } from "./lesen.js";
import { passationenBauen } from "./modell.js";
import { malen, stellen } from "./stadt.js";
import PassationFiche from "./Fiche.jsx";
import { STIL } from "./stil.js";

export const name = (p) => DROLE_LABEL[p] || "ein Profil";
const RANG = { laeuft: 0, zurueck: 1, geplant: 2 };
const Z = { app: null, eigen: null, modell: null, wahl: null, wurzel: null, platz: null, welt: null, blick: null, lauf: 0, bus: null };

const HOERER = new Set();
const abonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
/** La passation dans l'intérieur d'un profil (pied1221/villePassation.js) : le même modèle que la carte, au même instant. */
export function PassationInnen({ profil, ich }) {
  const m = useSyncExternalStore(abonnieren, () => Z.modell), [anker, setAnker] = useState(null), [platz, setPlatz] = useState(null);
  // la passation se lit en premier : sous la barre « Zurück », avant la scène du bâtiment. La vue est redessinée à chaque relecture :
  // l'observateur remet la place derrière la barre ; sans barre, le bloc reste au pied (le registre des pieds).
  useEffect(() => {
    const rumpf = anker && anker.closest(".pli-rumpf"); if (!rumpf) return undefined;
    const el = document.createElement("div"); el.className = "vp-oben";
    const setzen = () => { const l = rumpf.querySelector(".pi-leiste"); if (l && l.nextSibling !== el) l.after(el); setPlatz(l ? el : null); };
    setzen(); const b = new MutationObserver(setzen); b.observe(rumpf, { childList: true, subtree: true });
    return () => { b.disconnect(); el.remove(); };
  }, [anker]);
  const inhalt = createElement(PassationFiche, { m, profil, ich, name, springen: hinein, notizAn: tagesberichtUebergabeAn(), notizNeu: spaeter });
  return createElement("div", { className: "vp-innen", ref: setAnker }, platz ? createPortal(inhalt, platz) : inhalt);
}
/** Le bâtiment (l'intérieur, comme un clic sur la ville) ; sans intérieur, sa fiche. */
const hinein = (id) => { try { if (!window.PL_SEITE.innen(id)) springen(id); } catch { /* ville pas prête */ } };
const springen = (id) => { try { window.PL_SEITE.oeffne(id, "was"); } catch { /* ville pas prête */ } };
function ficheMalen() {
  const seite = document.querySelector(".ps1215 .pl-seite"); if (!seite) return;
  if (!Z.platz || Z.platz.parentNode !== seite) {
    if (Z.wurzel) { const w = Z.wurzel; setTimeout(() => w.unmount(), 0); }
    Z.platz = document.createElement("div"); Z.platz.className = "vp-platz"; seite.insertBefore(Z.platz, seite.querySelector(".pl-blatt"));
    Z.wurzel = createRoot(Z.platz);
  }
  const m = /^prof\.(\w+)$/.exec(Z.wahl || "");
  Z.wurzel.render(m ? createElement(PassationFiche, { key: m[1], m: Z.modell, profil: m[1], ich: Z.app.profil, name, springen, notizAn: tagesberichtUebergabeAn(), notizNeu: spaeter }) : null);
}
function stadtMalen() {
  const K = window.PL && window.PL.karte, welt = document.querySelector(".ps1215 .pl-svg .welt"); if (!K || !K.ORT || !welt) return;
  malen(welt, K, Z.modell ? [...Z.modell.passationen].sort((a, b) => RANG[a.phase] - RANG[b.phase]) : [], { name, oeffnen: hinein });
  if (Z.welt !== welt) { if (Z.blick) Z.blick.disconnect(); Z.welt = welt; Z.blick = new MutationObserver(() => stellen(welt)); Z.blick.observe(welt, { attributes: true, attributeFilter: ["transform"] }); }
}
function rechnen() {
  if (!Z.app || !Z.eigen || !document.querySelector(".ps1215 .pl")) return;
  Z.modell = passationenBauen({ heute: heuteIso(), profil: Z.app.profil, ...ausStadt(Z.app._q), ...Z.eigen });
  stadtMalen(); ficheMalen(); HOERER.forEach((f) => f());
}
/** Relit les sources du paquet, puis recalcule ; une lecture plus vieille ne remplace jamais une plus neuve. */
export async function neuLesen(t) {
  const lauf = ++Z.lauf, app = Z.app, r = await passationLesen({ profil: app.profil }, t);
  if (lauf !== Z.lauf || app !== Z.app) return;
  Z.eigen = r; rechnen();
}
let UHR = null;
const spaeter = () => { clearTimeout(UHR); UHR = setTimeout(() => { neuLesen().catch(() => {}); }, 1200); };

/** Pose le paquet sur la ville prête ; rappelé à chaque lecture de l'hôte. `t` : les portes (bancs). */
export function montieren(app, t) {
  if (!app || !document.querySelector(".ps1215 .pl.pl-in-app")) return false;
  Z.app = app;
  if (!document.getElementById("vp1222-stil")) { const s = document.createElement("style"); s.id = "vp1222-stil"; s.textContent = STIL; document.head.appendChild(s); }
  if (window.PL && window.PL.auf && Z.bus !== window.PL) { Z.bus = window.PL; window.PL.auf("blatt", (id) => { Z.wahl = id || null; if (Z.app) ficheMalen(); }); }
  rechnen();   // ce qui est déjà lu d'abord
  return neuLesen(t).then(() => true, () => false);
}
