// ============================================================
//  VILLE-FRISTEN — LE BRANCHEMENT DANS LA VILLE d'aujourd'hui. Rien n'est retiré : chaque enveloppe rend ce que la ville rendait, plus notre place.
//   · PL.app.frage("ueberblick") : « Was abläuft » en tête ;  · PL.app.blatt(bau.*) : les options de cette Baustelle en tête de sa fiche ;
//   · les maisons : le temps qui reste quand une option se perd dans les 24 heures.
//  La ville repeint ses panneaux (innerHTML) à chaque lecture : UN hôte React par endroit vit hors du panneau et est reposé dans la
//  nouvelle place. Un « Übernehmen » commencé, une ligne ouverte ou une saisie ne se perdent donc pas.
// ============================================================
import { createRoot } from "react-dom/client";
import { OptionenAnsicht } from "./OptionenAnsicht.jsx";
import { bestandAnlegen } from "./bestand.js";
import { hausMaler } from "./haeuser.js";
import { stilSetzen } from "./stil.js";
import { txt, liste } from "./zeit.js";
import { handFenster } from "../hand/fenster.js";
import { darfNamen } from "./lesen.js";

const PLATZ = "data-vf-platz", platz = (id) => `<div class="pl-echt" ${PLATZ}="${id}"></div>`;

export function inDieStadt(app, { fenster = window, bestand = bestandAnlegen(app) } = {}) {
  const PL = fenster.PL, K = PL && PL.karte; if (!PL || !PL.app || !K) return null;
  const wurzel = fenster.PL_WURZEL || fenster.document.querySelector(".ps1215");
  if (!wurzel || typeof PL.app.blatt !== "function" || typeof PL.app.frage !== "function") return null;
  stilSetzen(fenster.document);
  let APP = app; const HOSTS = new Map();
  /** nom ⇄ maison : les deux sens viennent de la lecture de la ville (app.baustellen), jamais d'un calcul à nous. */
  const haeuser = () => { const m = new Map(); for (const w of liste(((APP.baustellen || {}).wochen))) for (const b of [...liste(w.mit), ...liste(w.ohne)]) if (b.id && txt(b.name)) m.set(txt(b.name).toLowerCase(), b.id); return m; };
  const nameVon = (id) => { for (const w of liste(((APP.baustellen || {}).wochen))) for (const b of [...liste(w.mit), ...liste(w.ohne)]) if (b.id === id) return txt(b.name); return ""; };
  const stadt = {
    bestand, profil: () => APP._profil || APP.profil || "", namen: () => darfNamen(APP._profil || APP.profil) === true, hausVon: (n) => haeuser().get(txt(n).toLowerCase()) || null,
    zeigen(n) { const id = stadt.hausVon(n), z = id && K.haus(id); if (z && K.hausZeigen) K.hausZeigen(z); if (id && fenster.PL_SEITE) fenster.PL_SEITE.oeffne(id, "was"); },
    ziel(z) { const f = handFenster(); return f && typeof f.ziel === "function" ? f.ziel(z) : false; },
  };
  const ansicht = (id) => (id === "ueberblick" ? <OptionenAnsicht stadt={stadt} /> : <OptionenAnsicht stadt={stadt} nur={nameVon(id)} />);
  function host(id) {
    const alt = HOSTS.get(id); if (alt) return alt;
    for (const [k, h] of HOSTS) if (k !== "ueberblick" && !h.el.isConnected) { HOSTS.delete(k); setTimeout(() => h.root.unmount(), 0); }
    const el = fenster.document.createElement("div"); el.setAttribute("data-vf-host", id);
    for (const n of ["keydown", "pointerdown", "input", "change"]) el.addEventListener(n, (e) => { if (e.key !== "Escape") e.stopPropagation(); });   // les raccourcis de la carte n'écoutent pas notre saisie
    const h = { el, root: createRoot(el), fokus: null };
    el.addEventListener("focusin", (e) => { h.fokus = e.target; }); el.addEventListener("focusout", (e) => { if (e.relatedTarget) h.fokus = null; });
    HOSTS.set(id, h); h.root.render(ansicht(id)); return h;
  }
  function einsetzen() {
    wurzel.querySelectorAll(`[${PLATZ}]`).forEach((p) => {
      const h = host(p.getAttribute(PLATZ)); if (h.el.parentNode === p) return;
      p.appendChild(h.el);
      if (h.fokus && h.el.contains(h.fokus) && fenster.document.activeElement === fenster.document.body) h.fokus.focus({ preventScroll: true });
    });
  }
  const bald = () => queueMicrotask(einsetzen);
  const blatt0 = PL.app.blatt, frage0 = PL.app.frage;
  PL.app.blatt = (id, reiter) => {
    const b = blatt0(id, reiter);
    if (typeof id !== "string" || !/^bau\.[\w.-]+$/.test(id) || (reiter && reiter !== "was") || !b || typeof b !== "object" || Array.isArray(b) || !nameVon(id)) return b;
    bald(); return { ...b, inhalt: platz(id) + (b.inhalt || ""), keine: false };
  };
  PL.app.frage = (f) => { const r = frage0(f); if (f !== "ueberblick" || !Array.isArray(r)) return r; bald(); return [r[0], r[1], platz("ueberblick") + (r[2] || "")]; };
  const maler = hausMaler(K, () => { const o = bestand.jetzt().optionen; return o ? o.zeilen : []; }, stadt.hausVon);
  for (const n of ["neuZeichnen", "bauNeu"]) { const alt = K[n]; if (typeof alt === "function") K[n] = (...x) => { const r = alt(...x); maler.malen(); return r; }; }
  if (typeof K.an === "function") K.an("kamera", () => maler.groesse());
  bestand.abonnieren(() => maler.malen());
  bestand.lesen();
  // horloge : la relecture de l'app change app._q sans prévenir ; on compare des références, puis l'heure avance chaque minute
  let q = null, f = null, n = 0;
  const takt = fenster.setInterval(() => {
    if (!wurzel.isConnected || !fenster.document.querySelector(".ps1215")) { fenster.clearInterval(takt); HOSTS.forEach((h) => h.root.unmount()); HOSTS.clear(); return; }
    const h = handFenster(), neu = APP._q !== q || (h && f ? h.weeks !== f.weeks || h.antraege !== f.antraege : h !== f); q = APP._q; f = h; n += 1;
    if (neu) bestand.app(APP); else if (n % 12 === 0 && !fenster.document.hidden) bestand.takt();
  }, 5000);
  // le panneau déjà ouvert au moment du branchement
  try { const s = fenster.PL_SEITE && fenster.PL_SEITE.stand && fenster.PL_SEITE.stand(); if (s && s.frage === "ueberblick") fenster.PL_SEITE.frage("ueberblick", true); } catch { /* ville pas prête */ }
  return { app: (a) => { APP = a; bestand.app(a); }, stadt, bestand };
}
