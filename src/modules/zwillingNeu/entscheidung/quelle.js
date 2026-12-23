// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — LA LECTURE DES ENTSCHEIDUNGEN : les Teile du direct, les mêmes que la ville, et seulement ceux qu'il faut.
//  Le moteur (dauerlauf.js) et la sonnette (horchen.js) sont ceux du Planspiel : une décision prise là-bas change une clé, la clé sonne ici, et l'inverse.
//  Chaque partie se montre dès qu'elle est lue. Une partie tombée garde sa dernière valeur avec SON heure ; jamais lue, elle vaut null (« nicht gelesen »).
//  D'abord ce qui est gardé pour ce compte (la garde de Z0 et Z5, une lecture), avec son heure ; puis le calcul, une fois l'écran dessiné.
//  Les Mehrkosten viennent en dernier, d'un second passage : l'écran ne les attend pas, et sans le droit aux montants elles ne sont pas lues du tout.
//  Lecture seule, sauf ce rangement. Sans le droit aux montants, aucun euro ne sort d'ici (ohneBetraege.js, la règle de la ville).
// ============================================================
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { horchen, ALLES } from "../../planspielFassung/host/horchen.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { texteOhne } from "../../planspielFassung/direkt/ohneBetraege.js";
import { ichVon } from "../../planspielFassung/direkt/ich.js";
import { ALT_MS, nachDemBild } from "../kern/faelle.js";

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

/** Les entrées des Mehrkosten : le Teil « kosten » du Planspiel et le seuil où une nuit est à prévoir (Unterkunft, Regeln). */
export async function kostenLaden() {
  const [{ teil }, { magasin }, UR, FZ] = await Promise.all([import("../../planspielFassung/direkt/teile/kosten.js"), import("../../planspielFassung/direkt/schluessel.js"), import("../../unterkunft/repository.js"), import("../../fahrgemeinschaft/fahrzeit.js")]);
  return [teil, { name: "bettregel", braucht: [], liefert: ["BETTREGEL"], tabellen: magasin(["state:unterkunft_entscheidung_regeln"]), rechne: async () => { const r = await UR.unterkunftEntscheidungRegelnRepository.lesen(); return { BETTREGEL: { km: Number(r.kandidatAbKm), min: Number(r.kandidatAbMinuten), fahrMinuten: FZ.fahrMinuten } }; } }];
}

/** La dernière lecture de CETTE session, pour rouvrir l'écran tout de suite. Au compte et au profil ; quelqu'un d'autre l'efface. Jamais sur le disque. */
let SITZUNG = null;
export const sitzungVergessen = () => { SITZUNG = null; };

const kontoJetzt = () => { try { return window.storage.kontoId() || null; } catch { return null; } };
const PORTEN = {
  teile: teileLaden, kostenTeile: kostenLaden, konto: kontoJetzt, geld: (profil) => ichVon(profil).geld,
  kontext: async (profil, alt) => { const { supabase } = await import("../../../supabase.js"); return Object.assign(kontextNeu({ sb: supabase, profil, alt }), { erst: true }); },   // erst : les maisons dont les cas ont besoin, comme kern/anschluss.js
  ablage: async (profil) => (await import("../kern/anschluss.js")).berechnetPorten(profil).ablage, ruhe: nachDemBild, jetzt: () => Date.now(),
  horcher: async (o) => { const { zwillingEchtzeit } = await import("../../zwillingZustand/echtzeit.js"); return horchen({ ...o, speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }); },
};

/**
 * @param o.profil le profil de la session ; @param o.zeige ({ FAELLE, ENTSCHIEDEN, DRAN, KOSTEN, gelesen: { [nom]: ms }, alt: { [nom]: true } }) => void
 *   KOSTEN : false = pas le droit aux montants ; undefined = on lit encore ; null = nicht gelesen ; sinon { welt, regel }
 *   une valeur `undefined` = on lit encore ; null = nicht gelesen ; `alt` = la valeur est d'avant, son heure est à dire.
 * @returns { neu(), stop() }
 */
export function quelleNeu({ profil, zeige, porten = PORTEN, dauer = {} }) {
  const p = { ...PORTEN, ...(porten === PORTEN ? {} : { ablage: null, kostenTeile: null, ruhe: (f) => { f(); }, ...porten }) }, konto = p.konto(), wer = konto ? `${konto}|${profil}` : null;
  let lebt = true, D = null, H = null, DK = null, HK = null, geld = false; try { geld = p.geld(profil) === true; } catch { geld = false; }
  if (!wer || !SITZUNG || SITZUNG.wer !== wer) SITZUNG = null;
  let B = SITZUNG ? { ...SITZUNG.bild, alt: Object.fromEntries(ZIELE.filter((n) => SITZUNG.bild[n]).map((n) => [n, true])) } : { FAELLE: undefined, ENTSCHIEDEN: undefined, DRAN: undefined, gelesen: {}, alt: {} };
  B.KOSTEN = geld ? B.KOSTEN || undefined : false;
  let lager = null, abRuhe = null;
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
    const w = s.K && s.K.werte;   // rangé seulement si tout est lu, et sans euro pour qui n'a pas le droit
    if (lager && lebt && !fremd() && w && w.get("FAELLE") && w.get("DRAN") && !(s.nichtGelesen || []).length) { const o = (n) => (geld ? w.get(n) : texteOhne(w.get(n))); Promise.resolve(lager.ablegen({ FAELLE: o("FAELLE"), DRAN: o("DRAN"), gelesen: s.gelesen })).catch(() => {}); }
  };
  if (SITZUNG) zeige(B);
  /** Ce qui est gardé : seulement tant que rien de plus neuf n'est là, et jamais plus vieux qu'un jour. */
  const gehalten = async () => {
    if (!wer || !p.ablage) return;
    try {
      lager = await p.ablage(profil); if (B.FAELLE) return;
      const x = await lager.holen(); if (!x || !x.FAELLE || !x.DRAN || !Number.isFinite(x.gelesen) || p.jetzt() - x.gelesen >= ALT_MS || B.FAELLE !== undefined) return;
      const o = (v) => (geld ? v : texteOhne(v)); setz({ FAELLE: o(x.FAELLE), DRAN: o(x.DRAN), gelesen: { ...B.gelesen, FAELLE: x.gelesen, DRAN: x.gelesen }, alt: { ...B.alt, FAELLE: true, DRAN: true } });
    } catch { /* rien de gardé : l'écran attend le calcul */ }
  };
  gehalten();
  const mehrkosten = async () => {
    const teile = await p.kostenTeile(); if (!lebt) return;
    DK = dauerlaufNeu({ gleichzeitig: 1, ruheMs: 5000, ruheMaxMs: 20000, ...dauer, teile, kontext: (alt) => p.kontext(profil, alt), fertig: (s) => { const w = s.K && s.K.werte, welt = w && w.get("KOSTENWELT"), regel = w && w.get("BETTREGEL"); setz({ KOSTEN: welt && regel ? { welt, regel } : B.KOSTEN || null }); } });
    const h = await p.horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))], wecken: (s) => (s.has(ALLES) ? DK.start() : DK.geaendert([...s])) });
    if (!lebt) { if (h) h.stop(); return; }
    HK = h; await DK.start();
  };
  const los = new Promise((ok) => { abRuhe = p.ruhe(ok); }).then(async () => {
    if (!lebt) return; const teile = await p.teile(); if (!lebt) return;
    D = dauerlaufNeu({ gleichzeitig: 2, ruheMs: 2000, ruheMaxMs: 10000, ...dauer, teile, kontext: (alt) => p.kontext(profil, alt), stueck, fertig });
    const h = await p.horcher({ tabellen: [...new Set(teile.flatMap((t) => t.tabellen))], wecken: (s) => (s.has(ALLES) ? D.start() : D.geaendert([...s])) });
    if (!lebt) { if (h) h.stop(); return; }
    H = h; await D.start(); if (geld && p.kostenTeile) mehrkosten().catch(() => setz({ KOSTEN: null }));
  }).catch((e) => { console.warn("[entscheidungen]", e); fertig({ gescheitert: true }); });
  return { fertig: los, neu: () => (D ? D.start() : los), stop() { lebt = false; if (typeof abRuhe === "function") abRuhe(); if (H) H.stop(); if (D) D.halt(); if (HK) HK.stop(); if (DK) DK.halt(); } };
}
