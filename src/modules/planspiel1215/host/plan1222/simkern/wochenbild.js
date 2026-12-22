// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — CE QUE CE LECTEUR VOIT de l'entreprise entière et de la journée (PUR ; firma.js, optimum/heute.js).
//  Les moteurs calculent sur tout ; ici s'appliquent les règles de la maison : sans droit « plan » rien n'est montré ; une Baustelle
//  cachée n'apparaît ni en ligne ni dans une somme ; les noms suivent anschluss/namenSicht.js. Aucun chiffre n'est ajouté.
// ============================================================
import { verdiktFuerLeser, verweigertText } from "../../../../v2/anschluss/sicht.js";
import { namenFuer, EINE_PERSON } from "../../../../v2/anschluss/namenSicht.js";
import { firmaRechnen, engpaesseVon, baustellenVon } from "./firma.js";
import { heuteRot } from "../optimum/heute.js";
import { liste, weltLesen, montagDes, plusTage, scheinVon } from "./lesen.js";
import { funktionName } from "./ereignisse.js";
import { stundenText, satzRein, segmentWort } from "./worte.js";
import { berlinMinuten } from "../../../../v2/kern/zeit.js";
import { auffaelligBauen } from "./auffaellig.js";

/** Un code nu (« Ersatz einteilen (200) ») devient « 200 HELFER » ; déjà écrit en entier, ou une quantité : inchangé. */
export const codesKlar = (t) => String(t).replace(/(\(|für |fehlt: |, )(\d{3})(?=\)|,| noch| endet|$)/g, (m, v, c) => (funktionName(c) !== c ? `${v}${funktionName(c)}` : m)).replace("1 freie Bett ist", "1 freies Bett ist");
const summe = (l, f) => l.reduce((n, x) => n + f(x), 0);
/** Cette Baustelle est-elle visible pour ce lecteur ? (une fois par nom) */
export function ortSichtbar(L) {
  const m = new Map();
  return (ort) => { if (!m.has(ort)) { const v = verdiktFuerLeser({ id: "ort", baustelle: ort, gruende: [], fehlend: [], zeile: "" }, L); m.set(ort, !!v && !v.verborgen); } return m.get(ort); };
}

/** @returns { gelesen:false, grund } | { gelesen, antwort, zustand, satz, zahlen, engpaesse, baustellen, doppelt, plan, versteckt, nichtGelesen } */
export function wocheBauen(firma, { leser, stand, selbst = null }) {
  if (!(leser && leser.darf && leser.darf.plan)) return { gelesen: false, grund: verweigertText(leser) };
  if (!firma || !firma.gelesen) return { gelesen: false, grund: (firma && firma.grund) || "Der Wochenplan ist nicht gelesen." };
  const da = ortSichtbar(leser), alle = firma.woche, heute = alle.filter((s) => da(s.baustelle)), nach = new Map((firma.plan ? firma.plan.woche : alle).map((s) => [s.schichtId, s]));
  const versteckt = heute.length < alle.length, danach = heute.map((s) => nach.get(s.schichtId) || s), ids = new Map(heute.map((s) => [s.schichtId, s]));
  const gesamt = summe(heute, (s) => s.minuten), offen = summe(heute, (s) => s.minutenOffen), rest = summe(danach, (s) => s.minutenOffen);
  const namen = new Map(liste(stand && stand.sd && stand.sd.mitarbeiter).filter((m) => m && m.id && m.name).map((m) => [String(m.id), { id: String(m.id), name: String(m.name) }]));
  const name = (id) => { const w = namen.get(String(id)); return w ? namenFuer(w, leser.profil, selbst) : EINE_PERSON; };
  const schritte = firma.plan ? firma.plan.schritte.filter((s) => ids.has(s.schichtId)).map((s) => ({ schichtId: s.schichtId, text: s.text, wer: s.personId ? name(s.personId) : null, zuBestaetigen: s.zuBestaetigen.map(codesKlar) })) : [];
  const antwort = !offen ? "ja" : !rest ? "ja_mit_plan" : firma.suche.vollstaendig ? "nein" : "unklar";
  const satz = !versteckt ? firma.satz : !heute.length ? "Keine Baustelle dieser Woche ist für dich sichtbar." : satzRein(`Auf deinen Baustellen sind ${stundenText(offen)} von ${stundenText(gesamt)} offen${offen && rest < offen ? `, mit dem Plan noch ${stundenText(rest)}` : ""}.`);
  return { gelesen: true, antwort, zustand: { ja: "ok", ja_mit_plan: "spaet", nein: "blockiert", unklar: "spaet" }[antwort], satz, versteckt,
    zahlen: { gesamt: stundenText(gesamt), offenHeute: stundenText(offen), offenDanach: stundenText(rest) }, engpaesse: engpaesseVon(danach), baustellen: baustellenVon(heute, nach),
    doppelt: firma.doppelt.map((d) => ({ name: name(d.personId), schichten: d.schichtIds.map((id) => ids.get(id)).filter(Boolean).map((s) => `${s.baustelle}, ${segmentWort(s.segment)}`) })).filter((d) => d.schichten.length > 1),
    plan: schritte.length ? { titel: firma.plan.titel, schritte, vonHand: firma.plan.handarbeit.map((h) => h.text) } : null, nichtGelesen: firma.nichtGelesen };
}

/** Ce qui passe au rouge aujourd'hui (optimum/heute.js), avec les heures de la chaîne et les droits du lecteur. */
export function heuteBauen(roh, { leser, welt }) {
  if (!roh || !(leser && leser.darf && leser.darf.plan)) return null;
  const da = ortSichtbar(leser), ort = new Map(liste(welt.engagements).map((e) => [e.engagementId, e.baustelle]));
  const punkte = roh.punkte.filter((p) => p.engagementIds.every((id) => da(ort.get(id)))).map((p) => ({ id: p.id, titel: p.titel, wo: [...new Set(p.engagementIds.map((id) => ort.get(id)).filter(Boolean))].join(", "),
    wann: p.schonRot ? "schon rot" : `rot ab ${p.rotText}`, text: codesKlar(satzRein(p.text.replace(/ Ohne Handeln gehen .*$/, "").replace(/^Es fehlt: ([^.]*)/, (_, l) => `Es fehlt: ${l.split(", ").map(funktionName).join(", ")}`))), schonRot: p.schonRot, geste: p.geste ? codesKlar(p.geste.text) : null }));
  return { punkte, nichtGelesen: roh.nichtGelesen };
}

const takt = () => new Promise((ok) => { setTimeout(ok, 0); });
/** Tout le calcul, hors du rendu : la main est rendue au navigateur entre les tranches. `lebt` : false → on s'arrête. */
export async function wochenbildRechnen(eingang, { leser, selbst = null, belege = null, lebt = () => true, fertig = () => {} } = {}) {
  if (!(leser && leser.darf && leser.darf.plan)) { const woche = wocheBauen(null, { leser }); fertig({ woche, heute: null }); return { woche, heute: null }; }
  await takt(); if (!lebt()) return null;
  const woche = wocheBauen(firmaRechnen(eingang), { leser, stand: eingang.stand, selbst });
  fertig({ woche, heute: undefined });
  await takt(); if (!lebt()) return null;
  let heute = null;
  try {
    const w = weltLesen(eingang.stand, [montagDes(eingang.heute)]);
    if (w.gelesen) heute = heuteBauen(heuteRot(w.welt, { jetzt: eingang.jetzt, gruppen: eingang.gruppen || [], wege: eingang.wege || null, fuehrerscheine: scheinVon(eingang.stand, berlinMinuten(plusTage(eingang.heute, 1), "23:59")) }), { leser, welt: w.welt });
  } catch (e) { console.error(e); heute = null; }
  if (typeof belege !== "function") { fertig({ woche, heute }); return { woche, heute }; }   // pas de droit ou clé AUS : rien n'est lu, rien n'est dit
  fertig({ woche, heute, auffaellig: undefined });
  let auffaellig;
  try { const l = await belege(); await takt(); if (!lebt()) return null; auffaellig = auffaelligBauen(eingang, l, { leser, selbst, ort: ortSichtbar(leser) }); } catch (e) { console.error(e); auffaellig = { gelesen: false, grund: "Die Tankbelege sind nicht gelesen." }; }
  if (!lebt()) return null;
  fertig({ woche, heute, auffaellig });
  return { woche, heute, auffaellig };
}
