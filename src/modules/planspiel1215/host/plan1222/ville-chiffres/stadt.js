// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — LE BRANCHEMENT DANS LA VILLE. Clé AUS : ce fichier n'est pas chargé.
//  Comme p9-engagement et dinge/ : PL.app.blatt et PL.app.frage sont enveloppées, rien de la ville n'est retiré. Lecture seule.
//   · question « Überblick »  : quatre réponses repliées, en tête ;
//   · gares g1 à g7           : sûreté de la valeur, attente ou retard ; conditions bed.* : leurs heures, chacune une fois
//     (fiche, et pied de l'intérieur : host/pied1221/villeChiffres.js) ;
//   · une Schicht ou un véhicule touché : « Warum? » remplace le bloc à sa place, « Zurück » le rend avec la ligne de départ marquée.
// ============================================================
import { stundeAnlegen } from "../stunde/anschluss.js";
import { neuMalen } from "../../neuMalen.js";
import { modellBauen, engagementMitFristen } from "./modell.js";
import { ueberblickBlock, gliedBlock, bedingungBlock, block, klapp, STIL } from "./ansicht.js";
import { vergleichInnen, tafelInnen, warumSchichtInnen, warumDingInnen, warumWeg, STIL2 } from "./ansicht2.js";
import { indikatoren, vergleichen } from "./vergleich.js";
import { warumSchicht, warumDing, weiter } from "./warum.js";
import { dingeJetzt, dingeMerken } from "../dinge/halten.js";
import { std, datumDe } from "./zeit.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";

const dran = (b, html, vorn) => (b && typeof b === "object" && !Array.isArray(b) ? { ...b, inhalt: vorn ? html + (b.inhalt || "") : (b.inhalt || "") + html, keine: false } : b);

export function inDieStadt(app, { fenster = typeof window !== "undefined" ? window : null, jetzt = () => Math.floor(Date.now() / 60000) } = {}) {
  const PL = fenster && fenster.PL, wurzel = fenster && fenster.PL_WURZEL;
  if (!app || !PL || !PL.app || !wurzel) return false;
  if (PL.p22Chiffren) { PL.p22Chiffren.app(app); return true; }   // la ville tourne déjà : la même enveloppe, la nouvelle lecture
  let APP = app, M = null, fuer = null, um = null;
  const offen = new Set(), pfade = new Map(), wahl = { a: "g3", b: "g4" };   // pfade : par lieu, le parcours « Warum? » (dernier = affiché)
  /** Les objets de la semaine (dinge/) : déjà lus par la ville, sinon la même lecture, une fois par lecture de l'app. */
  let liest = null, kaputt = null;
  const graph = () => { const g = dingeJetzt(APP); if (g || liest === APP) return g; const a = liest = APP;
    import("../dinge/laden.js").then((m) => m.dingeLaden({ app: a, stand: a.stunde || null, profil: a._profil || a.profil || null })).then((x) => { dingeMerken(a, x); if (a === APP) for (const [ort, p] of pfade) if (p.length) malen(ort); }).catch((e) => { console.error(e); kaputt = a; if (a === APP) for (const [ort, p] of pfade) if (p.length) malen(ort); });
    return null; };
  const modell = () => {
    const stand = stundeAnlegen(APP).stunde || null, t = jetzt();
    if (stand !== fuer || t !== um) { fuer = stand; um = t; try { M = modellBauen({ stand, daten: APP._q ? APP._q.leitstand || null : null, quellenListe: typeof APP.quellenStand === "function" ? APP.quellenStand() : null, jetzt: t }); } catch (e) { console.error(e); M = null; } }
    return M;
  };
  const stil = () => { if (wurzel.querySelector("style[data-vc]")) return; const s = fenster.document.createElement("style"); s.setAttribute("data-vc", "1"); s.textContent = STIL + STIL2; wurzel.appendChild(s); };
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
    stil(); return mitOrt(id, warum(id, m) || (g ? gliedBlock(m, +g[1], offen) : bedingungBlock(m, bed[1])));
  };
  const mitOrt = (ort, h) => h.replace('<div class="pl-echt vc"', `<div class="pl-echt vc" data-vc-ort="${ort}"`);
  const warum = (ort, m) => { const p = pfade.get(ort), z = p && p[p.length - 1]; if (!z) return null; const g = graph();
    if (z.art === "schicht") { const w = warumSchicht(m, g, z.id); return block(w ? warumSchichtInnen(w, m, offen, kaputt === APP) : warumWeg()); }
    const w = warumDing(m, g, z.id); return block(w ? warumDingInnen(w) : warumWeg(!g && kaputt !== APP)); };
  const ueberblick = (m) => { const l = indikatoren(m.stand), V = vergleichen(m.stand, wahl.a, wahl.b);
    return ueberblickBlock(m, offen, klapp("ub.tafel", "Kennzahlen mit Zähler und Nenner", `<em>${m.tafel.filter((z) => !z.warum).length} von ${m.tafel.length}</em>`, tafelInnen(m.tafel), offen) + klapp("ub.gleich", "Zwei Zahlen vergleichen", "", vergleichInnen(V, l, m.messbar, offen), offen)); };
  const jetztHtml = (ort) => { if (ort !== "ueberblick") return html(ort); const m = modell(); return m ? mitOrt(ort, warum(ort, m) || ueberblick(m)) : null; };
  /** Repeint un seul bloc à sa place : ni la ville ni la page ne bougent. */
  const malen = (ort) => { const h = jetztHtml(ort); if (h == null) return []; return [...wurzel.querySelectorAll(`.vc[data-vc-ort="${ort}"]`)].map((alt) => { const t = fenster.document.createElement("template"); t.innerHTML = h; const neu = t.content.firstElementChild; alt.replaceWith(neu); return neu; }); };
  PL.app.blatt = (id, reiter) => { const b = blatt0(id, reiter), h = typeof id === "string" && (!reiter || reiter === "was") ? html(id) : null; return h ? dran(b, h) : b; };
  PL.app.frage = (f) => { const r = frage0(f); if (f !== "ueberblick" || !Array.isArray(r)) return r; const m = modell(); if (!m) return r; stil(); return [r[0], r[1], jetztHtml("ueberblick") + (r[2] || "")]; };
  // un bloc ouvert le reste quand la ville repeint (« toggle » ne remonte pas : écouté à la descente)
  wurzel.addEventListener("toggle", (e) => { const k = e.target && e.target.getAttribute && e.target.getAttribute("data-vc-k"); if (k) { if (e.target.open) offen.add(k); else offen.delete(k); } }, true);
  wurzel.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("[data-vc-schicht],[data-vc-ding],[data-vc-zurueck],[data-vc-a],[data-vc-b]"), vc = b && b.closest(".vc[data-vc-ort]"); if (!vc) return;
    e.stopPropagation(); e.preventDefault();
    const ort = vc.getAttribute("data-vc-ort"), at = (k) => b.getAttribute(`data-vc-${k}`), p = pfade.get(ort) || [];
    if (at("a") || at("b")) { if (at("a")) wahl.a = at("a"); else wahl.b = at("b"); const k = at("a") ? "a" : "b"; offen.delete(`vg.${k}`);   // gewählt : la liste se referme, la réponse est là
      malen(ort).forEach((n) => { const x = n.querySelector(`details[data-vc-k="vg.${k}"] > summary`); if (x) { x.focus({ preventScroll: true }); x.scrollIntoView({ block: "nearest" }); } }); return; }
    if (at("zurueck")) {
      const war = p[p.length - 1]; pfade.set(ort, p.slice(0, -1));
      malen(ort).forEach((n) => { const x = war && [...n.querySelectorAll(`[data-vc-${war.art}="${CSS.escape(war.id)}"]`)].find((y) => y.checkVisibility ? y.checkVisibility() : true); if (x) { x.setAttribute("aria-current", "true"); x.scrollIntoView({ block: "center" }); x.focus({ preventScroll: true }); } else n.scrollIntoView({ block: "start" }); }); return;
    }
    pfade.set(ort, weiter(p, at("schicht") ? { art: "schicht", id: at("schicht") } : { art: "ding", id: at("ding") }));
    malen(ort).forEach((n) => { n.scrollIntoView({ block: "start" }); const x = n.querySelector("[data-vc-zurueck]"); if (x) x.focus({ preventScroll: true }); });
  }, true);
  PL.p22Chiffren = { app: (a) => { APP = a; fuer = null; engagementRichten(); }, modell, html };
  engagementRichten(); neuMalen();
  return true;
}
