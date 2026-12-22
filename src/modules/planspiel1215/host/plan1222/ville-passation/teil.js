// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — le montage : montieren(app). Chargé à la demande, clé planspiel:ville_passation_1222 AN
//  seulement (compte4/lots/ville-passation.js). Trois choses, ajoutées à la ville actuelle : le lien de passation entre deux bâtiments, la passation en tête de
//  la fiche du profil, et la relecture quand la ville relit. Rien n'est retiré, aucune porte d'écriture neuve.
// ============================================================
import { createElement, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { heuteIso } from "../../../../../lib/dates.js";
import { planLage } from "../../../../../lib/ketten/planErsatz.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { tagesberichtUebergabeAn } from "../../../../tagesbericht/schalter.js";
import { ausStadt, passationLesen } from "./lesen.js";
import { passationenBauen } from "./modell.js";
import { malen, stellen, wegMalen } from "./stadt.js";
import PassationFiche from "./Fiche.jsx";
import Stockwerke from "./Stockwerke.jsx";
import { dossiersFuer, nachweisTafel } from "./dossiers.js";
import { fachLesen } from "./fach.js";
import { schrankenFuer } from "./schranken.js";
import { LESER } from "../../quellen.js";
import { STIL } from "./stil.js";
import { handAn } from "../hand/fenster.js";
import { tagIso } from "../hand/form.js";
import { tagebuchLesen } from "../hand/tagebuchLesen.js";

export const name = (p) => DROLE_LABEL[p] || "ein Profil";
const RANG = { laeuft: 0, zurueck: 1, geplant: 2 };
const Z = { app: null, eigen: null, modell: null, wahl: null, wurzel: null, platz: null, welt: null, blick: null, weg: null, q: null, lauf: 0, bus: null };

const HOERER = new Set();
const abonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
/** La passation dans l'intérieur d'un profil (pied1221/villePassation.js) : le même modèle que la carte, au même instant. */
export function PassationInnen({ profil, ich }) {
  const m = useSyncExternalStore(abonnieren, () => Z.modell), q = useSyncExternalStore(abonnieren, () => (Z.app ? Z.app._q || null : null)), [anker, setAnker] = useState(null), [platz, setPlatz] = useState(null);
  useEffect(() => { auffrischen(3000); if (!WACHE && Z.app) schauen(2000); }, [profil]);
  // la passation se lit en premier : sous la barre « Zurück », avant la scène du bâtiment. La vue est redessinée à chaque relecture :
  // l'observateur remet la place derrière la barre ; sans barre, le bloc reste au pied (le registre des pieds).
  useEffect(() => {
    const rumpf = anker && anker.closest(".pli-rumpf"); if (!rumpf) return undefined;
    const el = document.createElement("div"); el.className = "vp-oben";
    const setzen = () => { const l = rumpf.querySelector(".pi-leiste"); if (l && l.nextSibling !== el) l.after(el); setPlatz(l ? el : null); };
    setzen(); const b = new MutationObserver(setzen); b.observe(rumpf, { childList: true, subtree: true });
    return () => { b.disconnect(); el.remove(); };
  }, [anker]);
  const w = useMemo(() => werkstatt(q, profil), [q, profil]);
  const fachLaden = useCallback(() => fachLesen(profil, { ich, heute: heuteIso(), q: Z.app && Z.app._q }), [profil, ich]);
  const wirkung = useMemo(() => ({ laden: tagebuchLesen, schichten: schichtenDerStadt, zelleIn, heute: heuteIso(), hand: handAn(), nachher: planNeu }), [q]);   // eslint-disable-line react-hooks/exhaustive-deps
  const inhalt = createElement(Stockwerke, { fachLaden, wirkung, key: profil, m, w, profil, ich, name, springen: hinein, zeigen: wegZeigen, geaendert: dossiersNeu, notizAn: tagesberichtUebergabeAn(), notizNeu: spaeter });
  return createElement("div", { className: "vp-innen", ref: setAnker }, platz ? createPortal(inhalt, platz) : inhalt);
}
/** L'état commun de la ville (stunde/), s'il est là : les Schichten de la semaine ouverte. */
function schichtenDerStadt() { try { const s = Z.app && Z.app.stunde; return s && Array.isArray(s.schichten) && s.schichten.length ? s.schichten : null; } catch { return null; } }
/** La case du plan ouvert : { person ("" : personne), datum, baustelle }. null : cette semaine n'est pas ouverte dans la ville, ou la case n'existe pas. */
function zelleIn(z) {
  try {
    if (!schichtenDerStadt().some((s) => String(s.id).startsWith(`${z.weekTag}_`))) return null;
    const w = Z.app._q.leitstand.weeks.find((x) => x && x.tag === z.weekTag), l = planLage(w, z); if (!l) return null;
    return { person: l.abwesender, datum: tagIso(w.monday, z.tag), baustelle: String((w.blocks[z.block].titles || [])[z.tag] || "").trim() };
  } catch { return null; }
}
/** Les étages d'un bâtiment, sur ce que la ville a déjà lu : dossiers, barrières, preuves. */
export function werkstatt(q, profil, heute = heuteIso()) {
  if (!q) return null;
  const { ketten, regler, vertretung } = ausStadt(q), karte = q.karte && typeof q.karte === "object" ? q.karte : null, stufen = q.autopilotStufen && !q.autopilotStufen.fehler ? q.autopilotStufen : null;
  return { regler, vertritt: vertretung && Array.isArray(vertretung.ich_vertrete) ? vertretung.ich_vertrete.map((x) => x && String(x.profil || "")).filter(Boolean) : null, dossiers: dossiersFuer(ketten, profil, { heute, regler }), schranken: schrankenFuer(profil, { karte, stufen, regler }), tafel: nachweisTafel(ketten, profil, { heute }) };
}
/** Le chemin d'un dossier sur la ville : on sort du bâtiment par sa porte, le tracé reste jusqu'au prochain. */
function wegZeigen(d) { Z.weg = d; const zu = document.querySelector(".ps1215 .pi-leiste .pi-knopf"); if (zu) zu.click(); stadtMalen(); }
/** Après une reprise : la même lecture des dossiers que la ville, puis tout est recalculé. */
async function dossiersNeu() {
  const app = Z.app, d = await Promise.resolve(LESER.dossiers({ profil: app.profil, heute: heuteIso() })).catch(() => null);
  if (!d || d.fehler || app !== Z.app) return;
  app._q = { ...app._q, dossiers: d }; if (Z.weg) Z.weg = (dossiersFuer(d.ketten, Z.weg.pilot, { heute: heuteIso() }) || []).find((x) => x.id === Z.weg.id) || null; rechnen();
}
/** Après un geste sur une Schicht : le plan relu par la lecture de la ville. La relecture tombe : l'ancien plan reste, rien n'est deviné. */
async function planNeu() {
  const app = Z.app, d = await Promise.resolve(LESER.leitstand({ profil: app.profil, heute: heuteIso() })).catch(() => null);
  if (!d || d.fehler || !Array.isArray(d.weeks) || app !== Z.app) return;
  app._q = { ...app._q, leitstand: d }; rechnen();
}
/** Le bâtiment (l'intérieur, comme un clic sur la ville) ; sans intérieur, sa fiche. */
const hinein = (id) => { try { if (!window.PL_SEITE.innen(id)) springen(id); } catch { /* ville pas prête */ } };
const springen = (id) => { try { window.PL_SEITE.oeffne(id, "was"); } catch { /* ville pas prête */ } };
function ficheMalen() {
  const seite = document.querySelector(".ps1215 .pl-seite"); if (!seite) return;
  if (!Z.platz || Z.platz.parentNode !== seite) {
    if (Z.wurzel) { const w = Z.wurzel; setTimeout(() => w.unmount(), 0); }
    Z.platz = document.createElement("div"); Z.platz.className = "vp-ort1222"; seite.insertBefore(Z.platz, seite.querySelector(".pl-blatt"));
    Z.wurzel = createRoot(Z.platz);
  }
  const m = /^prof\.(\w+)$/.exec(Z.wahl || "");
  Z.wurzel.render(m ? createElement(PassationFiche, { key: m[1], m: Z.modell, profil: m[1], ich: Z.app.profil, name, springen, notizAn: tagesberichtUebergabeAn(), notizNeu: spaeter }) : null);
}
function stadtMalen() {
  const K = window.PL && window.PL.karte, welt = document.querySelector(".ps1215 .pl-svg .welt"); if (!K || !K.ORT || !welt) return;
  malen(welt, K, Z.modell ? [...Z.modell.passationen].sort((a, b) => RANG[a.phase] - RANG[b.phase]) : [], { name, oeffnen: hinein });
  wegMalen(welt, K, Z.weg, { name, oeffnen: hinein, zu: () => { Z.weg = null; stadtMalen(); } });
  if (Z.welt !== welt) { if (Z.blick) Z.blick.disconnect(); Z.welt = welt; Z.blick = new MutationObserver(() => stellen(welt)); Z.blick.observe(welt, { attributes: true, attributeFilter: ["transform"] }); }
}
function rechnen() {
  if (!Z.app || !Z.eigen || !document.querySelector(".ps1215 .pl")) return;
  Z.modell = passationenBauen({ heute: heuteIso(), profil: Z.app.profil, ...ausStadt(Z.app._q), ...Z.eigen });
  stadtMalen(); ficheMalen(); HOERER.forEach((f) => f());
}
/** Relit les sources du paquet, puis recalcule ; une lecture plus vieille ne remplace jamais une plus neuve. Qui remplace qui (« Mein Zwilling »)
 *  est relu avec : le titulaire peut être revenu dans une autre session. Une lecture tombée garde la dernière valeur. */
export async function neuLesen(t) {
  Z.gelesen = Date.now();
  const lauf = ++Z.lauf, app = Z.app, [r, mz] = await Promise.all([passationLesen({ profil: app.profil }, t), Z.eigen ? Promise.resolve(LESER.meinZwilling({ profil: app.profil, heute: heuteIso() })).catch(() => null) : null]);
  if (lauf !== Z.lauf || app !== Z.app) return;
  if (mz && !mz.fehler && app._q && JSON.stringify(mz) !== JSON.stringify(app._q.meinZwilling)) app._q = { ...app._q, meinZwilling: mz };
  Z.eigen = r; rechnen();
}
/** Un autre poste a pu écrire (note, « gelesen », retour) : relu à l'ouverture d'un bâtiment, puis toutes les 30 secondes tant que la ville est à l'écran. */
export const FRISCH_MS = 30000;
const auffrischen = (alt) => { if (Z.app && Z.eigen && !document.hidden && Date.now() - (Z.gelesen || 0) >= alt) neuLesen(Z.t).catch(() => {}); };
let UHR = null;
const spaeter = () => { clearTimeout(UHR); UHR = setTimeout(() => { neuLesen().catch(() => {}); }, 1200); };

const stadtDa = () => !!document.querySelector(".ps1215 .pl.pl-in-app");
function stellenAuf(app, t) {
  Z.app = app; Z.q = app._q; Z.t = t;
  if (!document.getElementById("ps1222-ville-passation")) { const s = document.createElement("style"); s.id = "ps1222-ville-passation"; s.textContent = STIL; document.head.appendChild(s); }
  if (window.PL && window.PL.auf && Z.bus !== window.PL) { Z.bus = window.PL; window.PL.auf("blatt", (id) => { Z.wahl = id || null; if (Z.app) ficheMalen(); }); }
  rechnen();   // ce qui est déjà lu d'abord
  neuLesen(t).catch(() => {});
}
let WACHE = null;
/** Le regard régulier : la ville a relu → recalculer ; trop vieux → relire. S'arrête sans la ville ; un bâtiment ouvert le remet en marche. */
function schauen(blick) {
  if (!stadtDa()) { WACHE = null; return; }
  const app = Z.app; if (app && app._q && app._q !== Z.q) { Z.q = app._q; try { rechnen(); } catch (e) { console.error(e); } }
  auffrischen(FRISCH_MS); WACHE = setTimeout(() => schauen(blick), blick);
}
/** L'entrée commune (compte4/tor.js), rappelée AVANT chaque lecture de la ville : une seule attente à la fois. Le paquet se pose quand la
 *  ville est là et que sa lecture est arrivée ; ensuite il recalcule dès que la ville a relu, et s'arrête quand elle n'est plus là. */
export function montieren(app, t, { ruhe = 250, blick = 2000, versuche = 480, nachOhneNeu = 40 } = {}) {
  if (!app || typeof document === "undefined") return false;
  clearTimeout(WACHE); const vorher = app._q; let n = 0;
  const warten = () => {
    if (stadtDa() && app._q && (app._q !== vorher || n >= nachOhneNeu)) { stellenAuf(app, t); WACHE = setTimeout(() => schauen(blick), blick); return; }
    n += 1; WACHE = n < versuche ? setTimeout(warten, ruhe) : null;
  };
  warten(); return true;
}
