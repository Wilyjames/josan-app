// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LA LECTURE DES ENTSCHEIDUNGEN : les Teile du direct, les mêmes que la ville, et seulement ceux qu'il faut.
//  Le moteur (dauerlauf.js) et la sonnette (horchen.js) sont ceux du Planspiel : une décision prise là-bas change une clé, la clé sonne ici, et l'inverse.
//  Chaque partie se montre dès qu'elle est lue. Une partie tombée garde sa dernière valeur avec SON heure ; jamais lue, elle vaut null (« nicht gelesen »).
//  Lecture seule. Sans le droit aux montants, aucun euro ne sort d'ici (ohneBetraege.js, la règle de la ville).
// ============================================================
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { horchen, ALLES } from "../../planspielFassung/host/horchen.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { texteOhne } from "../../planspielFassung/direkt/ohneBetraege.js";
import { ichVon } from "../../planspielFassung/direkt/ich.js";

/** Ce que l'écran montre. */
export const ZIELE = Object.freeze(["FAELLE", "ENTSCHIEDEN", "DRAN"]);
/** Ces Teile et ce dont ils ont besoin, nommés un à un : l'écran ne charge pas les 78 de la ville. Le banc compare avec le graphe réel. */
const T = (n, lade) => [n, lade];
export const TEILE = Object.freeze([
  T("absage_gemeldet", () => import("../../planspielFassung/direkt/teile/absage_gemeldet.js")), T("ablaeufe", () => import("../../planspielFassung/direkt/teile/ablaeufe.js")),
  T("ablaufKatalog", () => import("../../planspielFassung/direkt/teile/ablaufKatalog.js")), T("appstand", () => import("../../planspielFassung/direkt/teile/appstand.js")),
  T("bau", () => import("../../planspielFassung/direkt/teile/bau.js")), T("dran", () => import("../../planspielFassung/direkt/teile/dran.js")),
  T("eingang", () => import("../../planspielFassung/direkt/teile/eingang.js")), T("entschieden", () => import("../../planspielFassung/direkt/teile/entschieden.js")),
  T("faelle", () => import("../../planspielFassung/direkt/teile/faelle.js")), T("faelle_a", () => import("../../planspielFassung/direkt/teile/faelle_a.js")),
  T("faelle_b", () => import("../../planspielFassung/direkt/teile/faelle_b.js")), T("faelle_werkzeug", () => import("../../planspielFassung/direkt/teile/faelle_werkzeug.js")),
  T("graph", () => import("../../planspielFassung/direkt/teile/graph.js")), T("quellen", () => import("../../planspielFassung/direkt/teile/quellen.js")),
  T("verlauf", () => import("../../planspielFassung/direkt/teile/verlauf.js")), T("wochenwelt", () => import("../../planspielFassung/direkt/teile/wochenwelt.js")),
]);
export const teileLaden = () => Promise.all(TEILE.map(async ([, lade]) => (await lade()).teil));

/** La dernière lecture de CETTE session, pour rouvrir l'écran tout de suite. Au compte et au profil ; quelqu'un d'autre l'efface. Jamais sur le disque. */
let SITZUNG = null;
export const sitzungVergessen = () => { SITZUNG = null; };

const kontoJetzt = () => { try { return window.storage.kontoId() || null; } catch { return null; } };
const PORTEN = {
  teile: teileLaden, konto: kontoJetzt, geld: (profil) => ichVon(profil).geld,
  kontext: async (profil, alt) => { const { supabase } = await import("../../../supabase.js"); return kontextNeu({ sb: supabase, profil, alt }); },
  horcher: async (o) => { const { zwillingEchtzeit } = await import("../../zwillingZustand/echtzeit.js"); return horchen({ ...o, speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }); },
};

/**
 * @param o.profil le profil de la session ; @param o.zeige ({ FAELLE, ENTSCHIEDEN, DRAN, gelesen: { [nom]: ms }, alt: { [nom]: true } }) => void
 *   une valeur `undefined` = on lit encore ; null = nicht gelesen ; `alt` = la valeur est d'avant, son heure est à dire.
 * @returns { neu(), stop() }
 */
export function quelleNeu({ profil, zeige, porten = PORTEN, dauer = {} }) {
  const p = { ...PORTEN, ...porten }, konto = p.konto(), wer = konto ? `${konto}|${profil}` : null;
  let lebt = true, D = null, H = null, geld = false; try { geld = p.geld(profil) === true; } catch { geld = false; }
  if (!wer || !SITZUNG || SITZUNG.wer !== wer) SITZUNG = null;
  let B = SITZUNG ? { ...SITZUNG.bild, alt: Object.fromEntries(ZIELE.filter((n) => SITZUNG.bild[n]).map((n) => [n, true])) } : { FAELLE: undefined, ENTSCHIEDEN: undefined, DRAN: undefined, gelesen: {}, alt: {} };
  const fremd = () => p.konto() !== konto;   // le compte a changé dans un autre onglet : rien de lu avant ne se montre ni ne se garde
  const setz = (x) => { if (!lebt || fremd()) return; B = { ...B, ...x }; if (wer) SITZUNG = { wer, bild: B }; zeige(B); };
  const stueck = ({ liefert, werte, gelesen }) => { for (const n of liefert) if (ZIELE.includes(n)) setz({ [n]: geld ? werte[n] : texteOhne(werte[n]), gelesen: { ...B.gelesen, [n]: gelesen }, alt: { ...B.alt, [n]: false } }); };
  const fertig = (s) => {
    const weg = new Set((s.nichtGelesen || []).flatMap((x) => x.liefert)), gesperrt = new Set((s.nichtGelesen || []).filter((x) => x.zustand === "gesperrt").flatMap((x) => x.liefert)), x = { gelesen: { ...B.gelesen }, alt: { ...B.alt } };
    for (const n of ZIELE) {
      if (s.gescheitert || weg.has(n)) { if (B[n] && !gesperrt.has(n)) x.alt[n] = true; else x[n] = null; }   // le droit retiré emporte aussi l'ancienne valeur
      else if (s.gelesen != null) { x.gelesen[n] = s.gelesen; x.alt[n] = false; }
    }
    setz(x);
  };
  if (SITZUNG) zeige(B);
  const los = (async () => {
    const teile = await p.teile(); if (!lebt) return;
    D = dauerlaufNeu({ ...dauer, teile, kontext: (alt) => p.kontext(profil, alt), stueck, fertig });
    const h = await p.horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))], wecken: (s) => (s.has(ALLES) ? D.start() : D.geaendert([...s])) });
    if (!lebt) { if (h) h.stop(); return; }
    H = h; await D.start();
  })().catch((e) => { console.warn("[entscheidungen]", e); fertig({ gescheitert: true }); });
  return { fertig: los, neu: () => (D ? D.start() : los), stop() { lebt = false; if (H) H.stop(); if (D) D.halt(); } };
}
